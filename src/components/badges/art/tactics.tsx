import { AIR, dot, Flat, GOLD, GROUND, INK, LEAF, Line, MINT, PAPER, Piece, Shape, SUN, WATER } from "./draw";

const FINGER = "M-5.500 0V-25C-5.500 -33 5.500 -33 5.500 -25V0z";

export const TACTICS = {
  ghostHunter: {
    back: GROUND,
    scene: (
      <>
        <Shape d="M42 44C42 30 78 30 78 44V74C78 80 80 84 84 88C78 92 74 90 71 86C68 92 63 92 60 87C57 92 52 92 49 86C46 90 42 92 36 88C40 84 42 80 42 74z" />
        <Flat d={dot(53, 63, 3.5, 5) + dot(67, 63, 3.5, 5) + dot(60, 75, 3, 4)} />
        <Line d="M82 46L104 68" width={9} />
        <Line d="M82 46L104 68" width={4} fill={SUN} />
        <Flat d="M34 42C36 60 44 66 60 66S84 60 86 42z" fill={AIR} at="translate(0 -1)" />
        <Line d="M38 45C44 60 50 64 60 65M50 45C54 56 58 62 60 65M62 45L60 65M74 45C70 58 64 63 60 65M82 45C76 60 70 64 60 65M42 54H78" width={2} />
        <Shape d="M33 42C33 32 87 32 87 42S33 52 33 42z" fill={GOLD} />
        <Flat d="M39 42C41 37 79 37 81 42S41 47 39 42z" fill={PAPER} />
      </>
    ),
  },
  sharpEyes: {
    back: LEAF,
    scene: (
      <>
        <Line d="M36 41L30 32M52 33L49 22M68 33L71 22M84 41L90 32" width={4.5} />
        <Shape d="M18 60C34 36 86 36 102 60C86 84 34 84 18 60z" width={4} />
        <Shape d={dot(60, 60, 20)} fill={GOLD} />
        <Flat d={dot(60, 60, 14)} />
        <g transform="translate(60 69) scale(.52) translate(-22.500 -36)">
          <path fill={PAPER} d="M13 36c0-10 6-12 7-17-3 1-5 4-8 4-2 0-4-2-4-4 2-4 6-6 7-9l1-6 4 4c9 0 14 6 14 15 0 4-1 7-1 13z" />
        </g>
      </>
    ),
  },
  opera: {
    back: INK,
    scene: (
      <>
        <Flat d="M60 30L36 88H84z" fill={GOLD} />
        <Flat d={dot(60, 87, 24, 5)} fill={PAPER} />
        <Piece piece="q" x={60} y={87} size={46} />
        <Shape d="M60 10L22 48C24 62 22 70 16 76L30 90C42 76 48 54 46 34L60 28L74 34C72 54 78 76 90 90L104 76C98 70 96 62 98 48z" fill={SUN} />
        <Line d="M37 42C38 58 33 70 26 80M83 42C82 58 87 70 94 80" width={2.5} />
        <Line d="M27 66L41 70M93 66L79 70" fill={GOLD} width={5} />
      </>
    ),
  },
  museum: {
    back: MINT,
    scene: (
      <>
        <Line d="M60 14L42 32M60 14L78 32" width={2.5} />
        <Shape d="M34 31H86V77H34z" fill={GOLD} width={4} />
        <Shape d="M41 38H79V70H41z" fill={WATER} width={3} />
        <Flat d="M41 62Q60 54 79 62V70H41z" fill={LEAF} />
        <Piece piece="n" x={61} y={69} size={31} />
        <Line d="M37 86Q60 104 83 86" width={8} />
        <Line d="M37 86Q60 104 83 86" fill={SUN} width={3.5} />
        <Shape d={dot(37, 85, 4.5) + dot(83, 85, 4.5)} fill={GOLD} width={3} />
      </>
    ),
  },
  highFive: {
    back: GOLD,
    scene: (
      <>
        <Line d="M29 47L21 40M91 47L99 40M60 21V12M42 27L37 19M78 27L83 19" fill={SUN} width={5} />
        <Shape d={FINGER} at="translate(46 60) rotate(-13)" />
        <Shape d={FINGER} at="translate(56 57) rotate(-4) scale(1 1.050)" />
        <Shape d={FINGER} at="translate(67 58) rotate(5)" />
        <Shape d={FINGER} at="translate(77 63) rotate(15) scale(1 .85)" />
        <Shape d={FINGER} at="translate(43 80) rotate(-52) scale(1.100 .85)" />
        <Shape d="M41 58C50 54 70 54 82 62C82 78 77 89 72 95H50C43 88 40 74 41 58z" />
        <Flat d="M43 56L80 61V66L43 66z" fill={PAPER} />
        <Piece piece="p" x={61} y={89} size={27} />
      </>
    ),
  },
  dailyHabit: {
    back: SUN,
    scene: (
      <>
        <Line d="M48 38c-6-6 6-10 0-17M62 36c-6-6 6-10 0-17" fill={PAPER} width={4} />
        <Line d="M78 54C98 50 98 80 76 78" width={10} />
        <Line d="M78 54C98 50 98 80 76 78" fill={PAPER} width={3.500} />
        <Shape d="M34 44H80V76C80 86 74 90 66 90H48C40 90 34 86 34 76z" width={4} />
        <Flat d="M36 56h10.500v10H36zM57 56h10.500v10H57zM46.500 66H57v10H46.500zM67.500 66H78v10H67.500z" fill={GROUND} />
        <Line d="M34 55H80M35 77H79" />
        <Line d="M38 97H76" width={4} />
      </>
    ),
  },
};
