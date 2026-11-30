"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Database, Lightbulb, Plus, Puzzle, Smartphone, Sparkles, Zap, type LucideIcon } from "lucide-react";
import { useLocale } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { RequestReceipt, type Receipt } from "@/components/sections/contact/RequestReceipt";
import { Button } from "@/components/ui/Button";
import { Checkbox, ChoiceCard, FieldGroup, Select, TextArea, TextField } from "@/components/ui/Form";
import { Alert } from "@/components/ui/Misc";
import { site } from "@/config/site";
import {
  IA_NEEDS,
  IA_PRESELECT_EVENT,
  IA_SECTORS,
  type IaNeed,
  type IaPreselect,
  type IaSector,
} from "@/data/ia";
import { Link } from "@/i18n/navigation";
import {
  hasBudgets,
  hasTimelines,
  IA_PROJECT_TYPE,
  iaProjectSchema,
  type IaProjectData,
  type IaProjectInput,
} from "@/lib/contact";

const NEED_ICONS: Record<IaNeed, LucideIcon> = {
  automate: Zap,
  integrate: Puzzle,
  assistant: Sparkles,
  data: Database,
  app: Smartphone,
  unsure: Lightbulb,
  other: Plus,
};

type Labeled = { label: string; placeholder: string };
export type IaFormTexts = {
  title: string;
  intro: string;
  optional: string;
  name: Labeled;
  company: Labeled;
  email: Labeled;
  phone: Labeled;
  sector: Labeled;
  need: { legend: string; options: Record<IaNeed, string> };
  tools: Labeled;
  description: Labeled & { help: string };
  budget: Labeled;
  timeline: Labeled;
  consent: { before: string; link: string; after: string };
  honeypot: string;
  submit: string;
  sending: string;
  errors: Record<
    | "summaryTitle"
    | "summaryText"
    | "name"
    | "email"
    | "phone"
    | "sector"
    | "need"
    | "description"
    | "timeline"
    | "consent"
    | "network"
    | "rateLimit",
    string
  >;
  success: { title: string; text: string; cta: string; reference: string; ack: string };
};

type ErrorKey = "name" | "email" | "phone" | "sector" | "need" | "description" | "timeline" | "consent";
type SendError = "network" | "rateLimit" | null;

const EMPTY = {
  type: IA_PROJECT_TYPE,
  name: "",
  company: "",
  email: "",
  phone: "",
  sector: "" as IaSector,
  need: undefined as unknown as IaNeed,
  tools: "",
  description: "",
  budget: "",
  timeline: "",
  consent: false as unknown as true,
  website: "",
} satisfies IaProjectInput;

/**
 * Formulaire/Projet IA (521:1132) : états Normal, Erreur, Chargement, Confirmation. Même
 * mécanique que le formulaire de contact (react-hook-form + zod, résumé d'erreurs, focus sur
 * le premier champ fautif, saisie conservée en cas d'échec), envoyé à `/api/contact` avec
 * `type: "projet-ia"`. Les boutons de la page présélectionnent le besoin ou le secteur.
 */
