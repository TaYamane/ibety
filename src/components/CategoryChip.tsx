import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { colors, radius, font, shadow } from '@/lib/theme';
import { CategoryItem } from '@/types';

interface Props {
  item: CategoryItem;
  active?: boolean;
  onPress?: () => void;
  variant?: 'circle' | 'pill';
}

// ホームのカテゴリボタン（丸アイコン）と一覧のフィルタ（ピル）両対応
export default function CategoryChip({ item, active, onPress, variant = 'circle' }: Props) {
  if (variant === 'pill') {
    return (
      <Pressable
        onPress={onPress}
        style={[
          styles.pill,
          { backgroundColor: active ? item.color : colors.surfaceAlt },
        ]}
      >
        <Text style={styles.pillEmoji}>{item.emoji}</Text>
        <Text style={[styles.pillLabel, { color: active ? colors.white : colors.textMuted }]}>
          {item.label}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable onPress={onPress} style={styles.circleWrap}>
      <View
        style={[
          styles.circle,
          { backgroundColor: active ? item.color : softColor(item.color) },
        ]}
      >
        <Text style={styles.emoji}>{item.emoji}</Text>
      </View>
      <Text style={styles.label} numberOfLines={1}>
        {item.label}
      </Text>
    </Pressable>
  );
}

// アクセントカラーを薄くする簡易関数
function softColor(hex: string): string {
  return hex + '22';
}

const styles = StyleSheet.create({
  circleWrap: { alignItems: 'center', width: 68 },
  circle: {
    width: 54,
    height: 54,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    ...shadow.soft,
  },
  emoji: { fontSize: 24 },
  label: { fontSize: font.tiny, color: colors.textMuted, fontWeight: '600' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    marginRight: 8,
  },
  pillEmoji: { fontSize: 14, marginRight: 5 },
  pillLabel: { fontSize: font.small, fontWeight: '700' },
});
