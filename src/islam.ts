import type { Forecast } from './cycle';
import { ISO, addDays, daysWord, diffDays } from './dates';
import { t } from './i18n';
import { ramadanOf, toHijri } from './hijri';

export type Madhab = 'hanafi' | 'shafii' | 'maliki' | 'hanbali';

/** Названия мазхабов — в словаре: madhab.<key> и madhab.<key>.dative. */
export const MADHABS: { key: Madhab; maxHayd: number }[] = [
  { key: 'hanafi', maxHayd: 10 },
  { key: 'shafii', maxHayd: 15 },
  { key: 'maliki', maxHayd: 15 },
  { key: 'hanbali', maxHayd: 15 },
];

export const madhabInfo = (m?: Madhab | null) => MADHABS.find((x) => x.key === m) ?? null;

export const fastDays = daysWord;

/** Ближайший Рамадан: текущий (если идёт) или следующий. */
export function currentOrNextRamadan(today: ISO) {
  const h = toHijri(today);
  let r = ramadanOf(h.y);
  if (today > r.end) r = ramadanOf(h.y + 1);
  return r;
}

const countIn = (set: Set<ISO>, from: ISO, to: ISO) => {
  let n = 0;
  for (let d = from; d <= to; d = addDays(d, 1)) if (set.has(d)) n++;
  return n;
};

/** Дни хайда, пришедшиеся на Рамаданы за последние годы, — их нужно восполнить. */
export function qadaOwed(f: Forecast, today: ISO, years = 3) {
  const h = toHijri(today);
  let total = 0;
  for (let y = h.y - years; y <= h.y; y++) {
    const r = ramadanOf(y);
    if (r.start > today) continue;
    total += countIn(f.periodSet, r.start, r.end < today ? r.end : today);
  }
  return total;
}

export interface IslamCard {
  image: 'rest' | 'thinking' | 'reminder' | 'joy' | 'support';
  title: string;
  text: string;
  action?: 'ghusl';
}

/** Главная подсказка про намаз и пост на сегодня (или null, если сказать нечего). */
export function islamCard(
  f: Forecast,
  today: ISO,
  madhab: Madhab | null | undefined,
  ghuslDone: ISO[],
): IslamCard | null {
  const info = madhabInfo(madhab);
  const max = info?.maxHayd ?? 10;
  const ramadan = currentOrNextRamadan(today);
  const inRamadan = today >= ramadan.start && today <= ramadan.end;

  if (f.periodDay != null) {
    if (f.periodDay > max) {
      return {
        image: 'thinking',
        title: t('islam.istihada.title', { days: daysWord(max) }),
        text: info
          ? t('islam.istihada.textMadhab', { madhab: t(`madhab.${info.key}.dative`), max })
          : t('islam.istihada.textNone'),
      };
    }
    return {
      image: 'rest',
      title: t('islam.hayd.title', { n: f.periodDay }),
      text: t('islam.hayd.text') + (inRamadan ? t('islam.hayd.ramadan') : ''),
    };
  }

  // Хайд закончился недавно — напомнить о гусле
  const last = f.periods.filter((p) => p.end < today).pop();
  if (last && diffDays(today, last.end) <= 3 && !ghuslDone.includes(last.start)) {
    return {
      image: 'reminder',
      title: t('islam.ghusl.title'),
      text: t('islam.ghusl.text'),
      action: 'ghusl',
    };
  }

  if (inRamadan) {
    const day = diffDays(today, ramadan.start) + 1;
    const missed = countIn(f.periodSet, ramadan.start, today);
    return {
      image: 'joy',
      title: t('islam.ramadan.title', { n: day }),
      text: missed ? t('islam.ramadan.missed', { days: daysWord(missed) }) : t('islam.ramadan.none'),
    };
  }

  const until = diffDays(ramadan.start, today);
  if (until <= 45) {
    const predicted = countIn(f.predictedSet, ramadan.start, ramadan.end) + countIn(f.periodSet, ramadan.start, ramadan.end);
    return {
      image: 'support',
      title: t('islam.before.title', { days: daysWord(until) }),
      text: predicted ? t('islam.before.predicted', { days: daysWord(predicted) }) : t('islam.before.clear'),
    };
  }

  return null;
}
