-- OnSet Solutions — Hardened Production Supabase PostgreSQL Schema
-- All admin mutations run server-side through Next.js API routes authenticated by HMAC session cookies
-- using SUPABASE_SERVICE_ROLE_KEY (never exposed to the browser).

create extension if not exists "pgcrypto";

create table if not exists public.site_content (
  id text primary key default 'primary',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id text primary key default ('srv-' || substr(md5(random()::text || clock_timestamp()::text), 1, 8)),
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

create table if not exists public.industries (
  id text primary key default ('ind-' || substr(md5(random()::text || clock_timestamp()::text), 1, 8)),
  slug text unique not null,
  name text not null,
  tagline text not null,
  description text not null,
  icon text not null default 'building2',
  accent text not null default 'emerald',
  capabilities text[] not null default '{}',
  metric_label text not null default '',
  metric_value text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key default ('prj-' || substr(md5(random()::text || clock_timestamp()::text), 1, 8)),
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
  live_url text not null default '',
  featured boolean not null default true,
  year text not null default '2026',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id text primary key default ('enq-' || substr(md5(random()::text || clock_timestamp()::text), 1, 8)),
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

create table if not exists public.notification_logs (
  id text primary key default ('notif-' || substr(md5(random()::text || clock_timestamp()::text), 1, 8)),
  enquiry_id text references public.enquiries(id) on delete cascade,
  recipient text not null,
  subject text not null,
  channel text not null default 'log',
  status text not null default 'logged',
  created_at timestamptz not null default now()
);

create index if not exists idx_services_sort_order on public.services (sort_order);
create index if not exists idx_industries_sort_order on public.industries (sort_order);
create index if not exists idx_projects_sort_order on public.projects (sort_order);
create index if not exists idx_enquiries_created_at on public.enquiries (created_at desc);
create index if not exists idx_enquiries_status on public.enquiries (status);
create index if not exists idx_notification_logs_enquiry_id on public.notification_logs (enquiry_id);

alter table public.site_content enable row level security;
alter table public.services enable row level security;
alter table public.industries enable row level security;
alter table public.projects enable row level security;
alter table public.enquiries enable row level security;
alter table public.notification_logs enable row level security;

create policy "Public read site_content" on public.site_content for select to anon, authenticated using (true);
create policy "Public read services" on public.services for select to anon, authenticated using (true);
create policy "Public read industries" on public.industries for select to anon, authenticated using (true);
create policy "Public read projects" on public.projects for select to anon, authenticated using (true);

revoke all on public.site_content, public.services, public.industries, public.projects, public.enquiries, public.notification_logs from anon, authenticated;
grant select on public.site_content, public.services, public.industries, public.projects to anon, authenticated;
grant insert on public.enquiries to anon, authenticated;

create policy "Public submit enquiry" on public.enquiries for insert to anon, authenticated with check (status = 'New' and notes = '');

insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', true)
on conflict (id) do nothing;

create policy "Public read project images" on storage.objects
  for select to anon, authenticated using (bucket_id = 'project-images');
