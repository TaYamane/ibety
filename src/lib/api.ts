// データ取得の抽象レイヤー
// Supabase 接続時はDBから、未接続時はモックデータを返します。
// 画面側はこの関数群を使うことで、後からSupabaseへスムーズに移行できます。

import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  opportunities as mockOpportunities,
  getOpportunityById as mockGetById,
  getSalesReportsForOpportunity as mockGetSales,
  getVendorReviewsForOpportunity as mockGetReviews,
  vendorsById,
  mockGetMyApplications,
  mockGetMyApplicationForOpportunity,
  mockCreateApplication,
  mockCancelPendingApplication,
  mockGetOrganizerApplications,
  mockUpdateApplicationStatus,
  mockGetOrganizerOpportunities,
  mockCreateOpportunity,
  mockUpdateOpportunity,
  mockSetOpportunityStatus,
  mockGetMySalesReports,
  mockCreateSalesReport,
} from '@/lib/mockData';
import {
  OpportunityWithRelations,
  SalesReport,
  VendorReview,
  VendorApplication,
  VendorApplicationWithOpportunity,
  ApplicationForOrganizer,
  ApplicationStatus,
  OpportunityInput,
  OpportunityStatus,
  SalesReportInput,
  SalesReportWithOpportunity,
} from '@/types';
import { ACTIVE_APPLICATION_STATUSES } from '@/lib/format';

// データソースの状態を表す型。UIの「接続確認バッジ」などに使います。
export type DataSource = 'supabase' | 'mock';

export interface ConnectionResult {
  configured: boolean; // .env に鍵が設定されているか
  ok: boolean; // 実際にDBへ疎通できたか
  source: DataSource; // 実際に使われているデータソース
  count: number | null; // opportunities の件数（疎通時のみ）
  error?: string; // 失敗時のメッセージ
}

/**
 * Supabase への接続を確認する。
 * - 鍵未設定 → モック動作として返す（エラーではない）
 * - 鍵あり＆疎通OK → source: 'supabase' と件数を返す
 * - 鍵あり＆疎通NG → ok:false とエラー内容を返す（呼び出し側でモックにフォールバック可能）
 */
export async function checkSupabaseConnection(): Promise<ConnectionResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      configured: false,
      ok: false,
      source: 'mock',
      count: mockOpportunities.length,
    };
  }

  const { count, error } = await supabase
    .from('opportunities')
    .select('id', { count: 'exact', head: true });

  if (error) {
    return {
      configured: true,
      ok: false,
      source: 'mock',
      count: null,
      error: error.message,
    };
  }

  return {
    configured: true,
    ok: true,
    source: 'supabase',
    count: count ?? 0,
  };
}

export async function fetchOpportunities(): Promise<OpportunityWithRelations[]> {
  if (!isSupabaseConfigured || !supabase) return mockOpportunities;

  const { data, error } = await supabase
    .from('opportunities')
    .select(
      '*, organizer:organizers(*), venue:venues(*), opportunity_categories(category)',
    )
    .order('start_date', { ascending: true });

  if (error || !data) return mockOpportunities;

  return data.map((o: any) => ({
    ...o,
    organizer: o.organizer ?? null,
    venue: o.venue ?? null,
    categories: (o.opportunity_categories ?? []).map((c: any) => c.category),
    applicationOpen: o.status === 'open',
  }));
}

export async function fetchOpportunityById(
  id: string,
): Promise<OpportunityWithRelations | undefined> {
  if (!isSupabaseConfigured || !supabase) return mockGetById(id);

  const { data, error } = await supabase
    .from('opportunities')
    .select(
      '*, organizer:organizers(*), venue:venues(*), opportunity_categories(category)',
    )
    .eq('id', id)
    .single();

  if (error || !data) return mockGetById(id);

  return {
    ...(data as any),
    organizer: (data as any).organizer ?? null,
    venue: (data as any).venue ?? null,
    categories: ((data as any).opportunity_categories ?? []).map((c: any) => c.category),
    applicationOpen: (data as any).status === 'open',
  };
}

