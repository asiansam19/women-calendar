import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { t } from '../i18n';
import { colors, radius, shadow } from '../theme';

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}) {
  const v = variants[variant];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, v.box, pressed && { opacity: 0.8 }, style]}
      accessibilityRole="button"
    >
      {icon && <Ionicons name={icon} size={18} color={v.text.color} style={{ marginRight: 8 }} />}
      <Text style={[styles.buttonText, v.text]}>{title}</Text>
    </Pressable>
  );
}

const variants = {
  primary: { box: { backgroundColor: colors.primary }, text: { color: colors.white } },
  secondary: { box: { backgroundColor: colors.primarySoft }, text: { color: colors.primaryDark } },
  ghost: { box: { backgroundColor: 'transparent' }, text: { color: colors.primaryDark } },
  danger: { box: { backgroundColor: '#FDECEC' }, text: { color: '#C62828' } },
};

export function Chip({
  label,
  selected,
  onPress,
  tint = colors.primary,
  left,
}: {
  label: string;
  left?: React.ReactNode;
  selected: boolean;
  onPress: () => void;
  tint?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, !!left && styles.chipRow, selected && { backgroundColor: tint, borderColor: tint }]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
    >
      {left}
      <Text style={[styles.chipText, selected && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function Stepper({
  value,
  min,
  max,
  onChange,
  suffix,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  suffix: string;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable
        onPress={() => onChange(Math.max(min, value - 1))}
        style={styles.stepBtn}
        accessibilityLabel={t('common.decrease')}
      >
        <Ionicons name="remove" size={22} color={colors.primaryDark} />
      </Pressable>
      <View style={{ alignItems: 'center', minWidth: 90 }}>
        <Text style={styles.stepValue}>{value}</Text>
        <Text style={styles.stepSuffix}>{suffix}</Text>
      </View>
      <Pressable
        onPress={() => onChange(Math.min(max, value + 1))}
        style={styles.stepBtn}
        accessibilityLabel={t('common.increase')}
      >
        <Ionicons name="add" size={22} color={colors.primaryDark} />
      </Pressable>
    </View>
  );
}

/** Текст, где *слово* выделено цветом (так помечено в словаре). */
export function Rich({ text, style, accent }: { text: string; style?: StyleProp<TextStyle>; accent?: StyleProp<TextStyle> }) {
  const parts = text.split(/\*([^*]+)\*/);
  return (
    <Text style={style}>
      {parts.map((p, k) =>
        k % 2 ? (
          <Text key={k} style={accent ?? { color: colors.primary }}>
            {p}
          </Text>
        ) : (
          p
        ),
      )}
    </Text>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: 18,
    ...shadow,
  },
  button: {
    height: 52,
    borderRadius: radius.pill,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 16, fontWeight: '700' },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginRight: 8,
    marginBottom: 8,
  },
  chipRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chipText: { fontSize: 14, color: colors.text, fontWeight: '500' },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: { fontSize: 40, fontWeight: '800', color: colors.text },
  stepSuffix: { fontSize: 14, color: colors.textMuted },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginBottom: 12 },
});
