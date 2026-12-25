import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Header() {
  return (
    <header className="border-b-4 border-ink bg-paper">
      <div className="mx-auto flex w-full max-w-6xl items-center px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex min-h-11 items-center font-display text-xl"
        >
          {siteConfig.name}
        </Link>
      </div>
    </header>
  );
}
