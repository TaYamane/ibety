import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { colors, font, spacing } from '@/lib/theme';
import { RootStackParamList } from '@/navigation/types';
import { getOpportunityById } from '@/lib/mockData';
import { Button, TextField, Pill, ComingSoonBanner } from '@/components/ui';
import { EditRequestRole, EditRequestType } from '@/types';

type Rt = RouteProp<RootStackParamList, 'EditRequest'>;

const roles: { key: EditRequestRole; label: string }[] = [
  { key: 'organizer', label: '主催者' },
  { key: 'vendor', label: '出店者' },
  { key: 'visitor', label: '来場者' },
  { key: 'other', label: 'その他' },
];

const requestTypes: { key: EditRequestType; label: string }[] = [
  { key: 'correction', label: '情報の修正' },
  { key: 'deletion', label: '掲載の削除' },
  { key: 'ownership_claim', label: '管理者申請' },
];

export default function EditRequestScreen() {
  const navigation = useNavigation();
  const { opportunityId } = useRoute<Rt>().params;
  const opp = getOpportunityById(opportunityId);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<EditRequestRole>('visitor');
  const [type, setType] = useState<EditRequestType>('correction');
  const [message, setMessage] = useState('');

  const submit = () => {
    if (!name || !email || !message) {
      Alert.alert('入力エラー', 'お名前・メール・内容を入力してください。');
      return;
    }
    Alert.alert('送信完了', '修正依頼を受け付けました。確認後に対応いたします。', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ComingSoonBanner label="修正依頼の送信は準備中です" />
      <View style={styles.targetBox}>
        <Text style={styles.targetLabel}>対象イベント</Text>
        <Text style={styles.targetTitle}>{opp?.title ?? '—'}</Text>
      </View>

      <TextField label="お名前" value={name} onChangeText={setName} placeholder="山田太郎" />
      <TextField
        label="メールアドレス"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.fieldLabel}>あなたの立場</Text>
      <View style={styles.pillRow}>
        {roles.map((r) => (
          <Pill key={r.key} label={r.label} active={role === r.key} onPress={() => setRole(r.key)} />
        ))}
      </View>

      <Text style={[styles.fieldLabel, { marginTop: spacing.md }]}>依頼の種類</Text>
      <View style={styles.pillRow}>
        {requestTypes.map((t) => (
          <Pill
            key={t.key}
            label={t.label}
            active={type === t.key}
            onPress={() => setType(t.key)}
            color={colors.orange}
          />
        ))}
      </View>

      <View style={{ height: spacing.md }} />
      <TextField
        label="内容"
        value={message}
        onChangeText={setMessage}
        placeholder="修正してほしい箇所や理由を具体的にご記入ください..."
        multiline
      />

      <Button label="送信する" variant="accent" onPress={submit} />
      <Text style={styles.note}>
        ※ いただいた内容は運営で確認し、必要に応じて掲載情報に反映します。
      </Text>
      <View style={{ height: spacing.xl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { padding: spacing.lg },
  targetBox: {
    backgroundColor: colors.yellowSoft,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  targetLabel: { fontSize: font.tiny, color: colors.textMuted, fontWeight: '700' },
  targetTitle: { fontSize: font.body, fontWeight: '800', color: colors.text, marginTop: 2 },
  fieldLabel: { fontSize: font.small, fontWeight: '700', color: colors.text, marginBottom: 8 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap' },
  note: { fontSize: font.tiny, color: colors.textLight, marginTop: spacing.md, lineHeight: 18 },
});
