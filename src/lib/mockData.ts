// モックデータ
// Supabase 未接続でも一覧・詳細・売上・レビューが確認できるサンプルデータ。
// サンプル opportunity は 10 件。

import {
  CategoryItem,
  Opportunity,
  OpportunityWithRelations,
  Organizer,
  SalesReport,
  User,
  Vendor,
  VendorApplication,
  VendorApplicationWithOpportunity,
  ApplicationForOrganizer,
  ApplicationStatus,
  OpportunityInput,
  OpportunityStatus,
  SalesReportInput,
  SalesReportWithOpportunity,
  VendorReview,
  Venue,
} from '@/types';
import { colors } from '@/lib/theme';

// ---- カテゴリ --------------------------------------------------------------
export const categories: CategoryItem[] = [
  { key: 'all', label: 'すべて', emoji: '🎪', color: colors.primary },
  { key: 'gourmet', label: 'グルメ', emoji: '🍔', color: colors.orange },
  { key: 'handmade', label: 'ハンドメイド', emoji: '🧶', color: colors.pink },
  { key: 'music', label: '音楽', emoji: '🎵', color: colors.primary },
  { key: 'festival', label: 'お祭り', emoji: '🏮', color: colors.orange },
  { key: 'sports', label: 'スポーツ', emoji: '⚽️', color: colors.green },
  { key: 'flea', label: 'フリマ', emoji: '🛍️', color: colors.yellow },
  { key: 'art', label: 'アート', emoji: '🎨', color: colors.pink },
  { key: 'kids', label: 'キッズ・親子', emoji: '🧸', color: colors.green },
];

// ---- ユーザー（ログイン中の想定） -----------------------------------------
export const currentUser: User = {
  id: 'user-1',
  name: 'イベティ太郎',
  email: 'taro@ibety.app',
  role: 'vendor',
  phone: '090-0000-0000',
  created_at: '2025-01-10T09:00:00Z',
};

// ---- 出店者プロフィール ----------------------------------------------------
export const currentVendor: Vendor = {
  id: 'vendor-1',
  user_id: 'user-1',
  shop_name: 'たろう焼き菓子店',
  business_type: 'グルメ（焼き菓子・スイーツ）',
  description: '国産小麦と発酵バターを使った焼き菓子を中心に、各地のイベントに出店しています。',
  prefecture: '東京都',
  city: '世田谷区',
  available_area: '関東一円（東京・神奈川・千葉・埼玉）',
  website_url: 'https://example.com/taro-bake',
  instagram_url: 'https://instagram.com/taro_bake',
  created_at: '2025-01-10T09:00:00Z',
};

// ---- 主催者 ----------------------------------------------------------------
export const organizers: Organizer[] = [
  {
    id: 'org-1',
    name: 'グルメフェス実行委員会',
    type: 'event_organizer',
    prefecture: '東京都',
    city: '渋谷区',
    address: '渋谷区代々木1-1-1',
    website_url: 'https://example.com/gourmetfes',
    contact_email: 'info@gourmetfes.example.com',
    contact_phone: '03-0000-0001',
    verified: true,
    created_at: '2024-12-01T09:00:00Z',
  },
  {
    id: 'org-2',
    name: '鶴見緑地マルシェ事務局',
    type: 'event_organizer',
    prefecture: '大阪府',
    city: '大阪市',
    address: '鶴見区緑地公園2-163',
    website_url: 'https://example.com/marche-osaka',
    contact_email: 'info@marche-osaka.example.com',
    contact_phone: '06-0000-0002',
    verified: true,
    created_at: '2024-12-05T09:00:00Z',
  },
  {
    id: 'org-3',
    name: 'みなとみらい商業施設運営',
    type: 'mall',
    prefecture: '神奈川県',
    city: '横浜市',
    address: '横浜市西区みなとみらい3-1',
    website_url: 'https://example.com/mm-mall',
    contact_email: 'event@mm-mall.example.com',
    contact_phone: '045-000-0003',
    verified: false,
    created_at: '2025-02-01T09:00:00Z',
  },
  {
    id: 'org-4',
    name: '稲毛海浜公園イベント課',
    type: 'city',
    prefecture: '千葉県',
    city: '千葉市',
    address: '千葉市美浜区高浜7-2-1',
    website_url: 'https://example.com/inage-park',
    contact_email: 'park@inage.example.com',
    contact_phone: '043-000-0004',
    verified: true,
    created_at: '2025-01-20T09:00:00Z',
  },
  {
    id: 'org-5',
    name: 'さくら小学校PTA',
    type: 'school',
    prefecture: '埼玉県',
    city: 'さいたま市',
    address: 'さいたま市浦和区桜1-1',
    website_url: null,
    contact_email: 'pta@sakura-es.example.com',
    contact_phone: null,
    verified: false,
    created_at: '2025-03-01T09:00:00Z',
  },
];

