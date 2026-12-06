create extension if not exists pgcrypto;

-- Contact form inquiries --------------------------------------------------
create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  project_brief text not null check (char_length(project_brief) between 10 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.contact_submissions add column if not exists is_read boolean not null default false;

-- Site settings: general text, theme colours/fonts, custom CSS -------------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Editable content: products, services, steps, pricing, testimonials, faqs, metrics
create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  collection text not null,
  position integer not null default 0,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists content_items_collection_idx on public.content_items (collection, position);

-- Uploaded images (stored base64 so no extra storage bucket is needed) -----
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mime text not null,
  size integer not null,
  data text not null,
  created_at timestamptz not null default now()
);

-- Admin accounts created through the sign-up form (passwords are scrypt hashes) ---
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  role text not null default 'editor',
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.site_settings enable row level security;
alter table public.content_items enable row level security;
alter table public.media enable row level security;

grant select, insert, update, delete on table
  public.contact_submissions, public.site_settings, public.content_items, public.media, public.admin_users
  to service_role;

-- All access goes through the Express API with the service role key.
-- No policies are created, so the public anon key cannot read or write anything.
-- Keep that key in the server environment and never add it to the Next.js client.
