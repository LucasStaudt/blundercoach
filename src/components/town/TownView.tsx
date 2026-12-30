"use client";

import { PlazaTables } from "./PlazaTables";
import { TrailIcon } from "@/components/ui/TrailIcon";
import Link from "next/link";
import { useLobby } from "@/components/road/useLobby";
import type {Visitor} from "@/core/road/visitors";
import { useRouter } from "next/navigation";
import { useModal } from "@/components/ui/useModal";
import { useEffect, useRef, useState } from "react";
import { useRivalBook } from "@/components/road/RivalSync";
import { returnLine } from "@/core/road/encounters";
import { readDuel } from "@/components/board/savedDuel";
import { updateRoad } from "./updateRoad";
import { switchRun, formatOf, replayOf, cleared, difficultyOf, type Difficulty } from "@/core/road/road";
import { assignment } from "@/core/road/training";
import { rivalGreeting } from "@/core/coach/rival";
import { RivalInvite } from "@/components/road/RivalInvite";
import { Letters } from "@/components/road/Letters";
import { destinations, hostOf, tripTo } from "@/core/road/journey";
import { writePlace } from "@/components/road/placeText";
import { RankingsPanel } from "@/components/road/RankingsPanel";
import { chairIsKept, EMPTY_CHAIR, KEPT_AGAIN } from "@/core/road/chapters/chair";
import { CLUB_EXIT, mapOf, placeIn, type PlaceId } from "@/core/road/map";
import { seedFor } from "@/core/road/field";
import { personIn, play, talkWith, type PersonId, type Talk } from "@/core/road/people";
import { placeOf, standingOf } from "@/core/road/rankings";
import { peopleIn } from "@/core/road/residents";
import { chapterOf, EPILOGUE_CHAPTER, nextStop, peakOf, ratingOf, winsIn, type Hero, type Road } from "@/core/road/road";
import { CHAPTER_OPENING, GO_TO_HALL, NOTHING_LEFT, STORY } from "@/core/road/story";
import { titleAt } from "@/core/road/titles";
import { hasTravelPass, lostTournament, roundsPlayed, TOURNAMENTS } from "@/core/road/tournament";
import { GrandmasterDream } from "./GrandmasterDream";
import { WinterTrip } from "@/components/road/ChessAtlas";
import { TicketScene } from "./TicketScene";
import { finishDream, watchedDream, readDestination, saveDestination } from "./place";
import { ChapterOpening } from "./ChapterOpening";
import { Dialogue } from "./Dialogue";
import { flagOf } from "./flag";
import { HeroCard } from "./HeroCard";
import { finishChair, readChapter, readPlace, readRound, saveChapter, savePlace, saveRound, sawChair } from "./place";
import { residentArt } from "./scene/residentArt";
import type { Town } from "./scene/town";
import { CityGuide, type GuidePage } from "./CityGuide";
import { visitChapter } from "@/core/road/explore";
import type { Cell } from "@/core/road/map";
import { TournamentPanel } from "./TournamentPanel";

interface TownViewProps {
  visit?: string;
  road: Road;
  hero: Hero;
  onEdit: () => void;
}