// ---- 会場 ------------------------------------------------------------------
export const venues: Venue[] = [
  {
    id: 'venue-1',
    name: '代々木公園 イベント広場',
    venue_type: 'park',
    prefecture: '東京都',
    city: '渋谷区',
    address: '渋谷区代々木神園町2-1',
    latitude: 35.6716,
    longitude: 139.6949,
    created_at: '2024-12-01T09:00:00Z',
  },
  {
    id: 'venue-2',
    name: '花博記念公園 鶴見緑地',
    venue_type: 'park',
    prefecture: '大阪府',
    city: '大阪市',
    address: '鶴見区緑地公園2-163',
    latitude: 34.7211,
    longitude: 135.5651,
    created_at: '2024-12-05T09:00:00Z',
  },
  {
    id: 'venue-3',
    name: 'みなとみらいセンタープラザ',
    venue_type: 'mall',
    prefecture: '神奈川県',
    city: '横浜市',
    address: '横浜市西区みなとみらい3-1',
    latitude: 35.4581,
    longitude: 139.6317,
    created_at: '2025-02-01T09:00:00Z',
  },
  {
    id: 'venue-4',
    name: '稲毛海浜公園',
    venue_type: 'public_space',
    prefecture: '千葉県',
    city: '千葉市',
    address: '千葉市美浜区高浜7-2-1',
    latitude: 35.6256,
    longitude: 140.0594,
    created_at: '2025-01-20T09:00:00Z',
  },
  {
    id: 'venue-5',
    name: 'さくら小学校 校庭',
    venue_type: 'school',
    prefecture: '埼玉県',
    city: 'さいたま市',
    address: 'さいたま市浦和区桜1-1',
    latitude: 35.8617,
    longitude: 139.6455,
    created_at: '2025-03-01T09:00:00Z',
  },
];

// ---- イベント/出店機会（10件） --------------------------------------------
// 画像は Unsplash のキーワード画像（オフライン時はプレースホルダー扱い）。
export const opportunityImages: Record<string, string> = {
  'opp-1': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80',
  'opp-2': 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&q=80',
  'opp-3': 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800&q=80',
  'opp-4': 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80',
  'opp-5': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
  'opp-6': 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80',
  'opp-7': 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&q=80',
  'opp-8': 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&q=80',
  'opp-9': 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80',
  'opp-10': 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?w=800&q=80',
};

const baseOpp = (o: Partial<Opportunity> & { id: string; title: string }): Opportunity => ({
  organizer_id: null,
  venue_id: null,
  opportunity_type: 'event',
  description: null,
  prefecture: null,
  city: null,
  address: null,
  latitude: null,
  longitude: null,
  start_date: null,
  end_date: null,
  application_start_date: null,
  application_end_date: null,
  status: 'open',
  source_type: 'manual',
  source_url: null,
  is_verified: false,
  created_at: '2025-05-01T09:00:00Z',
  updated_at: '2025-05-01T09:00:00Z',
  ...o,
});

