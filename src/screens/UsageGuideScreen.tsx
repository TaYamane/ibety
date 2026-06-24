import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { colors, font, spacing, radius, shadow } from '@/lib/theme';

export default function UsageGuideScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.h1}>イベティの使い方（テスト版）</Text>
      <Text style={styles.lead}>
        イベティは、全国のイベント情報と「出店のチャンス」をつなぐアプリです。今回は身内向けの
        クローズドテストです。操作してみて、分かりやすさ・迷ったところを教えてください🙏
      </Text>

      <Section emoji="🧪" title="このテストで見たいこと">
        <Bullet>画面の操作感（どこを押せばいいか迷わないか）</Bullet>
        <Bullet>言葉やラベルが理解できるか</Bullet>
        <Bullet>「出店応募」「売上記録」など主要な流れが分かるか</Bullet>
      </Section>

      <Section emoji="👤" title="アカウントについて">
        <Text style={styles.p}>
          テスト版はログイン不要です。ひとつのデモアカウントで、
          <Text style={styles.b}>出店者（たろう焼き菓子店）</Text>と
          <Text style={styles.b}>主催者（グルメフェス実行委員会）</Text>
          の両方の画面を体験できます。実際のサービスでは役割ごとに分かれます。
        </Text>
      </Section>

      <Section emoji="🔎" title="イベントを探す">
        <Bullet>ホーム／「探す」タブからイベントを閲覧</Bullet>
        <Bullet>カードをタップすると詳細（日時・場所・主催者・出店募集情報）</Bullet>
        <Bullet>♥ボタンで保存 →「お気に入り」タブで確認</Bullet>
      </Section>

      <Section emoji="🏪" title="出店者として使う">
        <Bullet>詳細画面の「出店を応募する」で応募（メッセージは任意）</Bullet>
        <Bullet>申込中はいつでも「応募を取り消す」が可能</Bullet>
        <Bullet>マイページ →「売上を報告」で売上・出店料・天気・満足度・メモを記録</Bullet>
        <Bullet>マイページに応募履歴・売上履歴が表示されます</Bullet>
      </Section>

      <Section emoji="🏛️" title="主催者として使う">
        <Bullet>マイページ →「主催者メニュー」から入ります</Bullet>
        <Bullet>「募集の作成・管理」で募集を作成・編集・停止／再開</Bullet>
        <Bullet>「応募・キャンセル管理」で応募を承認／見送り、キャンセル申請を承認</Bullet>
      </Section>

      <Section emoji="🚧" title="まだ準備中の機能">
        <Text style={styles.p}>
          以下はテスト版では未対応です（「準備中」と表示されます）：出店レビューの投稿、修正依頼の送信、
          お知らせ、設定、ログイン、確定後キャンセルの申請処理。今後の段階で順次対応します。
        </Text>
      </Section>

      <View style={styles.feedback}>
        <Text style={styles.feedbackTitle}>💬 フィードバックのお願い</Text>
        <Text style={styles.p}>
          「ここで迷った」「この言葉が分からない」「こうだったら使いやすい」など、
          どんな小さなことでも大歓迎です。気づいたタイミングでメモして共有してください。
        </Text>
      </View>

      <View style={{ height: spacing.xl }} />
    </ScrollView>
  );
}

function Section({
  emoji,
  title,
  children,
}: {
  emoji: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.h2}>
        {emoji} {title}
      </Text>
      {children}
    </View>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.bulletRow}>
      <Text style={styles.bulletDot}>・</Text>
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceAlt },
  content: { padding: spacing.lg },
  h1: { fontSize: font.title, fontWeight: '900', color: colors.text, marginTop: spacing.sm },
  lead: { fontSize: font.small, color: colors.textMuted, lineHeight: 22, marginTop: spacing.sm, marginBottom: spacing.md },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.soft,
  },
  h2: { fontSize: font.heading, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  p: { fontSize: font.small, color: colors.textMuted, lineHeight: 22 },
  b: { fontWeight: '800', color: colors.text },
  bulletRow: { flexDirection: 'row', marginTop: 4 },
  bulletDot: { fontSize: font.small, color: colors.primary },
  bulletText: { flex: 1, fontSize: font.small, color: colors.textMuted, lineHeight: 21 },
  feedback: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  feedbackTitle: { fontSize: font.heading, fontWeight: '800', color: colors.primaryDark, marginBottom: spacing.sm },
});
