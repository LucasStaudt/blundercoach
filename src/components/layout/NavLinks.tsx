"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PieceIcon } from "@/components/board/PieceIcon";
import { MODES } from "@/config/navigation";

const LINKS = [{ href: "/" as const, name: "Home", piece: "k" as const }, ...MODES];

/** Os mesmos links viram coluna no computador e barra inferior no celular. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="grid grid-cols-5 sm:grid-cols-6 lg:flex lg:flex-col lg:gap-2">
      {LINKS.map(({ href, name, piece }) => {
        const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
        return (
          // No celular só cabem cinco. O nome do site, no topo, já leva ao início.
          <li key={href} className={href === "/" ? "max-sm:hidden" : ""}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-16 flex-col items-center justify-center border-ink text-center text-[13px] font-bold leading-tight whitespace-nowrap sm:px-1 sm:text-base lg:min-h-14 lg:flex-row lg:justify-start lg:gap-3 lg:border-4 lg:px-3 lg:text-lg ${
                active ? "bg-gold" : "hover:bg-board-light lg:border-transparent"
              }`}
            >
              <PieceIcon piece={piece} className="size-7 shrink-0 lg:size-9" />
              {name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
