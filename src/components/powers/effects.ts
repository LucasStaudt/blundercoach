import type { BoardEvent } from "@/core/elements/elements";

/*
 * Os efeitos de um poder ou do tabuleiro, desenhados em um canvas por cima das peças. Tudo é curto e
 * sai voando da casa, para a posição nunca ficar escondida. O desenho para sozinho quando acaba.
 * As medidas são em casas, com a origem no canto de cima.
 */
const INK = "#0b1f19";
const FIRE = ["#ff5b3a", "#ffc24b", "#ff5b3a", "#7a2413"];
const WATER = ["#45a5dc", "#ffffff", "#45a5dc", "#1f6f9e"];
const STONE = ["#93a19a", "#6d7b74", "#c3cdc8"];
const SMOKE = ["#3d544c", "#93a19a"];
const ICE = ["#8fd3f5", "#ffffff", "#c9ecff"];
const BOLT = ["#b9b2ff", "#ffffff", "#6f63e8"];
/** As cinzas de uma peça branca e as de uma preta. */
const ASHES = { white: ["#ffffff", "#e6e6de", "#b9bdb6"], black: ["#1f2f29", "#3d544c", "#0b1f19"] };

export interface Point {
  x: number;
  y: number;
}

interface Spark extends Point {
  vx: number;
  vy: number;
  gravity: number;
  size: number;
  color: string;
  shape: "dot" | "chip" | "flame" | "shard";
  spin: number;
  born: number;
  life: number;
}

/** Um traço que não é uma partícula. Recebe de 0 a 1 quanto já passou. */
interface Stroke {
  born: number;
  life: number;
  draw: (context: CanvasRenderingContext2D, progress: number) => void;
}

const random = (from: number, to: number) => from + Math.random() * (to - from);
const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

export class Effects {
  private sparks: Spark[] = [];
  private strokes: Stroke[] = [];
  private frame = 0;
  private last = 0;
  /** Quanto de cada efeito aparece: tudo, ou só um pouco no modo calmo. */
  private amount = 1;

