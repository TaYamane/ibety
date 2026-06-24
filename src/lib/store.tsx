// アプリ全体の軽量ステート（モック前提）
// - ログイン状態（モックユーザー）
// - お気に入りの opportunity ID 集合
// 本番では Supabase Auth / favorites テーブルに置き換えます。

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { currentUser } from '@/lib/mockData';
import { ApplicationStatus, User, VendorApplicationWithOpportunity } from '@/types';
import {
  fetchMyApplications,
  createApplication,
  cancelPendingApplication,
} from '@/lib/api';
import { CURRENT_VENDOR_ID } from '@/lib/currentVendor';
import { isActiveApplication } from '@/lib/format';

interface AppState {
  user: User | null;
  signIn: (email: string) => void;
  signOut: () => void;
  favorites: Set<string>;
  toggleFavorite: (opportunityId: string) => void;
  isFavorite: (opportunityId: string) => boolean;
  // 出店応募
  applications: VendorApplicationWithOpportunity[];
  applicationsLoading: boolean;
  reloadApplications: () => Promise<void>;
  applyTo: (opportunityId: string, message?: string) => Promise<void>;
  cancelApplication: (applicationId: string) => Promise<void>;
  getApplicationStatus: (opportunityId: string) => ApplicationStatus | undefined;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(currentUser); // デモのため初期ログイン済み
  // お気に入りはセッション内で保持（テスターがハートを押して試せる）
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const signIn = useCallback((email: string) => {
    setUser({ ...currentUser, email });
  }, []);

  const signOut = useCallback(() => setUser(null), []);

  const toggleFavorite = useCallback((opportunityId: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(opportunityId)) next.delete(opportunityId);
      else next.add(opportunityId);
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (opportunityId: string) => favorites.has(opportunityId),
    [favorites],
  );

  // ---- 出店応募 ----
  const [applications, setApplications] = useState<VendorApplicationWithOpportunity[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(true);

  const reloadApplications = useCallback(async () => {
    setApplicationsLoading(true);
    try {
      setApplications(await fetchMyApplications(CURRENT_VENDOR_ID));
    } finally {
      setApplicationsLoading(false);
    }
  }, []);

  useEffect(() => {
    reloadApplications();
  }, [reloadApplications]);

  const applyTo = useCallback(
    async (opportunityId: string, message?: string) => {
      await createApplication(opportunityId, CURRENT_VENDOR_ID, message);
      await reloadApplications();
    },
    [reloadApplications],
  );

  const cancelApplication = useCallback(
    async (applicationId: string) => {
      await cancelPendingApplication(applicationId);
      await reloadApplications();
    },
    [reloadApplications],
  );

  const getApplicationStatus = useCallback(
    (opportunityId: string): ApplicationStatus | undefined => {
      const a = applications.find(
        (x) => x.opportunity_id === opportunityId && isActiveApplication(x.status),
      );
      return a?.status;
    },
    [applications],
  );

  const value = useMemo(
    () => ({
      user,
      signIn,
      signOut,
      favorites,
      toggleFavorite,
      isFavorite,
      applications,
      applicationsLoading,
      reloadApplications,
      applyTo,
      cancelApplication,
      getApplicationStatus,
    }),
    [
      user,
      signIn,
      signOut,
      favorites,
      toggleFavorite,
      isFavorite,
      applications,
      applicationsLoading,
      reloadApplications,
      applyTo,
      cancelApplication,
      getApplicationStatus,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
