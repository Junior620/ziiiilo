import { createHash } from "node:crypto";
import { Resend } from "resend";
import { site } from "@/config/site";
import {
  contactSchema,
  IA_PROJECT_TYPE,
  iaProjectSchema,
  type ContactData,
  type IaProjectData,
} from "@/lib/contact";
import fr from "@/content/fr.json";
import en from "@/content/en.json";
import { buildAckMail } from "@/lib/email/ack-mail";
import { newReference } from "@/lib/email/reference";
import { buildRequestMail } from "@/lib/email/request-mail";

type Locale = "fr" | "en";

/**
 * POST /api/contact : envoi du formulaire de contact (docs/DESIGN.md §9).
 * Validation zod (même schéma que le formulaire), champ piège, limite de débit (Upstash Redis
 * si configuré, sinon mémoire du serveur), envoi via Resend (RESEND_API_KEY, CONTACT_TO_EMAIL,
 * CONTACT_FROM_EMAIL). Le formulaire Projet IA de /services/ia-automatisation envoie
 * `type: "projet-ia"` (schéma `iaProjectSchema` : secteur, besoin, outils).
 * Chaque demande reçoit une référence (« ZL-261130-7K4Q ») : objet de la notification interne,
 * accusé de réception envoyé au prospect et confirmation à l'écran.
 * Réponses : 200 { ok, reference, ack } · 400 { error: "invalid", fields } · 413 · 429 · 503 · 502.
 */

/** Demandes par IP : 5 par 10 minutes. */
const IP_LIMIT = { windowS: 600, max: 5 };
/**
 * Accusés de réception : l'adresse est saisie librement, l'accusé pourrait donc viser un tiers.
 * 2 par adresse et par 24 h, 60 par 24 h au total (le quota gratuit de Resend est de 100 par jour,
 * notifications comprises). Au-delà, la demande est transmise sans accusé.
 */
const ACK_PER_ADDRESS = { windowS: 86_400, max: 2 };
const ACK_GLOBAL = { windowS: 86_400, max: 60 };
/** Corps JSON maximal : les champs les plus longs (5 000 + 500 caractères) tiennent largement. */
const MAX_BODY_BYTES = 32_000;
const memory = new Map<string, { count: number; reset: number }>();

