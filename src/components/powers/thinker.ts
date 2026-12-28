import type { ElementMove } from "@/core/elements/elements";
import type { ElementGame } from "@/core/elements/game";
import type { ThinkReply, ThinkRequest } from "@/core/elements/search.worker";
import type { Sight } from "@/core/engine/sight";

const TIMEOUT_MS = 20_000;

/** Conversa com o Worker que calcula os lances do modo Powers. */
export class Thinker {
  private readonly worker = new Worker(new URL("../../core/elements/search.worker.ts", import.meta.url), { type: "module" });
  private readonly waiting = new Map<number, { resolve: (move: ElementMove) => void; reject: (error: Error) => void }>();
  private last = 0;

  constructor() {
    this.worker.onmessage = ({ data }: MessageEvent<ThinkReply>) => {
      const waiter = this.waiting.get(data.id);
      this.waiting.delete(data.id);
      if ("move" in data) waiter?.resolve(data.move);
      else waiter?.reject(new Error("O adversário não achou um lance."));
    };
    this.worker.onerror = () => this.dispose();
  }

  /** O lance do adversário, ou uma dica quando `sight` é null. */
  think({ elements, scene, seed, moves }: ElementGame, sight: Sight | null): Promise<ElementMove> {
    const id = ++this.last;
    const plain = moves.map(({ from, to, promotion, cast }) => ({ from, to, promotion, cast }));
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => settle(() => reject(new Error("O adversário demorou demais."))), TIMEOUT_MS);
      const settle = (act: () => void) => {
        clearTimeout(timer);
        this.waiting.delete(id);
        act();
      };
      this.waiting.set(id, {
        resolve: (move) => settle(() => resolve(move)),
        reject: (error) => settle(() => reject(error)),
      });
      this.worker.postMessage({ id, elements, scene, seed, moves: plain, sight } satisfies ThinkRequest);
    });
  }

  dispose() {
    this.worker.terminate();
    for (const { reject } of this.waiting.values()) reject(new Error("O adversário parou."));
  }
}
