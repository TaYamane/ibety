// 現在ログイン中の主催者ID（応募管理の本人識別に使用）
// currentVendor と同様、モックIDとDBのUUIDのズレをここで一元管理する。
// - Supabase接続時：seed.sql の「グルメフェス実行委員会」のUUID
// - モック時：mockData の organizers[0].id ('org-1')
// 将来 Supabase Auth + organizer_claims でログインユーザーに紐づける。

import { isSupabaseConfigured } from '@/lib/supabase';

export const CURRENT_ORGANIZER_ID = isSupabaseConfigured
  ? '20000000-0000-0000-0000-000000000001'
  : 'org-1';

export const CURRENT_ORGANIZER_NAME = 'グルメフェス実行委員会';
