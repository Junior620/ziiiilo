"use client";

import { Sparkles, TriangleAlert, Zap } from "lucide-react";
import { useId, useState } from "react";
import { IA_DEMOS, type IaDemo } from "@/data/ia";
import { cn } from "@/lib/cn";
import { useTabKeys } from "./IaTabs";

type Field = { label: string; value: string };
type DemoItem<M> = { title: string; trigger: string; steps: string[]; mockup: M };

export type DemoTexts = {
  tabsLabel: string;
  system: string;
  human: string;
  fictive: string;
  note: string;
  items: {
    factures: DemoItem<{
      invoice: string;
      supplier: string;
      number: string;
      date: string;
      total: string;
      due: string;
      sheet: string;
      fields: Field[];
      dueLabel: string;
      dueValue: string;
      check: string;
      fix: string;
      validate: string;
    }>;
    assistant: DemoItem<{
      question: string;
      answer: string;
      sources: string;
      sourceItems: string[];
      question2: string;
      answer2: string;
    }>;
    prospects: DemoItem<{
      company: string;
      fields: Field[];
      reply: string;
      draft: string;
      message: string[];
      edit: string;
      send: string;
    }>;
    reporting: DemoItem<{
      kpis: Field[];
      chart: string;
      alerts: string;
      alertItems: string[];
      report: string;
      review: string;
    }>;
  };
};

const IDS = IA_DEMOS.map((d) => d.id);

/**
 * Démonstration/IA (518:900) : onglets A à D, déclencheur, étapes « Le système » (l'étape de
 * validation humaine en orange) et maquette Mockup/IA (517:87, 141, 166, 198), toujours
 * marquée « Données fictives ». Exemples de solutions, pas des produits livrés.
 */
