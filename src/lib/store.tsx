// アプリ全体の軽量ステート（モック前提）
// - ログイン状態（モックユーザー）
// - お気に入りの opportunity ID 集合
// 本番では Supabase Auth / favorites テーブルに置き換えます。

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { currentUser } from '@/lib/mockData';
import { User } from '@/types';

interface AppState {
  user: User | null;
  signIn: (email: string) => void;
  signOut: () => void;
  favorites: Set<string>;
  toggleFavorite: (opportunityId: string) => void;
  isFavorite: (opportunityId: string) => boolean;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(currentUser); // デモのため初期ログイン済み
  const [favorites, setFavorites] = useState<Set<string>>(new Set(['opp-1', 'opp-4']));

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

  const value = useMemo(
    () => ({ user, signIn, signOut, favorites, toggleFavorite, isFavorite }),
    [user, signIn, signOut, favorites, toggleFavorite, isFavorite],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
