/**
 * Хилола — виртуальная помощница в чате.
 *
 * Сейчас она отвечает сама, на телефоне: понимает вопрос по ключевым словам
 * (их списки — в словаре, ключи chat.kw.*, свои для каждого языка) и собирает
 * ответ из данных приложения: прогноз цикла, правила хайда по мазхабу, гусль,
 * восполнение постов, советы по фазе.
 *
 * Чтобы подключить настоящий ИИ, нужен сервер (ключ ИИ нельзя хранить в приложении).
 * Тогда для вопросов, которые detectIntent не узнал ('unknown'), экран чата
 * может отправлять текст на сервер — остальной код менять не придётся.
 */
import type { Forecast } from './cycle';
import { ISO, addDays, daysWord, formatDayMonth } from './dates';
import { Key, t } from './i18n';
import { islamCard, madhabInfo, qadaOwed } from './islam';
import type { IslamData, Profile } from './store';
import { getPhase, personalTips } from './tips';

export type Intent =
  | 'cycle'
  | 'next'
  | 'ovulation'
  | 'ibadah'
  | 'ghusl'
  | 'qada'
  | 'feel'
  | 'start'
  | 'end'
  | 'thanks'
  | 'hello'
  | 'unknown';

/** Готовые вопросы-подсказки под чатом, в этом порядке. */
export const SUGGESTIONS: Intent[] = ['cycle', 'next', 'ibadah', 'ghusl', 'qada', 'feel', 'ovulation'];

/** Кнопка-действие под ответом Хилолы. */
export type ChatAction = 'start' | 'end' | 'log';

export interface Reply {
  text: string;
  actions?: ChatAction[];
}

export interface Ctx {
  f: Forecast;
  today: ISO;
  islam: IslamData;
  profile: Profile;
}

// Порядок важен: «когда гусль» — это про гусль, а не про «когда месячные»
const ORDER: Exclude<Intent, 'unknown'>[] = [
  'start',
  'end',
  'ghusl',
  'qada',
  'ibadah',
  'ovulation',
  'feel',
  'next',
  'cycle',
  'thanks',
  'hello',
];

/** Понять, о чём вопрос, по ключевым словам текущего языка. */
export function detectIntent(text: string): Intent {
  const s = text.toLowerCase().replace(/ё/g, 'е');
  for (const intent of ORDER) {
    const words = t(`chat.kw.${intent}` as Key)
      .split(',')
      .map((w) => w.trim().toLowerCase())
      .filter(Boolean);
    if (words.some((w) => s.includes(w))) return intent;
  }
  return 'unknown';
}

/** Ответ Хилолы на вопрос. */
export function reply(intent: Intent, { f, today, islam, profile }: Ctx): Reply {
  const noData: Reply = { text: t('chat.a.noData'), actions: ['start'] };
  const inPeriod = f.periodDay != null;
  const phaseKey = getPhase(f, today);
  const phaseName = phaseKey ? t(`phase.${phaseKey}.name`) : '';

  switch (intent) {
    case 'cycle': {
      if (!f.hasData) return noData;
      if (inPeriod) return periodNow(f, today);
      if (f.lateBy > 0) return { text: t('chat.a.late', { days: daysWord(f.lateBy) }), actions: ['start'] };
      return {
        text: t('chat.a.cycle', {
          day: f.cycleDay ?? 1,
          phase: phaseName,
          date: formatDayMonth(f.nextStart!),
          days: daysWord(f.daysUntilNext ?? 0),
        }),
      };
    }

    case 'next': {
      if (!f.hasData) return noData;
      if (inPeriod) return periodNow(f, today);
      if (f.lateBy > 0) return { text: t('chat.a.late', { days: daysWord(f.lateBy) }), actions: ['start'] };
      if (f.daysUntilNext === 0) return { text: t('chat.a.nextToday'), actions: ['start'] };
      return { text: t('chat.a.next', { date: formatDayMonth(f.nextStart!), days: daysWord(f.daysUntilNext ?? 0) }) };
    }

    case 'ovulation': {
      if (!f.hasData) return noData;
      if (f.ovulation && f.ovulation >= today && f.fertile) {
        return {
          text: t('chat.a.ovulation', {
            date: formatDayMonth(f.ovulation),
            from: formatDayMonth(f.fertile.start),
            to: formatDayMonth(f.fertile.end),
          }),
        };
      }
      return { text: t('chat.a.ovulationPassed') };
    }

    case 'ibadah': {
      const card = islamCard(f, today, islam.madhab, islam.ghuslDone);
      if (inPeriod && card) return { text: `${card.title}. ${card.text}` };
      const base = t('chat.a.ibadahClean');
      return { text: card ? `${base}\n\n${card.title}. ${card.text}` : base };
    }

    case 'ghusl': {
      if (inPeriod) {
        const max = madhabInfo(islam.madhab)?.maxHayd ?? 10;
        const run = f.periods[f.periods.length - 1];
        // Конец хайда по отметкам, но не позже предела мазхаба
        const end = run ? (run.end < addDays(run.start, max - 1) ? run.end : addDays(run.start, max - 1)) : today;
        return { text: t('chat.a.ghuslNow', { date: formatDayMonth(end) }) };
      }
      const card = islamCard(f, today, islam.madhab, islam.ghuslDone);
      if (card?.action === 'ghusl') return { text: `${card.title}. ${card.text}` };
      return { text: t('chat.a.ghuslRule') };
    }

    case 'qada': {
      const owed = qadaOwed(f, today);
      if (!owed) return { text: t('chat.a.qadaNone') };
      const left = Math.max(0, owed - islam.qadaDone);
      if (!left) return { text: t('chat.a.qadaDone') };
      return { text: t('chat.a.qada', { days: daysWord(left), done: Math.min(islam.qadaDone, owed), owed }) };
    }

    case 'feel': {
      if (!phaseKey) return { text: t('chat.a.feelNoData'), actions: ['log'] };
      const tips = personalTips(profile, f, today).slice(0, 2);
      const extra = tips.map((tp) => `• ${tp.title}: ${tp.text}`).join('\n');
      return {
        text: `${phaseName}. ${t(`phase.${phaseKey}.tip`)}` + (extra ? `\n\n${extra}` : ''),
        actions: ['log'],
      };
    }

    case 'start':
      if (inPeriod) return { text: t('chat.a.alreadyIn', { n: f.periodDay! }) };
      return { text: t('chat.a.confirmStart'), actions: ['start'] };

    case 'end':
      if (!inPeriod) return { text: t('chat.a.notIn'), actions: ['start'] };
      return { text: t('chat.a.confirmEnd'), actions: ['end'] };

    case 'thanks':
      return { text: t('chat.a.thanks') };

    case 'hello':
      return { text: t('chat.a.hello') };

    default:
      return { text: t('chat.a.unknown') };
  }
}

function periodNow(f: Forecast, today: ISO): Reply {
  const run = f.periods[f.periods.length - 1];
  return {
    text: t('chat.a.inPeriod', { n: f.periodDay!, date: formatDayMonth(run?.end ?? today) }),
    actions: ['end'],
  };
}
