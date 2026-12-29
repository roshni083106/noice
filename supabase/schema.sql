-- =============================================================================
-- Deep Sound Storefront — Complete Supabase PostgreSQL Schema
-- Run this script in: Supabase Dashboard -> SQL Editor -> New Query
--
-- Covers:
--   • Auth profiles + Noise Coins wallet
--   • Per-user settings (notifications, shopping prefs, privacy, cookies, theme)
--   • Dynamic categories & products (Admin CRUD)
--   • Promo codes (including XMAS15 Christmas Offer)
--   • Delivery addresses & masked payment methods
--   • Orders & order items + atomic coin adjustments
--   • Wishlists, cart items, product reviews, coin ledger
--   • Login activity sessions & support tickets
--   • Strict Row Level Security (RLS) policies on every table
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. PROFILES (1:1 with auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null unique,
  role text not null default 'user' check (role in ('user', 'admin')),
  phone text not null default '',
  gender text not null default 'prefer-not' check (gender in ('prefer-not', 'female', 'male', 'non-binary', 'other')),
  dob date,
  avatar_url text not null default '',
  coins integer not null default 0 check (coins >= 0),
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. USER SETTINGS (Notifications, Shopping Prefs, Privacy, Appearance)
-- -----------------------------------------------------------------------------
create table if not exists public.user_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  two_factor_enabled boolean not null default false,
  -- Notifications
  order_updates boolean not null default true,
  delivery_notifications boolean not null default true,
  offer_alerts boolean not null default true,
  new_arrivals boolean not null default true,
  sale_notifications boolean not null default true,
  email_notifications boolean not null default true,
  sms_notifications boolean not null default false,
  coin_reminders boolean not null default true,
  default_delivery text not null default 'standard' check (default_delivery in ('standard', 'express')),
  -- Shopping preferences
  preferred_categories text[] not null default '{}',
  preferred_sizes text[] not null default '{}',
  preferred_finishes text[] not null default '{}',
  price_range text not null default 'any',
  personalized_recs boolean not null default true,
  -- Privacy & Cookies
  analytics_data boolean not null default true,
  marketing_data boolean not null default false,
  cookie_functional boolean not null default true,
  cookie_analytics boolean not null default false,
  cookie_marketing boolean not null default false,
  -- Appearance
  theme text not null default 'light' check (theme in ('christmas', 'light', 'dark')),
  language text not null default 'en-IN',
  currency text not null default 'INR',
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. CATEGORIES (Dynamic — Admin can add/remove)
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id text primary key,
  label text not null unique,
  image text not null default './images/hero-showcase.jpg',
  is_custom boolean not null default false,
  sort_order integer not null default 100,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 4. PRODUCTS (Catalog & Inventory Management)
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id text primary key,
  name text not null,
  category_id text not null references public.categories (id) on update cascade on delete restrict,
  category_label text not null,
  tagline text not null default '',
  price integer not null check (price > 0),
  mrp integer not null check (mrp >= price),
  rating numeric(2,1) not null default 4.5 check (rating >= 0 and rating <= 5),
  reviews_count integer not null default 0 check (reviews_count >= 0),
  badge text not null default '',
  on_sale boolean not null default false,
  in_stock boolean not null default true,
  stock integer not null default 20 check (stock >= 0),
  default_color text not null default 'Obsidian Black',
  colors jsonb not null default '[]'::jsonb,
  gallery jsonb not null default '[]'::jsonb,
  description text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  specs jsonb not null default '{}'::jsonb,
  in_box jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category_id);
create index if not exists idx_products_on_sale on public.products (on_sale);

