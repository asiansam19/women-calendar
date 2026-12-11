import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Chip, SectionTitle, Stepper } from '../components/ui';
import { HilolaAvatar } from '../hilola';
import { MADHABS, madhabInfo } from '../islam';
import { daysWord } from '../dates';
import { LANGUAGES, t, tn } from '../i18n';
import { Onboarding } from '../onboarding/Onboarding';
import { Flag } from '../components/Flag';
import { InviteScreen } from './InviteScreen';
import { QUESTIONS } from '../onboarding/questions';
import { useStore } from '../store';
import { colors } from '../theme';

/** inPage — открыт из профиля: заголовок и отступ сверху даёт страница. */
export function SettingsScreen({ inPage = false }: { inPage?: boolean }) {
  const insets = useSafeAreaInsets();
  const { lang, settings, profile, islam, setMadhab, setLang, updateSettings, reset } = useStore();
  const info = madhabInfo(islam.madhab);
  const [confirm, setConfirm] = useState(false);
  const [survey, setSurvey] = useState(false);
  const [invite, setInvite] = useState(false);

  const answered = QUESTIONS.filter((q) => {
    const a = profile.answers[q.id];
    return Array.isArray(a) ? a.length > 0 : !!a;
  }).length;
  const summary = [
    t('settings.surveyAnswered', { n: answered, total: QUESTIONS.length }),
    profile.heightCm != null ? t('settings.height', { n: profile.heightCm }) : null,
    profile.weightKg != null
      ? t('settings.weight', { n: String(profile.weightKg).replace('.', t('unit.decimalSeparator')) })
      : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={{ flex: 1 }}>
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[styles.content, { paddingTop: inPage ? 8 : insets.top + 12 }]}
    >
      {!inPage && <Text style={styles.title}>{t('settings.title')}</Text>}

      <Card style={{ marginBottom: 14 }}>
        <SectionTitle>{t('settings.language')}</SectionTitle>
        <View style={styles.chips}>
          {LANGUAGES.map((l) => (
            <Chip
              key={l.code}
              label={l.name}
              left={<Flag code={l.code} size={16} />}
              selected={lang === l.code}
              onPress={() => setLang(l.code)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <SectionTitle>{t('settings.cycleLength')}</SectionTitle>
        <Stepper
          value={settings.cycleLength}
          min={21}
          max={45}
          suffix={tn('unit.daysLabel', settings.cycleLength)}
          onChange={(cycleLength) => updateSettings({ cycleLength })}
        />
      </Card>

      <Card style={{ marginTop: 14 }}>
        <SectionTitle>{t('settings.periodLength')}</SectionTitle>
        <Stepper
          value={settings.periodLength}
          min={2}
          max={10}
          suffix={tn('unit.daysLabel', settings.periodLength)}
          onChange={(periodLength) => updateSettings({ periodLength })}
        />
      </Card>

      <Text style={styles.hint}>{t('settings.lengthHint')}</Text>

      <Card style={{ marginTop: 20 }}>
        <View style={styles.madhabHead}>
          <HilolaAvatar mood="thinking" size={44} />
          <View style={{ flex: 1 }}>
            <SectionTitle>{t('settings.madhab')}</SectionTitle>
          </View>
        </View>
        <View style={styles.chips}>
          {MADHABS.map((m) => (
            <Chip
              key={m.key}
              label={t(`madhab.${m.key}`)}
              selected={islam.madhab === m.key}
              onPress={() => setMadhab(islam.madhab === m.key ? null : m.key)}
            />
          ))}
        </View>
        <Text style={styles.hint2}>
          {info
            ? t('settings.madhabInfo', { days: daysWord(info.maxHayd) })
            : t('settings.madhabNone')}
        </Text>
      </Card>

      <Card style={{ marginTop: 14 }}>
        <SectionTitle>{t('settings.survey')}</SectionTitle>
        <Text style={styles.hint2}>{summary}</Text>
        <Text style={styles.hint2}>{t('settings.surveyHint')}</Text>
        <Button title={answered ? t('settings.surveyRetake') : t('settings.surveyTake')} variant="secondary" icon="refresh" onPress={() => setSurvey(true)} />
      </Card>

      <Card style={{ marginTop: 14 }}>
        <SectionTitle>{t('settings.invite')}</SectionTitle>
        <Text style={styles.hint2}>{t('settings.inviteHint')}</Text>
        <Button title={t('settings.inviteBtn')} variant="secondary" icon="gift" onPress={() => setInvite(true)} />
      </Card>

      <Card style={{ marginTop: 14 }}>
        <SectionTitle>{t('settings.data')}</SectionTitle>
        <Text style={styles.hint2}>{t('settings.dataHint')}</Text>
        <Button
          title={confirm ? t('settings.deleteConfirm') : t('settings.delete')}
          variant="danger"
          onPress={() => (confirm ? reset() : setConfirm(true))}
        />
        {confirm && <Button title={t('common.cancel')} variant="ghost" onPress={() => setConfirm(false)} />}
      </Card>
    </ScrollView>
      {survey && (
        <Modal visible animationType="slide" onRequestClose={() => setSurvey(false)}>
          <SafeAreaProvider>
            <Onboarding mode="survey" onClose={() => setSurvey(false)} />
          </SafeAreaProvider>
        </Modal>
      )}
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
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 16 },
  hint: { fontSize: 13, color: colors.textMuted, lineHeight: 18, marginTop: 12, paddingHorizontal: 4 },
  hint2: { fontSize: 14, color: colors.textMuted, marginBottom: 14, lineHeight: 19 },
  madhabHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
});
