create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  city text default 'Chitradurga',
  role text not null default 'user',
  verified_farmer boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  category text not null,
  price numeric,
  location_area text,
  contact_phone text,
  contact_whatsapp text,
  image_urls text[] not null default '{}',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  deal_type text not null,
  property_type text not null,
  title text not null,
  description text,
  amount numeric,
  location_area text,
  contact_phone text,
  image_urls text[] not null default '{}',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.farm_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product text not null,
  title text not null,
  description text,
  price_per_kg numeric,
  quantity text,
  harvest_date date,
  location_area text,
  contact_phone text,
  image_urls text[] not null default '{}',
  video_url text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
