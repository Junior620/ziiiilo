import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

/**
 * robots.txt. Production : exploration ouverte, sauf l'API et la planche de développement.
 * Preview Vercel (`VERCEL_ENV=preview`, domaines *.vercel.app) : tout est fermé. Cette règle ne
 * peut pas toucher le domaine public, servi uniquement par le déploiement de production.
 *
 * Robots d'entraînement IA : aucune restriction décidée par ZIIIILO à ce jour. Pour en ajouter,
 * compléter `rules`, par ex. { userAgent: ["GPTBot", "Google-Extended", "CCBot"], disallow: "/" }.
 */
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV === "preview") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/design-tokens"] },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}
