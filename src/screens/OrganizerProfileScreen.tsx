import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, font, spacing, radius, shadow } from '@/lib/theme';
import { RootStackParamList } from '@/navigation/types';
import { organizers, opportunities } from '@/lib/mockData';
import { Card } from '@/components/ui';
import OpportunityCard from '@/components/OpportunityCard';
import { OrganizerType } from '@/types';

type Rt = RouteProp<RootStackParamList, 'OrganizerProfile'>;
type Nav = NativeStackNavigationProp<RootStackParamList>;

const typeLabel: Record<OrganizerType, string> = {
  event_organizer: 'イベント主催者',
  mall: '商業施設',
  school: '学校',
  city: '自治体',
  company: '企業',
  other: 'その他',
};

export default function OrganizerProfileScreen() {
  const { organizerId } = useRoute<Rt>().params;
  const navigation = useNavigation<Nav>();
  const org = organizers.find((o) => o.id === organizerId) ?? organizers[0];
  const orgOpps = opportunities.filter((o) => o.organizer_id === org.id);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={{ fontSize: 34 }}>🏛️</Text>
        </View>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{org.name}</Text>
          {org.verified && (
            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedText}>✓ 認証済み</Text>
            </View>
          )}
        </View>
        <Text style={styles.type}>{typeLabel[org.type]}</Text>
      </View>

      <Card>
        <Field icon="🏷️" label="種別" value={typeLabel[org.type]} />
        <Field
          icon="📍"
          label="所在地"
          value={`${org.prefecture ?? ''}${org.city ?? ''} ${org.address ?? ''}`}
        />
        <LinkField icon="🌐" label="Webサイト" value={org.website_url} />
        <Field icon="✉️" label="連絡先" value={org.contact_email ?? '—'} last />
      </Card>

      {orgOpps.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>主催イベント（{orgOpps.length}件）</Text>
          {orgOpps.map((o) => (
            <OpportunityCard
              key={o.id}
              opportunity={o}
              variant="compact"
              onPress={() => navigation.navigate('OpportunityDetail', { id: o.id })}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function Field({
  icon,
  label,
  value,
  last,
}: {
  icon: string;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.icon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

function LinkField({ icon, label, value }: { icon: string; label: string; value?: string | null }) {
  const Wrapper: any = value ? Pressable : View;
  return (
    <Wrapper onPress={value ? () => Linking.openURL(value) : undefined} style={[styles.row, styles.rowBorder]}>
      <Text style={styles.icon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, !!value && { color: colors.primary }]}>{value ?? '未登録'}</Text>
      </View>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceAlt },
  content: { padding: spacing.lg },
  header: { alignItems: 'center', marginVertical: spacing.lg },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, gap: 8 },
  name: { fontSize: font.title, fontWeight: '900', color: colors.text },
  verifiedBadge: {
    backgroundColor: colors.green,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  verifiedText: { color: colors.white, fontSize: font.tiny, fontWeight: '800' },
  type: { fontSize: font.small, color: colors.textMuted, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: spacing.md },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  icon: { fontSize: 16, marginRight: spacing.md, marginTop: 1 },
  label: { fontSize: font.tiny, color: colors.textLight, fontWeight: '700', marginBottom: 2 },
  value: { fontSize: font.body, color: colors.text, fontWeight: '600' },
  section: { marginTop: spacing.xl },
  sectionTitle: { fontSize: font.heading, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
});
