"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { seasonOf } from "@/core/road/road";
import { BOARDS, DEFAULT_BOARD, equippedBoard } from "@/core/skins/boards";
import { useProgress } from "@/components/play/useProgress";
import { MoveEffect } from "@/components/skins/MoveEffect";
import { Chessboard } from "react-chessboard";
import { PIECES_OF, SkinIcon } from "@/components/skins/SkinShape";
import { useChosenSet } from "@/components/skins/useSkins";
import type { Color, MoveInput, Promotion } from "@/core/chess/game";
import { useBoardKeys } from "./useBoardKeys";
import { useBoardNotes } from "./useBoardNotes";

const PROMOTIONS: { piece: Promotion; name: string }[] = [
  { piece: "q", name: "Queen" },
  { piece: "r", name: "Rook" },
  { piece: "b", name: "Bishop" },
  { piece: "n", name: "Knight" },
];

const NOTATION: CSSProperties = { color: "var(--color-ink)", fontSize: "clamp(11px, 1.1vw, 14px)" };
const SELECTED: CSSProperties = { backgroundColor: "var(--color-gold)" };
const LAST_MOVE: CSSProperties = {
  backgroundColor: "color-mix(in srgb, var(--color-gold) 65%, var(--color-paper))",
};
const PREMOVE: CSSProperties = {
  backgroundColor: "var(--color-ground)",
  boxShadow: "inset 0 0 0 5px var(--color-gold)",
};
const HINT: CSSProperties = { boxShadow: "inset 0 0 0 6px var(--color-sun)" };
const CHECK: CSSProperties = { backgroundColor: "var(--color-sun)" };
const TARGET: CSSProperties = {
  backgroundImage: "radial-gradient(circle, var(--color-ink) 17%, transparent 18%)",
};
/** Uma casa vazia que o poder pode atingir. É pequena, porque aparecem muitas de uma vez. */
const SPOT: CSSProperties = {
  backgroundImage: "radial-gradient(circle, var(--color-gold) 10%, var(--color-ink) 11%, var(--color-ink) 15%, transparent 16%)",
};
/** Uma peça que o poder pode atingir. */
const AIM: CSSProperties = { boxShadow: "inset 0 0 0 3px var(--color-ink), inset 0 0 0 7px var(--color-gold)" };
const CURSOR = "inset 0 0 0 4px var(--color-ink), inset 0 0 0 8px var(--color-gold)";
const CAPTURE: CSSProperties = { boxShadow: "inset 0 0 0 5px var(--color-ink)" };

interface GameBoardProps {
  campaign?: boolean;
  fen: string;
  orientation: Color;
  /** Lances que dá para escolher agora. Vazio deixa o tabuleiro parado. */
  moves: readonly MoveInput[];
  /** Fila de lances planejados, na ordem de execução. */
  premoves?: readonly MoveInput[];
  /** Casas para destacar como dica. */
  hint?: readonly string[];
  /** Uma seta de um lance que alguém está mostrando. */
  arrow?: MoveInput | null;
  lastMove?: MoveInput;
  checkedSquare?: string | null;
  onMove: (move: MoveInput) => void;
  onCancelPremove?: () => void;
  /** Em vez de lances, as casas em que dá para soltar um poder: cada uma tem a mesma origem e destino e vale com um toque. */
  powers?: boolean;
  /** O que há no chão de uma casa, desenhado embaixo da peça, e como um leitor de tela o chama. */
  ground?: ReadonlyMap<string, { art: ReactNode; name: string }>;
  /** Outras cores para as casas, no lugar das que a pessoa escolheu. */
  colors?: { light: string; dark: string };
  /** O que passa por cima do tabuleiro, como um efeito. */
  children?: ReactNode;
}

