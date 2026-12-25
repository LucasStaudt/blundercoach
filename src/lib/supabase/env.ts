const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Endereço e chave pública do Supabase, ou null enquanto o login não foi configurado. */
export const supabaseEnv = url && key ? { url, key } : null;
