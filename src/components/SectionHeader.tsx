import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, font, spacing } from '@/lib/theme';

interface Props {
  title: string;
  emoji?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function SectionHeader({ title, emoji, actionLabel, onAction }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>
        {emoji ? `${emoji} ` : ''}
        {title}
      </Text>
      {actionLabel && (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.action}>{actionLabel} ›</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  title: { fontSize: font.heading, fontWeight: '800', color: colors.text },
  action: { fontSize: font.small, fontWeight: '700', color: colors.primary },
});
