import type { Metadata } from "next";
import Image from "next/image";
import cidade from "@/assets/cidade.jpg";
import { PieceIcon, type PieceCode } from "@/components/board/PieceIcon";
import { StartRoad } from "@/components/town/StartRoad";
import { Panel } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "Road To GM" };

const JOURNEY: { piece: PieceCode; title: string; text: string }[] = [
  { piece: "p", title: "A kid in the square", text: "Just a king and pawns against the locals." },
  { piece: "b", title: "New pieces", text: "Beat Bishop, and the bishops join you." },
  { piece: "r", title: "Tournaments", text: "You grow up and represent your country." },
  { piece: "q", title: "Grandmaster", text: "And then, best in the world." },
  { piece: "k", title: "The invasion", text: "Aliens want to see what we are made of." },
];

export default function RoadToGmPage() {
  return (
    <>
      <Panel className="md:grid md:grid-cols-[minmax(0,1fr)_21rem] lg:grid-cols-[minmax(0,1fr)_25rem]">
        <Image
          src={cidade}
          alt="Miniature town with a chessboard square, where the hero meets Bishop"
          preload
          sizes="(min-width: 768px) 45rem, 100vw"
          className="aspect-[2/1] size-full border-b-4 border-ink object-cover object-[62%_50%] md:aspect-auto md:max-h-[26rem] md:border-r-4 md:border-b-0"
        />
        <div className="p-5 sm:p-7">
          <h1 className="font-display text-4xl">Road To GM</h1>
          <p className="mt-2 max-w-[60ch]">
            A chess RPG. Walk around a 3D town, challenge the locals, and grow from a kid in the square
            to the top of the world.
          </p>
          <StartRoad />
          <p className="mt-4 text-base text-ink-soft">
            Two chapters are open: win your first pieces from the locals, then grow up and play the regional tournament.
          </p>
        </div>
      </Panel>

      <h2 className="mt-12 font-display text-2xl text-paper">The journey</h2>
      <ol className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {JOURNEY.map((step) => (
          <li key={step.title}>
            <Panel className="flex h-full items-center gap-4 p-4 xl:flex-col xl:items-start xl:gap-2">
              <PieceIcon piece={step.piece} className="size-14 shrink-0" />
              <div>
                <h3 className="font-display text-lg leading-tight">{step.title}</h3>
                <p className="mt-1 leading-snug">{step.text}</p>
              </div>
            </Panel>
          </li>
        ))}
      </ol>
    </>
  );
}