// 売上報告・出店レビューは出店者名(shop_name)を結合して返す
export interface SalesReportWithVendor extends SalesReport {
  vendorShopName?: string | null;
}
export interface VendorReviewWithVendor extends VendorReview {
  vendorShopName?: string | null;
}

export async function fetchSalesReports(
  opportunityId: string,
): Promise<SalesReportWithVendor[]> {
  if (!isSupabaseConfigured || !supabase) {
    return mockGetSales(opportunityId).map((s) => ({
      ...s,
      vendorShopName: vendorsById[s.vendor_id]?.shop_name ?? null,
    }));
  }

  const { data, error } = await supabase
    .from('sales_reports')
    .select('*, vendor:vendors(shop_name)')
    .eq('opportunity_id', opportunityId)
    .eq('is_private', false)
    .order('created_at', { ascending: false });

  if (error || !data) {
    return mockGetSales(opportunityId).map((s) => ({
      ...s,
      vendorShopName: vendorsById[s.vendor_id]?.shop_name ?? null,
    }));
  }

  return data.map((r: any) => ({ ...r, vendorShopName: r.vendor?.shop_name ?? null }));
}

// ---- 出店応募（vendor_applications） ---------------------------------------

// 自分の応募一覧（opportunity 情報を結合）
export async function fetchMyApplications(
  vendorId: string,
): Promise<VendorApplicationWithOpportunity[]> {
  if (!isSupabaseConfigured || !supabase) {
    return mockGetMyApplications(vendorId);
  }

  const { data, error } = await supabase
    .from('vendor_applications')
    .select(
      '*, opportunity:opportunities(id,title,start_date,end_date,status,prefecture,city)',
    )
    .eq('vendor_id', vendorId)
    .order('applied_at', { ascending: false });

  if (error || !data) return mockGetMyApplications(vendorId);

  return data.map((r: any) => ({ ...r, opportunity: r.opportunity ?? null }));
}

// この opportunity への「アクティブな」自分の応募（応募済み判定用）
export async function fetchMyApplicationForOpportunity(
  opportunityId: string,
  vendorId: string,
): Promise<VendorApplication | null> {
  if (!isSupabaseConfigured || !supabase) {
    return mockGetMyApplicationForOpportunity(opportunityId, vendorId);
  }

  const { data, error } = await supabase
    .from('vendor_applications')
    .select('*')
    .eq('opportunity_id', opportunityId)
    .eq('vendor_id', vendorId)
    .in('status', ACTIVE_APPLICATION_STATUSES)
    .order('applied_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;
  return data as VendorApplication;
}

// 応募作成。既にアクティブな応募がある場合はそれを返す（二重応募防止）
export async function createApplication(
  opportunityId: string,
  vendorId: string,
  message?: string,
): Promise<VendorApplication | null> {
  if (!isSupabaseConfigured || !supabase) {
    return mockCreateApplication(opportunityId, vendorId, message);
  }

  const existing = await fetchMyApplicationForOpportunity(opportunityId, vendorId);
  if (existing) return existing;

  const { data, error } = await supabase
    .from('vendor_applications')
    .insert({
      opportunity_id: opportunityId,
      vendor_id: vendorId,
      message: message ?? null,
      status: 'pending',
    })
    .select()
    .single();

  if (error) {
    // 部分ユニーク違反（同時応募など）は「応募済み」とみなして既存を返す
    return fetchMyApplicationForOpportunity(opportunityId, vendorId);
  }
  return data as VendorApplication;
}

// pending のみ自由キャンセル可。status を cancelled_by_vendor に更新。
export async function cancelPendingApplication(applicationId: string): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) {
    return mockCancelPendingApplication(applicationId);
  }

  const { data, error } = await supabase
    .from('vendor_applications')
    .update({ status: 'cancelled_by_vendor' })
    .eq('id', applicationId)
    .eq('status', 'pending') // pending以外は変更しない（確定後の自由キャンセル不可）
    .select('id');

  return !error && !!data && data.length > 0;
}

