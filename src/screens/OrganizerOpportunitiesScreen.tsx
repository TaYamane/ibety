import React, { useCallback } from 'react';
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
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, font, spacing, radius, shadow } from '@/lib/theme';
import { RootStackParamList } from '@/navigation/types';
import { useOrganizerOpportunities } from '@/lib/hooks/useOpportunities';
import { CURRENT_ORGANIZER_NAME } from '@/lib/currentOrganizer';
import { statusLabel, opportunityTypeLabel, formatDateRange } from '@/lib/format';
import { Button } from '@/components/ui';
import StatusBadge from '@/components/StatusBadge';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function OrganizerOpportunitiesScreen() {
  const navigation = useNavigation<Nav>();
  const { opportunities, loading, reload, setStatus } = useOrganizerOpportunities();

  // 作成/編集から戻ったときに最新化
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const confirmStop = (id: string, title: string) =>
    Alert.alert('募集を停止', `「${title}」の募集を停止します。出店者は応募できなくなります。`, [
      { text: 'やめる', style: 'cancel' },
      { text: '停止する', style: 'destructive', onPress: () => setStatus(id, 'closed') },
    ]);

  const confirmResume = (id: string, title: string) =>
    Alert.alert('募集を再開', `「${title}」の募集を再開します。`, [
      { text: 'やめる', style: 'cancel' },
      { text: '再開する', onPress: () => setStatus(id, 'open') },
    ]);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        data={opportunities}
        keyExtractor={(o) => o.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <Text style={styles.org}>{CURRENT_ORGANIZER_NAME}</Text>
            <Text style={styles.sub}>あなたが作成した募集を管理できます</Text>
            <View style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
              <Button
                label="＋ 新しい募集を作成"
                onPress={() => navigation.navigate('OrganizerOpportunityForm')}
              />
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.meta}>
                  {opportunityTypeLabel[item.opportunity_type]}・{formatDateRange(item)}
                </Text>
              </View>
              <StatusBadge status={item.status} />
            </View>

            <View style={styles.actions}>
              <Button
                label="編集"
                variant="outline"
                style={styles.actionBtn}
                onPress={() =>
                  navigation.navigate('OrganizerOpportunityForm', { opportunityId: item.id })
                }
              />
              {item.status === 'open' ? (
                <Button
                  label="募集停止"
                  variant="ghost"
                  style={styles.actionBtn}
                  onPress={() => confirmStop(item.id, item.title)}
                />
              ) : item.status === 'closed' ? (
                <Button
                  label="募集再開"
                  variant="secondary"
                  style={styles.actionBtn}
                  onPress={() => confirmResume(item.id, item.title)}
                />
              ) : null}
            </View>

            <Pressable
              style={styles.linkRow}
              onPress={() => navigation.navigate('OrganizerApplications')}
            >
              <Text style={styles.linkText}>この募集への応募を確認する ›</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          loading ? (
            <View style={styles.empty}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>📝</Text>
              <Text style={styles.emptyText}>まだ募集がありません。{'\n'}新しく作成しましょう！</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceAlt },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  org: { fontSize: font.title, fontWeight: '900', color: colors.text, marginTop: spacing.sm },
  sub: { fontSize: font.small, color: colors.textMuted, marginTop: 4 },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  title: { fontSize: font.body, fontWeight: '800', color: colors.text },
  meta: { fontSize: font.small, color: colors.textMuted, marginTop: 4 },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  actionBtn: { flex: 1, height: 44 },
  linkRow: { marginTop: spacing.md },
  linkText: { fontSize: font.small, fontWeight: '700', color: colors.primary },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyEmoji: { fontSize: 40, marginBottom: spacing.md },
  emptyText: { color: colors.textMuted, textAlign: 'center', lineHeight: 22 },
});
