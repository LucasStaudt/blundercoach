import type { Metadata } from "next";
import { Panel } from "@/components/ui/Panel";
import { siteConfig } from "@/config/site";
import { MINIMUM_AGE } from "@/core/account/age";

export const metadata: Metadata = { title: "Privacy" };

const SECTIONS = [
  {
    title: "Playing without an account",
    text: "Your level, ratings, games, pawns, opening answers, coach notes and Road To GM hero (name, look and country) stay in your browser. We don't receive them. Clearing your browser data erases them.",
  },
  {
    title: "Games you bring to your coach",
    text: "Your coach looks at them in your browser, and we don't receive them. If you type a Chess.com username, your browser asks Chess.com for that player's public games. In your progress, we keep only the kind of mistake, the move number and whether you got it right.",
  },
  {
    title: "Signing in with Google",
    text: "We ask Google for your name, email address and picture, and nothing else. We use them to recognize your account. We store them together with your level, ratings, games, pawns, opening answers, coach notes and Road To GM hero, so you find them on any device.",
  },
  {
    title: "Your age",
    text: `You need to be ${MINIMUM_AGE} or older to create an account. We ask when you were born before you sign in, check it in your browser, and don't save it. Younger players can play without an account.`,
  },
  {
    title: "Where your data is",
    text: "Accounts and progress are stored by Supabase, the service that runs our database. Google handles the sign-in. We don't sell your data.",
  },
  {
    title: "Cookies",
    text: "If you sign in, we use cookies only to keep you signed in. There are no ads or tracking on the site today.",
  },
  {
    title: "Your data is yours",
    text: "On the Your progress page you can download everything we have about you, or delete your account. Deleting it erases your data from our database right away. Backups, when they exist, expire after that.",
  },
];

export default function PrivacyPage() {
  return (
    <Panel className="mx-auto max-w-3xl p-5 sm:p-8">
      <h1 className="font-display text-3xl">Privacy</h1>
      {SECTIONS.map(({ title, text }) => (
        <section key={title} className="mt-6">
          <h2 className="font-display text-xl">{title}</h2>
          <p className="mt-1">{text}</p>
        </section>
      ))}
      <section className="mt-6">
        <h2 className="font-display text-xl">Contact</h2>
        <p className="mt-1">
          {siteConfig.privacyContact ?? "We will add who runs this site and how to reach us before sign-in opens."}
        </p>
      </section>
    </Panel>
  );
}
