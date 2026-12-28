export const siteConfig = {
  // Nome do site por enquanto. "Road To GM" é o nome do modo RPG.
  name: "BlunderCoach",
  tagline: "Free chess for people who want to improve.",
  description:
    "Play the computer, train with a coach that learns how you play, and live a chess RPG.",
  /** Quando o texto dos termos ou da privacidade mudou pela última vez. */
  termsUpdated: { en: "December 26, 2026", pt: "26 de dezembro de 2026" },
  /**
   * Quem responde pelos dados, com nome e e-mail, como "Ana Silva, ana@exemplo.com".
   * Enquanto estiver vazio, o site publicado não mostra o login.
   */
  privacyContact: null as string | null,
} as const;
