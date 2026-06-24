import React from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { colors, radius, font, spacing, shadow } from '@/lib/theme';
import { OpportunityWithRelations } from '@/types';
import { formatDateRange, opportunityTypeLabel } from '@/lib/format';
import { opportunityImages } from '@/lib/mockData';
import StatusBadge from '@/components/StatusBadge';
import FavoriteButton from '@/components/FavoriteButton';

interface Props {
  opportunity: OpportunityWithRelations;
  onPress?: () => void;
  variant?: 'list' | 'compact';
}

// 一覧/ホーム共通の opportunity カード
export default function OpportunityCard({ opportunity, onPress, variant = 'list' }: Props) {
  const img = opportunityImages[opportunity.id];
  const compact = variant === 'compact';

  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, compact ? styles.compactCard : styles.listCard]}
    >
      <View style={compact ? styles.compactImageWrap : styles.listImageWrap}>
        <Image source={{ uri: img }} style={styles.image} />
        <View style={styles.badgeOnImage}>
          {opportunity.is_verified && (
            <View style={styles.verified}>
              <Text style={styles.verifiedText}>✓ 認証</Text>
            </View>
          )}
        </View>
        <FavoriteButton
          opportunityId={opportunity.id}
          floating
          size={16}
          style={styles.favOnImage}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <StatusBadge status={opportunity.status} />
          <Text style={styles.typeTag}>{opportunityTypeLabel[opportunity.opportunity_type]}</Text>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {opportunity.title}
        </Text>

        <Text style={styles.meta} numberOfLines={1}>
          📅 {formatDateRange(opportunity)}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          📍 {opportunity.prefecture}
          {opportunity.city ? `・${opportunity.city}` : ''}
        </Text>

        {!compact && opportunity.categories.length > 0 && (
          <View style={styles.catRow}>
            {opportunity.categories.map((c) => (
              <View key={c} style={styles.catTag}>
                <Text style={styles.catText}>{c}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow.card,
  },
  listCard: { marginBottom: spacing.lg },
  compactCard: { flexDirection: 'row', marginBottom: spacing.md },
  listImageWrap: { width: '100%', height: 150 },
  compactImageWrap: { width: 104, height: 104 },
  image: { width: '100%', height: '100%', backgroundColor: colors.surfaceAlt },
  badgeOnImage: { position: 'absolute', top: 8, left: 8, flexDirection: 'row' },
  verified: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  verifiedText: { color: colors.white, fontSize: font.tiny, fontWeight: '800' },
  favOnImage: { position: 'absolute', top: 6, right: 6 },
  body: { flex: 1, padding: spacing.md },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  typeTag: { fontSize: font.tiny, color: colors.primary, fontWeight: '700' },
  title: { fontSize: font.body, fontWeight: '800', color: colors.text, marginBottom: 6 },
  meta: { fontSize: font.small, color: colors.textMuted, marginBottom: 2 },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  catTag: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginRight: 6,
    marginBottom: 4,
  },
  catText: { fontSize: font.tiny, color: colors.textMuted, fontWeight: '600' },
});
