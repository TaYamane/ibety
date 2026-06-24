import React from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  Pressable,
  Linking,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, font, spacing, radius, shadow } from '@/lib/theme';
import { RootStackParamList } from '@/navigation/types';
import { opportunityImages } from '@/lib/mockData';
import { useOpportunityDetail } from '@/lib/hooks/useOpportunities';
import { useApp } from '@/lib/store';
import {
  formatDateRange,
  formatDate,
  formatYen,
  opportunityTypeLabel,
  applicationStatusLabel,
  applicationStatusColor,
} from '@/lib/format';
import StatusBadge from '@/components/StatusBadge';
import FavoriteButton from '@/components/FavoriteButton';
import RatingStars from '@/components/RatingStars';
import { Button, Card } from '@/components/ui';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Rt = RouteProp<RootStackParamList, 'OpportunityDetail'>;

export default function OpportunityDetailScreen() {
  const navigation = useNavigation<Nav>();
  const { id } = useRoute<Rt>().params;
  // 実データ（Supabase）または モック を取得。売上・レビューも同時取得。
  const { opportunity: opp, sales, reviews, loading, error } = useOpportunityDetail(id);
  const { applications, getApplicationStatus, applyTo, cancelApplication } = useApp();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.centerText}>読み込み中…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.centerText}>読み込みに失敗しました。{'\n'}{error}</Text>
      </View>
    );
  }

  if (!opp) {
    return (
      <View style={styles.center}>
        <Text style={styles.centerText}>イベントが見つかりませんでした。</Text>
      </View>
    );
  }

  const avgSales =
    sales.length > 0 ? Math.round(sales.reduce((s, r) => s + r.sales_amount, 0) / sales.length) : null;
  const avgCustomers =
    sales.length > 0
      ? Math.round(
          sales.reduce((s, r) => s + (r.customer_count ?? 0), 0) / sales.length,
        )
      : null;

  const reviewAvg =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating_total, 0) / reviews.length
      : 0;

  const openUrl = (url?: string | null) => url && Linking.openURL(url);

  // 自分の応募状況（アクティブな応募があれば status を返す）
  const myStatus = getApplicationStatus(opp.id);
  const myPendingApp = applications.find(
    (a) => a.opportunity_id === opp.id && a.status === 'pending',
  );

  const confirmCancelPending = () => {
    Alert.alert('応募の取り消し', '申込中の応募を取り消します。よろしいですか？', [
      { text: 'やめる', style: 'cancel' },
      {
        text: '取り消す',
        style: 'destructive',
        onPress: () => myPendingApp && cancelApplication(myPendingApp.id),
      },
    ]);
  };

  const showAcceptedCancelNotice = () => {
    Alert.alert(
      'キャンセルについて',
      '確定後のキャンセルにはキャンセル申請が必要です。\n\nキャンセル料・出店者スコア低下の対象となります。直前・無断キャンセルはアカウント制限の対象です。\n\n（キャンセル申請機能は今後提供予定です）',
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
      {/* ヒーロー画像 */}
      <View>
        <Image source={{ uri: opportunityImages[opp.id] }} style={styles.hero} />
        <FavoriteButton opportunityId={opp.id} floating size={22} style={styles.favFloat} />
      </View>

      <View style={styles.body}>
        <View style={styles.row}>
          <StatusBadge status={opp.status} />
          <Text style={styles.typeTag}>{opportunityTypeLabel[opp.opportunity_type]}</Text>
          {opp.is_verified && <Text style={styles.verified}>✓ 認証済み</Text>}
        </View>

        <Text style={styles.title}>{opp.title}</Text>

        {/* 基本情報 */}
        <Card style={{ marginTop: spacing.md }}>
          <InfoRow icon="📅" label="開催日時" value={formatDateRange(opp)} />
          <InfoRow
            icon="📍"
            label="場所"
            value={`${opp.venue?.name ?? ''}\n${opp.prefecture ?? ''}${opp.city ?? ''} ${opp.address ?? ''}`}
          />
          <InfoRow
            icon="🏢"
            label="主催者"
            value={opp.organizer?.name ?? '—'}
            onPress={
              opp.organizer
                ? () => navigation.navigate('OrganizerProfile', { organizerId: opp.organizer!.id })
                : undefined
            }
          />
          {opp.categories.length > 0 && (
            <InfoRow icon="🏷️" label="カテゴリ" value={opp.categories.join('・')} last />
          )}
        </Card>

        {/* 説明 */}
        {opp.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>イベント概要</Text>
            <Text style={styles.desc}>{opp.description}</Text>
          </View>
        )}

        {/* 公式URL */}
        {opp.source_url && (
          <Pressable style={styles.linkRow} onPress={() => openUrl(opp.source_url)}>
            <Text style={styles.linkText}>🔗 公式サイトを見る</Text>
            <Text style={styles.linkArrow}>›</Text>
          </Pressable>
        )}

        {/* 出店募集情報 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏪 出店募集情報</Text>
          <Card style={{ backgroundColor: opp.applicationOpen ? colors.openSoft : colors.surfaceAlt }}>
            <Text style={styles.recruitStatus}>
              {opp.applicationOpen ? '✅ 出店者を募集しています' : '締切：このイベントは募集していません'}
            </Text>
            {opp.application_end_date && (
              <Text style={styles.recruitMeta}>
                応募締切：{formatDate(opp.application_end_date)}
              </Text>
            )}
          </Card>
          {/* 応募状況に応じたアクション */}
          {myStatus && (
            <View style={styles.myStatusRow}>
              <Text style={styles.myStatusLabel}>あなたの応募状況</Text>
              <View
                style={[styles.myStatusBadge, { backgroundColor: applicationStatusColor[myStatus] + '22' }]}
              >
                <Text style={[styles.myStatusText, { color: applicationStatusColor[myStatus] }]}>
                  {applicationStatusLabel[myStatus]}
                </Text>
              </View>
            </View>
          )}

          <View style={{ marginTop: spacing.md }}>
            {myStatus === 'pending' ? (
              <Button label="応募を取り消す" variant="outline" onPress={confirmCancelPending} />
            ) : myStatus === 'accepted' ? (
              <Button label="キャンセルする" variant="outline" onPress={showAcceptedCancelNotice} />
            ) : myStatus === 'cancel_requested' ? (
              <Button label="キャンセル申請中" variant="ghost" disabled onPress={() => {}} />
            ) : opp.applicationOpen ? (
              <Button
                label="出店を応募する"
                variant="secondary"
                onPress={() => navigation.navigate('VendorApplication', { opportunityId: opp.id })}
              />
            ) : (
              <Button label="募集は終了しました" variant="ghost" disabled onPress={() => {}} />
            )}
          </View>
        </View>

        {/* 売上報告の集計 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 出店者の売上データ</Text>
          {sales.length === 0 ? (
            <Text style={styles.muted}>まだ売上報告がありません。</Text>
          ) : (
            <>
              <View style={styles.statRow}>
                <Stat label="平均売上" value={formatYen(avgSales)} color={colors.primary} />
                <Stat label="平均客数" value={`${avgCustomers}人`} color={colors.green} />
                <Stat label="報告数" value={`${sales.length}件`} color={colors.orange} />
              </View>
              {sales.slice(0, 3).map((s) => (
                <View key={s.id} style={styles.salesItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.salesShop}>
                      {s.vendorShopName ?? '出店者'}・{s.menu_category}
                    </Text>
                    <Text style={styles.salesMeta}>
                      {s.weather} / 客数 {s.customer_count}人
                    </Text>
                  </View>
                  <Text style={styles.salesAmount}>{formatYen(s.sales_amount)}</Text>
                </View>
              ))}
            </>
          )}
          <Pressable
            style={styles.smallLink}
            onPress={() => navigation.navigate('SalesReport', { opportunityId: opp.id })}
          >
            <Text style={styles.smallLinkText}>＋ 自分の売上を報告する</Text>
          </Pressable>
        </View>

        {/* 出店レビュー一覧 */}
        <View style={styles.section}>
          <View style={styles.reviewHead}>
            <Text style={styles.sectionTitle}>⭐ 出店レビュー</Text>
            <RatingStars value={reviewAvg} showValue />
          </View>
          {reviews.length === 0 ? (
            <Text style={styles.muted}>まだレビューがありません。</Text>
          ) : (
            reviews.map((r) => (
              <Card key={r.id} style={{ marginBottom: spacing.md }}>
                <View style={styles.reviewTop}>
                  <Text style={styles.salesShop}>
                    {r.vendorShopName ?? '出店者'}
                  </Text>
                  <RatingStars value={r.rating_total} size={14} showValue />
                </View>
                <View style={styles.subRatings}>
                  <SubRating label="売上" value={r.rating_sales} />
                  <SubRating label="集客" value={r.rating_traffic} />
                  <SubRating label="運営" value={r.rating_operation} />
                  <SubRating label="搬入" value={r.rating_setup} />
                </View>
                {r.review_text && <Text style={styles.reviewText}>{r.review_text}</Text>}
              </Card>
            ))
          )}
          <Pressable
            style={styles.smallLink}
            onPress={() => navigation.navigate('VendorReview', { opportunityId: opp.id })}
          >
            <Text style={styles.smallLinkText}>＋ 出店レビューを書く</Text>
          </Pressable>
        </View>

        {/* 修正依頼 */}
        <Pressable
          style={styles.editRequest}
          onPress={() => navigation.navigate('EditRequest', { opportunityId: opp.id })}
        >
          <Text style={styles.editRequestText}>
            ⚠️ 情報の誤りを見つけた場合は修正依頼を送れます
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function InfoRow({
  icon,
  label,
  value,
  onPress,
  last,
}: {
  icon: string;
  label: string;
  value: string;
  onPress?: () => void;
  last?: boolean;
}) {
  const Wrapper: any = onPress ? Pressable : View;
  return (
    <Wrapper onPress={onPress} style={[styles.infoRow, !last && styles.infoRowBorder]}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={[styles.infoValue, onPress && { color: colors.primary }]}>{value}</Text>
      </View>
      {onPress && <Text style={styles.linkArrow}>›</Text>}
    </Wrapper>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={[styles.stat, { backgroundColor: color + '15' }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function SubRating({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.subRating}>
      <Text style={styles.subRatingLabel}>{label}</Text>
      <Text style={styles.subRatingValue}>{value.toFixed(1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceAlt },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.surfaceAlt },
  centerText: { marginTop: spacing.md, color: colors.textMuted, textAlign: 'center', lineHeight: 22 },
  hero: { width: '100%', height: 230, backgroundColor: colors.border },
  favFloat: { position: 'absolute', top: spacing.md, right: spacing.lg },
  body: { padding: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  typeTag: { fontSize: font.tiny, color: colors.primary, fontWeight: '800' },
  verified: { fontSize: font.tiny, color: colors.green, fontWeight: '800' },
  title: { fontSize: font.title, fontWeight: '900', color: colors.text, marginTop: spacing.sm },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: spacing.md },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  infoIcon: { fontSize: 16, marginRight: spacing.md, marginTop: 1 },
  infoLabel: { fontSize: font.tiny, color: colors.textLight, fontWeight: '700', marginBottom: 2 },
  infoValue: { fontSize: font.body, color: colors.text, fontWeight: '600' },
  section: { marginTop: spacing.xl },
  sectionTitle: { fontSize: font.heading, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  desc: { fontSize: font.body, color: colors.textMuted, lineHeight: 23 },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.lg,
    ...shadow.soft,
  },
  linkText: { fontSize: font.body, fontWeight: '700', color: colors.primary },
  linkArrow: { fontSize: 22, color: colors.textLight },
  recruitStatus: { fontSize: font.body, fontWeight: '800', color: colors.text },
  recruitMeta: { fontSize: font.small, color: colors.textMuted, marginTop: 6 },
  myStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  myStatusLabel: { fontSize: font.small, color: colors.textMuted, fontWeight: '700' },
  myStatusBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  myStatusText: { fontSize: font.small, fontWeight: '800' },
  statRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  stat: { flex: 1, borderRadius: radius.md, padding: spacing.md, alignItems: 'center' },
  statValue: { fontSize: font.heading, fontWeight: '900' },
  statLabel: { fontSize: font.tiny, color: colors.textMuted, marginTop: 2, fontWeight: '600' },
  salesItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadow.soft,
  },
  salesShop: { fontSize: font.small, fontWeight: '800', color: colors.text },
  salesMeta: { fontSize: font.tiny, color: colors.textMuted, marginTop: 2 },
  salesAmount: { fontSize: font.body, fontWeight: '900', color: colors.primary },
  muted: { fontSize: font.small, color: colors.textMuted, marginBottom: spacing.sm },
  smallLink: { marginTop: spacing.sm, alignSelf: 'flex-start' },
  smallLinkText: { fontSize: font.small, fontWeight: '800', color: colors.orange },
  reviewHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  reviewTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  subRatings: { flexDirection: 'row', gap: spacing.lg, marginVertical: spacing.sm },
  subRating: { alignItems: 'center' },
  subRatingLabel: { fontSize: font.tiny, color: colors.textLight },
  subRatingValue: { fontSize: font.small, fontWeight: '800', color: colors.text },
  reviewText: { fontSize: font.small, color: colors.textMuted, lineHeight: 21, marginTop: 4 },
  editRequest: {
    marginTop: spacing.xl,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.yellowSoft,
    alignItems: 'center',
  },
  editRequestText: { fontSize: font.small, color: colors.text, fontWeight: '600' },
});