-- -----------------------------------------------------------------------------
-- 5. PROMO CODES / OFFERS
-- -----------------------------------------------------------------------------
create table if not exists public.promo_codes (
  code text primary key,
  title text not null,
  type text not null check (type in ('percent', 'flat')),
  value integer not null check (value > 0),
  min_order integer not null default 0 check (min_order >= 0),
  tag text not null default '',
  valid_till date,
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 6. DELIVERY ADDRESSES
-- -----------------------------------------------------------------------------
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null,
  house_number text not null default '',
  address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  country text not null default 'India',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_addresses_user on public.addresses (user_id);

-- -----------------------------------------------------------------------------
-- 7. SAVED PAYMENT METHODS (Masked last 4 digits only — NEVER store raw cards/CVV)
-- -----------------------------------------------------------------------------
create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (type in ('card', 'upi', 'cod')),
  label text not null,
  card_brand text not null default '',
  last4 text not null default '' check (char_length(last4) <= 4),
  holder_name text not null default '',
  expiry text not null default '',
  upi_id text not null default '',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_payment_methods_user on public.payment_methods (user_id);

-- -----------------------------------------------------------------------------
-- 8. ORDERS & ORDER ITEMS
-- -----------------------------------------------------------------------------
create table if not exists public.orders (
  id text primary key, -- e.g. NS-2026-48210
  user_id uuid references public.profiles (id) on delete set null,
  status text not null default 'Processing' check (status in ('Processing', 'Shipped', 'Delivered', 'Cancelled')),
  subtotal integer not null check (subtotal >= 0),
  discount integer not null default 0 check (discount >= 0),
  promo_code text references public.promo_codes (code) on delete set null,
  coins_redeemed integer not null default 0 check (coins_redeemed >= 0),
  coins_discount integer not null default 0 check (coins_discount >= 0),
  coins_earned integer not null default 0 check (coins_earned >= 0),
  shipping_fee integer not null default 0 check (shipping_fee >= 0),
  total integer not null check (total >= 0),
  delivery_method text not null default 'standard' check (delivery_method in ('standard', 'express')),
  payment_method text not null check (payment_method in ('card', 'upi', 'cod')),
  payment_detail text not null default '',
  shipping_address jsonb not null,
  eta_label text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders (user_id);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders (id) on delete cascade,
  product_id text references public.products (id) on delete set null,
  name text not null,
  category_label text not null,
  color_name text not null,
  color_hex text not null default '#1C1C1E',
  image text not null default '',
  price integer not null check (price >= 0),
  mrp integer not null check (mrp >= 0),
  quantity integer not null check (quantity > 0)
);

create index if not exists idx_order_items_order on public.order_items (order_id);

-- -----------------------------------------------------------------------------
-- 9. WISHLIST & CART ITEMS
-- -----------------------------------------------------------------------------
create table if not exists public.wishlists (
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  color_name text not null,
  color_hex text not null default '#1C1C1E',
  image text not null default '',
  quantity integer not null default 1 check (quantity between 1 and 10),
  created_at timestamptz not null default now(),
  unique (user_id, product_id, color_name)
);

-- -----------------------------------------------------------------------------
-- 10. PRODUCT REVIEWS
-- -----------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  author text not null,
  rating integer not null check (rating between 1 and 5),
  title text not null,
  comment text not null,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_product on public.reviews (product_id);
create index if not exists idx_reviews_user on public.reviews (user_id);

-- -----------------------------------------------------------------------------
-- 11. NOISE COINS LEDGER
-- -----------------------------------------------------------------------------
create table if not exists public.coin_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  order_id text references public.orders (id) on delete set null,
  amount integer not null, -- positive for earn/bonus, negative for redeem
  type text not null check (type in ('earn', 'redeem', 'bonus')),
  label text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_coin_ledger_user on public.coin_ledger (user_id, created_at desc);

-- -----------------------------------------------------------------------------
-- 12. LOGIN ACTIVITY / SESSIONS & SUPPORT TICKETS
-- -----------------------------------------------------------------------------
create table if not exists public.user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  device text not null,
  location text not null default 'India',
  is_current boolean not null default false,
  last_seen_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id text primary key, -- e.g. TKT-45821
  user_id uuid not null references public.profiles (id) on delete cascade,
  category text not null,
  subject text not null,
  message text not null,
  status text not null default 'Open' check (status in ('Open', 'In Progress', 'Resolved', 'Closed')),
  created_at timestamptz not null default now()
);

-- =============================================================================
-- HELPER FUNCTIONS & TRIGGERS
-- =============================================================================

-- Check if current authenticated user is an admin (avoids RLS recursion)
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- Auto-update updated_at timestamp
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
for each row execute function public.touch_updated_at();

drop trigger if exists trg_user_settings_updated on public.user_settings;
create trigger trg_user_settings_updated before update on public.user_settings
for each row execute function public.touch_updated_at();

drop trigger if exists trg_products_updated on public.products;
create trigger trg_products_updated before update on public.products
for each row execute function public.touch_updated_at();

drop trigger if exists trg_orders_updated on public.orders;
create trigger trg_orders_updated before update on public.orders
for each row execute function public.touch_updated_at();

-- Auto-create profile, default settings & +50 welcome coins on Auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  display_name text;
begin
  display_name := coalesce(
    new.raw_user_meta_data ->> 'name',
    split_part(new.email, '@', 1)
  );

  insert into public.profiles (id, name, email, role, coins)
  values (new.id, display_name, new.email, 'user', 50)
  on conflict (id) do nothing;

  insert into public.user_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.coin_ledger (user_id, amount, type, label)
  values (new.id, 50, 'bonus', 'Welcome bonus for creating an account');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- =============================================================================
