import { roundOf, roundsPlayed, standingsAfter, TOURNAMENTS, type Score } from "./tournament";
import { isTime, isRating } from "../progress/limits";
import { DUEL_IDS, SIDE_DUEL_IDS, type DuelId } from "../chess/duel";
import { COUNTRIES, NO_COUNTRY } from "./countries";
import { parseLook, type Look } from "./looks";

export interface Hero {
  name: string;
  look: Look;
  /** Código do país, ou NO_COUNTRY. */
  country: string;
}

/** O que guardamos do Road To GM. */
export const DIFFICULTIES = ["easy","medium","hard"] as const;
export type Difficulty = typeof DIFFICULTIES[number];
export const LABEL = {easy:"Easy", medium:"Medium", hard:"Hard"};
type Runs = Partial<Record<Difficulty, readonly DuelId[]>>;

type Replay = { started: number; switched: number; active: boolean; stored: readonly DuelId[] };
type Replays = Partial<Record<Difficulty, Replay>>;
type RecordKey = Difficulty | `${Difficulty}+`;
interface RunRecord {
  at: number;
  started: number;
  rating: number;
  peak: number;
  scores: Partial<Record<DuelId, Score[]>>;
}
type Records = Partial<Record<RecordKey, RunRecord>>;
export interface Road {
  records?: Records;
  replays?: Replays;
  difficulty?: Difficulty;
  selectedAt?: number;
  otherRuns?: Runs;
  /** Fica vazio até a pessoa criar o personagem. */
  hero: Hero | null;
  /** Os duelos vencidos, na ordem. */
  won: readonly DuelId[];
}

export const EMPTY_ROAD: Road = { hero: null, won: [] };
export const MAX_NAME = 16;

export function cleanName(name: string) {
  return name.replace(/\s+/g, " ").trim().slice(0, MAX_NAME).trim();
}

export const DUELS_PER_CHAPTER = 3;

/** Em que capítulo um duelo está, contando a partir de 1. */
export function chapterOfDuel(duel: DuelId) {
  if (duel === "simul") return 1;
  return Math.floor(DUEL_IDS.indexOf(duel) / DUELS_PER_CHAPTER) + 1;
}

/** O capítulo depois do último duelo: a cidade depois do final. */
export const EPILOGUE_CHAPTER = DUEL_IDS.length / DUELS_PER_CHAPTER + 1;

/** Em que capítulo a pessoa está. */
export function chapterOf(road: Road): number {
  const duel = nextDuel(road);
  return duel ? chapterOfDuel(duel) : EPILOGUE_CHAPTER;
}

/** Quantos duelos deste capítulo ela já venceu, de 0 a 3. */
export function winsIn(chapter: number, { won }: Road) {
  return DUEL_IDS.filter((duel) => won.includes(duel) && chapterOfDuel(duel) === chapter).length;
}

/** O próximo duelo da história, ou null quando ela acabou. */
export function nextDuel(road: Road): DuelId | null {
  const id = DUEL_IDS.find(id => !road.won.includes(id));
  if (!id) return null;
  const event = roundOf(id)?.tournament;
  if (!event) return id;
  return event.duels[roundsPlayed(event, road)] ?? id;
}

/** Quantos duelos da história ela já venceu, sem contar os de fora da ordem. */
export function storyWins({ won }: Road) {
  return DUEL_IDS.filter((duel) => won.includes(duel)).length;
}

/** A seta acompanha apenas a campanha principal. A simultânea é um convite à parte. */
export function nextStop(road: Road): DuelId | null {
  return nextDuel(road);
}

/** Dá para jogar o próximo e repetir os que já venceu. */
export function canPlay(road: Road, duel: DuelId) {
  if (duel === "kid" || duel === "bishop") return true;
  if (duel === "simul") return winsIn(1, road) > 0;
  return road.won.includes(duel) || duel === nextDuel(road);
}

export function winDuel(road: Road, duel: DuelId): Road {
  return road.won.includes(duel) ? road : { ...road, won: [...road.won, duel] };
}

export const difficultyOf = (road?: Road): Difficulty => road?.difficulty ?? "medium";

export function winsAt(road: Road, mode: Difficulty): readonly DuelId[] {
  return difficultyOf(road) === mode ? road.won : road.otherRuns?.[mode] ?? [];
}

export function cleared(road: Road, mode: Difficulty) {
  return !!road.replays?.[mode] || DUEL_IDS.every(id => winsAt(road, mode).includes(id));
}

