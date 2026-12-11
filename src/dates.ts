// Даты храним строками 'YYYY-MM-DD' в локальном времени — так нет проблем с часовыми поясами.
import { Key, t, tn } from './i18n';

export type ISO = string;

const pad = (n: number) => String(n).padStart(2, '0');

export const toISO = (d: Date): ISO =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromISO = (s: ISO): Date => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayISO = (): ISO => toISO(new Date());

export const addDays = (s: ISO, n: number): ISO => {
  const d = fromISO(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
};

/** Сколько дней от b до a (a - b). */
export const diffDays = (a: ISO, b: ISO): number =>
  Math.round((fromISO(a).getTime() - fromISO(b).getTime()) / 86400000);

/** Название месяца для заголовка календаря: «Декабрь» (m: 0–11). */
export const monthName = (m: number) => t(`date.month.${m}` as Key);

/** «Декабрь 2026» */
export const formatMonthYear = (y: number, m: number) => t('date.monthYear', { month: monthName(m), year: y });

/** Короткий день недели, понедельник = 0: «Пн». */
export const weekdayShort = (i: number) => t(`date.weekdayShort.${i}` as Key);

/** «11 декабря» */
export const formatDayMonth = (s: ISO) => {
  const d = fromISO(s);
  return t('date.dayMonth', { day: d.getDate(), month: t(`date.monthOf.${d.getMonth()}` as Key) });
};

/** Короткая дата для маленьких карточек: «11 декабря», «Dec 11». */
export const formatDayMonthShort = (s: ISO) => {
  const d = fromISO(s);
  return t('date.dayMonthShort', { day: d.getDate(), month: t(`date.monthShort.${d.getMonth()}` as Key) });
};

/** «11 декабря 2026» */
export const formatDayMonthYear = (s: ISO) =>
  t('date.dayMonthYear', { date: formatDayMonth(s), year: fromISO(s).getFullYear() });

/** «Пятница, 11 декабря» */
export const formatLong = (s: ISO) => {
  const wd = t(`date.weekday.${fromISO(s).getDay()}` as Key);
  return t('date.long', { weekday: wd[0].toUpperCase() + wd.slice(1), date: formatDayMonth(s) });
};

/** Понедельник = 0 … воскресенье = 6 */
export const weekdayIndex = (s: ISO) => (fromISO(s).getDay() + 6) % 7;

/** «5 дней» */
export const daysWord = (n: number) => tn('unit.days', n);
