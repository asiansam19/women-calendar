import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DayCircle } from '../components/DayCircle';
import { MonthGrid } from '../components/MonthGrid';
import { Button, Card, Rich, Stepper } from '../components/ui';
import { ISO, addDays, diffDays, formatDayMonth, formatMonthYear, fromISO } from '../dates';
import { Key, LANGUAGES, t, tIn, tn } from '../i18n';
import { Flag } from '../components/Flag';
import { useStore } from '../store';
import { colors, radius } from '../theme';
import { Hilola, HilolaMood } from '../hilola';
import { MADHABS, Madhab } from '../islam';
import {
  HealthOrbit,
  IslamIllustration,
  NormalIllustration,
  PredictIllustration,
  SymptomsIllustration,
} from './Illustrations';
import { Option, QUESTIONS, Question } from './questions';
import { WheelPicker } from './WheelPicker';

const logo = require('../../assets/icon.png');

// Шаг выбора мазхаба оформлен как обычный вопрос анкеты
const MADHAB_Q: Question = {
  id: 'madhab',
  fact: 'madhab.q.fact',
  title: 'madhab.q.title',
  options: [
    ...MADHABS.map((m) => ({ id: m.key, label: `madhab.${m.key}` as Key })),
    { id: 'none', label: 'madhab.none' },
  ],
};

const SURVEY_STEPS = [...QUESTIONS.map((q) => `q:${q.id}`), 'height', 'weight'];
// Регистрация — только то, без чего не построить прогноз и правила хайда.
// Анкета о здоровье (вопросы, рост, вес) — по желанию, из «Настроек».
const FULL_STEPS = [
  'language',
  'welcome',
  'slide-predict',
  'slide-normal',
  'slide-symptoms',
  'slide-islam',
  'lastPeriod',
  'cycleLength',
  'periodLength',
  'madhab',
  'benefits',
  'goal',
];

type Answers = Record<string, string | string[]>;

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const HEIGHTS = range(120, 220);
const WEIGHTS = range(30, 200);
const DECIMALS = range(0, 9);

/**
 * mode="full" — регистрация при первом запуске.
 * mode="survey" — повторная анкета из настроек: только вопросы, рост и вес,
 * с уже выбранными ответами; сохраняет профиль и закрывается.
 */
