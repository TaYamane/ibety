// 現在ログイン中の出店者ID（応募・売上・レビューの本人識別に使用）
// 重要：アプリのモックIDとDBのUUIDが異なるため、ここで一元管理してズレを防ぐ。
// - Supabase接続時：seed.sql で投入した出店者「たろう焼き菓子店」のUUID
// - モック時：mockData の currentVendor.id ('vendor-1')
// 将来 Supabase Auth を実装したら、ログインユーザーに紐づく vendor.id に置き換える。

import { isSupabaseConfigured } from '@/lib/supabase';

export const CURRENT_VENDOR_ID = isSupabaseConfigured
  ? '10000000-0000-0000-0000-000000000001'
  : 'vendor-1';

export const CURRENT_VENDOR_NAME = 'たろう焼き菓子店';
