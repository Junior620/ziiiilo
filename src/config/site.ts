/**
 * Configuration du site ZIIIILO (docs/DESIGN.md §12, §1 bis).
 *
 * Règle : aucune valeur inventée. Une chaîne vide = « À configurer » :
 * le bloc qui l'affiche est masqué (voir `isConfigured`), jamais rempli par un exemple.
 */
export const site = {
  name: "ZIIIILO",
  url: "https://ziiiilo.tech",

  contact: {
    /** Adresse affichée et adresse de réception du formulaire. */
    email: "christian.momo@ziiiilo.tech",
    phone: "+237 695 607 089",
    phoneHref: "tel:+237695607089",
    /** Numéro WhatsApp validé par ZIIIILO le 07/12/2026 (§12 ter) : boutons, pied de page, barre mobile. */
    whatsapp: "+237 695 607 089",
    address: "Bonamoussadi – Rond-point Maetur, BP 8283 Douala",
  },

  /** N'afficher que les comptes réels (URL fournies par ZIIIILO). */
  social: {
    linkedin: "",
    facebook: "",
    instagram: "",
  },

  legal: {
    companyName: "ZIIIILO SARL",
    capital: "900 000 FCFA",
    niu: "M012318000983X",
    /** À configurer : numéro complet (préfixe connu : RC/DLA/2023/B/). */
    rccm: "",
    headOffice: "Bonamoussadi – Rond-point Maetur, BP 8283 Douala",
    publisher: "DJOUNDA NGAPGHO MOMO Christian",
    /** À configurer : fonction du directeur de la publication. */
    publisherRole: "",
    hosts: [
      {
        name: "Vercel Inc.",
        address: "440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis",
      },
      {
        name: "Cloudflare, Inc.",
        address: "101 Townsend Street, San Francisco, CA 94107, États-Unis",
      },
    ],
    /** Service d'envoi des demandes du formulaire (choisi le 30/11/2026). */
    emailService: "Resend (Resend, Inc., États-Unis)",
    /** À configurer avant mise en ligne (texte à valider par un juriste). */
    retention: "",
    /**
     * Outils de mesure déclarés dans les pages légales, chargés seulement avec l'accord du
     * visiteur (ConsentedAnalytics) : Vercel Web Analytics (30/11/2026), Google Analytics (02/12/2026).
     */
    analyticsTool:
      "Vercel Web Analytics (Vercel Inc., États-Unis), sans cookie ; Google Analytics (Google LLC, États-Unis), cookies _ga et _ga_*",
    /** Cookie de langue posé au clic sur le sélecteur FR / EN (src/i18n/preference.ts). */
    localeCookie: "ziiiilo-langue : langue choisie avec le sélecteur FR / EN, conservée 12 mois",
    governingLaw: "",
    updatedAt: "",
  },

  analytics: {
    /**
     * Balise Google du flux Web GA4 « ziiiilo.tech » (ajoutée le 02/12/2026). Vide = rien chargé.
     * Chargée seulement après accord « Mesure d'audience » (src/components/cookies/GoogleTag.tsx).
     */
    googleTagId: "GTM-M3ZLFNWL",
  },

  features: {
    /** Section Équipe de la page À propos : masquée tant qu'aucun vrai membre n'est fourni. */
    showTeam: false,
    /** /en publié sans relecture préalable (décision du 29/11/2026, §10) : seules les pages de `src/i18n/pages.ts`. */
    showEnglish: true,
  },

  /** Sites officiels des produits ZIIIILO : à configurer (le bouton « Visiter le site » reste masqué). */
  products: {
    fleetrentUrl: "",
  },

  /** Publication soumise à validation du client. */
  publication: {
    /** CocoaTrack : soumis à l'accord de STE-SCPB. Passer à false pour masquer page et cartes. */
    cocoatrack: true,
  },

  /**
   * Splash d'ouverture (§8 v2.8) : première visite de la session, sur l'accueil uniquement.
   * Durée validée le 23/11/2026 : ≈ 13,8 s, sans bouton « Passer ».
   */
  splash: {
    enabled: true,
    /** ≈ 8 s (30/11/2026 : 13,8 s, puis 9 s, 6 s, puis 8 s à la demande de ZIIIILO) : paliers de 10 % d'environ 0,5 s. */
    durationMs: 8000,
    /** Au-delà, ouverture même si le chargement réel n'est pas fini. */
    maxLoadMs: 5000,
  },

  form: {
    /** Fourchettes de budget et délais : à valider par ZIIIILO (§9). */
    budgets: [] as string[],
    timelines: [] as string[],
  },
} as const;

export type SiteConfig = typeof site;

/** Vrai si la valeur est renseignée (chaîne non vide, tableau non vide). */
export function isConfigured(value: unknown): boolean {
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return value !== null && value !== undefined;
}

/** Comptes sociaux réellement configurés, dans l'ordre du footer. */
export function configuredSocials() {
  return (Object.entries(site.social) as [keyof typeof site.social, string][])
    .filter(([, href]) => isConfigured(href))
    .map(([network, href]) => ({ network, href }));
}
