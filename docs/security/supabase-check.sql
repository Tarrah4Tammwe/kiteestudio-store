-- READ-ONLY. Paste into Supabase > SQL Editor > Run. Changes nothing.
-- Shows which tables anyone holding the public "anon" key could reach,
-- and whether each storage bucket is public.

-- 1) Tables: rls_on should be TRUE for every row.
select c.relname as table_name,
       c.relrowsecurity as rls_on,
       (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as policies
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by 1;

-- 2) Buckets: product-files must be public = false.
select id, public from storage.buckets order by id;

-- 3) Product files: anything not starting with "storage:" is an old, unprotected link.
select slug, case when file_url like 'storage:%' then 'protected' when file_url is null then 'no file' else 'UNPROTECTED LINK' end as delivery
from public.products order by 2 desc, 1;
