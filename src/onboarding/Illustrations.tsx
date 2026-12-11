import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { HilolaAvatar } from '../hilola';
import { t } from '../i18n';
import { colors, shadow } from '../theme';


/** Слайд 1: неделя с месячными и напоминание. */
export function PredictIllustration() {
  const days = [
    { d: 8, k: 'none' },
    { d: 9, k: 'none' },
    { d: 10, k: 'today' },
    { d: 11, k: 'pred' },
    { d: 12, k: 'pred' },
    { d: 13, k: 'pred' },
    { d: 14, k: 'pred' },
  ];
  return (
    <View style={{ width: 300, alignItems: 'center' }}>
      <View style={[styles.card, { flexDirection: 'row', gap: 6, padding: 14 }]}>
        {days.map(({ d, k }) => (
          <View
            key={d}
            style={[
              styles.day,
              k === 'today' && { backgroundColor: colors.primary },
              k === 'pred' && { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.primary },
            ]}
          >
            <Text style={[styles.dayText, k === 'today' && { color: colors.white }]}>{d}</Text>
          </View>
        ))}
      </View>
      <View style={[styles.card, styles.notice]}>
        <View style={styles.noticeIcon}>
          <Ionicons name="notifications" size={18} color={colors.white} />
        </View>
        <View>
          <Text style={styles.noticeTitle}>{t('illus.predict.notice')}</Text>
          <Text style={styles.noticeSub}>{t('illus.predict.noticeSub')}</Text>
        </View>
      </View>
    </View>
  );
}

/** Слайд 2: история циклов — ровные и выбивающиеся. */
export function NormalIllustration() {
  const rows = [
    { len: 28, ok: true },
    { len: 29, ok: true },
    { len: 27, ok: true },
    { len: 38, ok: false },
  ];
  return (
    <View style={[styles.card, { width: 290, padding: 18 }]}>
      <Text style={styles.cardTitle}>{t('illus.normal.title')}</Text>
      {rows.map((r, i) => (
        <View key={i} style={styles.row}>
          <Ionicons
            name={r.ok ? 'checkmark-circle' : 'alert-circle'}
            size={20}
            color={r.ok ? colors.fertile : '#F0A020'}
          />
          <View style={styles.barTrack}>
            <View style={[styles.barPeriod, { flex: 5 }]} />
            <View style={[styles.barRest, { flex: r.len - 5 }, !r.ok && { backgroundColor: '#FCE7C2' }]} />
            <View style={{ flex: 40 - r.len }} />
          </View>
          <Text style={styles.rowLen}>{r.len}</Text>
        </View>
      ))}
    </View>
  );
}

