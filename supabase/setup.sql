-- MGR Couture: security rules, inquiry tracking and garment details.
-- Run once in Supabase > SQL Editor. Safe to run again.
--
-- BEFORE RUNNING: replace the email below with the one you use to sign in to /admin.
-- If it matches no account, the script stops and changes nothing.
--
-- It REPLACES every existing access rule (RLS policy) on inquiries,
-- catalog_items and contact_settings. It does not delete any data.

begin;

-- 1. Who counts as staff -----------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security; -- no policies: not readable or writable through the API

do $$
declare
  admin_email text := 'YOUR-ADMIN-LOGIN@example.com'; -- <<< CHANGE THIS
begin
  insert into public.admins (user_id)
  select id from auth.users where lower(email) = lower(admin_email)
  on conflict do nothing;

  if not exists (
    select 1 from public.admins a join auth.users u on u.id = a.user_id
    where lower(u.email) = lower(admin_email)
  ) then
    raise exception 'No account found for %. Edit admin_email at the top of this script. Nothing was changed.', admin_email;
  end if;
end $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

-- 2. Inquiry tracking --------------------------------------------------------
alter table public.inquiries add column if not exists status text not null default 'new';
alter table public.inquiries drop constraint if exists inquiries_status_check;
alter table public.inquiries add constraint inquiries_status_check
  check (status in ('new', 'contacted', 'in_production', 'completed', 'archived'));

-- Optional details shown on each garment's page
alter table public.catalog_items add column if not exists fabric text;
alter table public.catalog_items add column if not exists making_time text;

-- 3. Access rules ------------------------------------------------------------
do $$
declare p record;
begin
  for p in
    select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('inquiries', 'catalog_items', 'contact_settings')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

alter table public.inquiries        enable row level security;
alter table public.catalog_items    enable row level security;
alter table public.contact_settings enable row level security;

-- Visitors may send an inquiry but never read one.
create policy "Anyone can send an inquiry" on public.inquiries
  for insert to anon, authenticated
  with check (
    status = 'new'
    and char_length(full_name) between 1 and 200
    and char_length(coalesce(email, '')) <= 320
    and char_length(coalesce(phone, '')) <= 40
    and char_length(coalesce(sku_reference, '')) <= 500
    and char_length(coalesce(special_requests, '')) <= 5000
  );
create policy "Staff manage inquiries" on public.inquiries
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Anyone can view the catalog" on public.catalog_items for select using (true);
create policy "Staff manage the catalog" on public.catalog_items
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Anyone can view contact details" on public.contact_settings for select using (true);
create policy "Staff manage contact details" on public.contact_settings
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

commit;

-- Make the new column and function visible to the API straight away.
notify pgrst, 'reload schema';
