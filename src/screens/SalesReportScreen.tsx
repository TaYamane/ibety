import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Switch,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { colors, font, spacing, radius } from '@/lib/theme';
import { RootStackParamList } from '@/navigation/types';
import { opportunities, getOpportunityById } from '@/lib/mockData';
import { createSalesReport } from '@/lib/api';
import { CURRENT_VENDOR_ID } from '@/lib/currentVendor';
import { SalesReportInput } from '@/types';
import { Button, TextField } from '@/components/ui';
import RatingStars from '@/components/RatingStars';

type Rt = RouteProp<RootStackParamList, 'SalesReport'>;

const weathers = ['☀️ 晴れ', '⛅️ 曇り', '🌧️ 雨', '❄️ 雪'];

export default function SalesReportScreen() {
  const navigation = useNavigation();
  const params = useRoute<Rt>().params;
  const [oppId, setOppId] = useState(params?.opportunityId ?? opportunities[0].id);
  const [showPicker, setShowPicker] = useState(false);
  const [sales, setSales] = useState('');
  const [customers, setCustomers] = useState('');
  const [boothFee, setBoothFee] = useState('');
  const [weather, setWeather] = useState(weathers[0]);
  const [satisfaction, setSatisfaction] = useState(0);
  const [comment, setComment] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const selected = getOpportunityById(oppId);
  const profit =
    sales && boothFee ? Number(sales) - Number(boothFee) : sales ? Number(sales) : null;

  const submit = async () => {
    if (!sales) {
      Alert.alert('入力エラー', '売上金額を入力してください。');
      return;
    }
    const input: SalesReportInput = {
      opportunity_id: oppId,
      sales_amount: Number(sales),
      booth_fee: boothFee ? Number(boothFee) : null,
      customer_count: customers ? Number(customers) : null,
      weather,
      satisfaction: satisfaction || null,
      comment: comment.trim() || null,
      is_private: isPrivate,
    };
    setSubmitting(true);
    try {
      const result = await createSalesReport(input, CURRENT_VENDOR_ID);
      if (!result) throw new Error('failed');
      Alert.alert(
        '登録完了',
        `「${selected?.title}」の売上を記録しました。${isPrivate ? '（非公開）' : '（公開）'}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (e) {
      Alert.alert('エラー', '登録に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.lead}>出店した売上を記録して、成長を見える化しましょう📈</Text>

      {/* 対象 opportunity 選択 */}
      <Text style={styles.fieldLabel}>対象イベント / 出店機会</Text>
      <Pressable style={styles.select} onPress={() => setShowPicker((v) => !v)}>
        <Text style={styles.selectText} numberOfLines={1}>
          {selected?.title ?? '選択してください'}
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
              <Text style={[styles.pickerText, o.id === oppId && { color: colors.primary, fontWeight: '800' }]}>
                {o.title}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      <View style={{ height: spacing.lg }} />

      <TextField
        label="売上金額（円）"
        value={sales}
        onChangeText={setSales}
        placeholder="例：128500"
        keyboardType="number-pad"
      />
      <TextField
        label="客数（人）"
        value={customers}
        onChangeText={setCustomers}
        placeholder="例：240"
        keyboardType="number-pad"
      />
      <TextField
        label="出店料（円）"
        value={boothFee}
        onChangeText={setBoothFee}
        placeholder="例：15000"
        keyboardType="number-pad"
      />

      {profit != null && (
        <View style={styles.profitBox}>
          <Text style={styles.profitLabel}>推定利益（売上 − 出店料）</Text>
          <Text style={styles.profitValue}>¥{profit.toLocaleString('ja-JP')}</Text>
        </View>
      )}

      <Text style={styles.fieldLabel}>天気</Text>
      <View style={styles.weatherRow}>
        {weathers.map((w) => (
          <Pressable
            key={w}
            style={[styles.weather, weather === w && styles.weatherActive]}
            onPress={() => setWeather(w)}
          >
            <Text style={[styles.weatherText, weather === w && { color: colors.white }]}>{w}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={[styles.fieldLabel, { marginTop: spacing.lg }]}>満足度</Text>
      <View style={styles.satisfactionRow}>
        <RatingStars value={satisfaction} size={32} onChange={setSatisfaction} />
        {satisfaction > 0 && <Text style={styles.satisfactionValue}>{satisfaction} / 5</Text>}
      </View>

      <View style={{ height: spacing.lg }} />
      <TextField
        label="メモ"
        value={comment}
        onChangeText={setComment}
        placeholder="当日の様子や気づきを記録..."
        multiline
      />

      <View style={styles.privacyRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.privacyTitle}>非公開にする</Text>
          <Text style={styles.privacySub}>ONにすると自分だけが見られます</Text>
        </View>
        <Switch
          value={isPrivate}
          onValueChange={setIsPrivate}
          trackColor={{ true: colors.primary, false: colors.border }}
        />
      </View>

      <Button
        label={submitting ? '登録中…' : '売上を登録する'}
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
  profitBox: {
    backgroundColor: colors.greenSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  profitLabel: { fontSize: font.tiny, color: colors.textMuted, fontWeight: '600' },
  profitValue: { fontSize: font.title, fontWeight: '900', color: colors.green, marginTop: 2 },
  weatherRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.sm },
  weather: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  weatherActive: { backgroundColor: colors.primary },
  weatherText: { fontSize: font.small, fontWeight: '700', color: colors.textMuted },
  satisfactionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  satisfactionValue: { fontSize: font.body, fontWeight: '800', color: colors.text },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  privacyTitle: { fontSize: font.body, fontWeight: '700', color: colors.text },
  privacySub: { fontSize: font.tiny, color: colors.textMuted, marginTop: 2 },
});
