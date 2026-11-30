import { site } from "@/config/site";

/**
 * E-mail interne « Nouvelle demande » (formulaire de contact et formulaire Projet IA), envoyé
 * à ZIIIILO par Resend. Gabarit en tableaux et styles en ligne : les messageries (Outlook,
 * Gmail, Apple Mail) ignorent les feuilles de style et les variables CSS.
 *
 * Les couleurs sont donc des valeurs littérales, recopiées des primitives de
 * src/styles/tokens.css (nom du token en commentaire) : à garder alignées si la charte change.
 */
const C = {
  page: "#f2f5fa", // --primitive-gray-50
  card: "#ffffff", // --primitive-gray-0
  header: "#06123f", // --primitive-navy-900 (--color-secondary-dark)
  primary: "#0e74b0", // --primitive-blue-600 (--color-primary-default)
  primaryText: "#0a5e91", // --primitive-blue-700
  primarySoft: "#e3f3fb", // --primitive-blue-100
  orange: "#f7ad28", // --primitive-orange-500 (--color-accent-orange)
  violet: "#641b62", // --primitive-violet-600 (--color-accent-violet)
  cyan: "#2ebce4", // --primitive-cyan-400 (--color-accent-cyan)
  cyanSoft: "#6fd3ee", // --primitive-cyan-300
  text: "#0b1630", // --primitive-gray-900 (--color-text-primary)
  textSecondary: "#4a5670", // --primitive-gray-600
  textMuted: "#5f6c86", // --primitive-gray-500
  border: "#e7ecf3", // --primitive-gray-100
  subtle: "#f8fafd", // --primitive-gray-25
  white: "#ffffff",
};

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export type RequestMail = {
  kind: "contact" | "ia";
  locale: "fr" | "en";
  subject: string;
  person: { name: string; company?: string; email: string; phone?: string };
  /** Libellés des champs de contact (repris du formulaire). */
  labels: { email: string; phone: string };
  /** Types de projet ou besoin, affichés en pastilles. */
  chipsLabel: string;
  chips: string[];
  /** Autres réponses (secteur, outils, budget, délai) ; les vides sont omises. */
  details: [string, string | undefined][];
  messageLabel: string;
  message: string;
};

const PAGES = {
  contact: { fr: "/contact", en: "/en/contact" },
  ia: { fr: "/services/ia-automatisation", en: "/en/services/ai-automation" },
} as const;