export function allWins(road: Road) {
  return new Set(DIFFICULTIES.flatMap(mode => [...winsAt(road, mode), ...road.replays?.[mode]?.stored ?? []]));
}

function campaign(hero: Hero | null, mode: Difficulty, at: number, runs: Runs, replays?: Replays, records?: Records): Road {
  const data = records && Object.keys(records).length ? {records} : {};
  const otherRuns: Runs = {};
  for (const key of DIFFICULTIES) {
    if (key !== mode && runs[key]?.length) otherRuns[key] = runs[key];
  }
  const won = runs[mode] ?? [];
  if (replays && Object.keys(replays).length) return {...data, hero, won, difficulty: mode, selectedAt: at, otherRuns, replays};
  if (mode === "medium" && !at && !Object.keys(otherRuns).length) return {...data, hero, won};
  return {...data, hero, won, difficulty: mode, selectedAt: at, otherRuns};
}

export function selectDifficulty(road: Road, mode: Difficulty, at: number) {
  if (mode === difficultyOf(road)) return road;
  return campaign(road.hero, mode, at, {...road.otherRuns, [difficultyOf(road)]: road.won}, road.replays, road.records);
}

const knownWins = (list: unknown) => Array.isArray(list)
  ? [...DUEL_IDS, ...SIDE_DUEL_IDS].filter(id => list.includes(id)) : [];

export function replayOf(road: Road, mode = difficultyOf(road)) {
  return road.replays?.[mode];
}

// The active run always owns road.won. The other slot stays playable.
export function switchRun(road: Road, now: number, restart = false): Road {
  const mode = difficultyOf(road);
  const old = replayOf(road);
  if (!cleared(road, mode)) return road;
  const fresh = !old || restart;
  if (restart && (!old?.active || nextDuel(road))) return road;
  const replay = {
    started: fresh ? now : old.started, switched: now, active: fresh || !old.active,
    stored: restart ? old!.stored : road.won,
  };
  return { ...road, won: fresh ? [] : old.stored, replays: { ...road.replays, [mode]: replay } };
}

export function mergeRoad(a: Road, b: Road): Road {
  const last = (b.selectedAt ?? 0) > (a.selectedAt ?? 0) ? b : a;
  const runs: Runs = {}, replays: Replays = {};
  for (const mode of DIFFICULTIES) {
    const x = replayOf(a,mode), y = replayOf(b,mode);
    const original = (road: Road, r?: Replay) => r?.active ? r.stored : winsAt(road, mode);
    const base = knownWins([...original(a,x), ...original(b,y)]);
    const newest = !x || (y && (y.started > x.started || (y.started === x.started && y.switched > x.switched))) ? y : x;
    if (!newest) { runs[mode] = base; continue; }
    const plus = (road: Road, r?: Replay) => r?.started !== newest.started ? [] : r.active ? winsAt(road,mode) : r.stored;
    const extra = knownWins([...plus(a,x), ...plus(b,y)]);
    runs[mode] = newest.active ? extra : base;
    replays[mode] = { ...newest, stored: newest.active ? base : extra };
  }
  const records: Records = {};
  for (const mode of DIFFICULTIES) {
    for (const key of [mode, `${mode}+`] as const) {
      const started = key === mode ? 0 : replays[mode]?.started;
      const latest = [a.records?.[key], b.records?.[key]]
        .filter((r): r is RunRecord => !!r && r.started === started)
        .sort((x,y) => y.at - x.at)[0];
      if (latest) records[key] = latest;
    }
  }
  return campaign(a.hero ?? b.hero, difficultyOf(last), last.selectedAt ?? 0, runs, replays, records);
}

