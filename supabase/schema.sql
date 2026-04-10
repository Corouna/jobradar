-- Run this in your Supabase SQL editor
-- Dashboard: https://supabase.com/dashboard → your project → SQL Editor

create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  location text,
  url text,
  description_summary text,
  source text,                        -- e.g. LinkedIn, Greenhouse, company site
  date_found timestamp with time zone default now(),
  score numeric(3,1),                 -- 0.0 to 5.0
  recommended_resume text,            -- 'v1_global' | 'v2_global' | 'v3_global'
  match_reason text,                  -- one paragraph explaining why
  recommendation text,                -- 'apply' | 'skip'
  status text default 'new',          -- 'new' | 'apply' | 'applied' | 'interview' | 'offer' | 'rejected'
  notes text,                         -- user's own notes
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create index if not exists jobs_status_idx on jobs(status);
create index if not exists jobs_company_idx on jobs(company);
create index if not exists jobs_date_found_idx on jobs(date_found desc);

-- Enable Row Level Security
alter table jobs enable row level security;

-- Policy: allow all operations from service role (used by API routes)
-- Public anon key gets read-only access for the dashboard
create policy "Allow anon read" on jobs
  for select using (true);

create policy "Allow service role all" on jobs
  for all using (auth.role() = 'service_role');
