export function securityHeaders({ development = false, ads = false, endpoint = "", chessCom = false } = {}) {
  const adHosts = ads ? " https://*.googlesyndication.com https://*.doubleclick.net https://*.googleadservices.com" : "";
  const contentSecurity = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${development ? " 'unsafe-eval'" : ""}${adHosts}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${adHosts}`,
    `frame-src 'self'${adHosts}`,
    "font-src 'self'",
    `connect-src 'self' blob: ${chessCom ? "https://api.chess.com" : ""} ${endpoint}${adHosts}`.trim(),
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
  return [
    { key: "Content-Security-Policy", value: contentSecurity },
    { key: "Strict-Transport-Security", value: "max-age=31536000" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "no-referrer" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ];
}
