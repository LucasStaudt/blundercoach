"use client";

import { seedFor } from "@/core/road/field";
import Link from "next/link";
import { useModal } from "@/components/ui/useModal";
import { Letters } from "@/components/road/Letters";
import type { Hero, Road } from "@/core/road/road";
import { resultsAt, roundsPlayed, writePoints, type EntrantId, type Pairing, type Tournament } from "@/core/road/tournament";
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
    <div className="absolute inset-0 z-2 flex items-center justify-center bg-black/40 p-3">
      <section
        {...modal}
        aria-label={title}
        className="flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-paper shadow-none! outline-none!"
      >
        <div tabIndex={0} className="min-h-0 overflow-y-auto p-4 sm:p-5">
          <h2 className="font-display text-2xl leading-tight">{over ? champion : title}</h2>
          <p className="mt-1 leading-snug">
            {over
              ? trophy
              : played === 0
                ? welcome
                : `Round ${played} of ${rounds.length} is over. A win scores 1, a draw ½ and a loss 0.`}
          </p>
          {seedFor(tournament,tournament.entrants[0],hero.country) && <p className="mt-2 text-sm text-ink-soft">Simulated games. Opponent ratings from the December 2026 archive. Bot strength follows your difficulty setting.</p>}
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <section>
              <h3 className="font-display text-lg">{played === 0 ? "Players" : over ? "Final standings" : "Standings"}</h3>
              <Standings tournament={tournament} played={played} road={road} hero={hero} />
            </section>
            <div className={`grid content-start gap-4 ${played === 0 ? "max-sm:order-first" : ""}`}>
              {!over && <Games tournament={tournament} title={`Round ${played + 1}`} pairings={rounds[played]} hero={hero} flags={flags} />}
              {played > 0 && <Games tournament={tournament} title={`Round ${played} results`} pairings={resultsAt(tournament,played - 1,road)} hero={hero} flags={flags} done />}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 border-t border-ink/10 p-3">
          {over ? <button type="button" className="action-main w-full" onClick={onClose}>Take a bow</button> : <>
            <button type="button" className="action-quiet" onClick={onClose}>Explore</button>
            <Link className="action-main grow text-center" onClick={onClose} href={"/road-to-gm/duel/" + tournament.duels[played]}>
              Round {played + 1} · Play {nameOf(rounds[played][0].players[1], hero, tournament)}
            </Link>
          </>}
        </div>
      </section>
    </div>
  );
}

export function RoundReport({ tournament, road, hero, completed }: Omit<TournamentPanelProps, "onClose"> & {completed?:number}) {
  const played = completed ?? roundsPlayed(tournament, road);
  const me = rowsAfter(tournament, played, road, hero).find(row => row.you);
  if (!me || !played) return null;
  return (
    <section className="mt-3 rounded-xl bg-stone-50 p-3 text-sm" aria-label="Tournament results">
      <h2 className="font-bold">{tournament.title} · {played}/{tournament.rounds.length}</h2>
      <p className="mb-2 text-lagoon">
        {played === tournament.rounds.length && me.place === 1 ? "Champion" : "Place #" + me.place}
        {" · "}{writePoints(me.points)} {me.points === 1 ? "point" : "points"}
        {" · "}Tiebreak {writePoints(me.tiebreak)}
      </p>
      {played === tournament.rounds.length && me.place !== 1 && <p className="mb-2 font-bold">Tournament over. Return to the hall for a new attempt.</p>}
      <Standings tournament={tournament} played={played} road={road} hero={hero} />
      <details className="mt-1">
        <summary className="py-2 font-semibold text-lagoon">Other boards &amp; tiebreaks</summary>
        <Games tournament={tournament} title={`Round ${played} results`} pairings={resultsAt(tournament,played - 1,road)} hero={hero} flags={tournament.flags} done />
        <p className="mt-2 text-ink-soft">Ties are broken by the total points of the opponents you have played, then by entry order.</p>
      </details>
    </section>
  );
}

function Standings({ tournament, played, road, hero }: { tournament: Tournament; played: number; road: Road; hero: Hero }) {
  return (
    <table aria-label="Tournament standings" className="mt-1 w-full text-sm">
      <thead className="text-left text-ink-soft">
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
          <tr key={id} className={`border-t border-ink/10 ${you ? "bg-mist font-bold" : ""}`}>
            <td className="py-0.5 pl-2 tabular-nums">{place}</td>
            <th scope="row" className={`py-0.5 text-left [overflow-wrap:anywhere] ${you ? "" : "font-normal"}`}>
              {tournament.flags && <Flag tournament={tournament} id={id} hero={hero} />}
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
  tournament: Tournament;
  title: string;
  pairings: readonly Pairing[];
  hero: Hero;
  flags?: boolean;
  done?: boolean;
}

function Games({ tournament, title, pairings, hero, flags = false, done = false }: GamesProps) {
  return (
    <section>
      <h3 className="font-display text-lg">{title}</h3>
      <ol className="mt-1 text-sm [overflow-wrap:anywhere]">
        {pairings.map(({ players: [first, second], score }, board) => (
          <li
            key={first}
            className={`grid grid-cols-[1.5rem_1fr_auto_1fr] items-center gap-2 px-2 py-1 not-first:border-t not-first:border-ink/10 ${first === "you" ? "rounded-lg bg-mist font-bold" : ""}`}
          >
            <span className="tabular-nums">
              <span className="sr-only">Board </span>
              {board + 1}
            </span>
            <span className="flex items-center">
              {flags && <Flag tournament={tournament} id={first} hero={hero} pairing />}
              {nameOf(first, hero, tournament)}
            </span>
            <span className="text-center font-bold whitespace-nowrap tabular-nums">
              {done ? `${writePoints(score)} : ${writePoints(1 - score)}` : "vs"}
            </span>
            <span className="flex items-center justify-end text-right">
              {nameOf(second, hero, tournament)}
              {flags && <Flag tournament={tournament} id={second} hero={hero} pairing after />}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

interface FlagProps {
  tournament: Tournament;
  id: EntrantId;
  hero: Hero;
  /** Na lista de partidas, que no celular não tem espaço para bandeiras. Elas já estão na tabela. */
  pairing?: boolean;
  /** Depois do nome, e não antes. */
  after?: boolean;
}

/** A bandeira ao lado do nome. Quem escolheu nenhum país fica sem. */
function Flag({ tournament, id, hero, pairing = false, after = false }: FlagProps) {
  const url = flagOf(countryOf(id, hero, tournament));
  // eslint-disable-next-line @next/next/no-img-element -- são SVGs pequenos, que o next/image não melhora.
  return url && <img src={url} alt="" className={`inline-block h-3.5 w-5 shrink-0 border border-ink/40 object-cover ${after ? "ml-1.5" : "mr-1.5"} ${pairing ? "max-sm:hidden" : ""}`} />;
}
