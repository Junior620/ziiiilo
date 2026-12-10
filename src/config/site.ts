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
    /** Numéro d'immatriculation au RCCM, fourni par ZIIIILO le 10/12/2026. */
    rccm: "RC/DLA/2023/B/800",
    headOffice: "Bonamoussadi – Rond-point Maetur, BP 8283 Douala",
    publisher: "DJOUNDA NGAPGHO MOMO Christian",
    /** Fonction du directeur de la publication, confirmée le 10/12/2026. */
    publisherRole: "Gérant",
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
    /**
     * Durées de conservation proposées le 10/12/2026 (principe de durée limitée de la loi
     * n° 2024/017 ; repère courant : 3 ans après le dernier contact pour un prospect). À faire
     * valider par un juriste avec le reste des pages légales.
     */
    retention:
      "Demandes restées sans suite : 3 ans à compter du dernier échange, puis suppression. Si un contrat est signé : durée de la relation, puis archivage pendant les délais légaux de prescription et de conservation comptable. Les demandes ne sont pas stockées sur le site : elles arrivent par e-mail dans la messagerie de ZIIIILO.",
    /**
     * Outils de mesure déclarés dans les pages légales, chargés seulement avec l'accord du
     * visiteur (ConsentedAnalytics) : Vercel Web Analytics (30/11/2026), Google Analytics (02/12/2026).
     */
    analyticsTool:
      "Vercel Web Analytics (Vercel Inc., États-Unis), sans cookie ; Google Analytics (Google LLC, États-Unis), cookies _ga et _ga_*, conservés jusqu’à 2 ans (durée par défaut de Google)",
    /** Cookie de langue posé au clic sur le sélecteur FR / EN (src/i18n/preference.ts). */
    localeCookie: "ziiiilo-langue : langue choisie avec le sélecteur FR / EN, conservée 12 mois",
    /** Cookie de consentement (src/components/cookies/Consent.tsx : ziiiilo-consent, 6 mois). */
    consentCookie: "ziiiilo-consent : mémorise vos choix de cookies, conservé 6 mois",
    consentDuration: "6 mois. Passé ce délai, le bandeau réapparaît pour vous redemander votre choix.",
    /** Société de droit camerounais, siège à Douala : droit camerounais, juridictions de Douala. */
    governingLaw:
      "Droit camerounais. À défaut d’accord amiable, tout litige relève des juridictions compétentes de Douala (Cameroun).",
    /** Loi camerounaise sur les données personnelles (en vigueur depuis le 23/06/2026) et RGPD. */
    dataProtectionLaw:
      "Loi n° 2024/017 du 23 décembre 2024 relative à la protection des données à caractère personnel ; loi n° 2010/012 du 21 décembre 2010 relative à la cybersécurité et à la cybercriminalité au Cameroun ; règlement (UE) 2016/679 (RGPD) pour les visiteurs de l’Union européenne, lorsqu’il s’applique.",
    /** Faits tirés de vercel.json (région cdg1), de la route /api/contact et des fournisseurs. */
    serverLocation:
      "Pages servies par le réseau mondial de Vercel ; formulaire traité à Paris (France) ; nom de domaine géré chez Cloudflare (DNS seul). Les e-mails passent par Resend et la mesure d’audience par Vercel et Google, sociétés établies aux États-Unis : vos données peuvent donc être transférées hors du Cameroun, vers la France et les États-Unis.",
    /** Mesures en place dans le code (next.config.ts, src/app/api/contact/route.ts). */
    securityMeasures:
      "Connexion chiffrée (HTTPS, HSTS) et en-têtes de sécurité (politique de sécurité du contenu, protection contre l’affichage dans un cadre) ; vérification des champs, champ anti-robot et limite de 5 demandes par 10 minutes depuis une même adresse IP ; aucune base de données sur le site : les demandes ne sont pas stockées, elles sont transmises par e-mail.",
    /** Date ISO de dernière mise à jour des pages légales, affichée au format de la langue. */
    updatedAt: "2026-12-10",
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
