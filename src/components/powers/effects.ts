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
const AIR = ["#ffffff", "#d3ecf4"];
const SMOKE = ["#3d544c", "#93a19a"];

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
  shape: "dot" | "chip" | "flame";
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

  /** `locate` diz onde fica o centro de uma casa, do lado em que o tabuleiro está virado. */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly locate: (square: string) => Point,
  ) {}

  play(events: readonly BoardEvent[]) {
    const now = performance.now();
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
    if (event.kind === "wave") return this.wave(event.flow, now);
    if ("square" in event) {
      const at = this.locate(event.square);
      if (event.kind === "ignite") {
        this.ring(at, now, "#ffc24b", 0.95, 420);
        this.burst(at, now, 18, { colors: FIRE, speed: 2.2, up: 1.5, gravity: -1.5, size: 0.13, life: 600, shape: "flame" });
      } else if (event.kind === "burn") {
        this.ring(at, now, "#ff5b3a", 1.5, 520);
        this.burst(at, now, 34, { colors: FIRE, speed: 2.8, up: 3.2, gravity: -2, size: 0.24, life: 800, shape: "flame" });
        this.burst(at, now, event.piece ? 16 : 6, { colors: SMOKE, speed: 3, up: 2, gravity: 5, size: 0.1, life: 750, shape: "chip" });
      } else if (event.kind === "rock") {
        this.ring({ x: at.x, y: at.y + 0.2 }, now, "#c3cdc8", 1.3, 420);
        this.burst(at, now, 22, { colors: STONE, speed: 3.6, up: 3.2, gravity: 11, size: 0.16, life: 700, shape: "chip" });
      } else {
        this.burst(at, now, 12, { colors: SMOKE, speed: 1, up: 1.2, gravity: -1, size: 0.16, life: 600, shape: "dot" });
      }
      return;
    }
    const from = this.locate(event.from);
    const to = this.locate(event.to);
    const way = { x: to.x - from.x, y: to.y - from.y };
    if (event.kind === "push" || event.kind === "drift") {
      const many = event.kind === "push" ? 28 : 8;
      if (event.kind === "push") this.crest(from, way, now);
      this.burst(from, now, many, { colors: WATER, speed: 1.8, up: 1.6, gravity: 7, size: 0.13, life: 650, shape: "dot", way });
    } else {
      this.gust(from, to, now);
      for (const at of [from, to]) {
        this.burst(at, now, 12, { colors: AIR, speed: 2.4, up: 0.3, gravity: 0, size: 0.11, life: 520, shape: "dot" });
      }
    }
  }

  private burst(
    at: Point,
    now: number,
    count: number,
    look: Pick<Spark, "gravity" | "size" | "shape" | "life"> & { colors: readonly string[]; speed: number; up: number; way?: Point },
  ) {
    const { colors, speed, up, way = { x: 0, y: 0 } } = look;
    for (let index = 0; index < count; index++) {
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

  /** A crista de água que empurra uma peça. */
  private crest(from: Point, way: Point, now: number) {
    const angle = Math.atan2(way.y, way.x);
    this.strokes.push({
      born: now,
      life: 520,
      draw(context, progress) {
        context.globalAlpha = 1 - progress ** 3;
        context.translate(from.x + way.x * (progress * 1.5 - 0.7), from.y + way.y * (progress * 1.5 - 0.7));
        context.rotate(angle);
        drawCrest(context, 0.5);
      },
    });
  }

  /** A onda que atravessa as fileiras do meio. */
  private wave(flow: 1 | -1, now: number) {
    const start = this.locate(flow > 0 ? "a4" : "h4");
    const end = this.locate(flow > 0 ? "h4" : "a4");
    const middle = (this.locate("a4").y + this.locate("a5").y) / 2;
    const side = Math.sign(end.x - start.x);
    this.strokes.push({
      born: now,
      life: 750,
      draw(context, progress) {
        context.globalAlpha = 0.9 * Math.min(1, (1 - progress) * 4);
        context.translate(start.x - side + (end.x - start.x + side * 2) * progress, middle);
        context.scale(side, 1);
        drawCrest(context, 1);
      },
    });
    for (let index = 0; index < 40; index++) {
      const progress = random(0, 1);
      const x = start.x + (end.x - start.x) * progress;
      this.burst({ x, y: middle + random(-0.9, 0.9) }, now + progress * 600, 1, {
        colors: WATER, speed: 1.2, up: 1.8, gravity: 7, size: 0.13, life: 600, shape: "dot", way: { x: side, y: 0 },
      });
    }
  }

  /** Riscos de vento que levam uma peça por cima das outras. */
  private gust(from: Point, to: Point, now: number) {
    const lift = 0.5 + Math.hypot(to.x - from.x, to.y - from.y) * 0.25;
    for (const [offset, delay] of [[0, 0], [0.22, 60], [-0.22, 110]] as const) {
      this.strokes.push({
        born: now + delay,
        life: 480,
        draw(context, progress) {
          const [head, tail] = [Math.min(1, progress * 1.6), Math.max(0, progress * 1.6 - 0.6)];
          context.lineCap = "round";
          for (const [width, style] of [[0.2, INK], [0.11, "#ffffff"]] as const) {
            context.beginPath();
            for (let step = 0; step <= 12; step++) {
              const part = tail + ((head - tail) * step) / 12;
              context.lineTo(
                from.x + (to.x - from.x) * part + offset,
                from.y + (to.y - from.y) * part - Math.sin(part * Math.PI) * lift + offset * 0.5,
              );
            }
            context.lineWidth = width * (1 - progress * 0.6);
            context.strokeStyle = style;
            context.stroke();
          }
        },
      });
    }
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
