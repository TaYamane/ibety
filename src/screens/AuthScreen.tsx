import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, font, spacing, radius } from '@/lib/theme';
import { Button, TextField, Pill } from '@/components/ui';
import { useApp } from '@/lib/store';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { UserRole } from '@/types';

const roleOptions: { key: UserRole; label: string }[] = [
  { key: 'visitor', label: '一般客' },
  { key: 'vendor', label: '出店者' },
  { key: 'organizer', label: '主催者' },
];

export default function AuthScreen() {
  const navigation = useNavigation();
  const { signIn } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('vendor');

  const submit = async () => {
    if (!email || !password) {
      Alert.alert('入力エラー', 'メールアドレスとパスワードを入力してください。');
      return;
    }
    // Supabase 接続時は実認証、未接続時はモックでログイン
    if (isSupabaseConfigured && supabase) {
      const fn =
        mode === 'login'
          ? supabase.auth.signInWithPassword({ email, password })
          : supabase.auth.signUp({ email, password });
      const { error } = await fn;
      if (error) {
        Alert.alert('認証エラー', error.message);
        return;
      }
    }
    signIn(email);
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.logoWrap}>
        <Text style={styles.mascot}>⛄️</Text>
        <Text style={styles.logo}>
          イベ<Text style={{ color: colors.orange }}>ティ</Text>
        </Text>
        <Text style={styles.tagline}>見つかる、つながる、イベントライフ！</Text>
      </View>

      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, mode === 'login' && styles.tabActive]}
          onPress={() => setMode('login')}
        >
          <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>ログイン</Text>
        </Pressable>
        <Pressable
          style={[styles.tab, mode === 'signup' && styles.tabActive]}
          onPress={() => setMode('signup')}
        >
          <Text style={[styles.tabText, mode === 'signup' && styles.tabTextActive]}>新規登録</Text>
        </Pressable>
      </View>

      {mode === 'signup' && (
        <TextField label="お名前 / 店舗名" value={name} onChangeText={setName} placeholder="イベティ太郎" />
      )}
      <TextField
        label="メールアドレス"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextField
        label="パスワード"
        value={password}
        onChangeText={setPassword}
        placeholder="6文字以上"
        secureTextEntry
      />

      {mode === 'signup' && (
        <View style={{ marginBottom: spacing.lg }}>
          <Text style={styles.roleLabel}>利用タイプ</Text>
          <View style={{ flexDirection: 'row' }}>
            {roleOptions.map((r) => (
              <Pill key={r.key} label={r.label} active={role === r.key} onPress={() => setRole(r.key)} />
            ))}
          </View>
        </View>
      )}

      <Button label={mode === 'login' ? 'ログイン' : '登録する'} onPress={submit} />

      {!isSupabaseConfigured && (
        <Text style={styles.note}>
          ※ Supabase 未接続のためデモモードで動作します。.env を設定すると実認証になります。
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { padding: spacing.xl, paddingTop: spacing.xxl },
  logoWrap: { alignItems: 'center', marginBottom: spacing.xl },
  mascot: { fontSize: 48 },
  logo: { fontSize: 32, fontWeight: '900', color: colors.primary, marginTop: spacing.sm },
  tagline: { fontSize: font.small, color: colors.green, fontWeight: '700', marginTop: 4 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.xl,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.pill },
  tabActive: { backgroundColor: colors.white },
  tabText: { fontSize: font.body, fontWeight: '700', color: colors.textMuted },
  tabTextActive: { color: colors.primary },
  roleLabel: { fontSize: font.small, fontWeight: '700', color: colors.text, marginBottom: 8 },
  note: { fontSize: font.tiny, color: colors.textLight, marginTop: spacing.lg, textAlign: 'center', lineHeight: 18 },
});
