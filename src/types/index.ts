// イベティ 型定義
// Supabase の各テーブルに対応する型と、画面表示用の派生型をまとめています。

export type UserRole = 'visitor' | 'vendor' | 'organizer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
  created_at: string;
}

export interface Vendor {
  id: string;
  user_id: string;
  shop_name: string;
  business_type: string;
  description?: string | null;
  prefecture?: string | null;
  city?: string | null;
  available_area?: string | null;
  website_url?: string | null;
  instagram_url?: string | null;
  created_at: string;
}

export type OrganizerType =
  | 'event_organizer'
  | 'mall'
  | 'school'
  | 'city'
  | 'company'
  | 'other';

export interface Organizer {
  id: string;
  user_id?: string | null;
  name: string;
  type: OrganizerType;
  prefecture?: string | null;
  city?: string | null;
  address?: string | null;
  website_url?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  verified: boolean;
  created_at: string;
}

export type VenueType =
  | 'park'
  | 'mall'
  | 'school'
  | 'station'
  | 'office'
  | 'public_space'
  | 'other';

export interface Venue {
  id: string;
  name: string;
  venue_type: VenueType;
  prefecture?: string | null;
  city?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  created_at: string;
}

export type OpportunityType =
  | 'event'
  | 'permanent'
  | 'school'
  | 'mall'
  | 'office'
  | 'public_space';

export type OpportunityStatus = 'open' | 'closed' | 'draft' | 'ended' | 'cancelled';

export type SourceType =
  | 'ai_collected'
  | 'manual'
  | 'organizer_submitted'
  | 'admin';

export interface Opportunity {
  id: string;
  organizer_id?: string | null;
  venue_id?: string | null;
  title: string;
  opportunity_type: OpportunityType;
  description?: string | null;
  prefecture?: string | null;
  city?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  start_date?: string | null;
  end_date?: string | null;
  application_start_date?: string | null;
  application_end_date?: string | null;
  status: OpportunityStatus;
  source_type: SourceType;
  source_url?: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface OpportunityCategory {
  id: string;
  opportunity_id: string;
  category: string;
}

// 応募ステータス（キャンセルの種類を区別する）
// pending=申込中 / accepted=出店確定 / rejected=見送り
// cancelled_by_vendor=出店者キャンセル（pendingからの自由キャンセル・ペナルティなし）
// cancel_requested=キャンセル申請中（accepted後・主催者確認待ち）
// cancelled_after_acceptance=確定後キャンセル（キャンセル料・スコア対象）
// no_show=無断キャンセル（最重ペナルティ・BAN候補）
export type ApplicationStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'cancelled_by_vendor'
  | 'cancel_requested'
  | 'cancelled_after_acceptance'
  | 'no_show';

export interface VendorApplication {
  id: string;
  opportunity_id: string;
  vendor_id: string;
  status: ApplicationStatus;
  message?: string | null;
  applied_at: string;
}

// マイページ等で opportunity 情報を結合して扱う
export interface VendorApplicationWithOpportunity extends VendorApplication {
  opportunity?: Pick<
    Opportunity,
    'id' | 'title' | 'start_date' | 'end_date' | 'status' | 'prefecture' | 'city'
  > | null;
}

// 主催者の応募管理画面用（opportunity名 + 出店者名を結合）
export interface ApplicationForOrganizer extends VendorApplication {
  opportunity?: Pick<Opportunity, 'id' | 'title'> | null;
  vendorShopName?: string | null;
}

// 募集作成/編集フォームの入力値
export interface OpportunityInput {
  title: string;
  opportunity_type: OpportunityType;
  description?: string | null;
  prefecture?: string | null;
  city?: string | null;
  address?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  application_end_date?: string | null;
  source_url?: string | null;
  categories: string[];
}

export interface SalesReport {
  id: string;
  opportunity_id: string;
  vendor_id: string;
  sales_amount: number;
  customer_count?: number | null;
  weather?: string | null;
  menu_category?: string | null;
  booth_fee?: number | null;
  profit_estimate?: number | null;
  satisfaction?: number | null; // 満足度 1-5
  comment?: string | null;
  is_private: boolean;
  is_verified: boolean;
  created_at: string;
}

// マイページの売上履歴用（イベント名を結合）
export interface SalesReportWithOpportunity extends SalesReport {
  opportunity?: Pick<Opportunity, 'id' | 'title'> | null;
}

// 売上報告フォームの入力値
export interface SalesReportInput {
  opportunity_id: string;
  sales_amount: number;
  booth_fee?: number | null;
  customer_count?: number | null;
  weather?: string | null;
  satisfaction?: number | null;
  comment?: string | null;
  is_private: boolean;
}

export interface VendorReview {
  id: string;
  opportunity_id: string;
  vendor_id: string;
  rating_total: number;
  rating_sales: number;
  rating_traffic: number;
  rating_operation: number;
  rating_setup: number;
  rating_repeat: number;
  review_text?: string | null;
  created_at: string;
}

export interface VisitorReview {
  id: string;
  opportunity_id: string;
  user_id: string;
  rating: number;
  review_text?: string | null;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  opportunity_id: string;
  created_at: string;
}

export type AttendanceStatus = 'interested' | 'going';

export interface AttendanceIntent {
  id: string;
  user_id: string;
  opportunity_id: string;
  status: AttendanceStatus;
  created_at: string;
}

export type EditRequestRole = 'organizer' | 'vendor' | 'visitor' | 'other';
export type EditRequestType = 'correction' | 'deletion' | 'ownership_claim';
export type EditRequestStatus = 'pending' | 'approved' | 'rejected';

export interface EditRequest {
  id: string;
  opportunity_id: string;
  requester_name: string;
  requester_email: string;
  requester_role: EditRequestRole;
  request_type: EditRequestType;
  message?: string | null;
  status: EditRequestStatus;
  created_at: string;
}

export interface OrganizerClaim {
  id: string;
  organizer_id: string;
  user_id: string;
  status: 'pending' | 'approved' | 'rejected';
  verified_at?: string | null;
  created_at: string;
}

export interface CollectionSource {
  id: string;
  name: string;
  url: string;
  source_type: 'city' | 'mall' | 'event_site' | 'organizer_site' | 'sns';
  prefecture?: string | null;
  active: boolean;
  last_checked_at?: string | null;
  created_at: string;
}

export interface RawCollectedEvent {
  id: string;
  source_id: string;
  raw_title?: string | null;
  raw_text?: string | null;
  raw_url?: string | null;
  raw_date_text?: string | null;
  ai_extracted_json?: Record<string, unknown> | null;
  status: 'pending' | 'imported' | 'duplicate' | 'rejected';
  created_at: string;
}

// ---- 画面表示用の派生型 ----------------------------------------------------

// 一覧・詳細でまとめて扱うための拡張オブジェクト
export interface OpportunityWithRelations extends Opportunity {
  organizer?: Organizer | null;
  venue?: Venue | null;
  categories: string[];
  applicationOpen: boolean; // 出店募集中かどうか
}

// カテゴリボタン用
export interface CategoryItem {
  key: string;
  label: string;
  emoji: string;
  color: string;
}
