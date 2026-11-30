import { site } from "@/config/site";
import {
  button,
  buttons,
  C,
  escape,
  FONT,
  frame,
  inlineList,
  link,
  messageBox,
  rows,
  sectionTitle,
  telHref,
} from "./layout";

/**
 * Notification interne « Nouvelle demande » (formulaire de contact et formulaire Projet IA),
 * envoyée à ZIIIILO. Toujours en français ; la langue du prospect est signalée (badge EN).
 */
export type RequestMail = {
  kind: "contact" | "ia";
  locale: "fr" | "en";
  reference: string;
  person: { name: string; company?: string; email: string; phone?: string };
  /** Libellés des champs de contact (repris du formulaire). */
  labels: { email: string; phone: string };
  /** Types de projet ou besoin. */
  chipsLabel: string;
  chips: string[];
  /** Sujet court pour l'objet (besoin IA abrégé) ; par défaut, les choix du formulaire. */
  topic?: string;
  /** Autres réponses (secteur, outils, budget, délai) ; les vides sont omises. */
  details: [string, string | undefined][];
  messageLabel: string;
  message: string;
};

export const PAGES = {
  contact: { fr: "/contact", en: "/en/contact" },
  ia: { fr: "/services/ia-automatisation", en: "/en/services/ai-automation" },
} as const;

/** Date d'envoi à l'heure de Douala : « lundi 30 novembre 2026 à 10:29 ». */
export function sentAt(date = new Date()) {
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

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/**
 * Objet court, lisible sur téléphone et utile pour retrouver une demande : nature (et [EN] si
 * la réponse est attendue en anglais), sujet, entreprise (sinon nom), référence.
 * Ex. « [Projet IA] Intégration à un logiciel · Coopérative Exemple · ZL-261130-JN4T ».
 */
export function requestSubject(
  m: Pick<RequestMail, "kind" | "locale" | "person" | "chips" | "topic" | "reference">,
) {
  const kind = m.kind === "ia" ? "[Projet IA]" : "[Demande de projet]";
  const lang = m.locale === "en" ? "[EN]" : "";
  const who = m.person.company?.trim() || m.person.name;
  return `${kind}${lang} ${m.topic ?? m.chips.join(", ")} · ${who} · ${m.reference}`;
}

export function buildRequestMail(m: RequestMail) {
  const { person } = m;
  const subject = requestSubject(m);
  const page = `${site.url}${PAGES[m.kind][m.locale]}`;
  const date = sentAt();
  const origin = m.kind === "ia" ? "Nouvelle demande de projet IA" : "Nouvelle demande de projet";
  const replyHref = `mailto:${person.email}?subject=${encodeURIComponent(`Re: ${subject}`)}`;
  const details = m.details.filter((d): d is [string, string] => !!d[1]?.trim());
  const language = m.locale === "en" ? "Anglais" : "Français";
  const contact: [string, string][] = [
    ["Langue de réponse", language],
    [m.labels.email, link(`mailto:${person.email}`, person.email)],
  ];
  if (person.phone) contact.push([m.labels.phone, link(telHref(person.phone), person.phone)]);

  // Ordre de lecture : qui, son besoin, le projet, puis comment lui répondre.
  // La notification part avant l'accusé de réception : la référence est la même dans les deux.
  const body = [
    `<tr><td style="font-family:${FONT};font-size:26px;font-weight:700;line-height:32px;color:${C.text}">${escape(person.name)}</td></tr>`,
    person.company
      ? `<tr><td class="muted" style="padding-top:4px;font-family:${FONT};font-size:17px;font-weight:600;line-height:23px;color:${C.textSecondary}">${escape(person.company)}</td></tr>`
      : "",
    `<tr><td class="muted" style="padding-top:6px;font-family:${FONT};font-size:13px;line-height:18px;color:${C.textMuted}">Reçue le ${escape(date)} · Réf. <span style="font-family:Consolas,Menlo,monospace;font-weight:700;white-space:nowrap;color:${C.text}">${escape(m.reference)}</span></td></tr>`,
    sectionTitle("Son besoin"),
    messageBox(m.message),
    sectionTitle("Le projet"),
    rows([[m.chipsLabel, inlineList(m.chips)], ...details.map(([k, v]): [string, string] => [k, escape(v)])]),
    sectionTitle(`Répondre à ${firstName(person.name)}`),
    rows(contact),
    buttons(
      button(replyHref, "Répondre par e-mail", true),
      person.phone ? button(telHref(person.phone), "Appeler", false) : "",
    ),
  ];

  const html = frame({
    lang: "fr",
    title: subject,
    preheader: `${m.chips.join(", ")} · ${m.message.trim().slice(0, 90)}`,
    headerRight: escape(origin),
    body: body.join(""),
    footer: [
      `Demande envoyée depuis ${link(page, page.replace(/^https:\/\//, ""))}.`,
      `Le bouton « Répondre » de votre messagerie écrit directement à ${escape(person.email)}.`,
      "ZIIIILO · Douala, Cameroun",
    ].join("<br>"),
  });

  const lines = [
    origin.toUpperCase(),
    "",
    person.name,
    ...(person.company ? [person.company] : []),
    `Reçue le ${date} · Réf. ${m.reference}`,
    "",
    "SON BESOIN",
    m.message.trim(),
    "",
    "LE PROJET",
    `${m.chipsLabel} : ${m.chips.join(", ")}`,
    ...details.map(([k, v]) => `${k} : ${v}`),
    "",
    `RÉPONDRE À ${firstName(person.name).toUpperCase()}`,
    `Langue de réponse : ${language}`,
    `${m.labels.email} : ${person.email}`,
    ...(person.phone ? [`${m.labels.phone} : ${person.phone}`] : []),
    "",
    `Envoyée depuis ${page}`,
  ];

  return { subject, html, text: lines.join("\n") };
}