/** A cidade 3D, com a conversa e os avisos por cima. */
export function TownView({ road, hero, onEdit, visit }: TownViewProps) {
  const router = useRouter();
  const mode = difficultyOf(road);
  const container = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLButtonElement>(null);
  const tag = useRef<HTMLParagraphElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const town = useRef<Town | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const preference = "town-traveler-" + JSON.stringify(hero.look);
  const [choice, setChoice] = useState(() => {
    try { return localStorage.getItem(preference); } catch { return null; }
  });
  const useModel = choice === "3d";
  const [attempt, setAttempt] = useState(0);
  const [walked, setWalked] = useState(false);
  const replay = replayOf(road);
  const [runsOpen, setRunsOpen] = useState(false);
  const runModal = useModal(runsOpen, () => setRunsOpen(false));
  const [person, setPerson] = useState<PersonId | null>(null);
  const duel = nextStop(road);
  const [savedPlace, setPlace] = useState(() => readPlace(mode).place);
  const [read, setRead] = useState(()=>readChapter(mode));
  const reached = chapterOf(road);
  const [departed, setDeparted] = useState(0);
  const [picking, setPicking] = useState(false);
  // Stay outside the venue until the player decides to leave, including on reload.
  const outside = !visit && !!TOURNAMENTS[read] && reached === read + 1 && departed !== reached;
  const chapter = visit ? visitChapter(visit) : outside ? read : reached;
  const book = useRivalBook();
  const greeting = book && rivalGreeting({...book,rivalry:book.rivalry.filter(r=>(r.matchup?.mode??"medium")===mode)});
  // Depois do final ele fica na praça, jogando ou não.
  const guarded = !visit && chairIsKept(road, chapter);
  const victor = !visit && !!book && !guarded && ((chapter !== 3 && chapter !== 4) || outside);
  const opening = !visit && read < chapter ? CHAPTER_OPENING[chapter] : undefined;
  const rival = visit || outside ? null : duel && STORY[duel].rival;
  const { country } = hero;
  const [dream, setDream] = useState(() => !watchedDream(mode));
  const dreaming = !visit && chapter === 1 && !road.won.length && dream;
  const [destination, setDestination] = useState(() => readDestination(mode));
  const choosing = picking || (chapter === 3 && !!opening && departed !== 3);
  const planned = destinations(country).includes(destination ?? "") ? destination : undefined;
  const winterHost = chapter === 3 ? new Intl.DisplayNames(["en"],{type:"region"}).of(hostOf(3,country,destination)) : null;
  const place = visit || outside || opening ? "town" : placeIn(chapter, savedPlace);
  const inHall = place === "hall";
  // A tabela se abre sozinha na chegada e depois de cada rodada. A final é festejada na praça.
  const tournament = !visit ? TOURNAMENTS[chapter] : undefined;
  // Cada torneio tem a sua contagem: 21 é o segundo capítulo depois da primeira rodada.
  const rounds = tournament ? chapter * 10 + roundsPlayed(tournament, road) : 0;
  const [seen, setSeen] = useState(()=>readRound(mode));
  const [asked, setAsked] = useState(false);
  const sheet = tournament && !opening && (asked || ((inHall || outside) && seen !== rounds));
  const lobby=useLobby();
  const [guest,showGuest]=useState<Visitor|null>(null);
  function closeGuest(){showGuest(null);town.current?.endTalk();}
  const guestModal=useModal(guest,closeGuest);
  const roster=JSON.stringify(lobby.members.filter(p=>!p.mine).map(p=>({...p,online:false})));
  const [ranking, setRanking] = useState(false);
  const [guide, setGuide] = useState<GuidePage | null>(null);
  const [here,setHere] = useState<Cell>([12,12]);
  const host = visit || hostOf(chapter,country,destination);
  function closeGuide() {
    setGuide(null);
    town.current?.endTalk();
  }
  const plaza = !visit && chapter === 1;
  const [tables, setTables] = useState(false);
  const covered = Boolean((plaza && tables) || guest || runsOpen || guide || choosing || dreaming || opening || sheet || ranking);
  // A cadeira vazia: a cena abre sozinha na volta do duelo contra o Inspetor.
  const [chairSeen, setChairSeen] = useState(() => sawChair(mode));
  const scene = guarded && !chairSeen;
  const rating = ratingOf(road);
  const challenged = person === rival || (guarded && person === "victor");
  const previous = duel && challenged ? readDuel(duel,mode,formatOf(road,duel)==="open") : null;
  const retryLine = duel && previous && !previous.game && !previous.stage && previous.losses
    ? returnLine(duel, "town") : null;
  const rivalHere = rival && peopleIn(place, road, chapter).some(({ id }) => id === rival);
  const departure = reached === 3 ? "Choose your next country" : reached === 4 ? "Fly home for the world championship" : "Go home and sleep. You've earned it";
  const event = !outside && !visit && TOURNAMENTS[chapter];
  const quickRound = event && !inHall && duel;
  const finished = event && lostTournament(event,road);
  const badges = winsIn(1, road);
  const plazaGoal = !badges ? "Start with the Kid Champion or Bishop"
    : badges === 1 ? `One win left to unlock the Park Master · Play ${road.won.includes("kid") ? "Bishop" : "the Kid Champion"}`
    : "Beat the Park Master to qualify for the regional tournament";
  const goal = plaza ? plazaGoal : outside ? departure : !duel ? NOTHING_LEFT
    : finished && event ? `${event.title} · Results and next events`
    : event ? `${event.title} · Round ${roundsPlayed(event, road) + 1} of ${event.rounds.length} · ${seedFor(event, STORY[duel].rival, hero.country)?.name ?? personIn(STORY[duel].rival, chapter).name}`
    : rivalHere ? STORY[duel].goal : GO_TO_HALL;

  function followGoal() {
    if (plaza) return setTables(true);
    if (quickRound) {
      savePlace({ place: "hall", cell: mapOf("hall", chapter).start }, mode);
      setPlace("hall");
      setAsked(true);
      return;
    }
    if (finished) return setAsked(true);
    if (!outside) return town.current?.followObjective();
    if (reached === 3) setPicking(true);
    else setDeparted(reached);
  }

  // No celular, o formulário deixa a página rolada para baixo.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (choosing) return;
    const closing = new AbortController();
    async function open() {
      setStatus("loading");
      try {
        // O three.js só é baixado por quem entra na cidade.
        const { createTown } = await import("./scene/town");
        const start: Cell = visit ? [12,12] : outside && savedPlace === "hall" ? CLUB_EXIT : startIn(place,chapter,mode);
        setHere(start);
        const opened = await createTown({
          container: container.current!,
          tip: tip.current!,
          tag: tag.current!,
          marker: marker.current!,
          place,
          outside: outside || !!visit,
          visiting: !!visit,
          onStop: setGuide,
          victor,
          chairEmpty: chairIsKept(road, chapter) && !sawChair(mode),
          chapter,
          road,
          hero,
          useModel,
          members:JSON.parse(roster),
          onVisitor:showGuest,
          country: host,
          flagUrl: flagOf(host),
          start,
          rival: chapter === 1 && !road.won.length ? null : rival,
          onTalk: setPerson,
          onScoreboard: () => setAsked(true),
          onLeave({ to, arrive }) {
            savePlace({ place: to, cell: arrive },mode);
            setPlace(to);
          },
          onMove(cell) {
            setHere(cell);
            if (!visit) savePlace({ place, cell },mode);
            setWalked(true);
          },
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
  }, [roster,useModel,visit,host,chapter, outside, savedPlace, place, road, hero, country, rival, attempt, victor, mode, choosing, destination]);

  function startChapter() {
    const arrival = startIn("town", chapter, mode);
    savePlace({ place: "town", cell: arrival },mode);
    setPlace("town");
    saveChapter(chapter,mode);
    setRead(chapter);
    town.current?.endTalk();
  }

  function closeSheet() {
    saveRound(rounds,mode);
    setSeen(rounds);
    setAsked(false);
    town.current?.endTalk();
  }

  function closeRankings() {
    setRanking(false);
    town.current?.endTalk();
  }

  function endTalk() {
    setPerson(null);
    town.current?.endTalk();
  }

  function closeScene() {
    finishChair(mode);
    setChairSeen(true);
    endTalk();
  }

  function introduce(id: PersonId) {
    const seed = seedFor(event || undefined, id, hero.country);
    if (seed) return {portrait: residentArt(id,chapter), name:seed.name, letters:seed.letters, standing:seed.rating+" / Simulated opponent"};
    return {
      portrait: residentArt(id, chapter),
      name: personIn(id, chapter).name,
      letters: standingOf(id, chapter)?.letters,
      standing: describe(id, road, chapter),
    };
  }

  /** O que a pessoa ouve de quem está ao lado, com o que mudou desde a última partida entre os dois. */
  function linesOf(id: PersonId): Talk {
    const talk = talkWith(id, road, chapter);
    if (finished && event && event.entrants.includes(id)) {
      return { lines: ["The tournament is over. Check the final standings to choose your next event."] };
    }
    if (event && id === "victor" && chapter === 4) return talk;
    if (event && seedFor(event,id,hero.country)) {
      return { lines: [id === rival ? "Board one is ready. Start your game?" : "This board is playing a tournament game."], challenge: id === rival ? duel ?? undefined : undefined };
    }
    if (retryLine && duel) {
      return guarded
        ? { lines: [KEPT_AGAIN, retryLine], cast: ["victor", "overlord"], challenge: duel }
        : { lines: [retryLine], challenge: duel };
    }
    if(id==="victor" && !guarded){
      const last = duel && readDuel(duel,mode,formatOf(road,duel)==="open");
      const loss = last && last.losses>0 && !last.game
        ? "I saw your game against "+(seedFor(event || undefined,STORY[duel!].rival,hero.country)?.name ?? personIn(STORY[duel!].rival,chapter).name)+". Want a practice round? My fee is one very dramatic handshake." : null;
      const report = chapter===3 && inHall ? [
        "First round against the top seed. I brought two pens in case he asks for an autograph.",
        "The top seed got me. Tom is next. Time to put my clock to work.",
        "A draw with Tom. Now I need to watch both of Presto’s hands."
      ][roundsPlayed(TOURNAMENTS[3]!,road)] : null;
      const news = [loss,report,greeting].filter((line):line is string=>!!line);
      return {...talk,lines:[...news,...talk.lines]};
    }
    const task = book && assignment(book,new Date());
    if(task && (id==="master" || id==="theory") && !talk.cast)
      return {...talk,lines:["Bring your game to the Chess gardens. I saved a position for you: "+task.title+".",...talk.lines]};
    return talk;
  }

  return (
    <div>
      <h1 className="sr-only">Road To GM</h1>
      <nav data-hidden={covered || !!person || scene || status !== "ready" || undefined} aria-label="Explore the city" className="city-menu flex min-h-12 flex-wrap items-center gap-0.5 rounded-t-xl bg-harbor px-2 py-1 text-sm font-semibold text-stone-200 data-hidden:invisible">
        <Link className="flex min-h-11 items-center rounded-lg bg-[#ffe0a5] px-3 font-bold text-[#162d35]" href="/road-to-gm/circuit">Circuit</Link>
        <Link className="flex min-h-11 items-center px-1 font-bold text-white hover:underline" href="/road-to-gm/players">
          <TrailIcon name="players" className="size-4 text-mint" />
          {lobby.match?.status==="invite" ? "Duel invite!" : lobby.match?.status==="playing" ? "Resume duel" : "Players"}
        </Link>
        {cleared(road,"hard") && <Link className="px-1 hover:underline" href="/road-to-gm/training">Master</Link>}
        {!inHall && <button className="min-h-11 px-1 hover:underline" onClick={()=>setGuide("city")}><TrailIcon name="map" className="hidden size-4 sm:block" />City map</button>}
        <button className="min-h-11 px-1 hover:underline" onClick={()=>setGuide("station")}><TrailIcon name="travel" className="hidden size-4 sm:block" />{hasTravelPass(road) ? "Travel" : "Travel map"}</button>
        <button className="min-h-11 shrink-0 px-1 hover:underline" aria-pressed={useModel}
          title={useModel ? "Switch everyone to illustrated characters" : "Switch everyone to 3D characters"}
          onClick={() => {
            const next = useModel ? "2d" : "3d";
            setChoice(next);
            try { localStorage.setItem(preference, next); } catch { /* Session only */ }
          }}>{useModel ? "3D" : "2D"}</button>
        {!visit && cleared(road,mode) && <button className="min-h-11 shrink-0 font-bold text-white" onClick={()=>setRunsOpen(true)}>
          {replay?.active ? "NG+" : "New Game+"}
        </button>}
        {visit ? <Link className="ml-auto underline" href="/road-to-gm/town">Return to story</Link>
          : inHall ? <button className="ml-auto min-h-11" onClick={()=>{savePlace({place:"town",cell:CLUB_EXIT},mode);setPlace("town");}}>Step outside</button>
          : <span className="ml-auto truncate px-2 text-xs text-amberlight">{here[1] >= 20 ? here[0] > 25 ? "Grand station" : "Chess gardens" : here[0] >= 26 ? "Puzzle market" : "Old town"}</span>}
      </nav>
      <div
        ref={container}
        data-covered={covered || undefined}
        className="group/town relative h-[calc(100dvh-14rem)] min-h-96 overflow-hidden rounded-b-xl bg-ground shadow-block lg:h-[calc(100dvh-8rem)]"
      >
        <button
          ref={tip}
          type="button"
          hidden
          onClick={() => town.current?.talk()}
          className="absolute z-1 w-max max-w-[95%] min-h-11 -translate-x-1/2 -translate-y-full rounded-md border-2 border-[#483220] bg-[#ffdc88] px-3 text-base font-bold group-data-covered/town:invisible hover:bg-paper"
        >
          <span data-label />
          <span className="max-sm:hidden pointer-coarse:hidden"> (Space)</span>
        </button>
        {/* O rating e o título andam junto com o personagem. */}
        <p
          ref={tag}
          hidden
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full border border-[#d4ae65] bg-[#241c16]/95 px-1.5 text-sm text-[#ffdf96] leading-snug font-bold whitespace-nowrap tabular-nums group-data-covered/town:invisible"
        >
          <Letters letters={titleAt(peakOf(road)).letters} />
          {rating}
        </p>
        {/* A ponta gira para o lado do rival quando ele está fora da cena. */}
        <div
          ref={marker}
          hidden
          aria-hidden="true"
          className="pointer-events-none absolute z-1 size-10 -translate-1/2 rounded-full bg-amberlight text-center font-display text-2xl leading-10 shadow-lg group-data-covered/town:invisible"
        >
          !
          <span className="absolute inset-0 rotate-[var(--turn)] before:absolute before:top-1/2 before:-right-3.5 before:-translate-y-1/2 before:border-y-8 before:border-l-10 before:border-y-transparent before:border-l-ink" />
        </div>
        {guest && <div className="absolute inset-0 z-40 grid place-items-center bg-black/55 p-4">
          <section {...guestModal} aria-label={guest.nickname} className="max-w-md space-y-3 rounded-lg border-2 border-[#b59555] bg-[#fff3d3] p-5 text-ink">
            <p className="font-bold text-[#705125]">{guest.kind==="npc"?"Visiting NPC":"Player avatar"} · {guest.rating} {guest.kind==="player"?"Elo":"bot rating"}</p>
            <h2 className="font-display text-2xl">{guest.nickname}</h2>
            {guest.kind==="npc" ? <><p>{guest.line}</p><Link className="block font-bold underline" href={"/play?level="+guest.bot}>Play a bot at this level</Link></> :
              <><p>{guest.place?"Rank #"+guest.place:"Provisional"} · {lobby.members.find(p=>p.nickname===guest.nickname)?.online?"Online":"Offline"}</p>
              {lobby.members.some(p=>p.mine) && lobby.members.some(p=>p.nickname===guest.nickname && p.online) && <button
                disabled={lobby.pending} className="block min-h-11 font-bold underline"
                onClick={async()=>{if(await lobby.send({action:"invite",opponent:guest.nickname})) router.push("/road-to-gm/players");}}>Challenge {guest.nickname}</button>}
              {lobby.error && <p role="alert">{lobby.error}</p>}
              <Link className="block font-bold underline" href="/road-to-gm/players">Open players’ club</Link></>}
            <button onClick={closeGuest} className="min-h-11 rounded bg-ink px-4 text-paper">Back to town</button>
          </section>
        </div>}
        {runsOpen && <div className="absolute inset-0 z-40 grid place-items-center overflow-auto bg-black/60 p-4">
          <section {...runModal} aria-label="New Game+" className="max-w-md space-y-4 rounded border-2 border-[#c19959] bg-[#fff1cf] p-5 text-ink shadow-xl">
            <h2 className="font-display text-2xl">New Game+ · {mode}</h2>
            <p>Start at 400 with your championship colors, a gold star and early practice for all four title finals. Earn your ticket and titles again.</p>
            <p>Your original campaign stays playable. Switch between both journeys here.</p>
            <div className="flex flex-wrap gap-3">
              <button className="rounded bg-ink p-3 text-paper" onClick={()=>updateRoad(r=>switchRun(r,Date.now()))}>
                {replay?.active ? "Return to original" : replay ? "Resume New Game+" : "Start New Game+"}
              </button>
              {replay?.active && !duel && <button className="rounded border p-3" onClick={()=>updateRoad(r=>switchRun(r,Date.now(),true))}>Restart New Game+</button>}
              <button className="p-2 underline" onClick={()=>setRunsOpen(false)}>Close</button>
            </div>
          </section>
        </div>}
        {guide && <CityGuide unlocked={hasTravelPass(road)} inHall={inHall} page={guide} here={here} chapter={chapter} country={host} visit={visit} change={setGuide} close={closeGuide}
          walk={stop=>{closeGuide();town.current?.walkTo(stop);}}/>}
        {choosing && <WinterTrip home={country} initial={planned} cancel={outside ? () => setPicking(false) : undefined} booking confirm={code=>{
          saveDestination(mode,code);
          setDestination(code);
          setPicking(false);
          setDeparted(3);
        }}/>}
        {status === "ready" && dreaming && <GrandmasterDream hero={hero} onClose={()=>{
          finishDream(mode);
          setDream(false);
          town.current?.endTalk();
        }}/>}
        {status === "ready" && opening && !choosing && (chapter === 2 ?
          <TicketScene hero={hero} ticket={false} onClose={startChapter}/> :
          <ChapterOpening
            chapter={chapter}
            cards={winterHost ? opening.map(card=>({...card,title:card.title+" / "+winterHost})) : opening}
            trip={tripTo(chapter, country, destination)}
            start={chapter === EPILOGUE_CHAPTER ? "The end" : event ? "Explore the host city" : "Off we go"}
            onStart={startChapter}
          />
        )}
        {(status === "ready" || status === "failed") && sheet && <TournamentPanel tournament={tournament} road={road} hero={hero} onClose={closeSheet} />}
        {status === "ready" && ranking && <RankingsPanel road={road} hero={hero} chapter={chapter} onClose={closeRankings} />}
        {plaza && tables && <PlazaTables road={road} close={() => setTables(false)}
          choose={({ host, duel }) => {
            if (status !== "failed") return town.current?.walkToTable(host) ?? false;
            // Keep the accessible shortcut when WebGL could not open the village.
            router.push(duel ? "/road-to-gm/duel/" + duel : "/road-to-gm/nemesis");
            return true;
          }} />}
        {status === "ready" && !person && !scene && !covered && (
          <>
            {replay?.active && <Link href="/road-to-gm/training" className="absolute bottom-3 right-3 rounded border border-amber-400 bg-stone-900 px-3 py-2 font-bold text-amber-200">★ Training room</Link>}
            <div className="pointer-events-none absolute inset-x-2 top-2 flex flex-wrap items-start justify-between gap-1 sm:inset-x-3 sm:top-3">
              <div className="pointer-events-auto flex items-start gap-2 max-sm:w-full">
                <HeroCard road={road} hero={hero} chapter={chapter} onEdit={onEdit} onRankings={() => setRanking(true)} />
                {tournament && (
                  <button
                    type="button"
                    onClick={() => setAsked(true)}
                    className="rounded-lg min-h-11 bg-amberlight px-3 text-base font-bold hover:bg-[#ffdb9f] max-sm:absolute max-sm:top-full max-sm:left-0 max-sm:mt-2"
                  >
                    {outside || roundsPlayed(tournament,road) ? "Standings" : "Tournaments"}
                  </button>
                )}
              </div>
              {visit ? <button className="pointer-events-auto min-h-11 rounded border border-[#bd9858] bg-[#241c16] px-3 font-bold text-[#ffe3a5]" onClick={()=>setGuide("school")}>
                {new Intl.DisplayNames(["en"],{type:"region"}).of(visit)} · Local bots
              </button> : <button type="button" disabled={!duel} onClick={followGoal}
                className="pointer-events-auto flex min-h-11 max-w-sm items-center gap-3 border border-[#bd9858] bg-[#211b16]/95 px-3 py-2 text-left text-sm leading-snug text-[#fff0ce] shadow-md enabled:hover:bg-[#483528] max-sm:w-full sm:text-base">
                <span>
                {outside && <strong className="block text-[#ffd77d]">Tournament won</strong>}{winterHost && <strong>{winterHost} &middot; </strong>}{goal}.</span>
                {duel && <strong className="ml-auto shrink-0 rounded-sm bg-[#ffd77d] px-2 py-1 text-[#261b10]">{plaza ? "Tables" : quickRound ? "Enter hall" : finished ? "Choose" : event ? "Find table" : "Go"} &rarr;</strong>}
              </button>}
            </div>
            {!visit && (walked || road.won.length > 0) && !guarded && <RivalInvite mode={mode} chapter={chapter} />}
            {!walked && road.won.length === 0 && (
              <p className="pointer-events-none absolute inset-x-3 bottom-3 mx-auto w-fit border border-[#bd9858] bg-[#241d18]/90 px-3 py-1 text-sm text-[#fff0ce]">
                <span className="max-sm:hidden pointer-coarse:hidden">Walk with the arrow keys, or click where you want to go.</span>
                <span className="hidden max-sm:inline pointer-coarse:inline">Tap where you want to go.</span>
              </p>
            )}
          </>
        )}
        {status === "ready" && scene && !covered && (
          <Dialogue
            person="inspector"
            introduce={introduce}
            talk={play(EMPTY_CHAIR, road)}
            onSpeaker={(speaker) => town.current?.speak(speaker)}
            farewell="On my way!"
            beaten={() => false}
            onAccept={() => {}}
            onClose={closeScene}
          />
        )}
        {person && !scene && !covered && (
          <Dialogue
            key={person}
            person={person}
            introduce={introduce}
            talk={linesOf(person)}
            onSpeaker={(speaker) => town.current?.speak(speaker)}
            beaten={(talked) => road.won.includes(talked)}
            onRival={person === "victor" && !guarded && !inHall ? () => router.push("/road-to-gm/nemesis") : undefined}
            onAccept={(challenge) => router.push(`/road-to-gm/duel/${challenge}`)}
            onClose={endTalk}
          />
        )}
        {!choosing && status === "loading" && (
          <p role="status" className="absolute inset-0 grid place-content-center text-center text-xl text-paper">
            {inHall ? "Opening the hall…" : "Building the town…"}
          </p>
        )}
        {status === "failed" && (
          <div className="absolute inset-0 grid place-content-center gap-3 p-6 text-center text-xl text-paper">
            <p>We couldn&apos;t open the village. Check your connection and try again.</p>
            <button
              type="button"
              onClick={() => setAttempt(attempt + 1)}
              className="rounded-lg mx-auto min-h-12 bg-amberlight px-5 font-bold text-ink hover:bg-[#ffdb9f]"
            >
              Try again
            </button>
            {finished ? <button className="font-bold underline" onClick={followGoal}>Results and next events</button> : plaza ? <button className="font-bold underline" onClick={() => setTables(true)}>Choose a table</button> : duel && (
              <Link href={`/road-to-gm/duel/${duel}`} className="font-bold underline">
                Play the next duel without it
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** O rating e o lugar de quem fala, como "640, No. 65 in the city". */
function describe(person: PersonId, road: Road, chapter: number) {
  const standing = standingOf(person, chapter);
  const place = placeOf(person, road, chapter);
  return standing ? [`Rating ${standing.rating}`, ...(place ? [writePlace(place)] : [])].join(", ") : null;
}

/**
 * Quem volta aparece onde parou. Se o salão ainda não abriu para ela, no começo da cidade. E quem chega a
 * um capítulo em que o lugar mudou começa de frente para a novidade.
 */
function startIn(place: PlaceId, chapter: number, mode: Difficulty) {
  const saved = readPlace(mode);
  const { start } = mapOf(place, chapter);
  const changed = readChapter(mode) < chapter;
  return saved.place === place && !changed ? saved.cell : start;
}
