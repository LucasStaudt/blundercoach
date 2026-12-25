"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PieceIcon, type PieceCode } from "@/components/board/PieceIcon";
import { MODES } from "@/config/navigation";

const ICONS: Record<string, PieceCode> = {
  "/": "k",
  "/play": "p",
  "/coach": "b",
  "/road-to-gm": "n",
};

const LINKS = [{ href: "/" as const, name: "Home" }, ...MODES];

/** Os mesmos links viram coluna no computador e barra inferior no celular. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="grid grid-cols-4 lg:flex lg:flex-col lg:gap-2">
      {LINKS.map(({ href, name }) => {
        const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-16 flex-col items-center justify-center border-ink px-1 text-center text-sm font-bold leading-tight sm:text-base lg:min-h-14 lg:flex-row lg:justify-start lg:gap-3 lg:border-4 lg:px-3 lg:text-lg ${
                active ? "bg-gold" : "hover:bg-board-light lg:border-transparent"
              }`}
            >
              <PieceIcon piece={ICONS[href]} className="size-7 shrink-0 lg:size-9" />
              {name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
