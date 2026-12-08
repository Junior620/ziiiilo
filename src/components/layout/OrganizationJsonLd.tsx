import { site } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { siteUrl } from "@/lib/seo";
import { whatsappHref } from "@/lib/whatsapp";

/**
 * JSON-LD de l'accueil : l'entreprise (Organization + ProfessionalService, bureau réel à Douala)
 * et le site (WebSite). Uniquement des faits publiés dans `site.ts` et les mentions légales :
 * pas d'horaires, d'avis, de note ni de zone desservie non confirmée.
 * WhatsApp (validé le 07/12/2026, §12 ter) : point de contact, seulement si un numéro est configuré.
 */
export function OrganizationJsonLd({ locale }: { locale: Locale }) {
  const sameAs = Object.values(site.social as Record<string, string>).filter(Boolean);
  const home = new URL("/", siteUrl).toString();
  const orgId = `${home}#organisation`;
  const whatsapp = whatsappHref();
  const logo = new URL("/brand/ziiiilo-logo-couleur-2536px.png", siteUrl).toString();
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": orgId,
        name: site.name,
        legalName: site.legal.companyName,
        url: home,
        logo,
        image: logo,
        email: site.contact.email,
        telephone: site.contact.phone.replace(/\s/g, ""),
        taxID: site.legal.niu,
        address: {
          "@type": "PostalAddress",
          streetAddress: "Bonamoussadi – Rond-point Maetur",
          postOfficeBoxNumber: "8283",
          addressLocality: "Douala",
          addressCountry: "CM",
        },
        ...(whatsapp
          ? {
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer service",
                name: "WhatsApp",
                telephone: site.contact.whatsapp.replace(/\s/g, ""),
                url: whatsapp,
              },
            }
          : {}),
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${home}#site`,
        name: site.name,
        url: home,
        inLanguage: locale === "fr" ? "fr-FR" : "en",
        publisher: { "@id": orgId },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
