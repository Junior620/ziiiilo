/**
 * Résultats mesurés des études de réalisation (Encart/Résultats mesurés 633:10595, §12 ter v3.6).
 * Une entrée par slug de réalisation, à remplir seulement avec des mesures réelles : chaque
 * indicateur a une valeur, une période et une méthode, et le client a donné son accord écrit
 * (`clientConsent`). Sans entrée complète, l'encart ne s'affiche pas. Aucune donnée inventée.
 */
export type MeasuredIndicator = {
  value: string;
  label: string;
  period: string;
  method: string;
};

export type MeasuredResults = {
  /** Accord écrit du client pour publier ces mesures (à archiver avant de passer à true). */
  clientConsent: boolean;
  indicators: MeasuredIndicator[];
};

export const MEASURED_RESULTS: Partial<Record<string, MeasuredResults>> = {
  // Exemple de forme (ne pas activer sans mesures ni accord) :
  // "previsions-cacao-robusta": { clientConsent: true, indicators: [{ value, label, period, method }] },
};

/** Résultats publiables d'une réalisation, ou null s'ils sont absents ou incomplets. */
export function getMeasuredResults(slug: string): MeasuredIndicator[] | null {
  const entry = MEASURED_RESULTS[slug];
  if (!entry?.clientConsent || entry.indicators.length === 0) return null;
  const complete = entry.indicators.every((i) => i.value && i.label && i.period && i.method);
  return complete ? entry.indicators : null;
}
