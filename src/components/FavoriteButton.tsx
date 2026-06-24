import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, shadow } from '@/lib/theme';
import { useApp } from '@/lib/store';

interface Props {
  opportunityId: string;
  size?: number;
  floating?: boolean;
  style?: ViewStyle;
}

// ハートのお気に入りボタン（絵文字ベースで依存ライブラリ不要）
export default function FavoriteButton({ opportunityId, size = 22, floating, style }: Props) {
  const { isFavorite, toggleFavorite } = useApp();
  const active = isFavorite(opportunityId);

  return (
    <Pressable
      hitSlop={8}
      onPress={() => toggleFavorite(opportunityId)}
      style={[
        styles.base,
        floating && styles.floating,
        { width: size + 16, height: size + 16, borderRadius: (size + 16) / 2 },
        style,
      ]}
    >
      <Text style={{ fontSize: size, color: active ? colors.pink : colors.textLight }}>
        {active ? '♥' : '♡'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  floating: {
    backgroundColor: colors.white,
    ...shadow.soft,
  },
});
