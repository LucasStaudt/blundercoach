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
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 bg-harbor text-stone-100 shadow-lg lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-56 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:p-3"
      >
        <Link
          href="/"
          className="mb-4 hidden min-h-14 items-center gap-2 px-2 font-display text-lg lg:flex"
        >
          <KnightMark />{siteConfig.name}
        </Link>
        <NavLinks />
        <div className="mt-auto hidden border-t border-white/10 pt-4 lg:block">
          <AccountButton />
        </div>
      </nav>
    </>
  );
}
