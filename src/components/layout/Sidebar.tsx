import Link from "next/link";
import { AccountButton } from "@/components/account/AccountButton";
import { siteConfig } from "@/config/site";
import { NavLinks } from "./NavLinks";

export function Sidebar() {
  return (
    <>
      <header className="border-b-4 border-ink bg-paper px-4 lg:hidden">
        <div className="flex min-h-14 items-center justify-between gap-3">
          <Link href="/" className="font-display text-xl">
            {siteConfig.name}
          </Link>
          <AccountButton />
        </div>
      </header>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 border-t-4 border-ink bg-paper lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:border-r-4 lg:border-t-0 lg:p-4"
      >
        <Link
          href="/"
          className="mb-6 hidden min-h-14 items-center px-1 font-display text-2xl lg:flex"
        >
          {siteConfig.name}
        </Link>
        <NavLinks />
        <div className="mt-auto hidden border-t-2 border-ink/20 pt-4 lg:block">
          <AccountButton />
        </div>
      </nav>
    </>
  );
}
