import { ISO, fromISO, toISO } from './dates';
import { Key, t } from './i18n';

/**
 * Исламский (хиджри) календарь по табличному (гражданскому) алгоритму.
 * Расхождение с местным календарём, где месяц начинают по наблюдению луны,
 * обычно 1–2 дня — поэтому в интерфейсе даты помечаются как примерные.
 */
export interface HijriDate {
  y: number;
  m: number; // 1–12
  d: number;
}


const EPOCH = 1948439.5;

const gregorianToJD = (y: number, m: number, d: number) => {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return (
    d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045 - 0.5
  );
};

const jdToGregorian = (jd: number) => {
  const z = Math.floor(jd + 0.5);
  const a = z + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return new Date(100 * b + d - 4800 + Math.floor(m / 10), m + 3 - 12 * Math.floor(m / 10) - 1, e - Math.floor((153 * m + 2) / 5) + 1);
};

const hijriToJD = (y: number, m: number, d: number) =>
  d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + EPOCH - 1;

export function toHijri(iso: ISO): HijriDate {
  const g = fromISO(iso);
  const jd = gregorianToJD(g.getFullYear(), g.getMonth() + 1, g.getDate());
  const y = Math.floor((30 * (jd - EPOCH) + 10646) / 10631);
  const m = Math.min(12, Math.ceil((jd - (29 + hijriToJD(y, 1, 1))) / 29.5) + 1);
  const d = Math.round(jd - hijriToJD(y, m, 1)) + 1;
  return { y, m, d };
}

export const fromHijri = (y: number, m: number, d: number): ISO => toISO(jdToGregorian(hijriToJD(y, m, d)));

/** «1 раджаба 1448 г. х.» */
export const formatHijri = (iso: ISO) => {
  const h = toHijri(iso);
  return t('hijri.date', { day: h.d, month: t(`hijri.month.${h.m - 1}` as Key), year: h.y });
};

/** Рамадан хиджрийского года y: первый и последний день (в табличном календаре — 30 дней). */
export const ramadanOf = (y: number) => ({ start: fromHijri(y, 9, 1), end: fromHijri(y, 9, 30) });