/** Слайд 3: отметки самочувствия вокруг карточки дня. */
export function SymptomsIllustration({ dateLabel }: { dateLabel: string }) {
  const bubbles: { icon: keyof typeof Ionicons.glyphMap; label: string; style: object }[] = [
    { icon: 'flash', label: t('illus.symptoms.energy'), style: { top: 0, left: 0 } },
    { icon: 'moon', label: t('illus.symptoms.sleep'), style: { top: 10, right: 0 } },
    { icon: 'happy', label: t('illus.symptoms.mood'), style: { bottom: 0, left: 10 } },
    { icon: 'cafe', label: t('illus.symptoms.appetite'), style: { bottom: 14, right: 4 } },
  ];
  return (
    <View style={{ width: 310, height: 250, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[styles.card, { width: 170, padding: 16, alignItems: 'center' }]}>
        <Text style={styles.noticeSub}>{t('illus.symptoms.tomorrow')}</Text>
        <Text style={[styles.cardTitle, { marginBottom: 8 }]}>{dateLabel}</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {[t('symptom.cramps'), t('symptom.bloating')].map((s) => (
            <View key={s} style={styles.tag}>
              <Text style={styles.tagText}>{s}</Text>
            </View>
          ))}
        </View>
        <Text style={[styles.noticeSub, { marginTop: 10, textAlign: 'center' }]}>
          {t('illus.symptoms.note')}
        </Text>
      </View>
      {bubbles.map((b) => (
        <View key={b.label} style={[styles.card, styles.bubble, b.style]}>
          <Ionicons name={b.icon} size={16} color={colors.primary} />
          <Text style={styles.bubbleText}>{b.label}</Text>
        </View>
      ))}
    </View>
  );
}

/** Слайд про намаз, пост и гусль. */
export function IslamIllustration() {
  const rows: { icon: keyof typeof Ionicons.glyphMap; title: string; sub: string; done?: boolean }[] = [
    { icon: 'water', title: t('illus.islam.hayd'), sub: t('illus.islam.haydSub') },
    { icon: 'sparkles', title: t('illus.islam.ghusl'), sub: t('illus.islam.ghuslSub'), done: true },
    { icon: 'moon', title: t('illus.islam.qada'), sub: t('illus.islam.qadaSub') },
  ];
  return (
    <View style={[styles.card, { width: 290, padding: 16, gap: 12 }]}>
      {rows.map((r) => (
        <View key={r.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={[styles.noticeIcon, r.done && { backgroundColor: colors.fertile }]}>
            <Ionicons name={r.done ? 'checkmark' : r.icon} size={18} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.noticeTitle}>{r.title}</Text>
            <Text style={styles.noticeSub}>{r.sub}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

/** Вступление к вопросам: логотип и сферы жизни по орбите. */
export function HealthOrbit() {
  const R = 120;
  const items: { icon: keyof typeof Ionicons.glyphMap; bg: string; color: string }[] = [
    { icon: 'moon', bg: '#DCEBFB', color: '#4A86C5' },
    { icon: 'walk', bg: '#DDF4E7', color: '#2E9B62' },
    { icon: 'heart', bg: colors.primarySoft, color: colors.primary },
    { icon: 'scale', bg: '#E7E4FB', color: '#6A5BC7' },
    { icon: 'nutrition', bg: '#FDEBD9', color: '#D9822B' },
    { icon: 'sparkles', bg: colors.fertileSoft, color: colors.fertile },
  ];
  return (
    <View style={{ width: R * 2 + 70, height: R * 2 + 70, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[styles.orbit, { width: R * 2, height: R * 2, borderRadius: R }]} />
      <View style={[styles.orbit, { width: R * 1.3, height: R * 1.3, borderRadius: R }]} />
      <HilolaAvatar mood="joy" size={104} />
      {items.map((it, i) => {
        const a = (i / items.length) * 2 * Math.PI - Math.PI / 2;
        return (
          <View
            key={it.icon}
            style={[
              styles.orbitItem,
              shadow,
              { backgroundColor: it.bg, transform: [{ translateX: R * Math.cos(a) }, { translateY: R * Math.sin(a) }] },
            ]}
          >
            <Ionicons name={it.icon} size={26} color={it.color} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 18, ...shadow },
  day: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontSize: 14, fontWeight: '700', color: colors.text },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    marginTop: 18,
    alignSelf: 'flex-end',
  },
  noticeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  noticeSub: { fontSize: 12, color: colors.textMuted },
  cardTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  barTrack: { flex: 1, flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden' },
  barPeriod: { backgroundColor: colors.primary },
  barRest: { backgroundColor: colors.primarySoft },
  rowLen: { width: 24, fontSize: 13, fontWeight: '700', color: colors.textMuted, textAlign: 'right' },
  tag: { backgroundColor: colors.primarySoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontSize: 12, fontWeight: '600', color: colors.primaryDark },
  bubble: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  bubbleText: { fontSize: 13, fontWeight: '600', color: colors.text },
  orbit: { position: 'absolute', borderWidth: 1.5, borderColor: colors.primarySoft },
  orbitItem: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
