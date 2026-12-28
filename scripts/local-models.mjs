// Load Three.js assets from disk for offline checks and Blender exports.
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
registerHooks({
  resolve(id, ctx, next) {
    if (id.startsWith("@/")) id = new URL("../src/" + id.slice(2), import.meta.url).href;
    if ((id.startsWith(".") || id.startsWith("file:")) && ctx.parentURL?.endsWith(".ts") && !id.endsWith(".js") && !id.endsWith(".ts")) id += ".ts";
    return next(id,ctx);
  },
});
globalThis.fetch = async url => new Response(readFileSync("public" + url));
