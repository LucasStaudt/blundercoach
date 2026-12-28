"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { BOARDS, DEFAULT_BOARD, equippedBoard } from "@/core/skins/boards";
import { useProgress } from "@/components/play/useProgress";
import { MoveEffect } from "@/components/skins/MoveEffect";
import { Chessboard } from "react-chessboard";
import { PIECES_OF, SkinIcon } from "@/components/skins/SkinShape";
import { useChosenSet } from "@/components/skins/useSkins";
import type { Color, MoveInput, Promotion } from "@/core/chess/game";
import { useBoardKeys } from "./useBoardKeys";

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
/** Um lance que gasta um poder. */
const POWER: CSSProperties = {
  backgroundImage:
    "radial-gradient(circle, var(--color-gold) 20%, var(--color-ink) 21%, var(--color-ink) 30%, transparent 31%)",
};
/** Uma casa vazia que o poder pode atingir. É menor, porque aparecem muitas de uma vez. */
const SPOT: CSSProperties = {
  backgroundImage: "radial-gradient(circle, var(--color-gold) 10%, var(--color-ink) 11%, var(--color-ink) 17%, transparent 18%)",
};
/** Uma peça que o poder pode atingir ou levar. */
const AIM: CSSProperties = { boxShadow: "inset 0 0 0 3px var(--color-ink), inset 0 0 0 7px var(--color-gold)" };
const CURSOR = "inset 0 0 0 4px var(--color-ink), inset 0 0 0 8px var(--color-gold)";
const CAPTURE: CSSProperties = { boxShadow: "inset 0 0 0 5px var(--color-ink)" };

interface GameBoardProps {
  fen: string;
  orientation: Color;
  /** Lances que dá para escolher agora. Vazio deixa o tabuleiro parado. */
  moves: readonly MoveInput[];
  /** Lance marcado para sair assim que o adversário responder. */
  premove?: MoveInput | null;
  /** Casas para destacar como dica. */
  hint?: readonly string[];
  /** Uma seta de um lance que alguém está mostrando. */
  arrow?: MoveInput | null;
  lastMove?: MoveInput;
  checkedSquare?: string | null;
  onMove: (move: MoveInput) => void;
  onCancelPremove?: () => void;
  /** Os lances de agora gastam um poder. Um lance com a mesma origem e destino vale com um toque só. */
  powers?: boolean;
  /** O que há no chão de uma casa, desenhado embaixo da peça, e como um leitor de tela o chama. */
  ground?: ReadonlyMap<string, { art: ReactNode; name: string }>;
  /** O que passa por cima do tabuleiro, como um efeito. */
  children?: ReactNode;
}

export function GameBoard({
  fen,
  orientation,
  moves,
  premove,
  hint = [],
  arrow = null,
  lastMove,
  checkedSquare,
  onMove,
  onCancelPremove,
  powers = false,
  ground,
  children,
}: GameBoardProps) {
  const [selection, setSelection] = useState<string | null>(null);
  const [promoting, setPromoting] = useState<{ fen: string; from: string; to: string } | null>(null);
  // A peça escolhida continua escolhida quando o adversário joga, se ainda puder andar.
  const selected = moves.some((move) => move.from === selection) ? selection : null;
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
    if (premove) onCancelPremove?.();
    if (tryMove(square, square)) return;
    if (selected && selected !== square && tryMove(selected, square)) return;
    const movable = moves.some((move) => move.from === square);
    setSelection(movable && selected !== square ? square : null);
  }

  const set = useChosenSet();
  const progress = useProgress();
  const board = progress ? equippedBoard(progress.road,progress.board) : DEFAULT_BOARD;
  const keys = useBoardKeys(orientation, handleSquare);
  // O Next guarda as páginas visitadas, então pode haver mais de um tabuleiro no documento.
  const id = useId();
  const occupied = readPieces(fen);
  const styles: Record<string, CSSProperties> = {};
  if (lastMove) styles[lastMove.from] = styles[lastMove.to] = LAST_MOVE;
  if (checkedSquare) styles[checkedSquare] = CHECK;
  if (premove) styles[premove.from] = styles[premove.to] = PREMOVE;
  for (const square of hint) styles[square] = { ...styles[square], ...HINT };
  if (powers && !selected) {
    for (const { from, to } of moves) styles[from] = { ...styles[from], ...(from === to && !occupied.has(to) ? SPOT : AIM) };
  }
  if (selected) styles[selected] = SELECTED;
  for (const { to } of targets) {
    styles[to] = { ...styles[to], ...(powers ? POWER : occupied.has(to) ? CAPTURE : TARGET) };
  }

  if (keys.cursor) styles[keys.cursor] = { ...styles[keys.cursor], boxShadow: CURSOR };

  return (
    <div
      {...keys.props}
      role="application"
      aria-label="Chessboard. Move with the arrow keys and press Enter to choose a square."
      className="relative border-4 border-ink"
    >
      <p aria-live="polite" className="sr-only">
        {keys.cursor && describeSquare(keys.cursor, occupied, selected, targets, powers, ground?.get(keys.cursor)?.name)}
      </p>
      <Chessboard
        options={{
          id,
          position: fen,
          boardOrientation: orientation,
          pieces: PIECES_OF[set],
          lightSquareStyle: { backgroundColor: BOARDS[board.id].light },
          darkSquareStyle: { backgroundColor: BOARDS[board.id].dark },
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
          arrows: arrow ? [{ startSquare: arrow.from, endSquare: arrow.to, color: "var(--color-sun)" }] : [],
          allowDragging: moves.length > 0,
          canDragPiece: ({ square }) => moves.some((move) => move.from === square && move.to !== square),
          onSquareClick: ({ square }) => handleSquare(square),
          onSquareRightClick: () => onCancelPremove?.(),
          onPieceDrop: ({ sourceSquare, targetSquare }) =>
            targetSquare !== null && tryMove(sourceSquare, targetSquare),
        }}
      />
      {board.effects && lastMove && !powers && <MoveEffect key={fen} id={board.id} to={lastMove.to} side={orientation}/>}
      {children}
      {promotion && (
        <div
          role="dialog"
          aria-label="Choose a piece to promote to"
          className="absolute inset-0 z-10 grid place-items-center bg-ink/60 p-3"
        >
          <div className="border-4 border-ink bg-paper p-4 text-center">
            <p className="font-display text-xl">Promote to…</p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {PROMOTIONS.map(({ piece, name }) => (
                <button
                  key={piece}
                  type="button"
                  autoFocus={piece === "q"}
                  onClick={() => {
                    setPromoting(null);
                    onMove({ from: promotion.from, to: promotion.to, promotion: piece });
                  }}
                  className="border-2 border-ink px-1 py-2 text-base font-bold hover:bg-board-light"
                >
                  <SkinIcon set={set} piece={piece} color={orientation} className="mx-auto size-12" />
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
    targets.some(({ to }) => to === square) && (powers ? "you can use your power to get here" : "you can move here"),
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
