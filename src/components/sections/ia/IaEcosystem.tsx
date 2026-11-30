"use client";

import { FileText, Mail, Users, Workflow, type LucideIcon } from "lucide-react";
import { useId, type CSSProperties } from "react";
import { useLoopPause } from "@/components/motion/effects";
import { cn } from "@/lib/cn";

type Node = { title: string; text: string };
export type EcosystemTexts = {
  label: string;
  engine: string;
  nodes: { documents: Node; messages: Node; crm: Node; workflows: Node };
};

/**
 * Cartes autour du moteur, placées comme dans Figma (repère 600 × 540, 507:7888 à 507:7917).
 * Les cartes de droite sont ancrées à droite pour ne jamais déborder du visuel.
 */
const NODES: readonly { key: keyof EcosystemTexts["nodes"]; icon: LucideIcon; box: string; float: string }[] =
  [
    { key: "documents", icon: FileText, box: "top-[7.4%] left-[4%]", float: "" },
    { key: "messages", icon: Mail, box: "top-[4.4%] right-[0.5%]", float: "hero-card--2" },
    { key: "crm", icon: Users, box: "top-[43.7%] left-0", float: "hero-card--3" },
    { key: "workflows", icon: Workflow, box: "top-[39.6%] right-0", float: "hero-card--4" },
  ];

/** Liaisons source → moteur (507:7869 à 507:7872) : courbes en S, dégradé cyan → violet. */
const LINKS = [
  { d: "M150 72.75C225 72.75 225 200.75 300 200.75", x1: 150, x2: 300 },
  { d: "M440 60.75C370 60.75 370 200.75 300 200.75", x1: 300, x2: 440 },
  { d: "M150 262.75C225 262.75 225 200.75 300 200.75", x1: 150, x2: 300 },
  { d: "M448 240.75C374 240.75 374 200.75 300 200.75", x1: 300, x2: 448 },
] as const;

/** Points de flux de données (507:7874 à 507:7877). */
const FLUX = [
  [206, 120],
  [238, 214],
  [372, 96],
  [384, 228],
] as const;

/** Barres du tableau de bord (507:7940 à 507:7947), en coordonnées du visuel. */
const BARS = [
  [166, 14],
  [200, 21],
  [234, 28],
  [268, 35],
  [302, 42],
  [336, 19],
  [370, 26],
  [404, 33],
] as const;

const stop = (color: string, opacity: number): CSSProperties => ({
  stopColor: `var(--color-${color})`,
  stopOpacity: opacity,
});

/**
 * Visuel/IA : Écosystème connecté (507:7863), repris dans le hero de la page IA et le bloc
 * d'offre (525:322). Même géométrie que Figma (repère 600 × 540), couleurs des tokens : halos,
 * orbites, liaisons, moteur central (noyau en dégradé radial, trois arcs orange, cyan et
 * violet, étoile), quatre sources et tableau de bord. Seules les cartes flottent doucement
 * (en pause hors écran, coupé en mouvement réduit). Illustration conceptuelle : un seul
 * `role="img"`.
 */
