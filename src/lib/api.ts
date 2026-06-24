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
} from '@/lib/mockData';
import { OpportunityWithRelations, SalesReport, VendorReview } from '@/types';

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
