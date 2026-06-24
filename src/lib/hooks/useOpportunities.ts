// イベント取得フック
// api.ts（Supabase↔モックの抽象レイヤー）をラップし、画面が使いやすい
// { data, loading, error, source, reload } を提供します。
// api.ts が常にモックへフォールバックするため、未接続でも必ずデータが返ります。

import { useCallback, useEffect, useState } from 'react';
import {
  checkSupabaseConnection,
  fetchOpportunities,
  fetchOpportunityById,
  fetchSalesReports,
  fetchVendorReviews,
  type DataSource,
  type SalesReportWithVendor,
  type VendorReviewWithVendor,
} from '@/lib/api';
import { OpportunityWithRelations } from '@/types';

interface ListState {
  data: OpportunityWithRelations[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useOpportunities(): ListState {
  const [data, setData] = useState<OpportunityWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchOpportunities();
      setData(result);
    } catch (e) {
      // api.ts 内で握りつぶしているが、保険としてここでも捕捉
      setError(e instanceof Error ? e.message : '取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}

interface DetailState {
  data: OpportunityWithRelations | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useOpportunity(id: string): DetailState {
  const [data, setData] = useState<OpportunityWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchOpportunityById(id);
      setData(result ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : '取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}

interface DetailFullState {
  opportunity: OpportunityWithRelations | null;
  sales: SalesReportWithVendor[];
  reviews: VendorReviewWithVendor[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

// 詳細画面用：opportunity 本体・売上報告・出店レビューをまとめて取得
export function useOpportunityDetail(id: string): DetailFullState {
  const [opportunity, setOpportunity] = useState<OpportunityWithRelations | null>(null);
  const [sales, setSales] = useState<SalesReportWithVendor[]>([]);
  const [reviews, setReviews] = useState<VendorReviewWithVendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [opp, s, r] = await Promise.all([
        fetchOpportunityById(id),
        fetchSalesReports(id),
        fetchVendorReviews(id),
      ]);
      setOpportunity(opp ?? null);
      setSales(s);
      setReviews(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : '取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return { opportunity, sales, reviews, loading, error, reload: load };
}

interface ConnectionState {
  source: DataSource;
  ok: boolean;
  configured: boolean;
  count: number | null;
  loading: boolean;
}

// 接続確認バッジ用フック
export function useConnectionStatus(): ConnectionState {
  const [state, setState] = useState<ConnectionState>({
    source: 'mock',
    ok: false,
    configured: false,
    count: null,
    loading: true,
  });

  useEffect(() => {
    let active = true;
    checkSupabaseConnection().then((r) => {
      if (!active) return;
      setState({
        source: r.source,
        ok: r.ok,
        configured: r.configured,
        count: r.count,
        loading: false,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
