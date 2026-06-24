import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, font, spacing } from '@/lib/theme';
import { MainTabParamList, RootStackParamList } from '@/navigation/types';
import { categories } from '@/lib/mockData';
import { OpportunityWithRelations } from '@/types';
import SearchBar from '@/components/SearchBar';
import CategoryChip from '@/components/CategoryChip';
import OpportunityCard from '@/components/OpportunityCard';
import { Pill } from '@/components/ui';
import { useApp } from '@/lib/store';
import { useOpportunities, useConnectionStatus } from '@/lib/hooks/useOpportunities';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Rt = RouteProp<MainTabParamList, 'Search'>;

const statusFilters = [
  { key: 'all', label: 'すべて' },
  { key: 'open', label: '募集中' },
  { key: 'soon', label: '締切間近' },
  { key: 'new', label: '新着' },
];

const titleByMode: Record<string, { title: string; emoji: string; sub: string }> = {
  search: { title: 'イベントを探す', emoji: '🔍', sub: '行きたいイベントが見つかる！' },
  recruit: { title: '出店チャンスを探す', emoji: '🏪', sub: 'あなたのお店を出店しませんか？' },
  favorites: { title: 'お気に入り', emoji: '♥', sub: '気になる情報を保存！' },
};

export default function OpportunityListScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const { favorites } = useApp();
  const mode = route.params?.mode ?? 'search';
  const head = titleByMode[mode];

  // 実データ（Supabase接続時）または モック（未接続時）を取得
  const { data: allOpps, loading, error, reload } = useOpportunities();
  const conn = useConnectionStatus();

  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState(route.params?.category ?? 'all');
  const [statusFilter, setStatusFilter] = useState('all');

  const data = useMemo<OpportunityWithRelations[]>(() => {
    let list = allOpps;

    if (mode === 'recruit') list = list.filter((o) => o.applicationOpen);
    if (mode === 'favorites') list = list.filter((o) => favorites.has(o.id));

    if (statusFilter === 'open') list = list.filter((o) => o.status === 'open');

    if (activeCat !== 'all') {
      const label = categories.find((c) => c.key === activeCat)?.label;
      if (label) list = list.filter((o) => o.categories.some((c) => c.includes(label.slice(0, 2))));
    }

    if (query.trim()) {
      const q = query.trim();
      list = list.filter(
        (o) =>
          o.title.includes(q) ||
          (o.prefecture ?? '').includes(q) ||
          (o.city ?? '').includes(q),
      );
    }
    return list;
  }, [allOpps, mode, statusFilter, activeCat, query, favorites]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={data}
        keyExtractor={(o) => o.id}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View style={styles.titleRow}>
              <Text style={styles.title}>
                {head.emoji} {head.title}
              </Text>
              {!conn.loading && (
                <View
                  style={[
                    styles.sourceBadge,
                    { backgroundColor: conn.source === 'supabase' ? colors.greenSoft : colors.yellowSoft },
                  ]}
                >
                  <Text
                    style={[
                      styles.sourceText,
                      { color: conn.source === 'supabase' ? colors.green : colors.orange },
                    ]}
                  >
                    {conn.source === 'supabase' ? `● 実データ（${conn.count}件）` : '● モックデータ'}
                  </Text>
                </View>
              )}
            </View>
            <Text style={styles.sub}>{head.sub}</Text>

            {error && (
              <Text style={styles.error}>
                ⚠️ データ取得に問題がありました（モックを表示中）：{error}
              </Text>
            )}

            <View style={{ marginVertical: spacing.md }}>
              <SearchBar
                value={query}
                onChangeText={setQuery}
                placeholder="キーワード・エリアで検索"
              />
            </View>

            {mode !== 'favorites' && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: spacing.sm }}
              >
                {statusFilters.map((s) => (
                  <Pill
                    key={s.key}
                    label={s.label}
                    active={statusFilter === s.key}
                    onPress={() => setStatusFilter(s.key)}
                    color={colors.green}
                  />
                ))}
              </ScrollView>
            )}

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingVertical: spacing.sm }}
            >
              {categories.map((c) => (
                <CategoryChip
                  key={c.key}
                  item={c}
                  variant="pill"
                  active={activeCat === c.key}
                  onPress={() => setActiveCat(c.key)}
                />
              ))}
            </ScrollView>

            <Text style={styles.count}>
              {loading ? '読み込み中…' : `${data.length}件のイベント`}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <OpportunityCard
            opportunity={item}
            onPress={() => navigation.navigate('OpportunityDetail', { id: item.id })}
          />
        )}
        ListEmptyComponent={
          loading ? (
            <View style={styles.empty}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.emptyText, { marginTop: spacing.md }]}>読み込み中…</Text>
            </View>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🐾</Text>
              <Text style={styles.emptyText}>
                {mode === 'favorites'
                  ? 'お気に入りはまだありません。\nハートを押して保存しよう！'
                  : '条件に合うイベントが見つかりませんでした。'}
              </Text>
            </View>
          )
        }
        refreshing={loading}
        onRefresh={reload}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceAlt },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  title: { fontSize: font.title, fontWeight: '900', color: colors.text, flexShrink: 1 },
  sourceBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginLeft: spacing.sm },
  sourceText: { fontSize: font.tiny, fontWeight: '800' },
  sub: { fontSize: font.small, color: colors.textMuted, marginTop: 4 },
  error: { fontSize: font.tiny, color: colors.danger, marginTop: spacing.sm, lineHeight: 16 },
  count: { fontSize: font.small, color: colors.textMuted, marginVertical: spacing.sm, fontWeight: '600' },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyEmoji: { fontSize: 40, marginBottom: spacing.md },
  emptyText: { textAlign: 'center', color: colors.textMuted, lineHeight: 22 },
});
