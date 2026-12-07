import { ArrowLeft, ArrowRight, Check, Info, Mail, Phone, X } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Reveal } from "@/components/motion/text";
import { Button } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/IconTile";
import { Accordion } from "@/components/ui/Interactive";
import { site } from "@/config/site";
import {
  getIaRealisations,
  IA_ANCHORS,
  IA_METHOD_STEPS,
  IA_NOT_PROMISED,
  IA_PRINCIPLES,
  IA_PROFILES,
  IA_SECTORS,
  IA_SOLUTIONS,
  IA_TASKS,
  IA_TECH_FAMILIES,
  IA_USE_CASES,
  type IaSector,
} from "@/data/ia";
import { getRealisation } from "@/data/realisations";
import { Link } from "@/i18n/navigation";
import { CarouselControls } from "@/components/ui/CarouselControls";
import { cn } from "@/lib/cn";
import {
  PRINCIPLE_ICONS,
  PROFILE_ICONS,
  SOLUTION_ICONS,
  TASK_ICONS,
  TECH_ICONS,
  IA_USE_CASE_ICONS,
} from "./icons";
import { IaDemos } from "./IaDemos";
import { IaFormLink } from "./IaPreselect";
import { IaProjectForm, type IaFormTexts } from "./IaProjectForm";
import { IaSectorSelector } from "./IaSectorSelector";
import { BeforeAfter, IntegrationVisual } from "./IaVisuals";

/*
 * Sections de la page IA & Automatisation (Figma 508:32074 desktop, 523:26110 mobile ;
 * tablette = mobile élargi, grilles en 2 colonnes, docs/DESIGN.md §7 v3.2).
 */

const SECTION = "py-64 desktop:py-120";
const sectionDark = "bg-(image:--gradient-dark-section) text-text-inverse";

/* --- 02 · Le constat (510:198 / 523:26272) --- */
export async function IaConstat() {
  const t = await getTranslations("ia.constat");
  const short = t.raw("tasksShort") as Record<string, string>;
  return (
    <section aria-labelledby="ia-constat-title" className={SECTION}>
      <div className="container flex flex-col gap-32 desktop:gap-48">
        <div className="grid gap-24 desktop:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] desktop:items-end desktop:gap-64">
          <SectionHeader
            id="ia-constat-title"
            eyebrow={t("eyebrow")}
            title={t("title")}
            description={t("description")}
            descriptionShort={t("descriptionShort")}
          />
          <Reveal as="div" delay={300}>
            <p className="border-l-3 border-accent-orange pl-20 text-text-primary text-h5 tablet:text-h4">
              {t("quote")}
            </p>
          </Reveal>
        </div>
        <ul
          aria-label={t("tasksLabel")}
          className="grid grid-cols-2 gap-10 tablet:gap-16 desktop:grid-cols-5"
        >
          {IA_TASKS.map((task, i) => {
            const Icon = TASK_ICONS[task];
            return (
              <Reveal
                as="li"
                key={task}
                delay={(i % 5) * 60}
                className="flex flex-col gap-16 rounded-lg border border-border-default bg-background-subtle p-14 tablet:p-20"
              >
                <span
                  aria-hidden
                  className="flex size-36 items-center justify-center rounded-sm bg-primary-subtle text-primary-default"
                >
                  <Icon size={18} strokeWidth={1.75} />
                </span>
                <span className="text-text-primary text-body-s tablet:text-body-m">
                  {short[task] ? (
                    <>
                      <span className="tablet:hidden">{short[task]}</span>
                      <span className="max-tablet:hidden">{t(`tasks.${task}`)}</span>
                    </>
                  ) : (
                    t(`tasks.${task}`)
                  )}
                </span>
              </Reveal>
            );
          })}
        </ul>
        <BeforeAfter
          texts={{
            conceptual: t("conceptual"),
            before: t.raw("before"),
            after: t.raw("after"),
          }}
        />
      </div>
    </section>
  );
}

