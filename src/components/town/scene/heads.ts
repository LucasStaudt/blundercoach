import { CHARACTERS, CHOICES, type Look } from "@/core/road/looks";
import data from "./heads.json";
import { extras, type Face } from "./extras";
import { illustration } from "./vale";

/** Cada cabelo tem quatro desenhos lado a lado: frente, frente sem boca, costas e perfil. */
const CELL = 256;
const FRONT = 0, NO_MOUTH = 1, BACK = 2, SIDE = 3;
/** O que cada tom da máscara marca no desenho. O resto (contorno, branco dos olhos, joias) nunca muda de cor. */
const SKIN = 1, HAIR = 2, IRIS = 3, CLOTH = 4;
/** O pedaço da figura onde ficam as mãos, e as roupas que deixam as mãos de fora. */
const HANDS = { x: 64, y: 170, width: 224, height: 120, outfits: [2, 4, 7] };

type Channels = readonly number[];
export const rgb = (color: string) => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));

function sheet(width: number, height: number, image?: CanvasImageSource) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d", { willReadFrequently: true })!;
  if (image) pen.drawImage(image, 0, 0);
  return pen;
}

/** A cor final para cada um dos 256 níveis de luz do desenho. */
function ramp(color: string, dark: number, light: number, shine: number) {
  const base = rgb(color);
  return Array.from({ length: 256 }, (_, grey) => {
    const l = Math.min(1.05, Math.max(0.04, 0.1 + (0.86 * (grey - dark)) / (light - dark)));
    return [0.92, 1.06, 1.25].map((curve, i) => base[i] * 1.12 * l ** curve + l ** 5 * shine);
  });
}

/** As cabeças da pessoa: frente, costas e perfil. */
export async function heads(look: Look) {
  const about = data.hair[look.hair];
  const [art, mask] = await Promise.all([illustration("hair/" + look.hair), illustration("hair/" + look.hair + "-m")]);
  const pixels = sheet(CELL * 4, CELL, art.image);
  const kinds = sheet(CELL * 4, CELL, mask.image).getImageData(0, 0, CELL * 4, CELL).data;
  art.dispose();
  mask.dispose();

  // Quem usa este cabelo no elenco fica com as cores do desenho, que são mais ricas que as nossas.
  const drawn = CHARACTERS.find((character) => character.look.hair === look.hair)?.look;
  const keep = [true, drawn?.skin === look.skin, drawn?.hairColor === look.hairColor, drawn?.eyeColor === look.eyeColor, false];
  const skin = rgb(look.skin).map((channel, i) => channel / about.skin[i]);
  const eye = rgb(look.eyeColor);
  const colors: Record<number, readonly Channels[]> = {
    [HAIR]: ramp(look.hairColor, about.dark, about.light, 60),
    [CLOTH]: ramp(look.accent, about.dark, about.light, 45),
    [IRIS]: Array.from({ length: 256 }, (_, grey) => eye.map((channel) => channel * (0.12 + 1.05 * Math.min(1.7, grey / about.iris)))),
  };

  const views = [look.face === "smirk" ? FRONT : NO_MOUTH, BACK, SIDE];
  return views.map((view) => {
    const image = pixels.getImageData(view * CELL, 0, CELL, CELL);
    const bare = new ImageData(CELL, CELL);
    const d = image.data;
    for (let p = 0; p < d.length; p += 4) {
      const kind = Math.round(kinds[Math.floor(p / 1024) * CELL * 16 + view * CELL * 4 + (p % 1024)] / 50);
      if (kind <= SKIN) bare.data[p + 3] = d[p + 3];
      if (keep[kind]) continue;
      const grey = Math.round(d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114);
      for (let i = 0; i < 3; i++) d[p + i] = kind === SKIN ? d[p + i] * skin[i] : colors[kind][grey][i];
    }
    const pen = canvasOf(image);
    const [left, right] = about.eyes, [eyeSide, mouthSide] = about.side;
    const face: Face = view === SIDE
      ? { view: "side", left: eyeSide, right: eyeSide, mouth: mouthSide }
      : { view: view === BACK ? "back" : "front", left, right, mouth: about.mouth };
    extras(pen, look, face, canvasOf(bare).canvas);
    return pen.canvas;
  });
}

/** Pinta as mãos do corpo com a pele escolhida. Nas outras roupas a figura usa luvas. */
export async function hands(look: Look) {
  const outfit = CHOICES.outfit.indexOf(look.outfit);
  const row = HANDS.outfits.indexOf(outfit);
  if (row < 0 || CHARACTERS[outfit].look.skin === look.skin) return () => {};
  const { x, y, width, height } = HANDS;
  const atlas = await illustration("hands");
  const marks = sheet(width * 7, height * 3, atlas.image);
  atlas.dispose();
  const skin = rgb(look.skin);
  const drawn = data.hands[String(outfit) as keyof typeof data.hands];
  return (pen: CanvasRenderingContext2D, frame: number) => {
    const mark = marks.getImageData(frame * width, row * height, width, height).data;
    const image = pen.getImageData(x, y, width, height);
    for (let p = 0; p < mark.length; p += 4) {
      if (mark[p] > 127) for (let i = 0; i < 3; i++) image.data[p + i] *= skin[i] / drawn[frame][i];
    }
    pen.putImageData(image, x, y);
  };
}

function canvasOf(image: ImageData) {
  const pen = sheet(CELL, CELL);
  pen.putImageData(image, 0, 0);
  return pen;
}
