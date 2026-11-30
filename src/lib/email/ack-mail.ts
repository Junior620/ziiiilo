import { site } from "@/config/site";
import type fr from "@/content/fr.json";
import {
  button,
  buttons,
  C,
  escape,
  eyebrow,
  FONT,
  frame,
  inlineList,
  link,
  paragraph,
  referenceBox,
  rows,
  sectionTitle,
} from "./layout";
import { firstName } from "./request-mail";

/**
 * Accusé de réception envoyé au prospect, dans la langue de la page d'envoi.
 *
 * Le formulaire étant public, n'importe qui peut saisir l'adresse d'un tiers : l'e-mail ne
 * reprend donc aucun texte libre (ni message, ni entreprise, ni outils), seulement le prénom
 * tronqué et les choix fermés du formulaire. Il ne peut pas servir à relayer du contenu.
 */
export type AckTexts = (typeof fr)["contact"]["ack"];

export type AckMail = {
  locale: "fr" | "en";
  reference: string;
  name: string;
  /** Texte de confirmation du formulaire (`contact.success.text` ou `ia.form.success.text`). */
  intro: string;
  chipsLabel: string;
  chips: string[];
  texts: AckTexts;
};

const fill = (s: string, values: Record<string, string>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");

function sentAt(locale: "fr" | "en", pattern: string, date = new Date()) {
  const tag = locale === "en" ? "en-GB" : "fr-FR";
  const day = new Intl.DateTimeFormat(tag, {
    timeZone: "Africa/Douala",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  const time = new Intl.DateTimeFormat(tag, {
    timeZone: "Africa/Douala",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
  return fill(pattern, { day, time });
}

export function buildAckMail(m: AckMail) {
  const t = m.texts;
  const name = firstName(m.name).slice(0, 40);
  const subject = fill(t.subject, { reference: m.reference });
  const work = `${site.url}${m.locale === "en" ? "/en/work" : "/realisations"}`;
  const date = sentAt(m.locale, t.sentAt);
  const { email, phone, phoneHref } = site.contact;
  const sep = m.locale === "en" ? ": " : " : ";

  const contactRows: [string, string][] = [
    ...(phone ? [[t.phoneLabel, link(phoneHref, phone)] as [string, string]] : []),
    ...(email ? [[t.emailLabel, link(`mailto:${email}`, email)] as [string, string]] : []),
  ];

  const body = [
    eyebrow(t.eyebrow),
    `<tr><td style="padding-top:8px;font-family:${FONT};font-size:24px;font-weight:700;line-height:31px;color:${C.text}">${escape(fill(t.title, { name }))}</td></tr>`,
    paragraph(escape(m.intro), `color:${C.textSecondary}`),
    referenceBox(t.referenceLabel, m.reference, t.referenceHelp),
    sectionTitle(t.recapTitle),
    rows([
      [m.chipsLabel, inlineList(m.chips)],
      [t.sentLabel, escape(date)],
    ]),
    paragraph(escape(t.replyHint), "padding-top:24px"),
    buttons(button(work, t.cta, false)),
    ...(contactRows.length ? [sectionTitle(t.contactTitle), rows(contactRows)] : []),
    paragraph(escape(t.signature), "padding-top:28px;font-weight:600"),
  ].join("\n");

  const html = frame({
    lang: m.locale,
    title: subject,
    preheader: fill(t.preheader, { reference: m.reference }),
    headerRight: escape(t.header),
    body,
    footer: `${escape(t.footer)}<br>ZIIIILO · ${escape(site.contact.address)}`,
  });

  const text = [
    fill(t.title, { name }),
    "",
    m.intro,
    "",
    `${t.referenceLabel}${sep}${m.reference}`,
    t.referenceHelp,
    "",
    `${m.chipsLabel}${sep}${m.chips.join(", ")}`,
    `${t.sentLabel}${sep}${date}`,
    "",
    t.replyHint,
    "",
    ...(phone ? [`${t.phoneLabel}${sep}${phone}`] : []),
    ...(email ? [`${t.emailLabel}${sep}${email}`] : []),
    "",
    t.signature,
    "",
    t.footer,
  ].join("\n");

  return { subject, html, text };
}
