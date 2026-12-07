import { site } from "@/config/site";

/**
 * Offre « IA & Automatisation » (docs/DESIGN.md §7 v3.2, Figma 508:32074 / 523:26110).
 * Identifiants stables des listes de la page ; les textes sont dans `content/*.json` (`ia.*`),
 * les icônes dans `components/sections/ia/icons.ts`.
 */

/** Nature du besoin du formulaire Projet IA (521:1132) : 7 choix, un seul possible. */
export const IA_NEEDS = ["automate", "integrate", "assistant", "data", "app", "unsure", "other"] as const;
export type IaNeed = (typeof IA_NEEDS)[number];

/** 12 secteurs du sélecteur (516:2711) et du formulaire, dans l'ordre Figma. */
export const IA_SECTORS = [
  "commerce",
  "services",
  "finance",
  "rh",
  "sante",
  "agriculture",
  "logistique",
  "immobilier",
  "education",
  "industrie",
  "marketing",
  "autres",
] as const;
export type IaSector = (typeof IA_SECTORS)[number];
/** Secteur affiché à l'ouverture, comme dans les maquettes desktop et mobile. */
export const IA_DEFAULT_SECTOR: IaSector = "finance";

/** 8 solutions (513:87) : illustration exportée de Figma (526:2022), besoin présélectionné. */
export const IA_SOLUTIONS = [
  { id: "assistants", need: "assistant", image: "/illustrations/ia/01-assistants.svg" },
  { id: "chatbots", need: "assistant", image: "/illustrations/ia/02-chatbots.svg" },
  { id: "workflows", need: "automate", image: "/illustrations/ia/03-workflows.svg" },
  { id: "documents", need: "automate", image: "/illustrations/ia/04-documents.svg" },
  { id: "commercial", need: "automate", image: "/illustrations/ia/05-commercial.svg" },
  { id: "donnees", need: "data", image: "/illustrations/ia/06-donnees.svg" },
  { id: "agents", need: "automate", image: "/illustrations/ia/07-agents.svg" },
  { id: "integration", need: "integrate", image: "/illustrations/ia/08-integration.svg" },
] as const satisfies readonly { id: string; need: IaNeed; image: string }[];

/** Trois profils « Pour qui ? » (510:421) et le besoin que leur bouton présélectionne. */
export const IA_PROFILES = [
  { id: "diagnostic", need: "unsure" },
  { id: "software", need: "integrate" },
  { id: "idea", need: "app" },
] as const satisfies readonly { id: string; need: IaNeed }[];

export const IA_TASKS = [
  "copy",
  "invoices",
  "questions",
  "reports",
  "search",
  "appointments",
  "emails",
  "excel",
  "prospects",
  "documents",
] as const;

/** Démonstrations A à D (518:900) : nombre d'étapes et rang de l'étape de validation humaine. */
export const IA_DEMOS = [
  { id: "factures", letter: "A", steps: 6, human: 5 },
  { id: "assistant", letter: "B", steps: 5, human: 5 },
  { id: "prospects", letter: "C", steps: 5, human: 4 },
  { id: "reporting", letter: "D", steps: 5, human: 5 },
] as const;
export type IaDemo = (typeof IA_DEMOS)[number]["id"];

export const IA_METHOD_STEPS = [
  "exchange",
  "diagnosis",
  "feasibility",
  "prototype",
  "build",
  "follow",
] as const;

/** Cinq familles d'outils (520:238) ; les marques sont citées, jamais présentées en partenaires. */
export const IA_TECH_FAMILIES = [
  { id: "generative", tools: 4 },
  { id: "automation", tools: 4 },
  { id: "data", tools: 5 },
  { id: "development", tools: 5 },
  { id: "documents", tools: 3 },
] as const;

export const IA_PRINCIPLES = ["privacy", "human", "transparency", "integration", "value"] as const;
export const IA_NOT_PROMISED = 5;

/**
 * Réalisations liées à l'IA (520:357). CocoaTrack suit son drapeau de publication (accord de
 * STE-SCPB) : sans accord, la carte n'est pas affichée.
 */
export function getIaRealisations() {
  const all = [
    { slug: "scpb-commercial", tags: 2 },
    { slug: "golden-beans", tags: 2 },
    { slug: "previsions-cacao-robusta", tags: 2 },
    { slug: "cocoatrack", tags: 2, restricted: true },
  ] as const;
  return all.filter((r) => r.slug !== "cocoatrack" || site.publication.cocoatrack);
}

/** Études qui renvoient vers l'offre (bloc « Lien offre IA », 525:9961 et suivants). */
export const IA_LINKED_ETUDES = [
  "scpb-commercial",
  "golden-beans",
  "previsions-cacao-robusta",
  "cocoatrack",
  "institut-africain-du-medicament",
] as const;

/**
 * Cas d'usage (brief SEO du 30/11/2026) : usages possibles, pas des réalisations. Une référence
 * n'est citée que si l'étude documente le même mécanisme (OCR validé, messages validés).
 */
export const IA_USE_CASES = [
  { id: "documents", need: "automate", reference: "cocoatrack" },
  { id: "search", need: "assistant" },
  { id: "support", need: "assistant", reference: "scpb-commercial" },
  { id: "software", need: "integrate" },
] as const satisfies readonly { id: string; need: IaNeed; reference?: string }[];

/** Pages de service qui renvoient vers l'offre (encart avant l'appel à l'action). */
export const IA_LINKED_SERVICES = [
  "logiciels-sur-mesure",
  "transformation-digitale",
  "automatisation-integration",
] as const;

/** Ancres de la page. */
export const IA_ANCHORS = {
  form: "projet-ia",
  solutions: "solutions",
  useCases: "cas-usage",
  faq: "questions",
  /** Section Secteurs : cible de la rangée « Votre secteur » de l'accueil (v3.6, 632:300). */
  sectors: "secteurs",
} as const;
/** Paramètre d'URL qui présélectionne un secteur dans la section Secteurs (?secteur=finance). */
export const IA_SECTOR_PARAM = "secteur";
/** Événement de présélection du formulaire (bouton d'une solution, d'un profil, d'un secteur). */
export const IA_PRESELECT_EVENT = "ziiiilo:ia-preselect";
export type IaPreselect = { need?: IaNeed; sector?: IaSector };
