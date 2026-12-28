import { AIR, dot, Flat, GOLD, INK, LEAF, Line, MINT, PAPER, Piece, Shape, STONE, SUN, WATER } from "./draw";

export const PLAY = {
  firstWin: {
    back: LEAF,
    scene: (
      <>
        <Flat d="M14 72Q50 60 106 72C102 92 82 106 60 114C36 104 18 92 14 72z" fill={MINT} />
        <Line d="M76 90V24" width={5} />
        <Shape d="M76 25C86 18 92 32 103 25V46C92 53 86 39 76 46z" fill={SUN} />
        <Piece piece="p" x={49} y={91} size={62} />
      </>
    ),
  },
  spotless: {
    back: WATER,
    scene: (
      <>
        <Piece piece="r" x={60} y={86} size={70} />
        <Shape d={dot(33, 84, 10) + dot(86, 86, 9)} fill={AIR} width={3} />
        <Shape d={dot(47, 91, 11)} fill={AIR} width={3} />
        <Shape d={dot(70, 92, 12)} fill={AIR} width={3} />
        <Shape d={dot(28, 42, 7)} fill={AIR} width={3} />
        <Shape d={dot(92, 54, 5)} fill={AIR} width={3} />
        <Flat d="M88 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM30 60l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill={PAPER} />
        <Line d="M43 88q2-4 6-4M66 88q3-4 7-4" fill={PAPER} width={2.5} />
      </>
    ),
  },
  onARoll: {
    back: SUN,
    scene: (
      <>
        <Line d="M20 44H36M16 58H32M20 72H34" fill={PAPER} width={4} />
        <Piece piece="p" x={64} y={79} size={62} turn={-9} />
        <Shape d="M26 70C32 80 38 79 46 79H80C90 79 94 74 100 66L104 71C98 83 92 87 80 87H46C36 87 28 84 22 75z" fill={GOLD} />
        <Shape d={dot(46, 93, 7)} width={4} />
        <Shape d={dot(80, 93, 7)} width={4} />
        <Shape d="M50 51L66 47L69 55L52 59z" fill={LEAF} width={3} />
      </>
    ),
  },
  giantSlayer: {
    back: GOLD,
    scene: (
      <>
        <Piece piece="k" color="black" x={70} y={92} size={92} />
        <Line d="M53 62L31 38" width={9} />
        <Line d="M53 62L31 38" fill={PAPER} width={4} />
        <Line d="M42 66L56 53" width={5} />
        <Piece piece="p" x={42} y={97} size={42} />
      </>
    ),
  },
  trapSpotter: {
    back: MINT,
    scene: (
      <>
        <Flat d="M18 84H102C96 96 80 107 60 114C40 107 24 96 18 84z" fill={LEAF} />
        <Piece piece="q" x={50} y={96} size={34} />
        <Line d="M80 96C88 102 92 88 104 90" fill={SUN} width={3} />
        <Line d="M80 96V60" width={5} />
        <g transform="rotate(-20 22 82)">
          <Shape d="M22 44H86V82H22z" fill={GOLD} />
          <Line d="M22 57H86M22 70H86" width={2.5} />
          <Flat d="M50 46h9v34h-9z" fill={STONE} />
        </g>
      </>
    ),
  },
  fullJar: {
    back: WATER,
    scene: (
      <>
        <Shape d="M34 38H86C94 46 94 54 94 62V86C94 94 88 97 82 97H38C32 97 26 94 26 86V62C26 54 26 46 34 38z" fill={AIR} width={4} />
        {[[41, 94], [60, 95], [79, 94], [50, 77], [70, 77], [38, 64], [60, 60], [82, 64]].map(([x, y], index) => (
          <g key={index} className="[&_path]:fill-(--pawn)" style={{ "--pawn": index % 3 === 1 ? SUN : GOLD } as React.CSSProperties}>
            <Piece piece="p" x={x} y={y} size={27} turn={(index * 37) % 50 - 25} />
          </g>
        ))}
        <Line d="M33 56V80" fill={PAPER} width={4} />
        <Shape d="M31 25H89V39H31z" fill={SUN} />
        <Line d="M42 25V39M53 25V39M64 25V39M75 25V39" width={2} fill={INK} />
      </>
    ),
  },
};
