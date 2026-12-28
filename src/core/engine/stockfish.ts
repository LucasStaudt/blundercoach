import { readCandidates, type Candidate } from "./sight";

/** O pedaço de Worker que usamos. Permite testar sem navegador. */
export interface EngineTransport {
  postMessage(command: string): void;
  terminate(): void;
  onmessage: ((event: { data: unknown }) => void) | null;
  onerror: ((event: unknown) => void) | null;
}

const ENGINE_URL = "/engine/stockfish-19-lite-single.js";
/** O arquivo grande, que o Worker acima busca ao abrir. */
export const ENGINE_BINARY_URL = "/engine/stockfish-19-lite-single.wasm";
const TIMEOUT_MS = 20_000;
/** Abrir inclui baixar quase 2 MB, o que leva tempo em uma conexão ruim. */
const OPENING_TIMEOUT_MS = 90_000;
/** Nenhuma posição de xadrez tem mais lances do que isso. */
const MAX_MOVES = 218;

interface Waiter {
  prefix: string;
  resolve: (line: string) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

/** Conversa com o Stockfish pelo protocolo UCI, um pedido por vez. */
export class Stockfish {
  private waiters: Waiter[] = [];
  private queue: Promise<unknown>;
  private closed = false;
  private info: string[] = [];

  constructor(private readonly transport: EngineTransport) {
    transport.onmessage = ({ data }) => this.receive(String(data));
    transport.onerror = () => this.fail(new Error("O Stockfish não abriu."));
    this.queue = this.ask("uci", "uciok", OPENING_TIMEOUT_MS);
    this.queue.catch(() => {});
  }

  static start() {
    return new Stockfish(new Worker(ENGINE_URL) as unknown as EngineTransport);
  }

  newGame() {
    return this.enqueue(async () => {
      this.transport.postMessage("ucinewgame");
      await this.ask("isready", "readyok");
    });
  }

  /** Todos os lances da posição, com a nota de cada um em cada profundidade. */
  candidates(fen: string, depth: number, limit = MAX_MOVES): Promise<Candidate[]> {
    return this.enqueue(async () => {
      this.transport.postMessage(`setoption name MultiPV value ${limit}`);
      this.transport.postMessage(`position fen ${fen}`);
      this.info = [];
      await this.ask(`go depth ${depth}`, "bestmove");
      return readCandidates(this.info);
    });
  }

  /** O melhor lance, com a nota e a continuação. */
  async best(fen: string, depth: number): Promise<Candidate> {
    const lines = await this.candidates(fen, depth, 1);
    // Com um lance só por profundidade, vale o que foi mais longe.
    const [deepest] = lines.sort((a, b) => b.scores.length - a.scores.length);
    if (!deepest) throw new Error("O Stockfish não achou lance.");
    return deepest;
  }

  dispose() {
    this.fail(new Error("O Stockfish foi fechado."));
    this.transport.terminate();
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const result = this.queue.then(task);
    this.queue = result;
    result.catch(() => {});
    return result;
  }

  private ask(command: string, prefix: string, limit = TIMEOUT_MS) {
    return new Promise<string>((resolve, reject) => {
      if (this.closed) return reject(new Error("O Stockfish está fechado."));
      const timer = setTimeout(
        () => this.fail(new Error("O Stockfish demorou demais.")),
        limit,
      );
      this.waiters.push({ prefix, resolve, reject, timer });
      this.transport.postMessage(command);
    });
  }

  private receive(line: string) {
    if (line.startsWith("info depth")) this.info.push(line);
    const index = this.waiters.findIndex(({ prefix }) => line.startsWith(prefix));
    if (index < 0) return;
    const [waiter] = this.waiters.splice(index, 1);
    clearTimeout(waiter.timer);
    waiter.resolve(line);
  }

  private fail(error: Error) {
    this.closed = true;
    for (const { reject, timer } of this.waiters.splice(0)) {
      clearTimeout(timer);
      reject(error);
    }
  }
}
