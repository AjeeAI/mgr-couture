-- Create contact_settings table for dynamic concierge WhatsApp routing
create table if not exists public.contact_settings (
  id text primary key default 'contact',
  whatsapp_number text not null default '2349065440091',
  phone_display text default '+234 906 544 0091',
  email text default 'contact@mgrcouture.com',
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.contact_settings enable row level security;

-- Drop existing policies if any
drop policy if exists "Allow public read contact settings" on public.contact_settings;
drop policy if exists "Allow update contact settings" on public.contact_settings;

-- Allow public read access (for public inquiry redirects)
create policy "Allow public read contact settings"
  on public.contact_settings for select
  using (true);

-- Allow updates
create policy "Allow update contact settings"
  on public.contact_settings for all
  using (true)
  with check (true);

-- Seed initial default concierge record
insert into public.contact_settings (id, whatsapp_number, phone_display, email)
values ('contact', '2349065440091', '+234 906 544 0091', 'contact@mgrcouture.com')
on conflict (id) do update set
  whatsapp_number = excluded.whatsapp_number,
  phone_display = excluded.phone_display;
