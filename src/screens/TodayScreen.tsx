import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { InviteScreen } from './InviteScreen';
import { MenuButton } from '../components/ProfileMenu';
import { FRIENDS_NEEDED, premiumActive } from '../referral';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CycleRing } from '../components/CycleRing';
import { DayCircle } from '../components/DayCircle';
import { DaySheet } from '../components/DaySheet';
import { Button, Card } from '../components/ui';
import { dayKind } from '../cycle';
import { ISO, addDays, daysWord, formatDayMonthShort, formatLong, fromISO, weekdayIndex, weekdayShort } from '../dates';
import { t } from '../i18n';
import { useStore } from '../store';
import { colors, radius } from '../theme';
import { getPhase, personalTips } from '../tips';
import { formatHijri } from '../hijri';
import { Hilola, HilolaAvatar } from '../hilola';
import { islamCard } from '../islam';

const PHASE_ICONS = {
  menstrual: 'water',
  follicular: 'leaf',
  ovulation: 'sparkles',
  luteal: 'moon',
} as const;

// Настроения, при которых Хилола сочувствует
const SAD_MOODS = ['sad', 'anxiety', 'irritable', 'apathy'];

export function TodayScreen() {
  const insets = useSafeAreaInsets();
  const { forecast: f, today, logs, profile, islam, referral, markGhusl, startPeriod, endPeriod } = useStore();
  const ibadah = islamCard(f, today, islam.madhab, islam.ghuslDone);
  // Если сегодня отмечены боль или грусть — Хилола сочувствует
  const todaysLog = logs[today];
  const unwell =
    !!todaysLog?.symptoms?.length || !!todaysLog?.moods?.some((m) => SAD_MOODS.includes(m));
  const [sheet, setSheet] = useState<ISO | null>(null);
  const [invite, setInvite] = useState(false);

  const inPeriod = f.periodDay != null;
  const isOvulation = f.ovulationSet.has(today);
  const isFertile = f.fertileSet.has(today);

  let small = t('ring.periodIn');
  let big = f.daysUntilNext != null ? daysWord(f.daysUntilNext) : '';
  if (!f.hasData) {
    small = t('ring.welcome');
    big = t('ring.letsStart');
  } else if (inPeriod) {
    small = t('ring.period');
    big = t('ring.periodDay', { n: f.periodDay! });
  } else if (f.lateBy > 0) {
    small = t('ring.late');
    big = daysWord(f.lateBy);
  } else if (f.daysUntilNext === 0) {
    small = t('ring.period');
    big = t('ring.today');
  }

  let chance = t('chance.low');
  if (isOvulation) chance = t('chance.ovulation');
  else if (isFertile) chance = t('chance.high');
  if (!f.hasData) chance = t('chance.markLast');
  else if (inPeriod) chance = t('chance.logFeelings');

  const phaseKey = getPhase(f, today);
  const phase = phaseKey
    ? { icon: PHASE_ICONS[phaseKey], name: t(`phase.${phaseKey}.name`), tip: t(`phase.${phaseKey}.tip`) }
    : null;
  const tips = personalTips(profile, f, today).slice(0, 3);

  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 3));
  const todayLog = logs[today];
  const loggedCount = (todayLog?.symptoms?.length ?? 0) + (todayLog?.moods?.length ?? 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}>
        <View style={styles.header}>
          <MenuButton />
          <View style={{ flex: 1 }}>
            <Text style={styles.headerDate}>{formatLong(today)}</Text>
            <Text style={styles.headerHijri}>{formatHijri(today)}</Text>
          </View>
        </View>
        <Text style={[styles.headerTitle, { marginBottom: 14 }]}>{t('today.title')}</Text>

        <View style={styles.week}>
          {week.map((iso) => (
            <Pressable key={iso} style={styles.weekDay} onPress={() => setSheet(iso)}>
              <Text style={[styles.weekLabel, iso === today && { color: colors.text }]}>
                {iso === today ? t('date.todayShort') : weekdayShort(weekdayIndex(iso))}
              </Text>
              <DayCircle
                day={fromISO(iso).getDate()}
                kind={dayKind(iso, f)}
                isToday={iso === today}
                hasLog={!!logs[iso]}
                size={38}
              />
            </Pressable>
          ))}
        </View>

        <View style={{ alignItems: 'center', marginVertical: 8 }}>
          <CycleRing
            size={290}
            cycleLength={f.cycleLength}
            periodLength={f.periodLength}
            cycleDay={f.cycleDay}
          >
            <Text style={styles.ringSmall}>{small}</Text>
            <Text style={styles.ringBig}>{big}</Text>
            <Text style={[styles.ringChance, (isFertile || isOvulation) && !inPeriod && { color: colors.fertile }]}>
              {chance}
            </Text>
            <View style={{ height: 16 }} />
            {inPeriod ? (
              <Button title={t('today.periodEnded')} variant="secondary" onPress={() => endPeriod(today)} style={styles.ringBtn} />
            ) : (
              <Button title={t('today.periodStarted')} onPress={() => startPeriod(today)} style={styles.ringBtn} />
            )}
          </CycleRing>
        </View>

        <Pressable onPress={() => setSheet(today)}>
          <Card style={styles.logCard}>
            <View style={styles.logIcon}>
              <Ionicons name="add" size={24} color={colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.logTitle}>{t('today.logTitle')}</Text>
              <Text style={styles.logSub}>
                {loggedCount ? t('today.logCount', { n: loggedCount }) : t('today.logSub')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </Card>
        </Pressable>

        <Pressable onPress={() => setInvite(true)}>
          <Card style={[styles.logCard, styles.invite]}>
            <HilolaAvatar mood="joy" size={48} bg={colors.white} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.inviteTitle}>
                {premiumActive(referral, today) ? t('invite.cardActive') : t('invite.cardTitle')}
              </Text>
              <Text style={styles.inviteSub}>
                {t('invite.cardSub', { n: referral.friends % FRIENDS_NEEDED, total: FRIENDS_NEEDED })}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.white} />
          </Card>
        </Pressable>

        {f.hasData && (
          <View style={styles.grid}>
            <Card style={styles.stat}>
              <Text style={styles.statLabel}>{t('today.statCycleDay')}</Text>
              <Text style={styles.statValue}>{f.cycleDay}</Text>
            </Card>
            <Card style={styles.stat}>
              <Text style={styles.statLabel}>{t('today.statNext')}</Text>
              <Text style={styles.statValue}>{f.nextStart ? formatDayMonthShort(f.nextStart) : t('common.none')}</Text>
            </Card>
            <Card style={styles.stat}>
              <Text style={styles.statLabel}>{t('today.statOvulation')}</Text>
              <Text style={[styles.statValue, { color: colors.fertile }]}>
                {f.ovulation && f.ovulation >= today ? formatDayMonthShort(f.ovulation) : t('today.statOvulationPassed')}
              </Text>
            </Card>
          </View>
        )}

        {ibadah && (
          <Card style={styles.ibadah}>
            <View style={{ flex: 1 }}>
              <Text style={styles.ibadahLabel}>{t('ibadah.label')}</Text>
              <Text style={styles.ibadahTitle}>{ibadah.title}</Text>
              <Text style={styles.phaseTip}>{ibadah.text}</Text>
              {ibadah.action === 'ghusl' && (
                <Button
                  title={t('ibadah.ghuslDone')}
                  icon="checkmark"
                  onPress={() => {
                    const last = f.periods.filter((p) => p.end < today).pop();
                    if (last) markGhusl(last.start);
                  }}
                  style={styles.ibadahBtn}
                />
              )}
            </View>
            <Hilola mood={ibadah.image} height={150} style={styles.ibadahHilola} />
          </Card>
        )}

        {phase && (
          <Card style={styles.phase}>
            <View style={styles.phaseHead}>
              <Ionicons name={phase.icon} size={20} color={colors.primary} />
              <Text style={styles.phaseName}>{phase.name}</Text>
            </View>
            <Text style={styles.phaseTip}>{phase.tip}</Text>
          </Card>
        )}

        {tips.length > 0 && (
          <Card style={styles.phase}>
            <View style={styles.tipsHead}>
              <HilolaAvatar mood={unwell ? 'sadness' : 'support'} size={48} />
              <View style={{ flex: 1 }}>
                <Text style={styles.tipsTitle}>{t('tips.title')}</Text>
                <Text style={styles.tipsSub}>
                  {unwell ? t('tips.subUnwell') : t('tips.sub')}
                </Text>
              </View>
            </View>
            {tips.map((tip, k) => (
              <View key={tip.id} style={[styles.tip, k > 0 && styles.tipDivider]}>
                <View style={styles.tipIcon}>
                  <Ionicons name={tip.icon} size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.tipTitle}>{tip.title}</Text>
                  <Text style={styles.phaseTip}>{tip.text}</Text>
                </View>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
      <DaySheet iso={sheet} onClose={() => setSheet(null)} />
      {invite && (
        <Modal visible animationType="slide" onRequestClose={() => setInvite(false)}>
          <SafeAreaProvider>
            <InviteScreen onClose={() => setInvite(false)} />
          </SafeAreaProvider>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  headerDate: { fontSize: 14, color: colors.textMuted, fontWeight: '500' },
  headerHijri: { fontSize: 12, color: colors.fertile, fontWeight: '600', marginTop: 1 },
  ibadah: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 14, paddingBottom: 0, paddingRight: 4, overflow: 'hidden' },
  ibadahLabel: { fontSize: 12, fontWeight: '700', color: colors.fertile, textTransform: 'uppercase', letterSpacing: 0.5 },
  ibadahTitle: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: 4, marginBottom: 4 },
  ibadahBtn: { height: 42, marginTop: 12, alignSelf: 'flex-start', paddingHorizontal: 18 },
  ibadahHilola: { marginLeft: 4 },
  tipsHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: colors.text },
  logo: { width: 44, height: 44, borderRadius: 12 },
  week: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  weekDay: { alignItems: 'center' },
  weekLabel: { fontSize: 12, fontWeight: '600', color: colors.textMuted, marginBottom: 6 },
  ringSmall: { fontSize: 16, color: colors.textMuted, fontWeight: '600' },
  ringBig: { fontSize: 38, fontWeight: '800', color: colors.text, marginVertical: 2 },
  ringChance: { fontSize: 13, color: colors.textMuted, textAlign: 'center', maxWidth: 180 },
  ringBtn: { height: 44, paddingHorizontal: 18 },
  logCard: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  invite: { marginTop: 14, backgroundColor: colors.primary },
  inviteTitle: { fontSize: 16, fontWeight: '800', color: colors.white },
  inviteSub: { fontSize: 13, color: colors.white, opacity: 0.9, marginTop: 2 },
  logIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  logTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  logSub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  grid: { flexDirection: 'row', gap: 10, marginTop: 14 },
  stat: { flex: 1, padding: 14, borderRadius: radius.m },
  statLabel: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  statValue: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: 4 },
  phase: { marginTop: 14 },
  phaseHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  phaseName: { fontSize: 16, fontWeight: '700', color: colors.text },
  phaseTip: { fontSize: 14, lineHeight: 20, color: colors.textMuted },
  tipsTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  tipsSub: { fontSize: 12, color: colors.textMuted, marginTop: 2, marginBottom: 6 },
  tip: { flexDirection: 'row', gap: 12, paddingTop: 12 },
  tipDivider: { borderTopWidth: 1, borderTopColor: colors.border, marginTop: 12 },
  tipIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 2 },
});
