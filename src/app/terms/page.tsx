import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { siteConfig } from "@/config/site";
import { MINIMUM_AGE } from "@/core/account/age";

export const metadata: Metadata = {
  title: "Terms",
  alternates: { languages: { "pt-BR": "/termos" } },
};

// Rascunho em linguagem simples. Um advogado precisa ler antes de o site abrir ao público.
// Mudou aqui? Mude também em /termos.
const SECTIONS: LegalSection[] = [
  {
    title: "What this is",
    text: `${siteConfig.name} is a free chess site. You can play, train and follow the Road To GM story without an account. When you create one, you accept these terms.`,
  },
  {
    title: "Accounts",
    text: `You need to be ${MINIMUM_AGE} or older to create an account. Signing in with Google lets you find your progress on any device. Keep your Google account safe, because whoever opens it can see your progress. You can delete your account whenever you want, on your profile.`,
  },
  {
    title: "Younger players",
    text: "If you are under 18, read this page with a parent or guardian.",
  },
  {
    title: "Ratings and advice",
    text: "The ratings here are our estimates. They are not official, they don't count for any federation, and they can differ from your rating on other sites. The computer's advice can be wrong, too.",
  },
  {
    title: "Games you bring",
    text: "Bring only games you may share, such as your own. The coach reads them in your browser, and we don't receive them. With an account, we save your coach's notes about them.",
  },
  {
    title: "Playing fair with the site",
    text: "Don't attack the site, overload it, or try to reach other people's data. We can close accounts that do. If we close yours, we'll email you why, and you can answer us.",
  },
  {
    title: "The story",
    text: "Road To GM is fiction. Philidor, Anderssen and Morphy were real players of the 18th and 19th centuries, and their lines were written by us. Everyone else is made up. The Grandmaster title you win there is part of the story, not a FIDE title.",
  },
  {
    title: "What belongs to whom",
    text: "The story, characters and art of Road To GM are ours. Stockfish and other parts of the site have their own licenses, listed on the About page.",
  },
  {
    title: "No guarantees",
    text: "We take care of the site, but it can go offline, change or have mistakes, and we offer it as it is. Nothing here takes away rights the law of your country gives you.",
  },
  {
    title: "Changes",
    text: "The date at the top shows when this page last changed. If a change is important, we'll say what it is here before it starts to count.",
  },
  {
    title: "Your data",
    text: "The Privacy page, linked at the bottom of the site, explains how we treat it.",
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      updated={`Last updated: ${siteConfig.termsUpdated.en}`}
      sections={SECTIONS}
      other={{ href: "/termos", lang: "pt-BR", name: "Leia em português" }}
    />
  );
}
