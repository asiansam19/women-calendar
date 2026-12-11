import { ISO, addDays, diffDays } from './dates';

export interface Settings {
  cycleLength: number; // средняя длина цикла, дней
  periodLength: number; // средняя длина месячных, дней
}

export interface Range {
  start: ISO;
  end: ISO;
}

export const MIN_CYCLE = 18;
export const MAX_CYCLE = 60;

/** Склеивает отмеченные дни месячных в периоды (пропуск в один день не разрывает период). */
export function groupPeriods(days: ISO[]): Range[] {
  const sorted = Array.from(new Set(days)).sort();
  const res: Range[] = [];
  for (const d of sorted) {
    const last = res[res.length - 1];
    if (last && diffDays(d, last.end) <= 2) last.end = d;
    else res.push({ start: d, end: d });
  }
  return res;
}

const average = (a: number[]) => Math.round(a.reduce((s, x) => s + x, 0) / a.length);

const expand = (r: Range, into: Set<ISO>) => {
  for (let d = r.start; d <= r.end; d = addDays(d, 1)) into.add(d);
};

export interface Forecast {
  hasData: boolean;
  cycleLength: number;
  periodLength: number;
  periods: Range[]; // отмеченные периоды, по возрастанию
  cycleHistory: { start: ISO; length: number; periodLength: number }[];
  lastStart: ISO | null;
  cycleDay: number | null; // день цикла сегодня, с 1
  periodDay: number | null; // день месячных сегодня, если идут
  nextStart: ISO | null;
  daysUntilNext: number | null;
  lateBy: number; // задержка, дней
  ovulation: ISO | null; // ближайшая овуляция текущего цикла
  fertile: Range | null; // фертильное окно текущего цикла
  // Множества для быстрой раскраски календаря
  periodSet: Set<ISO>;
  predictedSet: Set<ISO>;
  fertileSet: Set<ISO>;
  ovulationSet: Set<ISO>;
}

export function buildForecast(periodDays: ISO[], settings: Settings, now: ISO, cycles = 12): Forecast {
  const periods = groupPeriods(periodDays);
  const periodSet = new Set(periodDays);
  const predictedSet = new Set<ISO>();
  const fertileSet = new Set<ISO>();
  const ovulationSet = new Set<ISO>();

  // Средние значения по последним 6 циклам, пока данных мало — из настроек
  const lengths: number[] = [];
  const cycleHistory: Forecast['cycleHistory'] = [];
  for (let i = 1; i < periods.length; i++) {
    const l = diffDays(periods[i].start, periods[i - 1].start);
    if (l >= MIN_CYCLE && l <= MAX_CYCLE) lengths.push(l);
    cycleHistory.push({
      start: periods[i - 1].start,
      length: l,
      periodLength: diffDays(periods[i - 1].end, periods[i - 1].start) + 1,
    });
  }
  const finished = periods.filter((p) => p.end < now).map((p) => diffDays(p.end, p.start) + 1);
  const cycleLength = lengths.length ? average(lengths.slice(-6)) : settings.cycleLength;
  const periodLength = finished.length ? average(finished.slice(-6)) : settings.periodLength;

  const past = periods.filter((p) => p.start <= now);
  const last = past[past.length - 1];

  const base: Forecast = {
    hasData: !!last,
    cycleLength,
    periodLength,
    periods,
    cycleHistory: cycleHistory.reverse(),
    lastStart: null,
    cycleDay: null,
    periodDay: null,
    nextStart: null,
    daysUntilNext: null,
    lateBy: 0,
    ovulation: null,
    fertile: null,
    periodSet,
    predictedSet,
    fertileSet,
    ovulationSet,
  };
  if (!last) return base;

  const cycleDay = diffDays(now, last.start) + 1;
  const inPeriod = now >= last.start && now <= last.end;
  const expected = addDays(last.start, cycleLength);
  const lateBy = !inPeriod && now > expected ? diffDays(now, expected) : 0;
  // При задержке прогноз сдвигается на сегодня
  const first = lateBy > 0 ? now : expected;

  const starts: ISO[] = [last.start];
  for (let i = 0; i < cycles; i++) {
    const s = addDays(first, i * cycleLength);
    const r = { start: s, end: addDays(s, periodLength - 1) };
    starts.push(s);
    let overlapsLogged = false;
    for (let d = r.start; d <= r.end; d = addDays(d, 1)) if (periodSet.has(d)) overlapsLogged = true;
    if (!overlapsLogged) expand(r, predictedSet);
  }

  let ovulation: ISO | null = null;
  let fertile: Range | null = null;
  for (let i = 0; i < starts.length - 1; i++) {
    const ov = addDays(starts[i + 1], -14);
    if (ov <= starts[i]) continue;
    const win = { start: addDays(ov, -5), end: addDays(ov, 1) };
    if (win.start <= starts[i]) win.start = addDays(starts[i], 1);
    ovulationSet.add(ov);
    expand(win, fertileSet);
    if (i === 0) {
      ovulation = ov;
      fertile = win;
    }
  }

  return {
    ...base,
    lastStart: last.start,
    cycleDay,
    periodDay: inPeriod ? cycleDay : null,
    nextStart: first,
    daysUntilNext: diffDays(first, now),
    lateBy,
    ovulation,
    fertile,
  };
}

export type DayKind = 'period' | 'predicted' | 'ovulation' | 'fertile' | 'none';

export function dayKind(iso: ISO, f: Forecast): DayKind {
  if (f.periodSet.has(iso)) return 'period';
  if (f.predictedSet.has(iso)) return 'predicted';
  if (f.ovulationSet.has(iso)) return 'ovulation';
  if (f.fertileSet.has(iso)) return 'fertile';
  return 'none';
}
