-- OnSet Solutions — Production Supabase PostgreSQL Schema
-- Run this SQL in your Supabase SQL Editor when connecting a live Supabase project.

create extension if not exists "pgcrypto";

-- 1. Site Content (singleton row keyed by 'primary')
create table if not exists public.site_content (
  id text primary key default 'primary',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Services
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  number text not null,
  slug text unique not null,
  title text not null,
  short_description text not null,
  full_description text not null,
  icon text not null default 'globe',
  accent text not null default 'blue',
  deliverables text[] not null default '{}',
  timeline text not null default '2–4 weeks',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Industry Solutions
create table if not exists public.industries (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  tagline text not null,
  description text not null,
  icon text not null default 'building',
  accent text not null default 'emerald',
  capabilities text[] not null default '{}',
  metric_label text not null default '',
  metric_value text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Portfolio Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  client text not null default '',
  industry text not null,
  category text not null,
  short_description text not null,
  challenge text not null default '',
  solution text not null default '',
  outcomes text[] not null default '{}',
  technologies text[] not null default '{}',
  image_url text not null,
  live_url text,
  featured boolean not null default true,
  year text not null default '2026',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Project Enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  company_name text not null default '',
  email text not null,
  phone text not null,
  industry text not null,
  solution_type text not null,
  description text not null,
  budget text not null,
  preferred_contact text not null check (preferred_contact in ('Email', 'Phone', 'WhatsApp')),
  status text not null default 'New' check (status in ('New', 'Contacted', 'In Progress', 'Completed')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Notification Log
create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid references public.enquiries(id) on delete cascade,
  recipient text not null,
  subject text not null,
  channel text not null default 'email',
  status text not null default 'logged',
  created_at timestamptz not null default now()
);

-- Row Level Security (RLS)
alter table public.site_content enable row level security;
alter table public.services enable row level security;
alter table public.industries enable row level security;
alter table public.projects enable row level security;
alter table public.enquiries enable row level security;
alter table public.notification_logs enable row level security;

-- Public read access for CMS content
create policy "Public read site_content" on public.site_content for select using (true);
create policy "Public read services" on public.services for select using (true);
create policy "Public read industries" on public.industries for select using (true);
create policy "Public read projects" on public.projects for select using (true);

-- Public insert access for enquiries
create policy "Public submit enquiry" on public.enquiries for insert with check (true);

-- Authenticated admin policies (restrict further by custom claim or email allowlist)
create policy "Admin manage site_content" on public.site_content for all to authenticated using (true) with check (true);
create policy "Admin manage services" on public.services for all to authenticated using (true) with check (true);
create policy "Admin manage industries" on public.industries for all to authenticated using (true) with check (true);
create policy "Admin manage projects" on public.projects for all to authenticated using (true) with check (true);
create policy "Admin manage enquiries" on public.enquiries for all to authenticated using (true) with check (true);
create policy "Admin manage notification_logs" on public.notification_logs for all to authenticated using (true) with check (true);

-- Storage bucket for uploaded project mockups
insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', true)
on conflict (id) do nothing;

create policy "Public read project images" on storage.objects
  for select using (bucket_id = 'project-images');

create policy "Authenticated upload project images" on storage.objects
  for insert to authenticated with check (bucket_id = 'project-images');
