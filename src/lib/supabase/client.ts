import type { SupabaseClient } from "@supabase/supabase-js";
import { cookieOptions, supabaseEnv } from "./env";

let client: Promise<SupabaseClient> | null = null;

/** Conexão do navegador. O pacote só é baixado quando o login está configurado. */
export function browserSupabase(): Promise<SupabaseClient> | null {
  if (!supabaseEnv) return null;
  const { url, key } = supabaseEnv;
  client ??= import("@supabase/ssr").then(({ createBrowserClient }) => createBrowserClient(url, key, { cookieOptions }));
  return client;
}
