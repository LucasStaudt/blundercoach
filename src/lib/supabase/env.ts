import { siteConfig } from "@/config/site";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** A lei pede um contato para falar de dados pessoais. Sem ele, o login só aparece em "npm run dev". */
const mayOpen = process.env.NODE_ENV !== "production" || siteConfig.privacyContact !== null;

/** Endereço e chave pública do Supabase, ou null enquanto o login não foi configurado. */
export const supabaseEnv = url && key && mayOpen ? { url, key } : null;

/** No site publicado, os cookies do login só viajam por HTTPS. */
export const cookieOptions = { secure: process.env.NODE_ENV === "production" };
