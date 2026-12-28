import { updateProgress, useProgress } from "@/components/play/useProgress";
import { chooseSet, chosenSet, receiveSets, type SetId } from "@/core/skins/skins";

/** O conjunto que a pessoa usa em todos os tabuleiros de jogo. */
export function useChosenSet(): SetId {
  const progress = useProgress();
  return progress ? chosenSet(progress) : "club";
}

export function equip(id: SetId) {
  updateProgress((progress) => chooseSet(receiveSets(progress), id, Date.now()));
}
