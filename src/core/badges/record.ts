import { isCount, isTime } from "../progress/limits";
import type { Progress } from "../progress/progress";
import { allWins } from "../road/road";
import { BADGES, isEarned, type Badge, type BadgeId } from "./badges";

/** O Daily Five de um dia. */
interface Daily {
  day: number;
  /** Quantas das cinco posições a pessoa acertou sem ajuda. */
  right: number;
}

/** O que guardamos para os badges. Os outros dados deles já estão no resto do progresso. */
export interface BadgeRecord {
  /** Quando cada badge foi ganho. Zero quer dizer que foi antes de o site guardar a data. */
  earned: Partial<Record<BadgeId, number>>;
  /** Os que a pessoa já viu na página. */
  seen: readonly BadgeId[];
  /** Os dias em que ela jogou, em ordem. Veja `dayOf`. */
  days: readonly number[];
  dailies: readonly Daily[];
}

export const EMPTY_BADGES: BadgeRecord = { earned: {}, seen: [], days: [], dailies: [] };

const DAY = 86_400_000;
const LATEST_DAY = 100_000;
/** Além do primeiro dia, que nunca sai: é ele que conta o tempo de casa. */
const MAX_DAYS = 400;
const MAX_DAILIES = 100;
export const DAILY_SIZE = 5;

/** O número do dia no relógio da pessoa. */
export function dayOf(at: number) {
  return Math.floor((at - new Date(at).getTimezoneOffset() * 60_000) / DAY);
}

function trimDays(days: readonly number[]) {
  const sorted = [...new Set(days)].sort((a, b) => a - b);
  return sorted.length <= MAX_DAYS ? sorted : [sorted[0], ...sorted.slice(1 - MAX_DAYS)];
}

/** Uma por dia, a primeira que chegar. */
function trimDailies(dailies: readonly Daily[]) {
  const byDay = new Map<number, Daily>();
  for (const { day, right } of dailies) {
    byDay.set(day, { day, right: Math.max(right, byDay.get(day)?.right ?? 0) });
  }
  return [...byDay.values()].sort((a, b) => a.day - b.day).slice(-MAX_DAILIES);
}

type Kept = Omit<Progress, "badges">;

/**
 * Os dias que dá para saber de um progresso de antes dos badges: os das partidas e respostas que
 * têm data. Não inventa nada, então quem jogou sem deixar data começa a contar agora.
 */
export function daysIn({ games, elements, tactics, form, openings, rivals }: Kept) {
  const dated = [games, elements.games, tactics.attempts, tactics.famous, form, openings, rivals.rivalry];
  return trimDays(dated.flatMap((list) => list.filter(({ at }) => at > 0).map(({ at }) => dayOf(at))));
}

/** Guarda os badges que a pessoa já merece e ainda não tem. */
export function settle<P extends Progress>(progress: P, at = 0): P {
  const { earned } = progress.badges;
  const fresh = BADGES.filter((badge) => earned[badge.id] === undefined && isEarned(progress, badge));
  if (fresh.length === 0) return progress;
  const next = inOrder((id) => earned[id] ?? (fresh.some((badge) => badge.id === id) ? at : undefined));
  return { ...progress, badges: { ...progress.badges, earned: next } };
}

export function playedOn(progress: Progress, at: number): Progress {
  const day = dayOf(at);
  if (progress.badges.days.includes(day)) return progress;
  return { ...progress, badges: { ...progress.badges, days: trimDays([...progress.badges.days, day]) } };
}

/** Marca o dia, se a pessoa jogou, e dá os badges que ela acabou de ganhar. */
export function keepUp(before: Progress, after: Progress, at: number): Progress {
  const played =
    after.games !== before.games ||
    after.elements.games !== before.elements.games ||
    after.tactics !== before.tactics ||
    after.form !== before.form ||
    after.coach !== before.coach ||
    after.openings !== before.openings ||
    allWins(after.road).size > allWins(before.road).size;
  return settle(played ? playedOn(after, at) : after, at);
}

/** Um Daily Five terminado. `date` é o dia do conjunto, como 2027-01-31. */
export function recordDaily(progress: Progress, date: string, right: number): Progress {
  const dailies = trimDailies([...progress.badges.dailies, { day: Date.parse(date) / DAY, right }]);
  return { ...progress, badges: { ...progress.badges, dailies } };
}

export function isNew({ earned, seen }: BadgeRecord, { id }: Badge) {
  return earned[id] !== undefined && !seen.includes(id);
}

export function seeBadges<P extends Progress>(progress: P): P {
  const { badges } = progress;
  if (!BADGES.some((badge) => isNew(badges, badge))) return progress;
  return { ...progress, badges: { ...badges, seen: idsIn((id) => badges.earned[id] !== undefined) } };
}

/** Sempre na ordem da página, para a comparação com a conta não ver diferença onde não há. */
function idsIn(has: (id: BadgeId) => boolean) {
  return BADGES.map(({ id }) => id).filter(has);
}

function inOrder(dateOf: (id: BadgeId) => number | undefined): BadgeRecord["earned"] {
  return Object.fromEntries(
    BADGES.flatMap(({ id }) => {
      const at = dateOf(id);
      return at === undefined ? [] : [[id, at]];
    }),
  );
}

export function mergeBadges(a: BadgeRecord, b: BadgeRecord): BadgeRecord {
  return {
    earned: inOrder((id) => {
      const dates = [a.earned[id], b.earned[id]].filter((at) => at !== undefined);
      // Uma data de verdade vale mais do que nenhuma, e a primeira vale mais do que a segunda.
      return dates.length === 0 ? undefined : Math.min(...(dates.some(Boolean) ? dates.filter(Boolean) : dates));
    }),
    seen: idsIn((id) => a.seen.includes(id) || b.seen.includes(id)),
    days: trimDays([...a.days, ...b.days]),
    dailies: trimDailies([...a.dailies, ...b.dailies]),
  };
}

/** Lê o que foi salvo, sem dar nada como certo. `rest` serve a quem jogava antes de haver badges. */
export function parseBadges(saved: unknown, rest: Kept): BadgeRecord {
  if (!saved || typeof saved !== "object") return { ...EMPTY_BADGES, days: daysIn(rest) };
  const { earned, seen, days, dailies } = saved as Partial<BadgeRecord>;
  return {
    earned: inOrder((id) => (isTime(earned?.[id]) ? earned[id] : undefined)),
    seen: idsIn((id) => Array.isArray(seen) && seen.includes(id)),
    days: trimDays(Array.isArray(days) ? days.filter((day) => isCount(day, LATEST_DAY)) : []),
    dailies: trimDailies(
      Array.isArray(dailies)
        ? dailies.filter((daily) => isCount(daily?.day, LATEST_DAY) && isCount(daily.right, DAILY_SIZE))
        : [],
    ),
  };
}
