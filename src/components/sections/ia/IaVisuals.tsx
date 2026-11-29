import {
  ArrowDown,
  ArrowRight,
  Clock,
  Cloud,
  Database,
  FileText,
  Globe,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Mail,
  PenTool,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";

/* --- Visuel/IA : Avant / Après (510:87) --- */

export type BeforeAfterTexts = {
  conceptual: string;
  before: { badge: string; text: string; files: string[] };
  after: {
    badge: string;
    text: string;
    sources: { title: string; text: string; items: string[] };
    steps: Record<"process" | "human" | "tracking", { title: string; text: string }>;
    statuses: string[];
  };
};

const FILE_ICONS: readonly LucideIcon[] = [FileText, Layers, Mail, Database, Clock, RefreshCw];
/** Fichiers épars du panneau « Avant » (positions et inclinaisons de la maquette). */
const FILE_LAYOUT = [
  "top-[4%] left-[2%] -rotate-3",
  "top-0 right-[4%] rotate-2",
  "top-[36%] left-[8%] -rotate-2",
  "top-[32%] right-[2%] rotate-1",
  "bottom-[4%] left-0 rotate-2",
  "bottom-[12%] right-0 -rotate-3",
];
const SOURCE_ICONS: readonly LucideIcon[] = [Mail, FileText, LayoutTemplate];
const STATUS_DOTS = ["bg-accent-cyan", "bg-accent-cyan", "bg-accent-orange", "bg-success-default"];

export function BeforeAfter({ texts }: { texts: BeforeAfterTexts }) {
  const { before, after } = texts;
  const steps = [
    { key: "process", icon: Workflow, box: "border-accent-cyan/60", tint: "text-accent-cyan" },
    { key: "human", icon: Users, box: "border-accent-orange/70", tint: "text-accent-orange" },
    { key: "tracking", icon: LayoutDashboard, box: "border-accent-violet/80", tint: "text-accent-cyan" },
  ] as const;
  return (
    <div className="grid gap-16 desktop:grid-cols-2 desktop:gap-24">
      {/* Avant */}
      <figure className="flex flex-col gap-20 rounded-xl border border-border-default bg-background-muted p-20 tablet:p-32">
        <span className="w-fit rounded-full bg-error-subtle px-10 py-4 text-overline text-error-default">
          {before.badge}
        </span>
        <p className="text-text-primary text-h5">{before.text}</p>
        <ul aria-hidden className="relative min-h-200 tablet:min-h-224">
          {before.files.map((file, i) => {
            const Icon = FILE_ICONS[i];
            return (
              <li
                key={file}
                className={cn(
                  "absolute flex items-center gap-8 rounded-sm border border-border-default bg-surface-default px-12 py-8 text-text-secondary shadow-sm text-body-xs tablet:text-body-s",
                  FILE_LAYOUT[i],
                  i === 5 && "max-tablet:hidden",
                )}
              >
                <Icon size={14} strokeWidth={1.75} className="shrink-0" />
                {file}
              </li>
            );
          })}
        </ul>
        <figcaption className="text-text-muted text-body-xs">{texts.conceptual}</figcaption>
      </figure>

      {/* Avec une automatisation adaptée */}
      <figure className="flex flex-col gap-20 rounded-xl bg-(image:--gradient-hero) p-20 tablet:p-32">
        <span className="w-fit rounded-full bg-accent-cyan px-10 py-4 text-overline text-secondary-dark">
          {after.badge}
        </span>
        <p className="text-text-inverse text-h5">{after.text}</p>
        <ol className="flex flex-col items-stretch gap-8 tablet:flex-row tablet:items-center">
          <li className="tablet:shrink-0">
            {/* Mobile : carte « Sources » ; à partir de la tablette : trois pastilles */}
            <div className="flex items-center gap-12 rounded-md border border-glass-inverse-border bg-glass-inverse p-12 tablet:hidden">
              <Mail aria-hidden size={18} strokeWidth={1.75} className="text-accent-cyan" />
              <span className="flex flex-col">
                <span className="text-text-inverse text-label-m">{after.sources.title}</span>
                <span className="text-text-inverse-muted text-body-xs">{after.sources.text}</span>
              </span>
            </div>
            <ul className="hidden flex-col gap-8 tablet:flex">
              {after.sources.items.map((item, i) => {
                const Icon = SOURCE_ICONS[i];
                return (
                  <li
                    key={item}
                    className="flex items-center gap-6 rounded-full bg-glass-inverse px-10 py-6 text-text-inverse text-body-xs"
                  >
                    <Icon aria-hidden size={12} strokeWidth={1.75} />
                    {item}
                  </li>
                );
              })}
            </ul>
          </li>
          {steps.map(({ key, icon: Icon, box, tint }) => (
            <li key={key} className="flex flex-col items-center gap-8 tablet:flex-1 tablet:flex-row">
              <ArrowDown
                aria-hidden
                size={16}
                strokeWidth={1.75}
                className="text-accent-cyan tablet:hidden"
              />
              <ArrowRight
                aria-hidden
                size={16}
                strokeWidth={1.75}
                className="hidden shrink-0 text-accent-cyan tablet:block"
              />
              <div
                className={cn(
                  "flex w-full items-center gap-12 rounded-md border bg-glass-inverse p-12 tablet:flex-col tablet:items-start tablet:gap-8",
                  box,
                )}
              >
                <Icon aria-hidden size={18} strokeWidth={1.75} className={cn("shrink-0", tint)} />
                <span className="flex flex-col gap-2">
                  <span className="text-text-inverse text-label-m">{after.steps[key].title}</span>
                  <span className="text-text-inverse-muted text-body-xs">{after.steps[key].text}</span>
                </span>
              </div>
            </li>
          ))}
        </ol>
        <ul className="flex flex-wrap justify-between gap-x-16 gap-y-8 rounded-full bg-glass-inverse px-16 py-8 max-tablet:rounded-md">
          {after.statuses.map((status, i) => (
            <li key={status} className="flex items-center gap-6 text-text-inverse-muted text-body-xs">
              <span aria-hidden className={cn("size-6 rounded-full", STATUS_DOTS[i])} />
              {status}
            </li>
          ))}
        </ul>
        <figcaption className="text-text-inverse-muted text-body-xs">{texts.conceptual}</figcaption>
      </figure>
    </div>
  );
}

/* --- Visuel/IA : Intégration dans une application existante (515:99) --- */

export type IntegrationTexts = {
  label: string;
  app: string;
  assistant: string;
  suggestion: string;
  ask: string;
  api: string;
  module: string;
  features: string[];
  platforms: string[];
};

const FEATURE_ICONS: readonly LucideIcon[] = [Search, FileText, PenTool, Sparkles, Workflow];
const PLATFORM_ICONS: readonly LucideIcon[] = [Globe, Layers, Smartphone, Database, Users, Cloud];

export function IntegrationVisual({ texts }: { texts: IntegrationTexts }) {
  return (
    <div role="img" aria-label={texts.label} className="flex flex-col gap-16">
      <div className="grid items-center gap-16 tablet:grid-cols-[minmax(0,1fr)_auto_minmax(0,14rem)]">
        {/* Logiciel existant avec son assistant contextuel */}
        <div className="overflow-hidden rounded-md bg-surface-default shadow-hero-card">
          <div className="flex items-center gap-6 border-b border-border-default bg-background-muted px-12 py-8">
            {["bg-window-red", "bg-window-yellow", "bg-window-green"].map((c) => (
              <span key={c} aria-hidden className={cn("size-6 rounded-full", c)} />
            ))}
            <span className="pl-8 text-text-muted text-body-xs">{texts.app}</span>
          </div>
          <div className="flex gap-12 p-12">
            <div aria-hidden className="flex w-1/5 flex-col gap-8">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="h-6 rounded-full bg-background-muted" />
              ))}
            </div>
            <div aria-hidden className="flex flex-1 flex-col gap-8 max-tablet:hidden">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <span
                  key={i}
                  className={cn("h-6 rounded-full bg-background-muted", i % 2 ? "w-3/4" : "w-full")}
                />
              ))}
            </div>
            <div className="flex flex-1 flex-col gap-8 rounded-sm border border-accent-cyan/60 bg-secondary-dark p-10 tablet:max-w-[11rem]">
              <span className="flex items-center gap-6 text-text-inverse text-body-xs">
                <Sparkles aria-hidden size={12} strokeWidth={1.75} className="text-accent-cyan" />
                {texts.assistant}
              </span>
              <span aria-hidden className="h-5 w-4/5 rounded-full bg-inverse-line" />
              <span className="rounded-xs bg-accent-cyan-tint px-8 py-6 text-text-inverse text-body-xs">
                {texts.suggestion}
              </span>
              <span className="rounded-xs border border-glass-inverse-border px-8 py-6 text-text-inverse-muted text-body-xs">
                {texts.ask}
              </span>
            </div>
          </div>
        </div>

        <span className="mx-auto flex w-fit items-center gap-6 rounded-full border border-accent-cyan/60 bg-glass-navy px-10 py-6 whitespace-nowrap text-text-inverse text-body-xs">
          <ShieldCheck aria-hidden size={12} strokeWidth={1.75} className="text-accent-cyan" />
          {texts.api}
        </span>

        {/* Module IA */}
        <div className="flex flex-col gap-8 rounded-md border border-accent-cyan/60 bg-glass-navy p-12 shadow-hero-cyan">
          <span className="flex items-center gap-6 text-text-inverse text-label-s">
            <Sparkles aria-hidden size={14} strokeWidth={1.75} className="text-accent-cyan" />
            {texts.module}
          </span>
          <ul className="flex flex-col gap-6">
            {texts.features.map((feature, i) => {
              const Icon = FEATURE_ICONS[i];
              return (
                <li
                  key={feature}
                  className="flex items-center gap-8 rounded-xs bg-glass-inverse px-8 py-6 text-text-inverse text-body-xs"
                >
                  <Icon aria-hidden size={12} strokeWidth={1.75} className="shrink-0 text-accent-cyan" />
                  {feature}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <ul className="flex flex-wrap gap-8">
        {texts.platforms.map((platform, i) => {
          const Icon = PLATFORM_ICONS[i];
          return (
            <li
              key={platform}
              className="flex items-center gap-6 rounded-full border border-glass-inverse-border bg-glass-inverse px-10 py-6 text-text-inverse text-body-xs"
            >
              <Icon aria-hidden size={12} strokeWidth={1.75} className="text-accent-cyan" />
              {platform}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
