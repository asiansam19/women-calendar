import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Rich, SectionTitle, Stepper } from '../components/ui';
import { t, tKey } from '../i18n';
import { Hilola } from '../hilola';
import { currentOrNextRamadan, fastDays, qadaOwed } from '../islam';
import { MAX_CYCLE, MIN_CYCLE } from '../cycle';
import { daysWord, formatDayMonth, formatDayMonthYear } from '../dates';
import { useStore } from '../store';
import { colors } from '../theme';

/** inPage — открыт из профиля: заголовок и отступ сверху даёт страница. */
export function StatsScreen({ inPage = false }: { inPage?: boolean }) {
  const insets = useSafeAreaInsets();
  const { forecast: f, logs, today, islam, setQadaDone } = useStore();
  const owed = qadaOwed(f, today);
  const left = Math.max(0, owed - islam.qadaDone);
  const ramadan = currentOrNextRamadan(today);
  const history = f.cycleHistory.slice(0, 12);
  const maxLen = Math.max(35, ...history.map((c) => c.length));

  // Самые частые симптомы
  const counts: Record<string, number> = {};
  Object.values(logs).forEach((l) => l.symptoms?.forEach((s) => (counts[s] = (counts[s] ?? 0) + 1)));
  const top = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[styles.content, { paddingTop: inPage ? 8 : insets.top + 12 }]}
    >
      {!inPage && <Text style={styles.title}>{t('stats.title')}</Text>}

      <View style={styles.row}>
        <Card style={styles.big}>
          <Text style={styles.bigValue}>{f.cycleLength}</Text>
          <Text style={styles.bigLabel}>{t('stats.avgCycle')}</Text>
        </Card>
        <Card style={styles.big}>
          <Text style={[styles.bigValue, { color: colors.primary }]}>{f.periodLength}</Text>
          <Text style={styles.bigLabel}>{t('stats.avgPeriod')}</Text>
        </Card>
      </View>

      <Card style={styles.qada}>
        <View style={{ flex: 1 }}>
          <SectionTitle>{t('stats.qada.title')}</SectionTitle>
          {owed === 0 ? (
            <Text style={styles.qadaText}>{t('stats.qada.none', { date: formatDayMonth(ramadan.start) })}</Text>
          ) : left === 0 ? (
            <Text style={styles.qadaText}>{t('stats.qada.allDone', { days: fastDays(owed) })}</Text>
          ) : (
            <Rich
              text={t('stats.qada.left', { days: fastDays(left), total: owed })}
              style={styles.qadaText}
              accent={styles.qadaNum}
            />
          )}
        </View>
        <Hilola mood={owed > 0 && left === 0 ? 'joy' : 'reminder'} height={110} />
      </Card>
      {owed > 0 && (
        <Card style={{ marginTop: 10 }}>
          <Text style={styles.qadaText}>{t('stats.qada.doneLabel')}</Text>
          <Stepper value={Math.min(islam.qadaDone, owed)} min={0} max={owed} suffix={t('stats.qada.of', { total: owed })} onChange={setQadaDone} />
        </Card>
      )}

      <Card style={{ marginTop: 14 }}>
        <SectionTitle>{t('stats.history')}</SectionTitle>
        {history.length === 0 ? (
          <Text style={styles.empty}>{t('stats.historyEmpty')}</Text>
        ) : (
          history.map((c) => {
            const normal = c.length >= MIN_CYCLE && c.length <= MAX_CYCLE;
            return (
              <View key={c.start} style={styles.cycle}>
                <View style={styles.cycleHead}>
                  <Text style={styles.cycleDate}>{formatDayMonthYear(c.start)}</Text>
                  <Text style={[styles.cycleLen, !normal && { color: '#C62828' }]}>{daysWord(c.length)}</Text>
                </View>
                <View style={styles.bar}>
                  <View style={[styles.barPeriod, { flex: c.periodLength }]} />
                  <View style={[styles.barRest, { flex: Math.max(0, c.length - c.periodLength) }]} />
                  <View style={{ flex: Math.max(0, maxLen - c.length) }} />
                </View>
              </View>
            );
          })
        )}
      </Card>

      <Card style={{ marginTop: 14 }}>
        <SectionTitle>{t('stats.symptoms')}</SectionTitle>
        {top.length === 0 ? (
          <Text style={styles.empty}>{t('stats.symptomsEmpty')}</Text>
        ) : (
          top.map(([s, n]) => (
            <View key={s} style={styles.symptom}>
              <Text style={styles.symptomName}>{tKey(`symptom.${s}`, s)}</Text>
              <Text style={styles.symptomCount}>{n}</Text>
            </View>
          ))
        )}
      </Card>

      <Text style={styles.disclaimer}>{t('stats.disclaimer')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  qada: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 14, paddingBottom: 0, overflow: 'hidden' },
  qadaText: { fontSize: 14, color: colors.textMuted, lineHeight: 20, marginBottom: 14 },
  qadaNum: { fontWeight: '800', color: colors.primary },
  content: { paddingHorizontal: 20, paddingBottom: 32 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 16 },
  row: { flexDirection: 'row', gap: 12 },
  big: { flex: 1, alignItems: 'center', paddingVertical: 22 },
  bigValue: { fontSize: 40, fontWeight: '800', color: colors.text },
  bigLabel: { fontSize: 13, color: colors.textMuted, textAlign: 'center' },
  empty: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  cycle: { marginBottom: 14 },
  cycleHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  cycleDate: { fontSize: 14, color: colors.text, fontWeight: '600' },
  cycleLen: { fontSize: 14, color: colors.textMuted, fontWeight: '600' },
  bar: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden' },
  barPeriod: { backgroundColor: colors.primary },
  barRest: { backgroundColor: colors.primarySoft },
  symptom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  symptomName: { fontSize: 15, color: colors.text },
  symptomCount: { fontSize: 15, color: colors.primary, fontWeight: '700' },
  disclaimer: { fontSize: 12, color: colors.textMuted, lineHeight: 17, marginTop: 20, textAlign: 'center' },
});
