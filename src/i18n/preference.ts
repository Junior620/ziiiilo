import type { Locale } from "./routing";

/**
 * Langue choisie par le visiteur avec le sélecteur FR / EN (cookie nécessaire : préférence
 * d'interface posée sur son action, déclarée dans la politique de cookies). Elle prime sur la
 * langue du navigateur lors des visites suivantes.
 */
export const LOCALE_COOKIE = "ziiiilo-langue";
const MAX_AGE_S = 60 * 60 * 24 * 365;

/**
 * Langue préférée du navigateur parmi le français et l'anglais, d'après `Accept-Language`
 * (ordre de préférence `q`, puis ordre d'écriture). `null` si aucune des deux n'y figure.
 * « en-US,en;q=0.9,fr;q=0.8 » → « en » ; « fr-CM,fr;q=0.9,en;q=0.8 » → « fr ».
 */
export function browserLocale(header: string | null): Locale | null {
  if (!header) return null;
  const ranked = header
    .split(",")
    .map((part, index) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { lang: tag.trim().toLowerCase().split("-")[0], q: q ? Number(q.slice(2)) : 1, index };
    })
    .filter((e) => e.lang && Number.isFinite(e.q) && e.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);
  for (const { lang } of ranked) if (lang === "fr" || lang === "en") return lang;
  return null;
}

/** Valeur du cookie si elle désigne une langue du site. */
export function chosenLocale(value: string | undefined): Locale | null {
  return value === "fr" || value === "en" ? value : null;
}

/** Mémorise le choix fait avec le sélecteur (côté client, au clic). */
export function rememberLocale(locale: Locale) {
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${MAX_AGE_S}; samesite=lax${secure}`;
}
