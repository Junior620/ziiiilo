"use client";

import { useLocale, useTranslations } from "next-intl";
import NextLink from "next/link";
import { useParams } from "next/navigation";
import { site } from "@/config/site";
import { getPathname, usePathname } from "@/i18n/navigation";
import { isPublishedIn } from "@/i18n/pages";
import { rememberLocale } from "@/i18n/preference";
import { routing, type Locale, type Pathname } from "@/i18n/routing";
import { cn } from "@/lib/cn";

const LABELS: Record<Locale, { short: string; long: string }> = {
  fr: { short: "FR", long: "Français" },
  en: { short: "EN", long: "English" },
};

/**
 * Sélecteur FR / EN (§10) : chaque langue est un vrai lien vers la même page dans l'autre langue.
 * Absent quand la page n'existe que dans une langue (pages légales, études non traduites, 404).
 * Le clic mémorise la langue choisie (cookie `ziiiilo-langue`, voir `src/i18n/preference.ts`).
 * Adresses calculées par `getPathname` : le français reste sans préfixe (le `Link` de next-intl
 * écrirait `/fr/…` pour changer de langue, soit une redirection au lieu de l'URL canonique).
 */
export function LanguageSwitch({
  tone = "light",
  variant = "compact",
  className,
}: {
  tone?: "light" | "dark";
  variant?: "compact" | "full";
  className?: string;
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations("nav");
  const pathname = usePathname() as Pathname;
  const params = useParams<{ slug?: string }>();

  if (!site.features.showEnglish || !(pathname in routing.pathnames)) return null;
  const href = params.slug ? ({ pathname, params: { slug: params.slug } } as const) : pathname;
  if (!routing.locales.every((l) => isPublishedIn(href, l))) return null;

  return (
    <nav aria-label={t("language")} className={className}>
      <ul
        className={cn(
          "flex items-center",
          variant === "compact" ? "gap-4" : "gap-8",
          // Menu mobile : pastille de verre « Carte sur fond sombre » (§12 bis)
          variant === "full" && tone === "dark" && "w-fit rounded-full glass-dark p-4",
        )}
      >
        {routing.locales.map((l) => {
          const current = l === locale;
          const label = variant === "compact" ? LABELS[l].short : LABELS[l].long;
          return (
            <li key={l}>
              <NextLink
                // Les deux formes sont acceptées par next-intl ; le cast couvre le gabarit dynamique.
                href={getPathname({ href: href as Parameters<typeof getPathname>[0]["href"], locale: l })}
                lang={l}
                hrefLang={l}
                // Choix explicite : il prime ensuite sur la langue du navigateur (src/proxy.ts).
                onClick={() => rememberLocale(l)}
                aria-current={current ? "true" : undefined}
                aria-label={variant === "compact" ? LABELS[l].long : undefined}
                className={cn(
                  "flex min-h-touch items-center justify-center rounded-full font-medium transition-colors duration-200 text-body-s",
                  variant === "compact" ? "min-w-touch px-8" : "px-16",
                  tone === "dark"
                    ? current
                      ? "bg-glass-inverse text-text-inverse"
                      : "text-text-inverse-muted hover:text-text-inverse"
                    : current
                      ? "bg-primary-subtle font-semibold text-text-primary"
                      : "text-text-secondary hover:text-text-primary",
                )}
              >
                {label}
              </NextLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
