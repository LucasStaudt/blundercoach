"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Panel } from "@/components/ui/Panel";
import { mapOf, placeIn, type PlaceId } from "@/core/road/map";
import { peopleIn, personNamed, talkWith, type PersonId } from "@/core/road/people";
import { chapterOf, nextDuel, type Hero, type Road } from "@/core/road/road";
import { CHAPTER_OPENING, GO_TO_HALL, STORY, STORY_END } from "@/core/road/story";
import { roundsPlayed } from "@/core/road/tournament";
import { ChapterOpening } from "./ChapterOpening";
import { Dialogue } from "./Dialogue";
import { flagOf } from "./flag";
import { HeroCard } from "./HeroCard";
import { readChapter, readPlace, readRound, saveChapter, savePlace, saveRound } from "./place";
import type { Town } from "./scene/town";
import { TournamentPanel } from "./TournamentPanel";

interface TownViewProps {
  road: Road;
  hero: Hero;
  onEdit: () => void;
}

/** A cidade 3D, com a conversa e os avisos por cima. */
export function TownView({ road, hero, onEdit }: TownViewProps) {
  const router = useRouter();
  const container = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLButtonElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const town = useRef<Town | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [loaded, setLoaded] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [walked, setWalked] = useState(false);
  const [person, setPerson] = useState<PersonId | null>(null);
  const duel = nextDuel(road);
  const chapter = chapterOf(road);
  const [read, setRead] = useState(readChapter);
  const opening = read < chapter ? CHAPTER_OPENING[chapter] : undefined;
  const rival = duel && STORY[duel].rival;
  const { country } = hero;
  const [savedPlace, setPlace] = useState(() => readPlace().place);
  const place = placeIn(chapter, savedPlace);
  const inHall = place === "hall";
  // A tabela se abre sozinha na chegada e depois de cada rodada.
  const rounds = roundsPlayed(road);
  const [seen, setSeen] = useState(readRound);
  const [asked, setAsked] = useState(false);
  const sheet = inHall && !opening && (asked || seen !== rounds);
  const covered = Boolean(opening) || sheet;
  const rivalHere = rival && peopleIn(place, road).some(({ id }) => id === rival);

  // No celular, o formulário deixa a página rolada para baixo.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const closing = new AbortController();
    async function open() {
      setStatus("loading");
      try {
        // O three.js só é baixado por quem entra na cidade.
        const { createTown } = await import("./scene/town");
        const opened = await createTown({
          container: container.current!,
          tip: tip.current!,
          marker: marker.current!,
          place,
          road,
          hero,
          flagUrl: flagOf(country),
          start: startIn(place, chapter),
          rival,
          onTalk: setPerson,
          onScoreboard: () => setAsked(true),
          onLeave({ to, arrive }) {
            savePlace({ place: to, cell: arrive });
            setPlace(to);
          },
          onMove(cell) {
            savePlace({ place, cell });
            setWalked(true);
          },
          onProgress: setLoaded,
          onLost: () => setStatus("failed"),
          signal: closing.signal,
        });
        if (closing.signal.aborted) return opened.dispose();
        town.current = opened;
        setStatus("ready");
      } catch (error) {
        if (closing.signal.aborted) return;
        console.error(error);
        setStatus("failed");
      }
    }
    void open();
    return () => {
      closing.abort();
      town.current?.dispose();
      town.current = null;
      setPerson(null);
    };
  }, [chapter, place, road, hero, country, rival, attempt]);

  function startChapter() {
    saveChapter(chapter);
    setRead(chapter);
    town.current?.endTalk();
  }

  function closeSheet() {
    saveRound(rounds);
    setSeen(rounds);
    setAsked(false);
    town.current?.endTalk();
  }

  function endTalk() {
    setPerson(null);
    town.current?.endTalk();
  }

  return (
    <div>
      <h1 className="sr-only">Road To GM</h1>
      <div
        ref={container}
        className="relative h-[calc(100dvh-11rem)] min-h-96 overflow-hidden border-4 border-ink bg-ground shadow-block lg:h-[calc(100dvh-5rem)]"
      >
        <button
          ref={tip}
          type="button"
          hidden
          onClick={() => town.current?.talk()}
          className="group absolute min-h-11 -translate-x-1/2 -translate-y-full border-2 border-ink bg-gold px-3 text-base font-bold whitespace-nowrap hover:bg-paper"
        >
          <span className="group-data-[kind=scoreboard]:hidden">Talk</span>
          <span className="hidden group-data-[kind=scoreboard]:inline">See the standings</span>
          <span className="pointer-coarse:hidden"> (Space)</span>
        </button>
        {/* A ponta gira para o lado do rival quando ele está fora da cena. */}
        <div
          ref={marker}
          hidden
          aria-hidden="true"
          className="pointer-events-none absolute z-1 size-10 -translate-1/2 border-3 border-ink bg-gold text-center font-display text-2xl leading-8"
        >
          !
          <span className="absolute inset-0 rotate-[var(--turn)] before:absolute before:top-1/2 before:-right-3.5 before:-translate-y-1/2 before:border-y-8 before:border-l-10 before:border-y-transparent before:border-l-ink" />
        </div>
        {status === "ready" && opening && <ChapterOpening {...opening} onStart={startChapter} />}
        {status === "ready" && sheet && <TournamentPanel road={road} hero={hero} onClose={closeSheet} />}
        {status === "ready" && !person && !covered && (
          <>
            <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2 *:pointer-events-auto">
              <div className="flex items-start gap-2">
                <HeroCard road={road} hero={hero} onEdit={onEdit} />
                {inHall && (
                  <button
                    type="button"
                    onClick={() => setAsked(true)}
                    className="min-h-11 border-2 border-ink bg-gold px-3 text-base font-bold hover:bg-paper"
                  >
                    Standings
                  </button>
                )}
              </div>
              {duel && (
                <p className="max-w-sm border-2 border-ink bg-paper px-3 py-1.5 text-base leading-snug max-sm:w-full">
                  <strong className="bg-gold px-1.5">Next:</strong> {rivalHere ? STORY[duel].goal : GO_TO_HALL}.
                </p>
              )}
            </div>
            {!walked && (
              <p className="pointer-events-none absolute inset-x-3 bottom-3 mx-auto w-fit border-2 border-ink bg-paper px-3 py-1.5 text-base">
                <span className="pointer-coarse:hidden">Walk with the arrow keys, or click where you want to go.</span>
                <span className="hidden pointer-coarse:inline">Tap where you want to go.</span>
              </p>
            )}
          </>
        )}
        {person && !covered && (
          <Dialogue
            key={person}
            name={personNamed(person).name}
            talk={talkWith(person, road)}
            onAccept={(challenge) => router.push(`/road-to-gm/duel/${challenge}`)}
            onClose={endTalk}
          />
        )}
        {status === "loading" && (
          <p role="status" className="absolute inset-0 grid place-content-center text-center text-xl text-paper">
            {inHall ? "Opening the hall…" : "Building the town…"} {loaded.toFixed(1)} MB
          </p>
        )}
        {status === "failed" && (
          <div className="absolute inset-0 grid place-content-center gap-3 p-6 text-center text-xl text-paper">
            <p>We couldn&apos;t open the 3D town. Check your connection and try again.</p>
            <button
              type="button"
              onClick={() => setAttempt(attempt + 1)}
              className="mx-auto min-h-12 border-2 border-ink bg-gold px-5 font-bold text-ink hover:bg-paper"
            >
              Try again
            </button>
            {duel && (
              <Link href={`/road-to-gm/duel/${duel}`} className="font-bold underline">
                Play the next duel without it
              </Link>
            )}
          </div>
        )}
      </div>
      {!duel && (
        <Panel className="mt-6 p-5">
          <h2 className="font-display text-2xl">{STORY_END.title}</h2>
          <p className="mt-2 max-w-[60ch]">{STORY_END.text}</p>
          <p className="mt-2 text-ink-soft">
            Chapter 3 is on its way. Until then, everybody in town is up for a rematch.
          </p>
        </Panel>
      )}
    </div>
  );
}

/** Quem volta aparece onde parou. Se o salão ainda não abriu para ela, no começo da cidade. */
function startIn(place: PlaceId, chapter: number) {
  const saved = readPlace();
  return saved.place === place ? saved.cell : mapOf(place, chapter).start;
}
