import { site } from "@/config/site";

/**
 * Mise en page commune des e-mails envoyés par Resend (notification interne et accusé de
 * réception). Tableaux et styles en ligne : les messageries (Outlook, Gmail, Apple Mail)
 * ignorent les feuilles de style externes et les variables CSS.
 *
 * Les couleurs sont donc des valeurs littérales, recopiées des primitives de
 * src/styles/tokens.css (nom du token en commentaire) : à garder alignées si la charte change.
 */
export const C = {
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
  mutedDark: "#b6c1d2", // --primitive-gray-300 (textes secondaires en mode sombre)
  border: "#e7ecf3", // --primitive-gray-100
  subtle: "#f8fafd", // --primitive-gray-25
  white: "#ffffff",
};

export const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

export function link(href: string, label: string) {
  return `<a href="${escape(href)}" style="color:${C.primary};text-decoration:none">${escape(label)}</a>`;
}

/**
 * Bouton « à l'épreuve d'Outlook » : fond et marges portés par la cellule (Outlook ignore le
 * padding des liens, qui ressemblerait sinon à du texte sélectionné). Primaire = fond plein.
 */
export function button(href: string, label: string, primary: boolean) {
  const bg = primary ? C.primary : C.white;
  const color = primary ? C.white : C.primary;
  return `<td style="padding:0 8px 8px 0"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${bg}" style="background:${bg};border:1px solid ${C.primary};border-radius:999px;padding:12px 22px;mso-padding-alt:12px 22px"><a href="${escape(href)}" style="display:block;color:${color};font-family:${FONT};font-size:15px;font-weight:700;line-height:20px;text-decoration:none">${escape(label)}</a></td></tr></table></td>`;
}

export function buttons(...cells: string[]) {
  return `<tr><td style="padding-top:16px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${cells.join("")}</tr></table></td></tr>`;
}

export function eyebrow(label: string) {
  return `<tr><td style="font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.primaryText}">${escape(label)}</td></tr>`;
}

/** Titre de section : texte normal et gras, filet coloré à gauche, pour hiérarchiser sans crier. */
export function sectionTitle(label: string) {
  return `<tr><td style="padding:28px 0 10px;font-family:${FONT};font-size:16px;font-weight:700;line-height:22px;color:${C.text}"><span style="border-left:3px solid ${C.primary};padding-left:10px">${escape(label)}</span></td></tr>`;
}

export function paragraph(html: string, extra = "") {
  return `<tr><td style="padding-top:12px;font-family:${FONT};font-size:15px;line-height:24px;color:${C.text};${extra}">${html}</td></tr>`;
}

/** Liste libellé / valeur sans traits : libellé discret, valeur en gras. `valueHtml` déjà échappé. */
export function rows(items: [string, string][]) {
  const row = ([label, valueHtml]: [string, string]) =>
    `<tr><td class="lbl muted" width="140" valign="top" style="padding:6px 12px 6px 0;font-family:${FONT};font-size:14px;line-height:21px;color:${C.textMuted}">${escape(label)}</td><td class="val" valign="top" style="padding:6px 0;word-break:break-word;font-family:${FONT};font-size:15px;font-weight:600;line-height:21px;color:${C.text}">${valueHtml}</td></tr>`;
  return `<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${items.map(row).join("")}</table></td></tr>`;
}

/** Choix multiples sur une ligne : « Site web · Application mobile » (lisible partout, Outlook compris). */
export const inlineList = (labels: string[]) =>
  labels.map(escape).join(` <span style="color:${C.textMuted}">·</span> `);

/** Encadré de la référence : police à chasse fixe pour éviter les confusions de caractères. */
export function referenceBox(label: string, reference: string, help?: string) {
  const line = (html: string, style: string) => `<tr><td style="${style}">${html}</td></tr>`;
  return `<tr><td style="padding-top:22px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${C.primarySoft}" style="background:${C.primarySoft};border-radius:12px;padding:16px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${line(escape(label), `font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.primaryText}`)}
${line(escape(reference), `padding-top:4px;font-family:Consolas,'SFMono-Regular',Menlo,monospace;font-size:22px;font-weight:700;letter-spacing:1px;line-height:30px;color:${C.header}`)}
${help ? line(escape(help), `padding-top:4px;font-family:${FONT};font-size:13px;line-height:19px;color:${C.textSecondary}`) : ""}
</table></td></tr></table></td></tr>`;
}

/** Texte libre du prospect : retours à la ligne convertis en <br> (Outlook ignore pre-wrap). */
export function messageBox(text: string) {
  const html = escape(text.trim()).replace(/\r?\n/g, "<br>");
  return `<tr><td bgcolor="${C.subtle}" style="background:${C.subtle};border-left:4px solid ${C.orange};border-radius:0 8px 8px 0;padding:18px 20px;font-family:${FONT};font-size:16px;line-height:25px;color:${C.text}">${html}</td></tr>`;
}

/**
 * Cadre complet : en-tête bleu nuit (logo blanc publié sur le site, jamais recoloré), filet
 * orange, violet et cyan, carte blanche (`body` : lignes de tableau), pied de page.
 */
export function frame(o: {
  lang: string;
  title: string;
  preheader: string;
  headerRight: string;
  body: string;
  footer: string;
}) {
  return `<!DOCTYPE html>
<html lang="${o.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escape(o.title)}</title>
<style>
/* Téléphone : cadre extérieur réduit, libellé au-dessus de la valeur (une seule colonne). */
@media (max-width:480px){
.outer{padding:8px 4px!important}
.pad{padding-left:18px!important;padding-right:18px!important}
.lbl,.val{display:block!important;width:auto!important}
.lbl{padding:10px 0 0!important}
.val{padding:2px 0 6px!important}
}
/* Mode sombre d'Outlook (attribut data-ogsc) : textes secondaires éclaircis pour rester lisibles. */
[data-ogsc] .muted{color:${C.mutedDark}!important}
</style>
</head>
<body style="margin:0;padding:0;background:${C.page}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escape(o.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page}">
<tr><td class="outer" align="center" style="padding:32px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">

<tr><td class="pad" style="background:${C.header};border-radius:16px 16px 0 0;padding:16px 32px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle"><a href="${site.url}"><img src="${site.url}/brand/ziiiilo-logo-blanc-2536px.png" width="100" height="50" alt="ZIIIILO" style="display:block;border:0;width:100px;height:50px"></a></td>
<td valign="middle" align="right" style="font-family:${FONT};font-size:14px;font-weight:600;color:${C.white}">${o.headerRight}</td>
</tr></table>
</td></tr>

<tr><td style="font-size:0;line-height:0;height:4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="33%" height="4" style="background:${C.orange}"></td><td width="34%" height="4" style="background:${C.violet}"></td><td width="33%" height="4" style="background:${C.cyan}"></td>
</tr></table></td></tr>

<tr><td class="pad" style="background:${C.card};padding:32px;border-radius:0 0 16px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${o.body}
</table>
</td></tr>

<tr><td class="pad muted" style="padding:20px 32px 0;font-family:${FONT};font-size:12px;line-height:18px;color:${C.textMuted};text-align:center">
${o.footer}
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}
