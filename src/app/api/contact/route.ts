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
import { buildRequestMail } from "@/lib/email/request-mail";

type Locale = "fr" | "en";

/**
 * POST /api/contact : envoi du formulaire de contact (docs/DESIGN.md §9).
 * Validation zod (même schéma que le formulaire), champ piège, limite de débit (Upstash Redis
 * si configuré, sinon mémoire du serveur), envoi via Resend (RESEND_API_KEY, CONTACT_TO_EMAIL,
 * CONTACT_FROM_EMAIL). Le formulaire Projet IA de /services/ia-automatisation envoie
 * `type: "projet-ia"` (schéma `iaProjectSchema` : secteur, besoin, outils).
 * Réponses : 200 { ok } · 400 { error: "invalid", fields } · 429 · 503 · 502.
 */

const WINDOW_S = 600;
const MAX_PER_WINDOW = 5;
const memory = new Map<string, { count: number; reset: number }>();

async function isRateLimited(ip: string): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const key = `contact:${ip}`;
  if (url && token) {
    try {
      const res = await fetch(`${url}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify([
          ["INCR", key],
          ["EXPIRE", key, String(WINDOW_S), "NX"],
        ]),
        cache: "no-store",
      });
      const [incr] = (await res.json()) as [{ result: number }];
      return incr.result > MAX_PER_WINDOW;
    } catch {
      // Redis indisponible : on retombe sur la limite en mémoire.
    }
  }
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.reset < now) {
    memory.set(key, { count: 1, reset: now + WINDOW_S * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

const labels = fr.contact.form;

/** Langue de la page d'envoi : une demande venue de /en appelle une réponse en anglais. */
const tagOf = (locale: Locale) => (locale === "en" ? " [EN]" : "");

function render(data: ContactData, locale: Locale) {
  return buildRequestMail({
    kind: "contact",
    locale,
    subject: `Nouvelle demande de projet${tagOf(locale)} : ${data.name}`,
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
}

const ia = fr.ia;

function renderIa(data: IaProjectData, locale: Locale) {
  return buildRequestMail({
    kind: "ia",
    locale,
    subject: `Nouvelle demande Projet IA${tagOf(locale)} : ${data.name}`,
    person: data,
    labels: { email: ia.form.email.label, phone: ia.form.phone.label },
    chipsLabel: ia.form.need.legend,
    chips: [ia.form.need.options[data.need]],
    details: [
      [ia.form.sector.label, ia.sectors.items[data.sector].label],
      [ia.form.tools.label, data.tools],
      [ia.form.budget.label, data.budget],
      [ia.form.timeline.label, data.timeline],
    ],
    messageLabel: ia.form.description.label,
    message: data.description,
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  // Champ piège rempli : réponse identique à un succès, rien n'est envoyé.
  if (typeof body === "object" && body && "website" in body && (body as { website?: string }).website) {
    return Response.json({ ok: true });
  }

  const isIa = (body as { type?: unknown } | null)?.type === IA_PROJECT_TYPE;
  const parsed = isIa ? iaProjectSchema.safeParse(body) : contactSchema.safeParse(body);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    return Response.json({ error: "invalid", fields }, { status: 400 });
  }

  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local";
  if (await isRateLimited(ip)) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL || site.contact.email;
  const locale: Locale = (body as { locale?: unknown }).locale === "en" ? "en" : "fr";
  const message = isIa
    ? renderIa(parsed.data as IaProjectData, locale)
    : render(parsed.data as ContactData, locale);

  if (!apiKey || !from) {
    if (process.env.NODE_ENV !== "production" || process.env.CONTACT_SIMULATE === "1") {
      // Développement et tests (CONTACT_SIMULATE=1) sans service d'e-mail : demande journalisée.
      console.info("[contact] Envoi simulé (RESEND_API_KEY / CONTACT_FROM_EMAIL absents)\n" + message.text);
      return Response.json({ ok: true, simulated: true });
    }
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to,
    replyTo: parsed.data.email,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });
  if (error) {
    console.error("[contact] Resend :", error.name);
    return Response.json({ error: "send_failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
