import type { ReactNode } from "react";
import { AdSlot } from "@/components/ads/AdSlot";
import { ENGINE_BINARY_URL } from "@/core/engine/stockfish";

interface GameShellProps {
  board: ReactNode;
  finished?: boolean;
  /** Controles, diálogos ou análise. No celular fica logo abaixo do tabuleiro. */
  panel: ReactNode;
  /** Quem joga e de quem é a vez, em cima do tabuleiro. Só no celular, onde o painel não cabe na tela. */
  strip?: ReactNode;
  /** O que o celular mostra antes da partida: só o painel, ou o painel e depois o tabuleiro. */
  phone?: "board-first" | "panel-first" | "panel-only";
}

export function GameShell({ board, panel, strip, finished, phone = "board-first" }: GameShellProps) {
  const onPhone = { "board-first": "", "panel-first": "max-md:order-last", "panel-only": "max-md:hidden" }[phone];
  return (
    <div data-game-shell="" className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_18rem] md:gap-8 lg:grid-cols-[minmax(0,1fr)_clamp(21rem,35vw,28rem)]">
      {/* Baixa o motor enquanto a pessoa escolhe, para a primeira resposta não esperar por ele. */}
      <link rel="prefetch" href={ENGINE_BINARY_URL} as="fetch" />
      <div
        className={`mx-auto min-w-0 w-full max-w-[clamp(17.5rem,calc(100dvh-11rem),40rem)] lg:max-w-[clamp(17.5rem,calc(100dvh-5rem),40rem)] ${onPhone}`}
      >
        {strip && <div className="mb-2 md:hidden">{strip}</div>}
        {board}
      </div>
      <div className="flex min-w-0 flex-col gap-8">
        {panel}
        <AdSlot key={finished ? "over" : "playing"} placement={finished ? "post-game" : "sidebar"} />
      </div>
    </div>
  );
}
