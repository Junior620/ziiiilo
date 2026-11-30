/**
 * Référence d'une demande, donnée au prospect et reprise dans l'objet de la notification :
 * « ZL-261130-7K4Q » = préfixe, date d'envoi à Douala (AAMMJJ), 4 caractères aléatoires.
 *
 * Pas de numéro séquentiel : il faudrait une base de données, et il révélerait le volume de
 * demandes. L'alphabet écarte les caractères qui se confondent à l'oral ou à l'écrit
 * (0/O, 1/I/L, U/V) : 30^4 = 810 000 combinaisons par jour.
 */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ";

export function newReference(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Douala",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  const random = crypto.getRandomValues(new Uint32Array(4));
  const suffix = Array.from(random, (n) => ALPHABET[n % ALPHABET.length]).join("");
  return `ZL-${get("year")}${get("month")}${get("day")}-${suffix}`;
}

/** Forme acceptée en retour (affichage) : sert aussi aux tests. */
export const REFERENCE_PATTERN = /^ZL-\d{6}-[2-9A-HJKMNP-TV-Z]{4}$/;
