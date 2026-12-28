import type { Color } from "@/core/chess/game";
import { ActionButton } from "@/components/board/MatchPanel";
import { COSTS, other } from "@/core/elements/elements";
import { energyOf, positionOf, type Cast, type ElementGame } from "@/core/elements/game";
import { ElementIcon, EventIcon } from "./elementArt";
import { ELEMENT_TEXT, forecast, POWER_RULES, SCENE_TEXT, tellNews } from "./powerText";

interface PowerPanelProps {
  game: ElementGame;
  player: Color;
  myTurn: boolean;
  /** O poder já solto nesta vez, que ainda dá para desfazer. */
  cast: Cast | null;
  aiming: boolean;
  /** Se há alguma casa em que soltar o poder. */
  usable: boolean;
  onAim: (aiming: boolean) => void;
  onUndo: () => void;
}

/** A barra que carrega e o botão que solta o poder em uma casa. Embaixo, a barra do adversário. */
export function PowerPanel({ game, player, myTurn, cast, aiming, usable, onAim, onUndo }: PowerPanelProps) {
  const element = game.elements[player];
  const { name, how } = ELEMENT_TEXT[element];
  const energy = cast ? 0 : energyOf(game, player);
  const full = energy >= COSTS[element];
  const missing = COSTS[element] - energy;
  let say = `${missing} more to charge. Captures count double.`;
  if (cast) say = "Now make your move.";
  else if (aiming) say = how;
  else if (full) say = myTurn && !usable ? "No target right now." : "Ready! Use it before any move.";
  return (
    <div className="mt-4 text-base leading-tight md:mt-3">
      <div className="flex items-center gap-3">
        <ElementIcon element={element} className="size-9 shrink-0" />
        <div className="min-w-0 flex-1">
          <Bar name={`Your ${name}`} energy={energy} cost={COSTS[element]} />
          <p aria-live="polite" className={`mt-1.5 ${full || cast ? "font-semibold" : "text-ink-soft"}`}>
            {say}
          </p>
        </div>
      </div>
      {cast ? (
        <ActionButton onClick={onUndo}>Undo</ActionButton>
      ) : (
        <ActionButton onClick={() => onAim(!aiming)} main={!aiming} disabled={!usable}>
          {aiming ? "Cancel" : `Use ${name}`}
        </ActionButton>
      )}
      <Rival game={game} side={other(player)} />
    </div>
  );
}

function Rival({ game, side }: { game: ElementGame; side: Color }) {
  const element = game.elements[side];
  return (
    <div className="mt-3 flex items-center gap-3 text-ink-soft">
      <ElementIcon element={element} className="ml-1.5 size-6 shrink-0" />
      <span>Opponent</span>
      <div className="flex-1">
        <Bar name={`Opponent's ${ELEMENT_TEXT[element].name}`} energy={energyOf(game, side)} cost={COSTS[element]} small />
      </div>
    </div>
  );
}

function Bar({ name, energy, cost, small = false }: { name: string; energy: number; cost: number; small?: boolean }) {
  return (
    <div
      role="meter"
      aria-label={name}
      aria-valuemin={0}
      aria-valuemax={cost}
      aria-valuenow={energy}
      className={`overflow-hidden rounded-full bg-ink/10 ${small ? "h-2" : "h-4"}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${energy >= cost ? "bg-gold" : "bg-lagoon"}`}
        style={{ width: `${(energy / cost) * 100}%` }}
      />
    </div>
  );
}

/** O que vem no tabuleiro e o que o último lance causou. Some quando não há nada a contar. */
export function BoardNews({ game, player, playing }: { game: ElementGame; player: Color; playing: boolean }) {
  const { map, ply, turn } = positionOf(game);
  const coming = playing ? map?.coming(ply) : null;
  const last = game.moves.at(-1);
  const news = last ? tellNews(last, (turn > 0 ? "black" : "white") === player, player) : "";
  return (
    <div aria-live="polite" className="mt-3 grid gap-2 text-base leading-tight empty:hidden">
      {coming && (
        <p className="flex items-center gap-2 rounded-lg bg-gold/40 px-3 py-2 font-semibold">
          <EventIcon event={coming.kind} className="size-6 shrink-0" />
          {forecast(coming, ply)}
        </p>
      )}
      {news && <p>{news}</p>}
    </div>
  );
}

/** As regras à mão durante a partida. */
export function ElementHelp({ game }: { game: ElementGame }) {
  const { white, black } = game.elements;
  const { name, text } = SCENE_TEXT[game.scene];
  return (
    <details className="mt-1 text-base leading-snug">
      <summary className="py-2 font-semibold">How it works</summary>
      <ul className="grid gap-2">
        {[...new Set([white, black])].map((id) => (
          <li key={id}>
            <strong>{ELEMENT_TEXT[id].name}.</strong> {ELEMENT_TEXT[id].text}
          </li>
        ))}
        <li>
          <strong>{name}.</strong> {text}
        </li>
        {POWER_RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </details>
  );
}
