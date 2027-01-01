import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, space } from '../theme';

export function Screen({ children, scroll = true }: { children: React.ReactNode; scroll?: boolean }) {
  const insets = useSafeAreaInsets();
  const body = (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm, paddingBottom: space.xl }]}>{children}</View>
  );
  if (!scroll) return body;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
      {body}
    </ScrollView>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function H1({ children }: { children: React.ReactNode }) {
  return <Text style={styles.h1}>{children}</Text>;
}

export function H2({ children }: { children: React.ReactNode }) {
  return <Text style={styles.h2}>{children}</Text>;
}

export function P({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return <Text style={[styles.p, muted && { color: colors.muted }]}>{children}</Text>;
}

export function Btn({
  label,
  onPress,
  disabled,
  tone = 'primary',
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'primary' | 'ghost';
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        tone === 'ghost' && styles.btnGhost,
        (pressed || disabled) && { opacity: 0.6 },
      ]}
    >
      <Text style={[styles.btnText, tone === 'ghost' && { color: colors.gold }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({
  label,
  ...rest
}: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: space.md }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        {...rest}
        style={[styles.input, rest.multiline && { minHeight: 90, textAlignVertical: 'top' }]}
      />
    </View>
  );
}

export function Pill({ label, tone = 'gold' }: { label: string; tone?: 'gold' | 'info' | 'danger' }) {
  const bg = tone === 'gold' ? 'rgba(232,184,75,0.15)' : tone === 'info' ? 'rgba(91,141,239,0.18)' : 'rgba(229,72,77,0.18)';
  const fg = tone === 'gold' ? colors.gold : tone === 'info' ? colors.info : colors.danger;
  return (
    <View style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, marginRight: 6, marginBottom: 6 }}>
      <Text style={{ color: fg, fontSize: 12, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 }}>
      <ActivityIndicator color={colors.gold} />
      {label ? <Text style={{ color: colors.muted }}>{label}</Text> : null}
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.border, marginVertical: space.md }} />;
}

export const styles = StyleSheet.create({
  screen: { paddingHorizontal: space.lg, backgroundColor: colors.bg, flexGrow: 1 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    marginBottom: space.md,
  },
  h1: { color: colors.text, fontSize: 26, fontWeight: '700', marginBottom: space.sm },
  h2: { color: colors.gold, fontSize: 17, fontWeight: '700', marginBottom: space.xs, marginTop: space.sm },
  p: { color: colors.text, fontSize: 15, lineHeight: 22, marginBottom: space.sm },
  label: { color: colors.muted, fontSize: 12, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.6 },
  input: {
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    color: colors.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  btn: {
    backgroundColor: colors.gold,
    borderRadius: radius.sm,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: space.sm,
  },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.gold },
  btnText: { color: '#1A1305', fontWeight: '700', fontSize: 15 },
});
