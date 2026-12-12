-- Locks the database so ONLY the store's own server can read or write it.
-- Paste into Supabase > SQL Editor > Run. Safe to run more than once.
--
-- Why this is safe: the website never talks to Supabase from the browser.
-- Every read and write goes through the server using the service-role key,
-- which Supabase lets past these locks. The public "anon" key gets nothing.

do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    -- Row Level Security on, with no policies = no access for anon/authenticated.
    execute format('alter table public.%I enable row level security', t.tablename);
    execute format('revoke all on table public.%I from anon, authenticated', t.tablename);
  end loop;
end $$;

-- Tables created later get no anon/authenticated access by default either.
alter default privileges in schema public revoke all on tables from anon, authenticated;

-- Paid downloads stay private: buyers only ever get 60-second signed links.
update storage.buckets set public = false where id = 'product-files';
