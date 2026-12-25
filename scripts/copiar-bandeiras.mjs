// Copia para public/flags as bandeiras do Road To GM (pacote flag-icons, licença MIT).
// Roda sozinho antes de "npm run dev" e "npm run build".
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "flag-icons");
const target = join(root, "public", "flags");
const flags = join(source, "flags", "4x3");

if (!existsSync(source)) {
  console.log("Falta instalar o que o Road To GM usa: rode npm install e comece de novo.");
  process.exit(0);
}
mkdirSync(target, { recursive: true });
// Só os países: o pacote também traz regiões, como "gb-eng".
for (const file of readdirSync(flags).filter((name) => /^[a-z]{2}\.svg$/.test(name))) {
  const drawing = readFileSync(join(flags, file), "utf8");
  // Sem largura e altura, o Firefox não desenha o SVG na bandeira 3D.
  writeFileSync(join(target, file), drawing.replace("<svg ", '<svg width="640" height="480" '));
}
copyFileSync(join(source, "LICENSE"), join(target, "LICENSE.txt"));
