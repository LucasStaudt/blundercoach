import { isCount, isTime } from "../progress/limits";
import { FACT_KINDS, type FactKind } from "./facts";
import type { Notebook, RivalResult } from "./notebook";
import { parseMatchup } from "./matchup";

export interface RivalProgress {
  rivalry: readonly Omit<RivalResult,"memory">[];
  badges: readonly FactKind[];
}
export const EMPTY_RIVALS: RivalProgress = {rivalry:[],badges:[]};

// A lista explícita de campos impede que posições, ids das partidas ou lances saiam do caderno.
export function parseRivals(raw: unknown): RivalProgress {
  const {rivalry,badges} = (raw ?? {}) as Partial<RivalProgress>;
  const byTime = new Map<number,Omit<RivalResult,"memory">>();
  if (Array.isArray(rivalry)) for (const row of rivalry) {
    const {at,chapter,outcome,focus,pattern,corrected} = row ?? {};
    if (!isTime(at) || !isCount(chapter,100) || !["win","loss","draw"].includes(outcome) || !FACT_KINDS.includes(focus)) continue;
    const known = byTime.get(at);
    const matchup = parseMatchup(row.matchup) ?? known?.matchup;
    const kind = FACT_KINDS.includes(pattern) ? pattern : known?.pattern;
    byTime.set(at,{at,chapter,outcome,focus,...(matchup && {matchup}),...(kind && {pattern:kind}),
      ...((known?.corrected || corrected === true) && {corrected:true})});
  }
  return {rivalry:[...byTime.values()].sort((a,b)=>a.at-b.at).slice(-100),
    badges:FACT_KINDS.filter(k=>Array.isArray(badges) && badges.includes(k))};
}

export function mergeRivals(a:RivalProgress,b:RivalProgress):RivalProgress {
  return parseRivals({rivalry:[...a.rivalry,...b.rivalry],badges:[...a.badges,...b.badges]});
}

export function summaries(book:Notebook):RivalProgress {
  const patterns = new Map(book.slips.map(s=>[s.id,s.mistake.fact.kind]));
  return parseRivals({badges:book.badges,rivalry:book.rivalry.map(r=>({
    ...r, corrected:r.memory?.solved, pattern:r.memory && patterns.get(r.memory.id),
  }))});
}

export function withRivals(book:Notebook,progress:RivalProgress):Notebook {
  const local = new Map(book.rivalry.map(r=>[r.at,r.memory]));
  const merged = mergeRivals(progress,summaries(book));
  return {...book,badges:merged.badges,rivalry:merged.rivalry.map(r=>{
    const memory=local.get(r.at);
    return memory ? {...r,memory:{id:memory.id,solved:memory.solved || !!r.corrected}} : r;
  })};
}
