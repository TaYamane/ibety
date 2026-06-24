-- イベティ Supabase スキーマ
-- 中核テーブルは events ではなく opportunities（イベント＋常設出店機会を扱うため）。
-- Supabase ダッシュボード > SQL Editor で実行してください。

-- 拡張
create extension if not exists "pgcrypto";

-- 1. users -------------------------------------------------------------------
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text unique,
  role text default 'visitor', -- visitor / vendor / organizer / admin
  phone text,
  created_at timestamptz default now()
);

-- 2. vendors -----------------------------------------------------------------
create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  shop_name text not null,
  business_type text,
  description text,
  prefecture text,
  city text,
  available_area text,
  website_url text,
  instagram_url text,
  created_at timestamptz default now()
);

-- 3. organizers --------------------------------------------------------------
create table if not exists public.organizers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  name text not null,
  type text default 'event_organizer', -- event_organizer / mall / school / city / company / other
  prefecture text,
  city text,
  address text,
  website_url text,
  contact_email text,
  contact_phone text,
  verified boolean default false,
  created_at timestamptz default now()
);

-- 4. venues ------------------------------------------------------------------
create table if not exists public.venues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  venue_type text default 'other', -- park / mall / school / station / office / public_space / other
  prefecture text,
  city text,
  address text,
  latitude numeric,
  longitude numeric,
  created_at timestamptz default now()
);

-- 5. opportunities （中核テーブル） -------------------------------------------
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid references public.organizers(id) on delete set null,
  venue_id uuid references public.venues(id) on delete set null,
  title text not null,
  opportunity_type text default 'event', -- event / permanent / school / mall / office / public_space
  description text,
  prefecture text,
  city text,
  address text,
  latitude numeric,
  longitude numeric,
  start_date date,
  end_date date,
  application_start_date date,
  application_end_date date,
  status text default 'open', -- open / closed / draft / ended / cancelled
  source_type text default 'manual', -- ai_collected / manual / organizer_submitted / admin
  source_url text,
  is_verified boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_opportunities_status on public.opportunities(status);
create index if not exists idx_opportunities_pref on public.opportunities(prefecture);
create index if not exists idx_opportunities_start on public.opportunities(start_date);

-- 6. opportunity_categories --------------------------------------------------
create table if not exists public.opportunity_categories (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid references public.opportunities(id) on delete cascade,
  category text not null
);

-- 7. vendor_applications -----------------------------------------------------
create table if not exists public.vendor_applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid references public.opportunities(id) on delete cascade,
  vendor_id uuid references public.vendors(id) on delete cascade,
  status text default 'pending', -- pending / accepted / rejected / cancelled
  message text,
  applied_at timestamptz default now()
);

-- 8. sales_reports -----------------------------------------------------------
create table if not exists public.sales_reports (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid references public.opportunities(id) on delete cascade,
  vendor_id uuid references public.vendors(id) on delete cascade,
  sales_amount integer,
  customer_count integer,
  weather text,
  menu_category text,
  booth_fee integer,
  profit_estimate integer,
  comment text,
  is_private boolean default true,
  is_verified boolean default false,
  created_at timestamptz default now()
);

-- 9. vendor_reviews ----------------------------------------------------------
create table if not exists public.vendor_reviews (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid references public.opportunities(id) on delete cascade,
  vendor_id uuid references public.vendors(id) on delete cascade,
  rating_total integer,
  rating_sales integer,
  rating_traffic integer,
  rating_operation integer,
  rating_setup integer,
  rating_repeat integer,
  review_text text,
  created_at timestamptz default now()
);

-- 10. visitor_reviews --------------------------------------------------------
create table if not exists public.visitor_reviews (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid references public.opportunities(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  rating integer,
  review_text text,
  created_at timestamptz default now()
);

-- 11. favorites --------------------------------------------------------------
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  opportunity_id uuid references public.opportunities(id) on delete cascade,
  created_at timestamptz default now(),
  unique (user_id, opportunity_id)
);

-- 12. attendance_intents -----------------------------------------------------
create table if not exists public.attendance_intents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  opportunity_id uuid references public.opportunities(id) on delete cascade,
  status text default 'interested', -- interested / going
  created_at timestamptz default now()
);

-- 13. edit_requests ----------------------------------------------------------
create table if not exists public.edit_requests (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid references public.opportunities(id) on delete cascade,
  requester_name text,
  requester_email text,
  requester_role text, -- organizer / vendor / visitor / other
  request_type text, -- correction / deletion / ownership_claim
  message text,
  status text default 'pending', -- pending / approved / rejected
  created_at timestamptz default now()
);

-- 14. organizer_claims -------------------------------------------------------
create table if not exists public.organizer_claims (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid references public.organizers(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  status text default 'pending', -- pending / approved / rejected
  verified_at timestamptz,
  created_at timestamptz default now()
);

-- 15. collection_sources -----------------------------------------------------
create table if not exists public.collection_sources (
  id uuid primary key default gen_random_uuid(),
  name text,
  url text,
  source_type text, -- city / mall / event_site / organizer_site / sns
  prefecture text,
  active boolean default true,
  last_checked_at timestamptz,
  created_at timestamptz default now()
);

-- 16. raw_collected_events ---------------------------------------------------
create table if not exists public.raw_collected_events (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.collection_sources(id) on delete cascade,
  raw_title text,
  raw_text text,
  raw_url text,
  raw_date_text text,
  ai_extracted_json jsonb,
  status text default 'pending', -- pending / imported / duplicate / rejected
  created_at timestamptz default now()
);

-- updated_at 自動更新トリガー
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_opportunities_updated on public.opportunities;
create trigger trg_opportunities_updated
  before update on public.opportunities
  for each row execute function public.set_updated_at();

-- ---- RLS（MVP最小設定） -----------------------------------------------------
-- 公開読み取り中心のMVP。書き込みは認証ユーザーに開放。
-- 本番では所有者チェックなど厳密化してください。
alter table public.opportunities enable row level security;
alter table public.opportunity_categories enable row level security;
alter table public.organizers enable row level security;
alter table public.venues enable row level security;
alter table public.vendors enable row level security;
alter table public.sales_reports enable row level security;
alter table public.vendor_reviews enable row level security;
alter table public.visitor_reviews enable row level security;
alter table public.favorites enable row level security;
alter table public.edit_requests enable row level security;

-- 公開閲覧
create policy "public read opportunities" on public.opportunities for select using (true);
create policy "public read categories" on public.opportunity_categories for select using (true);
create policy "public read organizers" on public.organizers for select using (true);
create policy "public read venues" on public.venues for select using (true);
create policy "public read vendors" on public.vendors for select using (true);
create policy "public read vendor_reviews" on public.vendor_reviews for select using (true);
create policy "public read visitor_reviews" on public.visitor_reviews for select using (true);
-- 売上は非公開フラグを尊重
create policy "read public sales" on public.sales_reports for select using (is_private = false);

-- 認証ユーザーの書き込み
create policy "auth insert sales" on public.sales_reports for insert with check (auth.uid() is not null);
create policy "auth insert vendor_reviews" on public.vendor_reviews for insert with check (auth.uid() is not null);
create policy "auth insert visitor_reviews" on public.visitor_reviews for insert with check (auth.uid() is not null);
create policy "auth manage favorites" on public.favorites for all using (auth.uid() is not null) with check (auth.uid() is not null);
-- 修正依頼は誰でも送信可
create policy "anyone insert edit_requests" on public.edit_requests for insert with check (true);