/* --- 03 · Pour qui ? (510:421 / 523:26433) --- */
export async function IaProfiles() {
  const t = await getTranslations("ia.profiles");
  return (
    <section aria-labelledby="ia-profiles-title" className={cn(SECTION, "bg-background-subtle")}>
      <div className="container flex flex-col gap-32 desktop:gap-48">
        <SectionHeader
          id="ia-profiles-title"
          align="center"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
          descriptionShort={t("descriptionShort")}
          className="max-tablet:mx-0 max-tablet:items-start max-tablet:text-left"
        />
        <ul className="grid gap-16 tablet:grid-cols-2 desktop:grid-cols-3 desktop:gap-24">
          {IA_PROFILES.map(({ id, need }, i) => {
            const { icon, tone } = PROFILE_ICONS[id];
            return (
              <Reveal
                as="li"
                key={id}
                delay={i * 80}
                className="flex flex-col gap-16 rounded-xl border border-border-default bg-surface-default p-24 shadow-xs tablet:max-desktop:last:col-span-2 desktop:p-32"
              >
                <IconTile icon={icon} tone={tone} />
                <h3 className="text-h4 text-text-primary">{t(`items.${id}.title`)}</h3>
                <p className="flex-1 text-text-secondary text-body-m">
                  <span className="tablet:hidden">{t(`items.${id}.textShort`)}</span>
                  <span className="max-tablet:hidden">{t(`items.${id}.text`)}</span>
                </p>
                <IaFormLink preselect={{ need }} variant="secondary" className="w-full tablet:w-fit">
                  {t(`items.${id}.cta`)}
                </IaFormLink>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/*
 * --- Cas d'usage (brief SEO du 30/11/2026, hors Figma), ancre #cas-usage ---
 * Quatre usages possibles rendus côté serveur (présents dans le HTML initial) : situation,
 * rôle de l'outil, ce qui reste sous contrôle humain, indicateurs à mesurer. Aucun chiffre.
 */
export async function IaUseCases() {
  const t = await getTranslations("ia.useCases");
  const labels = ["situation", "tool", "control", "measure"] as const;
  return (
    <section
      id={IA_ANCHORS.useCases}
      aria-labelledby="ia-use-cases-title"
      className={cn(SECTION, "scroll-mt-(--header-height)")}
    >
      <div className="container flex flex-col gap-32 desktop:gap-48">
        <SectionHeader
          id="ia-use-cases-title"
          align="center"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
          descriptionShort={t("descriptionShort")}
          className="max-tablet:mx-0 max-tablet:items-start max-tablet:text-left"
        />
        <ul className="grid gap-16 tablet:grid-cols-2 desktop:gap-24">
          {IA_USE_CASES.map((useCase, i) => {
            const { id, need } = useCase;
            const { icon, tone } = IA_USE_CASE_ICONS[id];
            const reference =
              "reference" in useCase && getRealisation(useCase.reference)?.published
                ? useCase.reference
                : null;
            return (
              <Reveal
                as="li"
                key={id}
                delay={(i % 2) * 80}
                className="flex flex-col gap-20 rounded-xl border border-border-default bg-surface-default p-24 shadow-xs desktop:p-32"
              >
                <div className="flex items-center gap-16">
                  <IconTile icon={icon} tone={tone} />
                  <h3 className="text-h4 text-text-primary">{t(`items.${id}.title`)}</h3>
                </div>
                <dl className="flex flex-1 flex-col gap-14">
                  {labels.map((label) => (
                    <div
                      key={label}
                      className={cn(
                        "flex flex-col gap-4",
                        label === "control" &&
                          "rounded-md border-l-4 border-success-default bg-success-subtle px-14 py-10",
                      )}
                    >
                      <dt className="text-text-primary text-label-m">{t(`labels.${label}`)}</dt>
                      <dd className="text-text-secondary text-body-s">{t(`items.${id}.${label}`)}</dd>
                    </div>
                  ))}
                </dl>
                {reference && (
                  <p className="flex flex-col gap-4 border-t border-border-default pt-14 text-body-s">
                    <span className="text-text-muted text-label-s">{t("labels.reference")}</span>
                    <Link
                      href={{ pathname: "/realisations/[slug]", params: { slug: reference } }}
                      className="inline-flex min-h-touch w-fit items-center gap-8 text-text-link hover:underline"
                    >
                      {t(`items.${id}.reference`)}
                      <ArrowRight aria-hidden size={16} strokeWidth={1.75} className="shrink-0" />
                    </Link>
                  </p>
                )}
                <IaFormLink preselect={{ need }} variant="secondary" className="w-full tablet:w-fit">
                  {t("cta")}
                </IaFormLink>
              </Reveal>
            );
          })}
        </ul>
        <p className="flex items-start gap-12 rounded-lg bg-background-subtle px-16 py-14 text-text-secondary text-body-s tablet:mx-auto tablet:max-w-[48rem]">
          <Info aria-hidden size={18} strokeWidth={1.75} className="mt-2 shrink-0 text-primary-default" />
          {t("note")}
        </p>
      </div>
    </section>
  );
}

/* --- 04 · Nos solutions (513:140 / 523:28038), ancre #solutions --- */
export async function IaSolutions() {
  const t = await getTranslations("ia.solutions");
  const integration = t.raw("integration.visual");
  return (
    <section
      id={IA_ANCHORS.solutions}
      aria-labelledby="ia-solutions-title"
      className={cn(SECTION, sectionDark, "scroll-mt-header")}
    >
      <div className="container flex flex-col gap-32 desktop:gap-48">
        <SectionHeader
          id="ia-solutions-title"
          theme="dark"
          align="center"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
          descriptionShort={t("descriptionShort")}
          className="max-tablet:mx-0 max-tablet:items-start max-tablet:text-left"
        />
        <div className="flex flex-col gap-16">
          {/* Mobile et tablette : carrousel aimanté de cartes de 320 px ; desktop : grille 4 × 2 */}
          <ul
            id="ia-solutions-liste"
            className="relative scrollbar-none flex snap-x snap-mandatory gap-16 overflow-x-auto max-desktop:-mx-(--container-gutter) max-desktop:scroll-px-(--container-gutter) max-desktop:px-(--container-gutter) desktop:grid desktop:grid-cols-4 desktop:gap-20"
          >
            {IA_SOLUTIONS.map(({ id, need, image }, i) => {
              const Icon = SOLUTION_ICONS[id];
              const highlight = id === "integration";
              return (
                <li
                  key={id}
                  className={cn(
                    "flex w-[min(20rem,85vw)] shrink-0 snap-start flex-col overflow-hidden rounded-xl border bg-glass-card desktop:w-auto",
                    highlight ? "border-accent-cyan/70 shadow-cta" : "border-glass-card-border",
                  )}
                >
                  <Image
                    src={image}
                    alt=""
                    width={282}
                    height={150}
                    unoptimized
                    className="aspect-[282/150] w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col gap-14 p-20">
                    <span className="flex items-center gap-10">
                      <IconTile icon={Icon} tone="glass" size="M" />
                      <span className="text-text-accent-on-dark text-label-s">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </span>
                    <h3 className="text-text-inverse text-h5">{t(`items.${id}.title`)}</h3>
                    <p className="text-text-inverse-muted text-body-s">{t(`items.${id}.text`)}</p>
                    <div className="flex flex-1 flex-col gap-10 border-t border-glass-card-border pt-14">
                      <p className="text-overline text-text-inverse-muted">{t("examples")}</p>
                      <ul className="flex flex-col gap-8">
                        {(t.raw(`items.${id}.examples`) as string[]).map((example) => (
                          <li key={example} className="flex gap-8 text-text-inverse text-body-s">
                            <Check
                              aria-hidden
                              size={16}
                              strokeWidth={2}
                              className="mt-3 shrink-0 text-accent-cyan"
                            />
                            {example}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <IaFormLink
                      preselect={{ need }}
                      variant={highlight ? "inverse" : "inverse-outline"}
                      className="w-full"
                      aria-label={`${highlight ? t("items.integration.cta") : t("cta")} : ${t(`items.${id}.title`)}`}
                    >
                      {highlight ? t("items.integration.cta") : t("cta")}
                    </IaFormLink>
                  </div>
                </li>
              );
            })}
          </ul>
          {/* Contrôles en verre du carrousel (v3.4, 586:80901), mobile et tablette */}
          <CarouselControls
            targetId="ia-solutions-liste"
            count={IA_SOLUTIONS.length}
            labels={t.raw("carousel") as { previous: string; next: string; position: string }}
            className="desktop:hidden"
          />
          <p
            aria-hidden
            className="flex items-center justify-center gap-8 text-text-inverse-muted text-body-s desktop:hidden"
          >
            <ArrowLeft size={14} strokeWidth={1.75} />
            {t("scrollHint")}
            <ArrowRight size={14} strokeWidth={1.75} />
          </p>
        </div>

        {/* Bandeau « Intégration dans l'existant » (515:99) */}
        <div className="grid items-center gap-32 rounded-2xl border border-glass-card-border bg-(image:--gradient-cta) p-24 tablet:p-40 desktop:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] desktop:gap-56 desktop:p-56">
          <div className="flex flex-col items-start gap-16">
            <p className="text-overline text-text-accent-on-dark">{t("integration.eyebrow")}</p>
            <h3 className="text-text-inverse text-h3">{t("integration.title")}</h3>
            <p className="text-text-inverse-muted text-body-m">
              <span className="tablet:hidden">{t("integration.textShort")}</span>
              <span className="max-tablet:hidden">{t("integration.text")}</span>
            </p>
            <ul className="flex flex-col gap-10">
              {(t.raw("integration.points") as string[]).map((point, i) => (
                <li key={point} className="flex gap-10 text-text-inverse text-body-s">
                  <Check aria-hidden size={16} strokeWidth={2} className="mt-3 shrink-0 text-accent-cyan" />
                  <span className="tablet:hidden">{(t.raw("integration.pointsShort") as string[])[i]}</span>
                  <span className="max-tablet:hidden">{point}</span>
                </li>
              ))}
            </ul>
            <IaFormLink
              preselect={{ need: "integrate" }}
              variant="inverse"
              size="L"
              className="w-full tablet:w-auto"
            >
              {t("integration.cta")}
            </IaFormLink>
          </div>
          <IntegrationVisual texts={integration} />
        </div>
      </div>
    </section>
  );
}

/* --- 05 · Par secteur (516:3873 / 523:29636) --- */
export async function IaSectors() {
  const t = await getTranslations("ia.sectors");
  return (
    <section
      id={IA_ANCHORS.sectors}
      aria-labelledby="ia-sectors-title"
      className={cn(SECTION, "scroll-mt-(--header-height) bg-background-subtle")}
    >
      <div className="container flex flex-col gap-32 desktop:gap-48">
        <SectionHeader
          id="ia-sectors-title"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
          descriptionShort={t("descriptionShort")}
        />
        <IaSectorSelector
          texts={{
            listLabel: t("listLabel"),
            useCases: t("useCases"),
            warning: t("warning"),
            cta: t("cta"),
            items: t.raw("items"),
          }}
        />
      </div>
    </section>
  );
}

/* --- 06 · Exemples concrets (518:925 / 523:29749) --- */
export async function IaDemonstrations() {
  const t = await getTranslations("ia.demos");
  return (
    <section aria-labelledby="ia-demos-title" className={SECTION}>
      <div className="container flex flex-col gap-32 desktop:gap-48">
        <SectionHeader
          id="ia-demos-title"
          align="center"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
          descriptionShort={t("descriptionShort")}
          className="max-tablet:mx-0 max-tablet:items-start max-tablet:text-left"
        />
        <IaDemos
          texts={{
            tabsLabel: t("tabsLabel"),
            system: t("system"),
            human: t("human"),
            fictive: t("fictive"),
            note: t("note"),
            items: t.raw("items"),
          }}
        />
      </div>
    </section>
  );
}

/* --- 07 · Notre accompagnement (520:180 / 523:29938) --- */
export async function IaMethod() {
  const t = await getTranslations("ia.method");
  return (
    <section aria-labelledby="ia-method-title" className={cn(SECTION, sectionDark)}>
      <div className="container flex flex-col gap-40 desktop:gap-64">
        <SectionHeader
          id="ia-method-title"
          theme="dark"
          align="center"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
          descriptionShort={t("descriptionShort")}
          className="max-tablet:mx-0 max-tablet:items-start max-tablet:text-left"
        />
        <ol className="relative grid gap-24 tablet:grid-cols-2 desktop:grid-cols-6 desktop:gap-16">
          <span
            aria-hidden
            className="absolute top-22 right-[8%] left-[8%] hidden h-2 bg-[linear-gradient(90deg,var(--color-primary-brand),var(--color-accent-cyan),var(--color-accent-violet))] desktop:block"
          />
          {IA_METHOD_STEPS.map((step, i) => (
            <Reveal
              as="li"
              key={step}
              delay={i * 90}
              className="relative flex gap-16 desktop:flex-col desktop:items-center desktop:text-center"
            >
              <span className="flex size-44 shrink-0 items-center justify-center rounded-full border-2 border-accent-cyan bg-secondary-dark text-text-inverse shadow-glow text-label-m">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex flex-col gap-6">
                <span className="text-text-inverse text-h5">{t(`steps.${step}.title`)}</span>
                <span className="text-text-inverse-muted text-body-s">{t(`steps.${step}.text`)}</span>
              </span>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* --- 08 · Nos technologies (520:238 / 523:30000) --- */
export async function IaTechnologies() {
  const t = await getTranslations("ia.tech");
  return (
    <section aria-labelledby="ia-tech-title" className={SECTION}>
      <div className="container flex flex-col gap-32 desktop:gap-48">
        <SectionHeader
          id="ia-tech-title"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
          descriptionShort={t("descriptionShort")}
        />
        <ul className="grid gap-16 tablet:grid-cols-2 desktop:grid-cols-5">
          {IA_TECH_FAMILIES.map(({ id }, i) => {
            const { icon, tone } = TECH_ICONS[id];
            return (
              <Reveal
                as="li"
                key={id}
                delay={i * 60}
                className="flex flex-col gap-16 rounded-lg border border-border-default bg-background-subtle p-20 tablet:max-desktop:last:col-span-2"
              >
                <IconTile icon={icon} tone={tone} size="M" />
                <h3 className="text-text-primary text-h5">{t(`families.${id}.title`)}</h3>
                <ul className="flex flex-wrap gap-8">
                  {(t.raw(`families.${id}.tools`) as string[]).map((tool) => (
                    <li
                      key={tool}
                      className="rounded-full border border-border-default bg-surface-default px-10 py-4 text-text-secondary text-body-xs"
                    >
                      {tool}
                    </li>
                  ))}
                </ul>
              </Reveal>
            );
          })}
        </ul>
        <p className="flex items-start gap-10 rounded-md bg-background-subtle px-16 py-14 text-text-secondary text-body-s">
          <Info aria-hidden size={18} strokeWidth={1.75} className="mt-2 shrink-0 text-text-muted" />
          {t("note")}
        </p>
      </div>
    </section>
  );
}

/* --- 09 · Nos réalisations liées à l'IA (520:357 / 523:31125) --- */
export async function IaRealisations() {
  const t = await getTranslations("ia.realisations");
  return (
    <section aria-labelledby="ia-realisations-title" className={cn(SECTION, "bg-background-subtle")}>
      <div className="container flex flex-col gap-32 desktop:gap-48">
        <div className="flex flex-col gap-24 desktop:flex-row desktop:items-end desktop:justify-between">
          <SectionHeader
            id="ia-realisations-title"
            eyebrow={t("eyebrow")}
            title={t("title")}
            description={t("description")}
            descriptionShort={t("descriptionShort")}
          />
          <Button href="/realisations" variant="secondary" className="hidden desktop:inline-flex">
            {t("all")}
          </Button>
        </div>
        <ul className="grid gap-20 tablet:grid-cols-2 desktop:gap-24">
          {getIaRealisations().map(({ slug, ...r }, i) => {
            const title = t(`items.${slug}.title`);
            return (
              <Reveal
                as="li"
                key={slug}
                delay={(i % 2) * 80}
                className="group/card duration-card flex flex-col overflow-hidden rounded-xl border border-border-default bg-surface-default shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="bg-(image:--gradient-hero) px-24 pt-24 tablet:px-32 tablet:pt-32">
                  <Image
                    src={`/media/realisations/vignette-${slug}.webp`}
                    alt={t("imageAlt", { title })}
                    width={640}
                    height={360}
                    sizes="(min-width: 1200px) 520px, (min-width: 768px) 45vw, 90vw"
                    className="aspect-video w-full rounded-t-md object-cover object-top transition-transform duration-300 ease-ui group-hover/card:scale-[1.02]"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-12 p-24 tablet:p-32">
                  <ul className="flex flex-wrap gap-8">
                    {(t.raw(`items.${slug}.tags`) as string[]).map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full bg-primary-subtle px-10 py-4 text-primary-default text-label-s"
                      >
                        {tag}
                      </li>
                    ))}
                    {"restricted" in r && r.restricted && (
                      <li className="rounded-full bg-warning-subtle px-10 py-4 text-warning-default text-label-s">
                        {t("restricted")}
                      </li>
                    )}
                  </ul>
                  <h3 className="text-h4 text-text-primary">{title}</h3>
                  <p className="text-text-muted text-body-s">{t(`items.${slug}.meta`)}</p>
                  <p className="flex-1 text-text-secondary text-body-m">{t(`items.${slug}.text`)}</p>
                  <Link
                    href={{ pathname: "/realisations/[slug]", params: { slug } }}
                    className="inline-flex min-h-touch w-fit items-center gap-8 text-text-link text-label-m hover:underline"
                  >
                    {t("cta")}
                    <span className="sr-only"> : {title}</span>
                    <ArrowRight aria-hidden size={16} strokeWidth={1.75} />
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </ul>
        <Button
          href="/realisations"
          variant="secondary"
          className="w-full tablet:mx-auto tablet:w-auto desktop:hidden"
        >
          {t("all")}
        </Button>
      </div>
    </section>
  );
}

/* --- 10 · Confiance, sécurité et contrôle (520:884 / 523:31606) --- */
export async function IaTrust() {
  const t = await getTranslations("ia.trust");
  const notPromised = t.raw("notPromised.items") as string[];
  return (
    <section aria-labelledby="ia-trust-title" className={cn(SECTION, sectionDark)}>
      <div className="container flex flex-col gap-32 desktop:gap-48">
        <SectionHeader
          id="ia-trust-title"
          theme="dark"
          align="center"
          eyebrow={t("eyebrow")}
          title={t("title")}
          className="max-tablet:mx-0 max-tablet:items-start max-tablet:text-left"
        />
        <ul className="grid gap-16 tablet:grid-cols-2 desktop:grid-cols-5">
          {IA_PRINCIPLES.map((p, i) => (
            <Reveal
              as="li"
              key={p}
              delay={i * 60}
              className="flex flex-col gap-12 rounded-lg border border-secondary-default bg-glass-card p-20 tablet:max-desktop:last:col-span-2"
            >
              <IconTile icon={PRINCIPLE_ICONS[p]} tone="glass" size="M" />
              <h3 className="text-text-inverse text-h5">{t(`principles.${p}.title`)}</h3>
              <p className="text-text-inverse-muted text-body-s">{t(`principles.${p}.text`)}</p>
            </Reveal>
          ))}
        </ul>
        <div className="grid gap-24 rounded-xl border border-accent-orange/40 bg-glass-card p-24 tablet:p-32 desktop:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] desktop:items-center desktop:gap-48 desktop:p-40">
          <div className="flex flex-col gap-10">
            <p className="text-overline text-accent-orange">{t("notPromised.eyebrow")}</p>
            <h3 className="text-h4 text-text-inverse">{t("notPromised.title")}</h3>
          </div>
          <ul className="flex flex-wrap gap-10">
            {notPromised.slice(0, IA_NOT_PROMISED).map((item) => (
              <li
                key={item}
                className="flex items-center gap-8 rounded-full bg-glass-inverse px-14 py-8 text-text-inverse text-body-s"
              >
                <X aria-hidden size={14} strokeWidth={2} className="shrink-0 text-accent-orange" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/*
 * --- Questions fréquentes (brief SEO du 30/11/2026, hors Figma), ancre #questions ---
 * Accordéon FAQ (les réponses restent dans le HTML) ; renvoi vers l'automatisation sans IA
 * quand une simple règle suffit. Pas de JSON-LD FAQPage, comme sur les pages de service.
 */
export async function IaFaq() {
  const t = await getTranslations("ia.faq");
  const items = (t.raw("items") as { question: string; answer: string }[]).map((f, i) => ({
    id: `ia-q${i + 1}`,
    ...f,
  }));
  return (
    <section
      id={IA_ANCHORS.faq}
      aria-labelledby="ia-faq-title"
      className={cn(SECTION, "scroll-mt-(--header-height)")}
    >
      <div className="container flex flex-col gap-32 desktop:gap-48">
        <SectionHeader
          id="ia-faq-title"
          align="center"
          eyebrow={t("eyebrow")}
          title={t("title")}
          className="max-tablet:mx-0 max-tablet:items-start max-tablet:text-left"
        />
        <Accordion items={items} size="L" className="mx-auto w-full max-w-[50rem]" />
        <p className="mx-auto flex w-full max-w-[50rem] flex-col gap-4 text-body-m tablet:flex-row tablet:items-center tablet:gap-8">
          <span className="text-text-secondary">{t("ruleIntro")}</span>
          <Link
            href={{ pathname: "/services/[slug]", params: { slug: "automatisation-integration" } }}
            className="inline-flex min-h-touch w-fit items-center gap-8 text-text-link hover:underline"
          >
            {t("ruleLink")}
            <ArrowRight aria-hidden size={16} strokeWidth={1.75} className="shrink-0" />
          </Link>
        </p>
      </div>
    </section>
  );
}

/* --- 11 · CTA commercial et formulaire Projet IA (521:2037 / 523:32073) --- */
export async function IaProjectCta() {
  const t = await getTranslations("ia.cta");
  const tia = await getTranslations("ia");
  const ts = await getTranslations("ia.sectors");
  const sectors = Object.fromEntries(IA_SECTORS.map((s) => [s, ts(`items.${s}.label`)])) as Record<
    IaSector,
    string
  >;
  return (
    <section
      aria-labelledby="ia-cta-title"
      className="relative isolate overflow-hidden bg-(image:--gradient-cta) py-64 text-text-inverse desktop:py-120"
    >
      <span
        aria-hidden
        className="absolute bottom-[-20%] left-[-15%] -z-10 size-520 rounded-full bg-[radial-gradient(circle,var(--color-primary-brand)_0%,transparent_65%)] opacity-25"
      />
      <div className="container grid gap-40 desktop:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] desktop:items-start desktop:gap-80">
        <div className="flex flex-col items-start gap-20 desktop:sticky desktop:top-[calc(var(--header-height)+var(--space-24))]">
          <p className="text-overline text-text-accent-on-dark">{t("eyebrow")}</p>
          <h2 id="ia-cta-title" className="text-h1 text-text-inverse">
            {t("title")}
          </h2>
          <p className="text-body-l text-text-inverse-muted">
            <span className="tablet:hidden">{t("textShort")}</span>
            <span className="max-tablet:hidden">{t("text")}</span>
          </p>
          <div className="flex w-full flex-col gap-12 tablet:w-auto">
            <IaFormLink variant="inverse" size="L" className="w-full tablet:w-auto">
              {t("primary")}
            </IaFormLink>
            <Button
              href="/realisations"
              variant="inverse-outline"
              icon={null}
              className="w-full tablet:w-auto"
            >
              {t("secondary")}
            </Button>
          </div>
          <blockquote className="rounded-lg border border-glass-inverse-border bg-glass-inverse p-20 text-text-inverse text-body-m">
            « {t("quote")} »
          </blockquote>
          <div className="flex flex-col gap-8">
            <p className="text-overline text-text-inverse-muted">{t("contact")}</p>
            <a
              href={site.contact.phoneHref}
              className="flex min-h-touch items-center gap-10 text-text-inverse text-body-m hover:underline"
            >
              <Phone aria-hidden size={18} strokeWidth={1.75} className="text-accent-cyan" />
              {site.contact.phone}
            </a>
            <a
              href={`mailto:${site.contact.email}`}
              className="flex min-h-touch items-center gap-10 text-text-inverse text-body-m hover:underline"
            >
              <Mail aria-hidden size={18} strokeWidth={1.75} className="text-accent-cyan" />
              {site.contact.email}
            </a>
          </div>
        </div>
        <div
          id={IA_ANCHORS.form}
          tabIndex={-1}
          className="scroll-mt-header rounded-xl bg-surface-default p-20 text-text-primary shadow-lg outline-none tablet:p-32 desktop:p-40"
        >
          <IaProjectForm texts={tia.raw("form") as IaFormTexts} sectors={sectors} />
        </div>
      </div>
    </section>
  );
}
