import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/**
 * Content-Security-Policy (audit de sécurité du 30/11/2026), en production seulement : `next dev`
 * a besoin d'`eval`. Tout vient du domaine lui-même (polices, images, Vercel Web Analytics servi
 * sous /_vercel), sauf la balise Google, chargée après accord « Mesure d'audience » (domaines
 * Google Analytics 4 listés par Google pour la CSP). `'unsafe-inline'` reste nécessaire aux
 * scripts en ligne de Next (flux RSC), au script de démarrage et au JSON-LD : des nonces
 * rendraient toutes les pages dynamiques. La politique bloque malgré tout tout autre script
 * ou ressource venant d'un autre site, les iframes,
 * les plugins, et l'envoi de formulaires ailleurs.
 */
const GOOGLE = {
  script: "https://*.googletagmanager.com",
  img: "https://*.google-analytics.com https://*.googletagmanager.com",
  connect: "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
};

const CSP =
  process.env.NODE_ENV === "production"
    ? [
        "default-src 'self'",
        `script-src 'self' 'unsafe-inline' ${GOOGLE.script}`,
        "style-src 'self' 'unsafe-inline'",
        `img-src 'self' data: blob: ${GOOGLE.img}`,
        "font-src 'self' data:",
        `connect-src 'self' ${GOOGLE.connect}`,
        "media-src 'self'",
        "worker-src 'self' blob:",
        "manifest-src 'self'",
        "frame-src 'none'",
        "frame-ancestors 'none'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "upgrade-insecure-requests",
      ].join("; ")
    : "";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Fichiers lus par les images de partage (/og/…), embarqués dans la fonction Vercel
  // au cas où une image serait rendue à la demande et non au build.
  outputFileTracingIncludes: {
    "/og/[lang]/[image]": [
      "./src/assets/og-fonts/*.ttf",
      "./src/styles/tokens.css",
      "./public/brand/*.svg",
      "./public/media/**/*.webp",
    ],
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // L'adresse Vercel de production sert une copie complète du site : on la renvoie vers le domaine
  // (audit du 30/11/2026). Les déploiements de prévisualisation (autres *.vercel.app) restent ouverts.
  redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "ziiiilo.vercel.app" }],
        destination: "https://ziiiilo.tech/:path*",
        permanent: true,
      },
    ];
  },
  // En-têtes de sécurité sur toutes les réponses (Vercel ; Cloudflare en DNS seul).
  headers() {
    return [
      {
        source: "/:path*",
        headers: [
          ...(CSP ? [{ key: "Content-Security-Policy", value: CSP }] : []),
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
        ],
      },
    ];
  },
  experimental: {
    // 404 des adresses hors [locale] (ex. fichiers inexistants).
    globalNotFound: true,
    // Cache Turbopack du build désactivé (30/11/2026) : Vercel le restaure d'un déploiement à
    // l'autre et la feuille compilée par @tailwindcss/turbopack restait celle d'un ancien
    // globals.css (effet « liquid glass » absent en production, règles supprimées encore servies).
    turbopackFileSystemCacheForBuild: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
