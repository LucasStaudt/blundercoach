"use client";

import { ActionButton } from "@/components/board/MatchPanel";
import { useModal } from "@/components/ui/useModal";
import { Letters } from "@/components/road/Letters";
import type { Hero, Road } from "@/core/road/road";
import { roundsPlayed, writePoints, type EntrantId, type Pairing, type Tournament } from "@/core/road/tournament";
import { flagOf } from "./flag";
import { countryOf, nameOf, rowsAfter } from "./standings";

interface TournamentPanelProps {
  tournament: Tournament;
  road: Road;
  hero: Hero;
  onClose: () => void;
}

/** A folha do torneio: a tabela, o que aconteceu na última rodada e quem joga com quem na próxima. */
export function TournamentPanel({ tournament, road, hero, onClose }: TournamentPanelProps) {
  const modal = useModal(undefined, onClose);
  const { title, welcome, champion, trophy, rounds, flags } = tournament;
  const played = roundsPlayed(tournament, road);
  const over = played === rounds.length;

  return (
    <div className="absolute inset-0 z-2 flex items-center justify-center p-3">
      <section
        {...modal}
        aria-label={title}
        className="flex max-h-full w-full max-w-3xl flex-col border-4 border-ink bg-paper shadow-none! outline-none!"
      >
        <div tabIndex={0} className="min-h-0 overflow-y-auto p-4 sm:p-5">
          <h2 className="font-display text-2xl leading-tight">{over ? champion : title}</h2>
          <p className="mt-1 leading-snug">
            {over
              ? trophy
              : played === 0
                ? welcome
                : `Round ${played} of ${rounds.length} is over. You won, so you play on.`}
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <section>
              <h3 className="font-display text-lg">{played === 0 ? "Players" : over ? "Final standings" : "Standings"}</h3>
              <Standings tournament={tournament} played={played} road={road} hero={hero} />
            </section>
            {/* No celular, a próxima partida vem antes da tabela. */}
            <div className={`grid content-start gap-4 ${over ? "" : "max-sm:order-first"}`}>
              {!over && <Games title={`Round ${played + 1}`} pairings={rounds[played]} hero={hero} flags={flags} />}
              {played > 0 && <Games title={`Round ${played} results`} pairings={rounds[played - 1]} hero={hero} flags={flags} done />}
            </div>
          </div>
        </div>
        <div className="shrink-0 border-t-2 border-ink px-4 pb-4 sm:px-5">
          <ActionButton onClick={onClose} main>
            {over ? "Take a bow" : "To the boards"}
          </ActionButton>
        </div>
      </section>
    </div>
  );
}

function Standings({ tournament, played, road, hero }: { tournament: Tournament; played: number; road: Road; hero: Hero }) {
  return (
    <table className="mt-1 w-full border-2 border-ink text-base">
      <thead className="bg-ink text-left text-paper">
        <tr>
          <th scope="col" className="w-8 py-1 pl-2">
            <span className="sr-only">Place</span>#
          </th>
          <th scope="col" className="py-1">
            Player
          </th>
          <th scope="col" className="py-1 pr-3 text-right">
            Rating
          </th>
          <th scope="col" className="py-1 pr-2 text-right">
            Points
          </th>
        </tr>
      </thead>
      <tbody>
        {rowsAfter(tournament, played, road, hero).map(({ id, place, name, letters, rating, points, you }) => (
          <tr key={id} className={`border-t border-ink/25 ${you ? "bg-gold font-bold" : ""}`}>
            <td className="py-0.5 pl-2 tabular-nums">{place}</td>
            <th scope="row" className={`py-0.5 text-left ${you ? "" : "font-normal"}`}>
              {tournament.flags && <Flag id={id} hero={hero} />}
              <Letters letters={letters} />
              {name}
              {you && " (you)"}
            </th>
            <td className="py-0.5 pr-3 text-right tabular-nums">{rating}</td>
            <td className="py-0.5 pr-2 text-right font-bold tabular-nums">{writePoints(points)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

interface GamesProps {
  title: string;
  pairings: readonly Pairing[];
  hero: Hero;
  flags?: boolean;
  done?: boolean;
}

function Games({ title, pairings, hero, flags = false, done = false }: GamesProps) {
  return (
    <section>
      <h3 className="font-display text-lg">{title}</h3>
      <ol className="mt-1 border-2 border-ink text-base">
        {pairings.map(({ players: [first, second], score }, board) => (
          <li
            key={first}
            className={`grid grid-cols-[1.5rem_1fr_auto_1fr] items-center gap-2 px-2 py-1 not-first:border-t not-first:border-ink/25 ${first === "you" ? "bg-gold font-bold" : ""}`}
          >
            <span className="tabular-nums">
              <span className="sr-only">Board </span>
              {board + 1}
            </span>
            <span className="flex items-center">
              {flags && <Flag id={first} hero={hero} pairing />}
              {nameOf(first, hero)}
            </span>
            <span className="text-center font-bold whitespace-nowrap tabular-nums">
              {done ? `${writePoints(score)} : ${writePoints(1 - score)}` : "vs"}
            </span>
            <span className="flex items-center justify-end text-right">
              {nameOf(second, hero)}
              {flags && <Flag id={second} hero={hero} pairing after />}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

interface FlagProps {
  id: EntrantId;
  hero: Hero;
  /** Na lista de partidas, que no celular não tem espaço para bandeiras. Elas já estão na tabela. */
  pairing?: boolean;
  /** Depois do nome, e não antes. */
  after?: boolean;
}

/** A bandeira ao lado do nome. Quem escolheu nenhum país fica sem. */
function Flag({ id, hero, pairing = false, after = false }: FlagProps) {
  const url = flagOf(countryOf(id, hero));
  // eslint-disable-next-line @next/next/no-img-element -- são SVGs pequenos, que o next/image não melhora.
  return url && <img src={url} alt="" className={`inline-block h-3.5 w-5 shrink-0 border border-ink/40 object-cover ${after ? "ml-1.5" : "mr-1.5"} ${pairing ? "max-sm:hidden" : ""}`} />;
}