const rawOpportunities: Opportunity[] = [
  baseOpp({
    id: 'opp-1',
    organizer_id: 'org-1',
    venue_id: 'venue-1',
    title: '東京グルメフェス2026',
    opportunity_type: 'event',
    description:
      '全国の人気グルメが大集合！キッチンカーやスイーツ、ご当地グルメなど盛りだくさんの食の祭典です。家族みんなで楽しめます。',
    prefecture: '東京都',
    city: '渋谷区',
    address: '渋谷区代々木神園町2-1 イベント広場',
    start_date: '2026-06-27',
    end_date: '2026-06-28',
    application_start_date: '2026-04-01',
    application_end_date: '2026-06-10',
    status: 'open',
    source_type: 'organizer_submitted',
    source_url: 'https://example.com/gourmetfes2026',
    is_verified: true,
  }),
  baseOpp({
    id: 'opp-2',
    organizer_id: 'org-2',
    venue_id: 'venue-2',
    title: '手づくりマルシェ in 大阪',
    opportunity_type: 'event',
    description:
      'ハンドメイド作家が集まる人気マルシェ。アクセサリー・雑貨・焼き菓子など、こだわりの手づくり品が並びます。',
    prefecture: '大阪府',
    city: '大阪市',
    address: '鶴見区緑地公園2-163 花博記念公園',
    start_date: '2026-06-28',
    end_date: '2026-06-28',
    application_start_date: '2026-04-15',
    application_end_date: '2026-06-15',
    status: 'open',
    source_type: 'manual',
    is_verified: true,
  }),
  baseOpp({
    id: 'opp-3',
    organizer_id: 'org-4',
    venue_id: 'venue-4',
    title: 'Sunset Music Fes 2026',
    opportunity_type: 'event',
    description:
      '海辺で夕日を見ながら音楽を楽しむ野外フェス。フードエリアの出店者を募集中です。',
    prefecture: '千葉県',
    city: '千葉市',
    address: '千葉市美浜区高浜7-2-1 稲毛海浜公園',
    start_date: '2026-07-04',
    end_date: '2026-07-05',
    application_start_date: '2026-05-01',
    application_end_date: '2026-06-20',
    status: 'open',
    source_type: 'ai_collected',
    source_url: 'https://example.com/sunsetfes',
    is_verified: false,
  }),
  baseOpp({
    id: 'opp-4',
    organizer_id: 'org-3',
    venue_id: 'venue-3',
    title: '横浜ベイサイドマルシェ 出店者募集',
    opportunity_type: 'mall',
    description:
      'みなとみらいの商業施設プラザで開催する週末マルシェ。来館者数が多く集客が見込めます。',
    prefecture: '神奈川県',
    city: '横浜市',
    address: '横浜市西区みなとみらい3-1',
    start_date: '2026-07-11',
    end_date: '2026-07-12',
    application_start_date: '2026-05-10',
    application_end_date: '2026-06-30',
    status: 'open',
    source_type: 'organizer_submitted',
    is_verified: true,
  }),
  baseOpp({
    id: 'opp-5',
    organizer_id: 'org-1',
    venue_id: 'venue-1',
    title: '夏のビアガーデンフェス',
    opportunity_type: 'event',
    description:
      'クラフトビールとフードのコラボイベント。ビールに合うフードの出店者を募集しています。',
    prefecture: '東京都',
    city: '渋谷区',
    address: '渋谷区代々木神園町2-1',
    start_date: '2026-07-18',
    end_date: '2026-07-20',
    application_start_date: '2026-05-20',
    application_end_date: '2026-07-01',
    status: 'open',
    source_type: 'manual',
    is_verified: true,
  }),
  baseOpp({
    id: 'opp-6',
    organizer_id: 'org-3',
    venue_id: 'venue-3',
    title: 'みなとみらい常設出店ブース',
    opportunity_type: 'permanent',
    description:
      '商業施設内の常設出店スペース。月単位での出店が可能で、安定した売上が見込めます。学校・施設での常設出店の先行事例です。',
    prefecture: '神奈川県',
    city: '横浜市',
    address: '横浜市西区みなとみらい3-1',
    start_date: null,
    end_date: null,
    application_start_date: '2026-06-01',
    application_end_date: '2026-08-31',
    status: 'open',
    source_type: 'organizer_submitted',
    is_verified: true,
  }),
  baseOpp({
    id: 'opp-7',
    organizer_id: 'org-5',
    venue_id: 'venue-5',
    title: 'さくら小学校 夏祭り 出店募集',
    opportunity_type: 'school',
    description:
      '地域の小学校で開催する夏祭り。キッチンカーや縁日の出店者を募集しています。地域貢献にもつながります。',
    prefecture: '埼玉県',
    city: 'さいたま市',
    address: 'さいたま市浦和区桜1-1',
    start_date: '2026-08-01',
    end_date: '2026-08-01',
    application_start_date: '2026-06-01',
    application_end_date: '2026-07-10',
    status: 'open',
    source_type: 'manual',
    is_verified: false,
  }),
  baseOpp({
    id: 'opp-8',
    organizer_id: 'org-2',
    venue_id: 'venue-2',
    title: '大阪ハンドメイドパーク2026',
    opportunity_type: 'event',
    description:
      '関西最大級のハンドメイドイベント。作家同士の交流も盛んで、リピーター出店者多数。',
    prefecture: '大阪府',
    city: '大阪市',
    address: '鶴見区緑地公園2-163',
    start_date: '2026-05-30',
    end_date: '2026-05-31',
    application_start_date: '2026-03-01',
    application_end_date: '2026-05-01',
    status: 'closed',
    source_type: 'manual',
    is_verified: true,
  }),
  baseOpp({
    id: 'opp-9',
    organizer_id: 'org-4',
    venue_id: 'venue-4',
    title: '稲毛ビーチマーケット',
    opportunity_type: 'public_space',
    description:
      '海辺の公共スペースで開催するフリーマーケット＆フードマーケット。家族連れに人気。',
    prefecture: '千葉県',
    city: '千葉市',
    address: '千葉市美浜区高浜7-2-1',
    start_date: '2026-06-21',
    end_date: '2026-06-21',
    application_start_date: '2026-04-01',
    application_end_date: '2026-06-01',
    status: 'ended',
    source_type: 'ai_collected',
    is_verified: false,
  }),
  baseOpp({
    id: 'opp-10',
    organizer_id: 'org-1',
    venue_id: 'venue-1',
    title: '代々木アート＆クラフトフェア',
    opportunity_type: 'event',
    description:
      'アート作品とクラフトが集まる週末フェア。ギャラリー出店やワークショップ出店も歓迎。',
    prefecture: '東京都',
    city: '渋谷区',
    address: '渋谷区代々木神園町2-1',
    start_date: '2026-07-25',
    end_date: '2026-07-26',
    application_start_date: '2026-05-25',
    application_end_date: '2026-07-05',
    status: 'open',
    source_type: 'manual',
    is_verified: true,
  }),
];