// ---- 主催者側（応募管理） --------------------------------------------------

// 自分が主催する opportunity への応募一覧（出店者名・イベント名を結合）
export async function fetchOrganizerApplications(
  organizerId: string,
): Promise<ApplicationForOrganizer[]> {
  if (!isSupabaseConfigured || !supabase) {
    return mockGetOrganizerApplications(organizerId);
  }

  const { data, error } = await supabase
    .from('vendor_applications')
    .select(
      '*, opportunity:opportunities!inner(id,title,organizer_id), vendor:vendors(shop_name)',
    )
    .eq('opportunity.organizer_id', organizerId)
    .order('applied_at', { ascending: false });

  if (error || !data) return mockGetOrganizerApplications(organizerId);

  return data.map((r: any) => ({
    ...r,
    opportunity: r.opportunity ? { id: r.opportunity.id, title: r.opportunity.title } : null,
    vendorShopName: r.vendor?.shop_name ?? null,
  }));
}

// ステータス遷移の共通処理（requiredFrom を満たす場合のみ更新）
async function transitionApplication(
  applicationId: string,
  newStatus: ApplicationStatus,
  requiredFrom: ApplicationStatus,
): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) {
    return mockUpdateApplicationStatus(applicationId, newStatus, requiredFrom);
  }
  const { data, error } = await supabase
    .from('vendor_applications')
    .update({ status: newStatus })
    .eq('id', applicationId)
    .eq('status', requiredFrom)
    .select('id');
  return !error && !!data && data.length > 0;
}

// 承認：pending → accepted
export function approveApplication(applicationId: string): Promise<boolean> {
  return transitionApplication(applicationId, 'accepted', 'pending');
}

// 見送り：pending → rejected
export function rejectApplication(applicationId: string): Promise<boolean> {
  return transitionApplication(applicationId, 'rejected', 'pending');
}

// キャンセル承認：cancel_requested → cancelled_after_acceptance
export function approveCancellation(applicationId: string): Promise<boolean> {
  return transitionApplication(applicationId, 'cancelled_after_acceptance', 'cancel_requested');
}

// ---- 主催者側（募集の作成・編集・停止/再開） ------------------------------

// 自分が主催する募集一覧
export async function fetchOrganizerOpportunities(
  organizerId: string,
): Promise<OpportunityWithRelations[]> {
  if (!isSupabaseConfigured || !supabase) {
    return mockGetOrganizerOpportunities(organizerId);
  }

  const { data, error } = await supabase
    .from('opportunities')
    .select('*, organizer:organizers(*), venue:venues(*), opportunity_categories(category)')
    .eq('organizer_id', organizerId)
    .order('created_at', { ascending: false });

  if (error || !data) return mockGetOrganizerOpportunities(organizerId);

  return data.map((o: any) => ({
    ...o,
    organizer: o.organizer ?? null,
    venue: o.venue ?? null,
    categories: (o.opportunity_categories ?? []).map((c: any) => c.category),
    applicationOpen: o.status === 'open',
  }));
}

// 募集作成（status は open で作成）。成功時は新しい opportunity の id を返す。
export async function createOpportunity(
  input: OpportunityInput,
  organizerId: string,
): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) {
    return mockCreateOpportunity(input, organizerId).id;
  }

  const { data, error } = await supabase
    .from('opportunities')
    .insert({
      organizer_id: organizerId,
      title: input.title,
      opportunity_type: input.opportunity_type,
      description: input.description ?? null,
      prefecture: input.prefecture ?? null,
      city: input.city ?? null,
      address: input.address ?? null,
      start_date: input.start_date || null,
      end_date: input.end_date || null,
      application_end_date: input.application_end_date || null,
      source_url: input.source_url ?? null,
      status: 'open',
      source_type: 'organizer_submitted',
      is_verified: false,
    })
    .select('id')
    .single();

  if (error || !data) return null;
  const oppId = data.id as string;

  if (input.categories.length > 0) {
    await supabase
      .from('opportunity_categories')
      .insert(input.categories.map((category) => ({ opportunity_id: oppId, category })));
  }
  return oppId;
}

