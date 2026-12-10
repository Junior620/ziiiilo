import { site } from "@/config/site";

/**
 * Valeurs des pages juridiques lues dans `site.ts` (jamais dans les textes) : une valeur vide
 * s'affiche « À configurer » (docs/DESIGN.md §12).
 */
export type LegalValue = { text: string; href?: string } | null;

const hosts = site.legal.hosts;
const value = (text: string, href?: string): LegalValue => (text ? { text, href } : null);
/** « 2026-12-10 » → « 10 décembre 2026 » (ou « December 10, 2026 »). */
const formatDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));

const resolvers: Record<string, (locale: string) => LegalValue> = {
  companyName: () => value(site.legal.companyName),
  capital: () => value(site.legal.capital ? `${site.legal.capital} (XAF)` : ""),
  headOffice: () => value(site.legal.headOffice ? `${site.legal.headOffice}, Cameroun` : ""),
  rccm: () => value(site.legal.rccm),
  niu: () => value(site.legal.niu ? `NIU : ${site.legal.niu}` : ""),
  email: () => value(site.contact.email, `mailto:${site.contact.email}`),
  phone: () => value(site.contact.phone, site.contact.phoneHref),
  publisher: () =>
    value([site.legal.publisher, site.legal.publisherRole as string].filter(Boolean).join(", ")),
  hostNames: () => value(hosts.map((h) => h.name).join(" et ")),
  hostAddresses: () => value(hosts.map((h) => `${h.name} : ${h.address}`).join("\n")),
  governingLaw: () => value(site.legal.governingLaw),
  dataProtectionLaw: () => value(site.legal.dataProtectionLaw),
  serverLocation: () => value(site.legal.serverLocation),
  securityMeasures: () => value(site.legal.securityMeasures),
  cookieConsent: () => value(site.legal.consentCookie),
  consentDuration: () => value(site.legal.consentDuration),
  retention: () => value(site.legal.retention),
  emailService: () => value(site.legal.emailService),
  analyticsTool: () => value(site.legal.analyticsTool),
  cookieLocale: () => value(site.legal.localeCookie),
  updatedAt: (locale) => value(site.legal.updatedAt ? formatDate(site.legal.updatedAt, locale) : ""),
};

export function resolveLegal(key: string, locale = "fr"): LegalValue {
  return resolvers[key]?.(locale) ?? null;
}
