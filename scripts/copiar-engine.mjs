// Copia para public/engine só a versão leve do Stockfish (cerca de 1,9 MB) e a licença.
// Roda sozinho antes de "npm run dev" e "npm run build".
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "stockfish");
const target = join(root, "public", "engine");

mkdirSync(target, { recursive: true });
for (const [from, to] of [
  ["bin/stockfish-19-lite-single.js", "stockfish-19-lite-single.js"],
  ["bin/stockfish-19-lite-single.wasm", "stockfish-19-lite-single.wasm"],
  ["Copying.txt", "licenca-gpl.txt"],
]) {
  copyFileSync(join(source, from), join(target, to));
}
