import type { ReactNode } from "react";
import { AdSlot } from "@/components/ads/AdSlot";

interface GameShellProps {
  board: ReactNode;
  /** Controles, diálogos ou análise. No celular fica logo abaixo do tabuleiro. */
  panel: ReactNode;
  /** Quem joga e de quem é a vez, em cima do tabuleiro. Só no celular, onde o painel não cabe na tela. */
  strip?: ReactNode;
  /** O que o celular mostra antes da partida: só o painel, ou o painel e depois o tabuleiro. */
  phone?: "board-first" | "panel-first" | "panel-only";
}

export function GameShell({ board, panel, strip, phone = "board-first" }: GameShellProps) {
  const onPhone = { "board-first": "", "panel-first": "max-md:order-last", "panel-only": "max-md:hidden" }[phone];
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_18rem] md:gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div
        className={`mx-auto w-full max-w-[min(100%,calc(100dvh-11rem),40rem)] lg:max-w-[min(100%,calc(100dvh-5rem),40rem)] ${onPhone}`}
      >
        {strip && <div className="mb-2 md:hidden">{strip}</div>}
        {board}
      </div>
      <div className="flex min-w-0 flex-col gap-8">
        {panel}
        <AdSlot placement="sidebar" />
      </div>
    </div>
  );
}
