// アプリ全体のクラッシュ捕捉。
// 想定外の描画エラーが起きても、テスターに赤いエラー画面ではなく
// 優しいメッセージを表示し、再読み込みできるようにする。

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, font, spacing, radius } from '@/lib/theme';

interface Props {
  children: React.ReactNode;
}
interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    // テスト中はコンソールに出すだけ（外部送信はしない）
    console.warn('ErrorBoundary caught:', error);
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.emoji}>🛟</Text>
          <Text style={styles.title}>表示中に問題が発生しました</Text>
          <Text style={styles.body}>
            お手数ですが、下のボタンで再読み込みするか、アプリを開き直してください。
            {'\n'}（テスト版のため、不具合の発生はとても助かります）
          </Text>
          <Pressable style={styles.button} onPress={this.reset}>
            <Text style={styles.buttonText}>再読み込み</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  emoji: { fontSize: 48, marginBottom: spacing.md },
  title: { fontSize: font.title, fontWeight: '900', color: colors.text, marginBottom: spacing.sm },
  body: { fontSize: font.small, color: colors.textMuted, textAlign: 'center', lineHeight: 22 },
  button: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
  },
  buttonText: { color: colors.white, fontWeight: '800', fontSize: font.body },
});
