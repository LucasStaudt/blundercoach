"use client";

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import type { Color } from "@/core/chess/game";

const FILES = "abcdefgh";
const ARROWS: Record<string, readonly [file: number, rank: number]> = {
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

/** Jogar pelo teclado: as setas andam pelas casas, Enter ou espaço escolhe. */
export function useBoardKeys(orientation: Color, onChoose: (square: string) => void) {
  const board = useRef<HTMLDivElement>(null);
  const [square, setSquare] = useState(orientation === "white" ? "e2" : "e7");
  const [active, setActive] = useState(false);

  // O react-chessboard põe cada peça na ordem do Tab. Seriam 32 paradas sem nome.
  useEffect(() => {
    const quiet = () => {
      for (const piece of board.current?.querySelectorAll("[aria-roledescription]") ?? []) {
        for (const name of ["role", "tabindex", "aria-roledescription", "aria-describedby", "aria-disabled"]) {
          piece.removeAttribute(name);
        }
      }
    };
    quiet();
    const observer = new MutationObserver(quiet);
    observer.observe(board.current!, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    // Dentro da escolha da promoção, as teclas são dos botões.
    if (event.target !== board.current || event.ctrlKey || event.metaKey || event.altKey) return;
    const arrow = ARROWS[event.key];
    if (arrow) {
      const turn = orientation === "white" ? 1 : -1;
      const file = clamp(FILES.indexOf(square[0]) + arrow[0] * turn);
      const rank = clamp(Number(square[1]) - 1 + arrow[1] * turn);
      setSquare(`${FILES[file]}${rank + 1}`);
    } else if (event.key === "Enter" || event.key === " ") {
      if (!event.repeat) onChoose(square);
    } else {
      return;
    }
    setActive(true);
    event.preventDefault();
  }

  return {
    /** A casa sob o cursor, ou null enquanto a pessoa não usa o teclado. */
    cursor: active ? square : null,
    props: {
      ref: board,
      tabIndex: 0,
      onKeyDown,
      onFocus: (event: FocusEvent) =>
        setActive(event.target === board.current && event.target.matches(":focus-visible")),
      onBlur: () => setActive(false),
      onPointerDown: () => setActive(false),
    },
  };
}

function clamp(value: number) {
  return Math.min(7, Math.max(0, value));
}
