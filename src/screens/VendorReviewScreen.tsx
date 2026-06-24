import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { colors, font, spacing, radius } from '@/lib/theme';
import { RootStackParamList } from '@/navigation/types';
import { opportunities, getOpportunityById } from '@/lib/mockData';
import { Button, TextField, ComingSoonBanner } from '@/components/ui';
import RatingStars from '@/components/RatingStars';

type Rt = RouteProp<RootStackParamList, 'VendorReview'>;

const ratingFields = [
  { key: 'total', label: '総合評価', emoji: '⭐' },
  { key: 'sales', label: '売上満足度', emoji: '💰' },
  { key: 'traffic', label: '集客評価', emoji: '👥' },
  { key: 'operation', label: '運営評価', emoji: '🛠️' },
  { key: 'setup', label: '搬入評価', emoji: '🚚' },
] as const;

type RatingKey = (typeof ratingFields)[number]['key'];

export default function VendorReviewScreen() {
  const navigation = useNavigation();
  const params = useRoute<Rt>().params;
  const [oppId, setOppId] = useState(params?.opportunityId ?? opportunities[0].id);
  const [showPicker, setShowPicker] = useState(false);
  const [ratings, setRatings] = useState<Record<RatingKey, number>>({
    total: 0,
    sales: 0,
    traffic: 0,
    operation: 0,
    setup: 0,
  });
  const [repeat, setRepeat] = useState<boolean | null>(null);
  const [text, setText] = useState('');

  const selected = getOpportunityById(oppId);

  const submit = () => {
    if (ratings.total === 0) {
      Alert.alert('入力エラー', '総合評価を入力してください。');
      return;
    }
    Alert.alert('登録完了', '出店レビューを投稿しました。ありがとうございます！', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ComingSoonBanner label="出店レビューの投稿は準備中です" />
      <Text style={styles.lead}>出店した経験を共有して、他の出店者を応援しよう🙌</Text>

      <Text style={styles.fieldLabel}>対象イベント / 出店機会</Text>
      <Pressable style={styles.select} onPress={() => setShowPicker((v) => !v)}>
        <Text style={styles.selectText} numberOfLines={1}>
          {selected?.title}
        </Text>
        <Text style={styles.selectArrow}>{showPicker ? '▲' : '▼'}</Text>
      </Pressable>
      {showPicker && (
        <View style={styles.picker}>
          {opportunities.map((o) => (
            <Pressable
              key={o.id}
              style={styles.pickerItem}
              onPress={() => {
                setOppId(o.id);
                setShowPicker(false);
              }}
            >
              <Text style={styles.pickerText}>{o.title}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <View style={{ height: spacing.lg }} />

      {ratingFields.map((f) => (
        <View key={f.key} style={styles.ratingRow}>
          <Text style={styles.ratingLabel}>
            {f.emoji} {f.label}
          </Text>
          <RatingStars
            value={ratings[f.key]}
            size={26}
            onChange={(v) => setRatings((prev) => ({ ...prev, [f.key]: v }))}
          />
        </View>
      ))}

      {/* リピート */}
      <Text style={[styles.fieldLabel, { marginTop: spacing.lg }]}>🔁 またリピートしたい？</Text>
      <View style={styles.repeatRow}>
        <Pressable
          style={[styles.repeatBtn, repeat === true && styles.repeatYes]}
          onPress={() => setRepeat(true)}
        >
          <Text style={[styles.repeatText, repeat === true && { color: colors.white }]}>
            👍 はい
          </Text>
        </Pressable>
        <Pressable
          style={[styles.repeatBtn, repeat === false && styles.repeatNo]}
          onPress={() => setRepeat(false)}
        >
          <Text style={[styles.repeatText, repeat === false && { color: colors.white }]}>
            👎 いいえ
          </Text>
        </Pressable>
      </View>

      <View style={{ height: spacing.lg }} />
      <TextField
        label="コメント"
        value={text}
        onChangeText={setText}
        placeholder="出店してみた感想を書いてください..."
        multiline
      />

      <Button label="レビューを登録する" variant="accent" onPress={submit} />
      <View style={{ height: spacing.xl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { padding: spacing.lg },
  lead: { fontSize: font.small, color: colors.textMuted, marginBottom: spacing.lg },
  fieldLabel: { fontSize: font.small, fontWeight: '700', color: colors.text, marginBottom: 6 },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    height: 50,
  },
  selectText: { flex: 1, fontSize: font.body, color: colors.text, fontWeight: '600' },
  selectArrow: { fontSize: 12, color: colors.textMuted },
  picker: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 6,
  },
  pickerItem: { paddingVertical: 12, paddingHorizontal: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border },
  pickerText: { fontSize: font.small, color: colors.text },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  ratingLabel: { fontSize: font.body, color: colors.text, fontWeight: '700' },
  repeatRow: { flexDirection: 'row', gap: spacing.md },
  repeatBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
  },
  repeatYes: { backgroundColor: colors.green },
  repeatNo: { backgroundColor: colors.textLight },
  repeatText: { fontSize: font.body, fontWeight: '800', color: colors.textMuted },
});
