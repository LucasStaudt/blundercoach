"use client";

import Image, { type StaticImageData } from "next/image";
import { TrailIcon } from "@/components/ui/TrailIcon";
import { useStoryRatings } from "@/components/road/useFide";
import Link from "next/link";
import { useEffect, useState } from "react";
import anderssen from "@/assets/people/anderssen.webp";
import bishop from "@/assets/people/bishop.webp";
import champion from "@/assets/people/champion.webp";
import decimal from "@/assets/people/decimal.webp";
import { DEFAULT_POSITION } from "chess.js";
import fortuna from "@/assets/people/victor3.webp";
import inspector from "@/assets/people/inspector.webp";
import kid from "@/assets/people/kid.webp";
import master from "@/assets/people/master.webp";
import morphy from "@/assets/people/morphy.webp";
import overlord from "@/assets/people/overlord.webp";
import penny from "@/assets/people/penny.webp";
import philidor from "@/assets/people/philidor.webp";
import presto from "@/assets/people/presto.webp";
import scout from "@/assets/people/scout.webp";
import speed from "@/assets/people/speed.webp";
import sylvie from "@/assets/people/sylvie.webp";
import theory from "@/assets/people/theory.webp";
import vance from "@/assets/people/vance.webp";
import { GameShell } from "@/components/layout/GameShell";
import { markPlayed, useProgress } from "@/components/play/useProgress";
import { PlayerFlag } from "@/components/town/PlayerFlag";
import { CLUB_EXIT, mapOf } from "@/core/road/map";
import { readPlace, savePlace, saveRound } from "@/components/town/place";
import { RoundReport } from "@/components/town/TournamentPanel";
import { ClimbResult } from "@/components/road/ClimbResult";
import { TitleCard } from "@/components/road/TitleCard";
import { seedFor } from "@/core/road/field";
import { Ceremony } from "./Ceremony";
import { TicketScene } from "@/components/town/TicketScene";
import { FINALS, CUPS, trial, nextStage, type Stage } from "@/core/road/titleMatches";
import { Versus } from "@/components/road/Versus";
import { updateRoad } from "@/components/town/updateRoad";
import { Panel } from "@/components/ui/Panel";
import { StickyAction } from "@/components/ui/StickyAction";
import { DUEL_IDS, DUELS, duelOutcomeOf, duelResultOf, SURVIVE_MOVES, withoutGivingPromotion, type DuelId, type DuelLoss } from "@/core/chess/duel";
import { legalMoves, turnOf, type Color, type Outcome, type Game, type MoveInput } from "@/core/chess/game";
import { personIn } from "@/core/road/people";
import { climbOf, standingOf, type Climb } from "@/core/road/rankings";
import { returnLine } from "@/core/road/encounters";
import { roadOpponent } from "@/core/road/difficulty";
import { LABEL, cleared, difficultyOf, type Difficulty, canPlay, chapterOf, chapterOfDuel, ratingOf, finishDuel, formatOf, goldOf, seasonOf } from "@/core/road/road";
import { STORY, type DuelStory } from "@/core/road/story";
import { roundOf } from "@/core/road/tournament";
import { AskBox } from "./AskBox";
import { GameBoard } from "./GameBoard";
import { ActionButton, MatchPanel, MatchStrip, TurnStatus } from "./MatchPanel";
import { PieceIcon } from "./PieceIcon";
import { POSITIONS } from "@/core/road/positions";
import { readDuel, saveDuel } from "./savedDuel";
import { useMatch } from "./useMatch";

const PORTRAITS: Record<DuelId, StaticImageData> = {
  kid, bishop, master,
  speed, theory, champion,
  presto, penny, vance,
  decimal, fortuna, sylvie,
  philidor, anderssen, morphy,
  scout, inspector, overlord,
  simul: sylvie,
};

/** Depois de quantas derrotas ele avisa que vai pegar leve. */
const MERCY_NOTICE = 2;

/** Um duelo do Road To GM, do convite ao resultado. */
export function DuelGame({ id }: { id: DuelId }) {
  const road = useProgress()?.road;
  if (!road) return null;
  const mode = difficultyOf(road);
  const open = formatOf(road,id) === "open";
  return <DuelStages key={id+mode+open} open={open} id={id} mode={mode}/>;
}

