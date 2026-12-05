create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  name text not null,
  category text not null,
  subcategory text,
  description text not null default '',
  price_paise integer not null check (price_paise > 0),
  compare_at_paise integer check (compare_at_paise is null or compare_at_paise >= price_paise),
  image_url text not null,
  images jsonb not null default '[]'::jsonb,
  sizes text[] not null default '{}',
  colours text[] not null default '{}',
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key,
  order_number text not null unique,
  customer jsonb not null,
  items jsonb not null,
  subtotal_paise integer not null check (subtotal_paise >= 0),
  discount_paise integer not null default 0 check (discount_paise >= 0),
  shipping_paise integer not null default 0 check (shipping_paise >= 0),
  total_paise integer not null check (total_paise >= 100),
  coupon_code text,
  status text not null default 'pending_payment'
    check (status in ('pending_payment','confirmed','payment_failed','payment_setup_failed','processing','shipped','delivered','cancelled','refunded')),
  payment_status text not null default 'created'
    check (payment_status in ('created','paid','failed','refunded')),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_code text not null,
  order_id uuid not null unique references public.orders(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists products_active_category_idx on public.products(is_active, category);
create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_status_idx on public.orders(status, payment_status);
create index if not exists coupon_redemptions_code_idx on public.coupon_redemptions(coupon_code);

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.coupon_redemptions enable row level security;

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products for select to anon, authenticated using (is_active = true);
revoke all on public.orders from anon, authenticated;
revoke all on public.coupon_redemptions from anon, authenticated;
revoke insert, update, delete on public.products from anon, authenticated;

create or replace function public.create_pending_store_order(
  p_id uuid, p_order_number text, p_customer jsonb, p_items jsonb,
  p_subtotal_paise integer, p_discount_paise integer, p_shipping_paise integer,
  p_total_paise integer, p_coupon_code text
) returns boolean
language plpgsql security definer set search_path = public
as $$
declare redemption_count integer;
begin
  if p_coupon_code is not null then
    perform pg_advisory_xact_lock(hashtext('balaji-coupon-' || p_coupon_code));
    select count(*) into redemption_count from public.coupon_redemptions where coupon_code = p_coupon_code;
    if redemption_count >= 100 then raise exception 'COUPON_LIMIT_REACHED'; end if;
  end if;
  insert into public.orders(id,order_number,customer,items,subtotal_paise,discount_paise,shipping_paise,total_paise,coupon_code)
  values(p_id,p_order_number,p_customer,p_items,p_subtotal_paise,p_discount_paise,p_shipping_paise,p_total_paise,p_coupon_code);
  if p_coupon_code is not null then
    insert into public.coupon_redemptions(coupon_code,order_id) values(p_coupon_code,p_id);
  end if;
  return true;
end;
$$;

revoke all on function public.create_pending_store_order(uuid,text,jsonb,jsonb,integer,integer,integer,integer,text) from public, anon, authenticated;
grant execute on function public.create_pending_store_order(uuid,text,jsonb,jsonb,integer,integer,integer,integer,text) to service_role;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products for each row execute function public.set_updated_at();
drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders for each row execute function public.set_updated_at();

-- Do not seed illustrative products. Enter owner-approved catalogue records only.
