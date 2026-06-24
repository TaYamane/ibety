import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { colors, font, spacing, radius, shadow } from '@/lib/theme';
import { RootStackParamList } from '@/navigation/types';
import { vendorsById, currentVendor } from '@/lib/mockData';
import { Card } from '@/components/ui';

type Rt = RouteProp<RootStackParamList, 'VendorProfile'>;

export default function VendorProfileScreen() {
  const route = useRoute<Rt>();
  const vendor = vendorsById[route.params?.vendorId ?? 'vendor-1'] ?? currentVendor;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={{ fontSize: 34 }}>🏪</Text>
        </View>
        <Text style={styles.name}>{vendor.shop_name}</Text>
        <Text style={styles.type}>{vendor.business_type}</Text>
      </View>

      {vendor.description && (
        <Card style={{ marginBottom: spacing.lg }}>
          <Text style={styles.desc}>{vendor.description}</Text>
        </Card>
      )}

      <Card>
        <Field icon="🏢" label="業種" value={vendor.business_type} />
        <Field
          icon="📍"
          label="活動エリア"
          value={vendor.available_area ?? `${vendor.prefecture ?? ''}${vendor.city ?? ''}`}
        />
        <LinkField
          icon="📸"
          label="Instagram"
          value={vendor.instagram_url}
          fallback="未登録"
        />
        <LinkField icon="🌐" label="Webサイト" value={vendor.website_url} fallback="未登録" last />
      </Card>
    </ScrollView>
  );
}

function Field({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={[styles.row, styles.rowBorder]}>
      <Text style={styles.icon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

function LinkField({
  icon,
  label,
  value,
  fallback,
  last,
}: {
  icon: string;
  label: string;
  value?: string | null;
  fallback: string;
  last?: boolean;
}) {
  const Wrapper: any = value ? Pressable : View;
  return (
    <Wrapper
      onPress={value ? () => Linking.openURL(value) : undefined}
      style={[styles.row, !last && styles.rowBorder]}
    >
      <Text style={styles.icon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, !!value && { color: colors.primary }]}>{value ?? fallback}</Text>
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
    backgroundColor: colors.pinkSoft,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  name: { fontSize: font.title, fontWeight: '900', color: colors.text, marginTop: spacing.md },
  type: { fontSize: font.small, color: colors.textMuted, marginTop: 2 },
  desc: { fontSize: font.body, color: colors.textMuted, lineHeight: 23 },
  row: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: spacing.md },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  icon: { fontSize: 16, marginRight: spacing.md, marginTop: 1 },
  label: { fontSize: font.tiny, color: colors.textLight, fontWeight: '700', marginBottom: 2 },
  value: { fontSize: font.body, color: colors.text, fontWeight: '600' },
});
