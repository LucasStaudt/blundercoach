import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { siteConfig, soloOnly } from "@/config/site";
import { MINIMUM_AGE } from "@/core/account/age";

export const metadata: Metadata = {
  title: "Privacy",
  alternates: { languages: { "pt-BR": "/privacidade" } },
};

// Mudou aqui? Mude também em /privacidade e em docs/dados-pessoais.md.
const ONLINE = {
  title: "Casual online games",
  text: "Opening Play online connects to Cloudflare with a random session key kept in this tab. To pair players and reconnect games, the server processes queue and invitation data, session keys, moves, clocks and results. Your opponent sees the moves, colors, clocks, connection status and result. No account or chat is used. Games are scheduled for deletion five minutes after the result or timeout, or sooner when leaving the finished table. Only share the invitation link with your intended opponent.",
};
const SECTIONS: LegalSection[] = soloOnly ? [
  {
    title: "Guest beta",
    text: "You play without an account. The game does not send progress to a server, load ads or use advertising cookies. We do not sell data. External links lead to sites with their own privacy policies.",
  },
  ONLINE,
  {
    title: "Data controller and privacy contact",
    text: siteConfig.privacyContact ?? "Internal preview. Privacy contact pending.",
  },
  {
    title: "In your browser",
    text: "To resume games, train and suggest exercises, we use local storage for games and positions, results, dates, rating and style estimates, coach notes, achievements, character, country, in-game location and preferences. Imported games are analyzed on this device. Use a nickname and avoid personal details, especially on shared devices.",
    after: "Data stays here until you or your browser remove it. In Profile, choose Download my data for a copy or Erase progress to remove local data. Delete downloaded files separately.",
  },
  {
    title: "Access and security",
    text: "To deliver pages and prevent abuse, our hosting provider receives your IP address, browser details, time and requested URL. We have a legitimate interest in keeping the service available and secure. The provider may process technical logs outside Brazil. Erasing progress does not remove those logs.",
  },
  {
    title: "Chess players and rankings",
    text: "We use public chess lists including names, federations, titles, identifiers and ratings to give the game context. Lists show their source and edition. Simulated games do not imply participation or endorsement by real players.",
  },
  {
    title: "Your rights",
    text: "You or your guardian can contact us above to request confirmation, access, correction, information about sharing, objection or deletion where applicable, including for rankings. You may also contact Brazil’s data protection authority (ANPD). Please do not send passwords or game files to start a request.",
  },
] : [
  ONLINE,
  {
    title:"Optional players’ club",
    text:"Joining shares your chosen nickname, avatar, Play rating, duel rating, games count, rank and online status with signed-in players. Avatars can appear while offline. We store invitations, game moves and results on the server for live play. Expired matches are cleaned up when another invitation is sent. Leaving the club deletes your entry and associated matches. Your account and solo progress remain.",
  },
  {
    title: "The short version",
    text: "You can play solo without an account, and then your progress never leaves this browser. With an account, we store your name, email, picture and progress, so you find them on any device. We don't sell your data. Ads are optional and off by default.",
  },
  {
    title: "Who is responsible for your data",
    text: siteConfig.privacyContact ?? "We will add who runs this site and how to reach us before sign-in opens.",
  },
  {
    title: "Playing without an account",
    text: "Your progress stays in this browser, and we don't receive it. It holds your level, ratings, results with dates, pawns, tactics and opening answers, coach notes, piece sets, Powers elements, badges with the date you won them, the days you played, Daily Five scores and Road To GM hero (name, look and country). The browser also keeps your last 10 finished games, your coach's notebook (described below), any game, lesson or tactics position you left halfway, the coach you chose and where you are in the town. Rival results, links to mistakes in your notebook, whether you solved them, quest badges and answers to the latest Daily Five stay in this browser too.",
  },
  {
    title: "What we store when you have an account",
    items: [
      {
        name: "Your name, email, picture and Google account ID",
        text: "Google gives us these when you sign in. We use them to recognize your account and to write to you about it.",
      },
      {
        name: "Your progress",
        text: "Your level, ratings, results with dates, pawns, tactics and opening answers, coach notes, piece sets, Powers elements, badges with the date you won them, the days you played, Daily Five scores and Road To GM hero. Your account also stores campaign difficulties and wins, medals and the last 100 rival results with ratings, training topics and correction status. Replay positions stay on the device where you played.",
      },
      {
        name: "Sign-in records",
        text: "When you signed in, your IP address and your browser type. They help keep accounts safe.",
      },
    ],
    after: "We keep all this until you delete your account. Moves from solo games and imports stay in your browser.",
  },
  {
    title: "Why the law lets us use it",
    text: "We use your account and progress to give you the service you asked for (a contract, in the words of the law). We use sign-in and visit records because we have a legitimate interest in keeping the site safe. We don't use your data for anything else.",
  },
  {
    title: "Your age",
    text: `You need to be ${MINIMUM_AGE} or older to create an account. We ask for your birth month and year before you sign in and check them in your browser. We don't save the date. Younger players can play solo without an account.`,
  },
  {
    title: "Games your coach reads",
    text: "Your coach reads the games you play here without help, your lessons and the games you bring. All of it happens in your browser. Coach analysis stays on this device.",
    items: [
      {
        name: "Goes with your progress, and to your account if you have one",
        text: "For each game, a short code made from the moves (so it isn't counted twice), when it was read, how many moves you made, how well you played, and up to three mistakes: the kind, the move number and whether you fixed it. We use this to estimate your rating and show what you repeat.",
      },
      {
        name: "Stays in this browser: your coach's notebook",
        text: "Up to 60 positions where you went wrong, for the daily challenge. The first 16 moves, the date and the result of up to 300 games, to show how your openings go. How you did when your coach tested you, and what you said you were thinking. It never goes to your account, and it's erased when you erase your progress.",
      },
    ],
  },
  {
    title: "Who else handles your data",
    items: [
      { name: "Supabase", text: "Runs our database and accounts. Your account is stored in the United States." },
      { name: "Google", text: "Handles the sign-in, and knows that you signed in here." },
      {
        name: "Chess.com",
        text: "Where enabled, only if you submit a Chess.com username. Your browser asks Chess.com for that player's public games, so Chess.com sees the username and your IP address.",
      },
      {
        name: "The company that hosts our pages",
        text: "Like on any site, it receives your IP address and browser type, to deliver the pages and keep the site safe.",
      },
    ],
    after: "These companies can work in the United States and other countries, so your data can leave the country where you live.",
  },
  {
    title: "Cookies and browser storage",
    items: [
      {
        name: "Progress and choices, in browser storage",
        text: "They stay until you erase them on your profile or clear your browser's data.",
      },
      {
        name: "Sign-in cookies, starting with “sb-”",
        text: "Only if you sign in. They keep you signed in, last up to 400 days and go away when you sign out.",
      },
      {
        name: "The age answer",
        text: "If you can't create an account, this tab remembers only that until you close it.",
      },
    ],
    after: "Where available, optional Google AdSense ads are only for adults who opt in. Google may receive your IP and browser details and use cookies to serve and measure ads. Change this tab’s choice in the footer. Turning ads off reloads the site and stops new ad requests. It does not erase existing Google cookies.",
  },
  {
    title: "Your rights",
    text: "You can see, download, correct and delete your data, ask who we shared it with, and object to how we use it. Downloading and deleting are on the Your profile page. Your name and picture come from Google, so change them there and sign in again. For anything else, write to us, and we'll answer within 15 days. You can also complain to the data protection authority where you live, such as the ANPD in Brazil or the ICO in the United Kingdom.",
  },
  {
    title: "Deleting your account",
    text: "Deleting removes your account and progress from our database right away, and it can't be undone. Security logs and backups kept by the companies above can last a little longer. You can also remove BlunderCoach from your Google account's connections.",
  },
  {
    title: "Keeping it safe",
    text: "Private progress is restricted to its owner, and the site doesn't handle passwords. No site can promise that nothing will ever go wrong. If a leak could harm you, we'll tell you and the authority.",
  },
  {
    title: "Changes",
    text: "The date at the top shows when this page last changed. If a change is important, we'll say what it is here before it starts to count.",
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      updated={`Last updated: ${siteConfig.termsUpdated.en}`}
      sections={SECTIONS}
      other={{ href: "/privacidade", lang: "pt-BR", name: "Leia em português" }}
    />
  );
}
