import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, font, spacing, radius, shadow } from '@/lib/theme';
import { useOrganizerApplications } from '@/lib/hooks/useOpportunities';
import { CURRENT_ORGANIZER_NAME } from '@/lib/currentOrganizer';
import { applicationStatusLabel, applicationStatusColor } from '@/lib/format';
import { ApplicationForOrganizer } from '@/types';
import { Button } from '@/components/ui';

type Tab = 'applications' | 'cancellations';

export default function OrganizerApplicationsScreen() {
  const { applications, loading, approve, reject, approveCancel } = useOrganizerApplications();
  const [tab, setTab] = useState<Tab>('applications');

  // 応募タブ：キャンセル申請以外。キャンセルタブ：cancel_requested のみ。
  const appList = useMemo(
    () => applications.filter((a) => a.status !== 'cancel_requested'),
    [applications],
  );
  const cancelList = useMemo(
    () => applications.filter((a) => a.status === 'cancel_requested'),
    [applications],
  );
  const pendingCount = appList.filter((a) => a.status === 'pending').length;

  const data = tab === 'applications' ? appList : cancelList;

  const onApprove = (a: ApplicationForOrganizer) =>
    Alert.alert('応募の承認', `「${a.vendorShopName ?? '出店者'}」を出店確定にします。`, [
      { text: 'やめる', style: 'cancel' },
      { text: '承認する', onPress: () => approve(a.id) },
    ]);

  const onReject = (a: ApplicationForOrganizer) =>
    Alert.alert('応募の見送り', `「${a.vendorShopName ?? '出店者'}」を見送りにします。`, [
      { text: 'やめる', style: 'cancel' },
      { text: '見送る', style: 'destructive', onPress: () => reject(a.id) },
    ]);

  const onApproveCancel = (a: ApplicationForOrganizer) =>
    Alert.alert(
      'キャンセル申請の承認',
      `「${a.vendorShopName ?? '出店者'}」の確定後キャンセルを承認します。\n（キャンセル料・スコア処理は今後対応）`,
      [
        { text: 'やめる', style: 'cancel' },
        { text: '承認する', style: 'destructive', onPress: () => approveCancel(a.id) },
      ],
    );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        data={data}
        keyExtractor={(a) => a.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <Text style={styles.org}>{CURRENT_ORGANIZER_NAME}</Text>
            <Text style={styles.sub}>出店者からの応募を確認・処理できます</Text>

            <View style={styles.tabs}>
              <TabButton
                label={`応募 (${pendingCount})`}
                active={tab === 'applications'}
                onPress={() => setTab('applications')}
              />
              <TabButton
                label={`キャンセル申請 (${cancelList.length})`}
                active={tab === 'cancellations'}
                onPress={() => setTab('cancellations')}
              />
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.shop}>{item.vendorShopName ?? '出店者'}</Text>
                <Text style={styles.oppTitle} numberOfLines={1}>
                  {item.opportunity?.title ?? ''}
                </Text>
              </View>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: applicationStatusColor[item.status] + '22' },
                ]}
              >
                <Text style={[styles.badgeText, { color: applicationStatusColor[item.status] }]}>
                  {applicationStatusLabel[item.status]}
                </Text>
              </View>
            </View>

            {item.message ? <Text style={styles.message}>「{item.message}」</Text> : null}

            {/* アクション */}
            {tab === 'applications' && item.status === 'pending' && (
              <View style={styles.actions}>
                <Button
                  label="承認"
                  variant="secondary"
                  style={styles.actionBtn}
                  onPress={() => onApprove(item)}
                />
                <Button
                  label="見送り"
                  variant="outline"
                  style={styles.actionBtn}
                  onPress={() => onReject(item)}
                />
              </View>
            )}
            {tab === 'cancellations' && item.status === 'cancel_requested' && (
              <View style={styles.actions}>
                <Button
                  label="キャンセルを承認"
                  variant="accent"
                  style={styles.actionBtn}
                  onPress={() => onApproveCancel(item)}
                />
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={
          loading ? (
            <View style={styles.empty}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>📭</Text>
              <Text style={styles.emptyText}>
                {tab === 'applications'
                  ? '応募はまだありません。'
                  : 'キャンセル申請はありません。'}
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

function TabButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.tab, active && styles.tabActive]} onPress={onPress}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceAlt },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  org: { fontSize: font.title, fontWeight: '900', color: colors.text, marginTop: spacing.sm },
  sub: { fontSize: font.small, color: colors.textMuted, marginTop: 4 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    padding: 4,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.pill },
  tabActive: { backgroundColor: colors.white, ...shadow.soft },
  tabText: { fontSize: font.small, fontWeight: '700', color: colors.textMuted },
  tabTextActive: { color: colors.primary },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start' },
  shop: { fontSize: font.body, fontWeight: '800', color: colors.text },
  oppTitle: { fontSize: font.small, color: colors.textMuted, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, marginLeft: spacing.sm },
  badgeText: { fontSize: font.tiny, fontWeight: '800' },
  message: { fontSize: font.small, color: colors.textMuted, marginTop: spacing.md, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  actionBtn: { flex: 1, height: 44 },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyEmoji: { fontSize: 40, marginBottom: spacing.md },
  emptyText: { color: colors.textMuted },
});
