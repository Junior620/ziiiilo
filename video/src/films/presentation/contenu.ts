/**
 * Film de présentation : textes et chronologie (modifiables ici sans toucher aux scènes).
 * Histoire fictive : une demande de devis, 12 cartons de Douala à Yaoundé, référence DV-014.
 * Les scènes sont calées en secondes ; la narration et les sous-titres (narration.ts) aussi.
 */
import { s } from "../../lib/motion";

export const SCENES = {
  accroche: { from: 0, to: 7 },
  site: { from: 7, to: 18 },
  mobile: { from: 18, to: 29 },
  logiciel: { from: 29, to: 40 },
  historique: { from: 40, to: 50 },
  ia: { from: 50, to: 61 },
  tableau: { from: 61, to: 69 },
  signature: { from: 69, to: 75 },
} as const;

export type SceneName = keyof typeof SCENES;

export const sceneFrames = (name: SceneName) => ({ from: s(SCENES[name].from), to: s(SCENES[name].to) });

export const DURATION = s(SCENES.signature.to);

export const TEXTES = {
  titres: {
    accroche: "Qui s’occupe de cette demande ?",
    site: "Un site web pour recevoir vos demandes",
    mobile: "Une application pour votre équipe terrain",
    logiciel: "Un logiciel sur mesure pour organiser vos opérations",
    historique: "L’historique de chaque dossier",
    ia: "L’IA prépare, votre équipe valide",
    tableau: "Une vue claire de votre activité",
  } satisfies Partial<Record<SceneName, string>>,

  dossier: {
    reference: "DV-014",
    trajet: "Douala → Yaoundé",
    quantite: "12 cartons",
    resume: "De Douala à Yaoundé · 12 cartons",
    creneau: "10:00",
    vehicule: "Fourgon 02",
  },

  onglets: ["Demandes", "Planning", "Suivi"],

  notification: "Nouvelle demande",
  site: {
    nom: "Votre entreprise",
    bouton: "Demander un devis",
    formulaire: "Demande de devis",
    trajet: "Trajet",
    quantite: "Quantité",
    envoyer: "Envoyer",
    envoi: "Envoi…",
    recue: "Demande reçue",
    reference: "Référence",
  },
  mobile: {
    titre: "File terrain",
    jour: "Aujourd’hui",
    nouveau: "Nouveau",
    enCours: "En cours",
    prendre: "Prendre en charge",
    pris: "Pris en charge",
  },
  logiciel: {
    aPlanifier: "À planifier",
    creneau: "Créneau",
    creneaux: ["08:00", "10:00", "14:00"],
    vehicule: "Véhicule",
    vehicules: ["Fourgon 01", "Fourgon 02"],
    tournees: "Tournées",
    tournee: "Tournée Douala → Yaoundé",
  },
  historique: {
    etapes: [
      { titre: "Demande reçue", detail: "Site web · référence DV-014" },
      { titre: "Prise en charge", detail: "Application mobile · équipe terrain" },
      { titre: "Enlèvement planifié", detail: "10:00 · Fourgon 02" },
    ],
  },
  ia: {
    champs: [
      { label: "Trajet", valeur: "Douala → Yaoundé" },
      { label: "Créneau", valeur: "10:00" },
      { label: "Véhicule", valeur: "Fourgon 02" },
    ],
    suggestion: "Suggestion de message",
    brouillon: "Brouillon",
    envoyee: "Envoyée",
    ligne1: "DV-014 · Douala → Yaoundé : demande confirmée.",
    ligne2: "Enlèvement prévu à 10:00, Fourgon 02.",
    modifier: "Modifier",
    valider: "Valider",
  },
  tableau: {
    titre: "Tableau de bord",
    compteur: "Enlèvements planifiés",
    avant: 3,
    apres: 4,
    liste: "Enlèvements planifiés",
    /** Dossiers illustratifs (fictifs). */
    dossiers: [
      { ref: "DV-011", trajet: "Douala → Kribi" },
      { ref: "DV-012", trajet: "Douala → Bafoussam" },
      { ref: "DV-013", trajet: "Douala → Limbé" },
      { ref: "DV-014", trajet: "Douala → Yaoundé" },
    ],
  },
  mention: "Scénario et données d’illustration",
  signature: {
    accroche: "Parlons de votre projet",
    telephone: "+237 695 607 089",
    domaine: "ziiiilo.tech",
  },
};
