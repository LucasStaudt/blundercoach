import Link from "next/link";
import { AdPreferences, AdSlot } from "@/components/ads/AdSlot";
import { siteConfig } from "@/config/site";

const LINKS = [
  { href: "/learn", name: "How to play" },
  { href: "/achievements", name: "Achievements" },
  { href: "/pieces", name: "Piece sets" },
  { href: "/about", name: "About" },
  { href: "/privacy", name: "Privacy" },
  { href: "/terms", name: "Terms" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-harbor text-stone-200 [&_aside]:text-stone-300 pb-20 lg:pb-0">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
        <AdPreferences />
        <AdSlot placement="footer" />
        <div className="flex flex-wrap items-center justify-between gap-x-8 text-sm text-stone-300">
          <p>
            {siteConfig.name}. {siteConfig.tagline}
          </p>
          <nav aria-label="About the site" className="flex flex-wrap gap-x-6">
            {LINKS.map(({ href, name }) => (
              <Link key={href} href={href} className="flex min-h-11 items-center underline">
                {name}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