/** Lê o que foi salvo. O texto pode ter sido mexido, então nada é dado como certo. */
export function parseRoad(saved: unknown): Road {
  const { hero, won, difficulty, selectedAt, otherRuns } = (saved ?? {}) as Partial<Road>;
  const mode = difficulty && DIFFICULTIES.includes(difficulty) ? difficulty : "medium";
  const runs: Runs = {};
  for (const key of DIFFICULTIES) runs[key] = knownWins(key === mode ? won : otherRuns?.[key]);
  const replays: Replays = {};
  for (const key of DIFFICULTIES) {
    const r = (saved as Road | null)?.replays?.[key];
    if (!r || !isTime(r.started) || !isTime(r.switched) || typeof r.active !== "boolean") continue;
    const stored = knownWins(r.stored);
    if (DUEL_IDS.every(id => (r.active ? stored : runs[key])?.includes(id)))
      replays[key] = { started:r.started, switched:r.switched, active:r.active, stored };
  }
  const records: Records = {};
  for (const difficulty of DIFFICULTIES) {
    for (const key of [difficulty, `${difficulty}+`] as const) {
      const r = (saved as Road | null)?.records?.[key];
      if (!r || r.started !== (key === difficulty ? 0 : replays[difficulty]?.started) ||
          !isTime(r.started) || !isTime(r.at) || !isRating(r.rating) || !isRating(r.peak) || r.peak < r.rating) continue;
      const scores: RunRecord["scores"] = {};
      for (const event of Object.values(TOURNAMENTS)) {
        if (!event) continue;
        const id = event.duels[0], list = r.scores?.[id];
        if (Array.isArray(list) && list.length > 0 && list.length <= event.duels.length &&
            list.every(x => x === 0 || x === 0.5 || x === 1)) scores[id] = [...list];
      }
      records[key] = {at:r.at, started:r.started, rating:r.rating, peak:r.peak, scores};
    }
  }
  const name = typeof hero?.name === "string" ? cleanName(hero.name) : "";
  const look = parseLook(hero?.look);
  const country = hero?.country ?? NO_COUNTRY;
  return campaign(
      name && look
        ? { name, look, country: COUNTRIES.includes(country) ? country : NO_COUNTRY }
        : null,
    mode, isTime(selectedAt) ? selectedAt : 0, runs, replays, records,
  );
}

export const START_RATING = 400;
/**
 * O rating do personagem depois de cada duelo. Metas de progresso para a primeira vitória. Do capítulo 3 ao GM,
 * cada vitória passa de um título: 2000, 2200, 2300, 2400 e 2500.
 */
const RATINGS: Record<DuelId, number> = {
  kid: 500, simul: 560, bishop: 660, master: 820,
  speed: 1000, theory: 1250, champion: 1600,
  presto: 2000, penny: 2200, vance: 2300,
  decimal: 2400, fortuna: 2500, sylvie: 2800,
  philidor: 2820, anderssen: 2840, morphy: 2860,
  scout: 2900, inspector: 2950, overlord: 3000,
};

function milestone({ won }: Road) {
  // The two opening badges give the same milestones in either order.
  return Math.max(START_RATING, ...won.map(duel =>
    duel === "bishop" && !won.includes("kid") ? RATINGS.kid : RATINGS[duel]));
}

function recordKey(road: Road): RecordKey {
  return replayOf(road)?.active ? `${difficultyOf(road)}+` : difficultyOf(road);
}

export function recordOf(road: Road) {
  const record = road.records?.[recordKey(road)];
  return record?.started === (replayOf(road)?.active ? replayOf(road)?.started : 0) ? record : undefined;
}

export const ratingOf = (road: Road) => recordOf(road)?.rating ?? milestone(road);
export const peakOf = (road: Road) => recordOf(road)?.peak ?? milestone(road);

export function finishDuel(road: Road, id: DuelId, outcome: "win" | "draw" | "loss", at: number): Road {
  if (!canPlay(road,id) || road.won.includes(id)) return road;
  const event = roundOf(id)?.tournament;
  const previous = recordOf(road);
  const scores = {...previous?.scores};
  const won = outcome === "win";
  const value = ratingOf(road);
  let rating = outcome === "loss" ? Math.max(100, value - 20) : value;
  let next = road;
  if (event) {
    const played = roundsPlayed(event,road);
    const key = event.duels[0];
    const prior = scores[key]?.slice(0,played) ?? Array<Score>(played).fill(1);
    scores[key] = [...prior, won ? 1 : outcome === "draw" ? 0.5 : 0];
    if (won) rating = Math.max(value, RATINGS[id]);
  } else if (won) {
    next = winDuel(road,id);
    rating = Math.max(value, milestone(next));
  }
  const record = {at, started:replayOf(road)?.active ? replayOf(road)!.started : 0,
    rating, peak:Math.max(peakOf(road),rating), scores};
  next = {...next, records:{...road.records, [recordKey(road)]:record}};
  if (event && scores[event.duels[0]]?.length === event.duels.length) {
    if (standingsAfter(event,event.duels.length,next)[0].id === "you") {
      return event.duels.reduce(winDuel,next);
    }
    // Older saves used individual wins to track the unfinished edition.
    return {...next, won:next.won.filter(duel => !event.duels.includes(duel))};
  }
  return next;
}
