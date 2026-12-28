import type { Look } from "@/core/road/looks";

/** Onde ficam os olhos e a boca em cada cabeça, em pixels do desenho. De perfil há um olho só. */
type Spot = readonly number[];
export interface Face {
  view: "front" | "back" | "side";
  left: Spot;
  right: Spot;
  mouth: Spot;
}
type Pen = CanvasRenderingContext2D;

const INK = "#33191a";
const GOLD = "#eeb748";
const METAL: Partial<Record<Look["eyewear"], string>> = { round: "#35686a", square: "#a5402f", shades: "#3b3036", star: GOLD, goggles: "#a8693c" };
const GLASS: Partial<Record<Look["eyewear"], string>> = { shades: "#241c28ec", star: "#e8792fb8", goggles: "#5e9aa3" };

/** Desenha por cima da cabeça o que não vem nela: expressão, óculos e detalhes. */
export function extras(pen: Pen, look: Look, face: Face, bare: HTMLCanvasElement) {
  pen.lineCap = pen.lineJoin = "round";
  if (face.view === "front") mouth(pen, look.face, face.mouth);
  if (look.detail === "mask" && face.view !== "back") mask(pen, look.accent, face, bare);
  if (face.view !== "back") marks(pen, look, face);
  if (look.eyewear !== "none") eyewear(pen, look.eyewear, face, bare);
}

/** Um traço colorido com contorno escuro, como no resto do desenho. */
function outlined(pen: Pen, path: Path2D, color: string, width: number) {
  pen.strokeStyle = INK;
  pen.lineWidth = width + 3.4;
  pen.stroke(path);
  pen.strokeStyle = color;
  pen.lineWidth = width;
  pen.stroke(path);
}

