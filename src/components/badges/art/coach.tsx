import { AIR, dot, Flat, GOLD, GROUND, INK, LEAF, Letters, Line, MINT, PAPER, Piece, Shape, STONE, SUN, WATER } from "./draw";

export const COACH = {
  secondChance: {
    back: LEAF,
    scene: (
      <>
        <Line d="M38 38A32 32 0 1 1 28 61" width={13} />
        <Line d="M38 38A32 32 0 1 1 28 61" fill={GOLD} width={6} />
        <Shape d="M22 45L50 47L43 22z" fill={GOLD} />
        <Piece piece="p" x={60} y={80} size={46} />
      </>
    ),
  },
  blunderer: {
    back: WATER,
    scene: (
      <>
        <Piece piece="k" x={66} y={83} size={66} turn={-32} />
        <Shape d="M28 92C34 84 44 80 56 81C52 71 58 66 64 70C68 74 68 78 70 81C82 80 92 84 97 92C86 92 78 92 70 90C68 95 58 95 54 90C46 93 38 94 28 92z" fill={GOLD} />
        <Line d="M58 81C58 85 56 88 54 90M68 81C68 85 69 88 70 90" width={2.500} />
        <Line d="M84 40L94 33M87 52L100 50M76 30L80 19" fill={PAPER} width={4} />
      </>
    ),
  },
  byTheBook: {
    back: GROUND,
    scene: (
      <>
        <Shape d="M18 41H102V90H18z" fill={SUN} />
        <Shape d="M60 44C50 34 34 34 23 37V83C34 80 50 80 60 88C70 80 86 80 97 83V37C86 34 70 34 60 44z" />
        <Line d="M60 44V88" />
        <Line d="M31 48q10-2 20 3M31 58q10-2 20 3M31 68q10-2 20 3" fill={STONE} />
        <Flat d="M69 48h8v8h-8zM85 46h6v8h-6zM77 56h8v8h-8zM69 64h8v8h-8zM85 62h6v8h-6z" fill={LEAF} />
        <Shape d="M75 28H86V52L80.500 46L75 52z" fill={GOLD} width={3} />
      </>
    ),
  },
  homework: {
    back: SUN,
    scene: (
      <>
        <Shape d="M27 34L74 25L87 86L40 95z" fill={AIR} />
        <Shape d="M32 27H81V92H32z" />
        <Line d="M41 40l4 4 7-9M41 56l4 4 7-9M41 72l4 4 7-9" fill={GROUND} width={4.500} />
        <Line d="M59 41H73M59 57H73M59 73H69" fill={STONE} width={4} />
        <g transform="rotate(38 88 72)">
          <Shape d="M82 34H94V84L88 97L82 84z" fill={GOLD} />
          <Shape d="M82 34H94V44H82z" fill={LEAF} />
          <Flat d="M85.500 90h5L88 97z" />
        </g>
      </>
    ),
  },
  fireproof: {
    back: INK,
    scene: (
      <>
        <Flat d="M60 16C66 32 86 38 88 62C90 84 76 98 60 98S30 84 32 62C33 52 40 48 42 38C48 42 50 46 51 50C56 40 60 30 60 16z" fill={SUN} />
        <Flat d="M61 44C65 54 76 58 76 74C76 88 68 95 60 95S44 88 44 74C44 66 49 63 51 57C54 60 55 63 56 65C59 58 61 52 61 44z" fill={GOLD} />
        <Piece piece="r" x={60} y={96} size={42} />
        <Flat d={dot(29, 40, 2.5) + dot(93, 44, 3) + dot(84, 28, 2)} fill={GOLD} />
      </>
    ),
  },
  allWeather: {
    back: AIR,
    scene: (
      <>
        <Line d="M26 40l-4 9M42 26l-4 9M24 62l-4 9M34 72l-4 9" fill={WATER} width={5} />
        <Flat d="M86 34C90 41 98 43 98 53C98 61 92 65 87 65S76 61 77 53C78 48 86 45 86 34z" fill={SUN} at="translate(2 34) scale(.95)" />
        <Piece piece="n" x={56} y={98} size={48} />
        <Line d="M66 88V44" width={4} />
        <Shape d="M28 58C30 36 44 28 60 28S92 36 94 58C88 52 80 52 74 58C68 52 54 52 48 58C42 52 34 52 28 58z" fill={LEAF} />
        <Shape d="M48 58C48 44 54 32 60 28C68 32 74 44 74 58C68 52 54 52 48 58z" fill={MINT} width={3} />
        <Line d="M60 28V21" width={4} />
      </>
    ),
  },
};

