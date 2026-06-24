import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, font, spacing, radius, shadow } from '@/lib/theme';
import { RootStackParamList } from '@/navigation/types';
import {
  currentVendor,
  opportunities,
  salesReports,
  vendorReviews,
} from '@/lib/mockData';
import { formatYen, formatDateRange } from '@/lib/format';
import RatingStars from '@/components/RatingStars';
import { useApp } from '@/lib/store';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function MyPageScreen() {
  const navigation = useNavigation<Nav>();
  const { user, favorites, signOut } = useApp();

  const myFavorites = opportunities.filter((o) => favorites.has(o.id));
  const mySales = salesReports.filter((s) => s.vendor_id === currentVendor.id);
  const myReviews = vendorReviews.filter((r) => r.vendor_id === currentVendor.id);
  const totalSales = mySales.reduce((s, r) => s + r.sales_amount, 0);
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
          <Summary label="出店回数" value={`${mySales.length}回`} color={colors.green} />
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

        {/* 応募履歴 */}
        <Section title="📮 応募履歴">
          <RowItem
            title="東京グルメフェス2026"
            sub="ステータス：出店確定"
            right="確定"
            rightColor={colors.green}
            onPress={() => navigation.navigate('OpportunityDetail', { id: 'opp-1' })}
          />
          <RowItem
            title="横浜ベイサイドマルシェ"
            sub="ステータス：申込中"
            right="申込中"
            rightColor={colors.orange}
            onPress={() => navigation.navigate('OpportunityDetail', { id: 'opp-4' })}
          />
        </Section>

        {/* 売上報告履歴 */}
        <Section title="📈 売上報告履歴">
          {mySales.map((s) => {
            const opp = opportunities.find((o) => o.id === s.opportunity_id);
            return (
              <RowItem
                key={s.id}
                title={opp?.title ?? ''}
                sub={`客数 ${s.customer_count}人 / ${s.weather}`}
                right={formatYen(s.sales_amount)}
                rightColor={colors.primary}
                onPress={() => navigation.navigate('OpportunityDetail', { id: s.opportunity_id })}
              />
            );
          })}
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

        <Pressable style={styles.signOut} onPress={signOut}>
          <Text style={styles.signOutText}>ログアウト</Text>
        </Pressable>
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
  signOut: {
    marginTop: spacing.xl,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  signOutText: { fontSize: font.small, color: colors.danger, fontWeight: '700' },
});
