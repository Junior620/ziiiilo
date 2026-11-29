import type { MetadataRoute } from "next";
import { getEtudes } from "@/data/realisations";
import { getServicesWithDetail } from "@/data/services";
import { localesOf } from "@/i18n/pages";
import { publishedLocales, routing } from "@/i18n/routing";
import { localizedPath, siteUrl } from "@/lib/seo";

type Href = Parameters<typeof localizedPath>[0];

/**
 * Plan du site, construit depuis les mêmes données que les routes : services avec page de détail,
 * études publiées (`publication`), pages traduites (`src/i18n/pages.ts`). Chaque URL est
 * absolue et canonique ; les traductions réelles sont reliées par hreflang (x-default = FR).
 * Pas de `lastmod` : aucune date de modification fiable n’existe par page. Le site est généré
 * au build, donc une publication, un changement de slug ou une dépublication prend effet au
 * déploiement suivant.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const hrefs: Href[] = [
    "/",
    "/services",
    "/services/ia-automatisation",
    ...getServicesWithDetail().map(({ slug }) => ({
      pathname: "/services/[slug]" as const,
      params: { slug },
    })),
    "/solutions",
    "/solutions/fleetrent",
    "/solutions/doccloud",
    "/realisations",
    ...getEtudes().map(({ slug }) => ({ pathname: "/realisations/[slug]" as const, params: { slug } })),
    "/a-propos",
    "/faq",
    "/contact",
    "/mentions-legales",
    "/confidentialite",
    "/politique-cookies",
    "/conditions-utilisation",
  ];
  const url = (path: string) => new URL(path, siteUrl).toString();
  return hrefs.flatMap((href) => {
    const locales = localesOf(href, publishedLocales);
    const languages =
      locales.length > 1
        ? {
            ...Object.fromEntries(locales.map((l) => [l, url(localizedPath(href, l))])),
            "x-default": url(localizedPath(href, routing.defaultLocale)),
          }
        : undefined;
    return locales.map((locale) => ({
      url: url(localizedPath(href, locale)),
      ...(languages ? { alternates: { languages } } : {}),
    }));
  });
}
