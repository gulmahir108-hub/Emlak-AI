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
