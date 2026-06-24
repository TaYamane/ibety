import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, font } from '@/lib/theme';
import { OpportunityStatus } from '@/types';
import { statusLabel } from '@/lib/format';

const styleByStatus: Record<OpportunityStatus, { bg: string; fg: string }> = {
  open: { bg: colors.openSoft, fg: colors.open },
  closed: { bg: colors.closedSoft, fg: colors.closed },
  draft: { bg: colors.closedSoft, fg: colors.closed },
  ended: { bg: colors.closedSoft, fg: colors.closed },
  cancelled: { bg: colors.pinkSoft, fg: colors.danger },
};

export default function StatusBadge({ status }: { status: OpportunityStatus }) {
  const s = styleByStatus[status];
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      {status === 'open' && <View style={[styles.dot, { backgroundColor: s.fg }]} />}
      <Text style={[styles.text, { color: s.fg }]}>{statusLabel[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  text: { fontSize: font.tiny, fontWeight: '700' },
});