export function IaDemos({ texts }: { texts: DemoTexts }) {
  const uid = useId();
  const [active, setActive] = useState<IaDemo>("factures");
  const { onKeyDown, register } = useTabKeys(IDS, active, setActive);
  const demo = IA_DEMOS.find((d) => d.id === active)!;
  const item = texts.items[active];
  const tabId = (id: IaDemo) => `${uid}-tab-${id}`;

  return (
    <div className="flex flex-col gap-24 desktop:gap-32">
      <div
        role="tablist"
        aria-label={texts.tabsLabel}
        className="scrollbar-none flex gap-4 overflow-x-auto rounded-lg bg-background-muted p-6 max-desktop:-mx-(--container-gutter) max-desktop:rounded-none max-desktop:px-(--container-gutter) desktop:grid desktop:grid-cols-4"
      >
        {IA_DEMOS.map(({ id, letter }) => {
          const selected = id === active;
          return (
            <button
              key={id}
              ref={register(id)}
              id={tabId(id)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${uid}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(id)}
              onKeyDown={onKeyDown}
              className={cn(
                "flex min-h-touch shrink-0 items-center justify-center gap-8 rounded-md px-16 whitespace-nowrap transition-colors duration-200 ease-ui text-label-m",
                selected
                  ? "bg-surface-default text-text-primary shadow-sm"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              <span aria-hidden className="text-primary-default">
                {letter}
              </span>
              {texts.items[id].title}
            </button>
          );
        })}
      </div>

      <div
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={tabId(active)}
        className="grid gap-24 desktop:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] desktop:gap-40"
      >
        <div className="flex flex-col gap-20">
          <p className="flex items-center gap-10 rounded-md bg-primary-subtle px-16 py-12 text-text-primary text-body-m">
            <Zap aria-hidden size={18} strokeWidth={1.75} className="shrink-0 text-primary-default" />
            {item.trigger}
          </p>
          <div className="flex flex-col gap-12">
            <h3 className="text-overline text-text-muted">{texts.system}</h3>
            <ol className="flex flex-col">
              {item.steps.map((step, i) => {
                const human = i + 1 === demo.human;
                const last = i === item.steps.length - 1;
                return (
                  <li key={step} className="relative flex gap-14 pb-16 last:pb-0">
                    {!last && (
                      <span
                        aria-hidden
                        className="absolute top-28 bottom-0 left-[0.8125rem] w-2 bg-border-default"
                      />
                    )}
                    <span
                      aria-hidden
                      className={cn(
                        "relative flex size-28 shrink-0 items-center justify-center rounded-full text-label-s",
                        human
                          ? "bg-accent-orange text-secondary-dark"
                          : "bg-primary-default text-text-inverse",
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="flex flex-col gap-2 pt-3">
                      <span className="text-text-primary text-body-m">{step}</span>
                      {human && <span className="text-warning-default text-label-s">{texts.human}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <figure className="flex min-w-0 flex-col gap-12">
          <div className="overflow-hidden rounded-xl border border-border-default bg-background-subtle shadow-md">
            <div className="flex items-center justify-between gap-12 border-b border-border-default bg-surface-default px-16 py-10">
              <span className="text-text-primary text-label-m">{item.title}</span>
              <span className="rounded-full bg-warning-subtle px-10 py-4 text-warning-default text-label-s">
                {texts.fictive}
              </span>
            </div>
            <div className="p-12 tablet:p-16">
              {active === "factures" && <InvoiceMockup m={texts.items.factures.mockup} />}
              {active === "assistant" && <AssistantMockup m={texts.items.assistant.mockup} />}
              {active === "prospects" && <ProspectMockup m={texts.items.prospects.mockup} />}
              {active === "reporting" && <ReportingMockup m={texts.items.reporting.mockup} />}
            </div>
          </div>
          <figcaption className="text-text-muted text-body-xs">{texts.note}</figcaption>
        </figure>
      </div>
    </div>
  );
}

/* --- Maquettes (statiques, aucune interaction : boutons dessinés, pas de vrais boutons) --- */

const card =
  "flex flex-col gap-10 rounded-md border border-border-default bg-surface-default p-12 tablet:p-16";
const fakeButton = "rounded-full px-12 py-6 text-label-s";

function Lines({ count, className }: { count: number; className?: string }) {
  return (
    <span aria-hidden className={cn("flex flex-col gap-8", className)}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="flex gap-12">
          <span className="h-5 flex-1 rounded-full bg-background-muted" />
          <span className="h-5 w-1/5 rounded-full bg-background-muted" />
        </span>
      ))}
    </span>
  );
}

function InvoiceMockup({ m }: { m: DemoTexts["items"]["factures"]["mockup"] }) {
  return (
    <div className="grid items-center gap-12 tablet:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <div className={card}>
        <span className="text-text-primary uppercase text-label-l">{m.invoice}</span>
        <span className="text-text-secondary text-body-xs">{m.supplier}</span>
        <span className="w-fit rounded-xs bg-accent-cyan-soft px-6 py-2 text-text-primary text-body-xs">
          {m.number}
        </span>
        <span className="w-fit rounded-xs bg-accent-cyan-soft px-6 py-2 text-text-primary text-body-xs">
          {m.date}
        </span>
        <Lines count={4} className="py-8" />
        <span className="rounded-xs bg-accent-cyan-soft px-6 py-2 text-text-primary text-body-xs">
          {m.total}
        </span>
        <span className="w-fit rounded-xs bg-warning-subtle px-6 py-2 text-text-primary text-body-xs">
          {m.due}
        </span>
      </div>
      <Sparkles
        aria-hidden
        size={18}
        strokeWidth={1.75}
        className="mx-auto rotate-90 text-primary-brand tablet:rotate-0"
      />
      <div className={card}>
        <span className="text-text-primary text-label-m">{m.sheet}</span>
        <dl className="flex flex-col gap-8">
          {m.fields.map((f) => (
            <div key={f.label} className="flex flex-col gap-2">
              <dt className="text-text-muted text-body-xs">{f.label}</dt>
              <dd className="rounded-xs bg-background-muted px-8 py-4 text-text-primary text-body-xs">
                {f.value}
              </dd>
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <dt className="text-text-muted text-body-xs">{m.dueLabel}</dt>
            <dd className="rounded-xs border border-accent-orange bg-warning-subtle px-8 py-4 text-text-primary text-body-xs">
              {m.dueValue}
            </dd>
          </div>
        </dl>
        <span className="w-fit rounded-full bg-warning-subtle px-8 py-2 text-warning-default text-body-xs">
          {m.check}
        </span>
        <span aria-hidden className="flex flex-wrap gap-8">
          <span className={cn(fakeButton, "border border-border-strong text-text-primary")}>{m.fix}</span>
          <span className={cn(fakeButton, "bg-primary-default text-text-inverse")}>{m.validate}</span>
        </span>
      </div>
    </div>
  );
}

function AssistantMockup({ m }: { m: DemoTexts["items"]["assistant"]["mockup"] }) {
  return (
    <div className="flex flex-col gap-12">
      <p className="ml-auto max-w-[85%] rounded-lg rounded-br-xs bg-primary-default px-12 py-8 text-text-inverse text-body-s">
        {m.question}
      </p>
      <div className="flex max-w-[92%] flex-col gap-8 rounded-lg rounded-bl-xs border border-border-default bg-surface-default px-12 py-10">
        <p className="text-text-primary text-body-s">{m.answer}</p>
        <p className="text-overline text-text-muted">{m.sources}</p>
        <ul className="flex flex-wrap gap-6">
          {m.sourceItems.map((s) => (
            <li
              key={s}
              className="rounded-full bg-primary-subtle px-8 py-2 text-primary-default text-body-xs"
            >
              {s}
            </li>
          ))}
        </ul>
      </div>
      <p className="ml-auto max-w-[85%] rounded-lg rounded-br-xs bg-primary-default px-12 py-8 text-text-inverse text-body-s">
        {m.question2}
      </p>
      <p className="flex max-w-[92%] items-start gap-8 rounded-lg rounded-bl-xs border border-accent-orange bg-warning-subtle px-12 py-10 text-text-primary text-body-s">
        <TriangleAlert
          aria-hidden
          size={16}
          strokeWidth={1.75}
          className="mt-2 shrink-0 text-warning-default"
        />
        {m.answer2}
      </p>
    </div>
  );
}

function ProspectMockup({ m }: { m: DemoTexts["items"]["prospects"]["mockup"] }) {
  return (
    <div className="grid gap-12 tablet:grid-cols-2">
      <div className={card}>
        <span className="text-text-primary text-label-m">{m.company}</span>
        <dl className="flex flex-col gap-8">
          {m.fields.map((f) => (
            <div key={f.label} className="flex flex-col gap-2">
              <dt className="text-text-muted text-body-xs">{f.label}</dt>
              <dd className="text-text-primary text-body-s">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={card}>
        <span className="flex flex-wrap items-center justify-between gap-8">
          <span className="text-text-primary text-label-m">{m.reply}</span>
          <span className="rounded-full bg-warning-subtle px-8 py-2 text-warning-default text-body-xs">
            {m.draft}
          </span>
        </span>
        <div className="flex flex-col gap-8 rounded-sm bg-background-muted p-10 text-text-secondary text-body-xs">
          {m.message.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <span aria-hidden className="flex flex-wrap gap-8">
          <span className={cn(fakeButton, "border border-border-strong text-text-primary")}>{m.edit}</span>
          <span className={cn(fakeButton, "bg-primary-default text-text-inverse")}>{m.send}</span>
        </span>
      </div>
    </div>
  );
}

const BARS = [38, 52, 46, 64, 58, 72, 66, 80];

function ReportingMockup({ m }: { m: DemoTexts["items"]["reporting"]["mockup"] }) {
  return (
    <div className="flex flex-col gap-12">
      <dl className="grid grid-cols-2 gap-8 tablet:grid-cols-4">
        {m.kpis.map((k) => (
          <div
            key={k.label}
            className="flex flex-col gap-4 rounded-md border border-border-default bg-surface-default p-10"
          >
            <dt className="text-text-muted text-body-xs">{k.label}</dt>
            <dd className="text-h4 text-text-primary">{k.value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-12 tablet:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className={card}>
          <span className="text-text-primary text-label-s">{m.chart}</span>
          <svg aria-hidden viewBox="0 0 240 90" className="h-96 w-full" preserveAspectRatio="none">
            {BARS.map((h, i) => (
              <rect
                key={i}
                x={6 + i * 29}
                y={90 - h}
                width="18"
                height={h}
                rx="3"
                className="fill-primary-soft"
              />
            ))}
            <path
              d="M15 60 L44 48 L73 52 L102 36 L131 40 L160 26 L189 30 L218 14"
              fill="none"
              strokeWidth="2.5"
              className="stroke-primary-default"
            />
          </svg>
        </div>
        <div className={card}>
          <span className="text-text-primary text-label-s">{m.alerts}</span>
          <ul className="flex flex-col gap-6">
            {m.alertItems.map((a, i) => (
              <li
                key={a}
                className={cn(
                  "rounded-xs px-8 py-6 text-text-primary text-body-xs",
                  i < 2 ? "bg-warning-subtle" : "bg-success-subtle",
                )}
              >
                {a}
              </li>
            ))}
          </ul>
          <span className="flex flex-wrap items-center justify-between gap-8 pt-4">
            <span className="text-text-secondary text-body-xs">{m.report}</span>
            <span aria-hidden className={cn(fakeButton, "bg-primary-default text-text-inverse")}>
              {m.review}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