  /** `locate` diz onde fica o centro de uma casa, do lado em que o tabuleiro está virado. */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly locate: (square: string) => Point,
  ) {}

  play(events: readonly BoardEvent[], calm = false) {
    const now = performance.now();
    this.amount = calm ? 0.35 : 1;
    for (const event of events) this.add(event, now);
    if (this.frame || events.length === 0) return;
    const size = Math.min(this.canvas.clientWidth * Math.min(devicePixelRatio, 2), 1280);
    this.canvas.width = this.canvas.height = Math.round(size);
    this.last = now;
    this.frame = requestAnimationFrame(this.draw);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.sparks = [];
    this.strokes = [];
    this.canvas.getContext("2d")?.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private add(event: BoardEvent, now: number) {
    if (event.kind === "tide") return this.tide(event.ranks, event.flow, now);
    if ("square" in event) return this.onSquare(event, this.locate(event.square), now);
    const from = this.locate(event.from);
    const to = this.locate(event.to);
    const way = { x: to.x - from.x, y: to.y - from.y };
    if (event.kind === "bolt") return this.bolt(from, to, now, 0.16);
    this.burst(from, now, event.kind === "push" ? 22 : 8, {
      colors: WATER, speed: 1.8, up: 1.6, gravity: 7, size: 0.13, life: 650, shape: "dot", way,
    });
  }

  private onSquare(event: Extract<BoardEvent, { square: string }>, at: Point, now: number) {
    switch (event.kind) {
      case "ignite":
        this.ring(at, now, "#ffc24b", 0.95, 420);
        return this.burst(at, now, 22, { colors: FIRE, speed: 2.2, up: 1.5, gravity: -1.5, size: 0.14, life: 600, shape: "flame" });
      case "burn":
        this.ring(at, now, "#ff5b3a", 1.6, 520);
        this.burst(at, now, 36, { colors: FIRE, speed: 2.8, up: 3.2, gravity: -2, size: 0.24, life: 800, shape: "flame" });
        this.burst(at, now, 8, { colors: SMOKE, speed: 1, up: 2, gravity: -1.5, size: 0.24, life: 950, shape: "dot" });
        if (event.piece) this.crumble(at, event.piece < "a" ? ASHES.white : ASHES.black, now);
        return;
      case "rock":
        this.ring({ x: at.x, y: at.y + 0.2 }, now, "#c3cdc8", 1.1, 380);
        return this.burst(at, now, 16, { colors: STONE, speed: 3.2, up: 3, gravity: 11, size: 0.15, life: 650, shape: "chip" });
      case "splash":
        for (const delay of [0, 130, 260]) this.ring(at, now + delay, "#45a5dc", 2.2, 620);
        return this.burst(at, now, 60, { colors: WATER, speed: 5, up: 3.6, gravity: 9, size: 0.2, life: 850, shape: "dot" });
      case "strike":
        // O raio cai de cima do tabuleiro.
        this.bolt({ x: at.x + random(-0.8, 0.8), y: -0.2 }, at, now, 0.22);
        this.ring(at, now, "#b9b2ff", 1.6, 420);
        return this.burst(at, now, 26, { colors: BOLT, speed: 5, up: 0.8, gravity: 3, size: 0.14, life: 460, shape: "shard" });
      case "freeze":
        for (const delay of [0, 120]) this.ring(at, now + delay, "#8fd3f5", 1.7, 520);
        return this.burst(at, now, 38, { colors: ICE, speed: 2.6, up: 0.8, gravity: 4, size: 0.2, life: 600, shape: "shard" });
      case "stun":
        this.bolt({ x: at.x - 0.4, y: at.y - 0.4 }, { x: at.x + 0.35, y: at.y + 0.4 }, now, 0.08);
        return this.burst(at, now, 8, { colors: BOLT, speed: 3, up: 0.4, gravity: 0, size: 0.1, life: 380, shape: "shard" });
      default:
        // O vapor de um fogo que se apaga.
        return this.burst(at, now, 14, { colors: ["#ffffff", "#c3cdc8"], speed: 0.9, up: 1.6, gravity: -1.4, size: 0.22, life: 800, shape: "dot" });
    }
  }

  /** A peça vira cinza de cima para baixo e escorre. */
  private crumble(at: Point, colors: readonly string[], now: number) {
    const count = Math.ceil(46 * this.amount);
    for (let index = 0; index < count; index++) {
      const height = index / count;
      const half = 0.1 + height * 0.18;
      this.sparks.push({
        x: at.x + random(-half, half),
        y: at.y - 0.36 + height * 0.7,
        vx: random(-0.4, 0.8),
        vy: random(-0.5, 0.1),
        gravity: 3.5,
        size: random(0.07, 0.14),
        color: pick(colors),
        shape: "chip",
        spin: random(-5, 5),
        born: now + height * 420,
        life: random(500, 850),
      });
    }
  }

  private burst(
    at: Point,
    now: number,
    count: number,
    look: Pick<Spark, "gravity" | "size" | "shape" | "life"> & { colors: readonly string[]; speed: number; up: number; way?: Point },
  ) {
    const { colors, speed, up, way = { x: 0, y: 0 } } = look;
    for (let index = 0; index < count * this.amount; index++) {
      const angle = random(0, Math.PI * 2);
      const force = speed * random(0.3, 1);
      this.sparks.push({
        x: at.x + random(-0.25, 0.25),
        y: at.y + random(-0.1, 0.3),
        vx: Math.cos(angle) * force + way.x * 2.2,
        vy: Math.sin(angle) * force * 0.6 - up * random(0.4, 1) + way.y * 2.2,
        gravity: look.gravity,
        size: look.size * random(0.6, 1.25),
        color: pick(colors),
        shape: look.shape,
        spin: random(-6, 6),
        born: now,
        life: look.life * random(0.6, 1),
      });
    }
  }

  private ring(at: Point, now: number, color: string, reach: number, life: number) {
    this.strokes.push({
      born: now,
      life,
      draw(context, progress) {
        const open = 1 - (1 - progress) ** 3;
        context.globalAlpha = 1 - progress;
        for (const [width, style] of [[0.2, INK], [0.11, color]] as const) {
          context.beginPath();
          context.arc(at.x, at.y, 0.2 + open * reach * 0.8, 0, Math.PI * 2);
          context.lineWidth = width * (1 - progress);
          context.strokeStyle = style;
          context.stroke();
        }
      },
    });
  }

  /** A maré que atravessa fileiras inteiras. */
  private tide(ranks: readonly number[], flow: 1 | -1, now: number) {
    const [first, last] = flow > 0 ? ["a", "h"] : ["h", "a"];
    for (const rank of ranks) {
      const start = this.locate(first + rank);
      const end = this.locate(last + rank);
      const side = Math.sign(end.x - start.x);
      this.strokes.push({
        born: now,
        life: 750,
        draw(context, progress) {
          context.globalAlpha = 0.9 * Math.min(1, (1 - progress) * 4);
          context.translate(start.x - side + (end.x - start.x + side * 2) * progress, start.y);
          context.scale(side, 1);
          drawCrest(context, 0.55);
        },
      });
      for (let index = 0; index < 20; index++) {
        const progress = random(0, 1);
        this.burst({ x: start.x + (end.x - start.x) * progress, y: start.y }, now + progress * 600, 1, {
          colors: WATER, speed: 1.2, up: 1.8, gravity: 7, size: 0.13, life: 600, shape: "dot", way: { x: side, y: 0 },
        });
      }
    }
  }

  /** Um raio quebrado que muda de forma duas vezes. Não pisca a tela: só o traço aparece. */
  private bolt(from: Point, to: Point, now: number, width: number) {
    const shape = () => {
      const steps = Math.max(4, Math.round(Math.hypot(to.x - from.x, to.y - from.y) * 4));
      return Array.from({ length: steps + 1 }, (_, step) => {
        const part = step / steps;
        const loose = step === 0 || step === steps ? 0 : 0.2;
        return { x: from.x + (to.x - from.x) * part + random(-loose, loose), y: from.y + (to.y - from.y) * part + random(-loose, loose) };
      });
    };
    const shapes = [shape(), shape()];
    this.strokes.push({
      born: now,
      life: 380,
      draw(context, progress) {
        context.globalAlpha = Math.min(1, (1 - progress) * 2.5);
        context.lineJoin = "round";
        for (const [scale, style] of [[2.1, INK], [1.3, "#6f63e8"], [0.5, "#ffffff"]] as const) {
          context.beginPath();
          for (const { x, y } of shapes[progress < 0.4 ? 0 : 1]) context.lineTo(x, y);
          context.lineWidth = width * scale;
          context.strokeStyle = style;
          context.stroke();
        }
      },
    });
  }

  private readonly draw = (now: number) => {
    const context = this.canvas.getContext("2d")!;
    const seconds = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    const scale = this.canvas.width / 8;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.strokes = this.strokes.filter(({ born, life }) => now < born + life);
    for (const { born, life, draw } of this.strokes) {
      if (now < born) continue;
      context.save();
      context.setTransform(scale, 0, 0, scale, 0, 0);
      draw(context, (now - born) / life);
      context.restore();
    }

    this.sparks = this.sparks.filter(({ born, life }) => now < born + life);
    context.strokeStyle = INK;
    context.lineWidth = 0.03;
    for (const spark of this.sparks) {
      if (now < spark.born) continue;
      const age = (now - spark.born) / spark.life;
      spark.vy += spark.gravity * seconds;
      spark.x += spark.vx * seconds;
      spark.y += spark.vy * seconds;
      const size = spark.size * (1 - age * 0.7);
      context.setTransform(scale, 0, 0, scale, spark.x * scale, spark.y * scale);
      context.globalAlpha = Math.min(1, (1 - age) * 3);
      context.fillStyle = spark.color;
      context.beginPath();
      if (spark.shape === "chip") {
        context.rotate(spark.spin * age);
        context.rect(-size / 2, -size / 2, size, size * 0.8);
      } else if (spark.shape === "flame") {
        context.moveTo(0, -size);
        context.quadraticCurveTo(size * 0.9, size * 0.3, 0, size * 0.7);
        context.quadraticCurveTo(-size * 0.9, size * 0.3, 0, -size);
      } else if (spark.shape === "shard") {
        context.rotate(spark.spin * age);
        context.moveTo(0, -size);
        context.lineTo(size * 0.45, 0);
        context.lineTo(0, size);
        context.lineTo(-size * 0.45, 0);
        context.closePath();
      } else {
        context.arc(0, 0, size / 2, 0, Math.PI * 2);
      }
      context.fill();
      context.stroke();
    }
    context.globalAlpha = 1;
    this.frame = this.sparks.length + this.strokes.length > 0 ? requestAnimationFrame(this.draw) : 0;
  };
}

/** Uma onda vista de cima, que anda para a direita. `half` é metade da largura dela. */
function drawCrest(context: CanvasRenderingContext2D, half: number) {
  context.beginPath();
  context.moveTo(-0.35, -half);
  context.quadraticCurveTo(0.75, 0, -0.35, half);
  context.quadraticCurveTo(0.2, 0, -0.35, -half);
  context.fillStyle = "#45a5dc";
  context.fill();
  context.lineWidth = 0.06;
  context.strokeStyle = INK;
  context.stroke();
  context.beginPath();
  context.moveTo(-0.2, -half * 0.75);
  context.quadraticCurveTo(0.52, 0, -0.2, half * 0.75);
  context.lineWidth = 0.09;
  context.strokeStyle = "#ffffff";
  context.stroke();
}
