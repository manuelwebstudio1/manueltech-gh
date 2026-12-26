-- ManuelTech admin CRM. Applied to the connected Supabase project.
-- Public marketing tables remain separate. Delivery projects live in client_projects
-- because public.projects is the portfolio catalogue.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text,
  phone text,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.company_settings (
  id int primary key default 1 check (id = 1),
  company_name text not null default 'ManuelTech',
  business_email text default 'manueltechgh@gmail.com',
  phone text default '0502889487',
  whatsapp text default '0502889487',
  website_url text,
  website_info text not null default '',
  address text,
  updated_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  business_name text,
  email text not null,
  phone text,
  address text,
  status text not null default 'active' check (status in ('lead', 'active', 'inactive', 'archived')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text default '',
  business_name text default '',
  service_required text default '',
  project_budget text default '',
  project_description text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'negotiating', 'converted', 'rejected')),
  source text not null default 'contact' check (source in ('contact', 'project')),
  client_id uuid references public.clients(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.client_projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete cascade,
  name text not null,
  description text,
  status text not null default 'planning' check (status in ('planning', 'in_progress', 'under_review', 'completed', 'on_hold')),
  deadline date,
  progress int not null default 0 check (progress >= 0 and progress <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.company_settings add column if not exists website_info text not null default '';

insert into public.company_settings (id) values (1) on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.company_settings enable row level security;
alter table public.clients enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_notes enable row level security;
alter table public.client_projects enable row level security;

drop policy if exists "Admins read profiles" on public.profiles;
create policy "Admins read profiles" on public.profiles for select to authenticated using (public.is_admin());

drop policy if exists "Admins update own profile" on public.profiles;
create policy "Admins update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "Admins manage company settings" on public.company_settings;
create policy "Admins manage company settings" on public.company_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage clients" on public.clients;
create policy "Admins manage clients" on public.clients for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage enquiries" on public.enquiries;
create policy "Admins manage enquiries" on public.enquiries for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Anon can submit enquiries" on public.enquiries;
create policy "Anon can submit enquiries" on public.enquiries for insert to anon
  with check (status = 'new' and source in ('contact', 'project'));

drop policy if exists "Admins manage enquiry notes" on public.enquiry_notes;
create policy "Admins manage enquiry notes" on public.enquiry_notes for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage client projects" on public.client_projects;
create policy "Admins manage client projects" on public.client_projects for all to authenticated using (public.is_admin()) with check (public.is_admin());