export function IaProjectForm({ texts, sectors }: { texts: IaFormTexts; sectors: Record<IaSector, string> }) {
  const locale = useLocale();
  const uid = useId();
  const [attempt, setAttempt] = useState(0);
  const [sendError, setSendError] = useState<SendError>(null);
  const [success, setSuccess] = useState(false);
  const [receipt, setReceipt] = useState<Receipt>({});
  const successTitle = useRef<HTMLHeadingElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<IaProjectInput, unknown, IaProjectData>({
    resolver: zodResolver(iaProjectSchema),
    mode: "onTouched",
    defaultValues: EMPTY,
  });

  // Présélection depuis une solution, un profil ou un secteur de la page.
  useEffect(() => {
    const onPreselect = (e: Event) => {
      const { need, sector } = (e as CustomEvent<IaPreselect>).detail ?? {};
      const opts = { shouldValidate: submitCount > 0, shouldDirty: true };
      if (need) setValue("need", need, opts);
      if (sector) setValue("sector", sector, opts);
      setSuccess(false);
    };
    window.addEventListener(IA_PRESELECT_EVENT, onPreselect);
    return () => window.removeEventListener(IA_PRESELECT_EVENT, onPreselect);
  }, [setValue, submitCount]);

  useEffect(() => {
    if (success) successTitle.current?.focus();
  }, [success]);

  const hasErrors = Object.keys(errors).length > 0;
  const err = (key: ErrorKey) => (errors[key] ? texts.errors[key] : undefined);
  const shake = attempt;

  const onSubmit = async (data: IaProjectData) => {
    setSendError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, locale }),
      });
      if (res.ok) {
        setReceipt(((await res.json().catch(() => ({}))) as Receipt) ?? {});
        reset(EMPTY);
        setSuccess(true);
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: string; fields?: string[] };
      if (res.status === 400 && body.fields?.length) {
        body.fields.forEach((field, i) =>
          setError(field as ErrorKey, { type: "server" }, { shouldFocus: i === 0 }),
        );
        setAttempt((n) => n + 1);
        return;
      }
      setSendError(res.status === 429 ? "rateLimit" : "network");
    } catch {
      setSendError("network");
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center gap-16 py-24 text-center" aria-live="polite">
        <span
          aria-hidden
          className="flex size-72 items-center justify-center rounded-full bg-success-subtle text-success-default"
        >
          <svg viewBox="0 0 24 24" className="size-36" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12.5l4.5 4.5L19 7.5" className="success-check" />
          </svg>
        </span>
        <h3 ref={successTitle} tabIndex={-1} className="text-text-primary outline-none text-h3">
          {texts.success.title}
        </h3>
        <p className="max-w-[28rem] text-text-secondary text-body-m">{texts.success.text}</p>
        <RequestReceipt receipt={receipt} template={texts.success.reference} ackText={texts.success.ack} />
        <Button href="/realisations" variant="secondary">
          {texts.success.cta}
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit, () => setAttempt((n) => n + 1))}
      aria-labelledby={`${uid}-title`}
      className="flex flex-col gap-20 tablet:gap-24"
    >
      <div className="flex flex-col gap-8">
        <h3 id={`${uid}-title`} className="text-text-primary text-h3">
          {texts.title}
        </h3>
        <p className="text-text-secondary text-body-s">{texts.intro}</p>
      </div>

      {hasErrors && submitCount > 0 && (
        <Alert tone="error" role="alert" title={texts.errors.summaryTitle}>
          {texts.errors.summaryText}
        </Alert>
      )}

      <input type="hidden" {...register("type")} />

      <div className="grid gap-20 tablet:grid-cols-2">
        <TextField
          label={texts.name.label}
          placeholder={texts.name.placeholder}
          autoComplete="name"
          error={err("name")}
          shakeKey={shake}
          {...register("name")}
        />
        <TextField
          label={texts.company.label}
          optional
          optionalLabel={texts.optional}
          placeholder={texts.company.placeholder}
          autoComplete="organization"
          {...register("company")}
        />
        <TextField
          type="email"
          label={texts.email.label}
          placeholder={texts.email.placeholder}
          autoComplete="email"
          inputMode="email"
          error={err("email")}
          shakeKey={shake}
          {...register("email")}
        />
        <TextField
          type="tel"
          label={texts.phone.label}
          optional
          optionalLabel={texts.optional}
          placeholder={texts.phone.placeholder}
          autoComplete="tel"
          error={err("phone")}
          shakeKey={shake}
          {...register("phone")}
        />
      </div>

      <Select
        label={texts.sector.label}
        placeholder={texts.sector.placeholder}
        options={IA_SECTORS.map((s) => ({ value: s, label: sectors[s] }))}
        error={err("sector")}
        shakeKey={shake}
        {...register("sector")}
      />

      <FieldGroup id={`${uid}-need`} legend={texts.need.legend} error={err("need")} shakeKey={shake}>
        <div className="grid gap-8 tablet:grid-cols-2 tablet:gap-12">
          {IA_NEEDS.map((need) => (
            <ChoiceCard
              key={need}
              type="radio"
              value={need}
              icon={NEED_ICONS[need]}
              label={texts.need.options[need]}
              className="h-auto min-h-60 py-10"
              {...register("need")}
            />
          ))}
        </div>
      </FieldGroup>

      <TextField
        label={texts.tools.label}
        optional
        optionalLabel={texts.optional}
        placeholder={texts.tools.placeholder}
        {...register("tools")}
      />

      <TextArea
        label={texts.description.label}
        placeholder={texts.description.placeholder}
        help={texts.description.help}
        rows={4}
        error={err("description")}
        shakeKey={shake}
        {...register("description")}
      />

      {(hasBudgets || hasTimelines) && (
        <div className="grid gap-20 tablet:grid-cols-2">
          {hasBudgets && (
            <Select
              label={texts.budget.label}
              optional
              optionalLabel={texts.optional}
              placeholder={texts.budget.placeholder}
              options={site.form.budgets.map((b) => ({ value: b, label: b }))}
              {...register("budget")}
            />
          )}
          {hasTimelines && (
            <Select
              label={texts.timeline.label}
              optional
              optionalLabel={texts.optional}
              placeholder={texts.timeline.placeholder}
              options={site.form.timelines.map((d) => ({ value: d, label: d }))}
              {...register("timeline")}
            />
          )}
        </div>
      )}

      {/* Champ piège : hors écran, ignoré par les lecteurs d'écran et la navigation clavier. */}
      <div aria-hidden className="absolute -left-[625rem] size-1 overflow-hidden">
        <label>
          {texts.honeypot}
          <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>

      <Checkbox
        label={
          <>
            {texts.consent.before}
            <Link href="/confidentialite" className="text-text-link underline underline-offset-2">
              {texts.consent.link}
            </Link>
            {texts.consent.after}
          </>
        }
        error={err("consent")}
        shakeKey={shake}
        {...register("consent")}
      />

      {sendError && (
        <Alert tone="error" role="alert" title={texts.errors.summaryTitle}>
          {texts.errors[sendError].replace("{email}", site.contact.email)}
        </Alert>
      )}

      <Button type="submit" block loading={isSubmitting} disabled={isSubmitting}>
        {isSubmitting ? texts.sending : texts.submit}
      </Button>
    </form>
  );
}
