"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import bishop from "@/assets/people/bishop.webp";
import champion from "@/assets/people/champion.webp";
import kid from "@/assets/people/kid.webp";
import master from "@/assets/people/master.webp";
import speed from "@/assets/people/speed.webp";
import theory from "@/assets/people/theory.webp";
import { GameShell } from "@/components/layout/GameShell";
import { useProgress } from "@/components/play/useProgress";
import { readPlace } from "@/components/town/place";
import { updateRoad } from "@/components/town/updateRoad";
import { Panel } from "@/components/ui/Panel";
import { StickyAction } from "@/components/ui/StickyAction";
import { DUEL_IDS, DUELS, duelOutcomeOf, duelResultOf, type DuelId, type DuelLoss } from "@/core/chess/duel";
import type { Game } from "@/core/chess/game";
import { personNamed } from "@/core/road/people";
import { canPlay, winDuel } from "@/core/road/road";
import { STORY, TOURNAMENT, type DuelStory } from "@/core/road/story";
import { roundOf, ROUNDS } from "@/core/road/tournament";
import { AskBox } from "./AskBox";
import { GameBoard } from "./GameBoard";
import { ActionButton, MatchPanel, MatchStrip, TurnStatus } from "./MatchPanel";
import { PieceIcon } from "./PieceIcon";
import { readDuel, saveDuel } from "./savedDuel";
import { useMatch } from "./useMatch";

const PORTRAITS: Record<DuelId, StaticImageData> = { kid, bishop, master, speed, theory, champion };

/** A cada derrota o rival se distrai um pouco mais, até este limite. */
const MERCY = { step: 0.1, limit: 0.4 };
/** Depois de quantas derrotas ele avisa que vai pegar leve. */
const MERCY_NOTICE = 2;

/** Um duelo do Road To GM, do convite ao resultado. */
export function DuelGame({ id }: { id: DuelId }) {
  const duel = DUELS[id];
  const story = STORY[id];
  const road = useProgress()?.road;
  const [losses, setLosses] = useState(0);
  const [unfinished, setUnfinished] = useState<Game | null>(null);
  const [prize, setPrize] = useState(false);
  const [inHall, setInHall] = useState(false);
  const [resigning, setResigning] = useState(false);
  const mercy = Math.min(losses * MERCY.step, MERCY.limit);

  const match = useMatch({
    opponent: duel.opponent,
    start: duel.start,
    judge: (game) => duelOutcomeOf(duel, game),
    distraction: (game) => (duel.distraction?.(game) ?? 0) + mercy,
    onEnd(_game, _player, outcome) {
      const now = outcome === "win" ? 0 : losses + 1;
      setLosses(now);
      setUnfinished(null);
      saveDuel(id, { losses: now, game: null });
      if (outcome !== "win") return;
      setPrize(!road?.won.includes(id));
      updateRoad((current) => winDuel(current, id));
    },
  });
  const { phase, game, playing, myTurn, round } = match;
  const start = () => {
    setResigning(false);
    match.begin(duel.player);
  };

  // O que ficou guardado só existe no navegador, então chega depois do primeiro desenho.
  const hydrated = road !== undefined;
  const [loaded, setLoaded] = useState(false);
  if (hydrated && !loaded) {
    const saved = readDuel(id);
    setLoaded(true);
    setInHall(readPlace().place === "hall");
    setLosses(saved.losses);
    setUnfinished(saved.game);
  }
  useEffect(() => {
    if (playing && game.moves.length > 0) saveDuel(id, { losses, game });
  }, [playing, id, losses, game]);
  const inTown = Boolean(road?.hero);
  const back = !inTown
    ? { href: "/road-to-gm", label: "Back to Road To GM" }
    : { href: "/road-to-gm/town", label: inHall ? "Back to the tournament" : "Back to the town" };
  const tournamentRound = roundOf(id);

  function panel() {
    if (road && !canPlay(road, id)) return <Locked story={story} back={back} />;
    if (phase === "setup") {
      return (
        <Panel className="p-5">
          <Link href={back.href} className="text-base font-bold underline">
            {back.label}
          </Link>
          {tournamentRound > 0 && (
            <p className="mt-2 text-base text-ink-soft">
              {TOURNAMENT.title}, round {tournamentRound} of {ROUNDS.length}
            </p>
          )}
          <h1 className="mt-1 font-display text-3xl leading-tight">{story.title}</h1>
          <Speech id={id}>{story.challenge}</Speech>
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
              {unfinished ? "Start over" : "Start the duel"}
            </ActionButton>
          </StickyAction>
        </Panel>
      );
    }
    const result = duelResultOf(duel, game);
    return (
      <MatchPanel
        match={match}
        title={story.title}
        subtitle={story.rules[0]}
        next={
          match.outcome === "win" ? (
            <BackLink {...back} main />
          ) : (
            <ActionButton onClick={start} main>
              Try again
            </ActionButton>
          )
        }
        status={
          playing && result.kind === "playing" ? (
            <>
              <TurnStatus myTurn={myTurn} />
              {duel.goal === "promote" && <p className="mt-2 text-base">Pawns left: {result.pawnsLeft}</p>}
            </>
          ) : match.outcome === "win" ? (
            <Victory id={id} story={story} prize={prize} />
          ) : (
            <Defeat
              id={id}
              story={story}
              cause={phase === "resigned" ? "resigned" : (result.kind as DuelLoss)}
              losses={losses}
            />
          )
        }
      >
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
        ) : match.outcome === "win" ? (
          <>
            <ActionButton onClick={start}>Play again</ActionButton>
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
    <GameShell
      phone={phase === "setup" ? "panel-first" : "board-first"}
      strip={
        phase !== "setup" && (
          <MatchStrip
            match={match}
            name={story.title}
            result={match.outcome === "win" ? "You won!" : "Not this time"}
          />
        )
      }
      board={<GameBoard key={round} {...match.board} orientation={duel.player} />}
      panel={panel()}
    />
  );
}

/** O retrato do rival ao lado do que ele diz. */
function Speech({ id, children }: { id: DuelId; children: string }) {
  return (
    <div className="mt-3 flex items-end gap-3">
      <Image
        src={PORTRAITS[id]}
        alt={personNamed(STORY[id].rival).name}
        sizes="96px"
        className="w-16 shrink-0 md:w-20"
      />
      <p className="border-2 border-ink bg-paper p-3 leading-snug">{children}</p>
    </div>
  );
}

function Victory({ id, story, prize }: { id: DuelId; story: DuelStory; prize: boolean }) {
  return (
    <div className="border-2 border-ink bg-gold p-3">
      <p className="font-display text-xl">You won!</p>
      <Speech id={id}>{story.victory}</Speech>
      {prize && (
        <p className="mt-3 flex items-center gap-2 font-bold">
          <PieceIcon piece={story.prize.piece} className="size-10 shrink-0" />
          {story.prize.text}
        </p>
      )}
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
  id: DuelId;
  story: DuelStory;
  cause: DuelLoss | "resigned";
  losses: number;
}

function Defeat({ id, story, cause, losses }: DefeatProps) {
  const tip = story.tips[cause];
  return (
    <div className="border-2 border-ink p-3">
      <p className="font-display text-xl">Not this time.</p>
      <p className="mt-1">{CAUSES[cause]}</p>
      {tip && <Speech id={id}>{tip}</Speech>}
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
      className={`mt-4 flex items-center justify-center border-ink px-4 ${
        main
          ? "min-h-14 border-4 bg-sun font-display text-xl hover:bg-gold"
          : "min-h-12 border-2 font-bold hover:bg-board-light"
      }`}
    >
      {label}
    </Link>
  );
}