/** Compte un passage sous `key` et dit si la limite est dépassée (Upstash, sinon mémoire). */
async function overLimit(key: string, { windowS, max }: { windowS: number; max: number }) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const res = await fetch(`${url}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify([
          ["INCR", key],
          ["EXPIRE", key, String(windowS), "NX"],
        ]),
        cache: "no-store",
      });
      const [incr] = (await res.json()) as [{ result: number }];
      return incr.result > max;
    } catch {
      // Redis indisponible : on retombe sur la limite en mémoire.
    }
  }
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.reset < now) {
    memory.set(key, { count: 1, reset: now + windowS * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}

const dictOf = (locale: Locale) => (locale === "en" ? en : fr);

/** Notification interne (en français) et accusé de réception (dans la langue du prospect). */
function render(data: ContactData, locale: Locale, reference: string) {
  const labels = fr.contact.form;
  const theirs = dictOf(locale).contact;
  const internal = buildRequestMail({
    kind: "contact",
    locale,
    reference,
    person: data,
    labels: { email: labels.email.label, phone: labels.phone.label },
    chipsLabel: labels.projectTypes.legend,
    chips: data.projectTypes.map((t) => labels.projectTypes.options[t]),
    details: [
      [labels.budget.label, data.budget],
      [labels.timeline.label, data.timeline],
    ],
    messageLabel: labels.message.label,
    message: data.message,
  });
  const ack = buildAckMail({
    locale,
    reference,
    intro: theirs.success.text,
    chipsLabel: theirs.form.projectTypes.legend,
    chips: data.projectTypes.map((t) => theirs.form.projectTypes.options[t]),
    texts: theirs.ack,
  });
  return { internal, ack };
}

function renderIa(data: IaProjectData, locale: Locale, reference: string) {
  const ia = fr.ia;
  const theirs = dictOf(locale);
  const internal = buildRequestMail({
    kind: "ia",
    locale,
    reference,
    person: data,
    labels: { email: ia.form.email.label, phone: ia.form.phone.label },
    chipsLabel: ia.form.need.legend,
    chips: [ia.form.need.options[data.need]],
    topic: ia.form.need.short[data.need],
    details: [
      [ia.form.sector.label, ia.sectors.items[data.sector].label],
      [ia.form.tools.label, data.tools],
      [ia.form.budget.label, data.budget],
      [ia.form.timeline.label, data.timeline],
    ],
    messageLabel: ia.form.description.label,
    message: data.description,
  });
  const ack = buildAckMail({
    locale,
    reference,
    intro: theirs.ia.form.success.text,
    chipsLabel: theirs.ia.form.need.legend,
    chips: [theirs.ia.form.need.options[data.need]],
    texts: theirs.contact.ack,
  });
  return { internal, ack };
}

/**
 * IP du visiteur fournie par Vercel (`x-real-ip`, `x-forwarded-for` réécrit par la plateforme).
 * Ne jamais lire `cf-connecting-ip` : Cloudflare ne relaie pas le trafic (DNS seul), cet en-tête
 * peut donc être écrit par n'importe qui et permettait de contourner la limite.
 */
function clientIp(request: Request) {
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

/** Empreinte de l'adresse : la limite par destinataire ne stocke jamais l'e-mail en clair. */
const fingerprint = (email: string) =>
  createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 32);

export async function POST(request: Request) {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return Response.json({ error: "too_large" }, { status: 413 });
  let body: unknown;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw) > MAX_BODY_BYTES) {
      return Response.json({ error: "too_large" }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  // Champ piège rempli : réponse identique à un succès, rien n'est envoyé.
  if (typeof body === "object" && body && "website" in body && (body as { website?: string }).website) {
    return Response.json({ ok: true, reference: newReference(), ack: false });
  }

  const isIa = (body as { type?: unknown } | null)?.type === IA_PROJECT_TYPE;
  const parsed = isIa ? iaProjectSchema.safeParse(body) : contactSchema.safeParse(body);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    return Response.json({ error: "invalid", fields }, { status: 400 });
  }

  if (await overLimit(`contact:${clientIp(request)}`, IP_LIMIT)) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL || site.contact.email;
  const locale: Locale = (body as { locale?: unknown }).locale === "en" ? "en" : "fr";
  const reference = newReference();
  const { internal, ack } = isIa
    ? renderIa(parsed.data as IaProjectData, locale, reference)
    : render(parsed.data as ContactData, locale, reference);

  // Tests (CONTACT_SIMULATE=1) : jamais d'envoi réel, même si .env.local contient la clé Resend.
  const simulate = process.env.CONTACT_SIMULATE === "1";
  if (simulate || !apiKey || !from) {
    if (simulate || process.env.NODE_ENV !== "production") {
      // Tests, ou développement sans service d'e-mail : demande journalisée.
      console.info(
        [
          "[contact] Envoi simulé (CONTACT_SIMULATE=1 ou RESEND_API_KEY / CONTACT_FROM_EMAIL absents)",
          internal.text,
          "--- Accusé de réception ---",
          ack.text,
        ].join("\n"),
      );
      return Response.json({ ok: true, simulated: true, reference, ack: false });
    }
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  const resend = new Resend(apiKey);
  // 1. Notification interne : sans elle, la demande serait perdue (échec = 502).
  const sent = await resend.emails.send({
    from,
    to,
    replyTo: parsed.data.email,
    subject: internal.subject,
    text: internal.text,
    html: internal.html,
  });
  if (sent.error) {
    console.error("[contact] Resend :", sent.error.name);
    return Response.json({ error: "send_failed" }, { status: 502 });
  }
  // 2. Accusé de réception au prospect, dans les limites ci-dessus : un échec ou un refus ne
  //    remet pas la demande en cause (elle est déjà transmise).
  const limited =
    (await overLimit(`ack:${fingerprint(parsed.data.email)}`, ACK_PER_ADDRESS)) ||
    (await overLimit("ack:global", ACK_GLOBAL));
  if (limited) {
    console.warn("[contact] Accusé de réception non envoyé : limite atteinte");
    return Response.json({ ok: true, reference, ack: false });
  }
  const acked = await resend.emails.send({
    from,
    to: parsed.data.email,
    replyTo: to,
    subject: ack.subject,
    text: ack.text,
    html: ack.html,
  });
  if (acked.error) console.error("[contact] Accusé de réception :", acked.error.name);
  return Response.json({ ok: true, reference, ack: !acked.error });
}
