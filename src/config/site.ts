export const siteConfig = {
  // Nome do site por enquanto. "Road To GM" é o nome do modo RPG.
  name: "BlunderCoach",
  tagline: "Free chess for people who want to improve.",
  description:
    "Play the computer, train with a coach that learns how you play, and live a chess RPG.",
  /** Quando o texto dos termos ou da privacidade mudou pela última vez. */
  termsUpdated: { en: "December 29, 2026", pt: "29 de dezembro de 2026" },
  /**
   * Quem responde pelos dados, com nome e e-mail, como "Ana Silva, ana@exemplo.com".
   * Enquanto estiver vazio, o site publicado não mostra o login.
   */
  privacyContact: process.env.NEXT_PUBLIC_PRIVACY_CONTACT?.trim() || null,
} as const;

export const accountsEnabled = process.env.NODE_ENV !== "production" ||
  (process.env.NEXT_PUBLIC_ACCOUNTS_ENABLED === "true" && !!siteConfig.privacyContact);

export const soloOnly = !(accountsEnabled && process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) &&
  process.env.NEXT_PUBLIC_ADSENSE_ENABLED !== "true" &&
  process.env.NEXT_PUBLIC_CHESSCOM_IMPORT !== "true";