export function IaEcosystem({ texts, className }: { texts: EcosystemTexts; className?: string }) {
  const loop = useLoopPause<HTMLDivElement>();
  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `${uid}-${name}`;

  return (
    <div
      ref={loop}
      role="img"
      aria-label={texts.label}
      className={cn(
        "[container-type:inline-size] relative mx-auto aspect-[600/540] w-full max-w-[37.5rem] select-none",
        className,
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 600 540"
        overflow="visible"
        className="absolute inset-0 size-full"
        fill="none"
      >
        <defs>
          <filter id={id("blur")} x="-200" y="-200" width="1000" height="940" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="55" />
          </filter>
          <filter id={id("glow")} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="20" result="blur" />
            <feFlood className="[flood-color:var(--color-accent-cyan)]" floodOpacity="0.55" />
            <feComposite in2="blur" operator="in" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={id("dot")} x="-300%" y="-300%" width="700%" height="700%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="blur" />
            <feFlood className="[flood-color:var(--color-accent-cyan)]" floodOpacity="0.9" />
            <feComposite in2="blur" operator="in" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={id("screen")} x="-20%" y="-30%" width="140%" height="160%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="18" result="blur" />
            <feFlood className="[flood-color:var(--color-primary-brand)]" floodOpacity="0.35" />
            <feComposite in2="blur" operator="in" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id={id("core")} cx="300" cy="200" r="52" gradientUnits="userSpaceOnUse">
            <stop style={stop("primary-brand", 1)} />
            <stop offset="1" style={stop("secondary-dark", 1)} />
          </radialGradient>
          <linearGradient id={id("base")} x1="0" y1="512" x2="0" y2="532" gradientUnits="userSpaceOnUse">
            <stop style={stop("inverse-line", 1)} />
            <stop offset="1" style={stop("border-inverse", 1)} />
          </linearGradient>
          {LINKS.map(({ x1, x2 }, i) => (
            <linearGradient
              key={i}
              id={id(`link${i}`)}
              x1={x1}
              y1="0"
              x2={x2}
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop style={stop("accent-cyan", 0.9)} />
              <stop offset="1" style={stop("accent-violet", 0.6)} />
            </linearGradient>
          ))}
        </defs>

        {/* Halos (507:7864, 507:7865) */}
        <circle
          cx="300"
          cy="220"
          r="160"
          filter={`url(#${id("blur")})`}
          className="fill-primary-brand"
          fillOpacity="0.35"
        />
        <circle
          cx="430"
          cy="330"
          r="130"
          filter={`url(#${id("blur")})`}
          className="fill-accent-violet"
          fillOpacity="0.45"
        />

        {/* Orbites (507:7866 à 507:7868) */}
        <ellipse
          cx="300"
          cy="200"
          rx="249.5"
          ry="154.5"
          strokeDasharray="6 6"
          className="stroke-accent-cyan"
          strokeOpacity="0.3"
        />
        <ellipse
          cx="300"
          cy="200"
          rx="179.5"
          ry="111.1"
          className="stroke-accent-cyan"
          strokeOpacity="0.22"
        />
        <ellipse cx="300" cy="200" rx="109.5" ry="67.7" className="stroke-accent-cyan" strokeOpacity="0.3" />

        {/* Liaisons et flux */}
        {LINKS.map(({ d }, i) => (
          <path key={d} d={d} strokeWidth="1.5" stroke={`url(#${id(`link${i}`)})`} />
        ))}
        <path d="M300.75 200V318" strokeWidth="1.5" className="stroke-accent-cyan" strokeOpacity="0.6" />
        {FLUX.map(([cx, cy]) => (
          <circle key={cx} cx={cx} cy={cy} r="3" filter={`url(#${id("dot")})`} className="fill-accent-cyan" />
        ))}

        {/* Moteur IA (507:7879) : noyau, arcs, étoile */}
        <g filter={`url(#${id("glow")})`}>
          <circle cx="300" cy="200" r="52" fill={`url(#${id("core")})`} />
          <circle
            cx="300"
            cy="200"
            r="51.25"
            strokeWidth="1.5"
            className="stroke-accent-cyan"
            strokeOpacity="0.6"
          />
        </g>
        <g transform="translate(208 108)">
          {/* Arcs en rotation autour du noyau ; le cercle transparent centre la boîte de rotation. */}
          <g className="engine-ring origin-center [transform-box:fill-box]">
            <circle cx="92" cy="92" r="66" fill="none" />
            <path
              className="fill-accent-orange"
              d="M29.98 69.43C34.28 57.62 41.85 47.29 51.82 39.64 61.79 31.99 73.73 27.35 86.25 26.25 98.76 25.16 111.33 27.66 122.48 33.46 133.62 39.26 142.88 48.12 149.16 59L143.44 62.3C137.79 52.51 129.46 44.53 119.43 39.31 109.4 34.09 98.09 31.84 86.82 32.83 75.56 33.81 64.81 37.99 55.84 44.87 46.87 51.76 40.05 61.06 36.18 71.68Z"
            />
            <path
              className="fill-accent-cyan"
              d="M154.02 69.43C159.33 84.01 159.33 99.99 154.02 114.57 148.71 129.15 138.44 141.4 125 149.16L121.7 143.44C133.79 136.46 143.04 125.44 147.82 112.32 152.59 99.19 152.59 84.81 147.82 71.68Z"
            />
            <path
              className="fill-accent-violet"
              d="M149.16 125C142.39 136.73 132.17 146.09 119.89 151.82 107.62 157.54 93.88 159.35 80.54 157 67.2 154.65 54.91 148.25 45.33 138.67 35.75 129.09 29.35 116.8 27 103.46L33.5 102.32C35.62 114.32 41.38 125.38 50 134 58.62 142.62 69.68 148.38 81.69 150.5 93.69 152.61 106.06 150.99 117.1 145.84 128.15 140.68 137.35 132.26 143.44 121.7Z"
            />
          </g>
          <path
            className="stroke-text-inverse"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M88.56 97.83A3.33 3.33 0 0 0 86.17 95.44L75.94 92.8A.83.83 0 0 1 75.94 91.2L86.17 88.56A3.33 3.33 0 0 0 88.56 86.17L91.2 75.94A.83.83 0 0 1 92.8 75.94L95.44 86.17A3.33 3.33 0 0 0 97.83 88.56L108.06 91.2A.83.83 0 0 1 108.06 92.8L97.83 95.44A3.33 3.33 0 0 0 95.44 97.83L92.8 108.06A.83.83 0 0 1 91.2 108.06Z"
          />
        </g>

        {/* Ordinateur : tableau de bord (507:7926) */}
        <g filter={`url(#${id("screen")})`}>
          <rect x="150" y="318" width="300" height="190" rx="12" className="fill-secondary-dark" />
          <rect
            x="150.75"
            y="318.75"
            width="298.5"
            height="188.5"
            rx="11.25"
            strokeWidth="1.5"
            className="stroke-accent-cyan"
            strokeOpacity="0.35"
          />
          <rect
            x="162"
            y="330"
            width="70"
            height="8"
            rx="4"
            className="fill-text-inverse"
            fillOpacity="0.5"
          />
          <rect
            x="378"
            y="328"
            width="60"
            height="12"
            rx="6"
            className="fill-accent-cyan"
            fillOpacity="0.35"
          />
          {(["fill-accent-cyan", "fill-accent-orange", "fill-accent-violet-soft"] as const).map((fill, i) => (
            <g key={fill} transform={`translate(${162 + i * 94} 350)`}>
              <rect width="86" height="40" rx="8" className="fill-text-inverse" fillOpacity="0.06" />
              <rect
                x="8"
                y="8"
                width="30"
                height="5"
                rx="2.5"
                className="fill-text-inverse-muted"
                fillOpacity="0.6"
              />
              {/* Lilas de la maquette : violet de marque éclairci par le violet pâle (aucun token direct). */}
              {i === 2 && <rect x="8" y="20" width="48" height="10" rx="4" className="fill-accent-violet" />}
              <rect
                x="8"
                y="20"
                width="48"
                height="10"
                rx="4"
                className={fill}
                fillOpacity={i === 2 ? 0.55 : 0.9}
              />
            </g>
          ))}
          <path
            d="M164 478C200 468 216 438 250 444 284 450 300 418 332 416 364 414 382 430 436 402"
            strokeWidth="2"
            className="stroke-accent-cyan"
          />
          {BARS.map(([x, h]) => (
            <rect
              key={x}
              x={x}
              y={494 - h}
              width="16"
              height={h}
              rx="3"
              className="fill-accent-violet"
              fillOpacity="0.55"
            />
          ))}
        </g>
        <path
          d="M150 512H450L470 528C470 530.67 468.67 532 466 532H134C131.33 532 130 530.67 130 528Z"
          fill={`url(#${id("base")})`}
        />
      </svg>

      {/*
        Étiquette et cartes : tailles exprimées en largeur du visuel (cqw, 1 cqw = 6 px à 600 px),
        pour garder les proportions de Figma à toutes les largeurs, comme la maquette mobile
        (523:26165) qui réduit la composition entière, sous-titres compris.
      */}
      <span className="absolute top-[50.7%] left-1/2 -translate-x-1/2 rounded-full border border-accent-cyan/50 bg-glass-navy px-[2cqw] py-[1cqw] text-[2cqw] leading-normal font-semibold whitespace-nowrap text-text-inverse">
        {texts.engine}
      </span>

      {/* Sources (507:7888 à 507:7917) */}
      {NODES.map(({ key, icon: Icon, box, float }) => (
        <div
          key={key}
          className={cn(
            // Verre « Carte sur fond sombre » (§12 bis), avec l'ombre portée des cartes du hero
            "hero-card absolute flex items-center gap-[1.667cqw] rounded-[2.333cqw] border border-glass-dark-border bg-glass-dark px-[2cqw] py-[1.667cqw] shadow-hero-card [backdrop-filter:var(--glass-dark)]",
            box,
            float,
          )}
        >
          <span className="flex size-[5.333cqw] shrink-0 items-center justify-center rounded-[1.5cqw] bg-primary-brand/35 text-accent-cyan">
            <Icon aria-hidden strokeWidth={1.75} className="size-[3cqw]" />
          </span>
          <span className="flex flex-col gap-[0.333cqw] leading-normal whitespace-nowrap">
            <span className="text-[2.167cqw] font-semibold text-text-inverse">{texts.nodes[key].title}</span>
            <span className="text-[1.833cqw] text-text-inverse-muted">{texts.nodes[key].text}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