function DuelStages({id,mode,open}: {open:boolean; id:DuelId; mode:Difficulty}) {
  const [stage,setStage] = useState<Stage>(() => readDuel(id,mode,open).stage ?? 0);
  const [advanced, setAdvanced] = useState(() => readDuel(id,mode,open).advanced ?? !POSITIONS[id]?.optional);
  return <CampaignDuel open={open} key={String(stage)+String(advanced)} advanced={advanced} switchBoard={()=>setAdvanced(!advanced)} id={id} mode={mode} stage={stage} qualify={setStage}/>;
}

function CampaignDuel({id,mode,stage,qualify,advanced,switchBoard,open}: {open:boolean; advanced:boolean; switchBoard:()=>void; id:DuelId; mode:Difficulty; stage:Stage; qualify:(value:Stage)=>void}) {
  const test = FINALS[id];
  const final = stage === 3;
  const cup = CUPS[id];
  const exam = trial(id,stage);
  const [advance,setAdvance] = useState<Stage | null>(null);
  const [celebrated,setCelebrated] = useState(false);
  const step = ["Qualifier","Quarterfinal","Semifinal","Final"][stage];
  const option = !exam && !open ? POSITIONS[id] : undefined;
  const position = advanced ? option : undefined;
  const duel = exam ? {...DUELS[id], ...exam} : open ? {...DUELS[id], start:DEFAULT_POSITION, player:"white" as const, goal:"mate" as const} : position ? {...DUELS[id],start:position.fen} : DUELS[id];
  const story = exam ? {...STORY[id], title:step+" / "+exam.name,
    challenge:exam.rule,
    rules:[exam.rule], tips:{}, rematch:undefined} : open ? {...STORY[id], title:"Open · Full board",
      challenge:"All sixteen pieces. White to move.", rules:["Win by checkmate. A draw scores half a point."], tips:{}, rematch:undefined} : STORY[id];
  const road = useProgress()?.road;
  const ratings = useStoryRatings(road?.hero?.country);
  const [losses, setLosses] = useState(0);
  const [unfinished, setUnfinished] = useState<Game | null>(null);
  const [report,setReport] = useState<{delta:number; gold:number; champion:boolean} | null>(null);
  const [prize, setPrize] = useState(false);
  const [climb, setClimb] = useState<Climb | null>(null);
  const [honored, setHonored] = useState(false);
  const [inHall, setInHall] = useState(false);
  const [resigning, setResigning] = useState(false);
  // Uma revanche, ou a simultânea, pode vir bem depois do capítulo do duelo.
  const chapter = road && (road.won.includes(id) || id === "simul") ? chapterOf(road) : chapterOfDuel(id);
  const { opponent, distraction } = roadOpponent(id,mode,losses);
  const form = road && id==="fortuna" && !exam ? seasonOf(road).form : 0;

  function finishMatch(_game: Game, _player: Color, outcome: Outcome) {
    const now = outcome === "loss" ? losses + 1 : 0;
    setLosses(now);
    setUnfinished(null);
    const next = nextStage(id, stage);
    if (next && outcome==="win" && road && !road.won.includes(id)) {
      saveDuel(id, { open,losses:0,game:null,stage:next,final:next===3},mode);
      setAdvance(next);
      return;
    }
    saveDuel(id, { open, advanced, losses: now, game:null, stage:0, final:false },mode);
    if (!road) return;
    if (outcome !== "win") markPlayed();
    const after = updateRoad((current,at) => difficultyOf(current) === mode ? finishDuel(current,id,outcome,at) : current);
    const counted = after !== road;
    const round = roundOf(id);
    const champion = !!round && counted && after.won.includes(id);
    if (counted && round) {
      if (champion) savePlace({ place:"town", cell:CLUB_EXIT },mode);
      else {
        if (!inHall) savePlace({ place:"hall", cell:mapOf("hall",chapter).start },mode);
        saveRound(chapter * 10 + round.round,mode);
      }
      setInHall(!champion);
    }
    setReport(counted ? {gold:goldOf(after)-goldOf(road), delta:ratingOf(after)-ratingOf(road), champion} : null);
    setPrize(counted && (!round || round.round < round.tournament.duels.length || champion));
    setClimb(outcome === "win" ? climbOf(id,road,after,chapter,ratings) : null);
    setHonored(false);
  }

  const match = useMatch({
    opponent: form ? {...opponent,grip:Math.max(1,opponent.grip+form/100)} : opponent,
    start: duel.start,
    judge: (game) => duelOutcomeOf(duel, game),
    distraction,
    sift: (fen, candidates) => withoutGivingPromotion(duel, fen, candidates),
    onEnd: finishMatch,
  });
  const { phase, game, playing, myTurn, round } = match;
  const start = () => {
    setReport(null);
    setResigning(false);
    match.begin(duel.player);
  };

  // O que ficou guardado só existe no navegador, então chega depois do primeiro desenho.
  const hydrated = road !== undefined;
  const [loaded, setLoaded] = useState(false);
  if (hydrated && !loaded) {
    const saved = readDuel(id,mode,open);
    setLoaded(true);
    setInHall(readPlace(mode).place === "hall");
    setLosses(saved.losses);
    setUnfinished(saved.game);
  }
  useEffect(() => {
    if (playing) saveDuel(id, { open, losses, game, stage, final, advanced },mode);
  }, [playing, id, losses, game, mode, stage, final, advanced, open]);
  const preview = unfinished ?? game;
  const ready = phase === "setup" && loaded && road && canPlay(road, id) && turnOf(preview) === duel.player;
  const board = phase !== "setup" ? match.board : {
    fen: preview.fen,
    lastMove: preview.moves.at(-1),
    moves: ready ? legalMoves(preview) : [],
    onMove: (move: MoveInput) => {
      if (ready) match.beginWithMove(duel.player, preview, move);
    },
  };
  const inTown = Boolean(road?.hero);
  const event = roundOf(id);
  const nextRound = report && event && event.tournament.duels[event.round];
  const wonCup = report?.champion && event;
  const back = !inTown
    ? { href: "/road-to-gm", label: "Back to Road To GM" }
    : { href: "/road-to-gm/town", label: wonCup ? "Step outside" : inHall ? "Return to the hall" :
      prize && id === "master" ? "Meet the Park Master" : chapter === 1 ? "Back to the square" : "Back to the town" };

  const rival = exam && "rival" in exam ? exam.rival : STORY[id].rival;
  const seed = seedFor(event?.tournament,rival,road?.hero?.country ?? "");
  const display = seed ?? { ...standingOf(rival,chapter), name:personIn(rival,chapter).name };
  const versus = road?.hero && <Versus seed={seed} rival={rival} road={road} hero={road.hero} chapter={chapter} />;
  // No celular, durante a partida, só cabe uma linha.
  const rivalLine = [display.letters,display.name,display.rating].filter(Boolean).join(" ");

  const movesToGo = `Moves to go: ${Math.max(SURVIVE_MOVES - Math.ceil(game.moves.length / 2), 0)}`;

  function panel() {
    if (phase === "setup" && road && !canPlay(road, id)) return <Locked story={story} back={back} />;
    if (phase === "setup") {
      return (
        <Panel className="p-5">
          <Link href={back.href} className="text-link text-base">
            {back.label}
          </Link>
          <p className="mt-2 text-base font-bold">{LABEL[mode]} · Campaign ratings are simulated</p>
          {test && !road?.won.includes(id) && <div className="note mt-3">
            <strong>{cup?.name ?? "NM title match"} / {step}</strong>
            <p>{final ? "Win to earn your "+test.letters+" title." : cup ? "Win the qualifier and three cup games to earn "+test.letters+". Progress is saved after each win." : "Win to unlock the NM final."} A loss or draw ends the round.</p>
            {cup && event && <ol className="mt-2 text-sm">{[...cup.rounds.map(game=>game.rival),STORY[id].rival].map((player,i)=>(
              <li key={player} className={stage===i+1?"font-bold":""}>
                {stage>i+1?"Won / ":""}{["Quarterfinal","Semifinal","Final"][i]} - {seedFor(event.tournament,player,road?.hero?.country ?? "")?.name ?? personIn(player,chapter).name}
              </li>
            ))}</ol>}
          </div>}
          {id === "simul" && <div className="note mt-2 text-base">
            <strong>Optional exhibition</strong>
            <p>Survive 15 moves for a signed pawn. You can skip this and still earn your crown.</p>
            {road && chapterOf(road) === 1 && <Link className="text-link" href="/road-to-gm/town">Choose another table</Link>}
          </div>}
          {event && (
            <p className="mt-2 text-base text-ink-soft">
              {event.tournament.title}, round {event.round} of {event.tournament.rounds.length}
            </p>
          )}
          <h1 className="mt-1 font-display text-3xl leading-tight">{story.title}</h1>
          {option && <div className="mt-3 border-l-4 border-[#a07332] bg-[#fff2d4] px-3 py-2 text-base">
            <strong>{position ? position.name : "Original position"}</strong>
            {position && !unfinished && <p>White to move · Move {position.fen.split(" ")[5]}</p>}
            {!unfinished && <button type="button" className="min-h-11 text-left font-bold underline" onClick={switchBoard}>
              {position ? "Use original position" : "Jump ahead · "+option.name}
            </button>}
          </div>}
          {rival === "victor" ? <Speech id={id}>{final ? "One sacrifice away from GM. I saved you a spot next to my name." : STORY.fortuna.challenge}</Speech> : seed || exam ? <p className="mt-3 text-sm text-ink-soft">{exam ? "A loss scores 0 and a draw ½. Either ends this round." : position?.hint ?? "Simulated game using archived ratings."}</p> : <Speech id={id}>{position?.hint || (!exam && !unfinished && losses > 0 && returnLine(id, "duel")) || (road?.won.includes(id) && story.rematch?.challenge) || story.challenge}</Speech>}
          {versus}
          <h2 className="mt-3 font-bold">How to win</h2>
          <ul className="mt-1 list-disc pl-6">
            {story.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          {id === DUEL_IDS[0] && (
            <p className="mt-3">
              First time playing?{" "}
              <Link href="/learn" className="font-bold underline">
                See how the pieces move
              </Link>
              .
            </p>
          )}
          {ready && <p className="mt-3 text-base font-bold">Move a piece to {unfinished ? "continue" : "start"} the duel.</p>}
          <StickyAction>
            {unfinished && (
              <ActionButton
                onClick={() => match.resume({ player: duel.player, game: unfinished, helped: false, clock: null })}
                main
              >
                Continue your duel
              </ActionButton>
            )}
            <ActionButton onClick={start} main={!unfinished}>
              {unfinished ? "Start over" : exam ? "Play "+step.toLowerCase() : "Start the duel"}
            </ActionButton>
          </StickyAction>
        </Panel>
      );
    }
    const result = duelResultOf(duel, game);
    return (
      <MatchPanel
        training={!exam && id !== "simul"}
        match={match}
        title={story.title}
        subtitle={LABEL[mode]+" · "+story.rules[0]}
        next={
          advance ? <ActionButton main onClick={()=>qualify(advance)}>Play {["","quarterfinal","semifinal",test?.letters+" final"][advance]}</ActionButton> :
          (match.outcome === "win" || (report && event)) ? (
            nextRound ? <div>
              <Link href={"/road-to-gm/duel/" + nextRound} className="action-main mt-4 justify-start gap-3 py-3 text-left">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-black/15 text-amberlight">
                  <TrailIcon name="cup" className="size-6" />
                </span>
                <span className="min-w-0 grow">
                  <span className="block text-xs font-semibold tracking-widest text-[#b3f3df] uppercase">
                    {event.round + 1 === event.tournament.rounds.length ? "Final round" : "Next round"}
                  </span>
                  <span className="block text-lg font-bold tracking-tight">Play {seedFor(event.tournament,STORY[nextRound].rival,road?.hero?.country ?? "")?.name ?? personIn(STORY[nextRound].rival, chapter).name}</span>
                </span>
                <TrailIcon name="forward" className="size-6 shrink-0 text-white" />
              </Link>
              <BackLink {...back} />
            </div> : <BackLink {...back} main />
          ) : (
            <ActionButton onClick={start} main>
              Try again
            </ActionButton>
          )
        }
        status={
          advance ? <p className="note">{step} won against {display.name}. Progress saved. {advance===3 ? "The "+test?.letters+" final is next." : cup?.name+" / "+(advance-1)+" of 3 wins."}</p> :
          playing && result.kind === "playing" ? (
            <>
              {versus}
              <div className="mt-3">
                <TurnStatus myTurn={myTurn} />
              </div>
              {duel.goal === "survive" && <p className="mt-2 text-base">{movesToGo}</p>}
              {duel.goal === "promote" && <p className="mt-2 text-base">Pawns left: {result.pawnsLeft}</p>}
            </>
          ) : report && event && road?.hero ? (
            <>
              <p className="note">{match.outcome === "win" ? "Win · 1 point" : match.outcome === "draw" ? "Draw · ½ point" : "Loss · 0 points"} · Rating {ratingOf(road)} ({report.delta > 0 ? "+" : ""}{report.delta})</p>
              {climb && <ClimbResult climb={climb} />}
              {report.gold > 0 && <p className="my-2 rounded-lg bg-amber-100 p-3 font-bold text-amber-950">+{report.gold} gold · Balance {goldOf(road)}</p>}
              {id === "fortuna" && match.outcome === "win" && <Speech id={id}>{STORY.fortuna.victory}</Speech>}
              <RoundReport tournament={event.tournament} road={road} hero={road.hero} completed={event.round} />
            </>
          ) : match.outcome === "win" ? (
            <>
              {prize && road && id === "overlord" && cleared(road,mode) &&
                <Link href="/road-to-gm" className="mb-3 block rounded-lg bg-amberlight p-3 text-center">
                  <PieceIcon piece="k" className="mx-auto size-12"/>
                  <strong className="block font-display text-xl">Campaign cleared · {LABEL[mode]}</strong>
                  <span className="underline">See your crowns</span>
                </Link>}
              <Victory opponent={seed?.name} id={id} story={story} prize={prize} climb={climb} />
              {prize && road && (id === "kid" || id === "bishop" || id === "master") && (
                <p className="mt-3 rounded-lg bg-mist p-3 text-sm font-semibold">
                  {id === "master" ? "Qualified! The regional tournament has three rounds. Win the cup to unlock international travel."
                    : road.won.includes("kid") && road.won.includes("bishop") ? "Both opening tables cleared. The Park Master is waiting at table 3."
                    : id === "kid" ? "One opening win left. Find Bishop at table 2."
                    : "One opening win left. Find the Kid Champion at table 1."}
                </p>
              )}

            </>
          ) : (
            <>{report && <p className="note">Rating {road && ratingOf(road)} ({report.delta})</p>}
            {match.outcome === "draw" ? <p>Draw. Try again to advance.</p> : <>{exam && <p className="note mb-2">{exam.hint} Your qualification is safe.</p>}<Defeat simulated={!!seed}
              id={id}
              story={story}
              cause={phase === "resigned" ? "resigned" : (result.kind as DuelLoss)}
              losses={mode === "hard" ? 0 : losses}
            /></>}</>
          )
        }
      >
        {playing && road?.hero && (
          <p className="mt-4 flex justify-between gap-3 font-bold md:hidden">
            <span>
              <PlayerFlag country={road.hero.country}/>{road.hero.name} <span className="tabular-nums">{ratingOf(road)}</span>
            </span>
            {duel.goal === "survive" && <span>{movesToGo}</span>}
          </p>
        )}
        {playing && mode === "easy" && !resigning && <>
          <ActionButton onClick={match.askHint} disabled={!myTurn || match.hint?.status === "thinking" || match.hint?.status === "move"}>
            {match.hint?.status === "piece" ? "Show the move" : match.hint?.status === "thinking" ? "Thinking…" : "Hint"}
          </ActionButton>
          <ActionButton onClick={match.takeBack} disabled={!match.canTakeBack}>Take back</ActionButton>
        </>}
        {playing ? (
          resigning ? (
            <AskBox yes="Resign" onYes={match.resign} onNo={() => setResigning(false)}>
              Resign this duel?
            </AskBox>
          ) : (
            <ActionButton onClick={() => (game.moves.length > 1 ? setResigning(true) : match.resign())}>
              Resign
            </ActionButton>
          )
        ) : report && event ? null : match.outcome === "win" ? (
          <>
            {advance ? <BackLink {...back}/> : <ActionButton onClick={start}>Play again</ActionButton>}
          </>
        ) : (
          <>
            <BackLink {...back} />
          </>
        )}
      </MatchPanel>
    );
  }

  return (
    <>
      {wonCup && road?.hero && !celebrated ? (
        id === "champion" ? <TicketScene hero={road.hero} ticket onClose={()=>setCelebrated(true)}/> :
        <Ceremony hero={road.hero} tournament={event.tournament} onClose={()=>setCelebrated(true)} />) :
        match.outcome === "win" && climb?.title && !honored && (
        <TitleCard title={climb.title} hero={road?.hero?.name ?? "You"} onClose={() => setHonored(true)} />
      )}
      <GameShell
        phone={phase === "setup" ? "panel-first" : "board-first"}
        strip={
          phase !== "setup" && (
            <MatchStrip
              match={match}
              name={playing ? rivalLine : story.title}
              result={match.outcome === "draw" ? "Draw" : match.outcome !== "win" ? "Not this time" : duel.goal === "survive" ? "Still here!" : "You won!"}
            />
          )
        }
        board={<GameBoard campaign key={round} {...board} orientation={duel.player} />}
        panel={panel()}
      />
    </>
  );
}

/** O retrato do rival ao lado do que ele diz. */
function Speech({ id, children }: { id: DuelId; children: string }) {
  return (
    <div className="mt-3 flex items-end gap-3">
      <Image
        src={PORTRAITS[id]}
        alt={personIn(STORY[id].rival, chapterOfDuel(id)).name}
        sizes="96px"
        className="w-16 shrink-0 md:w-20"
      />
      <p className="rounded-lg border border-ink/10 bg-paper p-3 leading-snug">{children}</p>
    </div>
  );
}

interface VictoryProps {
  opponent?: string;
  id: DuelId;
  story: DuelStory;
  /** Só a primeira vitória dá o prêmio. */
  prize: boolean;
  climb: Climb | null;
}

function Victory({ opponent, id, story, prize, climb }: VictoryProps) {
  return (
    <div className="flex flex-col rounded-lg bg-[#fff1da] p-3">
      <p className="font-display text-xl max-md:sr-only">{DUELS[id].goal === "survive" ? "You're still here!" : "You won!"}</p>
      {opponent ? <p>Victory against {opponent} in the simulation.</p> : <Speech id={id}>{(!prize && story.rematch?.victory) || story.victory}</Speech>}
      {/* No celular o prêmio vem antes da fala, para aparecer sem rolar. */}
      {prize && (
        <div className="mt-3 rounded-lg bg-paper p-2 leading-snug max-md:-order-1 max-md:mt-0">
          {"piece" in story.prize ? (
            <p className="flex items-center gap-2 font-bold">
              <PieceIcon piece={story.prize.piece} className="size-10 shrink-0" />
              {story.prize.text}
            </p>
          ) : (
            <>
              <p className="font-display text-lg">{story.prize.name}</p>
              <p>{story.prize.text}</p>
            </>
          )}
        </div>
      )}
      {prize && id === "champion" && (
        <aside className="mt-3 flex items-center rounded border-2 border-[#725022] bg-[#fff2cf] text-[#302013]">
          <div className="flex-1 p-3">
            <p className="text-xs font-bold uppercase tracking-widest">Regional champion</p>
            <p className="font-display text-xl">World travel pass</p>
            <p className="text-sm">Any country, any date. Unlimited return trips.</p>
          </div>
          <div aria-hidden="true" className="grid self-stretch place-items-center border-l-2 border-dashed border-[#957137] px-3">
            <PieceIcon piece="n" className="size-9" />
          </div>
        </aside>
      )}
      {climb && <ClimbResult climb={climb} />}
    </div>
  );
}

const CAUSES: Record<DuelLoss | "resigned", string> = {
  outrun: "The other side promoted first.",
  mated: "You were checkmated.",
  "no-pawns": "You ran out of pawns.",
  held: "The game was drawn.",
  resigned: "You resigned the duel.",
};

interface DefeatProps {
  simulated: boolean;
  id: DuelId;
  story: DuelStory;
  cause: DuelLoss | "resigned";
  losses: number;
}

function Defeat({ simulated, id, story, cause, losses }: DefeatProps) {
  const tip = story.tips[cause];
  return (
    <div className="rounded-lg bg-stone-100 p-3">
      <p className="font-display text-xl">Not this time.</p>
      <p className="mt-1">{CAUSES[cause]}</p>
      {tip && !simulated && <Speech id={id}>{tip}</Speech>}
      {losses >= MERCY_NOTICE && <p className="mt-3 text-base">Next time your rival will go easier on you.</p>}
    </div>
  );
}

/** Quem chega pelo endereço antes da hora. */
function Locked({ story, back }: { story: DuelStory; back: Back }) {
  return (
    <Panel className="p-5">
      <h1 className="font-display text-3xl">{story.title}</h1>
      <p className="mt-3">This rival isn&apos;t ready to play you yet. Win the duel before this one first.</p>
      <BackLink {...back} main />
    </Panel>
  );
}

interface Back {
  href: string;
  label: string;
}

/** Quem já tem personagem volta para onde estava: a cidade ou o salão do torneio. */
function BackLink({ href, label, main = false }: Back & { main?: boolean }) {
  return (
    <Link
      href={href}
      className={main ? "action-main mt-4" : "action-quiet mt-2 bg-transparent text-sm hover:bg-[#edf4f2]"}
    >
      <TrailIcon name="back" />
      {label}
    </Link>
  );
}
