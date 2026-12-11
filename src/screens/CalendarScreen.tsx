import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DayCircle } from '../components/DayCircle';
import { DaySheet } from '../components/DaySheet';
import { MonthGrid } from '../components/MonthGrid';
import { Button, Card } from '../components/ui';
import { dayKind } from '../cycle';
import { ISO, formatMonthYear, fromISO } from '../dates';
import { t as tr } from '../i18n';
import { useStore } from '../store';
import { colors } from '../theme';
import { MenuButton } from '../components/ProfileMenu';

export function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const { forecast: f, today, logs, periodDays, setPeriodDay } = useStore();
  const t = fromISO(today);
  const [ym, setYm] = useState({ y: t.getFullYear(), m: t.getMonth() });
  const [sheet, setSheet] = useState<ISO | null>(null);
  const [editing, setEditing] = useState(false);

  const shift = (n: number) =>
    setYm(({ y, m }) => {
      const d = new Date(y, m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const onPressDay = (iso: ISO) => {
    if (editing) setPeriodDay(iso, !periodDays.includes(iso));
    else setSheet(iso);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}>
        <View style={{ marginBottom: 10 }}>
          <MenuButton />
        </View>
        <Text style={styles.title}>{tr('calendar.title')}</Text>

        <Card>
          <View style={styles.monthNav}>
            <Pressable onPress={() => shift(-1)} hitSlop={12} accessibilityLabel={tr('common.prevMonth')}>
              <Ionicons name="chevron-back" size={24} color={colors.primaryDark} />
            </Pressable>
            <Text style={styles.month}>{formatMonthYear(ym.y, ym.m)}</Text>
            <Pressable onPress={() => shift(1)} hitSlop={12} accessibilityLabel={tr('common.nextMonth')}>
              <Ionicons name="chevron-forward" size={24} color={colors.primaryDark} />
            </Pressable>
          </View>

          <MonthGrid
            year={ym.y}
            month={ym.m}
            onPressDay={onPressDay}
            isDisabled={editing ? (iso) => iso > today : undefined}
            renderDay={(iso, day) => (
              <DayCircle
                day={day}
                kind={editing ? (periodDays.includes(iso) ? 'period' : 'none') : dayKind(iso, f)}
                isToday={iso === today}
                hasLog={!editing && !!logs[iso]}
                editing={editing}
              />
            )}
          />

          {editing ? (
            <Text style={styles.editHint}>{tr('calendar.editHint')}</Text>
          ) : (
            <View style={styles.legend}>
              <Legend color={colors.primary} label={tr('legend.period')} />
              <Legend color={colors.primaryFaint} border={colors.primary} dashed label={tr('legend.forecast')} />
              <Legend color={colors.fertileSoft} label={tr('legend.fertile')} />
              <Legend color={colors.fertileSoft} border={colors.fertile} label={tr('legend.ovulation')} />
            </View>
          )}
        </Card>

        <Button
          title={editing ? tr('common.save') : tr('calendar.edit')}
          icon={editing ? 'checkmark' : 'create-outline'}
          variant={editing ? 'primary' : 'secondary'}
          onPress={() => setEditing((e) => !e)}
          style={{ marginTop: 16 }}
        />
        {!editing && (
          <Pressable onPress={() => setYm({ y: t.getFullYear(), m: t.getMonth() })} style={{ marginTop: 12 }}>
            <Text style={styles.todayLink}>{tr('calendar.toToday')}</Text>
          </Pressable>
        )}
      </ScrollView>
      <DaySheet iso={sheet} onClose={() => setSheet(null)} />
    </View>
  );
}

function Legend({ color, border, dashed, label }: { color: string; border?: string; dashed?: boolean; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View
        style={[
          styles.legendDot,
          { backgroundColor: color },
          border ? { borderWidth: 1.5, borderColor: border, borderStyle: dashed ? 'dashed' : 'solid' } : null,
        ]}
      />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 32 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 16, marginLeft: 4 },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  month: { fontSize: 18, fontWeight: '700', color: colors.text },
  legend: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 14, height: 14, borderRadius: 7, marginRight: 6 },
  legendText: { fontSize: 12, color: colors.textMuted },
  editHint: { fontSize: 13, color: colors.textMuted, textAlign: 'center', marginTop: 12 },
  todayLink: { textAlign: 'center', color: colors.primaryDark, fontWeight: '600' },
});
