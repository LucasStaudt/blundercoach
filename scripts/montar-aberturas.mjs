// Monta public/openings.json com duas bases livres (CC0):
// - os nomes das aberturas, do projeto lichess-org/chess-openings;
// - 20 mil partidas de gente no Lichess (Kaggle, datasnaek/chess), para saber o que se joga e quanto vence.
// Só é preciso rodar de novo para atualizar a base:
//   baixe a.tsv, b.tsv, c.tsv, d.tsv, e.tsv e o chess.csv para uma pasta e rode
//   node scripts/montar-aberturas.mjs <pasta>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Chess } from "chess.js";

const MAX_PLIES = 14;
/** Um lance sem nome entra na árvore quando apareceu em pelo menos tantas partidas. */
const COMMON = 15;
/** Com jogadores de força muito diferente, o resultado diz pouco sobre o lance. */
const MAX_RATING_GAP = 200;
const folder = process.argv[2];
if (!folder) throw new Error("Diga em que pasta estão os arquivos .tsv.");

const lines = ["a", "b", "c", "d", "e"].flatMap((volume) =>
  readFileSync(join(folder, `${volume}.tsv`), "utf8")
    .trim()
    .split("\n")
    .slice(1)
    .map((line) => line.split("\t")),
);

// Duas ordens de lances que chegam à mesma posição dividem o mesmo ponto da árvore.
const positionOf = (fen) => fen.split(" ").slice(0, 4).join(" ");
const nodes = new Map();
function nodeAt(fen) {
  const key = positionOf(fen);
  if (!nodes.has(key)) nodes.set(key, { fen, name: null, lines: 0, moves: new Map() });
  return nodes.get(key);
}

nodeAt(new Chess().fen());
for (const [, name, pgn] of lines) {
  const chess = new Chess();
  let node = nodeAt(chess.fen());
  node.lines++;
  const moves = pgn.replace(/\d+\.+/g, " ").trim().split(/\s+/);
  for (const [index, move] of moves.entries()) {
    if (index === MAX_PLIES) break;
    const { san, after } = chess.move(move);
    const next = nodeAt(after);
    node.moves.set(san, next);
    node = next;
    node.lines++;
    if (index === moves.length - 1) node.name = name;
  }
}

const [header, ...rows] = readFileSync(join(folder, "chess.csv"), "utf8")
  .trim()
  .split("\n")
  .map((line) => line.split(","));
const at = (row, column) => row[header.indexOf(column)];
/** Para cada posição, quantas partidas tiveram cada lance e quem venceu. */
const played = new Map();
const seen = new Set();
for (const row of rows) {
  const moves = at(row, "moves");
  // A base traz partidas repetidas.
  const id = [at(row, "white_id"), at(row, "black_id"), moves].join();
  const gap = Math.abs(at(row, "white_rating") - at(row, "black_rating"));
  if (seen.has(id) || gap > MAX_RATING_GAP) continue;
  seen.add(id);
  const chess = new Chess();
  for (const move of moves.split(" ").slice(0, MAX_PLIES)) {
    const { san, before, after } = chess.move(move);
    const here = positionOf(before);
    if (!played.has(here)) played.set(here, new Map());
    const count = played.get(here).get(san) ?? { fen: after, games: 0, white: 0, black: 0 };
    count.games++;
    if (at(row, "winner") !== "draw") count[at(row, "winner")]++;
    played.get(here).set(san, count);
  }
}
// O mapa cresce durante a volta, então os lances comuns depois de um lance comum também entram.
for (const [key, node] of nodes) {
  for (const [san, { fen, games }] of played.get(key) ?? []) {
    if (games >= COMMON) node.moves.set(san, nodeAt(fen));
  }
}
// Lances que caem em uma posição conhecida por outro caminho também valem.
for (const node of nodes.values()) {
  for (const { san, after } of new Chess(node.fen).moves({ verbose: true })) {
    const known = nodes.get(positionOf(after));
    if (known) node.moves.set(san, known);
  }
}

const list = [...nodes.values()];
const places = new Map(list.map((node, index) => [node, index]));
const names = [...new Set(list.map(({ name }) => name).filter(Boolean))];
const packed = list.map(({ fen, name, lines: count, moves }) => {
  const counts = played.get(positionOf(fen));
  const entries = [...moves].map(([san, next]) => {
    const { games, white, black } = counts?.get(san) ?? {};
    return [san, places.get(next), ...(games ? [games, white, black] : [])].join(" ");
  });
  const games = [...(counts?.values() ?? [])].reduce((sum, count) => sum + count.games, 0);
  return [name ? names.indexOf(name) : -1, count, entries.join(","), games];
});
writeFileSync("public/openings.json", JSON.stringify({ games: seen.size, names, nodes: packed }));
console.log(`${lines.length} linhas, ${list.length} posições, ${names.length} nomes, ${seen.size} partidas`);
