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

export type ApplicationStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';

export interface VendorApplication {
  id: string;
  opportunity_id: string;
  vendor_id: string;
  status: ApplicationStatus;
  message?: string | null;
  applied_at: string;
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
  comment?: string | null;
  is_private: boolean;
  is_verified: boolean;
  created_at: string;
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
