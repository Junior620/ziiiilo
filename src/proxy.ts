import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { site } from "./config/site";
import { getEtudes } from "./data/realisations";
import { getServicesWithDetail } from "./data/services";
import { englishEquivalents } from "./i18n/pages";
import { browserLocale, chosenLocale, LOCALE_COOKIE } from "./i18n/preference";
import { routing } from "./i18n/routing";

const handleI18n = createMiddleware(routing);

/** Préfixes des langues non publiées (l'anglais tant que `features.showEnglish` est faux). */
const hiddenPrefixes = routing.locales
  .filter((l) => l !== routing.defaultLocale && !site.features.showEnglish)
  .map((l) => `/${l}`);

/**
 * Slugs connus des routes dynamiques. Avec Cache Components, un slug inconnu serait rendu à la
 * demande et notFound() arriverait après le début du flux (statut 200) : on le rejette ici
 * pour répondre un vrai 404 dès la première visite.
 */
const knownSlugs: Record<string, ReadonlySet<string>> = {
  realisations: new Set(getEtudes().map((r) => r.slug)),
  // « ia-automatisation » est une page statique (prioritaire sur `[slug]`), pas un service détaillé.
  services: new Set([...getServicesWithDetail().map((s) => s.slug), "ia-automatisation"]),
};
const englishOf = englishEquivalents();
const englishPublished = new Set(englishOf.values());
const dynamicRoute = new RegExp(`^(?:/${routing.defaultLocale})?/(realisations|services)/([^/]+)/?$`);

/** Page introuvable (404) sans redirection : la route attrape-tout appelle notFound(). */
function notFoundRewrite(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = `/${routing.defaultLocale}/page-introuvable`;
  return NextResponse.rewrite(url);
}

/** Robots d'indexation et d'aperçu : jamais redirigés, ils voient chaque langue à son adresse. */
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse|pagespeed/i;

function safeDecode(pathname: string) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

/**
 * Langue automatique : une page française ouverte par un visiteur dont le navigateur préfère
 * l'anglais (ou qui a choisi l'anglais avec le sélecteur) redirige vers sa version anglaise,
 * si elle existe. Seulement pour une page demandée par le navigateur (pas les navigations
 * internes ni les préchargements), jamais pour les robots, jamais depuis une adresse `/en/…`
 * (lien explicite) ; le choix « FR » du sélecteur l'emporte sur le navigateur.
 */
function languageRedirect(request: NextRequest) {
  if (!site.features.showEnglish) return null;
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const dest = request.headers.get("sec-fetch-dest");
  if (dest ? dest !== "document" : request.headers.has("rsc")) return null;
  if (BOT.test(request.headers.get("user-agent") ?? "")) return null;

  const locale =
    chosenLocale(request.cookies.get(LOCALE_COOKIE)?.value) ??
    browserLocale(request.headers.get("accept-language"));
  if (locale !== "en") return null;

  const path = safeDecode(request.nextUrl.pathname).replace(/(.)\/$/, "$1");
  const target = englishOf.get(path);
  if (!target) return null;

  const url = request.nextUrl.clone();
  url.pathname = target;
  const response = NextResponse.redirect(url, 307);
  response.headers.set("Vary", "Accept-Language, Cookie");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const redirect = languageRedirect(request);
  if (redirect) return redirect;

  // Langue non publiée : page introuvable.
  if (hiddenPrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return notFoundRewrite(request);
  }

  // Anglais publié page par page : une page non traduite n'existe pas sous /en.
  if (
    site.features.showEnglish &&
    (pathname === "/en" || pathname.startsWith("/en/")) &&
    !englishPublished.has(decodeURIComponent(pathname).replace(/\/$/, ""))
  ) {
    return notFoundRewrite(request);
  }

  const match = dynamicRoute.exec(pathname);
  if (match && !knownSlugs[match[1]].has(decodeURIComponent(match[2]))) {
    return notFoundRewrite(request);
  }

  return handleI18n(request);
}

export const config = {
  // Ignore l'API, les fichiers internes de Next/Vercel et les fichiers avec extension.
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