export function GameBoard({
  campaign = false,
  fen,
  orientation,
  moves,
  premoves = [],
  hint = [],
  arrow = null,
  lastMove,
  checkedSquare,
  onMove,
  onCancelPremove,
  powers = false,
  ground,
  colors,
  children,
}: GameBoardProps) {
  const [selection, setSelection] = useState<string | null>(null);
  const [promoting, setPromoting] = useState<{ fen: string; from: string; to: string } | null>(null);
  // A peça escolhida continua escolhida quando o adversário joga, se ainda puder andar.
  const selected = !powers && moves.some((move) => move.from === selection) ? selection : null;
  const promotion = promoting?.fen === fen && moves.length > 0 ? promoting : null;
  const targets = selected ? moves.filter((move) => move.from === selected) : [];

  function tryMove(from: string, to: string) {
    const options = moves.filter((move) => move.from === from && move.to === to);
    if (options.length === 0) return false;
    setSelection(null);
    if (options[0].promotion) {
      setPromoting({ fen, from, to });
      return false;
    }
    onMove(options[0]);
    return true;
  }

  function handleSquare(square: string) {
    if (powers) return void tryMove(square, square);
    if (selected && selected !== square && tryMove(selected, square)) return;
    const movable = moves.some((move) => move.from === square);
    setSelection(movable && selected !== square ? square : null);
  }

  const preferred = useChosenSet();
  const progress = useProgress();
  const gear = campaign && progress ? seasonOf(progress.road).equipped : [];
  const set = gear.includes("pieces") ? "ink" : preferred;
  const palette = gear.includes("board") ? {light:"#f8e1b5",dark:"#ae734e"} : colors;
  const board = progress ? equippedBoard(progress.road,progress.board) : DEFAULT_BOARD;
  const keys = useBoardKeys(orientation, handleSquare);
  const notes = useBoardNotes(fen, orientation);
  // O Next guarda as páginas visitadas, então pode haver mais de um tabuleiro no documento.
  const id = useId();
  const occupied = readPieces(fen);
  const styles: Record<string, CSSProperties> = {};
  if (lastMove) styles[lastMove.from] = styles[lastMove.to] = LAST_MOVE;
  if (checkedSquare) styles[checkedSquare] = CHECK;
  for (const move of premoves) styles[move.from] = styles[move.to] = PREMOVE;
  for (const square of hint) styles[square] = { ...styles[square], ...HINT };
  if (powers) {
    for (const { to } of moves) styles[to] = { ...styles[to], ...(occupied.has(to) ? AIM : SPOT) };
  }
  if (selected) styles[selected] = SELECTED;
  for (const { to } of targets) {
    styles[to] = { ...styles[to], ...(occupied.has(to) ? CAPTURE : TARGET) };
  }

  for (const mark of notes.marks) {
    styles[mark.startSquare] = { ...styles[mark.startSquare], backgroundColor: mark.color };
  }
  if (keys.cursor) styles[keys.cursor] = { ...styles[keys.cursor], boxShadow: CURSOR };

  function cancelQueue() {
    setSelection(null);
    onCancelPremove?.();
  }

  return (
    <>
    <div
      {...keys.props}
      {...(!promotion && notes.handlers)}
      onContextMenu={event => event.preventDefault()}
      onKeyDown={event => {
        if (event.key !== "Escape") return keys.props.onKeyDown(event);
        notes.clear();
        notes.setDrawing(false);
        setPromoting(null);
        cancelQueue();
      }}
      role="application"
      aria-label="Chessboard. Move with the arrow keys and press Enter to choose a square."
      className="relative shadow-block"
    >
      <p aria-live="polite" className="sr-only">
        {keys.cursor && describeSquare(keys.cursor, occupied, selected, powers ? moves : targets, powers, ground?.get(keys.cursor)?.name)}
      </p>
      <Chessboard
        options={{
          id,
          position: fen,
          boardOrientation: orientation,
          pieces: PIECES_OF[set],
          lightSquareStyle: { backgroundColor: palette?.light ?? BOARDS[board.id].light },
          darkSquareStyle: { backgroundColor: palette?.dark ?? BOARDS[board.id].dark },
          lightSquareNotationStyle: NOTATION,
          darkSquareNotationStyle: NOTATION,
          alphaNotationStyle: { ...NOTATION, position: "absolute", bottom: 0, right: 2 },
          numericNotationStyle: { ...NOTATION, position: "absolute", top: 0, left: 2 },
          dropSquareStyle: { boxShadow: "inset 0 0 0 5px var(--color-gold)" },
          squareStyles: styles,
          ...(ground && {
            squareRenderer: ({ square, children }) => (
              <div className="relative size-full" style={styles[square]}>
                {ground.has(square) && (
                  <>
                    {ground.get(square)!.art}
                    <div className="absolute inset-0" style={{ ...styles[square], backgroundColor: undefined }} />
                  </>
                )}
                <div className="relative size-full">{children}</div>
              </div>
            ),
          }),
          allowDrawingArrows: false,
          arrows: arrow ? [...notes.arrows, { startSquare: arrow.from, endSquare: arrow.to, color: "var(--color-sun)" }] : notes.arrows,
          allowDragging: moves.length > 0,
          canDragPiece: ({ square }) => moves.some((move) => move.from === square && move.to !== square),
          onSquareClick: ({ square }) => handleSquare(square),
          onPieceDrop: ({ sourceSquare, targetSquare }) =>
            targetSquare !== null && tryMove(sourceSquare, targetSquare),
        }}
      />
      {notes.drawing && <div className="absolute inset-0 z-10 touch-none cursor-crosshair" />}
      {(gear.includes("effect") || board.effects) && lastMove && !powers && <MoveEffect key={fen} id={gear.includes("effect")?"medium":board.id} to={lastMove.to} side={orientation}/>}
      {children}
      {promotion && (
        <div
          role="dialog"
          aria-label="Choose a piece to promote to"
          className="absolute inset-0 z-10 grid place-items-center bg-ink/60 p-3"
        >
          <div className="w-full max-w-sm rounded-xl bg-paper shadow-xl p-2 text-center sm:p-4">
            <p className="font-display text-xl">Promote to…</p>
            <div className="mt-3 grid grid-cols-4 gap-1 sm:gap-2">
              {PROMOTIONS.map(({ piece, name }) => (
                <button
                  key={piece}
                  type="button"
                  autoFocus={piece === "q"}
                  onClick={() => {
                    setPromoting(null);
                    onMove({ from: promotion.from, to: promotion.to, promotion: piece });
                  }}
                  className="option min-w-0 px-0 py-2 text-xs font-semibold sm:text-base"
                >
                  <SkinIcon set={set} piece={piece} color={orientation} className="mx-auto size-10 sm:size-12" />
                  {name}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPromoting(null)}
              className="mt-3 min-h-11 px-4 text-base font-bold underline"
            >
              Back
            </button>
          </div>
        </div>
      )}
    </div>
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 text-sm text-white">
      {premoves.length > 0 && <>
        <span aria-live="polite" className="min-w-0 flex-[1_1_9rem] break-words">
          {premoves.length === 1 ? "Premove" : "Premoves"} · {premoves.map(m => m.from + "–" + m.to).join(" · ")}
        </span>
        <button type="button" className="min-h-11 font-bold underline" onClick={cancelQueue}>Cancel queue</button>
      </>}
      <button type="button" aria-pressed={notes.drawing} className="hidden min-h-11 font-bold [@media(any-pointer:coarse)]:block"
        onClick={() => { setSelection(null); notes.setDrawing(!notes.drawing); }}>
        {notes.drawing ? "Done drawing" : "Draw"}
      </button>
      {notes.drawing && <button type="button" className="min-h-11 underline" onClick={notes.clear}>Clear</button>}
    </div>
    </>
  );
}

/** O que um leitor de tela diz ao passar por uma casa. */
function describeSquare(
  square: string,
  pieces: ReadonlyMap<string, string>,
  selected: string | null,
  targets: readonly MoveInput[],
  powers: boolean,
  ground?: string,
) {
  const notes = [
    square,
    pieces.get(square) ?? "empty",
    ground,
    selected === square && "chosen",
    targets.some(({ to }) => to === square) && (powers ? "you can use your power here" : "you can move here"),
  ];
  return notes.filter(Boolean).join(", ");
}

const NAMES: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };

/** O que há em cada casa ocupada, como "white pawn". */
function readPieces(fen: string) {
  const squares = new Map<string, string>();
  fen
    .split(" ")[0]
    .split("/")
    .forEach((row, index) => {
      let column = 0;
      for (const char of row) {
        if (/\d/.test(char)) column += Number(char);
        else {
          const color = char === char.toUpperCase() ? "white" : "black";
          squares.set(`${"abcdefgh"[column++]}${8 - index}`, `${color} ${NAMES[char.toLowerCase()]}`);
        }
      }
    });
  return squares;
}
