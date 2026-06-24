import React, { useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, font, spacing, radius, shadow } from '@/lib/theme';
import { RootStackParamList } from '@/navigation/types';
import { currentVendor, opportunities, vendorReviews } from '@/lib/mockData';
import {
  formatYen,
  formatDateRange,
  applicationStatusLabel,
  applicationStatusColor,
} from '@/lib/format';
import RatingStars from '@/components/RatingStars';
import { comingSoonAlert } from '@/components/ui';
import { useApp } from '@/lib/store';
import { useMySalesReports } from '@/lib/hooks/useOpportunities';
import { formatDate } from '@/lib/format';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function MyPageScreen() {
  const navigation = useNavigation<Nav>();
  const { user, favorites, applications, applicationsLoading, cancelApplication } = useApp();

  // 売上履歴（実データ）
  const { reports: mySales, totalSales, count: salesCount, loading: salesLoading, reload: reloadSales } =
    useMySalesReports();
  useFocusEffect(
    useCallback(() => {
      reloadSales();
    }, [reloadSales]),
  );

  const myFavorites = opportunities.filter((o) => favorites.has(o.id));
  const myReviews = vendorReviews.filter((r) => r.vendor_id === currentVendor.id);
  const avgReview =
    myReviews.length > 0
      ? myReviews.reduce((s, r) => s + r.rating_total, 0) / myReviews.length
      : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* プロフィール */}
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={{ fontSize: 32 }}>🧑‍🍳</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user?.name ?? 'ゲスト'}</Text>
            <View style={styles.ratingRow}>
              <RatingStars value={avgReview} size={14} showValue />
              <Text style={styles.reviewCount}>（{myReviews.length}件）</Text>
            </View>
            <Pressable onPress={() => navigation.navigate('VendorProfile')}>
              <Text style={styles.editLink}>プロフィールを編集 ›</Text>
            </Pressable>
          </View>
        </View>

        {/* サマリー */}
        <View style={styles.summary}>
          <Summary label="累計売上" value={formatYen(totalSales)} color={colors.primary} />
          <Summary label="出店回数" value={`${salesCount}回`} color={colors.green} />
          <Summary label="お気に入り" value={`${myFavorites.length}件`} color={colors.pink} />
        </View>

        {/* クイックアクション */}
        <View style={styles.actions}>
          <Action emoji="📊" label="売上を報告" onPress={() => navigation.navigate('SalesReport')} />
          <Action emoji="⭐" label="レビューを書く" onPress={() => navigation.navigate('VendorReview')} />
          <Action emoji="🏪" label="出店者情報" onPress={() => navigation.navigate('VendorProfile')} />
        </View>

        {/* お気に入り一覧 */}
        <Section title="♥ お気に入り" empty={myFavorites.length === 0 ? '保存したイベントはありません' : undefined}>
          {myFavorites.map((o) => (
            <RowItem
              key={o.id}
              title={o.title}
              sub={formatDateRange(o)}
              onPress={() => navigation.navigate('OpportunityDetail', { id: o.id })}
            />
          ))}
        </Section>

        {/* 応募履歴（実データ） */}
        <Section
          title="📮 応募履歴"
          empty={
            applicationsLoading
              ? '読み込み中…'
              : '応募履歴はありません。気になる出店機会に応募してみましょう！'
          }
        >
          {applications.map((a) => {
            const canCancel = a.status === 'pending';
            return (
              <View key={a.id} style={styles.appRow}>
                <Pressable
                  style={styles.appMain}
                  onPress={() =>
                    navigation.navigate('OpportunityDetail', { id: a.opportunity_id })
                  }
                >
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {a.opportunity?.title ?? '(削除されたイベント)'}
                  </Text>
                  <View
                    style={[
                      styles.appBadge,
                      { backgroundColor: applicationStatusColor[a.status] + '22' },
                    ]}
                  >
                    <Text
                      style={[styles.appBadgeText, { color: applicationStatusColor[a.status] }]}
                    >
                      {applicationStatusLabel[a.status]}
                    </Text>
                  </View>
                </Pressable>
                {canCancel && (
                  <Pressable
                    hitSlop={8}
                    onPress={() =>
                      Alert.alert('応募の取り消し', '申込中の応募を取り消します。よろしいですか？', [
                        { text: 'やめる', style: 'cancel' },
                        {
                          text: '取り消す',
                          style: 'destructive',
                          onPress: () => cancelApplication(a.id),
                        },
                      ])
                    }
                  >
                    <Text style={styles.cancelLink}>取消</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </Section>

        {/* 売上報告履歴（実データ） */}
        <Section
          title="📈 売上報告履歴"
          empty={salesLoading ? '読み込み中…' : 'まだ売上報告はありません。出店したら記録しましょう！'}
        >
          {mySales.map((s) => (
            <RowItem
              key={s.id}
              title={s.opportunity?.title ?? '(イベント不明)'}
              sub={`${formatDate(s.created_at.slice(0, 10))}・${s.weather ?? '—'}${
                s.satisfaction ? `・満足度★${s.satisfaction}` : ''
              }`}
              right={formatYen(s.sales_amount)}
              rightColor={colors.primary}
              onPress={() => navigation.navigate('OpportunityDetail', { id: s.opportunity_id })}
            />
          ))}
        </Section>

        {/* レビュー履歴 */}
        <Section title="📝 レビュー履歴">
          {myReviews.map((r) => {
            const opp = opportunities.find((o) => o.id === r.opportunity_id);
            return (
              <RowItem
                key={r.id}
                title={opp?.title ?? ''}
                sub={r.review_text ?? ''}
                right={`★${r.rating_total}`}
                rightColor={colors.star}
                onPress={() => navigation.navigate('OpportunityDetail', { id: r.opportunity_id })}
              />
            );
          })}
        </Section>

        {/* 主催者メニュー */}
        <Section title="🏛️ 主催者メニュー">
          <RowItem
            title="募集の作成・管理"
            sub="募集の作成・編集・停止/再開、自分の募集一覧"
            right="›"
            rightColor={colors.textLight}
            onPress={() => navigation.navigate('OrganizerOpportunities')}
          />
          <RowItem
            title="応募・キャンセル管理"
            sub="出店者からの応募を承認・見送り／キャンセル申請を処理"
            right="›"
            rightColor={colors.textLight}
            onPress={() => navigation.navigate('OrganizerApplications')}
          />
        </Section>

        {/* その他 */}
        <Section title="ℹ️ その他">
          <RowItem
            title="使い方メモ"
            sub="はじめての方はこちら"
            right="›"
            rightColor={colors.textLight}
            onPress={() => navigation.navigate('UsageGuide')}
          />
          <RowItem
            title="お知らせ"
            sub="準備中"
            right="準備中"
            rightColor={colors.textLight}
            onPress={() => comingSoonAlert('お知らせ')}
          />
          <RowItem
            title="設定"
            sub="準備中"
            right="準備中"
            rightColor={colors.textLight}
            onPress={() => comingSoonAlert('設定')}
          />
          <RowItem
            title="ログアウト"
            sub="準備中（テスト版はログイン不要）"
            right="準備中"
            rightColor={colors.textLight}
            onPress={() => comingSoonAlert('ログイン / ログアウト')}
          />
        </Section>
        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Summary({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={[styles.summaryValue, { color }]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

function Action({ emoji, label, onPress }: { emoji: string; label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.action} onPress={onPress}>
      <Text style={{ fontSize: 22 }}>{emoji}</Text>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

function Section({
  title,
  children,
  empty,
}: {
  title: string;
  children?: React.ReactNode;
  empty?: string;
}) {
  const hasChildren = React.Children.count(children) > 0;
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {hasChildren ? children : <Text style={styles.empty}>{empty ?? 'データがありません'}</Text>}
    </View>
  );
}

function RowItem({
  title,
  sub,
  right,
  rightColor,
  onPress,
}: {
  title: string;
  sub?: string;
  right?: string;
  rightColor?: string;
  onPress?: () => void;
}) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {title}
        </Text>
        {sub ? (
          <Text style={styles.rowSub} numberOfLines={1}>
            {sub}
          </Text>
        ) : null}
      </View>
      {right ? <Text style={[styles.rowRight, { color: rightColor ?? colors.text }]}>{right}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceAlt },
  content: { padding: spacing.lg },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.orangeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.lg,
  },
  name: { fontSize: font.title, fontWeight: '900', color: colors.text },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  reviewCount: { fontSize: font.tiny, color: colors.textMuted, marginLeft: 4 },
  editLink: { fontSize: font.small, color: colors.primary, fontWeight: '700', marginTop: 4 },
  summary: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
    ...shadow.soft,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: { fontSize: font.heading, fontWeight: '900' },
  summaryLabel: { fontSize: font.tiny, color: colors.textMuted, marginTop: 2 },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  action: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    ...shadow.soft,
  },
  actionLabel: { fontSize: font.tiny, color: colors.textMuted, fontWeight: '700', marginTop: 6 },
  section: { marginTop: spacing.xl },
  sectionTitle: { fontSize: font.heading, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  empty: { fontSize: font.small, color: colors.textLight },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadow.soft,
  },
  rowTitle: { fontSize: font.body, fontWeight: '700', color: colors.text },
  rowSub: { fontSize: font.tiny, color: colors.textMuted, marginTop: 2 },
  rowRight: { fontSize: font.body, fontWeight: '900', marginLeft: spacing.md },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadow.soft,
  },
  appMain: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  appBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginLeft: spacing.sm },
  appBadgeText: { fontSize: font.tiny, fontWeight: '800' },
  cancelLink: { fontSize: font.small, fontWeight: '800', color: colors.danger, marginLeft: spacing.md },
  signOut: {
    marginTop: spacing.xl,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  signOutText: { fontSize: font.small, color: colors.danger, fontWeight: '700' },
});
