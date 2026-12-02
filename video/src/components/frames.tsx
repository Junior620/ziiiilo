/**
 * Cadres d'écran : navigateur, application métier à onglets, écran mobile.
 * Un écran prend forme quand son contour se trace (`trace` 0 → 1) puis que sa surface se pose.
 */
import type { CSSProperties, ReactNode } from "react";
import { Lock } from "lucide-react";
import { FONT, RADIUS, alpha, c, p, t } from "../brand/brand";
import { Skel } from "./ui";

export type Rect = { x: number; y: number; w: number; h: number };

export const lerpRect = (a: Rect, b: Rect, q: number): Rect => ({
  x: a.x + (b.x - a.x) * q,
  y: a.y + (b.y - a.y) * q,
  w: a.w + (b.w - a.w) * q,
  h: a.h + (b.h - a.h) * q,
});

/** Contour tracé (cyan) puis surface posée. */
export const TracedShell = ({
  rect,
  radius,
  trace,
  fill,
  children,
  surface = c("surface-default"),
  style,
}: {
  rect: Rect;
  radius: number;
  /** 0 → 1 : tracé du contour. */
  trace: number;
  /** 0 → 1 : surface et contenu. */
  fill: number;
  children?: ReactNode;
  surface?: string;
  style?: CSSProperties;
}) => (
  <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, ...style }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: radius,
        background: surface,
        // la surface se pose de haut en bas, sans passer par un gris délavé
        clipPath: fill < 1 ? `inset(0 0 ${(1 - fill) * 100}% 0 round ${radius}px)` : undefined,
        visibility: fill > 0 ? "visible" : "hidden",
        boxShadow: fill > 0.5 ? t("shadow-lg") : undefined,
        overflow: "hidden",
      }}
    >
      {children}
    </div>
    {trace > 0 && fill < 1 && (
      <svg width={rect.w} height={rect.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <rect
          x={1}
          y={1}
          width={Math.max(0, rect.w - 2)}
          height={Math.max(0, rect.h - 2)}
          rx={radius}
          fill="none"
          stroke={c("accent-cyan")}
          strokeWidth={2.5}
          pathLength={1}
          strokeDasharray={`${trace} 1`}
          opacity={1 - fill}
          style={{ filter: `drop-shadow(0 0 6px ${alpha(p("cyan-400"), 0.6)})` }}
        />
      </svg>
    )}
  </div>
);

/** Barre de navigateur (pastilles + adresse sans domaine réel). */
export const BrowserBar = ({ k = 1 }: { k?: number }) => (
  <div
    style={{
      height: 52 * k,
      background: c("background-muted"),
      borderBottom: `${k}px solid ${c("border-default")}`,
      display: "flex",
      alignItems: "center",
      gap: 8 * k,
      padding: `0 ${18 * k}px`,
    }}
  >
    {[c("window-red"), c("window-yellow"), c("window-green")].map((col) => (
      <span key={col} style={{ width: 12 * k, height: 12 * k, borderRadius: RADIUS.full, background: col }} />
    ))}
    <div
      style={{
        marginLeft: 18 * k,
        height: 30 * k,
        flex: 1,
        maxWidth: 420 * k,
        borderRadius: RADIUS.full,
        background: c("surface-default"),
        border: `${k}px solid ${c("border-default")}`,
        display: "flex",
        alignItems: "center",
        gap: 8 * k,
        padding: `0 ${12 * k}px`,
      }}
    >
      <Lock size={14 * k} color={c("text-muted")} strokeWidth={2} />
      <Skel w={150} h={8} k={k} />
    </div>
  </div>
);

/** Barre d'onglets de l'application métier. `active` peut être fractionnaire (glissement). */
export const Tabs = ({
  labels,
  active,
  k = 1,
  appear = 1,
}: {
  labels: string[];
  active: number;
  k?: number;
  appear?: number;
}) => {
  const tabW = 168 * k;
  return (
    <div
      style={{
        position: "relative",
        height: 64 * k,
        display: "flex",
        alignItems: "flex-end",
        padding: `0 ${24 * k}px`,
        borderBottom: `${k}px solid ${c("border-default")}`,
        background: c("surface-default"),
      }}
    >
      {labels.map((l, i) => {
        const on = Math.max(0, 1 - Math.abs(active - i));
        const a = Math.min(1, Math.max(0, appear * labels.length - i));
        return (
          <div
            key={l}
            style={{
              width: tabW,
              height: 52 * k,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT.body,
              fontWeight: 600,
              fontSize: 19 * k,
              color: on > 0.5 ? c("text-primary") : c("text-secondary"),
              opacity: a,
              transform: `translateY(${(1 - a) * 10}px)`,
            }}
          >
            {l}
          </div>
        );
      })}
      {active >= 0 && (
        <div
          style={{
            position: "absolute",
            left: 24 * k + active * tabW + 24 * k,
            bottom: -k,
            width: tabW - 48 * k,
            height: 4 * k,
            borderRadius: RADIUS.full,
            background: c("accent-cyan"),
            opacity: appear,
          }}
        />
      )}
    </div>
  );
};

/** Cadre de téléphone (bord bleu nuit, écran clair, encoche). Aucune main. */
export const PhoneBezel = ({ rect, opacity = 1, children }: { rect: Rect; opacity?: number; children?: ReactNode }) => (
  <div
    style={{
      position: "absolute",
      left: rect.x,
      top: rect.y,
      width: rect.w,
      height: rect.h,
      borderRadius: 52,
      background: p("navy-900"),
      border: `2px solid ${c("glass-card-border")}`,
      boxShadow: t("shadow-hero-card"),
      padding: 14,
      opacity,
    }}
  >
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 40, background: c("background-subtle"), overflow: "hidden" }}>
      <div style={{ position: "absolute", left: "50%", top: 12, width: 96, height: 26, marginLeft: -48, borderRadius: RADIUS.full, background: p("navy-900"), zIndex: 5 }} />
      {children}
    </div>
  </div>
);