function mouth(pen: Pen, expression: Look["face"], [x, y]: Spot) {
  // O sorriso confiante já vem no desenho.
  if (expression === "smirk") return;
  pen.strokeStyle = INK;
  pen.lineWidth = 3.2;
  const lips = new Path2D();
  if (expression === "bright") {
    lips.moveTo(x - 17, y - 5);
    lips.quadraticCurveTo(x, y + 1, x + 17, y - 5);
    lips.quadraticCurveTo(x + 9, y + 13, x, y + 13);
    lips.quadraticCurveTo(x - 9, y + 13, x - 17, y - 5);
    pen.fillStyle = "#8b2c2d";
    pen.fill(lips);
    pen.save();
    pen.clip(lips);
    pen.fillStyle = "#fff4e4";
    pen.fillRect(x - 18, y - 8, 36, 9);
    pen.fillStyle = "#df6f62";
    pen.beginPath();
    pen.ellipse(x, y + 13, 9, 5, 0, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  } else if (expression === "calm") {
    lips.moveTo(x - 9, y);
    lips.quadraticCurveTo(x, y + 4, x + 9, y);
  } else {
    lips.moveTo(x - 14, y + 4);
    lips.quadraticCurveTo(x - 1, y - 6, x + 15, y + 3);
    lips.moveTo(x - 4, y + 9);
    lips.lineTo(x + 5, y + 9);
  }
  pen.stroke(lips);
}

/** A máscara segue o rosto: fica só onde há pele, por baixo do cabelo. */
function mask(pen: Pen, color: string, face: Face, bare: HTMLCanvasElement) {
  const cover = new Path2D();
  const { left, right } = face;
  const folds = new Path2D(), strings = new Path2D();
  if (face.view === "side") {
    const [x, y] = left;
    cover.moveTo(x - 50, y + 28);
    cover.quadraticCurveTo(x - 10, y + 32, x + 40, y + 12);
    cover.lineTo(x + 60, y + 110);
    cover.lineTo(x - 26, y + 110);
    strings.moveTo(x - 50, y + 30);
    strings.lineTo(x - 72, y + 16);
    folds.moveTo(x - 46, y + 48);
    folds.quadraticCurveTo(x - 10, y + 52, x + 18, y + 40);
    folds.moveTo(x - 34, y + 66);
    folds.quadraticCurveTo(x - 6, y + 66, x + 12, y + 56);
  } else {
    const x = (left[0] + right[0]) / 2, y = (left[1] + right[1]) / 2;
    cover.moveTo(x - 59, y + 20);
    cover.quadraticCurveTo(x - 30, y + 32, x, y + 18);
    cover.quadraticCurveTo(x + 30, y + 32, x + 59, y + 20);
    cover.lineTo(x + 57, y + 110);
    cover.lineTo(x - 57, y + 110);
    for (const way of [-1, 1]) {
      strings.moveTo(x + way * 58, y + 24);
      strings.lineTo(x + way * 78, y + 10);
    }
    folds.moveTo(x - 42, y + 44);
    folds.quadraticCurveTo(x, y + 52, x + 42, y + 44);
    folds.moveTo(x - 30, y + 60);
    folds.quadraticCurveTo(x, y + 68, x + 30, y + 60);
  }
  cover.closePath();
  const layer = document.createElement("canvas");
  layer.width = layer.height = bare.width;
  const cloth = layer.getContext("2d")!;
  cloth.lineCap = "round";
  cloth.strokeStyle = INK;
  cloth.lineWidth = 3.4;
  cloth.stroke(strings);
  cloth.fillStyle = color;
  cloth.fill(cover);
  cloth.save();
  cloth.clip(cover);
  cloth.strokeStyle = "#1b0d1240";
  cloth.lineWidth = 4;
  cloth.stroke(folds);
  cloth.restore();
  cloth.strokeStyle = INK;
  cloth.lineWidth = 3.4;
  cloth.stroke(cover);
  cloth.globalCompositeOperation = "destination-in";
  cloth.drawImage(bare, 0, 0);
  pen.save();
  pen.globalCompositeOperation = "source-atop";
  pen.drawImage(layer, 0, 0);
  pen.restore();
}

function marks(pen: Pen, look: Look, face: Face) {
  const side = face.view === "side";
  const sides = side ? [-1] : [-1, 1];
  const center = (face.left[0] + face.right[0]) / 2;
  if (look.detail === "freckles") {
    pen.fillStyle = "#7a3a2299";
    for (const way of sides) {
      const [x, y] = side ? face.left : way < 0 ? face.left : face.right;
      for (const [dx, dy] of [[-9, 21], [-2, 24], [5, 21], [-5, 28], [2, 29]]) {
        pen.beginPath();
        pen.arc(x + dx + way * 3, y + dy, 1.7, 0, Math.PI * 2);
        pen.fill();
      }
    }
  }
  if (look.detail === "plaster") {
    const [x, y] = face.right;
    pen.save();
    pen.translate(x + (side ? -12 : 4), y + 28);
    pen.rotate(-0.4);
    pen.fillStyle = "#f5d9ae";
    pen.strokeStyle = INK;
    pen.lineWidth = 2.6;
    pen.beginPath();
    pen.roundRect(-14, -5.5, 28, 11, 5);
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#d9a878";
    pen.fillRect(-4.5, -4, 9, 8);
    pen.restore();
  }
  if (look.detail === "hoops" || look.detail === "hearing") {
    for (const way of sides) {
      const x = side ? face.left[0] - 78 : center + way * 73;
      const y = face.left[1];
      const path = new Path2D();
      if (look.detail === "hoops") {
        path.ellipse(x, y + 42, side ? 10 : 7, 11, 0, 0, Math.PI * 2);
        outlined(pen, path, GOLD, 3.6);
      } else {
        path.moveTo(x + way * 4, y + 28);
        path.quadraticCurveTo(x + way * 15, y + 14, x + way * 9, y - 5);
        path.quadraticCurveTo(x + way * 3, y - 14, x - way * 4, y - 6);
        outlined(pen, path, "#e9dcc6", 5);
      }
    }
  }
}

function eyewear(pen: Pen, kind: Exclude<Look["eyewear"], "none">, face: Face, bare: HTMLCanvasElement) {
  const color = METAL[kind]!;
  const goggles = kind === "goggles";
  const [x, y] = [(face.left[0] + face.right[0]) / 2, (face.left[1] + face.right[1]) / 2 - (goggles ? 50 : 0)];
  if (goggles) {
    // A tira dá a volta na cabeça e nunca sai dela.
    const strap = new Path2D();
    if (face.view === "side") {
      strap.moveTo(x + 6, y);
      strap.quadraticCurveTo(x - 60, y - 16, x - 170, y + 26);
    } else {
      strap.moveTo(0, y - 8);
      strap.quadraticCurveTo(x, y + (face.view === "back" ? 18 : 4), 256, y - 8);
    }
    pen.save();
    pen.globalCompositeOperation = "source-atop";
    outlined(pen, strap, "#6d452e", 9);
    pen.restore();
  }
  if (face.view === "back") return;

  const lenses = new Path2D();
  if (face.view === "side") {
    if (goggles) lenses.ellipse(x + 4, y, 10, 17, -0.12, 0, Math.PI * 2);
    else {
      lens(lenses, kind, x + 9, y + 2, 0.42);
      temple(pen, color, x + 1, y - 2, bare);
    }
  } else {
    lens(lenses, kind, face.left[0], face.left[1] + (goggles ? -50 : 2), 1);
    lens(lenses, kind, face.right[0], face.right[1] + (goggles ? -50 : 2), 1);
    const bridge = new Path2D();
    const gap = goggles ? 21 : 27;
    bridge.moveTo(face.left[0] + gap, y);
    bridge.quadraticCurveTo(x, y - 5, face.right[0] - gap, y);
    outlined(pen, bridge, color, 3.6);
  }
  pen.fillStyle = GLASS[kind] ?? "#fff3cf1c";
  pen.fill(lenses);
  outlined(pen, lenses, color, goggles ? 5 : 3.4);
  if (!GLASS[kind]) return;
  // Um reflexo em cada lente escura.
  pen.strokeStyle = "#ffffff8c";
  pen.lineWidth = 3;
  for (const [lx, ly] of face.view === "side" ? [[x + (goggles ? 4 : 9), y]] : [face.left, face.right]) {
    const top = goggles && face.view === "front" ? ly - 50 : ly;
    pen.beginPath();
    pen.moveTo(lx - 7 * (face.view === "side" ? 0.5 : 1), top + 1);
    pen.lineTo(lx, top - 8);
    pen.stroke();
  }
}

function lens(path: Path2D, kind: Look["eyewear"], x: number, y: number, width: number) {
  const shape = new Path2D();
  if (kind === "square" || kind === "shades") shape.roundRect(x - 26 * width, y - 18, 52 * width, 37, kind === "shades" ? [6, 6, 16, 16] : 7);
  else if (kind === "star") {
    for (let j = 0; j < 10; j++) {
      const turn = (j * Math.PI) / 5, r = j % 2 ? 17 : 32;
      shape.lineTo(x + Math.sin(turn) * r * width, y - Math.cos(turn) * r);
    }
    shape.closePath();
  } else if (kind === "goggles") shape.ellipse(x, y, 21, 17, 0, 0, Math.PI * 2);
  else shape.ellipse(x, y, 27 * width, 26, 0, 0, Math.PI * 2);
  path.addPath(shape);
}

/** A haste vai do olho até a orelha, por baixo do cabelo. */
function temple(pen: Pen, color: string, x: number, y: number, bare: HTMLCanvasElement) {
  const layer = document.createElement("canvas");
  layer.width = layer.height = bare.width;
  const own = layer.getContext("2d")!;
  own.lineCap = "round";
  const path = new Path2D();
  path.moveTo(x, y);
  path.lineTo(x - 78, y - 2);
  outlined(own, path, color, 3.6);
  own.globalCompositeOperation = "destination-in";
  own.drawImage(bare, 0, 0);
  pen.drawImage(layer, 0, 0);
}
