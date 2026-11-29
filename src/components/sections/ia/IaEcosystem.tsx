"use client";

import { FileText, Mail, Sparkles, Users, Workflow, type LucideIcon } from "lucide-react";
import { useLoopPause } from "@/components/motion/effects";
import { cn } from "@/lib/cn";

type Node = { title: string; text: string };
export type EcosystemTexts = {
  label: string;
  engine: string;
  nodes: { documents: Node; messages: Node; crm: Node; workflows: Node };
};

/** Position des cartes autour du moteur (en % du visuel 600 × 540, Figma 507:7863). */
const NODES: readonly { key: keyof EcosystemTexts["nodes"]; icon: LucideIcon; box: string; delay: string }[] =
  [
    { key: "documents", icon: FileText, box: "top-[8%] left-[3%]", delay: "[animation-delay:0s]" },
    { key: "messages", icon: Mail, box: "top-[3%] right-[1%]", delay: "[animation-delay:-2s]" },
    { key: "crm", icon: Users, box: "top-[40%] left-0", delay: "[animation-delay:-4s]" },
    { key: "workflows", icon: Workflow, box: "top-[36%] right-0", delay: "[animation-delay:-1s]" },
  ];

/**
 * Visuel/IA : Écosystème connecté (507:7863), repris dans le hero de la page IA et le bloc
 * d'offre (525:322). Composition en code aux tokens : orbites, liaisons, moteur central,
 * quatre sources et tableau de bord. Boucles douces (orbite, flottement) en pause hors écran
 * et coupées en mouvement réduit. Illustration conceptuelle : un seul `role="img"`.
 */