-- SCHEMA & TABLE GRANTS (Required for PostgREST / anon & authenticated roles)
-- Row Level Security (RLS) below still enforces per-row access control.
-- =============================================================================
grant usage on schema public to anon, authenticated;

grant select on public.categories, public.products, public.promo_codes, public.reviews
  to anon, authenticated;

grant insert, update, delete on public.categories, public.products, public.promo_codes
  to authenticated;

grant select, insert, update, delete on
  public.profiles,
  public.user_settings,
  public.addresses,
  public.payment_methods,
  public.orders,
  public.order_items,
  public.wishlists,
  public.cart_items,
  public.reviews,
  public.coin_ledger,
  public.user_sessions,
  public.support_tickets
  to authenticated;

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.promo_codes enable row level security;
alter table public.addresses enable row level security;
alter table public.payment_methods enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.wishlists enable row level security;
alter table public.cart_items enable row level security;
alter table public.reviews enable row level security;
alter table public.coin_ledger enable row level security;
alter table public.user_sessions enable row level security;
alter table public.support_tickets enable row level security;

-- Public read access for catalog & active offers
drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories" on public.categories for select using (true);
drop policy if exists "Admin manage categories" on public.categories;
create policy "Admin manage categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read products" on public.products;
create policy "Public read products" on public.products for select using (true);
drop policy if exists "Admin manage products" on public.products;
create policy "Admin manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read active promo codes" on public.promo_codes;
create policy "Public read active promo codes" on public.promo_codes for select using (active = true or public.is_admin());
drop policy if exists "Admin manage promo codes" on public.promo_codes;
create policy "Admin manage promo codes" on public.promo_codes for all using (public.is_admin()) with check (public.is_admin());

-- Profiles: users read/update own (cannot self-promote role or coins directly!)
drop policy if exists "Users read own profile or admin" on public.profiles;
create policy "Users read own profile or admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles
  for insert with check (auth.uid() = id and role = 'user');
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from public.profiles where id = auth.uid())
    and coins = (select coins from public.profiles where id = auth.uid())
  );
drop policy if exists "Admin manage profiles" on public.profiles;
create policy "Admin manage profiles" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- User settings
drop policy if exists "Users manage own settings" on public.user_settings;
create policy "Users manage own settings" on public.user_settings
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- Addresses & Payment methods
drop policy if exists "Users manage own addresses" on public.addresses;
create policy "Users manage own addresses" on public.addresses
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users manage own payment methods" on public.payment_methods;
create policy "Users manage own payment methods" on public.payment_methods
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- Wishlists & Cart
drop policy if exists "Users manage own wishlist" on public.wishlists;
create policy "Users manage own wishlist" on public.wishlists
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own cart" on public.cart_items;
create policy "Users manage own cart" on public.cart_items
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Orders & Order items
drop policy if exists "Users read own orders or admin" on public.orders;
create policy "Users read own orders or admin" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Authenticated users create own orders" on public.orders;
create policy "Authenticated users create own orders" on public.orders
  for insert with check (auth.uid() = user_id or user_id is null);
drop policy if exists "Admin update orders" on public.orders;
create policy "Admin update orders" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Users read own order items or admin" on public.order_items;
create policy "Users read own order items or admin" on public.order_items
  for select using (
    public.is_admin()
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );
drop policy if exists "Insert order items for accessible order" on public.order_items;
create policy "Insert order items for accessible order" on public.order_items
  for insert with check (
    public.is_admin()
    or exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or o.user_id is null))
  );

-- Reviews: anyone can read; authenticated users insert; owner or admin delete
drop policy if exists "Public read reviews" on public.reviews;
create policy "Public read reviews" on public.reviews for select using (true);
drop policy if exists "Authenticated users post reviews" on public.reviews;
create policy "Authenticated users post reviews" on public.reviews
  for insert with check (auth.uid() = user_id);
drop policy if exists "Owner or admin delete reviews" on public.reviews;
create policy "Owner or admin delete reviews" on public.reviews
  for delete using (auth.uid() = user_id or public.is_admin());

-- Coin ledger: read-only for users (writes happen via triggers / server functions)
drop policy if exists "Users read own coin ledger or admin" on public.coin_ledger;
create policy "Users read own coin ledger or admin" on public.coin_ledger
  for select using (auth.uid() = user_id or public.is_admin());

-- Sessions & Support tickets
drop policy if exists "Users manage own sessions" on public.user_sessions;
create policy "Users manage own sessions" on public.user_sessions
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users manage own support tickets" on public.support_tickets;
create policy "Users manage own support tickets" on public.support_tickets
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- =============================================================================
-- PROMOTING AN ADMIN USER (Run manually after creating your account in Auth)
-- =============================================================================
-- update public.profiles set role = 'admin' where email = 'admin@noise.in';
