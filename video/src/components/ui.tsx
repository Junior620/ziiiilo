/**
 * Composants d'interface des films, reconstruits d'après ceux du site
 * (src/components/ui : Form.tsx, Button.tsx, StatusBadge.tsx) avec les mêmes tokens.
 * Les composants du site dépendent de Next.js (Link, next/image, next-intl) et ne
 * s'importent pas tels quels dans Remotion : on en reprend les mesures et les états.
 * `k` = facteur d'échelle (1 = taille du site ; les films agrandissent pour la lecture vidéo).
 */
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img } from "remotion";
import { Check } from "lucide-react";
import { FONT, LOGO, MOTIF_ANNEAU, RADIUS, alpha, c, p, t } from "../brand/brand";
import { EASE, caretOn, prog } from "../lib/motion";

/* ---------- Fonds ---------- */

/** Fond de marque bleu nuit (--gradient-hero) avec profondeur violette discrète. */
export const BrandBackground = ({ glow = true, ring = 0 }: { glow?: boolean; ring?: number }) => (
  <AbsoluteFill style={{ background: t("gradient-hero") }}>
    {glow && (
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 55% at 85% 100%, ${alpha(p("violet-600"), 0.32)} 0%, transparent 70%),
            radial-gradient(45% 40% at 8% 0%, ${alpha(p("blue-500"), 0.14)} 0%, transparent 70%)`,
        }}
      />
    )}
    {ring > 0 && (
      <Img
        src={MOTIF_ANNEAU}
        style={{
          position: "absolute",
          right: "-12%",
          bottom: "-18%",
          width: "62%",
          opacity: ring,
        }}
      />
    )}
  </AbsoluteFill>
);

/* ---------- Logo ---------- */

/** Logo officiel, proportions d'origine (2:1), jamais recoloré. Fond sombre = monochrome blanc. */
export const Logo = ({
  width,
  variant = "blanc",
  style,
}: {
  width: number;
  variant?: "blanc" | "couleur";
  style?: CSSProperties;
}) => (
  <Img
    src={LOGO[variant]}
    alt="ZIIIILO"
    style={{ width, height: width / LOGO.ratio, display: "block", ...style }}
  />
);

/* ---------- Surfaces ---------- */

export const Card = ({
  children,
  style,
  k = 1,
  dark = false,
}: {
  children?: ReactNode;
  style?: CSSProperties;
  k?: number;
  dark?: boolean;
}) => (
  <div
    style={{
      position: "absolute",
      background: dark ? c("surface-inverse-raised") : c("surface-default"),
      borderRadius: RADIUS.lg * k,
      boxShadow: dark ? t("shadow-hero-card") : t("shadow-lg"),
      border: dark ? `${k}px solid ${c("glass-card-border")}` : undefined,
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

/* ---------- Champ texte (Champ/Texte 10:285) ---------- */

export type FieldState = "default" | "focus" | "filled" | "valid";

export const Field = ({
  label,
  value,
  placeholder,
  state = "default",
  caret = false,
  frame = 0,
  typingUntil = -1,
  k = 1,
  width,
  highlight = 0,
  style,
}: {
  label?: string;
  value: string;
  placeholder?: string;
  state?: FieldState;
  caret?: boolean;
  frame?: number;
  typingUntil?: number;
  k?: number;
  width: number;
  /** 0 → 1 : bordure cyan de repère (donnée qui circule). */
  highlight?: number;
  style?: CSSProperties;
}) => {
  const focus = state === "focus";
  const borderColor =
    highlight > 0
      ? c("accent-cyan")
      : focus
        ? c("border-focus")
        : state === "valid"
          ? c("success-default")
          : c("border-input");
  const bw = focus || highlight > 0 ? 2 * k : 1 * k;
  return (
    <div style={{ width, display: "flex", flexDirection: "column", gap: 8 * k, ...style }}>
      {label && (
        <div
          style={{
            fontFamily: FONT.body,
            fontWeight: 600,
            fontSize: 14 * k,
            lineHeight: `${20 * k}px`,
            color: c("text-primary"),
          }}
        >
          {label}
        </div>
      )}
      <div
        style={{
          height: 52 * k,
          borderRadius: RADIUS.md * k,
          border: `${bw}px solid ${borderColor}`,
          background: c("surface-default"),
          boxShadow: focus
            ? `0 0 0 ${4 * k}px ${alpha(p("blue-500"), 0.28)}`
            : highlight > 0
              ? `0 0 ${24 * k * highlight}px ${alpha(p("cyan-400"), 0.45 * highlight)}`
              : undefined,
          display: "flex",
          alignItems: "center",
          // le texte ne bouge pas quand la bordure s'épaissit
          padding: `0 ${16 * k - (bw - k)}px`,
          fontFamily: FONT.body,
          fontWeight: 500,
          fontSize: 16 * k,
          color: value ? c("text-primary") : c("text-muted"),
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        <span>{value || (caret ? "" : placeholder)}</span>
        {caret && caretOn(frame, typingUntil) && (
          <span
            style={{
              display: "inline-block",
              width: 2 * k,
              height: 22 * k,
              marginLeft: 2 * k,
              background: c("border-focus"),
            }}
          />
        )}
        {state === "valid" && (
          <Check
            size={20 * k}
            strokeWidth={2.25}
            color={c("success-default")}
            style={{ marginLeft: "auto" }}
          />
        )}
      </div>
    </div>
  );
};

/* ---------- Bouton (4:481) ---------- */

export const Button = ({
  label,
  k = 1,
  pressed = 0,
  loading = false,
  frame = 0,
  icon,
  variant = "primary",
  style,
}: {
  label: string;
  k?: number;
  /** 0 → 1 : état pressé (fond plus soutenu, léger enfoncement). */
  pressed?: number;
  loading?: boolean;
  frame?: number;
  icon?: ReactNode;
  variant?: "primary" | "secondary" | "inverse";
  style?: CSSProperties;
}) => {
  const bg =
    variant === "secondary"
      ? c("surface-default")
      : variant === "inverse"
        ? c("surface-default")
        : pressed > 0.5 || loading
          ? c("primary-hover")
          : c("primary-default");
  const fg = variant === "primary" ? c("text-inverse") : c("text-primary");
  return (
    <div
      style={{
        height: 52 * k,
        padding: `0 ${26 * k}px`,
        borderRadius: RADIUS.full,
        background: bg,
        color: fg,
        border: variant === "secondary" ? `${k}px solid ${c("border-strong")}` : undefined,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10 * k,
        fontFamily: FONT.body,
        fontWeight: 600,
        fontSize: 16 * k,
        transform: `scale(${1 - 0.04 * pressed})`,
        boxShadow: variant === "primary" ? t("shadow-sm") : undefined,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {loading && <Spinner size={20 * k} frame={frame} color={c("text-inverse")} />}
      <span>{label}</span>
      {!loading && icon}
    </div>
  );
};

/** Indicateur de chargement : 1 tour / 0,9 s (§8 v2.8). */
export const Spinner = ({ size, frame, color }: { size: number; frame: number; color: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `rotate(${(frame / 27) * 360}deg)` }}>
    <circle cx="12" cy="12" r="9" fill="none" stroke={alpha("#ffffff", 0.3)} strokeWidth="3" /* tokens-ok : piste blanche du spinner */ />
    <path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/* ---------- Statuts (Badge 4:565) : icône + libellé, jamais la couleur seule ---------- */

export type Tone = "success" | "warning" | "info" | "neutral" | "cyan";

const toneColors: Record<Tone, [string, string]> = {
  success: [c("success-subtle"), c("success-default")],
  warning: [c("warning-subtle"), c("warning-default")],
  info: [c("primary-soft"), c("primary-hover")],
  neutral: [c("background-muted"), c("text-secondary")],
  cyan: [c("accent-cyan-soft"), c("primary-hover")],
};

export const Pill = ({
  children,
  tone = "neutral",
  k = 1,
  icon,
  style,
}: {
  children: ReactNode;
  tone?: Tone;
  k?: number;
  icon?: ReactNode;
  style?: CSSProperties;
}) => {
  const [bg, fg] = toneColors[tone];
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6 * k,
        height: 28 * k,
        padding: `0 ${12 * k}px`,
        borderRadius: RADIUS.full,
        background: bg,
        color: fg,
        fontFamily: FONT.body,
        fontWeight: 600,
        fontSize: 13 * k,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {icon}
      {children}
    </div>
  );
};

/** Référence de dossier (repère visible d'un écran à l'autre). */
export const RefChip = ({
  code,
  k = 1,
  glow = 0,
  dark = false,
  style,
}: {
  code: string;
  k?: number;
  glow?: number;
  dark?: boolean;
  style?: CSSProperties;
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      height: 32 * k,
      padding: `0 ${12 * k}px`,
      borderRadius: RADIUS.sm * k,
      background: dark ? alpha(p("cyan-400"), 0.16) : c("accent-cyan-soft"),
      border: `${1.5 * k}px solid ${c("accent-cyan")}`,
      color: dark ? c("text-accent-on-dark") : c("primary-hover"),
      fontFamily: FONT.mono,
      fontWeight: 500,
      fontSize: 16 * k,
      letterSpacing: "0.02em",
      boxShadow: glow > 0 ? `0 0 ${28 * k * glow}px ${alpha(p("cyan-400"), 0.55 * glow)}` : undefined,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {code}
  </div>
);

/* ---------- Curseur et contact tactile ---------- */

/** Pointeur flèche (aucune main, aucun doigt). `press` 0 → 1 au clic. */
export const Cursor = ({
  x,
  y,
  size = 40,
  press = 0,
  opacity = 1,
}: {
  x: number;
  y: number;
  size?: number;
  press?: number;
  opacity?: number;
}) => (
  <svg
    width={size}
    height={size * 1.25}
    viewBox="0 0 24 30"
    style={{
      position: "absolute",
      left: x - size * 0.12,
      top: y - size * 0.06,
      opacity,
      transform: `scale(${1 - 0.12 * press})`,
      transformOrigin: "12% 6%",
      filter: `drop-shadow(0 ${size * 0.08}px ${size * 0.12}px ${alpha(p("navy-950"), 0.45)})`,
      overflow: "visible",
    }}
  >
    <path
      d="M3 1.5 L3 23 L8.6 17.8 L12.4 26.6 L16 25 L12.3 16.4 L19.8 16.4 Z"
      fill={c("text-inverse")}
      stroke={p("navy-900")}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

/** Anneau bref au point de contact (interaction tactile). */
export const TapRing = ({
  x,
  y,
  frame,
  at,
  radius = 44,
  color = c("accent-cyan"),
}: {
  x: number;
  y: number;
  frame: number;
  at: number;
  radius?: number;
  color?: string;
}) => {
  const q = prog(frame, at, at + 16, EASE.reveal);
  if (frame < at || q >= 1) return null;
  const r = radius * (0.35 + 0.65 * q);
  return (
    <svg
      style={{ position: "absolute", left: x - radius * 1.2, top: y - radius * 1.2, overflow: "visible" }}
      width={radius * 2.4}
      height={radius * 2.4}
    >
      <circle cx={radius * 1.2} cy={radius * 1.2} r={r * 0.28} fill={alpha(p("cyan-400"), 0.35 * (1 - q))} />
      <circle
        cx={radius * 1.2}
        cy={radius * 1.2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={radius * 0.09 * (1 - q * 0.6)}
        opacity={1 - q}
      />
    </svg>
  );
};

/** Clic de souris : petit anneau, plus discret que le contact tactile. */
export const ClickRing = (props: { x: number; y: number; frame: number; at: number; radius?: number }) => (
  <TapRing {...props} radius={props.radius ?? 26} />
);

/* ---------- Libellés ---------- */

/** Mention discrète « Démonstration illustrative » / « Données d'illustration ». */
export const IllustrationTag = ({
  text,
  k = 1,
  style,
}: {
  text: string;
  k?: number;
  style?: CSSProperties;
}) => (
  <div
    style={{
      position: "absolute",
      display: "inline-flex",
      alignItems: "center",
      gap: 8 * k,
      fontFamily: FONT.body,
      fontWeight: 500,
      fontSize: 14 * k,
      color: c("text-inverse-muted"),
      letterSpacing: "0.04em",
      ...style,
    }}
  >
    <span
      style={{
        width: 8 * k,
        height: 8 * k,
        borderRadius: RADIUS.full,
        border: `${1.5 * k}px solid ${c("text-inverse-muted")}`,
      }}
    />
    {text}
  </div>
);

/** Surtitre (Overline 12/16, +12 %). */
export const Overline = ({ children, k = 1, color = c("text-accent-on-dark") }: { children: ReactNode; k?: number; color?: string }) => (
  <div
    style={{
      fontFamily: FONT.body,
      fontWeight: 600,
      fontSize: 12 * k,
      lineHeight: `${16 * k}px`,
      letterSpacing: "0.12em",
      textTransform: "uppercase",
      color,
    }}
  >
    {children}
  </div>
);

/** Barre grise (contenu secondaire non lu : aucun texte inventé). */
export const Skel = ({ w, h = 12, k = 1, dark = false, style }: { w: number | string; h?: number; k?: number; dark?: boolean; style?: CSSProperties }) => (
  <div
    style={{
      width: typeof w === "number" ? w * k : w,
      height: h * k,
      borderRadius: RADIUS.full,
      background: dark ? c("inverse-line") : c("border-default"),
      ...style,
    }}
  />
);
