import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { colors, font, spacing } from '@/lib/theme';
import { RootStackParamList } from '@/navigation/types';
import { useOpportunity } from '@/lib/hooks/useOpportunities';
import { useApp } from '@/lib/store';
import { formatDateRange } from '@/lib/format';
import { Button, TextField, Card } from '@/components/ui';

type Rt = RouteProp<RootStackParamList, 'VendorApplication'>;

export default function VendorApplicationScreen() {
  const navigation = useNavigation();
  const { opportunityId } = useRoute<Rt>().params;
  const { data: opp } = useOpportunity(opportunityId);
  const { applyTo } = useApp();

  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    setSubmitting(true);
    try {
      await applyTo(opportunityId, message.trim() || undefined);
      Alert.alert('応募完了', 'この出店機会に応募しました。結果をお待ちください。', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('エラー', '応募の送信に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={styles.targetCard}>
        <Text style={styles.targetLabel}>応募先</Text>
        <Text style={styles.targetTitle}>{opp?.title ?? '—'}</Text>
        {opp && <Text style={styles.targetMeta}>📅 {formatDateRange(opp)}</Text>}
      </Card>

      <Text style={styles.lead}>
        出店者として応募します。メッセージは任意です（主催者へのひとことや実績など）。
      </Text>

      <TextField
        label="メッセージ（任意）"
        value={message}
        onChangeText={setMessage}
        placeholder="例：焼き菓子を中心に出店希望です。過去の出店実績あり。"
        multiline
      />

      <Button
        label={submitting ? '送信中…' : 'この内容で応募する'}
        variant="secondary"
        disabled={submitting}
        onPress={submit}
      />

      <Text style={styles.note}>
        ※ 申込中（主催者の確定前）は、いつでも無料で応募を取り消せます。{'\n'}
        出店確定後のキャンセルはキャンセル申請が必要になり、キャンセル料・出店者スコア低下の対象です。
      </Text>
      <View style={{ height: spacing.xl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { padding: spacing.lg },
  targetCard: { marginBottom: spacing.lg },
  targetLabel: { fontSize: font.tiny, color: colors.textLight, fontWeight: '700' },
  targetTitle: { fontSize: font.heading, fontWeight: '900', color: colors.text, marginTop: 2 },
  targetMeta: { fontSize: font.small, color: colors.textMuted, marginTop: 6 },
  lead: { fontSize: font.small, color: colors.textMuted, marginBottom: spacing.lg, lineHeight: 20 },
  note: {
    fontSize: font.tiny,
    color: colors.textLight,
    marginTop: spacing.lg,
    lineHeight: 18,
  },
});