export function IaEcosystem({
  texts,
  compact = false,
  className,
}: {
  texts: EcosystemTexts;
  /** Version du bloc d'offre : sans sous-titres sur les petits écrans. */
  compact?: boolean;
  className?: string;
}) {
  const loop = useLoopPause<HTMLDivElement>();
  return (
    <div
      ref={loop}
      role="img"
      aria-label={texts.label}
      className={cn("relative mx-auto aspect-[600/540] w-full max-w-[37.5rem] select-none", className)}
    >
      {/* Halo, orbites et liaisons */}
      <span
        aria-hidden
        className="absolute top-[8%] left-1/2 size-[62%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,var(--color-primary-brand)_0%,transparent_65%)] opacity-30"
      />
      <svg aria-hidden viewBox="0 0 600 540" className="absolute inset-0 size-full" fill="none">
        <ellipse cx="300" cy="180" rx="230" ry="120" className="stroke-glass-inverse-border" />
        <ellipse cx="300" cy="180" rx="160" ry="84" className="stroke-glass-inverse-border" />
        <ellipse cx="300" cy="180" rx="95" ry="50" className="stroke-glass-inverse-border" />
        <path d="M120 105 C 190 120, 230 150, 262 170" className="stroke-accent-cyan/50" />
        <path d="M490 92 C 420 120, 370 150, 338 170" className="stroke-accent-cyan/50" />
        <path d="M110 300 C 180 290, 230 230, 266 200" className="stroke-accent-cyan/50" />
        <path d="M500 280 C 430 270, 370 230, 336 200" className="stroke-accent-cyan/50" />
        <path d="M300 248 V 318" className="stroke-accent-cyan/50" />
        <circle cx="190" cy="130" r="3" className="fill-accent-cyan" />
        <circle cx="420" cy="120" r="3" className="fill-accent-cyan" />
        <circle cx="430" cy="245" r="3" className="fill-accent-cyan" />
        <circle cx="170" cy="275" r="3" className="fill-accent-cyan" />
      </svg>

      {/* Moteur IA : anneau tricolore qui tourne lentement */}
      <div className="absolute top-[18%] left-1/2 size-[24%] -translate-x-1/2">
        <svg aria-hidden viewBox="0 0 120 120" className="hero-ring absolute inset-0 size-full" fill="none">
          <path
            d="M22 44 A 42 42 0 0 1 98 44"
            strokeWidth="5"
            strokeLinecap="round"
            className="stroke-accent-orange"
          />
          <path
            d="M104 56 A 42 42 0 0 1 96 82"
            strokeWidth="5"
            strokeLinecap="round"
            className="stroke-accent-cyan"
          />
          <path
            d="M84 98 A 42 42 0 0 1 22 80"
            strokeWidth="5"
            strokeLinecap="round"
            className="stroke-accent-violet"
          />
        </svg>
        <span className="absolute inset-[18%] flex items-center justify-center rounded-full border border-accent-cyan/40 bg-secondary-dark shadow-halo-cyan">
          <Sparkles aria-hidden strokeWidth={1.75} className="size-[38%] text-text-inverse" />
        </span>
      </div>
      <span className="absolute top-[50%] left-1/2 -translate-x-1/2 rounded-full border border-glass-inverse-border bg-glass-navy px-12 py-4 whitespace-nowrap text-text-inverse text-label-s">
        {texts.engine}
      </span>

      {NODES.map(({ key, icon: Icon, box, delay }) => (
        <div
          key={key}
          className={cn(
            "hero-card absolute flex items-center gap-8 rounded-md border border-glass-inverse-border bg-glass-navy p-8 shadow-hero-card [backdrop-filter:var(--glass-card)] tablet:gap-10 tablet:px-12 tablet:py-10",
            box,
            delay,
          )}
        >
          <span className="flex size-28 shrink-0 items-center justify-center rounded-sm bg-accent-cyan-tint text-accent-cyan">
            <Icon aria-hidden size={14} strokeWidth={1.75} />
          </span>
          <span className="flex flex-col">
            <span className="text-text-inverse text-label-s">{texts.nodes[key].title}</span>
            <span
              className={cn(
                "whitespace-nowrap text-text-inverse-muted text-body-xs",
                compact ? "max-desktop:hidden" : "max-tablet:hidden",
              )}
            >
              {texts.nodes[key].text}
            </span>
          </span>
        </div>
      ))}

      {/* Tableau de bord partagé */}
      <div aria-hidden className="absolute inset-x-[20%] top-[60%] bottom-[4%] flex flex-col">
        <div className="flex flex-1 flex-col gap-[6%] rounded-t-md border border-accent-cyan/40 bg-secondary-dark p-[4%] shadow-hero-cyan">
          <div className="flex items-center justify-between">
            <span className="h-[0.4rem] w-[28%] rounded-full bg-inverse-line" />
            <span className="h-[0.4rem] w-[18%] rounded-full bg-primary-default" />
          </div>
          <div className="grid grid-cols-3 gap-[4%]">
            {["bg-accent-cyan", "bg-accent-orange", "bg-accent-violet"].map((bar) => (
              <span key={bar} className="flex flex-col gap-[0.3rem] rounded-xs bg-glass-inverse p-[6%]">
                <span className="h-[0.25rem] w-1/2 rounded-full bg-inverse-line" />
                <span className={cn("h-[0.4rem] w-4/5 rounded-full", bar)} />
              </span>
            ))}
          </div>
          <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="min-h-0 w-full flex-1" fill="none">
            <path
              d="M0 50 C 30 40, 45 44, 70 36 S 120 34, 140 24 S 180 10, 200 6"
              strokeWidth="2"
              className="stroke-accent-cyan"
            />
            {[10, 40, 70, 100, 130, 160, 185].map((x, i) => (
              <rect
                key={x}
                x={x}
                y={60 - [12, 18, 22, 26, 14, 20, 24][i]}
                width="9"
                height={[12, 18, 22, 26, 14, 20, 24][i]}
                rx="1.5"
                className="fill-accent-violet/50"
              />
            ))}
          </svg>
        </div>
        <span className="mx-[-6%] h-[6%] rounded-b-md border border-glass-inverse-border bg-surface-inverse-raised" />
      </div>
    </div>
  );
}