export function Onboarding({ mode = 'full', onClose }: { mode?: 'full' | 'survey'; onClose?: () => void }) {
  const insets = useSafeAreaInsets();
  const { today, profile, completeOnboarding, updateProfile, setLang } = useStore();
  const survey = mode === 'survey';
  const STEPS = survey ? SURVEY_STEPS : FULL_STEPS;
  const FORM_FIRST = survey ? 0 : STEPS.indexOf('lastPeriod');
  const FORM_LAST = STEPS.indexOf(survey ? 'weight' : 'madhab');
  const init = survey ? profile : { answers: {} };
  const initWeight = init.weightKg ?? 60;

  const [i, setI] = useState(0);
  const [lastStart, setLastStart] = useState<ISO | null>(null);
  const [cycleLength, setCycle] = useState(28);
  const [periodLength, setPeriod] = useState(5);
  const [madhab, setMadhab] = useState<Madhab | null>(null);
  const [answers, setAnswers] = useState<Answers>(init.answers);
  const [height, setHeight] = useState(init.heightCm ?? 160);
  const [weight, setWeight] = useState(Math.floor(initWeight));
  const [weightDec, setWeightDec] = useState(Math.round((initWeight - Math.floor(initWeight)) * 10));
  const [saved, setSaved] = useState({ height: init.heightCm != null, weight: init.weightKg != null });
  const now = fromISO(today);
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });

  const step = STEPS[i];
  const pad = { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 20 };

  const buildProfile = (s: typeof saved) => ({
    answers,
    heightCm: s.height ? height : undefined,
    weightKg: s.weight ? weight + weightDec / 10 : undefined,
  });

  // В режиме анкеты после последнего шага сохраняем и закрываем
  const advance = (s = saved) => {
    if (survey && i === STEPS.length - 1) {
      updateProfile(buildProfile(s));
      onClose?.();
    } else setI((x) => Math.min(STEPS.length - 1, x + 1));
  };
  const next = () => advance();
  const back = () => (survey && i === 0 ? onClose?.() : setI((x) => Math.max(0, x - 1)));

  const finish = () => completeOnboarding(lastStart, { cycleLength, periodLength }, buildProfile(saved), madhab);

  // Шапка анкеты: назад, прогресс, «Пропустить»
  const header = (skippable: boolean) => (
    <View style={styles.header}>
      <Pressable onPress={back} hitSlop={12} accessibilityLabel={t('common.back')}>
        <Ionicons name="arrow-back" size={26} color={colors.text} />
      </Pressable>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { flex: i - FORM_FIRST + 1 }]} />
        <View style={{ flex: FORM_LAST - i }} />
      </View>
      {skippable ? (
        <Pressable onPress={next} hitSlop={8}>
          <Text style={styles.skip}>{t('common.skip')}</Text>
        </Pressable>
      ) : (
        <View style={{ width: 92 }} />
      )}
    </View>
  );

  const slide = (mood: HilolaMood, illustration: React.ReactNode, title: Key, text: Key) => (
    <View style={[styles.flex, { backgroundColor: colors.card }]}>
      <View style={[styles.slideArt, { paddingTop: insets.top + 12 }]}>
        <View style={styles.scene}>
          <Hilola mood={mood} height={300} style={styles.sceneHilola} />
          <View style={styles.sceneCard}>{illustration}</View>
        </View>
      </View>
      <View style={[styles.slideBody, { paddingBottom: insets.bottom + 20 }]}>
        <Rich text={t(title)} style={styles.slideTitle} />
        <Text style={styles.slideText}>{t(text)}</Text>
        <View style={styles.flex} />
        <PillButton title={t('common.continue')} onPress={next} />
      </View>
    </View>
  );

  if (step === 'language') {
    return (
      <View style={[styles.welcome, pad, { paddingTop: insets.top + 24 }]}>
        <Hilola mood="welcome" height={280} />
        {LANGUAGES.map((l) => (
          <Text key={l.code} style={styles.langTitle}>
            {tIn(l.code, 'lang.choose')}
          </Text>
        ))}
        <View style={styles.flex} />
        {LANGUAGES.map((l) => (
          <Pressable
            key={l.code}
            onPress={() => {
              setLang(l.code);
              next();
            }}
            style={({ pressed }) => [styles.langBtn, pressed && { opacity: 0.85 }]}
            accessibilityRole="button"
          >
            <Flag code={l.code} size={22} />
            <Text style={styles.langBtnText}>{l.name}</Text>
          </Pressable>
        ))}
      </View>
    );
  }

  if (step === 'welcome') {
    return (
      <View style={[styles.welcome, pad, { paddingTop: insets.top + 24 }]}>
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{t('welcome.hello')}</Text>
          <Text style={styles.bubbleSub}>{t('welcome.helloSub')}</Text>
          <View style={styles.bubbleTail} />
        </View>
        <Hilola mood="welcome" height={300} />
        <Text style={styles.welcomeTitle}>{t('app.name')}</Text>
        <Text style={styles.welcomeText}>{t('welcome.text')}</Text>
        <View style={styles.flex} />
        <PillButton title={t('welcome.start')} onPress={next} />
        <Text style={styles.private}>{t('welcome.private')}</Text>
      </View>
    );
  }

  if (step === 'slide-predict')
    return slide(
      'reminder',
      <PredictIllustration />,
      'slide.predict.title',
      'slide.predict.text',
    );

  if (step === 'slide-normal')
    return slide(
      'thinking',
      <NormalIllustration />,
      'slide.normal.title',
      'slide.normal.text',
    );

  if (step === 'slide-symptoms')
    return slide(
      'surprise',
      <SymptomsIllustration dateLabel={formatDayMonth(addDays(today, 1))} />,
      'slide.symptoms.title',
      'slide.symptoms.text',
    );

  if (step === 'slide-islam')
    return slide(
      'support',
      <IslamIllustration />,
      'slide.islam.title',
      'slide.islam.text',
    );

  if (step === 'madhab') {
    return (
      <View style={[styles.flex, { backgroundColor: colors.card }, pad]}>
        {header(true)}
        <QuestionView
          q={MADHAB_Q}
          value={madhab ?? undefined}
          onChange={(v) => setMadhab(MADHABS.find((m) => m.key === v)?.key ?? null)}
          onNext={next}
        />
      </View>
    );
  }

  if (step === 'health') {
    return (
      <View style={[styles.flex, { backgroundColor: colors.card }, pad]}>
        <View style={styles.healthTop}>
          <Rich text={t('onb.health.title')} style={styles.slideTitle} />
          <Text style={styles.slideText}>{t('onb.health.text')}</Text>
        </View>
        <View style={[styles.flex, styles.center]}>
          <HealthOrbit />
        </View>
        <PillButton title={t('common.continue')} onPress={next} />
      </View>
    );
  }

  if (step.startsWith('q:')) {
    const q = QUESTIONS.find((x) => `q:${x.id}` === step)!;
    return (
      <View style={[styles.flex, { backgroundColor: colors.card }, pad]}>
        {header(true)}
        <QuestionView
          q={q}
          value={answers[q.id]}
          onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
          onNext={next}
        />
      </View>
    );
  }

  if (step === 'lastPeriod') {
    return (
      <View style={[styles.form, pad]}>
        {header(false)}
        <Text style={styles.q}>{t('onb.lastPeriod.title')}</Text>
        <Card>
          <View style={styles.monthNav}>
            <Pressable
              onPress={() => setYm(({ y, m }) => ({ y: m === 0 ? y - 1 : y, m: (m + 11) % 12 }))}
              hitSlop={12}
              accessibilityLabel={t('common.prevMonth')}
            >
              <Ionicons name="chevron-back" size={22} color={colors.primaryDark} />
            </Pressable>
            <Text style={styles.month}>{formatMonthYear(ym.y, ym.m)}</Text>
            <Pressable
              onPress={() => setYm(({ y, m }) => ({ y: m === 11 ? y + 1 : y, m: (m + 1) % 12 }))}
              hitSlop={12}
              accessibilityLabel={t('common.nextMonth')}
            >
              <Ionicons name="chevron-forward" size={22} color={colors.primaryDark} />
            </Pressable>
          </View>
          <MonthGrid
            year={ym.y}
            month={ym.m}
            onPressDay={setLastStart}
            isDisabled={(iso) => iso > today || diffDays(today, iso) > 90}
            renderDay={(iso, day) => (
              <DayCircle day={day} kind={iso === lastStart ? 'period' : 'none'} isToday={iso === today} />
            )}
          />
        </Card>
        <View style={styles.flex} />
        <PillButton
          title={lastStart ? t('onb.lastPeriod.nextDate', { date: formatDayMonth(lastStart) }) : t('common.next')}
          onPress={() => lastStart && next()}
          disabled={!lastStart}
        />
        <Button
          title={t('onb.lastPeriod.dontRemember')}
          variant="ghost"
          onPress={() => {
            setLastStart(null);
            next();
          }}
        />
      </View>
    );
  }

  if (step === 'cycleLength' || step === 'periodLength') {
    const isCycle = step === 'cycleLength';
    return (
      <View style={[styles.form, pad]}>
        {header(false)}
        <Text style={styles.q}>{isCycle ? t('onb.cycle.title') : t('onb.period.title')}</Text>
        <Text style={styles.sub}>
          {isCycle ? t('onb.cycle.sub') : t('onb.period.sub')}
        </Text>
        <Card style={{ paddingVertical: 32 }}>
          {isCycle ? (
            <Stepper value={cycleLength} min={21} max={45} suffix={tn('unit.daysLabel', cycleLength)} onChange={setCycle} />
          ) : (
            <Stepper value={periodLength} min={2} max={10} suffix={tn('unit.daysLabel', periodLength)} onChange={setPeriod} />
          )}
        </Card>
        <View style={styles.flex} />
        <PillButton title={t('common.next')} onPress={next} />
        {isCycle && (
          <Button
            title={t('onb.cycle.dontKnow')}
            variant="ghost"
            onPress={() => {
              setCycle(28);
              next();
            }}
          />
        )}
      </View>
    );
  }

  if (step === 'height' || step === 'weight') {
    const isHeight = step === 'height';
    return (
      <View style={[styles.flex, { backgroundColor: colors.card }, pad]}>
        {header(true)}
        <Text style={[styles.qCenter, { marginTop: 24 }]}>{isHeight ? t('onb.height.title') : t('onb.weight.title')}</Text>
        <View style={styles.valueBox}>
          <Text style={styles.valueBig}>
            {isHeight ? height : `${weight}${t('unit.decimalSeparator')}${weightDec}`}
            <Text style={styles.valueUnit}> {isHeight ? t('unit.cm') : t('unit.kg')}</Text>
          </Text>
        </View>
        <View style={styles.flex} />
        <View style={styles.wheels}>
          {isHeight ? (
            <WheelPicker values={HEIGHTS} value={height} onChange={setHeight} width={110} />
          ) : (
            <>
              <WheelPicker values={WEIGHTS} value={weight} onChange={setWeight} width={100} />
              <Text style={styles.wheelSep}>{t('unit.decimalSeparator')}</Text>
              <WheelPicker values={DECIMALS} value={weightDec} onChange={setWeightDec} width={80} />
            </>
          )}
          <Text style={styles.wheelUnit}>{isHeight ? t('unit.cm') : t('unit.kg')}</Text>
        </View>
        <PillButton
          title={t('common.continue')}
          onPress={() => {
            const s = { ...saved, [isHeight ? 'height' : 'weight']: true };
            setSaved(s);
            advance(s);
          }}
        />
      </View>
    );
  }

  if (step === 'benefits') {
    const items = [t('onb.benefits.1'), t('onb.benefits.2'), t('onb.benefits.3'), t('onb.benefits.4')];
    return (
      <View style={[styles.flex, { backgroundColor: colors.card }, pad]}>
        <View style={[styles.center, { flex: 1 }]}>
          <View style={styles.benefitArt}>
            <Hilola mood="support" height={250} />
            {(['calendar', 'heart', 'stats-chart', 'moon'] as const).map((ic, k) => (
              <View key={ic} style={[styles.benefitBadge, BADGE_POS[k]]}>
                <Ionicons name={ic} size={20} color={colors.primary} />
              </View>
            ))}
          </View>
        </View>
        <Text style={[styles.qCenter, { marginBottom: 20 }]}>{t('onb.benefits.title')}</Text>
        {items.map((it) => (
          <View key={it} style={styles.benefit}>
            <View style={styles.check}>
              <Ionicons name="checkmark" size={18} color={colors.white} />
            </View>
            <Text style={styles.benefitText}>{it}</Text>
          </View>
        ))}
        <View style={{ height: 24 }} />
        <PillButton title={t('common.continue')} onPress={next} />
      </View>
    );
  }

  return <GoalStep onDone={finish} insetsTop={insets.top} />;
}

