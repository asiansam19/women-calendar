import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Forecast, Settings, buildForecast, groupPeriods } from './cycle';
import { ISO, addDays, todayISO } from './dates';
import type { Madhab } from './islam';
import { setLanguage } from './i18n';
import { migrateTexts } from './i18n/migrate';
import { Referral, addFriend, newCode } from './referral';

export type Flow = 'spotting' | 'light' | 'medium' | 'heavy';

export interface DayLog {
  flow?: Flow;
  symptoms?: string[];
  moods?: string[];
  note?: string;
}

/** Ответы анкеты при регистрации. */
export interface Profile {
  answers: Record<string, string | string[]>;
  heightCm?: number;
  weightKg?: number;
}

/** Исламские настройки и отметки. */
export interface IslamData {
  madhab: Madhab | null;
  ghuslDone: ISO[]; // первые дни хайда, после которых отмечен гусль
  qadaDone: number; // сколько дней поста уже восполнено
}

interface Data {
  lang: string | null; // язык интерфейса: 'uz' | 'ru' | 'en'
  onboarded: boolean;
  islam: IslamData;
  referral: Referral;
  settings: Settings;
  profile: Profile;
  periodDays: ISO[];
  logs: Record<ISO, DayLog>;
}

const KEY = 'womens-calendar:v1';

const EMPTY: Data = {
  lang: null,
  onboarded: false,
  islam: { madhab: null, ghuslDone: [], qadaDone: 0 },
  referral: { code: '', friends: 0, premiumUntil: null },
  settings: { cycleLength: 28, periodLength: 5 },
  profile: { answers: {} },
  periodDays: [],
  logs: {},
};

interface Store extends Data {
  today: ISO;
  forecast: Forecast;
  completeOnboarding: (lastStart: ISO | null, settings: Settings, profile: Profile, madhab?: Madhab | null) => void;
  setMadhab: (m: Madhab | null) => void;
  markGhusl: (periodStart: ISO) => void;
  setQadaDone: (n: number) => void;
  startPeriod: (iso: ISO) => void;
  endPeriod: (iso: ISO) => void;
  setPeriodDay: (iso: ISO, on: boolean) => void;
  setLog: (iso: ISO, log: DayLog) => void;
  updateSettings: (s: Partial<Settings>) => void;
  updateProfile: (p: Profile) => void;
  reset: () => void;
  setLang: (code: string) => void;
  /** Засчитать приглашённую подругу (вызывать по подтверждению с сервера). */
  friendJoined: () => void;
}

const Ctx = createContext<Store | null>(null);

export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore вне StoreProvider');
  return s;
};

const isEmptyLog = (l: DayLog) =>
  !l.flow && !l.symptoms?.length && !l.moods?.length && !l.note?.trim();

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [today, setToday] = useState(todayISO());

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const d: Data = raw ? migrateTexts({ ...EMPTY, ...JSON.parse(raw) }) : EMPTY;
        // Для старых данных без языка — русский, как было
        const lang = d.lang ?? (d.onboarded ? 'ru' : null);
        if (lang) setLanguage(lang);
        const referral = d.referral.code ? d.referral : { ...d.referral, code: newCode() };
        setData({ ...d, lang, referral });
      })
      .catch(() => setData({ ...EMPTY, referral: { ...EMPTY.referral, code: newCode() } }));
    // Обновляем «сегодня», если приложение открыто через полночь
    const t = setInterval(() => setToday(todayISO()), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (data) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

  const update = useCallback((fn: (d: Data) => Data) => setData((d) => (d ? fn(d) : d)), []);

  const forecast = useMemo(
    () => buildForecast(data?.periodDays ?? [], data?.settings ?? EMPTY.settings, today),
    [data?.periodDays, data?.settings, today],
  );

  const store = useMemo<Store | null>(() => {
    if (!data) return null;
    const markFrom = (days: ISO[], start: ISO, len: number) => {
      const set = new Set(days);
      for (let i = 0; i < len; i++) set.add(addDays(start, i));
      return Array.from(set).sort();
    };
    return {
      ...data,
      today,
      forecast,
      completeOnboarding: (lastStart, settings, profile, madhab = null) =>
        update((d) => ({
          ...d,
          onboarded: true,
          islam: { ...d.islam, madhab },
          settings,
          profile,
          periodDays: lastStart ? markFrom(d.periodDays, lastStart, settings.periodLength) : d.periodDays,
        })),
      startPeriod: (iso) =>
        update((d) => ({ ...d, periodDays: markFrom(d.periodDays, iso, forecast.periodLength) })),
      endPeriod: (iso) =>
        update((d) => {
          const run = groupPeriods(d.periodDays).find((p) => p.start <= iso && p.end >= iso);
          if (!run) return d;
          return { ...d, periodDays: d.periodDays.filter((x) => !(x > iso && x <= run.end)) };
        }),
      setPeriodDay: (iso, on) =>
        update((d) => ({
          ...d,
          periodDays: on
            ? Array.from(new Set([...d.periodDays, iso])).sort()
            : d.periodDays.filter((x) => x !== iso),
        })),
      setLog: (iso, log) =>
        update((d) => {
          const logs = { ...d.logs };
          if (isEmptyLog(log)) delete logs[iso];
          else logs[iso] = log;
          return { ...d, logs };
        }),
      updateSettings: (s) => update((d) => ({ ...d, settings: { ...d.settings, ...s } })),
      updateProfile: (profile) => update((d) => ({ ...d, profile })),
      setMadhab: (madhab) => update((d) => ({ ...d, islam: { ...d.islam, madhab } })),
      markGhusl: (start) =>
        update((d) => ({ ...d, islam: { ...d.islam, ghuslDone: [...d.islam.ghuslDone, start].slice(-24) } })),
      setQadaDone: (n) => update((d) => ({ ...d, islam: { ...d.islam, qadaDone: Math.max(0, n) } })),
      reset: () => setData((d) => ({ ...EMPTY, referral: d?.referral ?? EMPTY.referral })),
      setLang: (lang) => {
        setLanguage(lang);
        update((d) => ({ ...d, lang }));
      },
      friendJoined: () => update((d) => ({ ...d, referral: addFriend(d.referral, today) })),
    };
  }, [data, today, forecast, update]);

  if (!store) return null;
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
