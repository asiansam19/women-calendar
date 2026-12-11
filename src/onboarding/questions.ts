import type { Key } from '../i18n';

/**
 * Вопросы анкеты. В данных храним id ответа (например 'yes', 'cramps'),
 * а тексты — ключи словаря src/i18n/ru.ts.
 */
export interface Option {
  id: string;
  label: Key;
  hint?: Key; // раскрывается, когда вариант выбран
  exclusive?: boolean; // снимает остальные варианты
}

export interface Question {
  id: string;
  fact: Key; // короткий факт над вопросом
  title: Key;
  subtitle?: Key;
  multi?: boolean;
  options: Option[];
}

const YES_NO: Option[] = [
  { id: 'yes', label: 'answer.yes' },
  { id: 'no', label: 'answer.no' },
  { id: 'unknown', label: 'answer.dontKnow' },
];

export const QUESTIONS: Question[] = [
  { id: 'sleep', fact: 'q.sleep.fact', title: 'q.sleep.title', options: YES_NO },
  {
    id: 'symptoms',
    fact: 'q.symptoms.fact',
    title: 'q.symptoms.title',
    subtitle: 'q.multiHint',
    multi: true,
    options: [
      { id: 'cramps', label: 'q.symptoms.cramps', hint: 'q.symptoms.cramps.hint' },
      { id: 'spotting', label: 'q.symptoms.spotting', hint: 'q.symptoms.spotting.hint' },
      { id: 'bloating', label: 'q.symptoms.bloating', hint: 'q.symptoms.bloating.hint' },
      { id: 'breast', label: 'q.symptoms.breast', hint: 'q.symptoms.breast.hint' },
      { id: 'headache', label: 'q.symptoms.headache', hint: 'q.symptoms.headache.hint' },
      { id: 'none', label: 'q.symptoms.none', exclusive: true },
    ],
  },
  { id: 'skin', fact: 'q.skin.fact', title: 'q.skin.title', options: YES_NO },
  { id: 'energy', fact: 'q.energy.fact', title: 'q.energy.title', options: YES_NO },
  { id: 'food', fact: 'q.food.fact', title: 'q.food.title', options: YES_NO },
  {
    id: 'mood',
    fact: 'q.mood.fact',
    title: 'q.mood.title',
    subtitle: 'q.multiHint',
    multi: true,
    options: [
      { id: 'swings', label: 'q.mood.swings' },
      { id: 'anxiety', label: 'q.mood.anxiety' },
      { id: 'fatigue', label: 'q.mood.fatigue' },
      { id: 'irritable', label: 'q.mood.irritable' },
      { id: 'low', label: 'q.mood.low' },
      { id: 'pms', label: 'q.mood.pms', hint: 'q.mood.pms.hint' },
      { id: 'none', label: 'q.mood.none', exclusive: true },
    ],
  },
  {
    id: 'goals',
    fact: 'q.goals.fact',
    title: 'q.goals.title',
    subtitle: 'q.multiHint',
    multi: true,
    options: [
      { id: 'hayd', label: 'q.goals.hayd', hint: 'q.goals.hayd.hint' },
      { id: 'ghusl', label: 'q.goals.ghusl', hint: 'q.goals.ghusl.hint' },
      { id: 'qada', label: 'q.goals.qada', hint: 'q.goals.qada.hint' },
      { id: 'pregnancy', label: 'q.goals.pregnancy' },
      { id: 'health', label: 'q.goals.health' },
    ],
  },
];
