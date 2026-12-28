import type { Metadata } from "next";
import { Panel } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "About" };

const CREDITS = [
  { name: "Lichess openings list", href: "https://github.com/lichess-org/chess-openings", text: "gives the names in the opening training. Public domain." },
  { name: "Lichess games", href: "https://database.lichess.org/", text: "played by people taught our opponents to move more like humans, show how often each opening move is played and wins, and let us estimate your rating from your moves. Public domain." },
  { name: "Lichess puzzles", href: "https://database.lichess.org/#puzzles", text: "are the real chances in Tactics, with ratings that come from the people who tried them. The ghosts come from the Lichess games above. Public domain." },
  { name: "flag-icons", href: "https://github.com/lipis/flag-icons", text: "draws the flags in Road To GM. MIT license." },
  { name: "Natural Earth", href: "https://www.naturalearthdata.com", text: "drew the world map in Road To GM. Public domain." },
];

export default function AboutPage() {
  return (
    <Panel className="mx-auto max-w-3xl p-5 sm:p-8">
      <h1 className="font-display text-3xl">About</h1>
      <p className="mt-3">
        BlunderCoach is a free chess site for people who want to improve and have fun on the way. Play against the
        computer, let a coach show you the mistakes you repeat, or become a Grandmaster in a medieval village.
      </p>
      <h2 className="mt-6 font-display text-xl">About the ratings</h2>
      <p className="mt-1">
        The numbers next to our opponents are estimates. We measured them in games between the opponents themselves, and
        we will adjust them as people play. Your rating here can differ from your rating on other sites.
      </p>
      <h2 className="mt-6 font-display text-xl">Thanks to</h2>
      <ul className="mt-1 list-disc pl-6">
        <li>
          <strong>Stockfish.js 19.0.2</strong> calculates the opponents&apos; moves and your coach&apos;s advice. It is
          free software under the GNU GPL v3.{" "}
          <a href="/engine/licenca-gpl.txt" className="font-bold underline">
            Read the license
          </a>{" "}
          or{" "}
          <a href="https://github.com/nmrugg/stockfish.js/tree/v19.0.2" className="font-bold underline">
            get the source code of this version
          </a>
          .
        </li>
        {CREDITS.map(({ name, href, text }) => (
          <li key={name}>
            <a href={href} className="font-bold underline">
              {name}
            </a>{" "}
            {text}
          </li>
        ))}
      </ul>
      <p className="mt-3">
        The site is built with Next.js, React, three.js, chess.js and other open projects.{" "}
        <a href="/licenses.txt" className="font-bold underline">
          Read all the licenses
        </a>
        .
      </p>
      <p className="mt-6 text-base text-ink-soft">BlunderCoach is not affiliated with Chess.com or Lichess.</p>
    </Panel>
  );
}
