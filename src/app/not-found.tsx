import type { Metadata } from "next";
import Link from "next/link";
import { Panel } from "@/components/ui/Panel";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Panel className="mx-auto max-w-xl p-5 sm:p-8">
      <h1 className="font-display text-3xl">That was a blunder.</h1>
      <p className="mt-3">This page doesn&apos;t exist. Luckily, you can take this one back.</p>
      <Link
        href="/"
        className="mt-5 inline-flex min-h-14 items-center border-4 border-ink bg-sun px-6 font-display text-xl hover:bg-gold"
      >
        Go home
      </Link>
    </Panel>
  );
}
