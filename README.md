# イベティ（ibety）— イベント総合情報アプリ MVP

「イベティ」は、AI＋人力で全国のイベント情報を収集し、**一般客・出店者・主催者**をつなぐアプリです。
将来的にはイベントだけでなく、学校・商業施設・オフィス・病院などの**常設出店機会**も扱える設計になっています。
そのため中核テーブルは `events` ではなく **`opportunities`** です。

技術構成：Expo / React Native / TypeScript / Supabase（Auth + Database）/ React Navigation。

## クイックスタート

```bash
cd ibety
npm install
cp .env.example .env   # 必要に応じてSupabase情報を設定
npm start              # Expo Dev Server 起動（i: iOS / a: Android / w: Web）
```

`.env` が未設定でも、**モックデータ（サンプル10件）で全画面が動作**します。

## Supabase 接続

1. Supabase プロジェクトを作成
2. SQL Editor で `supabase/schema.sql` → `supabase/seed.sql` の順に実行
3. `.env` に接続情報を設定

```
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=xxxx
```

`src/lib/api.ts` がSupabaseとモックをフォールバックでつなぐためのデータレイヤーです。
接続後は各画面の `import { opportunities } from '@/lib/mockData'` を `fetchOpportunities()`（api.ts）に置き換えるとDB駆動になります。

## ディレクトリ構成

```
ibety/
├── App.tsx                  エントリ（Provider + Navigation）
├── app.json / package.json / tsconfig.json / babel.config.js
├── .env.example
├── src/
│   ├── components/          共通UI（カード/検索バー/カテゴリ/星評価/ボタン等）
│   ├── screens/             10画面
│   ├── navigation/          タブ + スタック
│   ├── lib/                 supabase / theme / store / api / format / mockData
│   └── types/               16テーブル + 画面用の型定義
└── supabase/
    ├── schema.sql           16テーブルのDDL + RLS最小設定
    └── seed.sql             サンプルデータ（opportunities 10件 ほか）
```

## 画面一覧（10）

| 画面 | 内容 |
|------|------|
| ホーム | 今週末のイベント／近くのイベント／出店募集中／検索バー／カテゴリ |
| 一覧 | タイトル・開催日・場所・カテゴリ・募集ステータス・お気に入り |
| 詳細 | 日時／場所／主催者／説明／公式URL／出店募集／応募・お気に入り・修正依頼／出店レビュー／売上集計 |
| ログイン/登録 | メール＋パスワード（Supabase Auth対応）・利用タイプ選択 |
| 出店者プロフィール | 店舗名・業種・活動エリア・Instagram・Web |
| 主催者プロフィール | 主催者名・種別・所在地・Web・認証済み表示 |
| 売上報告 | 対象opportunity選択・売上・客数・出店料・天気・コメント・非公開設定 |
| 出店レビュー | 総合/売上/集客/運営/搬入評価・リピート可否・コメント |
| 修正依頼 | 名前・メール・立場・修正/削除/管理者申請・内容 |
| マイページ | プロフィール・お気に入り・応募履歴・売上報告履歴・レビュー履歴 |

## データモデル（中核）

`opportunities` が `opportunity_type`（event / permanent / school / mall / office / public_space）を持ち、
イベントと常設出店機会を同一テーブルで扱います。AI収集は `collection_sources` → `raw_collected_events` →
（抽出・重複排除後）`opportunities` へ取り込む流れを想定しています。

## デザイン

白背景・丸みのあるカード・カラフル。メインカラーは明るいブルー（#1FA2E0）とグリーン（#22C58B）、
アクセントにオレンジ・ピンク・イエロー。トークンは `src/lib/theme.ts` に集約。

## MVPの範囲と今後

- ✅ 全画面のUIとモック動作、売上報告・出店レビュー（MVP必須）
- ⏭️ 実応募フロー、管理画面、地図表示、AI収集パイプライン、本格的なRLS
