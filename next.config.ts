import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";
import { siteConfig } from "./src/config/site";

const development = process.env.NODE_ENV === "development";

if (!development && process.env.NEXT_PUBLIC_SUPABASE_URL && !siteConfig.privacyContact) {
  console.warn("O login não vai aparecer no site publicado: preencha privacyContact em src/config/site.ts.");
}

/**
 * De onde a página pode carregar cada coisa. Um script que alguém conseguisse enfiar no site não teria
 * para onde mandar os dados. O Stockfish e os modelos 3D precisam de WebAssembly, e o Next põe
 * scripts dentro da página.
 */
const ads = !development && process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true";
const adHosts = ads ? " https://*.googlesyndication.com https://*.doubleclick.net https://*.googleadservices.com" : "";
const contentSecurity = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${development ? " 'unsafe-eval'" : ""}${adHosts}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${adHosts}`,
  `frame-src 'self'${adHosts}`,
  "font-src 'self'",
  `connect-src 'self' blob: ${process.env.NEXT_PUBLIC_CHESSCOM_IMPORT === "true" ? "https://api.chess.com" : ""} ${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}${adHosts}`.trim(),
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** Os endereços deste computador na rede da casa, para abrir o `npm run dev` no celular. */
const homeAddresses = () =>
  Object.values(networkInterfaces()).flatMap((found = []) =>
    found.filter(({ family, internal }) => family === "IPv4" && !internal).map(({ address }) => address),
  );

const nextConfig: NextConfig = {
  allowedDevOrigins: development ? homeAddresses() : [],
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  logging: { browserToTerminal: "warn" },
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "Content-Security-Policy", value: contentSecurity },
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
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
