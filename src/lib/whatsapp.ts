import { site } from "@/config/site";

/**
 * Lien WhatsApp (§12 ter, v3.6) : `https://wa.me/<numéro sans + ni espaces>`, avec un message
 * prérempli dans la langue de la page. `null` tant que `site.contact.whatsapp` est vide : les
 * blocs WhatsApp restent alors masqués.
 */
export function whatsappHref(message?: string): string | null {
  const number = site.contact.whatsapp.replace(/[^0-9]/g, "");
  if (!number) return null;
  return message ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : `https://wa.me/${number}`;
}
