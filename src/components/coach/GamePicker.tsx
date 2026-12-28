"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ActionButton } from "@/components/board/MatchPanel";
import { useFinishedGames, type FinishedGame } from "@/components/play/finishedGames";
import { describeGame } from "@/components/play/gameText";
import type { Color, Game, Outcome } from "@/core/chess/game";
import { gameId } from "@/core/coach/habits";
import { keepOwnGames, ownGame, type OwnGame } from "@/core/coach/notebook";
import { readPgn, type ImportedGame } from "@/core/coach/pgn";
import { chessComEnabled, PlayerNotFound, recentGames, type ChessComGame } from "@/lib/chesscom";
import { updateNotebook } from "./notebookStore";

export interface PickedGame {
  game: Game;
  player: Color;
  title: string;
  /** Partida jogada aqui com dica ou lance de volta. */
  helped?: boolean;
  /** Como terminou para a pessoa e quando, se a partida disser. */
  outcome?: Outcome | null;
  at?: number;
}

/** Uma partida terminada no Play, pronta para o treinador. */
export function pickFinished({ level, outcome, player, helped, game, at }: FinishedGame): PickedGame {
  return {
    game,
    player,
    outcome,
    at,
    // As partidas mais antigas não diziam se houve ajuda. Na dúvida, elas não entram na estimativa.
    helped: helped ?? true,
    title: `You ${describeGame({ level, outcome })}`,
  };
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
/** Quantas partidas do Chess.com aparecem na lista. */
const SHOWN = 10;
const FIELD = "mt-1 block w-full border-2 border-ink bg-paper px-3";

/** De onde vem a partida que o treinador vai olhar. */
export function GamePicker({ onPick, onPickAll }: GamePickerProps) {
  const played = useFinishedGames().length > 0;
  const [chosen, setSource] = useState<Source | null>(null);
  // Quem ainda não jogou aqui não precisa começar numa lista vazia.
  const source = chosen ?? (played ? "here" : chessComEnabled ? "chesscom" : "pgn");
  return (
    <section id="review" className="scroll-mt-4">
      <h2 className="font-display text-xl">Fix your mistakes</h2>
      <p className="mt-1">Bring a finished game you have permission to use. Analysis runs in this browser.</p>
      <div className="mt-2 grid auto-cols-fr grid-flow-col gap-2">
        {SOURCES.filter(({id}) => chessComEnabled || id !== "chesscom").map(({ id, name }) => (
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
  const picks = games.map(pickFinished);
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

  function prepare({ pgn, white, black, endTime }: ChessComGame): PickedGame | null {
    const found = readPgn(pgn);
    const player = white.username.toLowerCase() === username.trim().toLowerCase() ? "white" : "black";
    return (
      found && {
        game: found.game,
        player,
        title: `${white.username} vs ${black.username}`,
        outcome: outcomeFor(found, player),
        at: endTime * 1000,
      }
    );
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
        Your browser asks Chess.com for public games, so Chess.com sees this username and your IP address. BlunderCoach
        is not affiliated with Chess.com.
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
          <AllGames picks={state.slice(0, SHOWN).map(prepare).filter((picked) => picked !== null)} onPickAll={onPickAll} />
        )}
        {Array.isArray(state) && state.length > 0 && <LearnOpenings key={state[0].url} games={state} prepare={prepare} />}
        {Array.isArray(state) && (
          <ul className="flex flex-col gap-1.5">
            {state.slice(0, SHOWN).map((game) => (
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

function outcomeFor({ result }: ImportedGame, player: Color): Outcome | null {
  if (!result) return null;
  return result === "draw" ? "draw" : result === player ? "win" : "loss";
}

/** Quantas partidas ler antes de deixar a tela respirar. */
const BATCH = 5;

/** Guarda só o começo e o resultado de cada partida, para o treino de aberturas. Não precisa do Stockfish. */
function LearnOpenings({ games, prepare }: { games: ChessComGame[]; prepare: (game: ChessComGame) => PickedGame | null }) {
  const [read, setRead] = useState<number | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  async function learn() {
    const own: OwnGame[] = [];
    for (const [index, raw] of games.entries()) {
      if (index % BATCH === 0) {
        setRead(index);
        await new Promise((resolve) => setTimeout(resolve, 0));
        if (!alive.current) return;
      }
      const picked = prepare(raw);
      if (picked?.outcome) own.push(ownGame(gameId(picked.game, picked.player), picked.game, picked.player, picked.outcome, picked.at!));
    }
    updateNotebook((notebook) => keepOwnGames(notebook, own));
    setRead(games.length);
  }

  if (read === games.length) {
    return (
      <p className="mb-3 border-2 border-ink bg-board-light p-3">
        Your coach now knows how your openings go.{" "}
        <Link href="/coach/openings" className="font-bold underline">
          See them
        </Link>
      </p>
    );
  }
  return (
    <button
      type="button"
      onClick={() => void learn()}
      disabled={read !== null}
      className="mb-3 min-h-12 w-full border-2 border-ink px-4 py-1 font-bold leading-tight hover:bg-board-light"
    >
      {read === null ? `Learn my openings from all ${games.length} games` : `Reading game ${read + 1} of ${games.length}…`}
    </button>
  );
}

function FromPgn({ onPick }: { onPick: (picked: PickedGame) => void }) {
  const [text, setText] = useState("");
  const [found, setFound] = useState<ImportedGame | "invalid" | null>(null);

  function pick(player: Color) {
    if (found && found !== "invalid") {
      onPick({
        game: found.game,
        player,
        title: `${found.white} vs ${found.black}`,
        outcome: outcomeFor(found, player),
      });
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
