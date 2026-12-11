import { Ionicons } from '@expo/vector-icons';
import type { Forecast } from './cycle';
import { ISO } from './dates';
import { t } from './i18n';
import type { Profile } from './store';

export type PhaseKey = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

export function getPhase(f: Forecast, today: ISO): PhaseKey | null {
  if (!f.hasData || f.cycleDay == null) return null;
  if (f.periodDay != null) return 'menstrual';
  if (f.fertileSet.has(today) || f.ovulationSet.has(today)) return 'ovulation';
  if (f.ovulation && today < f.ovulation) return 'follicular';
  return 'luteal';
}

export interface Tip {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
}

const has = (v: string | string[] | undefined, item: string) =>
  Array.isArray(v) ? v.includes(item) : v === item;

/**
 * Советы на сегодня по ответам анкеты и фазе цикла.
 * Самые важные — первыми; на экране показываются первые три.
 */
export function personalTips(profile: Profile, f: Forecast, today: ISO): Tip[] {
  const phase = getPhase(f, today);
  if (!phase) return [];
  const a = profile.answers;
  const tips: Tip[] = [];

  const menstrual = phase === 'menstrual';
  const luteal = phase === 'luteal';
  // Последние дни перед месячными
  const soon = luteal && f.daysUntilNext != null && f.daysUntilNext <= 3;

  if (f.lateBy >= 7) {
    tips.push({
      id: 'late',
      icon: 'alert-circle',
      title: t('tip.late.title'),
      text: t('tip.late.text'),
    });
  }

  if (has(a.symptoms, 'cramps') && (menstrual || soon)) {
    tips.push({
      id: 'cramps',
      icon: 'thermometer',
      title: menstrual ? t('tip.cramps.title') : t('tip.crampsSoon.title'),
      text: t('tip.cramps.text'),
    });
  }

  if (has(a.mood, 'pms') && luteal) {
    tips.push({
      id: 'pms',
      icon: 'medkit',
      title: t('tip.pms.title'),
      text: t('tip.pms.text'),
    });
  }

  if (has(a.symptoms, 'headache') && (menstrual || soon)) {
    tips.push({
      id: 'headache',
      icon: 'water',
      title: t('tip.headache.title'),
      text: t('tip.headache.text'),
    });
  }

  if (has(a.symptoms, 'bloating') && luteal) {
    tips.push({
      id: 'bloating',
      icon: 'restaurant',
      title: t('tip.bloating.title'),
      text: t('tip.bloating.text'),
    });
  }

  if (has(a.symptoms, 'breast') && luteal) {
    tips.push({
      id: 'breast',
      icon: 'heart',
      title: t('tip.breast.title'),
      text: t('tip.breast.text'),
    });
  }

  if (has(a.symptoms, 'spotting') && phase === 'ovulation') {
    tips.push({
      id: 'spotting',
      icon: 'ellipse',
      title: t('tip.spotting.title'),
      text: t('tip.spotting.text'),
    });
  }

  if (a.sleep === 'yes' && (luteal || menstrual)) {
    tips.push({
      id: 'sleep',
      icon: 'moon',
      title: t('tip.sleep.title'),
      text: t('tip.sleep.text'),
    });
  }

  if (a.energy === 'yes') {
    tips.push(
      luteal || menstrual
        ? {
            id: 'energy-low',
            icon: 'leaf',
            title: t('tip.energyLow.title'),
            text: t('tip.energyLow.text'),
          }
        : {
            id: 'energy-high',
            icon: 'flash',
            title: t('tip.energyHigh.title'),
            text: t('tip.energyHigh.text'),
          },
    );
  }

  if (a.food === 'yes' && luteal) {
    tips.push({
      id: 'food',
      icon: 'nutrition',
      title: t('tip.food.title'),
      text: t('tip.food.text'),
    });
  }

  if (a.skin === 'yes' && luteal) {
    tips.push({
      id: 'skin',
      icon: 'sparkles',
      title: t('tip.skin.title'),
      text: t('tip.skin.text'),
    });
  }

  const moodItems = Array.isArray(a.mood)
    ? a.mood.filter((m) => m !== 'pms' && m !== 'none')
    : [];
  if (moodItems.length && (luteal || menstrual)) {
    tips.push({
      id: 'mood',
      icon: 'happy',
      title: t('tip.mood.title'),
      text: t('tip.mood.text'),
    });
  }

  if (has(a.goals, 'pregnancy') && phase === 'ovulation') {
    tips.push({
      id: 'conceive',
      icon: 'heart-circle',
      title: t('tip.conceive.title'),
      text: t('tip.conceive.text'),
    });
  }

  return tips;
}
