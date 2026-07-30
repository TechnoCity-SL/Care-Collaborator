-- Run this once in the Supabase project's SQL Editor (Dashboard > SQL Editor > New query).
-- Tracks article read counts independently of Strapi, so incrementing a read never
-- requires waking the (scale-to-zero) CMS.

create table if not exists article_reads (
  slug text primary key,
  count integer not null default 0,
  updated_at timestamptz not null default now()
);

-- Row Level Security stays on with no policies: this table is only ever touched
-- server-side via the service role key (API routes / getStaticProps), never from
-- the browser directly, so no anon/public policies are needed.
alter table article_reads enable row level security;

-- Atomic upsert-and-increment so concurrent reads of the same article can't race
-- each other into a lost update.
create or replace function increment_article_read(article_slug text)
returns void
language plpgsql
as $$
begin
  insert into article_reads (slug, count, updated_at)
  values (article_slug, 1, now())
  on conflict (slug)
  do update set count = article_reads.count + 1, updated_at = now();
end;
$$;
