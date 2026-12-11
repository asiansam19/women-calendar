import { QUESTIONS } from '../onboarding/questions';
import { ru } from './ru';
import type { Key } from './index';

/**
 * Раньше в данных хранились русские тексты ответов, симптомов и настроений.
 * Теперь храним коды (id), а текст берём из словаря. Эта функция один раз
 * переводит старые сохранённые данные в коды.
 */
const text = (k: Key) => ru[k][0] as string;

const SYMPTOM_IDS = ['cramps', 'headache', 'breast', 'back', 'bloating', 'acne', 'fatigue', 'nausea', 'insomnia', 'cravings'];
const MOOD_IDS = ['calm', 'joy', 'energy', 'irritable', 'anxiety', 'sad', 'swings', 'apathy'];

const byText = (prefix: string, ids: string[]) =>
  Object.fromEntries(ids.map((id) => [text(`${prefix}.${id}` as Key), id]));

const SYMPTOMS = byText('symptom', SYMPTOM_IDS);
const MOODS = byText('mood', MOOD_IDS);

type Log = { symptoms?: string[]; moods?: string[] };
type Stored = { profile?: { answers?: Record<string, string | string[]> }; logs?: Record<string, Log> };

export function migrateTexts<T extends Stored>(data: T): T {
  const answers = data.profile?.answers;
  if (answers) {
    for (const q of QUESTIONS) {
      const map = Object.fromEntries(q.options.map((o) => [text(o.label), o.id]));
      const v = answers[q.id];
      if (Array.isArray(v)) answers[q.id] = v.map((x) => map[x] ?? x);
      else if (typeof v === 'string') answers[q.id] = map[v] ?? v;
    }
  }
  for (const log of Object.values(data.logs ?? {})) {
    if (log.symptoms) log.symptoms = log.symptoms.map((x) => SYMPTOMS[x] ?? x);
    if (log.moods) log.moods = log.moods.map((x) => MOODS[x] ?? x);
  }
  return data;
}
