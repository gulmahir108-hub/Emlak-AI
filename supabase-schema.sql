create extension if not exists pgcrypto;

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  title text not null,
  company text not null,
  city text not null,
  price numeric not null,
  room_type text not null,
  campaign_type text not null check (campaign_type in ('developer', 'bank')),
  interest_rate numeric not null,
  max_installment_months integer not null,
  down_payment_percent numeric not null,
  delivery_date text not null,
  area_sqm integer not null,
  description text,
  image_url text,
  is_active boolean default true,
  created_at timestamp with time zone default now()
);

alter table public.campaigns
add column if not exists user_id uuid references auth.users(id) on delete set null;

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  created_at timestamp with time zone default now(),
  unique (user_id, campaign_id)
);

create table if not exists public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_name text not null,
  company_type text not null check (company_type in ('developer', 'bank', 'agency')),
  phone text,
  city text,
  is_approved boolean default false,
  created_at timestamp with time zone default now(),
  unique(user_id)
);

alter table public.campaigns enable row level security;
alter table public.favorites enable row level security;
alter table public.business_profiles enable row level security;

drop policy if exists "campaigns_select_all" on public.campaigns;
create policy "campaigns_select_all"
on public.campaigns
for select
to anon, authenticated
using (true);

drop policy if exists "favorites_select_own" on public.favorites;
create policy "favorites_select_own"
on public.favorites
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "favorites_insert_own" on public.favorites;
create policy "favorites_insert_own"
on public.favorites
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "favorites_delete_own" on public.favorites;
create policy "favorites_delete_own"
on public.favorites
for delete
to authenticated
using (auth.uid() = user_id);

-- Admin can do everything on campaigns
drop policy if exists "campaigns_all_admin" on public.campaigns;
create policy "campaigns_all_admin"
on public.campaigns
for all
to authenticated
using (auth.jwt() ->> 'email' = current_setting('app.admin_email', true))
with check (auth.jwt() ->> 'email' = current_setting('app.admin_email', true));

-- Business profile policies
drop policy if exists "business_select_own" on public.business_profiles;
create policy "business_select_own"
on public.business_profiles
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "business_insert_own" on public.business_profiles;
create policy "business_insert_own"
on public.business_profiles
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "business_update_own" on public.business_profiles;
create policy "business_update_own"
on public.business_profiles
for update
to authenticated
using (auth.uid() = user_id);

-- Allow businesses to insert/update/delete campaigns (MVP)
drop policy if exists "campaigns_insert_own" on public.campaigns;
create policy "campaigns_insert_own"
on public.campaigns
for insert
to authenticated
with check (true);

drop policy if exists "campaigns_update_own" on public.campaigns;
create policy "campaigns_update_own"
on public.campaigns
for update
to authenticated
using (true);

drop policy if exists "campaigns_delete_own" on public.campaigns;
create policy "campaigns_delete_own"
on public.campaigns
for delete
to authenticated
using (true);

insert into public.campaigns (
  title, company, city, price, room_type, campaign_type, interest_rate,
  max_installment_months, down_payment_percent, delivery_date, area_sqm, description, image_url
) values
('Torun Center Residence', 'Torunlar GYO', 'İstanbul', 9500000, '2+1', 'developer', 0.89, 120, 20, 'Q3 2025', 95, 'Merkezi konumda yüksek yaşam standardı sunan proje.', null),
('Başkent Vadisi', 'Emlak Konut', 'Ankara', 6200000, '3+1', 'developer', 0.95, 120, 20, 'Hazır Teslim', 118, 'Aile yaşamına uygun peyzaj ve sosyal alanlar.', null),
('Urla Rezidans', 'Sur Yapı', 'İzmir', 14000000, '2+1', 'developer', 0.92, 120, 25, '2026', 110, 'Denize yakın premium segment rezidans.', null),
('Bağcılar Modern', 'Mesa', 'İstanbul', 4800000, '1+1', 'developer', 0.88, 180, 15, '2025', 65, 'Ulaşım akslarına yakın kompakt daire seçeneği.', null),
('Çankaya Residence', 'Sinpaş', 'Ankara', 7800000, '3+1', 'developer', 0.91, 120, 20, 'Hazır Teslim', 130, 'Geniş metrekareli ve prestijli yaşam alanı.', null),
('Karşıyaka Park', 'Akar GYO', 'İzmir', 6200000, '2+1', 'developer', 0.93, 120, 20, '2025', 88, 'Yatırım ve oturum için dengeli seçenek.', null),
('Ziraat Konut Kredisi', 'Ziraat Bankası', 'İstanbul', 11000000, '4+1', 'bank', 1.09, 120, 20, 'Hemen', 150, 'Banka destekli kampanyada sabit ödeme avantajı.', null),
('Garanti BBVA Konut', 'Garanti BBVA', 'Ankara', 8200000, '3+1', 'bank', 1.05, 180, 15, 'Hemen', 120, 'Uzun vade imkanı sunan banka kampanyası.', null),
('Bursa Prestij', 'Özak GYO', 'Bursa', 5500000, '2+1', 'developer', 0.87, 120, 20, '2025', 92, 'Yeni gelişen bölgede değer artış potansiyeli.', null),
('Antalya Sahil', 'Akfen GYO', 'Antalya', 13000000, '3+1', 'developer', 0.94, 120, 25, '2026', 140, 'Sahil lokasyonunda geniş aile dairesi.', null);

-- Existing veritabanında sadece fiyatları güncellemek için:
UPDATE campaigns SET price = 9500000 WHERE title = 'Torun Center Residence';
UPDATE campaigns SET price = 6200000 WHERE title = 'Başkent Vadisi';
UPDATE campaigns SET price = 14000000 WHERE title = 'Urla Rezidans';
UPDATE campaigns SET price = 4800000 WHERE title = 'Bağcılar Modern';
UPDATE campaigns SET price = 7800000 WHERE title = 'Çankaya Residence';
UPDATE campaigns SET price = 6200000 WHERE title = 'Karşıyaka Park';
UPDATE campaigns SET price = 11000000 WHERE title = 'Ziraat Konut Kredisi';
UPDATE campaigns SET price = 8200000 WHERE title = 'Garanti BBVA Konut';
UPDATE campaigns SET price = 5500000 WHERE title = 'Bursa Prestij';
UPDATE campaigns SET price = 13000000 WHERE title = 'Antalya Sahil';

-- Price alerts
create table if not exists public.price_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  city text default 'all',
  max_budget numeric not null,
  room_type text default 'all',
  campaign_type text default 'all',
  is_active boolean default true,
  created_at timestamp with time zone default now()
);

alter table public.price_alerts enable row level security;

drop policy if exists "alerts_select_own" on public.price_alerts;
create policy "alerts_select_own" on public.price_alerts
for select using (auth.uid() = user_id or user_id is null);

drop policy if exists "alerts_insert_all" on public.price_alerts;
create policy "alerts_insert_all" on public.price_alerts
for insert with check (true);

drop policy if exists "alerts_delete_own" on public.price_alerts;
create policy "alerts_delete_own" on public.price_alerts
for delete using (auth.uid() = user_id);