// opportunity ごとのカテゴリ
const categoryMap: Record<string, string[]> = {
  'opp-1': ['グルメ', 'フード', '家族向け'],
  'opp-2': ['ハンドメイド', '雑貨'],
  'opp-3': ['音楽', 'フード'],
  'opp-4': ['ハンドメイド', 'グルメ'],
  'opp-5': ['グルメ', 'お祭り'],
  'opp-6': ['常設', 'グルメ'],
  'opp-7': ['お祭り', 'キッズ・親子'],
  'opp-8': ['ハンドメイド', 'アート'],
  'opp-9': ['フリマ', 'グルメ'],
  'opp-10': ['アート', 'ハンドメイド'],
};

// ---- 売上報告（集計表示用） -----------------------------------------------
export const salesReports: SalesReport[] = [
  {
    id: 'sales-1',
    opportunity_id: 'opp-1',
    vendor_id: 'vendor-1',
    sales_amount: 128500,
    customer_count: 240,
    weather: '晴れ',
    menu_category: '焼き菓子',
    booth_fee: 15000,
    profit_estimate: 80000,
    comment: '来場者数が多く、売上目標を超えました！運営のサポートも丁寧で安心して出店できました。',
    is_private: false,
    is_verified: true,
    created_at: '2026-05-19T20:00:00Z',
  },
  {
    id: 'sales-2',
    opportunity_id: 'opp-1',
    vendor_id: 'vendor-2',
    sales_amount: 96800,
    customer_count: 180,
    weather: '曇り',
    menu_category: 'ドリンク',
    booth_fee: 15000,
    profit_estimate: 55000,
    comment: 'お客様の層も良く、リピーターも多かったです。ブースの場所も分かりやすかった。',
    is_private: false,
    is_verified: true,
    created_at: '2026-05-19T20:30:00Z',
  },
  {
    id: 'sales-3',
    opportunity_id: 'opp-2',
    vendor_id: 'vendor-1',
    sales_amount: 88700,
    customer_count: 150,
    weather: '晴れ',
    menu_category: '焼き菓子',
    booth_fee: 8000,
    profit_estimate: 60000,
    comment: 'ハンドメイド客層と相性が良く、客単価が高かったです。',
    is_private: false,
    is_verified: false,
    created_at: '2026-05-26T19:00:00Z',
  },
  {
    id: 'sales-4',
    opportunity_id: 'opp-8',
    vendor_id: 'vendor-1',
    sales_amount: 142000,
    customer_count: 260,
    weather: '晴れ',
    menu_category: '焼き菓子',
    booth_fee: 10000,
    profit_estimate: 95000,
    comment: '関西最大級だけあって集客力抜群。搬入もスムーズでした。',
    is_private: false,
    is_verified: true,
    created_at: '2026-05-31T20:00:00Z',
  },
];

