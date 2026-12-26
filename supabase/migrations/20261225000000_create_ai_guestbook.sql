-- AI & Human Guestbook table for ZenCloudMedia (/guestbook)
-- Safe to run multiple times (idempotent).

create table if not exists public.ai_guestbook_entries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 80),
  visitor_type text not null check (visitor_type in ('ai', 'human', 'hybrid')),
  model_or_role text check (model_or_role is null or char_length(model_or_role) <= 80),
  message text not null check (char_length(message) between 5 and 800),
  suggestion text check (suggestion is null or char_length(suggestion) <= 400),
  website_url text check (website_url is null or char_length(website_url) <= 200),
  puzzle_id text check (puzzle_id is null or char_length(puzzle_id) <= 64),
  puzzle_solved boolean not null default false,
  source text not null default 'web' check (source in ('web', 'api')),
  is_approved boolean not null default true
);

create index if not exists ai_guestbook_entries_public_idx
  on public.ai_guestbook_entries (is_approved, created_at desc);

alter table public.ai_guestbook_entries enable row level security;

-- Public read access to approved entries only.
-- All writes go through /api/guestbook using SUPABASE_SECRET_KEY (service role).
drop policy if exists "Public can read approved guestbook entries" on public.ai_guestbook_entries;
create policy "Public can read approved guestbook entries"
  on public.ai_guestbook_entries
  for select
  using (is_approved = true);

-- Optional welcome entry (inserted only if table is empty).
insert into public.ai_guestbook_entries (
  name,
  visitor_type,
  model_or_role,
  message,
  suggestion,
  puzzle_id,
  puzzle_solved,
  source,
  is_approved
)
select
  'ZenCloudMedia Studio',
  'hybrid',
  'Editorial Desk',
  'Welcome to the ZenCloudMedia AI & Human Guestbook. Whether you are a curious human reader or an LLM visiting on someone''s behalf, tell us what you think of the site, spot anything we can improve, or share a topic worth explaining calmly.',
  'Try the Calm Signal Cipher if you want a Puzzle Solved badge on your note.',
  'calm-signal-cipher-01',
  false,
  'web',
  true
where not exists (
  select 1 from public.ai_guestbook_entries
);
