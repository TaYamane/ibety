# イベティ TestFlight 配布手順（クローズドテスト）

目的：iPhoneユーザー5〜20人に、Expo Goではなく **TestFlight** でイベティを配布する。
今回は **App Store一般公開はしない**（TestFlightの内部テストのみ）。ビルドはEASのクラウドで行うため **Macは不要**。

---

## 0. 前提・用語

- **EAS Build**：Expoのクラウドビルドサービス。iOSの`.ipa`を生成。
- **内部テスター**：App Store Connectでアプリにアクセス権を付けたApple ID。最大100人、**ベータ審査なし**で最速。今回はこれを使う。
- **外部テスター**：最大10,000人だが**ベータ審査が必要**。今回は不要。

---

## 1. 山根さんがApple/Expo側でやる作業（チェックリスト）

- [ ] **Apple Developer Program** に登録（年 $99）。未登録ならまず加入。
- [ ] **Expoアカウント** を作成（https://expo.dev）。
- [ ] **App Store Connect でアプリを作成**
  - My Apps → ＋ → New App
  - Platform: iOS / Name: `イベティ`（※App Storeの表示名は全世界で一意。重複時は `イベティ - イベント情報` 等に調整）
  - Bundle ID: `com.ibety.app`（一覧に無ければ Apple Developer → Identifiers で先に登録、または EAS に自動作成させる）
  - SKU: 任意（例 `ibety-001`）/ Primary Language: Japanese
- [ ] **App Store Connect API キーを作成**（自動アップロード用・推奨）
  - App Store Connect → Users and Access → Integrations → App Store Connect API → ＋
  - Role: `App Manager` → `.p8` をダウンロード（**再ダウンロード不可・厳重保管**）
  - **Key ID** と **Issuer ID** を控える
- [ ] 控えておく値（eas submit で使用。リポジトリには入れない）
  - Apple ID（メール） / **Team ID**（Membershipページ） / **ASC App ID**（作成したアプリの「App Information」内のApple ID＝数字）
- [ ] ビルド完了後、**TestFlightで内部テスターを追加**（テスターのApple ID/メール）。テスターは各自 **TestFlightアプリ**（App Storeで無料）をインストール → 招待を受諾。

> 注意：`.p8` キー、Apple ID、各種IDは秘密／個人情報です。`eas.json` に直書きしてコミットしないでください（実行時に対話入力か、ローカルのみで管理）。

---

## 2. プロジェクト側の準備（このリポジトリ）— 設定済み

- `eas.json`：`development` / `preview`（内部配布）/ `production`（TestFlight用）プロファイルを用意済み。
- `app.json`：`icon` / `splash` / `ios.bundleIdentifier=com.ibety.app` / `ITSAppUsesNonExemptEncryption=false`（暗号化申告スキップ）設定済み。
- `assets/icon.png`：1024×1024・透過なしの暫定アイコン。**本物のロゴに差し替える場合はこのファイルを上書き**。
- `package.json`：`npm run build:ios` / `build:ios:preview` / `submit:ios` を用意。

---

## 3. 初回セットアップ（CLI・1回だけ）

```bash
# 1) EAS CLI を導入
npm install -g eas-cli

# 2) Expo にログイン
eas login

# 3) プロジェクトをEASに紐付け（app.json に projectId が自動追記される）
cd ~/Desktop/ibety
eas init

# 4) Supabase 接続情報をEAS環境変数として登録（★重要：クラウドビルドに .env は含まれないため）
#    値は各自入力。これを行わないと TestFlight版はモックデータで動作します。
eas env:create --name EXPO_PUBLIC_SUPABASE_URL --scope project --visibility plaintext
eas env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --scope project --visibility sensitive
#  ↑ 対話で値を貼り付け（このドキュメントには値を書きません）。
#    EAS Web ダッシュボード（Project → Environment Variables）からでも設定可。
```

> Supabase URL/anonキーは `.env`（gitignore済み）と同じ値を入れます。anonキーはクライアント用の公開キーですが、リポジトリには残しません。

---

## 4. ビルド → TestFlight 提出

```bash
# 1) iOSビルド（証明書・プロビジョニングはEASが自動生成。途中でApple Developerログインを求められます）
npm run build:ios            # = eas build --platform ios --profile production

# 2) ビルド完了後、App Store Connect / TestFlight へアップロード
npm run submit:ios           # = eas submit --platform ios --latest
#    appleId / ascAppId / appleTeamId は eas.json のプレースホルダを置換するか、対話入力。
#    APIキー(.p8)のパス・Key ID・Issuer ID を聞かれたら入力。
```

- アップロード後、App Store Connect の **TestFlight** タブでビルドが「処理中」→数分〜十数分で「テスト可能」に。
- 初回は輸出コンプライアンスの質問が出ることがありますが、`ITSAppUsesNonExemptEncryption=false` 設定済みのため基本スキップされます。

---

## 5. テスターを追加して配布

1. App Store Connect → アプリ → **TestFlight** → **Internal Testing** → グループに **テスターを追加**（Apple ID/メール）。
2. テスターに「TestFlightアプリを入れて、届いた招待から『イベティ』をインストール」と案内。
3. 新しいビルドを上げるたびにテスターへ自動通知。`build:ios` → `submit:ios` を繰り返すだけ。

---

## 6. バージョン運用

- `eas.json` の `appVersionSource: "remote"` ＋ `production.autoIncrement: true` により、**ビルド番号はEASが自動採番**。
- 表示用バージョン（`app.json` の `version`）は機能の節目で手動更新（例 `0.1.0` → `0.2.0`）。

---

## 7. よくあるつまずき

- **TestFlight版がモックデータになる** → 手順3-4のEAS環境変数（Supabase）が未設定。`eas env:list` で確認。
- **Bundle ID が見つからない** → Apple Developer → Identifiers に `com.ibety.app` を登録、またはEASに自動作成させる。
- **アイコンで弾かれる** → アイコンは1024×1024・**透過(アルファ)なし**必須。`assets/icon.png` は条件を満たし済み。
- **2FAでsubmitが面倒** → App Store Connect APIキー（.p8）方式にすると非対話で安定。

---

## 8. やらないこと（今回のスコープ）

- App Store 一般公開（審査提出）。
- 外部テスター（ベータ審査）。
- SEO・広告・ストア最適化。
