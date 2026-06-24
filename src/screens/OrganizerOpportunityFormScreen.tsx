import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { colors, font, spacing } from '@/lib/theme';
import { RootStackParamList } from '@/navigation/types';
import { useOpportunity } from '@/lib/hooks/useOpportunities';
import { createOpportunity, updateOpportunity } from '@/lib/api';
import { CURRENT_ORGANIZER_ID } from '@/lib/currentOrganizer';
import { opportunityTypeLabel } from '@/lib/format';
import { OpportunityInput, OpportunityType } from '@/types';
import { Button, TextField, Pill } from '@/components/ui';

type Rt = RouteProp<RootStackParamList, 'OrganizerOpportunityForm'>;

const typeOptions = Object.keys(opportunityTypeLabel) as OpportunityType[];
const categoryOptions = [
  'グルメ',
  'ハンドメイド',
  '音楽',
  'お祭り',
  'スポーツ',
  'フリマ',
  'アート',
  'キッズ・親子',
  '常設',
];

export default function OrganizerOpportunityFormScreen() {
  const navigation = useNavigation();
  const { opportunityId } = useRoute<Rt>().params ?? {};
  const isEdit = !!opportunityId;
  const { data: existing, loading } = useOpportunity(opportunityId ?? '');

  const [title, setTitle] = useState('');
  const [type, setType] = useState<OpportunityType>('event');
  const [description, setDescription] = useState('');
  const [prefecture, setPrefecture] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [appEndDate, setAppEndDate] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  // 編集時：既存データをフォームに反映（最初の1回のみ）
  useEffect(() => {
    if (isEdit && existing && !prefilled) {
      setTitle(existing.title);
      setType(existing.opportunity_type);
      setDescription(existing.description ?? '');
      setPrefecture(existing.prefecture ?? '');
      setCity(existing.city ?? '');
      setAddress(existing.address ?? '');
      setStartDate(existing.start_date ?? '');
      setEndDate(existing.end_date ?? '');
      setAppEndDate(existing.application_end_date ?? '');
      setSourceUrl(existing.source_url ?? '');
      setCategories(existing.categories ?? []);
      setPrefilled(true);
    }
  }, [isEdit, existing, prefilled]);

  const toggleCategory = (c: string) =>
    setCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const submit = async () => {
    if (!title.trim()) {
      Alert.alert('入力エラー', 'タイトルを入力してください。');
      return;
    }
    const input: OpportunityInput = {
      title: title.trim(),
      opportunity_type: type,
      description: description.trim() || null,
      prefecture: prefecture.trim() || null,
      city: city.trim() || null,
      address: address.trim() || null,
      start_date: startDate.trim() || null,
      end_date: endDate.trim() || null,
      application_end_date: appEndDate.trim() || null,
      source_url: sourceUrl.trim() || null,
      categories,
    };

    setSubmitting(true);
    try {
      if (isEdit && opportunityId) {
        await updateOpportunity(opportunityId, input);
      } else {
        await createOpportunity(input, CURRENT_ORGANIZER_ID);
      }
      Alert.alert('保存しました', isEdit ? '募集を更新しました。' : '募集を作成しました。', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('エラー', '保存に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setSubmitting(false);
    }
  };

  if (isEdit && loading && !prefilled) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <TextField label="タイトル *" value={title} onChangeText={setTitle} placeholder="例：代々木ナイトマーケット2026" />

      <Text style={styles.label}>種別</Text>
      <View style={styles.pillRow}>
        {typeOptions.map((t) => (
          <Pill key={t} label={opportunityTypeLabel[t]} active={type === t} onPress={() => setType(t)} />
        ))}
      </View>

      <View style={{ height: spacing.md }} />
      <TextField
        label="説明"
        value={description}
        onChangeText={setDescription}
        placeholder="イベントの概要、募集する出店者の条件など"
        multiline
      />

      <TextField label="都道府県" value={prefecture} onChangeText={setPrefecture} placeholder="例：東京都" />
      <TextField label="市区町村" value={city} onChangeText={setCity} placeholder="例：渋谷区" />
      <TextField label="住所・会場" value={address} onChangeText={setAddress} placeholder="例：代々木公園 イベント広場" />

      <TextField label="開催開始日（YYYY-MM-DD）" value={startDate} onChangeText={setStartDate} placeholder="2026-08-15" autoCapitalize="none" />
      <TextField label="開催終了日（YYYY-MM-DD）" value={endDate} onChangeText={setEndDate} placeholder="2026-08-16" autoCapitalize="none" />
      <TextField label="応募締切（YYYY-MM-DD）" value={appEndDate} onChangeText={setAppEndDate} placeholder="2026-07-31" autoCapitalize="none" />

      <Text style={styles.label}>カテゴリ</Text>
      <View style={styles.pillRow}>
        {categoryOptions.map((c) => (
          <Pill key={c} label={c} active={categories.includes(c)} onPress={() => toggleCategory(c)} color={colors.pink} />
        ))}
      </View>

      <View style={{ height: spacing.md }} />
      <TextField label="公式URL（任意）" value={sourceUrl} onChangeText={setSourceUrl} placeholder="https://..." autoCapitalize="none" keyboardType="url" />

      <Button
        label={submitting ? '保存中…' : isEdit ? '更新する' : '募集を作成する'}
        disabled={submitting}
        onPress={submit}
      />
      <View style={{ height: spacing.xl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { padding: spacing.lg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  label: { fontSize: font.small, fontWeight: '700', color: colors.text, marginBottom: 8 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap' },
});
