import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ISO, toISO, weekdayShort } from '../dates';
import { colors } from '../theme';

/** Сетка месяца, неделя с понедельника. Как рисовать день — решает вызывающий. */
export function MonthGrid({
  year,
  month,
  renderDay,
  onPressDay,
  isDisabled,
}: {
  year: number;
  month: number; // 0–11
  renderDay: (iso: ISO, day: number) => React.ReactNode;
  onPressDay: (iso: ISO) => void;
  isDisabled?: (iso: ISO) => boolean;
}) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const rows = Math.ceil((offset + daysInMonth) / 7);

  const cells: (number | null)[] = [];
  for (let i = 0; i < rows * 7; i++) {
    const day = i - offset + 1;
    cells.push(day >= 1 && day <= daysInMonth ? day : null);
  }

  return (
    <View>
      <View style={styles.row}>
        {[0, 1, 2, 3, 4, 5, 6].map(weekdayShort).map((w) => (
          <Text key={w} style={styles.weekday}>
            {w}
          </Text>
        ))}
      </View>
      {Array.from({ length: rows }, (_, r) => (
        <View key={r} style={styles.row}>
          {cells.slice(r * 7, r * 7 + 7).map((day, i) => {
            if (day === null) return <View key={i} style={styles.cell} />;
            const iso = toISO(new Date(year, month, day));
            const disabled = isDisabled?.(iso);
            return (
              <Pressable
                key={i}
                style={[styles.cell, disabled && { opacity: 0.3 }]}
                onPress={() => !disabled && onPressDay(iso)}
                disabled={disabled}
                accessibilityLabel={iso}
              >
                {renderDay(iso, day)}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 8,
  },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 3 },
});
