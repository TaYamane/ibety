// 汎用UIプリミティブ：Button / TextField / Card / Pill / ComingSoonBanner
import React from 'react';
import {
  Pressable,
  Text,
  View,
  TextInput,
  StyleSheet,
  ViewStyle,
  TextInputProps,
  Alert,
} from 'react-native';
import { colors, radius, font, spacing, shadow } from '@/lib/theme';

// 「準備中」バナー（一部だけ未完成の画面に表示）
export function ComingSoonBanner({ label }: { label?: string }) {
  return (
    <View style={styles.comingSoon}>
      <Text style={styles.comingSoonText}>
        🚧 {label ?? 'この機能は準備中です'}（テスト版のため、入力しても保存されません）
      </Text>
    </View>
  );
}

// 「準備中」アラート（リンク先がまだない導線に使う）
export function comingSoonAlert(feature?: string) {
  Alert.alert(
    '準備中',
    `${feature ?? 'この機能'}は現在準備中です。クローズドテストの次の段階で公開予定です。`,
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'accent';

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const v = buttonVariants[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: v.bg, borderColor: v.border ?? v.bg },
        v.border ? styles.bordered : null,
        disabled && { opacity: 0.45 },
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      <Text style={[styles.buttonText, { color: v.fg }]}>{label}</Text>
    </Pressable>
  );
}

const buttonVariants: Record<ButtonVariant, { bg: string; fg: string; border?: string }> = {
  primary: { bg: colors.primary, fg: colors.white },
  secondary: { bg: colors.green, fg: colors.white },
  accent: { bg: colors.orange, fg: colors.white },
  outline: { bg: colors.white, fg: colors.primary, border: colors.primary },
  ghost: { bg: colors.surfaceAlt, fg: colors.textMuted },
};

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function TextField({
  label,
  style,
  ...rest
}: TextInputProps & { label?: string; style?: ViewStyle }) {
  return (
    <View style={[styles.fieldWrap, style]}>
      {label && <Text style={styles.fieldLabel}>{label}</Text>}
      <TextInput
        placeholderTextColor={colors.textLight}
        style={[styles.input, rest.multiline && styles.inputMultiline]}
        {...rest}
      />
    </View>
  );
}

export function Pill({
  label,
  active,
  onPress,
  color = colors.primary,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  color?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.pill,
        { backgroundColor: active ? color : colors.surfaceAlt },
      ]}
    >
      <Text style={[styles.pillText, { color: active ? colors.white : colors.textMuted }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  bordered: { borderWidth: 1.5 },
  buttonText: { fontSize: font.body, fontWeight: '800' },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  fieldWrap: { marginBottom: spacing.lg },
  fieldLabel: {
    fontSize: font.small,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    height: 50,
    fontSize: font.body,
    color: colors.text,
  },
  inputMultiline: { height: 110, paddingTop: spacing.md, textAlignVertical: 'top' },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    marginRight: 8,
    marginBottom: 8,
  },
  pillText: { fontSize: font.small, fontWeight: '700' },
  comingSoon: {
    backgroundColor: colors.yellowSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  comingSoonText: { fontSize: font.small, color: colors.text, fontWeight: '600', lineHeight: 20 },
});
