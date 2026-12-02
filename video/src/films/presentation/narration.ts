/**
 * Narration et sous-titres du film de présentation (source unique de `pnpm srt`).
 * Chaque phrase est calée sur l'action décrite ; les sous-titres sont courts (2 lignes, ≤ 42 caractères).
 * Temps en secondes, sur la chronologie commune aux deux formats.
 * Données pures, sans import : lues directement par scripts/srt.mjs (Node retire les types).
 */
export type Cue = { start: number; end: number; text: string };
export type Plan = { scene: string; from: number; to: number; voix: string; cues: Cue[] };

const NBSP = " ";

export const NARRATION: Plan[] = [
  {
    scene: "Accroche",
    from: 0,
    to: 7,
    voix: `Douze cartons à livrer de Douala à Yaoundé. Quand cette demande arrive, comment votre équipe prend-elle le relais${NBSP}?`,
    cues: [
      { start: 0.3, end: 2.7, text: "Douze cartons à livrer\nde Douala à Yaoundé." },
      { start: 2.8, end: 6.9, text: `Quand cette demande arrive, comment\nvotre équipe prend-elle le relais${NBSP}?` },
    ],
  },
  {
    scene: "Le site web",
    from: 7,
    to: 18,
    voix: "Sur votre site, le client précise son trajet et sa quantité. Dès l’envoi, il reçoit une référence pour retrouver sa demande.",
    cues: [
      { start: 7.8, end: 10.6, text: "Sur votre site, le client\nprécise son trajet" },
      { start: 10.7, end: 12.6, text: "et sa quantité." },
      { start: 13.8, end: 15.0, text: "Dès l’envoi," },
      { start: 15.1, end: 17.9, text: "il reçoit une référence\npour retrouver sa demande." },
    ],
  },
  {
    scene: "L’application mobile",
    from: 18,
    to: 29,
    voix: "Sur le terrain, l’équipe retrouve le dossier sur mobile. En une action, elle le prend en charge. Le bureau peut voir que le traitement a commencé.",
    cues: [
      { start: 18.4, end: 21.6, text: "Sur le terrain, l’équipe retrouve\nle dossier sur mobile." },
      { start: 21.7, end: 24.0, text: "En une action,\nelle le prend en charge." },
      { start: 24.2, end: 27.6, text: "Le bureau peut voir\nque le traitement a commencé." },
    ],
  },
  {
    scene: "Le logiciel métier",
    from: 29,
    to: 40,
    voix: "Au bureau, la même demande rejoint le planning. Votre logiciel permet de réserver un créneau et d’affecter un véhicule à la tournée.",
    cues: [
      { start: 29.4, end: 32.0, text: "Au bureau, la même demande\nrejoint le planning." },
      { start: 32.1, end: 34.6, text: "Votre logiciel permet\nde réserver un créneau" },
      { start: 34.7, end: 37.4, text: "et d’affecter un véhicule\nà la tournée." },
    ],
  },
  {
    scene: "La traçabilité",
    from: 40,
    to: 50,
    voix: `Un appel du client${NBSP}? La référence suffit pour retrouver le trajet, le créneau prévu et les étapes déjà franchies.`,
    cues: [
      { start: 40.4, end: 42.0, text: `Un appel du client${NBSP}?` },
      { start: 42.1, end: 45.6, text: "La référence suffit pour retrouver\nle trajet, le créneau prévu" },
      { start: 45.7, end: 48.0, text: "et les étapes déjà franchies." },
    ],
  },
  {
    scene: "L’automatisation et l’IA",
    from: 50,
    to: 61,
    voix: "L’IA peut préparer une confirmation à partir du dossier. Votre équipe relit le message. Dès sa validation, l’envoi se déclenche automatiquement.",
    cues: [
      { start: 50.3, end: 53.6, text: "L’IA peut préparer une confirmation\nà partir du dossier." },
      { start: 53.7, end: 55.6, text: "Votre équipe relit le message." },
      { start: 55.7, end: 59.6, text: "Dès sa validation, l’envoi\nse déclenche automatiquement." },
    ],
  },
  {
    scene: "Le tableau de bord",
    from: 61,
    to: 69,
    voix: "Dans votre tableau de bord, chaque chiffre renvoie aux dossiers concernés. En un clic, vous retrouvez les quatre enlèvements prévus.",
    cues: [
      { start: 61.1, end: 65.0, text: "Dans votre tableau de bord, chaque\nchiffre renvoie aux dossiers concernés." },
      { start: 65.1, end: 68.6, text: "En un clic, vous retrouvez\nles quatre enlèvements prévus." },
    ],
  },
  {
    scene: "La signature",
    from: 69,
    to: 75,
    voix: `ZIIIILO, à Douala. Et vous, quel projet avez-vous en tête${NBSP}?`,
    cues: [
      { start: 69.4, end: 71.2, text: "ZIIIILO, à Douala." },
      { start: 71.3, end: 74.6, text: `Et vous, quel projet\navez-vous en tête${NBSP}?` },
    ],
  },
];
