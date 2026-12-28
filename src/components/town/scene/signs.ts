import { MathUtils } from "three";
import type { Cell } from "@/core/road/map";
import type { View } from "./view";

const { clamp } = MathUtils;

/** A altura da exclamação: sobre a cabeça do rival ou rente ao capacho da porta. */
const OVER_HEAD = 2.17;
const OVER_DOOR = 0.3;
/** Distância mínima, em pixels, entre a exclamação e a borda da cena. */
const MARKER_EDGE = 34;
/** Em cima ficam o cartão do personagem e o objetivo: um em cada canto, ou de um lado ao outro no celular. */
const HERO_CARD = { width: 300, bottom: 150 };
const GOAL_CARD = { width: 410, bottom: 110 };
const CARDS_ON_PHONE = 139;
/** No celular, o botão de conversar não sobe além daqui, para não tapar o objetivo. */
const TIP_TOP = 149;

/** O botão que aparece sobre alguém, ou nada. */
export type Tip = { cell: Cell; height: number; label: string } | null;

/** O mais alto que a exclamação pode ir sem tapar um cartão. */
function clearOf(x: number, width: number) {
  if (width < 640) return CARDS_ON_PHONE;
  if (x < HERO_CARD.width) return HERO_CARD.bottom;
  return x > width - GOAL_CARD.width ? GOAL_CARD.bottom : MARKER_EDGE;
}

/** O botão de conversar, a etiqueta do personagem e a exclamação do próximo rival, que são HTML por cima da cena. */
export function createSigns(view: View, tip: HTMLElement, tag: HTMLElement, marker: HTMLElement) {
  const label = tip.querySelector("[data-label]")!;
  return {
    showTip(shown: Tip) {
      tip.hidden = !shown;
      if (!shown) return;
      if (label.textContent !== shown.label) label.textContent = shown.label;
      const { x, y } = view.onScreen(shown.cell, shown.height);
      const edge = Math.min(view.size().width / 2, tip.offsetWidth / 2 + 6);
      tip.style.left = `${clamp(x, edge, view.size().width - edge)}px`;
      tip.style.top = `${view.size().width < 640 ? Math.max(y, TIP_TOP) : y}px`;
    },
    showTag(at: { x: number; z: number } | null, height: number) {
      tag.hidden = !at;
      if (!at) return;
      const { x, y } = view.onScreen([at.x, at.z], height);
      tag.style.left = `${x}px`;
      tag.style.top = `${y}px`;
    },
    /** Longe do rival, a exclamação para na borda da cena, do lado certo. */
    showMarker(rival: { cell: Cell; atDoor: boolean } | null) {
      marker.hidden = !rival;
      if (!rival) return;
      const { width, height } = view.size();
      const at = view.onScreen(rival.cell, rival.atDoor ? OVER_DOOR : OVER_HEAD);
      const x = clamp(at.x, MARKER_EDGE, width - MARKER_EDGE);
      const y = clamp(at.y, clearOf(x, width), Math.max(clearOf(x, width), height - 84));
      const away = Math.hypot(at.x - x, at.y - y) > 1;
      marker.dataset.away = String(away);
      marker.style.left = `${x}px`;
      marker.style.top = `${y}px`;
      marker.style.setProperty("--turn", `${away ? Math.atan2(at.y - y, at.x - x) : Math.PI / 2}rad`);
    },
  };
}
