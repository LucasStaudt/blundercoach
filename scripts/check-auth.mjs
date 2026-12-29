// Offline route checks. Never contact a real Supabase project or use credentials.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import ts from "typescript";

let exchanges = 0;
globalThis.testClient = {auth:{
  async exchangeCodeForSession(code) {
    exchanges++;
    if (code === "offline") throw new Error("offline");
    return {data:{session:code === "ok" ? {} : null},error:code === "expired" ? {} : null};
  }
}};
registerHooks({
  resolve(id,ctx,next) {
    if (id==="next/server") return next("next/server.js",ctx);
    if (id.startsWith("@/")) id=new URL("../src/"+id.slice(2)+".ts",import.meta.url).href;
    if (ctx.parentURL?.endsWith(".ts") && id.startsWith(".") && !id.endsWith(".ts")) id+=".ts";
    return next(id,ctx);
  },
  load(url,ctx,next) {
    if (!url.endsWith(".ts")) return next(url,ctx);
    const code=url.endsWith("/lib/supabase/server.ts") ? "export const serverSupabase=async()=>globalThis.testClient" :
      url.endsWith("/lib/supabase/env.ts") ? "export const supabaseEnv=null" :
      readFileSync(new URL(url),"utf8");
    const source=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
    return {source,format:"module",shortCircuit:true};
  },
});
const {GET}=await import("../src/app/auth/callback/route.ts");
for (const query of ["","error=access_denied","code=ok&error=cancel","code=a&code=b","code=expired","code=offline","code=ok"]) {
  const result=await GET({nextUrl:new URL("https://example.test/auth/callback?"+query)});
  assert.equal(result.status,303);
  assert.equal(result.headers.get("location"),query==="code=ok"?"/profile#account":"/profile?signin=failed#account");
  assert.match(result.headers.get("cache-control"),/no-store/);
  assert.equal(result.headers.get("referrer-policy"),"no-referrer");
}
assert.equal(exchanges,3);
const {POST}=await import("../src/app/api/players/route.ts");
const origin="https://example.test";
async function check(body,status,from=origin) {
  const response=await POST(new Request(origin+"/api/players",{method:"POST",body,
    headers:{"Content-Type":"application/json",origin:from}}));
  assert.equal(response.status,status);
  assert.match(response.headers.get("cache-control"),/no-store/);
}
await check("{}",403,"https://other.test");
await check("{}",400);
await check(" ".repeat(4097),413);
await check(JSON.stringify({action:"poll"}),503);
console.log("Offline checks passed: session exchange, cancellation, redirect, privacy headers and club request handling.");
