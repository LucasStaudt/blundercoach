import type { Metadata } from "next";
import { Alfa_Slab_One, Zilla_Slab } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Sidebar } from "@/components/layout/Sidebar";
import { LevelUp } from "@/components/progress/LevelUp";
import { siteConfig } from "@/config/site";
import "./globals.css";

const zilla = Zilla_Slab({
  variable: "--font-zilla",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const alfa = Alfa_Slab_One({
  variable: "--font-alfa",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${zilla.variable} ${alfa.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans lg:flex text-lg font-medium">
        <LevelUp />
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 sm:px-8 md:py-8">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
