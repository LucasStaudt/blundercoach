// Junta em public/licenses.txt as licenças do que o site usa, como elas pedem.
// Roda sozinho antes de "npm run dev" e "npm run build".
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const modules = join(root, "node_modules");
/** O que vai para o navegador junto com o site, além do que está em "dependencies". */
const INSIDE = [
  "scheduler",
  "@dnd-kit/accessibility", "@dnd-kit/core", "@dnd-kit/modifiers", "@dnd-kit/utilities",
  "@supabase/auth-js", "@supabase/functions-js", "@supabase/postgrest-js", "@supabase/realtime-js", "@supabase/storage-js",
  "cookie",
];

const { dependencies } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const parts = [];
for (const name of [...Object.keys(dependencies), ...INSIDE].sort()) {
  const folder = join(modules, name);
  try {
    const { version, license } = JSON.parse(readFileSync(join(folder, "package.json"), "utf8"));
    const file = readdirSync(folder).find((entry) => /^(licen[cs]e|copying)/i.test(entry));
    parts.push({ title: `${name} ${version} (${license})`, text: readFileSync(join(folder, file), "utf8") });
  } catch {
    console.warn(`Licença não encontrada: ${name}`);
  }
}
for (const font of ["alfa-slab-one", "zilla-slab"]) {
  parts.push({ title: `Font: ${font} (OFL-1.1)`, text: readFileSync(join(root, "licenses", `${font}.txt`), "utf8") });
}

const line = "=".repeat(78);
const text = parts.map(({ title, text }) => `${line}\n${title}\n${line}\n\n${text.trim()}\n`).join("\n");
writeFileSync(join(root, "public", "licenses.txt"), `BlunderCoach uses these works. Thank you to their authors.\n\n${text}`);
