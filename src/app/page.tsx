import Image from "next/image";
import Link from "next/link";
import cidade from "@/assets/cidade.jpg";
import { BoardPreview } from "@/components/board/BoardPreview";
import { PickUp } from "@/components/progress/PickUp";
import { Panel } from "@/components/ui/Panel";
import { MODES, type Mode } from "@/config/navigation";
import { BLUNDER, START_POSITION } from "@/config/samples";
import { siteConfig } from "@/config/site";

function ModeText({ mode }: { mode: Mode }) {
  return (
    <>
      <h2 className="font-display text-2xl leading-tight">
        <Link href={mode.href} className="after:absolute after:inset-0">
          {mode.name}
        </Link>
      </h2>
      <p className="mt-1 leading-snug text-pretty">{mode.summary}</p>
      <span className="mt-3 inline-flex min-h-11 items-center border-2 border-ink bg-sun px-3 font-display text-base whitespace-nowrap group-hover:bg-gold">
        {mode.action}
      </span>
    </>
  );
}

const CARD = "group relative transition-transform hover:-translate-y-1 motion-reduce:transition-none";
const WIDE_CARD = "sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]";
const PICTURE = "h-28 w-full border-b-4 border-ink sm:h-full sm:min-h-44 sm:border-r-4 sm:border-b-0";

export default function HomePage() {
  const [play, coach, rpg] = MODES;
  return (
    <>
      <h1 className="text-balance font-display text-3xl leading-tight text-paper sm:text-4xl">
        How do you want to play today?
      </h1>
      <p className="mt-2 text-paper">
        {siteConfig.tagline} New to chess?{" "}
        <Link href="/learn" className="font-bold underline">
          Learn how to play
        </Link>
        .
      </p>

      <PickUp />

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
        <Panel className={`${CARD} grid grid-cols-[minmax(0,1fr)_8rem] items-center gap-4 p-5 sm:grid-cols-[minmax(0,1fr)_12rem] lg:row-span-2 lg:grid-cols-1 lg:content-between`}>
          <div className="lg:order-last">
            <ModeText mode={play} />
          </div>
          <div className="mx-auto w-full max-w-56 xl:max-w-64">
            <BoardPreview position={START_POSITION} label="Board in the starting position" />
          </div>
        </Panel>

        <Panel className={`${CARD} ${WIDE_CARD}`}>
          <div className={`relative overflow-hidden ${PICTURE}`}>
            <div className="absolute inset-x-0 top-1/2 -translate-y-[56%] sm:-left-28 sm:w-[28rem]">
              <BoardPreview {...BLUNDER} />
            </div>
          </div>
          <div className="p-5">
            <ModeText mode={coach} />
          </div>
        </Panel>

        <Panel className={`${CARD} ${WIDE_CARD}`}>
          <Image
            src={cidade}
            alt="Miniature town with a chessboard square, where the hero meets Bishop"
            sizes="(min-width: 640px) 20rem, 100vw"
            className={`object-cover object-[62%_40%] ${PICTURE}`}
          />
          <div className="p-5">
            <ModeText mode={rpg} />
          </div>
        </Panel>
      </div>
    </>
  );
}
