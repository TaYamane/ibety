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
  fetchOrganizerApplications,
  approveApplication,
  rejectApplication,
  approveCancellation,
  fetchOrganizerOpportunities,
  setOpportunityStatus,
  fetchMySalesReports,
  type DataSource,
  type SalesReportWithVendor,
  type VendorReviewWithVendor,
} from '@/lib/api';
import {
  ApplicationForOrganizer,
  OpportunityStatus,
  OpportunityWithRelations,
  SalesReportWithOpportunity,
} from '@/types';
import { CURRENT_ORGANIZER_ID } from '@/lib/currentOrganizer';
import { CURRENT_VENDOR_ID } from '@/lib/currentVendor';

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

interface OrganizerApplicationsState {
  applications: ApplicationForOrganizer[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  approve: (applicationId: string) => Promise<void>;
  reject: (applicationId: string) => Promise<void>;
  approveCancel: (applicationId: string) => Promise<void>;
}

// 主催者の応募管理用フック
export function useOrganizerApplications(): OrganizerApplicationsState {
  const [applications, setApplications] = useState<ApplicationForOrganizer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setApplications(await fetchOrganizerApplications(CURRENT_ORGANIZER_ID));
    } catch (e) {
      setError(e instanceof Error ? e.message : '取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const approve = useCallback(
    async (id: string) => {
      await approveApplication(id);
      await reload();
    },
    [reload],
  );
  const reject = useCallback(
    async (id: string) => {
      await rejectApplication(id);
      await reload();
    },
    [reload],
  );
  const approveCancel = useCallback(
    async (id: string) => {
      await approveCancellation(id);
      await reload();
    },
    [reload],
  );

  return { applications, loading, error, reload, approve, reject, approveCancel };
}

interface OrganizerOpportunitiesState {
  opportunities: OpportunityWithRelations[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  setStatus: (id: string, status: OpportunityStatus) => Promise<void>;
}

// 主催者の募集一覧＋停止/再開
export function useOrganizerOpportunities(): OrganizerOpportunitiesState {
  const [opportunities, setOpportunities] = useState<OpportunityWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setOpportunities(await fetchOrganizerOpportunities(CURRENT_ORGANIZER_ID));
    } catch (e) {
      setError(e instanceof Error ? e.message : '取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const setStatus = useCallback(
    async (id: string, status: OpportunityStatus) => {
      await setOpportunityStatus(id, status);
      await reload();
    },
    [reload],
  );

  return { opportunities, loading, error, reload, setStatus };
}

interface MySalesState {
  reports: SalesReportWithOpportunity[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  totalSales: number;
  count: number;
}

// 出店者の売上履歴
export function useMySalesReports(): MySalesState {
  const [reports, setReports] = useState<SalesReportWithOpportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReports(await fetchMySalesReports(CURRENT_VENDOR_ID));
    } catch (e) {
      setError(e instanceof Error ? e.message : '取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const totalSales = reports.reduce((s, r) => s + (r.sales_amount ?? 0), 0);

  return { reports, loading, error, reload, totalSales, count: reports.length };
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
