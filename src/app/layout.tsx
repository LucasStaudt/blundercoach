import { RivalSync } from "@/components/road/RivalSync";
import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Sidebar } from "@/components/layout/Sidebar";
import { Notices } from "@/components/layout/Notices";
import { NewSet } from "@/components/skins/NewSet";
import { siteConfig } from "@/config/site";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preload" href="/fonts/zilla-slab-500-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/zilla-slab-700-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/alfa-slab-one-400-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full font-sans lg:flex text-lg font-medium">
        <RivalSync />
        <Notices />
        <NewSet />
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 sm:px-8 md:py-8">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
