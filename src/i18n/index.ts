import { en } from './en';
import { Plural, ru } from './ru';
import { uz } from './uz';

/**
 * Переводы. Все тексты — в ./ru.ts (там же пояснения к каждому).
 *
 * Как добавить язык:
 *  1. `npm run i18n:export` → i18n/strings.csv, отдать переводчику.
 *  2. Создать src/i18n/<код>.ts:  export const xx: FullTranslation = { 'tab.today': '…', … }
 *     (тип FullTranslation сам подскажет, какие ключи пропущены).
 *  3. Добавить его в TRANSLATIONS и LANGUAGES ниже.
 */
export type Key = keyof typeof ru;
export type { Plural };
export type Translation = Partial<Record<Key, string | Plural>>;
export type FullTranslation = Record<Key, string | Plural>;
type Vars = Record<string, string | number>;

const TRANSLATIONS: Record<string, Translation> = { uz, en };

/** Языки на экране выбора. Названия — на самих языках, их не переводят. */
export const LANGUAGES = [
  { code: 'uz', name: 'Oʻzbekcha' },
  { code: 'ru', name: 'Русский' },
  { code: 'en', name: 'English' },
] as const;
export type Lang = (typeof LANGUAGES)[number]['code'];

let lang = 'ru';
export const language = () => lang;
export const setLanguage = (code: string) => {
  lang = code;
};

const rawIn = (code: string, key: Key): string | Plural => TRANSLATIONS[code]?.[key] ?? ru[key][0];
const raw = (key: Key) => rawIn(lang, key);

/** Текст на конкретном языке, независимо от выбранного (для экрана выбора языка). */
export function tIn(code: string, key: Key): string {
  const v = rawIn(code, key);
  return typeof v === 'string' ? v : v.other;
}

const fill = (s: string, vars?: Vars) =>
  vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;

/** Русские правила, если в движке нет Intl.PluralRules. */
const ruCategory = (n: number): keyof Plural => {
  if (!Number.isInteger(n)) return 'other';
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return 'many';
  if (b === 1) return 'one';
  if (b > 1 && b < 5) return 'few';
  return 'many';
};

const category = (n: number): keyof Plural => {
  try {
    return new Intl.PluralRules(lang).select(n) as keyof Plural;
  } catch {
    return lang === 'ru' ? ruCategory(n) : n === 1 ? 'one' : 'other';
  }
};

/** Текст по ключу: t('tab.today'), t('ring.periodDay', { n: 3 }). */
export function t(key: Key, vars?: Vars): string {
  const v = raw(key);
  return fill(typeof v === 'string' ? v : v.other, vars);
}

/** Текст с числом и правильной формой слова: tn('unit.days', 5) → «5 дней». */
export function tn(key: Key, count: number, vars?: Vars): string {
  const v = raw(key);
  const s = typeof v === 'string' ? v : (v[category(count)] ?? v.other);
  return fill(s, { count, ...vars });
}

/** Для ключей, собранных из частей (`symptom.${id}`): если такого нет — вернёт сам id. */
export function tKey(key: string, fallback = key): string {
  return key in ru ? t(key as Key) : fallback;
}
