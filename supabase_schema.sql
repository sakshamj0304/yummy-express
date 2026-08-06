-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  full_name text,
  phone_number text,
  role text default 'customer' check (role in ('customer', 'admin', 'staff')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Cafe Tables
create table public.tables (
  id uuid default uuid_generate_v4() primary key,
  table_number integer not null unique,
  qr_code text unique,
  capacity integer default 2,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Menu Categories
create table public.categories (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  display_order integer default 0,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Menus (Items)
create table public.menus (
  id uuid default uuid_generate_v4() primary key,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  description text,
  price numeric(10, 2) not null,
  image_url text,
  is_veg boolean default true,
  is_available boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Orders
create table public.orders (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete set null,
  table_id uuid references public.tables(id) on delete set null,
  total_amount numeric(10, 2) not null default 0,
  status text default 'Placed' check (status in ('Placed', 'Accepted', 'Preparing', 'Ready', 'Served', 'Completed', 'Cancelled')),
  payment_status text default 'Pending' check (payment_status in ('Pending', 'Paid', 'Failed', 'Refunded')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Order Items
create table public.order_items (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  menu_id uuid references public.menus(id) on delete restrict not null,
  quantity integer not null check (quantity > 0),
  price_at_time numeric(10, 2) not null,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Setup Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.tables enable row level security;
alter table public.categories enable row level security;
alter table public.menus enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Policies (Basic MVP Setup)
-- Profiles: Users can read and update their own profile. Admins can read all.
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Tables: Anyone can view active tables. Admin can do all.
create policy "Anyone can view tables" on public.tables for select using (true);

-- Categories & Menus: Anyone can view active ones. Admin can do all.
create policy "Anyone can view categories" on public.categories for select using (true);
create policy "Anyone can view menus" on public.menus for select using (true);

-- Orders: Users can view their own orders. Admin can view/update all.
create policy "Users can view own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Users can create own orders" on public.orders for insert with check (auth.uid() = user_id);
create policy "Users can view own order items" on public.order_items for select using (
  exists (select 1 from public.orders where id = order_items.order_id and user_id = auth.uid())
);
create policy "Users can create own order items" on public.order_items for insert with check (
  exists (select 1 from public.orders where id = order_items.order_id and user_id = auth.uid())
);

-- Note: Admin policies can be refined later using a function `is_admin()`.

-- Realtime Setup
-- Enable realtime for orders so admin dashboard updates instantly
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.order_items;