/** Date d'envoi à l'heure de Douala : « lundi 30 novembre 2026 à 10:29 ». */
function sentAt(date = new Date()) {
  const day = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Douala",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  const time = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Douala",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
  return `${day} à ${time}`;
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

function button(href: string, label: string, primary: boolean) {
  const bg = primary ? C.primary : C.white;
  const color = primary ? C.white : C.primary;
  return `<td style="padding:0 8px 8px 0"><a href="${escape(href)}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:${bg};border:1px solid ${C.primary};color:${color};font-family:${FONT};font-size:15px;font-weight:600;line-height:20px;text-decoration:none">${escape(label)}</a></td>`;
}

function sectionTitle(label: string) {
  return `<tr><td style="padding:28px 0 10px;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.primaryText}">${escape(label)}</td></tr>`;
}

function row(label: string, valueHtml: string) {
  return `<tr><td class="lbl" width="150" valign="top" style="padding:10px 12px 10px 0;border-top:1px solid ${C.border};font-family:${FONT};font-size:14px;line-height:20px;color:${C.textMuted}">${escape(label)}</td><td valign="top" style="padding:10px 0;border-top:1px solid ${C.border};font-family:${FONT};font-size:15px;line-height:20px;color:${C.text}">${valueHtml}</td></tr>`;
}

export function buildRequestMail(m: RequestMail) {
  const { person } = m;
  const page = `${site.url}${PAGES[m.kind][m.locale]}`;
  const date = sentAt();
  const origin = m.kind === "ia" ? "Formulaire Projet IA" : "Formulaire de contact";
  const replyHref = `mailto:${person.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`;
  const details = m.details.filter((d): d is [string, string] => !!d[1]?.trim());
  const preheader = `${m.chips.join(", ")} · ${person.company || person.name}`;

  const link = (href: string, label: string) =>
    `<a href="${escape(href)}" style="color:${C.primary};text-decoration:none">${escape(label)}</a>`;

  const chips = m.chips
    .map(
      (c) =>
        `<span style="display:inline-block;margin:0 6px 6px 0;padding:5px 12px;border-radius:12px;background:${C.primarySoft};color:${C.primaryText};font-family:${FONT};font-size:13px;font-weight:600;line-height:18px">${escape(c)}</span>`,
    )
    .join("");

  const badge = (label: string, bg: string, color: string) =>
    `<span style="display:inline-block;margin-left:6px;padding:4px 10px;border-radius:999px;background:${bg};color:${color};font-family:${FONT};font-size:12px;font-weight:700;line-height:16px">${escape(label)}</span>`;

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<style>
@media (max-width:480px){.pad{padding-left:20px!important;padding-right:20px!important}.lbl{width:110px!important}}
</style>
<title>${escape(m.subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.page}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escape(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page}">
<tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">

<tr><td class="pad" style="background:${C.header};border-radius:16px 16px 0 0;padding:22px 32px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle"><img src="${site.url}/brand/ziiiilo-logo-blanc-2536px.png" width="120" height="60" alt="ZIIIILO" style="display:block;border:0;width:120px;height:60px"></td>
<td valign="middle" align="right" style="font-family:${FONT};font-size:13px;color:${C.cyanSoft}">${escape(origin)}${m.locale === "en" ? badge("EN", C.orange, C.header) : ""}</td>
</tr></table>
</td></tr>

<tr><td style="font-size:0;line-height:0;height:4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="33%" height="4" style="background:${C.orange}"></td><td width="34%" height="4" style="background:${C.violet}"></td><td width="33%" height="4" style="background:${C.cyan}"></td>
</tr></table></td></tr>

<tr><td class="pad" style="background:${C.card};padding:32px;border-radius:0 0 16px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">

<tr><td style="font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.primaryText}">Nouvelle demande</td></tr>
<tr><td style="padding-top:8px;font-family:${FONT};font-size:26px;font-weight:700;line-height:32px;color:${C.text}">${escape(person.name)}</td></tr>
${person.company ? `<tr><td style="padding-top:4px;font-family:${FONT};font-size:16px;line-height:22px;color:${C.textSecondary}">${escape(person.company)}</td></tr>` : ""}
<tr><td style="padding-top:6px;font-family:${FONT};font-size:13px;line-height:18px;color:${C.textMuted}">Reçue le ${escape(date)}</td></tr>

<tr><td style="padding-top:22px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
${button(replyHref, `Répondre à ${firstName(person.name)}`, true)}
${person.phone ? button(`tel:${person.phone.replace(/[^\d+]/g, "")}`, "Appeler", false) : ""}
</tr></table>
</td></tr>

${sectionTitle("Coordonnées")}
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${row(m.labels.email, link(`mailto:${person.email}`, person.email))}
${person.phone ? row(m.labels.phone, link(`tel:${person.phone.replace(/[^\d+]/g, "")}`, person.phone)) : ""}
</table></td></tr>

${sectionTitle("Le projet")}
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${row(m.chipsLabel, chips)}
${details.map(([k, v]) => row(k, escape(v))).join("\n")}
</table></td></tr>

${sectionTitle(m.messageLabel)}
<tr><td style="background:${C.subtle};border-left:4px solid ${C.orange};border-radius:0 8px 8px 0;padding:18px 20px;font-family:${FONT};font-size:15px;line-height:24px;color:${C.text};white-space:pre-wrap">${escape(m.message)}</td></tr>

</table>
</td></tr>

<tr><td class="pad" style="padding:20px 32px 0;font-family:${FONT};font-size:12px;line-height:18px;color:${C.textMuted};text-align:center">
Demande envoyée depuis ${link(page, page.replace(/^https:\/\//, ""))}.<br>
« Répondre » écrit directement à ${escape(person.email)}.<br>
ZIIIILO · Douala, Cameroun
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    `NOUVELLE DEMANDE · ${origin}${m.locale === "en" ? " [EN]" : ""}`,
    `Reçue le ${date}`,
    "",
    person.name,
    ...(person.company ? [person.company] : []),
    `${m.labels.email} : ${person.email}`,
    ...(person.phone ? [`${m.labels.phone} : ${person.phone}`] : []),
    "",
    `${m.chipsLabel} : ${m.chips.join(", ")}`,
    ...details.map(([k, v]) => `${k} : ${v}`),
    "",
    `${m.messageLabel} :`,
    m.message,
    "",
    `Envoyée depuis ${page}`,
  ].join("\n");

  return { subject: m.subject, html, text };
}