// 募集編集（カテゴリは置き換え）
export async function updateOpportunity(
  id: string,
  input: OpportunityInput,
): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) {
    return mockUpdateOpportunity(id, input);
  }

  const { error } = await supabase
    .from('opportunities')
    .update({
      title: input.title,
      opportunity_type: input.opportunity_type,
      description: input.description ?? null,
      prefecture: input.prefecture ?? null,
      city: input.city ?? null,
      address: input.address ?? null,
      start_date: input.start_date || null,
      end_date: input.end_date || null,
      application_end_date: input.application_end_date || null,
      source_url: input.source_url ?? null,
    })
    .eq('id', id);

  if (error) return false;

  // カテゴリを置き換え
  await supabase.from('opportunity_categories').delete().eq('opportunity_id', id);
  if (input.categories.length > 0) {
    await supabase
      .from('opportunity_categories')
      .insert(input.categories.map((category) => ({ opportunity_id: id, category })));
  }
  return true;
}

// 募集停止/再開（status の切り替え）
export async function setOpportunityStatus(
  id: string,
  status: OpportunityStatus,
): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) {
    return mockSetOpportunityStatus(id, status);
  }
  const { error } = await supabase
    .from('opportunities')
    .update({ status })
    .eq('id', id);
  return !error;
}

// ---- 出店者の売上報告（登録・履歴） ---------------------------------------

// 自分の売上報告一覧（イベント名を結合）
export async function fetchMySalesReports(
  vendorId: string,
): Promise<SalesReportWithOpportunity[]> {
  if (!isSupabaseConfigured || !supabase) {
    return mockGetMySalesReports(vendorId);
  }

  const { data, error } = await supabase
    .from('sales_reports')
    .select('*, opportunity:opportunities(id,title)')
    .eq('vendor_id', vendorId)
    .order('created_at', { ascending: false });

  if (error || !data) return mockGetMySalesReports(vendorId);

  return data.map((r: any) => ({ ...r, opportunity: r.opportunity ?? null }));
}

// 売上報告の登録（データ蓄積が目的。profit_estimate は自動計算）
export async function createSalesReport(
  input: SalesReportInput,
  vendorId: string,
): Promise<SalesReport | null> {
  if (!isSupabaseConfigured || !supabase) {
    return mockCreateSalesReport(input, vendorId);
  }

  const profit =
    input.sales_amount != null ? input.sales_amount - (input.booth_fee ?? 0) : null;

  const { data, error } = await supabase
    .from('sales_reports')
    .insert({
      opportunity_id: input.opportunity_id,
      vendor_id: vendorId,
      sales_amount: input.sales_amount,
      customer_count: input.customer_count ?? null,
      booth_fee: input.booth_fee ?? null,
      weather: input.weather ?? null,
      satisfaction: input.satisfaction ?? null,
      profit_estimate: profit,
      comment: input.comment ?? null,
      is_private: input.is_private,
      is_verified: false,
    })
    .select()
    .single();

  if (error || !data) return null;
  return data as SalesReport;
}

export async function fetchVendorReviews(
  opportunityId: string,
): Promise<VendorReviewWithVendor[]> {
  if (!isSupabaseConfigured || !supabase) {
    return mockGetReviews(opportunityId).map((r) => ({
      ...r,
      vendorShopName: vendorsById[r.vendor_id]?.shop_name ?? null,
    }));
  }

  const { data, error } = await supabase
    .from('vendor_reviews')
    .select('*, vendor:vendors(shop_name)')
    .eq('opportunity_id', opportunityId)
    .order('created_at', { ascending: false });

  if (error || !data) {
    return mockGetReviews(opportunityId).map((r) => ({
      ...r,
      vendorShopName: vendorsById[r.vendor_id]?.shop_name ?? null,
    }));
  }

  return data.map((r: any) => ({ ...r, vendorShopName: r.vendor?.shop_name ?? null }));
}
