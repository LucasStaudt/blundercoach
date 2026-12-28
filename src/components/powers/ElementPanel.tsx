import type { ReactNode } from "react";
import type { Color } from "@/core/chess/game";
import { CHARGES, other } from "@/core/elements/elements";
import { chargesOf, positionOf, type ElementGame } from "@/core/elements/game";
import { MAP_EVENTS, SECOND_WAVE } from "@/core/elements/map";
import { ElementIcon, EventIcon } from "./elementArt";
import { ELEMENT_TEXT, EVENT_TEXT, forecast, POWER_RULES, secondWave, tellNews } from "./powerText";

interface PowerButtonProps {
  game: ElementGame;
  player: Color;
  casting: boolean;
  disabled: boolean;
  onToggle: () => void;
}

/** O botão que troca os lances comuns pelos poderes, e quantos restam a cada lado. */
export function PowerButton({ game, player, casting, disabled, onToggle }: PowerButtonProps) {
  const element = game.elements[player];
  const rival = game.elements[other(player)];
  const { name, how } = ELEMENT_TEXT[element];
  const left = chargesOf(game, player);
  return (
    <div className="mt-4 md:mt-3">
      <button
        type="button"
        aria-pressed={casting}
        disabled={disabled}
        onClick={onToggle}
        className={`flex min-h-14 w-full items-center gap-3 border-4 border-ink px-3 text-left font-display text-xl enabled:hover:bg-gold disabled:cursor-not-allowed disabled:opacity-60 ${
          casting ? "bg-gold" : "bg-paper"
        }`}
      >
        <ElementIcon element={element} className="size-9 shrink-0" />
        <span className="flex-1">{casting ? "Cancel" : `Use ${name}`}</span>
        <Charges left={left} total={CHARGES[element]} />
      </button>
      <p aria-live="polite" className="mt-1.5 text-base leading-tight">
        {casting ? how : left === 0 ? "You've used all your power." : "Using it takes your turn."}
      </p>
      <p className="mt-1.5 flex items-center gap-2 text-base leading-tight">
        <ElementIcon element={rival} className="size-6 shrink-0" />
        <span className="flex-1">Opponent: {ELEMENT_TEXT[rival].name}</span>
        <Charges left={chargesOf(game, other(player))} total={CHARGES[rival]} />
      </p>
    </div>
  );
}

function Charges({ left, total }: { left: number; total: number }) {
  return (
    <span className="flex gap-1">
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={`size-3.5 border-2 border-ink ${index < left ? "bg-ink" : "bg-paper"}`} />
      ))}
      <span className="sr-only">{left} left</span>
    </span>
  );
}

/** O que está acontecendo no tabuleiro, o que vem e o que o último lance causou. */
export function BoardNews({ game, player, playing }: { game: ElementGame; player: Color; playing: boolean }) {
  const { map, ply, turn } = positionOf(game);
  const active = map?.active(ply);
  const coming = map?.coming(ply);
  const again = active ? active.start + SECOND_WAVE - ply : 0;
  const last = game.moves.at(-1);
  const news = last ? tellNews(last, (turn > 0 ? "black" : "white") === player, player) : "";
  return (
    <div className="mt-3 border-2 border-ink text-base leading-tight">
      {playing && active && (
        <Line icon={<EventIcon event={active.kind} className="size-6 shrink-0" />}>
          {EVENT_TEXT[active.kind].now} {again > 0 && active.kind !== "whirlwind" && secondWave(active, again)}
        </Line>
      )}
      {playing && coming && (
        <Line icon={<EventIcon event={coming.kind} className="size-6 shrink-0" />} strong>
          {forecast(coming, ply)}
        </Line>
      )}
      {playing && !active && !coming && <Line>The board is quiet. For now.</Line>}
      <p aria-live="polite" className="px-2.5 py-1.5 empty:hidden not-first:border-t-2 not-first:border-ink">
        {news}
      </p>
    </div>
  );
}

function Line({ icon, strong = false, children }: { icon?: ReactNode; strong?: boolean; children: ReactNode }) {
  return (
    <p className={`flex min-h-10 items-center gap-2 px-2.5 py-1.5 not-first:border-t-2 not-first:border-ink ${strong ? "bg-gold font-bold" : ""}`}>
      {icon}
      <span>{children}</span>
    </p>
  );
}

/** As regras à mão durante a partida. */
export function ElementHelp({ game }: { game: ElementGame }) {
  const { white, black } = game.elements;
  return (
    <details className="mt-3 text-base leading-tight">
      <summary className="py-1 font-bold">How it works</summary>
      <ul className="mt-1 grid gap-1.5">
        {[...new Set([white, black])].map((id) => (
          <li key={id}>
            <strong>{ELEMENT_TEXT[id].name}.</strong> {ELEMENT_TEXT[id].text}
          </li>
        ))}
        {MAP_EVENTS.map((kind) => (
          <li key={kind}>
            <strong>{EVENT_TEXT[kind].name}.</strong> {EVENT_TEXT[kind].text}
          </li>
        ))}
        {POWER_RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </details>
  );
}
