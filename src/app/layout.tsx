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
      <body className="min-h-full font-sans lg:flex text-base font-normal">
        <RivalSync />
        <Notices />
        <NewSet />
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-4 sm:px-6 md:py-6">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
