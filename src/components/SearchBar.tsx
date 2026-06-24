import React from 'react';
import { View, TextInput, Text, StyleSheet, Pressable } from 'react-native';
import { colors, radius, font, shadow, spacing } from '@/lib/theme';

interface Props {
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  onPress?: () => void; // 指定するとボタンとして動作（一覧へ遷移）
  editable?: boolean;
}

export default function SearchBar({
  value,
  onChangeText,
  placeholder = 'イベント名・場所で検索',
  onPress,
  editable = true,
}: Props) {
  const content = (
    <View style={styles.bar}>
      <Text style={styles.icon}>🔍</Text>
      {onPress ? (
        <Text style={styles.placeholder}>{placeholder}</Text>
      ) : (
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textLight}
          style={styles.input}
          editable={editable}
        />
      )}
    </View>
  );

  if (onPress) {
    return <Pressable onPress={onPress}>{content}</Pressable>;
  }
  return content;
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 50,
    ...shadow.soft,
  },
  icon: { fontSize: 17, marginRight: spacing.sm },
  input: { flex: 1, fontSize: font.body, color: colors.text, padding: 0 },
  placeholder: { flex: 1, fontSize: font.body, color: colors.textLight },
});
