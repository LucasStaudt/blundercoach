import Link from "next/link";
import type { Metadata } from "next";
import Image from "next/image";
import cidade from "@/assets/cidade.jpg";
import { PieceIcon, type PieceCode } from "@/components/board/PieceIcon";
import { StartRoad, RoadAwards } from "@/components/town/StartRoad";
import { Panel } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "Road To GM" };

const JOURNEY: { piece: PieceCode; title: string; text: string }[] = [
  { piece: "p", title: "A kid in the square", text: "The table wobbles. A kid challenges you to a pawn race." },
  { piece: "b", title: "New pieces", text: "Beat Bishop, and the bishops join you." },
  { piece: "r", title: "Tournaments", text: "Climb the Top 100 of your city, your region and your country." },
  { piece: "q", title: "Grandmaster", text: "NM, FM, IM, GM. And then, number one in the world." },
  { piece: "k", title: "The other chair", text: "Who kept the Park Master waiting all these years?" },
];

export default function RoadToGmPage() {
  return (
    <>
      <Panel className="overflow-hidden bg-linear-to-br from-amber-50 to-white md:grid md:grid-cols-[40%_1fr] xl:grid-cols-2">
        <div className="relative h-[clamp(96px,17dvh,160px)] md:h-auto">
          <Image fill
            src={cidade}
            alt="An adventurer meets Bishop at the village chessboard"
            preload
            sizes="(min-width: 768px) 45rem, 100vw"
            className="object-cover object-[58%_50%]"
          />
        </div>
        <div className="p-4 xl:px-7 xl:py-[clamp(16px,3dvh,28px)]">
          <h1 className="font-display text-3xl">Road To GM</h1>
          <p className="mt-2 max-w-[60ch]">
            You wake up in the square with three pawns. Win pieces, enter tournaments and chase the world title.
          </p>
          <StartRoad />
          <Link href="/road-to-gm/nemesis" className="text-link text-lagoon">Meet your rival or play a rematch</Link>
        </div>
      </Panel>

      <RoadAwards />
      <h2 className="mt-6 font-display text-2xl text-paper">The journey</h2>
      <ol className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {JOURNEY.map((step) => (
          <li key={step.title}>
            <Panel className="flex h-full items-center gap-3 bg-harbor! p-4 text-white xl:flex-col xl:items-start xl:gap-2">
              <PieceIcon piece={step.piece} className="size-11 shrink-0 rounded-lg bg-amber-100 p-1" />
              <div>
                <h3 className="font-display text-lg leading-tight">{step.title}</h3>
                <p className="mt-1 text-sm leading-snug text-slate-200">{step.text}</p>
              </div>
            </Panel>
          </li>
        ))}
      </ol>
    </>
  );
}
