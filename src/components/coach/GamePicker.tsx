"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { useFinishedGames } from "@/components/play/finishedGames";
import { describeGame } from "@/components/play/gameText";
import type { Color, Game } from "@/core/chess/game";
import { readPgn, type ImportedGame } from "@/core/coach/pgn";
import { PlayerNotFound, recentGames, type ChessComGame } from "@/lib/chesscom";

export interface PickedGame {
  game: Game;
  player: Color;
  title: string;
}

interface GamePickerProps {
  onPick: (picked: PickedGame) => void;
  onPickAll: (picked: PickedGame[]) => void;
}

type Source = "here" | "chesscom" | "pgn";

const SOURCES: { id: Source; name: string }[] = [
  { id: "here", name: "Played here" },
  { id: "chesscom", name: "Chess.com" },
  { id: "pgn", name: "Paste PGN" },
];
const FIELD = "mt-1 block w-full border-2 border-ink bg-paper px-3";

/** De onde vem a partida que o treinador vai olhar. */
export function GamePicker({ onPick, onPickAll }: GamePickerProps) {
  const played = useFinishedGames().length > 0;
  const [chosen, setSource] = useState<Source | null>(null);
  // Quem ainda não jogou aqui não precisa começar numa lista vazia.
  const source = chosen ?? (played ? "here" : "chesscom");
  return (
    <section>
      <h2 className="font-display text-xl">Fix your mistakes</h2>
      <p className="mt-1">Choose a game, and go back to the moves that cost you the most.</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {SOURCES.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === source}
            onClick={() => setSource(id)}
            className={`min-h-11 border-2 border-ink px-1 text-base font-bold leading-tight ${
              id === source ? "bg-gold" : "hover:bg-board-light"
            }`}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="mt-3">
        {source === "here" && <PlayedHere onPick={onPick} onPickAll={onPickAll} />}
        {source === "chesscom" && <FromChessCom onPick={onPick} onPickAll={onPickAll} />}
        {source === "pgn" && <FromPgn onPick={onPick} />}
      </div>
    </section>
  );
}

function PlayedHere({ onPick, onPickAll }: GamePickerProps) {
  const games = useFinishedGames();
  if (games.length === 0) {
    return (
      <p>
        You haven&apos;t finished a game here yet.{" "}
        <Link href="/play" className="font-bold underline">
          Play one now
        </Link>
      </p>
    );
  }
  const picks = games.map(({ level, outcome, player, game }) => ({
    game,
    player,
    title: `You ${describeGame({ level, outcome })}`,
  }));
  return (
    <>
      <AllGames picks={picks} onPickAll={onPickAll} />
      <ul className="flex flex-col gap-1.5">
        {picks.map((picked, index) => (
          <GameRow
            key={games[index].at}
            onClick={() => onPick(picked)}
            detail={`${Math.ceil(picked.game.moves.length / 2)} moves`}
          >
            {picked.title}
          </GameRow>
        ))}
      </ul>
    </>
  );
}

function FromChessCom({ onPick, onPickAll }: GamePickerProps) {
  const [username, setUsername] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "missing" | "failed" | ChessComGame[]>("idle");

  function search(event: FormEvent) {
    event.preventDefault();
    setState("loading");
    recentGames(username).then(setState, (error) =>
      setState(error instanceof PlayerNotFound ? "missing" : "failed"),
    );
  }

  function prepare({ pgn, white, black }: ChessComGame): PickedGame | null {
    const found = readPgn(pgn);
    const player = white.username.toLowerCase() === username.trim().toLowerCase() ? "white" : "black";
    return found && { game: found.game, player, title: `${white.username} vs ${black.username}` };
  }

  function pick(game: ChessComGame) {
    const picked = prepare(game);
    if (picked) onPick(picked);
    else setState("failed");
  }

  return (
    <form onSubmit={search}>
      <label className="font-bold">
        Chess.com username
        <input
          required
          value={username}
          onChange={(event) => {
            setUsername(event.target.value);
            setState("idle");
          }}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={`${FIELD} min-h-11`}
        />
      </label>
      <p className="mt-1 text-base text-ink-soft">
        We only read public games. BlunderCoach is not affiliated with Chess.com.
      </p>
      <button type="submit" className="mt-3 min-h-12 w-full border-2 border-ink bg-sun px-4 font-display hover:bg-gold">
        Find my games
      </button>
      <div aria-live="polite" className="mt-3">
        {state === "loading" && "Looking for your games…"}
        {state === "missing" && "We couldn't find that username. Check the spelling and try again."}
        {state === "failed" && "We couldn't get your games from Chess.com. Try again, or paste the PGN."}
        {Array.isArray(state) && state.length === 0 && "No recent games found for this player."}
        {Array.isArray(state) && (
          <AllGames picks={state.map(prepare).filter((picked) => picked !== null)} onPickAll={onPickAll} />
        )}
        {Array.isArray(state) && (
          <ul className="flex flex-col gap-1.5">
            {state.map((game) => (
              <GameRow
                key={game.url}
                onClick={() => pick(game)}
                detail={`${game.timeClass}, ${new Date(game.endTime * 1000).toLocaleDateString("en-US")}`}
              >
                {game.white.username} vs {game.black.username}
              </GameRow>
            ))}
          </ul>
        )}
      </div>
    </form>
  );
}

function FromPgn({ onPick }: { onPick: (picked: PickedGame) => void }) {
  const [text, setText] = useState("");
  const [found, setFound] = useState<ImportedGame | "invalid" | null>(null);

  function pick(player: Color) {
    if (found && found !== "invalid") {
      onPick({ game: found.game, player, title: `${found.white} vs ${found.black}` });
    }
  }

  return (
    <div>
      <label className="font-bold">
        PGN of one game
        <textarea
          rows={5}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setFound(null);
          }}
          className={`${FIELD} py-2 text-base font-medium`}
        />
      </label>
      {found && found !== "invalid" ? (
        <div className="mt-2">
          <p className="font-bold">Which side did you play?</p>
          <div className="grid grid-cols-2 gap-3">
            <ActionButton onClick={() => pick("white")}>White: {found.white}</ActionButton>
            <ActionButton onClick={() => pick("black")}>Black: {found.black}</ActionButton>
          </div>
        </div>
      ) : (
        <ActionButton onClick={() => setFound(readPgn(text) ?? "invalid")} disabled={!text.trim()}>
          Read this game
        </ActionButton>
      )}
      <p role="alert" className="mt-2 empty:hidden">
        {found === "invalid" && "We couldn't read that. Paste the whole PGN of a single game."}
      </p>
    </div>
  );
}

/** Ler várias de uma vez é o que mostra os erros que se repetem. */
function AllGames({ picks, onPickAll }: { picks: PickedGame[]; onPickAll: (picked: PickedGame[]) => void }) {
  if (picks.length < 2) return null;
  return (
    <div className="mb-3">
      <button
        type="button"
        onClick={() => onPickAll(picks)}
        className="min-h-12 w-full border-2 border-ink bg-sun px-4 font-bold hover:bg-gold"
      >
        Find what I repeat in all {picks.length}
      </button>
      <p className="mt-3 font-bold">Or look at just one</p>
    </div>
  );
}

function GameRow({ children, detail, onClick }: { children: ReactNode; detail: string; onClick: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="block w-full border-2 border-ink px-3 py-1.5 text-left leading-tight hover:bg-board-light"
      >
        <strong className="break-words">{children}</strong>
        <span className="block text-base">{detail}</span>
      </button>
    </li>
  );
}
