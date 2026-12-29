import type { Sight } from "./sight";

export type LevelId = "beginner" | "learner" | "casual" | "club" | "trapster" | "tournament" | "expert"
  | "penny" | "blitz" | "professor" | "decimal" | "fortuna";

export interface Level {
  id: LevelId;
  name: string;
  description: string;
  /**
   * Força aproximada, na escala do Chess.com. É uma estimativa: vem de partidas entre os
   * níveis, com um ponto de apoio em poucas partidas de uma pessoa de rating 1480.
   */
  rating: number;
  sight: Sight;
}

/*
 * Os números de cada `sight` vêm de 7 mil posições de partidas entre pessoas no Lichess (dados
 * CC0): são os que melhor preveem o lance que gente daquela força jogou. Depois a força foi
 * ajustada em partidas entre os níveis. O Trapster é invenção nossa: ele gosta de deixar
 * peças para tomar quando isso não lhe custa nada.
 */
export const LEVELS: readonly Level[] = [
  {
    id: "beginner",
    name: "Beginner",
    description: "Knows the rules and leaves pieces hanging.",
    rating: 400,
    sight: {
      reach: [0.82, 0.12, 0.01, 0.01, 0.01, 0.01, 0.01],
      grip: 0.76,
      instinct: {
        capture: 0.16, recapture: 2.16, exposed: -0.08, rescue: 1.93, check: 2.01, castle: 1.75,
        develop: 0.28, pawn: 0.31, king: -1.07, earlyHeavy: -0.6, retreat: -0.61, center: 0.24,
        distance: -0.07,
      },
    },
  },
  {
    id: "learner",
    name: "Learner",
    description: "Takes free pieces, but still gets distracted.",
    rating: 700,
    sight: {
      reach: [0.71, 0.18, 0.02, 0.03, 0.02, 0.01, 0.02],
      grip: 1.06,
      instinct: {
        capture: 0.3, recapture: 1.98, exposed: -0.21, rescue: 1.69, check: 1.89, castle: 1.7,
        develop: 0.34, pawn: 0.26, king: -0.91, earlyHeavy: -0.6, retreat: -0.56, center: 0.24,
        distance: -0.06,
      },
    },
  },
  {
    id: "casual",
    name: "Casual player",
    description: "Sees simple threats, and still leaves a piece now and then.",
    rating: 1000,
    sight: {
      reach: [0.54, 0.24, 0.04, 0.06, 0.04, 0.03, 0.06],
      grip: 1.5,
      instinct: {
        capture: 0.45, recapture: 1.78, exposed: -0.35, rescue: 1.42, check: 1.76, castle: 1.64,
        develop: 0.41, pawn: 0.2, king: -0.74, earlyHeavy: -0.61, retreat: -0.51, center: 0.24,
      },
    },
  },
  {
    id: "club",
    name: "Club player",
    description: "Plays sound chess, but can miss a tactic.",
    rating: 1300,
    sight: {
      reach: [0.3, 0.28, 0.07, 0.1, 0.07, 0.05, 0.13],
      grip: 2.33,
      instinct: {
        capture: 0.65, recapture: 1.54, exposed: -0.52, rescue: 1.09, check: 1.6, castle: 1.57,
        develop: 0.49, pawn: 0.13, king: -0.52, earlyHeavy: -0.61, retreat: -0.44, center: 0.23,
      },
    },
  },
  {
    id: "trapster",
    name: "Trapster",
    description: "Loves leaving gifts on the board. Look twice before you take one.",
    rating: 1500,
    sight: {
      reach: [0, 0.1, 0, 0.25, 0.3, 0.35],
      grip: 2.15,
      instinct: { exposed: 0.5, recapture: 1, check: 1, castle: 1.4, develop: 0.5, earlyHeavy: -0.5 },
    },
  },
  {
    id: "tournament",
    name: "Tournament player",
    description: "Sees combinations and builds on small advantages.",
    rating: 1600,
    sight: {
      reach: [0.17, 0.27, 0.09, 0.12, 0.08, 0.07, 0.2],
      grip: 3.19,
      instinct: {
        capture: 0.78, recapture: 1.36, exposed: -0.64, rescue: 0.85, check: 1.48, castle: 1.52,
        develop: 0.56, pawn: 0.08, king: -0.36, earlyHeavy: -0.61, retreat: -0.39, center: 0.23,
      },
    },
  },
  {
    id: "expert",
    name: "Expert",
    description: "Hardly ever slips. Get ready to suffer.",
    rating: 1900,
    sight: {
      reach: [0.05, 0.19, 0.11, 0.14, 0.08, 0.1, 0.32],
      grip: 5.28,
      instinct: {
        capture: 1, recapture: 1.08, exposed: -0.84, rescue: 0.47, check: 1.3, castle: 1.44,
        develop: 0.65, king: -0.12, earlyHeavy: -0.62, retreat: -0.32, center: 0.23,
      },
    },
  },
];

/** O adversário sugerido. O Trapster fica de fora: ele é um estilo que a pessoa escolhe. */
export function nearestLevel(rating: number): Level {
  return LEVELS.filter(({ id }) => id !== "trapster").reduce((best, level) =>
    Math.abs(level.rating - rating) < Math.abs(best.rating - rating) ? level : best,
  );
}
