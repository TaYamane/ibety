import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, font } from '@/lib/theme';

interface Props {
  value: number;
  max?: number;
  size?: number;
  onChange?: (value: number) => void; // 指定すると入力用（タップ可能）
  showValue?: boolean;
}

// 星評価の表示／入力コンポーネント
export default function RatingStars({ value, max = 5, size = 18, onChange, showValue }: Props) {
  return (
    <View style={styles.row}>
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < Math.round(value);
        const star = (
          <Text style={{ fontSize: size, color: filled ? colors.star : colors.border }}>
            {filled ? '★' : '☆'}
          </Text>
        );
        return onChange ? (
          <Pressable key={i} hitSlop={6} onPress={() => onChange(i + 1)} style={styles.tap}>
            {star}
          </Pressable>
        ) : (
          <View key={i} style={styles.tap}>
            {star}
          </View>
        );
      })}
      {showValue && <Text style={styles.value}>{value.toFixed(1)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  tap: { paddingHorizontal: 1 },
  value: {
    marginLeft: 6,
    fontSize: font.small,
    fontWeight: '700',
    color: colors.text,
  },
});