export const TIME = {
  regular: {
    back: LEAF,
    scene: (
      <>
        <Shape d="M28 32H92V94H28z" width={4} />
        <Shape d="M28 32H92V48H28z" fill={SUN} width={4} />
        <Line d="M43 25V38M77 25V38" width={5.500} />
        {[0, 1, 2, 3, 4, 5, 6].map((day) => (
          <g key={day}>
            <Piece piece="p" color={day % 2 ? "black" : "white"} x={day < 4 ? 38.5 + day * 14.3 : 46 + (day - 4) * 14.3} y={day < 4 ? 70 : 91} size={20} />
          </g>
        ))}
      </>
    ),
  },
  coatHook: {
    back: GOLD,
    scene: (
      <>
        <Shape d="M24 26H96V42H24z" fill={PAPER} />
        <Letters x={60} y={39} size={12}>YOU</Letters>
        <Shape d="M55 42H65V56C65 62 55 62 55 56z" fill={STONE} width={3} />
        <Shape d="M60 53C74 56 84 60 88 68L92 98H28L32 68C36 60 46 56 60 53z" fill={GROUND} />
        <Line d="M60 66V98" />
        <Shape d="M46 57L60 72L74 57L68 54L60 62L52 54z" fill={MINT} width={3} />
        <Flat d={dot(66, 80, 2.500) + dot(66, 90, 2.500)} fill={GOLD} />
        <Shape d="M42 60L50 57L54 96L40 98z" fill={SUN} width={3} />
        <Line d="M42 86L53 85" width={2.500} />
      </>
    ),
  },
  oneYear: {
    back: SUN,
    scene: (
      <>
        <Flat d="M60 14C67 22 67 30 60 32C53 30 53 22 60 14z" fill={GOLD} />
        <Line d="M60 14C67 22 67 30 60 32C53 30 53 22 60 14z" width={3} />
        <Shape d="M55 33H65V54H55z" fill={WATER} />
        <Line d="M55 42L65 37M55 50L65 45" fill={PAPER} width={2.500} />
        <Shape d="M28 54H92V88H28z" />
        <Flat d="M30 72h10v7H30zM50 72h10v7H50zM70 72h10v7H70zM40 79h10v7H40zM60 79h10v7H60zM80 79h10v7H80z" />
        <Line d="M28 71H92" width={2.500} />
        <Shape d="M28 54H92V63C88 70 82 70 80 63C78 72 70 72 68 63C65 73 56 73 53 63C50 71 43 71 41 63C38 69 30 69 28 62z" fill={GOLD} width={3} />
        <Line d="M19 90H101" width={6} />
      </>
    ),
  },
  allRounder: {
    back: MINT,
    scene: (
      <>
        {[SUN, GOLD, WATER, LEAF, PAPER].map((color, index) => (
          <Shape key={index} d="M60 60L34.900 25.400A42.700 42.700 0 0 1 85.100 25.400z" fill={color} width={3} at={`rotate(${index * 72} 60 60)`} />
        ))}
        {(["p", "r", "b", "q", "n"] as const).map((piece, index) => {
          const turn = ((index * 72 - 90) * Math.PI) / 180;
          const [x, y] = [60 + 27 * Math.cos(turn), 60 + 27 * Math.sin(turn)].map((value) => Math.round(value * 10) / 10);
          return <Piece key={piece} piece={piece} x={x} y={y + 11} size={27} />;
        })}
        <Shape d={dot(60, 60, 7)} fill={INK} width={2} />
      </>
    ),
  },
  century: {
    back: WATER,
    scene: (
      <>
        <Line d="M42 40V28M78 40V32" width={8} />
        <Line d="M36 27H48M72 31H84" width={6} fill={SUN} />
        <Shape d="M20 40H100V88H20z" fill={GOLD} width={4} />
        <Shape d="M26 47H94V74H26z" fill={INK} width={2} />
        <Letters x={60} y={71} size={27} fill={PAPER}>100</Letters>
        <Line d="M32 81H52M68 81H88" width={3} />
        <Flat d="M28 88h12v7H28zM80 88h12v7H80z" />
      </>
    ),
  },
};
