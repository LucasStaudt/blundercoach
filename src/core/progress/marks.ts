/** Quantas marcas uma vitória rende. */
export type Marks = 1 | 2 | 3;

/** Chance de vencer que um lance precisa jogar fora para contar como erro grave. */
const SERIOUS_LOSS = 0.15;
/** Curva usada pelo Lichess para transformar a nota do Stockfish em chance de vencer. */
const CURVE = 0.00368208;

export function winChance(score: number) {
  return 1 / (1 + Math.exp(-CURVE * score));
}

/**
 * Conta os erros graves. `scores[i]` é a nota da posição depois de `i` lances, do lado de
 * quem se avalia, e `movesFirst` diz se essa pessoa fez o primeiro lance.
 */
export function countSeriousMistakes(scores: readonly number[], movesFirst: boolean) {
  let mistakes = 0;
  for (let move = movesFirst ? 0 : 1; move + 1 < scores.length; move += 2) {
    if (winChance(scores[move]) - winChance(scores[move + 1]) >= SERIOUS_LOSS) mistakes++;
  }
  return mistakes;
}

export function marksFor(mistakes: number): Marks {
  if (mistakes === 0) return 3;
  return mistakes <= 2 ? 2 : 1;
}