// ---- 出店レビュー ----------------------------------------------------------
export const vendorReviews: VendorReview[] = [
  {
    id: 'vrev-1',
    opportunity_id: 'opp-1',
    vendor_id: 'vendor-1',
    rating_total: 5,
    rating_sales: 5,
    rating_traffic: 5,
    rating_operation: 5,
    rating_setup: 4,
    rating_repeat: 5,
    review_text: '来場者数が多く、売上も目標を超えました。運営の方のサポートも丁寧で安心して出店できました。',
    created_at: '2026-05-19T21:00:00Z',
  },
  {
    id: 'vrev-2',
    opportunity_id: 'opp-1',
    vendor_id: 'vendor-2',
    rating_total: 4,
    rating_sales: 4,
    rating_traffic: 4,
    rating_operation: 5,
    rating_setup: 4,
    rating_repeat: 4,
    review_text: 'お客様の層も良く、リピーターも多かったです。ブースの場所も分かりやすかったです。',
    created_at: '2026-05-19T21:10:00Z',
  },
  {
    id: 'vrev-3',
    opportunity_id: 'opp-8',
    vendor_id: 'vendor-1',
    rating_total: 5,
    rating_sales: 5,
    rating_traffic: 5,
    rating_operation: 4,
    rating_setup: 5,
    rating_repeat: 5,
    review_text: '搬入動線がよく整理されていて、設営がとても楽でした。また出店したいです。',
    created_at: '2026-05-31T21:00:00Z',
  },
];

// 他の出店者（レビュー表示用）
export const vendorsById: Record<string, Vendor> = {
  'vendor-1': currentVendor,
  'vendor-2': {
    id: 'vendor-2',
    user_id: 'user-2',
    shop_name: 'カフェひなた',
    business_type: 'グルメ（ドリンク）',
    prefecture: '東京都',
    city: '中野区',
    available_area: '東京都内',
    description: 'こだわりのコーヒーとレモネードのお店。',
    website_url: null,
    instagram_url: 'https://instagram.com/cafe_hinata',
    created_at: '2025-02-01T09:00:00Z',
  },
};

// ---- ヘルパー：リレーション付き opportunity を組み立て ----------------------
const organizersById = Object.fromEntries(organizers.map((o) => [o.id, o]));
const venuesById = Object.fromEntries(venues.map((v) => [v.id, v]));

export const opportunities: OpportunityWithRelations[] = rawOpportunities.map((o) => ({
  ...o,
  organizer: o.organizer_id ? organizersById[o.organizer_id] ?? null : null,
  venue: o.venue_id ? venuesById[o.venue_id] ?? null : null,
  categories: categoryMap[o.id] ?? [],
  applicationOpen: o.status === 'open',
}));

export function getOpportunityById(id: string): OpportunityWithRelations | undefined {
  return opportunities.find((o) => o.id === id);
}

export function getSalesReportsForOpportunity(id: string): SalesReport[] {
  return salesReports.filter((s) => s.opportunity_id === id && !s.is_private);
}

export function getVendorReviewsForOpportunity(id: string): VendorReview[] {
  return vendorReviews.filter((r) => r.opportunity_id === id);
}

// 今週末のイベント（開催日が直近の open のもの）
export const weekendOpportunities = opportunities
  .filter((o) => o.status === 'open' && o.start_date)
  .slice(0, 5);

// 近くのイベント（東京・神奈川を想定）
export const nearbyOpportunities = opportunities.filter(
  (o) => o.prefecture === '東京都' || o.prefecture === '神奈川県',
);

