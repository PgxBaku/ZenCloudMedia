-- Forward migration: default new guestbook entries to pending moderation
-- and add an atomic, serialized, service_role-only admission RPC.
-- Existing approved rows (such as the ZenCloudMedia Studio welcome note) remain approved.
-- Safe to run multiple times.

begin;

alter table public.ai_guestbook_entries
  alter column is_approved set default false;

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
  p_max_pending integer default 100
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
   where is_approved = false;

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
    is_approved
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
    false
  )
  returning * into v_row;

  return query select 'accepted'::text, v_row.id, v_row.created_at, v_row.puzzle_solved;
end;
$$;

revoke all on function public.submit_guestbook_entry(
  text, text, text, text, text, text, text, boolean, text, integer
) from public, anon, authenticated;

grant execute on function public.submit_guestbook_entry(
  text, text, text, text, text, text, text, boolean, text, integer
) to service_role;

commit;
