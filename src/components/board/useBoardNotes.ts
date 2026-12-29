import { useState, type PointerEvent } from "react";
import type { Color } from "@/core/chess/game";

type Note = { startSquare: string; endSquare: string; color: string };

function squareAt(event: PointerEvent<HTMLDivElement>, side: Color) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = Math.floor(8 * (event.clientX - rect.left) / rect.width);
  const y = Math.floor(8 * (event.clientY - rect.top) / rect.height);
  if (x < 0 || x > 7 || y < 0 || y > 7) return null;
  return side === "white" ? "abcdefgh"[x] + (8-y) : "hgfedcba"[x] + (1+y);
}

export function useBoardNotes(fen: string, side: Color) {
  const [drawing, setDrawing] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [drag, setDrag] = useState<(Note & { pointer: number }) | null>(null);
  const [position, setPosition] = useState(fen);
  function clear() {
    setNotes([]);
    setDrag(null);
  }
  if (position !== fen) {
    setPosition(fen);
    clear();
    setDrawing(false);
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return;
    if (event.button !== 2 && !drawing) {
      if (event.button === 0 && notes.length) clear();
      return;
    }
    const square = squareAt(event, side);
    if (!square) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const color = event.shiftKey ? "#37ad68" : event.ctrlKey || event.metaKey ? "#3487df" :
      event.altKey ? "#db414b" : "#ed9226";
    setDrag({ startSquare: square, endSquare: square, color, pointer: event.pointerId });
  }

  function update(event: PointerEvent<HTMLDivElement>) {
    if (drag?.pointer !== event.pointerId) return;
    const endSquare = squareAt(event, side);
    if (endSquare && drag.endSquare !== endSquare) setDrag({ ...drag, endSquare });
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    if (drag?.pointer !== event.pointerId) return;
    setDrag(null);
    const endSquare = squareAt(event, side);
    if (!endSquare) return;
    const { startSquare } = drag;
    const color = startSquare === endSquare && drag.color === "#ed9226" ? "#db414b" : drag.color;
    const same = (note: Note) => note.startSquare === startSquare && note.endSquare === endSquare;
    setNotes(previous => {
      const rest = previous.filter(note => !same(note));
      return previous.find(same)?.color === color ? rest : [...rest, { startSquare, endSquare, color }];
    });
  }

  const arrows = notes.filter(n => n.startSquare !== n.endSquare);
  if (drag && drag.startSquare !== drag.endSquare) arrows.push(drag);
  return {
    drawing, setDrawing, clear, arrows,
    marks: notes.filter(n => n.startSquare === n.endSquare),
    handlers: {
      onPointerDownCapture: start, onPointerMoveCapture: update, onPointerUpCapture: finish,
      onPointerCancel: () => setDrag(null),
    },
  };
}
