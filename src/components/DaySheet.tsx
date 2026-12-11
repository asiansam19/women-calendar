import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ISO, addDays, formatLong } from '../dates';
import { DayLog, Flow, useStore } from '../store';
import { t } from '../i18n';
import { colors, radius } from '../theme';
import { Button, Chip, SectionTitle } from './ui';

const FLOWS: Flow[] = ['spotting', 'light', 'medium', 'heavy'];

/** id симптомов и настроений — их храним в данных, а текст берём из словаря (symptom.*, mood.*). */
export const SYMPTOMS = [
  'cramps', 'headache', 'breast', 'back', 'bloating',
  'acne', 'fatigue', 'nausea', 'insomnia', 'cravings',
] as const;

export const MOODS = [
  'calm', 'joy', 'energy', 'irritable',
  'anxiety', 'sad', 'swings', 'apathy',
] as const;

const toggle = (list: string[] = [], item: string) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

/** Нижняя шторка дня: месячные, выделения, симптомы, настроение, заметка. */
export function DaySheet({ iso, onClose }: { iso: ISO | null; onClose: () => void }) {
  const { logs, periodDays, setLog, setPeriodDay, startPeriod, today } = useStore();
  const insets = useSafeAreaInsets();
  const [log, setLocal] = useState<DayLog>({});

  useEffect(() => {
    if (iso) setLocal(logs[iso] ?? {});
  }, [iso]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!iso) return null;
  const isPeriod = periodDays.includes(iso);
  const isFuture = iso > today;

  const save = (next: DayLog) => {
    setLocal(next);
    setLog(iso, next);
  };

  const togglePeriod = (on: boolean) => {
    if (!on) {
      setPeriodDay(iso, false);
      if (log.flow) save({ ...log, flow: undefined });
    } else if (periodDays.includes(addDays(iso, -1))) {
      setPeriodDay(iso, true); // продолжение уже идущих месячных
    } else {
      startPeriod(iso); // первый день — отмечаем среднюю длину месячных
    }
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.title}>{formatLong(iso)}</Text>
          <Pressable onPress={onClose} hitSlop={12} accessibilityLabel={t('common.close')}>
            <Ionicons name="close" size={26} color={colors.textMuted} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
          <View style={styles.periodRow}>
            <View style={styles.periodIcon}>
              <Ionicons name="water" size={20} color={colors.white} />
            </View>
            <Text style={styles.periodLabel}>{t('day.period')}</Text>
            <Switch
              value={isPeriod}
              onValueChange={togglePeriod}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor={colors.white}
            />
          </View>

          {isFuture ? (
            <Text style={styles.hint}>{t('day.future')}</Text>
          ) : (
            <>
              {isPeriod && (
                <View style={styles.section}>
                  <SectionTitle>{t('day.flow')}</SectionTitle>
                  <View style={styles.wrap}>
                    {FLOWS.map((f) => (
                      <Chip
                        key={f}
                        label={t(`flow.${f}`)}
                        selected={log.flow === f}
                        onPress={() => save({ ...log, flow: log.flow === f ? undefined : f })}
                      />
                    ))}
                  </View>
                </View>
              )}

              <View style={styles.section}>
                <SectionTitle>{t('day.symptoms')}</SectionTitle>
                <View style={styles.wrap}>
                  {SYMPTOMS.map((s) => (
                    <Chip
                      key={s}
                      label={t(`symptom.${s}`)}
                      selected={!!log.symptoms?.includes(s)}
                      onPress={() => save({ ...log, symptoms: toggle(log.symptoms, s) })}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <SectionTitle>{t('day.mood')}</SectionTitle>
                <View style={styles.wrap}>
                  {MOODS.map((m) => (
                    <Chip
                      key={m}
                      label={t(`mood.${m}`)}
                      tint={colors.fertile}
                      selected={!!log.moods?.includes(m)}
                      onPress={() => save({ ...log, moods: toggle(log.moods, m) })}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <SectionTitle>{t('day.note')}</SectionTitle>
                <TextInput
                  style={styles.note}
                  value={log.note ?? ''}
                  onChangeText={(note) => save({ ...log, note })}
                  placeholder={t('day.notePlaceholder')}
                  placeholderTextColor={colors.textMuted}
                  multiline
                />
              </View>
            </>
          )}
        </ScrollView>
        <Button title={t('common.done')} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(42,24,32,0.35)' },
  sheet: {
    maxHeight: '85%',
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.l,
    borderTopRightRadius: radius.l,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  periodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.m,
    padding: 14,
    marginBottom: 20,
  },
  periodIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  periodLabel: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.text },
  section: { marginBottom: 16 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  hint: { color: colors.textMuted, fontSize: 14, marginBottom: 16 },
  note: {
    minHeight: 80,
    backgroundColor: colors.card,
    borderRadius: radius.m,
    padding: 14,
    fontSize: 15,
    color: colors.text,
    textAlignVertical: 'top',
  },
});
