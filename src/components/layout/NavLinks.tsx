"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TrailIcon } from "@/components/ui/TrailIcon";
import { MODES } from "@/config/navigation";

const LINKS = [{ href: "/" as const, name: "Home" }, ...MODES];

/** Os mesmos links viram coluna no computador e barra inferior no celular. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="grid grid-cols-5 sm:grid-cols-6 lg:flex lg:flex-col lg:gap-1">
      {LINKS.map(({ href, name }) => {
        const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
        return (
          // No celular só cabem cinco. O nome do site, no topo, já leva ao início.
          <li key={href} className={href === "/" ? "max-sm:hidden" : ""}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-16 flex-col gap-1 items-center justify-center text-center text-xs font-semibold leading-tight sm:px-1 sm:text-sm lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-3 lg:text-base ${
                active ? "bg-[#373052] text-mint" : "text-stone-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <TrailIcon name={href} className="size-6 shrink-0" />
              {active && <span aria-hidden="true" className="absolute top-1 right-2 size-1.5 rotate-45 rounded-[1px] bg-amberlight lg:top-1/2 lg:right-4 lg:-translate-y-1/2" />}
              {name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