const BADGE_POS = [
  { top: 0, left: 10 },
  { top: 10, right: 0 },
  { bottom: 10, left: 0 },
  { bottom: 0, right: 14 },
];

function QuestionView({
  q,
  value,
  onChange,
  onNext,
}: {
  q: Question;
  value: string | string[] | undefined;
  onChange: (v: string | string[]) => void;
  onNext: () => void;
}) {
  const selected = q.multi ? ((value as string[]) ?? []) : value ? [value as string] : [];

  const press = (o: Option) => {
    if (!q.multi) {
      onChange(o.id);
      setTimeout(onNext, 250);
      return;
    }
    const exclusive = q.options.filter((x) => x.exclusive).map((x) => x.id);
    let nextSel: string[];
    if (selected.includes(o.id)) nextSel = selected.filter((x) => x !== o.id);
    else if (o.exclusive) nextSel = [o.id];
    else nextSel = [...selected.filter((x) => !exclusive.includes(x)), o.id];
    onChange(nextSel);
  };

  return (
    <>
      <ScrollView style={styles.flex} contentContainerStyle={{ paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.fact}>{t(q.fact)}</Text>
        <Text style={styles.qCenter}>{t(q.title)}</Text>
        {q.subtitle && <Text style={styles.qSub}>{t(q.subtitle)}</Text>}
        <View style={{ height: 24 }} />
        {q.options.map((o) => {
          const on = selected.includes(o.id);
          return (
            <Pressable
              key={o.id}
              onPress={() => press(o)}
              style={[styles.option, on && styles.optionOn]}
              accessibilityRole={q.multi ? 'checkbox' : 'radio'}
              accessibilityState={{ checked: on }}
            >
              <View style={styles.optionRow}>
                <Text style={[styles.optionText, on && { color: colors.white }]}>{t(o.label)}</Text>
                {q.multi && (
                  <View style={[styles.radio, on && styles.radioOn]}>
                    {on && <Ionicons name="checkmark" size={16} color={colors.primary} />}
                  </View>
                )}
              </View>
              {on && o.hint && <Text style={styles.optionHint}>{t(o.hint)}</Text>}
            </Pressable>
          );
        })}
      </ScrollView>
      {q.multi && <PillButton title={t('common.next')} onPress={onNext} />}
    </>
  );
}

/** Финальный шаг: удерживать логотип, пока круг не заполнит экран. */
function GoalStep({ onDone, insetsTop }: { onDone: () => void; insetsTop: number }) {
  const progress = useRef(new Animated.Value(0)).current;
  const anim = useRef<Animated.CompositeAnimation | null>(null);
  const doneRef = useRef(false);
  const [done, setDone] = useState(false);

  const complete = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    setTimeout(onDone, 1500);
  };
  const start = () => {
    anim.current = Animated.timing(progress, {
      toValue: 1,
      duration: 1500,
      easing: Easing.in(Easing.quad),
      useNativeDriver: false,
    });
    anim.current.start(({ finished }) => finished && complete());
  };
  const cancel = () => {
    if (doneRef.current) return;
    anim.current?.stop();
    Animated.timing(progress, { toValue: 0, duration: 250, useNativeDriver: false }).start();
  };

  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 9] });
  const glow = progress.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0.25, 0.9, 1] });

  return (
    <View style={[styles.flex, styles.goal, { paddingTop: insetsTop + 40 }]}>
      <Text style={styles.qCenter}>{t('onb.goal.title')}</Text>
      <Text style={styles.goalText}>{t('onb.goal.text')}</Text>
      <View style={styles.goalCenter}>
        <Animated.View style={[styles.goalCircle, { opacity: glow, transform: [{ scale }] }]} />
        <Pressable
          onPressIn={start}
          onPressOut={cancel}
          accessibilityRole="button"
          accessibilityLabel={t('onb.goal.a11y')}
          accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={complete}
        >
          <Image source={logo} style={styles.goalLogo} />
        </Pressable>
      </View>
      <Text style={styles.goalHint}>{t('onb.goal.hint')}</Text>
      {done && (
        <View style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: colors.primary }]}>
          <Text style={styles.almost}>{t('onb.goal.almost')}</Text>
          <Hilola mood="joy" height={260} />
        </View>
      )}
    </View>
  );
}

