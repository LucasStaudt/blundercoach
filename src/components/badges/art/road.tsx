import { AIR, dot, Flat, GOLD, GROUND, INK, LEAF, Letters, Line, MINT, PAPER, Piece, Shape, STONE, SUN, Victor, WATER } from "./draw";

const CROWN = "M-19 9L-23 -11L-10 -2L0 -15L10 -2L23 -11L19 9z";
const STARS = "M31 34l2 4 4 2-4 2-2 4-2-4-4-2 4-2zM86 26l1.500 3.500 3.500 1.500-3.500 1.500-1.500 3.500-1.500-3.500-3.500-1.500 3.500-1.500zM95 60l1.500 3 3 1.500-3 1.500-1.500 3-1.500-3-3-1.500 3-1.500z";

export const ROAD = {
  localHero: {
    back: AIR,
    scene: (
      <>
        <Flat d="M8 80Q60 62 112 80V112H8z" fill={LEAF} />
        <Shape d="M24 80V52H48V80z" />
        <Shape d="M19 54L36 36L53 54z" fill={SUN} />
        <Shape d="M74 80V46H97V80z" />
        <Shape d="M69 48L85.500 28L102 48z" fill={GROUND} />
        <Flat d="M31 60h9v9h-9zM81 54h9v9h-9z" />
        <Shape d="M53 66C44 76 40 88 36 96L50 93L59 98L70 94C68 84 68 74 66 66z" fill={SUN} />
        <Piece piece="p" x={61} y={99} size={56} />
      </>
    ),
  },
  worldTraveler: {
    back: GOLD,
    scene: (
      <>
        <Shape d={dot(58, 63, 30)} fill={WATER} />
        <Flat d="M37 45c7-8 16-10 22-9 1 5-5 6-4 11 5 1 7 6 3 10-6 4-8 0-13 5-5-3-9-9-8-17zM66 60c6-4 14-3 20 0 1 9-3 17-9 23-6 0-5-7-9-10-4-4-5-9-2-13zM43 74c5-1 9 3 9 8l-3 5c-6-3-9-7-11-12z" fill={LEAF} />
        <Line d="M22 78C36 100 88 88 96 48" width={3} fill={PAPER} />
        <Line d="M22 78C36 100 88 88 96 48" width={3} fill={INK} />
        <Shape d="M75 40L106 22L98 54L90 45L83 53L84 42z" />
        <Line d="M84 42L106 22L90 45" width={2.5} />
        <Shape d="M14 66c0-6 4-10 9-10s9 4 9 10c0 7-9 15-9 15s-9-8-9-15z" fill={SUN} width={3} />
        <Flat d={dot(23, 65.5, 3)} fill={PAPER} />
      </>
    ),
  },
  nationalMaster: {
    back: GROUND,
    scene: (
      <>
        <Line d="M42 33c-5-5 5-8 0-14M60 29c-5-5 5-8 0-14M78 33c-5-5 5-8 0-14" fill={PAPER} width={3.5} />
        <Shape d="M18 66C18 44 38 38 60 38S102 44 102 66C102 76 98 84 90 84H30C22 84 18 76 18 66z" fill={GOLD} width={4} />
        <Line d="M31 49l5 8M47 43l3 8M73 43l-3 8M89 49l-5 8" />
        <Letters x={60} y={78} size={27}>NM</Letters>
        <Line d="M22 93H98" fill={PAPER} width={4} />
      </>
    ),
  },
  nationalChampion: {
    back: LEAF,
    scene: (
      <>
        <Line d="M40 36C20 32 22 62 46 62M80 36C100 32 98 62 74 62" width={10} />
        <Line d="M40 36C20 32 22 62 46 62M80 36C100 32 98 62 74 62" fill={GOLD} width={4} />
        <Shape d="M37 27H83C83 52 78 66 66 71V80H54V71C42 66 37 52 37 27z" fill={GOLD} />
        <Flat d="M44 33h7c0 14 2 23 6 30-8-4-13-14-13-30z" fill={PAPER} />
        <Shape d="M42 80H78V97H42z" fill={SUN} />
        <Piece piece="r" x={65} y={61} size={29} />
      </>
    ),
  },
  grandmaster: {
    back: SUN,
    scene: (
      <>
        <Line d="M34 88C14 70 16 44 30 30M86 88C106 70 104 44 90 30" width={4} />
        {[0, 1, 2, 3].map((leaf) => (
          <g key={leaf}>
            <Shape d="M0 0C-9 -2 -13 -9 -12 -15C-4 -14 1 -8 0 0z" fill={GOLD} width={2.5} at={`translate(${[29, 22, 21, 26][leaf]} ${[83, 70, 56, 42][leaf]}) rotate(${leaf * 14 - 12})`} />
            <Shape d="M0 0C9 -2 13 -9 12 -15C4 -14 -1 -8 0 0z" fill={GOLD} width={2.5} at={`translate(${[91, 98, 99, 94][leaf]} ${[83, 70, 56, 42][leaf]}) rotate(${12 - leaf * 14})`} />
          </g>
        ))}
        <Piece piece="k" x={60} y={80} size={68} />
        <Shape d="M28 76H92V99H28z" fill={INK} width={2} />
        <Letters x={60} y={95} size={21} fill={GOLD}>GM</Letters>
      </>
    ),
  },
  bestPlayer: {
    back: WATER,
    scene: (
      <>
        <Flat d="M60 48L24 14H42zM60 48L52 8H68zM60 48L78 14H96zM60 48L104 32V48zM60 48L16 32V48z" fill={AIR} />
        <Shape d="M17 82H43V104H17z" fill={LEAF} />
        <Shape d="M77 88H103V104H77z" fill={GROUND} />
        <Shape d="M39 66H81V106H39z" fill={GOLD} width={4} />
        <Letters x={60} y={97} size={30}>1</Letters>
        <Piece piece="q" x={60} y={66} size={52} />
        <Piece piece="n" color="black" x={29} y={82} size={24} />
        <Piece piece="b" color="black" x={91} y={88} size={24} />
      </>
    ),
  },
  oldMasters: {
    back: MINT,
    scene: (
      <>
        <Shape d="M41 52L44 18H77L79 52z" fill={INK} />
        <Flat d="M42 42H79L79.500 51H41z" fill={SUN} />
        <Shape d="M26 52Q60 42 94 52Q92 61 60 60Q28 61 26 52z" fill={INK} />
        <Shape d={dot(77, 71, 10)} fill={AIR} />
        <Line d="M87 73C93 82 88 92 94 97" width={2.5} />
        <Line d="M36 67q7-6 14 0" width={4} />
        <Shape d="M60 86C52 79 42 82 38 89C34 93 27 92 24 87C24 99 36 103 46 100C53 98 58 95 60 91C62 95 67 98 74 100C84 103 96 99 96 87C93 92 86 93 82 89C78 82 68 79 60 86z" fill={GROUND} />
      </>
    ),
  },
  planetSaver: {
    back: INK,
    scene: (
      <>
        <Flat d={STARS} fill={PAPER} />
        <Flat d="M-6 112A84 84 0 0 1 126 112z" fill={LEAF} at="translate(0 -18)" />
        <Flat d="M48 45L28 90H86L70 45z" fill={AIR} />
        <Shape d="M40 40C40 22 78 20 80 38z" fill={AIR} />
        <Shape d="M18 44C22 32 96 28 102 40C104 54 24 60 18 44z" fill={STONE} />
        <Flat d={dot(36, 45, 3.5) + dot(53, 47, 3.5) + dot(70, 46, 3.5) + dot(86, 42, 3.5)} fill={GOLD} />
        <Piece piece="p" x={58} y={99} size={46} />
      </>
    ),
  },
  tripleCrown: {
    back: GROUND,
    scene: (
      <>
        <Shape d={CROWN} fill={WATER} at="translate(60 86) scale(1.45)" width={2.6} />
        <Shape d={CROWN} fill={SUN} at="translate(60 60) scale(1.2)" width={3} />
        <Shape d={CROWN} fill={GOLD} at="translate(60 37) scale(.95)" width={3.8} />
        <Flat d={dot(60, 90, 4) + dot(43, 90, 3) + dot(77, 90, 3)} fill={PAPER} />
      </>
    ),
  },
  lastTable: {
    back: LEAF,
    scene: (
      <>
        <Flat d="M60 6L22 62H98z" fill={MINT} />
        <Shape d="M46 24C46 12 74 12 74 24z" fill={SUN} />
        <Line d="M60 4V14" />
        <Piece piece="k" x={60} y={101} size={44} />
        <Shape d="M18 58H102V68H18z" fill={GOLD} />
        <Line d="M27 68L23 98M93 68L97 98" width={5} />
        <Flat d="M36 53H84V58H36z" />
        <Piece piece="q" color="black" x={76} y={54} size={24} />
        <Piece piece="r" color="black" x={63} y={54} size={21} />
        <Piece piece="p" x={43} y={54} size={21} />
      </>
    ),
  },
  offScript: {
    back: GOLD,
    scene: (
      <>
        <Victor at="translate(11 25) scale(.72)" />
        <Letters x={82} y={47} size={28}>?</Letters>
      </>
    ),
  },
  nightmare: {
    back: INK,
    scene: (
      <>
        <Flat d="M78 18A15 15 0 1 0 98 38A13 13 0 0 1 78 18z" fill={GOLD} />
        <g transform="translate(3 17) scale(.85)">
        <Flat d={STARS} fill={AIR} />
        <Shape d="M29 42L79 36L86 92L35 99z" fill={SUN} />
        <Shape d="M34 45L78 40L84 88L40 94z" />
        <Line d="M42 55l26-3M43 65l31-4M45 75l24-3M46 84l30-4" fill={STONE} />
        <Line d="M42 50l26 8M67 47L44 60M45 80l27-13M46 68l27 11" fill={SUN} width={4} />
        <Line d="M29 48l9-1M31 60l9-1M32 72l9-1M34 84l9-1" width={4} />
        </g>
      </>
    ),
  },
};
