import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { securityHeaders } from "./security-headers.mjs";

// Keep local development credentials and online features out of the solo export.
execFileSync(process.execPath, [process.env.npm_execpath, "run", "build"], {
  stdio: "inherit",
  env: {
    ...process.env,
    BLUNDERCOACH_STATIC: "1",
    NEXT_PUBLIC_SUPABASE_URL: "",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
    NEXT_PUBLIC_ACCOUNTS_ENABLED: "false",
    NEXT_PUBLIC_ADSENSE_ENABLED: "false",
    NEXT_PUBLIC_CHESSCOM_IMPORT: "false",
  },
});

for (const file of ["index.html", "404.html", "play.html", "play/online.html", "profile.html", "road-to-gm/town.html",
  "road-to-gm/duel/kid.html", "engine/stockfish-19-lite-single.wasm"]) {
  if (!existsSync("out/" + file)) throw new Error("Missing export: " + file);
}
if (existsSync("out/api") || existsSync("out/auth")) throw new Error("Unexpected server routes");
const policy = readFileSync("out/privacidade.html", "utf8");
if (!policy.includes("Partidas casuais online")) throw new Error("Online privacy notice missing");

const headers = securityHeaders().map(({ key, value }) => "  " + key + ": " + value);
writeFileSync("out/_headers", [
  "/*", ...headers,
  "/engine/stockfish-*", "  Cache-Control: public, max-age=31536000, immutable",
  "/_next/static/*", "  Cache-Control: public, max-age=31536000, immutable", "",
].join("\n"));
