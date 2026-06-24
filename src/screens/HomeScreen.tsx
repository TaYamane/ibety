import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, font, spacing, radius, shadow } from '@/lib/theme';
import { RootStackParamList } from '@/navigation/types';
import { categories } from '@/lib/mockData';
import { useOpportunities } from '@/lib/hooks/useOpportunities';
import SearchBar from '@/components/SearchBar';
import CategoryChip from '@/components/CategoryChip';
import SectionHeader from '@/components/SectionHeader';
import OpportunityCard from '@/components/OpportunityCard';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const [activeCat, setActiveCat] = useState('all');

  // 実データ（Supabase）または モック を取得し、3セクションを派生
  const { data: allOpps, loading } = useOpportunities();
  const weekendOpportunities = useMemo(
    () => allOpps.filter((o) => o.status === 'open' && o.start_date).slice(0, 5),
    [allOpps],
  );
  const nearbyOpportunities = useMemo(
    () => allOpps.filter((o) => o.prefecture === '東京都' || o.prefecture === '神奈川県'),
    [allOpps],
  );
  const recruitingOpportunities = useMemo(
    () => allOpps.filter((o) => o.applicationOpen),
    [allOpps],
  );

  const goDetail = (id: string) => navigation.navigate('OpportunityDetail', { id });
  const goList = () => navigation.navigate('MainTabs', { screen: 'Search', params: { mode: 'search' } });
  const goRecruit = () => navigation.navigate('MainTabs', { screen: 'Recruit' });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* ヘッダー */}
        <View style={styles.header}>
          <Text style={styles.logo}>
            イベ<Text style={{ color: colors.orange }}>ティ</Text>
          </Text>
          <Pressable
            onPress={() => navigation.navigate('UsageGuide')}
            style={styles.helpChip}
            hitSlop={8}
          >
            <Text style={styles.helpChipText}>？使い方</Text>
          </Pressable>
        </View>

        {/* テスト版の案内 */}
        <Pressable style={styles.testBanner} onPress={() => navigation.navigate('UsageGuide')}>
          <Text style={styles.testBannerText}>
            🧪 これはテスト版です。はじめての方は「使い方」をご覧ください ›
          </Text>
        </Pressable>

        {/* ヒーロー */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>週末どこ行く？{'\n'}イベントを探そう！</Text>
          <View style={{ marginTop: spacing.md }}>
            <SearchBar onPress={goList} />
          </View>
        </View>

        {/* カテゴリ */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catRow}
        >
          {categories.map((c) => (
            <CategoryChip
              key={c.key}
              item={c}
              active={activeCat === c.key}
              onPress={() => {
                setActiveCat(c.key);
                navigation.navigate('MainTabs', {
                  screen: 'Search',
                  params: { mode: 'search', category: c.key },
                });
              }}
            />
          ))}
        </ScrollView>

        {loading && (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.loadingText}>イベントを読み込み中…</Text>
          </View>
        )}

        {/* 今週末のイベント */}
        <SectionHeader
          title="今週末のイベント"
          emoji="🎉"
          actionLabel="もっと見る"
          onAction={goList}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: spacing.lg }}
        >
          {weekendOpportunities.map((o) => (
            <View key={o.id} style={styles.weekendCard}>
              <OpportunityCard opportunity={o} onPress={() => goDetail(o.id)} />
            </View>
          ))}
        </ScrollView>

        {/* 近くのイベント */}
        <SectionHeader title="近くのイベント" emoji="📍" actionLabel="もっと見る" onAction={goList} />
        {nearbyOpportunities.slice(0, 3).map((o) => (
          <OpportunityCard
            key={o.id}
            opportunity={o}
            variant="compact"
            onPress={() => goDetail(o.id)}
          />
        ))}

        {/* 出店募集中 */}
        <SectionHeader
          title="出店募集中"
          emoji="🏪"
          actionLabel="もっと見る"
          onAction={goRecruit}
        />
        {recruitingOpportunities.slice(0, 3).map((o) => (
          <OpportunityCard
            key={o.id}
            opportunity={o}
            variant="compact"
            onPress={() => goDetail(o.id)}
          />
        ))}

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceAlt },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  logo: { fontSize: 24, fontWeight: '900', color: colors.primary },
  helpChip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  helpChipText: { fontSize: font.small, fontWeight: '800', color: colors.primary },
  testBanner: {
    backgroundColor: colors.yellowSoft,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.sm,
  },
  testBannerText: { fontSize: font.small, color: colors.text, fontWeight: '600' },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.xl,
    marginTop: spacing.sm,
  },
  heroTitle: { color: colors.white, fontSize: font.title, fontWeight: '900', lineHeight: 28 },
  catRow: { paddingVertical: spacing.lg },
  weekendCard: { width: 240, marginRight: spacing.md },
  loading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  loadingText: { fontSize: font.small, color: colors.textMuted },
});
