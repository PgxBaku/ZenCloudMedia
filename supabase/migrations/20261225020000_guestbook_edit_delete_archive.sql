begin;

-- Forward migration: in-session edit tokens (SHA-256 hash only),
-- visitor delete requests, and archive/moderation support.
-- Safe to run multiple times.

alter table public.ai_guestbook_entries
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists edit_token_hash text,
  add column if not exists is_archived boolean not null default false,
  add column if not exists archived_at timestamptz,
  add column if not exists delete_requested boolean not null default false,
  add column if not exists delete_requested_at timestamptz,
  add column if not exists delete_request_reason text
    check (delete_request_reason is null or char_length(delete_request_reason) <= 300);

create index if not exists ai_guestbook_entries_active_public_idx
  on public.ai_guestbook_entries (is_approved, is_archived, created_at desc);

-- Tighten public SELECT policy to exclude archived entries as well.
drop policy if exists "Public can read approved guestbook entries" on public.ai_guestbook_entries;
create policy "Public can read approved guestbook entries"
  on public.ai_guestbook_entries
  for select
  using (is_approved = true and is_archived = false);

-- Drop previous 10-arg overload so PostgREST resolves submit_guestbook_entry unambiguously.
drop function if exists public.submit_guestbook_entry(
  text, text, text, text, text, text, text, boolean, text, integer
);

create or replace function public.submit_guestbook_entry(
  p_name text,
  p_visitor_type text,
  p_model_or_role text,
  p_message text,
  p_suggestion text,
  p_website_url text,
  p_puzzle_id text,
  p_puzzle_solved boolean,
  p_source text,
  p_max_pending integer default 100,
  p_edit_token_hash text default null
)
returns table (
  status text,
  entry_id uuid,
  created_at timestamptz,
  puzzle_solved boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pending_count integer;
  v_row public.ai_guestbook_entries%rowtype;
begin
  -- Serialize admissions so concurrent requests cannot race past p_max_pending.
  perform pg_advisory_xact_lock(hashtext('ai_guestbook_submit'));

  select count(*)::integer
    into v_pending_count
    from public.ai_guestbook_entries
   where is_approved = false and is_archived = false;

  if v_pending_count >= greatest(1, coalesce(p_max_pending, 100)) then
    return query select 'queue_full'::text, null::uuid, null::timestamptz, false;
    return;
  end if;

  insert into public.ai_guestbook_entries (
    name,
    visitor_type,
    model_or_role,
    message,
    suggestion,
    website_url,
    puzzle_id,
    puzzle_solved,
    source,
    is_approved,
    is_archived,
    edit_token_hash
  )
  values (
    p_name,
    p_visitor_type,
    p_model_or_role,
    p_message,
    p_suggestion,
    p_website_url,
    p_puzzle_id,
    coalesce(p_puzzle_solved, false),
    p_source,
    false,
    false,
    p_edit_token_hash
  )
  returning * into v_row;

  return query select 'accepted'::text, v_row.id, v_row.created_at, v_row.puzzle_solved;
end;
$$;

revoke all on function public.submit_guestbook_entry(
  text, text, text, text, text, text, text, boolean, text, integer, text
) from public, anon, authenticated;

grant execute on function public.submit_guestbook_entry(
  text, text, text, text, text, text, text, boolean, text, integer, text
) to service_role;

commit;
