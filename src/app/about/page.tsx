import type { Metadata } from "next";
import { Panel } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "About" };

const CREDITS = [
  { name: "Stockfish.js", href: "https://github.com/nmrugg/stockfish.js", text: "calculates the opponents' moves and your coach's advice. GPL license." },
  { name: "Lichess openings list", href: "https://github.com/lichess-org/chess-openings", text: "gives the names in the opening training. Public domain." },
  { name: "Lichess games", href: "https://www.kaggle.com/datasets/datasnaek/chess", text: "played by people taught our opponents to move more like humans, and show how often each opening move is played and wins. Public domain." },
  { name: "flag-icons", href: "https://github.com/lipis/flag-icons", text: "draws the flags in Road To GM. MIT license." },
];

export default function AboutPage() {
  return (
    <Panel className="mx-auto max-w-3xl p-5 sm:p-8">
      <h1 className="font-display text-3xl">About</h1>
      <p className="mt-3">
        BlunderCoach is a free chess site for people who want to improve and have fun on the way. Play against the
        computer, let a coach show you the mistakes you repeat, or become a Grandmaster in a small 3D town.
      </p>
      <h2 className="mt-6 font-display text-xl">About the ratings</h2>
      <p className="mt-1">
        The numbers next to our opponents are estimates. We measured them in games between the opponents themselves, and
        we will adjust them as people play. Your rating here can differ from your rating on other sites.
      </p>
      <h2 className="mt-6 font-display text-xl">Thanks to</h2>
      <ul className="mt-1 list-disc pl-6">
        {CREDITS.map(({ name, href, text }) => (
          <li key={name}>
            <a href={href} className="font-bold underline">
              {name}
            </a>{" "}
            {text}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-base text-ink-soft">BlunderCoach is not affiliated with Chess.com or Lichess.</p>
    </Panel>
  );
}
