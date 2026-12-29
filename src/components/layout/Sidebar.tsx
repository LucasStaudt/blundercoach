import { KnightMark } from "@/components/ui/TrailIcon";
import Link from "next/link";
import { AccountButton } from "@/components/account/AccountButton";
import { siteConfig } from "@/config/site";
import { NavLinks } from "./NavLinks";

export function Sidebar() {
  return (
    <>
      <header className="bg-harbor text-stone-100 px-4 lg:hidden">
        <div className="flex min-h-14 items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 font-display text-lg">
            <KnightMark />{siteConfig.name}
          </Link>
          <AccountButton />
        </div>
      </header>
      <nav
        data-sidebar=""
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 bg-harbor text-stone-100 shadow-lg lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-56 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:p-3"
      >
        <Link
          href="/"
          className="mb-4 hidden min-h-14 items-center gap-2 px-2 font-display text-lg lg:flex"
        >
          <KnightMark /><span>{siteConfig.name}</span>
        </Link>
        <NavLinks />
        <Link href="/profile#chess-dna" className="mt-5 hidden items-center gap-3 rounded-xl border border-white/10 px-3 py-3 font-semibold text-mint hover:bg-white/10 lg:flex">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" stroke="currentColor" fill="none" strokeWidth="1.5"><path d="M12 2 21 7v10l-9 5-9-5V7Z"/><path fill="#9887ff" fillOpacity=".52" d="m12 6 7 2-3 7-4 4-6-4 3-6Z"/></svg>
          <span>Chess DNA</span>
        </Link>
        <div className="mt-auto hidden border-t border-white/10 pt-4 lg:block">
          <AccountButton />
        </div>
      </nav>
    </>
  );
}
