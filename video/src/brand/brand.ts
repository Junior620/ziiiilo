/**
 * Marque : couleurs (tokens du site), polices (TTF du site), logo officiel (public/brand).
 * Rien n'est recopié : les fichiers sont importés depuis le dépôt du site.
 */
import { continueRender, delayRender } from "remotion";
import { TOKENS, type TokenName } from "./tokens.generated";

import soraSemiBold from "../../../src/assets/og-fonts/Sora-SemiBold.ttf";
import interMedium from "../../../src/assets/og-fonts/Inter-Medium.ttf";
import interSemiBold from "../../../src/assets/og-fonts/Inter-SemiBold.ttf";
import monoMedium from "../../../src/assets/og-fonts/JetBrainsMono-Medium.ttf";

/** Logo officiel (docs/DESIGN.md §11) : jamais redessiné, recoloré ni étiré. Ratio 2:1. */
import logoBlanc from "../../../public/brand/ziiiilo-logo-blanc.svg";
import logoCouleur from "../../../public/brand/ziiiilo-logo-couleur.svg";
import motifAnneau from "../../../public/brand/motif-anneau.svg";

export const LOGO = { blanc: logoBlanc, couleur: logoCouleur, ratio: 2 } as const;
export const MOTIF_ANNEAU = motifAnneau;

/** Couleur sémantique : `c("accent-cyan")` → `--color-accent-cyan`. */
export const c = (name: string) => {
  const key = `color-${name}` as TokenName;
  const v = TOKENS[key];
  if (!v) throw new Error(`token couleur inconnu : ${key}`);
  return v as string;
};
/** Primitive : `p("navy-950")`. Réservé aux fonds et dégradés de marque. */
export const p = (name: string) => {
  const v = TOKENS[`primitive-${name}` as TokenName];
  if (!v) throw new Error(`primitive inconnue : ${name}`);
  return v as string;
};
/** Valeur brute d'un token (dégradé, ombre, rayon…). */
export const t = (name: TokenName) => TOKENS[name] as string;

/** Couleur hex + opacité. */
export const alpha = (hex: string, a: number) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${a})`;
};

export const RADIUS = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  full: 999,
} as const;

export const FONT = {
  display: "'Sora', sans-serif",
  body: "'Inter', sans-serif",
  mono: "'JetBrains Mono', monospace",
} as const;

const faces: [string, string, string][] = [
  ["Sora", soraSemiBold, "600"],
  ["Inter", interMedium, "500"],
  ["Inter", interSemiBold, "600"],
  ["JetBrains Mono", monoMedium, "500"],
];

let loaded = false;
/** Charge les polices avant la première image (rendu identique à chaque export). */
export const loadFonts = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("Polices ZIIIILO");
  Promise.all(
    faces.map(([family, url, weight]) => {
      const face = new FontFace(family, `url(${url}) format("truetype")`, { weight });
      document.fonts.add(face);
      return face.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
