import { site } from "@/config/site";
import { getServicesWithDetail } from "@/data/services";
import { routing, type Locale, type Pathname } from "./routing";

/**
 * Pages publiées dans chaque langue. Le français publie tout ; l'anglais seulement le parcours
 * traduit (accueil → services → réalisation → contact). Ailleurs, `/en/…` répond 404, les liens
 * anglais mènent à la page française et aucune balise hreflang n'annonce de traduction absente.
 */
export type PageHref = string | { pathname: string; params?: Record<string, unknown> };

const ENGLISH_STATIC: ReadonlySet<Pathname> = new Set<Pathname>([
  "/",
  "/services",
  "/services/ia-automatisation",
  "/realisations",
  "/a-propos",
  "/faq",
  "/contact",
]);

/**
 * Slugs traduits des routes dynamiques. CocoaTrack suit son drapeau de publication (accord de
 * STE-SCPB). Pas d’import de `realisations.ts` : ce module est lu par les liens côté client.
 */
const englishSlugs = (): Partial<Record<Pathname, ReadonlySet<string>>> => ({
  "/services/[slug]": new Set(getServicesWithDetail().map((s) => s.slug)),
  "/realisations/[slug]": new Set(site.publication.cocoatrack ? ["cocoatrack"] : []),
});

/** Chemin interne sans ancre ni paramètres (« /a-propos#methode » → « /a-propos »). */
const pathnameOf = (href: PageHref) =>
  (typeof href === "string" ? href : href.pathname).split(/[?#]/)[0] as Pathname;
const slugOf = (href: PageHref) =>
  typeof href === "object" && href.params && "slug" in href.params ? String(href.params.slug) : "";

/** Vrai si la page existe dans cette langue. */
export function isPublishedIn(href: PageHref, locale: Locale): boolean {
  if (locale === routing.defaultLocale) return true;
  const pathname = pathnameOf(href);
  if (ENGLISH_STATIC.has(pathname)) return true;
  return englishSlugs()[pathname]?.has(slugOf(href)) ?? false;
}

/** Langues dans lesquelles la page existe (au moins la langue par défaut). */
export function localesOf(href: PageHref, published: readonly Locale[]): Locale[] {
  return published.filter((l) => isPublishedIn(href, l));
}

/**
 * Pages traduites : adresse française publique (sans préfixe) → adresse anglaise `/en/…`,
 * sans barre finale. Sert au proxy (pages anglaises autorisées, choix automatique de la langue).
 */
export function englishEquivalents(): Map<string, string> {
  const out = new Map<string, string>();
  const en = (p: Pathname) => {
    const value = routing.pathnames[p];
    return typeof value === "string" ? value : value.en;
  };
  for (const p of ENGLISH_STATIC) out.set(p, p === "/" ? "/en" : `/en${en(p)}`);
  for (const [p, slugs] of Object.entries(englishSlugs()) as [Pathname, ReadonlySet<string>][]) {
    for (const slug of slugs) out.set(p.replace("[slug]", slug), `/en${en(p).replace("[slug]", slug)}`);
  }
  return out;
}

/** Adresses publiques `/en/…` autorisées (pour le proxy, sans barre finale). */
export function englishPaths(): Set<string> {
  return new Set(englishEquivalents().values());
}
