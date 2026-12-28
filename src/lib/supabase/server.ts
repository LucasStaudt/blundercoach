import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cookieOptions, supabaseEnv } from "./env";

/** Conexão do servidor, usada só na volta do Google para gravar a sessão nos cookies. */
export async function serverSupabase() {
  if (!supabaseEnv) return null;
  const store = await cookies();
  return createServerClient(supabaseEnv.url, supabaseEnv.key, {
    cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        for (const { name, value, options } of list) store.set(name, value, options);
      },
    },
  });
}
