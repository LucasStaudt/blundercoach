import { ChessDNA } from "@/components/coach/ChessDNA";
import Image from "next/image";
import Link from "next/link";
import cidade from "@/assets/cidade.jpg";
import { BoardPreview } from "@/components/board/BoardPreview";
import { LivingBoardPreview } from "@/components/powers/LivingBoardPreview";
import { ModeRating } from "@/components/progress/ModeRating";
import { PickUp } from "@/components/progress/PickUp";
import { GhostIcon, RealIcon } from "@/components/tactics/CallIcons";
import { Panel } from "@/components/ui/Panel";
import { rpg, coach, play, powers, tactics, type Mode } from "@/config/navigation";
import { BLUNDER, START_POSITION } from "@/config/samples";
import { NemesisIcon } from "@/components/road/NemesisIcon";

function ModeText({ mode }: { mode: Mode }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2 className="font-display text-2xl leading-tight">
          <Link href={mode.href} className="after:absolute after:inset-0">
            {mode.name}
          </Link>
        </h2>
        <ModeRating mode={mode.href} />
      </div>
      <p className="mt-1 leading-snug text-pretty">{mode.summary}</p>
      <span className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-lagoon text-white px-3 font-display text-base whitespace-nowrap group-hover:bg-[#4435a0] group-hover:text-white">
        {mode.action}
      </span>
    </>
  );
}

const CARD = "group relative transition-transform hover:-translate-y-1 motion-reduce:transition-none";
const WIDE_CARD = "sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]";
const PICTURE = "h-28 w-full border-b border-ink/10 sm:h-full sm:min-h-44 sm:border-r sm:border-b-0";

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">BlunderCoach</h1>
      <div className="flex flex-col gap-[clamp(12px,2dvh,20px)]">
        <Panel className="grid overflow-hidden md:grid-cols-[minmax(0,1fr)_38%] xl:grid-cols-[1fr_44%]">
          <div className="self-center px-4 py-3 sm:px-6 sm:py-[clamp(14px,2.5dvh,28px)]">
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <h2 className="font-display text-2xl sm:text-3xl">{rpg.name}</h2>
              <Link href="/learn" className="text-link text-sm text-lagoon">Learn the rules</Link>
            </div>
            <p className="mt-1 leading-snug">Win your first trophy, travel the world and outplay a rival who remembers your mistakes.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={rpg.href} className="action-main px-3 sm:px-5">Enter campaign</Link>
              <Link href="/play/online" className="action-quiet px-3 sm:px-5">Play online</Link>
            </div>
          </div>
          <Link href={rpg.href} className="group relative min-h-24 overflow-hidden border-t border-ink/10 md:border-t-0 md:border-l">
            <Image src={cidade} alt="The town square in Road To GM" fill preload sizes="(min-width:768px) 45vw, 100vw" className="object-cover object-[62%_50%] transition-transform group-hover:scale-105 motion-reduce:transition-none"/>
          </Link>
        </Panel>
        <PickUp><ChessDNA /></PickUp>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel className={CARD + " " + WIDE_CARD}>
          <div className={PICTURE + " relative overflow-hidden bg-board-light"}>
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
              <BoardPreview {...BLUNDER} />
            </div>
          </div>
          <div className="p-5"><ModeText mode={coach} /></div>
        </Panel>
        <Panel className={CARD + " " + WIDE_CARD}>
          <div className={PICTURE + " relative overflow-hidden"}>
            {/* No celular a figura é baixa, e o meio do tabuleiro estaria vazio. */}
            <div className="absolute inset-x-0 max-sm:bottom-0 sm:top-1/2 sm:-translate-y-1/2">
              <BoardPreview position={START_POSITION} label="Starting position"/>
            </div>
          </div>
          <div className="p-5"><ModeText mode={play} /></div>
        </Panel>
        <Panel className={`${CARD} ${WIDE_CARD}`}>
          <div className={`relative overflow-hidden ${PICTURE}`}>
            <div className="absolute inset-x-0 top-1/2 -translate-y-[56%] sm:-left-10 sm:w-[20rem]">
              <LivingBoardPreview />
            </div>
          </div>
          <div className="p-5">
            <ModeText mode={powers} />
          </div>
        </Panel>
        <Panel className={CARD + " flex items-center gap-4 p-5"}>
          <NemesisIcon className="w-24 shrink-0 sm:w-32"/>
          <div>
            <h2 className="font-display text-2xl">Nemesis</h2>
            <p className="mt-1 leading-snug">Victor studies your mistakes. Can you beat him at his own game?</p>
            <Link href="/road-to-gm/nemesis" className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-amberlight px-3 font-display text-base after:absolute after:inset-0 hover:bg-[#ffdb9f]">Face Victor</Link>
          </div>
        </Panel>
        <Panel className={CARD + " flex items-center gap-4 p-5"}>
          <GhostIcon className="w-24 shrink-0 sm:w-32"/>
          <div>
            <h2 className="font-display text-2xl">Spot the difference</h2>
            <p className="mt-1 leading-snug">One piece moved. Which board still has a winning tactic?</p>
            <Link href="/tactics/twins" className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-amberlight px-3 font-display text-base after:absolute after:inset-0 hover:bg-[#ffdb9f]">Compare positions</Link>
          </div>
        </Panel>
        <Panel className={`${CARD} ${WIDE_CARD}`}>
          <div className={`grid grid-cols-2 place-items-center bg-board-light px-4 ${PICTURE}`}>
            <RealIcon className="h-24 sm:h-28" />
            <GhostIcon className="h-24 sm:h-28" />
          </div>
          <div className="p-5">
            <ModeText mode={tactics} />
          </div>
        </Panel>
      </div>
    </>
  );
}