function PillButton({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.pill, disabled && { opacity: 0.4 }, pressed && { opacity: 0.85 }]}
      accessibilityRole="button"
    >
      <Text style={styles.pillText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  welcome: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', paddingHorizontal: 28 },
  bigLogo: { width: 140, height: 140, borderRadius: 36, marginBottom: 28 },
  welcomeTitle: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center' },
  welcomeText: { fontSize: 16, color: colors.textMuted, textAlign: 'center', lineHeight: 23, marginTop: 12 },
  private: { fontSize: 13, color: colors.textMuted, marginTop: 14 },
  langTitle: { fontSize: 20, fontWeight: '800', color: colors.text, textAlign: 'center', marginTop: 6 },
  langBtn: {
    alignSelf: 'stretch',
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.primary,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  langBtnText: { fontSize: 18, fontWeight: '700', color: colors.primary },

  slideArt: { flex: 1.05, alignItems: 'center', justifyContent: 'flex-end', backgroundColor: colors.primaryFaint, overflow: 'hidden' },
  slideBody: { flex: 1, paddingHorizontal: 24, paddingTop: 28 },
  slideTitle: { fontSize: 27, lineHeight: 34, fontWeight: '800', color: colors.text, textAlign: 'center' },
  slideText: { fontSize: 16, lineHeight: 23, color: colors.textMuted, textAlign: 'center', marginTop: 14 },
  healthTop: { paddingHorizontal: 24, paddingTop: 24 },

  pill: {
    alignSelf: 'center',
    minWidth: 200,
    height: 54,
    paddingHorizontal: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: { color: colors.white, fontSize: 18, fontWeight: '700' },

  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, marginBottom: 8 },
  progressTrack: { flex: 1, flexDirection: 'row', height: 4, borderRadius: 2, backgroundColor: colors.border },
  progressFill: { backgroundColor: colors.primary, borderRadius: 2 },
  skip: { fontSize: 16, color: colors.textMuted, width: 92, textAlign: 'right' },

  form: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
  q: { fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 8, marginTop: 16 },
  sub: { fontSize: 15, color: colors.textMuted, marginBottom: 20, lineHeight: 21 },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  month: { fontSize: 17, fontWeight: '700', color: colors.text },

  fact: { fontSize: 15, lineHeight: 21, color: colors.textMuted, textAlign: 'center', marginTop: 24, marginBottom: 16, paddingHorizontal: 20 },
  qCenter: { fontSize: 25, lineHeight: 31, fontWeight: '800', color: colors.text, textAlign: 'center', paddingHorizontal: 20 },
  qSub: { fontSize: 15, color: colors.textMuted, textAlign: 'center', marginTop: 10 },
  option: {
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: radius.m,
    backgroundColor: '#F6F1F3',
  },
  optionOn: { backgroundColor: colors.primary },
  optionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  optionText: { fontSize: 17, color: colors.text, flex: 1 },
  optionHint: { fontSize: 14, lineHeight: 20, color: colors.white, marginTop: 10, opacity: 0.95 },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#BFAFB6',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  radioOn: { backgroundColor: colors.white, borderColor: colors.white },

  valueBox: {
    marginHorizontal: 16,
    marginTop: 40,
    paddingVertical: 18,
    borderRadius: radius.m,
    backgroundColor: '#F6F1F3',
    alignItems: 'center',
  },
  valueBig: { fontSize: 44, fontWeight: '800', color: colors.text },
  valueUnit: { fontSize: 28 },
  wheels: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  wheelSep: { fontSize: 32, fontWeight: '800', color: colors.text, marginHorizontal: 6 },
  wheelUnit: { fontSize: 28, fontWeight: '800', color: colors.text, marginLeft: 12 },

  benefitArt: { width: 280, height: 260, alignItems: 'center', justifyContent: 'center' },
  scene: { width: 340, height: 320 },
  sceneHilola: { position: 'absolute', bottom: 0, left: -6 },
  sceneCard: { position: 'absolute', top: 0, right: -40, transform: [{ scale: 0.72 }] },
  bubble: {
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 12,
    marginBottom: 6,
    maxWidth: 300,
    ...{ shadowColor: '#C91D5C', shadowOpacity: 0.1, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  },
  bubbleText: { fontSize: 17, fontWeight: '800', color: colors.text, textAlign: 'center' },
  bubbleSub: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginTop: 4, lineHeight: 19 },
  bubbleTail: {
    position: 'absolute',
    bottom: -8,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -8,
    width: 16,
    height: 16,
    backgroundColor: colors.card,
    transform: [{ rotate: '45deg' }],
  },
  benefitBadge: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 24, marginBottom: 14 },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitText: { flex: 1, fontSize: 16, color: colors.text },

  goal: { backgroundColor: colors.primaryFaint, alignItems: 'center', overflow: 'hidden' },
  goalText: { fontSize: 17, lineHeight: 24, color: colors.text, textAlign: 'center', marginTop: 12, paddingHorizontal: 28 },
  goalCenter: { height: 320, width: '100%', alignItems: 'center', justifyContent: 'center' },
  goalCircle: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: colors.primary },
  goalLogo: { width: 140, height: 140, borderRadius: 70 },
  goalHint: { fontSize: 17, fontWeight: '700', color: colors.primary, textAlign: 'center', paddingHorizontal: 32 },
  almost: { fontSize: 22, fontWeight: '800', color: colors.white, marginBottom: 20 },
});