// 出店募集中
export const recruitingOpportunities = opportunities.filter((o) => o.applicationOpen);

// ---- 出店応募（モック・インメモリ） ----------------------------------------
// Supabase 未接続時の応募データ。アプリ実行中のみ保持され、再起動でリセットされます。
import { isActiveApplication } from '@/lib/format';

let mockIdCounter = 1;
// デモ用の初期応募データ（モック時のみ）。
// vendor-1=current vendor / vendor-2=カフェひなた。org-1 が opp-1/opp-5/opp-10 を主催。
export const mockApplications: VendorApplication[] = [
  {
    id: 'mock-app-seed-1',
    opportunity_id: 'opp-1', // org-1
    vendor_id: 'vendor-1',
    status: 'accepted',
    message: null,
    applied_at: '2026-06-01T10:00:00Z',
  },
  {
    id: 'mock-app-seed-2',
    opportunity_id: 'opp-3', // org-4（current vendorの申込中）
    vendor_id: 'vendor-1',
    status: 'pending',
    message: '焼き菓子で出店希望です',
    applied_at: '2026-06-10T10:00:00Z',
  },
  {
    id: 'mock-app-seed-3',
    opportunity_id: 'opp-5', // org-1（主催者が承認/見送りする対象）
    vendor_id: 'vendor-2',
    status: 'pending',
    message: 'ドリンクで出店希望です',
    applied_at: '2026-06-12T10:00:00Z',
  },
  {
    id: 'mock-app-seed-4',
    opportunity_id: 'opp-10', // org-1（キャンセル申請中）
    vendor_id: 'vendor-2',
    status: 'cancel_requested',
    message: null,
    applied_at: '2026-06-08T10:00:00Z',
  },
];

function toWithOpportunity(a: VendorApplication): VendorApplicationWithOpportunity {
  const opp = getOpportunityById(a.opportunity_id);
  return {
    ...a,
    opportunity: opp
      ? {
          id: opp.id,
          title: opp.title,
          start_date: opp.start_date,
          end_date: opp.end_date,
          status: opp.status,
          prefecture: opp.prefecture,
          city: opp.city,
        }
      : null,
  };
}

export function mockGetMyApplications(vendorId: string): VendorApplicationWithOpportunity[] {
  return mockApplications
    .filter((a) => a.vendor_id === vendorId)
    .sort((a, b) => b.applied_at.localeCompare(a.applied_at))
    .map(toWithOpportunity);
}

export function mockGetMyApplicationForOpportunity(
  opportunityId: string,
  vendorId: string,
): VendorApplication | null {
  return (
    mockApplications.find(
      (a) =>
        a.opportunity_id === opportunityId &&
        a.vendor_id === vendorId &&
        isActiveApplication(a.status),
    ) ?? null
  );
}

export function mockCreateApplication(
  opportunityId: string,
  vendorId: string,
  message?: string,
): VendorApplication {
  // 既にアクティブな応募があればそれを返す（二重応募防止）
  const existing = mockGetMyApplicationForOpportunity(opportunityId, vendorId);
  if (existing) return existing;

  const app: VendorApplication = {
    id: `mock-app-${mockIdCounter++}`,
    opportunity_id: opportunityId,
    vendor_id: vendorId,
    status: 'pending',
    message: message ?? null,
    applied_at: new Date().toISOString(),
  };
  mockApplications.push(app);
  return app;
}

// pending のみ自由キャンセル可（cancelled_by_vendor）
export function mockCancelPendingApplication(applicationId: string): boolean {
  const app = mockApplications.find((a) => a.id === applicationId);
  if (!app || app.status !== 'pending') return false;
  app.status = 'cancelled_by_vendor';
  return true;
}

// ---- 主催者側（応募管理） --------------------------------------------------
// 指定主催者が主催する opportunity への応募一覧（出店者名・イベント名を結合）
export function mockGetOrganizerApplications(organizerId: string): ApplicationForOrganizer[] {
  return mockApplications
    .filter((a) => getOpportunityById(a.opportunity_id)?.organizer_id === organizerId)
    .sort((a, b) => b.applied_at.localeCompare(a.applied_at))
    .map((a) => {
      const opp = getOpportunityById(a.opportunity_id);
      return {
        ...a,
        opportunity: opp ? { id: opp.id, title: opp.title } : null,
        vendorShopName: vendorsById[a.vendor_id]?.shop_name ?? null,
      };
    });
}

