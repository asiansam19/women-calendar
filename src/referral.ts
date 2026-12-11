/**
 * Приглашения подруг: «пригласи 3 подруги — получи месяц Premium».
 *
 * Сейчас всё хранится на телефоне. Засчитать подругу по-настоящему может только
 * сервер: он видит, что по ссылке с кодом установили приложение и прошли
 * регистрацию. Когда сервер появится, он должен вызывать friendJoined() в сторе
 * (например, при открытии приложения сверять счётчик с сервером).
 */
import { ISO, addDays } from './dates';
import { t } from './i18n';

export const FRIENDS_NEEDED = 3;
export const REWARD_DAYS = 30;

// TODO: заменить на настоящий адрес страницы скачивания, когда он будет.
const INVITE_URL = 'https://example.com/invite/';

export interface Referral {
  code: string; // личный код приглашения
  friends: number; // сколько подруг уже засчитано
  premiumUntil: ISO | null; // до какого дня действует подаренный Premium
}

/** Код из 6 символов без похожих букв и цифр (0/O, 1/I). */
export function newCode() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return s;
}

export const inviteLink = (code: string) => INVITE_URL + code;

export const inviteMessage = (code: string) => t('invite.shareMessage', { link: inviteLink(code), code });

/** Новое состояние после того, как засчитали ещё одну подругу. */
export function addFriend(r: Referral, today: ISO): Referral {
  const friends = r.friends + 1;
  // Каждые 3 подруги — ещё месяц, продлевается от конца текущего Premium
  if (friends % FRIENDS_NEEDED !== 0) return { ...r, friends };
  const from = r.premiumUntil && r.premiumUntil > today ? r.premiumUntil : today;
  return { ...r, friends, premiumUntil: addDays(from, REWARD_DAYS) };
}

export const premiumActive = (r: Referral, today: ISO) => !!r.premiumUntil && r.premiumUntil >= today;
