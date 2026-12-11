import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Rich } from '../components/ui';
import { formatDayMonth } from '../dates';
import { Hilola } from '../hilola';
import { t, tn } from '../i18n';
import { FRIENDS_NEEDED, inviteMessage, premiumActive } from '../referral';
import { useStore } from '../store';
import { colors, radius, shadow } from '../theme';

const PERKS = [
  { icon: 'sparkles', text: 'invite.perk.tips' },
  { icon: 'moon', text: 'invite.perk.ibadah' },
  { icon: 'document-text', text: 'invite.perk.report' },
] as const;

const STEPS = ['invite.step.1', 'invite.step.2', 'invite.step.3'] as const;

const PAGES = 3;

/** Предложение «пригласи 3 подруги — месяц Premium бесплатно» в виде листаемых историй. */
export function InviteScreen({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { referral, today } = useStore();
  const [page, setPage] = useState(0);
  const [shareFailed, setShareFailed] = useState(false);

  // Подруги к следующему подарку: 0…2, а после выполненной тройки снова с нуля
  const inRound = referral.friends % FRIENDS_NEEDED;
  const active = premiumActive(referral, today);

  const next = () => setPage((p) => Math.min(p + 1, PAGES - 1));
  const prev = () => setPage((p) => Math.max(p - 1, 0));

  const share = async () => {
    setShareFailed(false);
    try {
      await Share.share({ message: inviteMessage(referral.code) });
    } catch {
      setShareFailed(true);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 10, paddingBottom: Math.max(insets.bottom, 16) }]}>
      {/* Полоски историй и крестик */}
      <View style={styles.top}>
        <View style={styles.bars}>
          {Array.from({ length: PAGES }, (_, i) => (
            <View key={i} style={[styles.bar, i <= page && styles.barOn]} />
          ))}
        </View>
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel={t('common.close')}>
          <Ionicons name="close" size={26} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {page === 0 && (
          <View style={styles.center}>
            <Hilola mood="joy" height={230} />
            <View style={styles.badge}>
              <Ionicons name="gift" size={16} color={colors.white} />
              <Text style={styles.badgeText}>{t('invite.badge')}</Text>
            </View>
            <Rich text={t('invite.title')} style={styles.title} accent={{ color: colors.primary }} />
            <Text style={styles.sub}>{t('invite.sub')}</Text>
          </View>
        )}

        {page === 1 && (
          <View>
            <Rich text={t('invite.perksTitle')} style={styles.title} accent={{ color: colors.primary }} />
            {PERKS.map((p) => (
              <View key={p.text} style={styles.perk}>
                <View style={styles.perkIcon}>
                  <Ionicons name={p.icon} size={22} color={colors.primary} />
                </View>
                <Text style={styles.perkText}>{t(p.text)}</Text>
              </View>
            ))}
            <Text style={styles.note}>{t('invite.perksNote')}</Text>
          </View>
        )}

        {page === 2 && (
          <View>
            <Text style={styles.title}>{t('invite.howTitle')}</Text>
            {STEPS.map((s, i) => (
              <View key={s} style={styles.step}>
                <View style={styles.stepNum}>
                  <Text style={styles.stepNumText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{t(s)}</Text>
              </View>
            ))}

            <View style={styles.progress}>
              <View style={styles.slots}>
                {Array.from({ length: FRIENDS_NEEDED }, (_, i) => {
                  const on = i < inRound;
                  return (
                    <View key={i} style={[styles.slot, on && styles.slotOn]}>
                      <Ionicons name={on ? 'person' : 'person-add-outline'} size={22} color={on ? colors.white : colors.primary} />
                    </View>
                  );
                })}
              </View>
              <Text style={styles.progressText}>
                {t('invite.progress', { n: inRound, total: FRIENDS_NEEDED })}
              </Text>
              <Text style={styles.progressSub}>
                {inRound === 0
                  ? t('invite.progressStart')
                  : tn('invite.progressLeft', FRIENDS_NEEDED - inRound)}
              </Text>
              {active && (
                <Text style={styles.active}>
                  {t('invite.active', { date: formatDayMonth(referral.premiumUntil!) })}
                </Text>
              )}
            </View>

            <View style={styles.codeBox}>
              <Text style={styles.codeLabel}>{t('invite.codeLabel')}</Text>
              <Text style={styles.code} selectable>
                {referral.code}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Низ: стрелки на первых страницах, кнопка «Пригласить» на последней */}
      {page < PAGES - 1 ? (
        <View style={styles.nav}>
          {page > 0 ? (
            <Pressable onPress={prev} hitSlop={12} accessibilityRole="button" accessibilityLabel={t('common.back')}>
              <Ionicons name="arrow-back" size={30} color={colors.textMuted} />
            </Pressable>
          ) : (
            <View style={{ width: 30 }} />
          )}
          <Pressable onPress={next} style={styles.nextBtn} accessibilityRole="button" accessibilityLabel={t('common.next')}>
            <Ionicons name="arrow-forward" size={28} color={colors.white} />
          </Pressable>
          <View style={{ width: 30 }} />
        </View>
      ) : (
        <View style={styles.footer}>
          <Button title={t('invite.shareBtn')} icon="share-social" onPress={share} />
          {shareFailed && <Text style={styles.fail}>{t('invite.shareFailed')}</Text>}
          <Text style={styles.terms}>{t('invite.terms')}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primaryFaint, paddingHorizontal: 22 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bars: { flex: 1, flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  barOn: { backgroundColor: colors.primary },
  body: { flexGrow: 1, justifyContent: 'center', paddingVertical: 24 },
  center: { alignItems: 'center' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: 6,
    marginBottom: 14,
  },
  badgeText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '800', color: colors.text, textAlign: 'center', marginBottom: 12 },
  sub: { fontSize: 16, lineHeight: 23, color: colors.textMuted, textAlign: 'center' },
  perk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: 16,
    marginTop: 12,
    ...shadow,
  },
  perkIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perkText: { flex: 1, fontSize: 15, lineHeight: 21, color: colors.text },
  note: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: 16 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  stepNum: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { color: colors.white, fontWeight: '800' },
  stepText: { flex: 1, fontSize: 15, lineHeight: 21, color: colors.text },
  progress: { backgroundColor: colors.card, borderRadius: radius.l, padding: 18, marginTop: 22, alignItems: 'center', ...shadow },
  slots: { flexDirection: 'row', gap: 14, marginBottom: 12 },
  slot: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotOn: { backgroundColor: colors.primary, borderStyle: 'solid' },
  progressText: { fontSize: 17, fontWeight: '800', color: colors.text },
  progressSub: { fontSize: 13, color: colors.textMuted, marginTop: 4, textAlign: 'center' },
  active: { fontSize: 13, fontWeight: '700', color: colors.fertile, marginTop: 10, textAlign: 'center' },
  codeBox: { alignItems: 'center', marginTop: 18 },
  codeLabel: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  code: { fontSize: 24, fontWeight: '800', letterSpacing: 4, color: colors.primaryDark, marginTop: 4 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  nextBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  footer: { gap: 8 },
  fail: { fontSize: 13, color: '#C62828', textAlign: 'center' },
  terms: { fontSize: 11, lineHeight: 15, color: colors.textMuted, textAlign: 'center', marginTop: 4 },
});