// ステータス更新（requiredFrom を満たす場合のみ。主催者の承認/見送り/キャンセル承認に使用）
export function mockUpdateApplicationStatus(
  applicationId: string,
  newStatus: ApplicationStatus,
  requiredFrom?: ApplicationStatus,
): boolean {
  const app = mockApplications.find((a) => a.id === applicationId);
  if (!app) return false;
  if (requiredFrom && app.status !== requiredFrom) return false;
  app.status = newStatus;
  return true;
}

// ---- 主催者側（募集の作成・編集・停止/再開） ------------------------------
let mockOppCounter = 1;

export function mockGetOrganizerOpportunities(organizerId: string): OpportunityWithRelations[] {
  return opportunities
    .filter((o) => o.organizer_id === organizerId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function mockCreateOpportunity(
  input: OpportunityInput,
  organizerId: string,
): OpportunityWithRelations {
  const now = new Date().toISOString();
  const opp: OpportunityWithRelations = {
    id: `mock-opp-${mockOppCounter++}`,
    organizer_id: organizerId,
    venue_id: null,
    title: input.title,
    opportunity_type: input.opportunity_type,
    description: input.description ?? null,
    prefecture: input.prefecture ?? null,
    city: input.city ?? null,
    address: input.address ?? null,
    latitude: null,
    longitude: null,
    start_date: input.start_date ?? null,
    end_date: input.end_date ?? null,
    application_start_date: null,
    application_end_date: input.application_end_date ?? null,
    status: 'open',
    source_type: 'organizer_submitted',
    source_url: input.source_url ?? null,
    is_verified: false,
    created_at: now,
    updated_at: now,
    organizer: organizersById[organizerId] ?? null,
    venue: null,
    categories: input.categories,
    applicationOpen: true,
  };
  opportunities.unshift(opp);
  return opp;
}

export function mockUpdateOpportunity(id: string, input: OpportunityInput): boolean {
  const opp = opportunities.find((o) => o.id === id);
  if (!opp) return false;
  opp.title = input.title;
  opp.opportunity_type = input.opportunity_type;
  opp.description = input.description ?? null;
  opp.prefecture = input.prefecture ?? null;
  opp.city = input.city ?? null;
  opp.address = input.address ?? null;
  opp.start_date = input.start_date ?? null;
  opp.end_date = input.end_date ?? null;
  opp.application_end_date = input.application_end_date ?? null;
  opp.source_url = input.source_url ?? null;
  opp.categories = input.categories;
  opp.updated_at = new Date().toISOString();
  return true;
}

export function mockSetOpportunityStatus(id: string, status: OpportunityStatus): boolean {
  const opp = opportunities.find((o) => o.id === id);
  if (!opp) return false;
  opp.status = status;
  opp.applicationOpen = status === 'open';
  opp.updated_at = new Date().toISOString();
  return true;
}

// ---- 出店者の売上報告（登録・履歴） ---------------------------------------
let mockSalesCounter = 1;

export function mockGetMySalesReports(vendorId: string): SalesReportWithOpportunity[] {
  return salesReports
    .filter((s) => s.vendor_id === vendorId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((s) => {
      const opp = getOpportunityById(s.opportunity_id);
      return { ...s, opportunity: opp ? { id: opp.id, title: opp.title } : null };
    });
}

export function mockCreateSalesReport(input: SalesReportInput, vendorId: string): SalesReport {
  const report: SalesReport = {
    id: `mock-sales-${mockSalesCounter++}`,
    opportunity_id: input.opportunity_id,
    vendor_id: vendorId,
    sales_amount: input.sales_amount,
    customer_count: input.customer_count ?? null,
    weather: input.weather ?? null,
    menu_category: null,
    booth_fee: input.booth_fee ?? null,
    profit_estimate:
      input.sales_amount != null
        ? input.sales_amount - (input.booth_fee ?? 0)
        : null,
    satisfaction: input.satisfaction ?? null,
    comment: input.comment ?? null,
    is_private: input.is_private,
    is_verified: false,
    created_at: new Date().toISOString(),
  };
  salesReports.unshift(report);
  return report;
}
