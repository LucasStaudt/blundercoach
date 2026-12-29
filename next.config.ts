import { securityHeaders } from "./scripts/security-headers.mjs";
import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";
import { accountsEnabled, siteConfig } from "./src/config/site";

const development = process.env.NODE_ENV === "development";
const staticBeta = process.env.BLUNDERCOACH_STATIC === "1";
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const endpoint = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (publicKey && !/^sb_publishable_[A-Za-z0-9_-]+$/.test(publicKey)) {
  throw new Error("Use only the Supabase publishable key (sb_publishable_…) in NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
}
if (endpoint) {
  const url = new URL(endpoint);
  const loopback = development && ["localhost","127.0.0.1","[::1]"].includes(url.hostname);
  if (url.origin !== endpoint.replace(/\/$/, "") ||
      (url.protocol !== "https:" && !(loopback && url.protocol === "http:"))) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL must be a Supabase HTTPS origin.");
  }
}

if (!development && !siteConfig.privacyContact) {
  console.warn("Antes de publicar, configure NEXT_PUBLIC_PRIVACY_CONTACT com o nome e o e-mail do responsável.");
}

/**
 * De onde a página pode carregar cada coisa. Um script que alguém conseguisse enfiar no site não teria
 * para onde mandar os dados. O Stockfish e os modelos 3D precisam de WebAssembly, e o Next põe
 * scripts dentro da página.
 */
const ads = !development && process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true";
/** Os endereços deste computador na rede da casa, para abrir o `npm run dev` no celular. */
const homeAddresses = () =>
  Object.values(networkInterfaces()).flatMap((found = []) =>
    found.filter(({ family, internal }) => family === "IPv4" && !internal).map(({ address }) => address),
  );

const nextConfig: NextConfig = {
  allowedDevOrigins: development ? homeAddresses() : [],
  ...(staticBeta ? {
    output: "export" as const,
    // The solo build contains only pages. Both server handlers use route.ts.
    pageExtensions: ["tsx"],
    images: { unoptimized: true },
  } : { cacheComponents: true, partialPrefetching: true }),
  poweredByHeader: false,
  logging: { browserToTerminal: "warn", incomingRequests: { ignore: [/\/auth\/callback/] } },
  headers: staticBeta ? undefined : async () => [
    {
      source: "/(.*)",
      headers: securityHeaders({ development, ads, endpoint: accountsEnabled ? endpoint : "", chessCom: process.env.NEXT_PUBLIC_CHESSCOM_IMPORT === "true" }),
    },
    {
      // A versão está no nome do arquivo, então o navegador pode guardar para sempre.
      source: "/engine/stockfish-(.*)",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
