/**
 * Mouvement : tout est une fonction pure du numéro d'image (30 i/s).
 * Courbes reprises des tokens du site (docs/DESIGN.md §8) : reveal, sweep, ui.
 */
import { Easing, interpolate } from "remotion";
import { TOKENS } from "../brand/tokens.generated";

export const FPS = 30;

/** Secondes → images. */
export const s = (seconds: number) => Math.round(seconds * FPS);

const bezier = (token: string) => {
  const m = token.match(/cubic-bezier\(([^)]+)\)/);
  if (!m) throw new Error(`courbe invalide : ${token}`);
  const [a, b, c, d] = m[1].split(",").map(Number);
  return Easing.bezier(a, b, c, d);
};

/** Courbes du design system. */
export const EASE = {
  /** « Sortie » Figma : entrées, révélations. */
  reveal: bezier(TOKENS["ease-reveal"]),
  /** « Entrée-sortie » : balayages, déplacements de caméra, translations. */
  sweep: bezier(TOKENS["ease-sweep"]),
  /** Micro-interactions (§9). */
  ui: bezier(TOKENS["ease-ui"]),
  linear: (t: number) => t,
};

type Ease = (t: number) => number;

/** Progression 0 → 1 entre deux images, bornée. */
export const prog = (frame: number, from: number, to: number, ease: Ease = EASE.sweep) =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/** Interpolation bornée d'une valeur entre deux images. */
export const tween = (
  frame: number,
  from: number,
  to: number,
  a: number,
  b: number,
  ease: Ease = EASE.sweep,
) => a + (b - a) * prog(frame, from, to, ease);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Zoom en espace logarithmique : vitesse de travelling constante. */
export const logLerp = (a: number, b: number, t: number) => a * (b / a) ** t;

export type Key = { f: number; v: number; ease?: Ease };

/** Images clés : valeur tenue avant la première et après la dernière clé. */
export const keys = (frame: number, ks: Key[]) => {
  if (frame <= ks[0].f) return ks[0].v;
  for (let i = 1; i < ks.length; i++) {
    if (frame <= ks[i].f) {
      const p = prog(frame, ks[i - 1].f, ks[i].f, ks[i].ease ?? EASE.sweep);
      return lerp(ks[i - 1].v, ks[i].v, p);
    }
  }
  return ks[ks.length - 1].v;
};

/** Nombre de caractères tapés : frappe régulière, une lettre toutes les `perChar` images. */
export const typed = (text: string, frame: number, start: number, perChar = 2) => {
  const n = Math.max(0, Math.min(text.length, Math.floor((frame - start) / perChar) + 1));
  return frame < start ? "" : text.slice(0, n);
};

/** Fin de frappe (image où le dernier caractère apparaît). */
export const typedEnd = (text: string, start: number, perChar = 2) => start + (text.length - 1) * perChar;

/** Curseur de saisie : 0,5 s allumé / 0,5 s éteint (§8), allumé pendant la frappe. */
export const caretOn = (frame: number, typingUntil = -1) =>
  frame <= typingUntil + 2 || Math.floor(frame / 15) % 2 === 0;

/** Entrée « RevealLines » (§8) : y + distance, flou, opacité. */
export const reveal = (frame: number, start: number, duration = s(0.8), distance = 20, blur = 10) => {
  const p = prog(frame, start, start + duration, EASE.reveal);
  return {
    opacity: p,
    transform: `translateY(${(1 - p) * distance}px)`,
    filter: p < 1 ? `blur(${(1 - p) * blur}px)` : undefined,
  };
};

/** Sortie courte vers le haut. */
export const leave = (frame: number, start: number, duration = s(0.35), distance = 16) => {
  const p = prog(frame, start, start + duration, EASE.sweep);
  return { opacity: 1 - p, transform: `translateY(${-p * distance}px)` };
};
