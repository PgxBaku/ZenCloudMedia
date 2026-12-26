begin;

-- Forward migration: column-level SELECT grants for public roles
-- and revision counter for optimistic concurrency on moderation/editing.
-- Safe to run multiple times.

alter table public.ai_guestbook_entries
  add column if not exists revision integer not null default 1;

-- Prevent anon/authenticated from reading private columns
-- (edit_token_hash, delete_requested, delete_request_reason, etc.).
revoke all on table public.ai_guestbook_entries from anon, authenticated;
grant select (
  id,
  created_at,
  name,
  visitor_type,
  model_or_role,
  message,
  suggestion,
  website_url,
  puzzle_id,
  puzzle_solved,
  source
) on table public.ai_guestbook_entries to anon, authenticated;

commit;
