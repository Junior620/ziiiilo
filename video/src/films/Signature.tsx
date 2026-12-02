/**
 * 1. Signature animée du logo · 8 s · 1080 × 1080.
 * 0–2 s : deux angles dessinent la fenêtre de mise au point, un trait cyan s'amorce.
 * 2–5 s : le balayage révèle le logo officiel par un masque ; le logo ne bouge pas.
 * 5–8 s : les repères s'effacent, le logo reste seul, centré, 3 s.
 */
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, c, p } from "../brand/brand";
import { BrandBackground, Logo } from "../components/ui";
import { EASE, prog, s } from "../lib/motion";

export const SIGNATURE = {
  durationInFrames: s(8),
  /** Réglages modifiables (secondes). */
  timing: {
    anglesFrom: 0.2,
    anglesTo: 1.2,
    traitFrom: 1.1,
    traitTo: 1.8,
    balayageFrom: 2.0,
    balayageTo: 5.0,
    effacementFrom: 5.0,
    effacementTo: 5.6,
  },
  logoWidth: 760,
};

export const Signature = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const T = SIGNATURE.timing;

  const lw = SIGNATURE.logoWidth;
  const lh = lw / 2;
  const x0 = (width - lw) / 2;
  const y0 = (height - lh) / 2;

  // Fenêtre de mise au point (un peu plus large que le logo)
  const pad = 56;
  const box = { x: x0 - pad, y: y0 - pad, w: lw + pad * 2, h: lh + pad * 2 };
  const arm = 92;

  const draw = prog(frame, s(T.anglesFrom), s(T.anglesTo), EASE.reveal);
  const fadeOut = 1 - prog(frame, s(T.effacementFrom), s(T.effacementTo), EASE.sweep);

  // Trait cyan : apparaît en haut du bord gauche, s'allonge, puis balaie
  const grow = prog(frame, s(T.traitFrom), s(T.traitTo), EASE.reveal);
  const sweep = prog(frame, s(T.balayageFrom), s(T.balayageTo), EASE.sweep);
  const lineX = box.x + sweep * box.w;
  const lineOpacity = grow * (1 - prog(frame, s(T.balayageTo) - 6, s(T.balayageTo) + 6, EASE.sweep));

  // Masque : tout ce qui est à gauche du trait est révélé (logo immobile)
  const revealW = Math.max(0, lineX - x0);

  const corner = (cx: number, cy: number, dx: number, dy: number) => {
    const len = arm * draw;
    return `M ${cx + dx * len} ${cy} L ${cx} ${cy} L ${cx} ${cy + dy * len}`;
  };

  return (
    <AbsoluteFill>
      <BrandBackground />

      {/* Traîne douce du balayage, sous le logo (le logo garde son dessin et sa couleur) */}
      {lineOpacity > 0 && sweep > 0 && (
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }} opacity={lineOpacity}>
            <defs>
              <linearGradient id="traine" x1="0" x2="1">
                <stop offset="0" stopColor={p("cyan-400")} stopOpacity={0} />
                <stop offset="1" stopColor={p("cyan-400")} stopOpacity={0.22} />
              </linearGradient>
            </defs>
              <rect
                x={Math.max(box.x, lineX - 160)}
                y={box.y + 8}
                width={Math.min(160, lineX - box.x)}
                height={box.h - 16}
                fill="url(#traine)"
              />
        </svg>
      )}

      {/* Logo révélé à travers un masque rectangulaire ; aucune transformation du logo */}
      <div
        style={{
          position: "absolute",
          left: x0,
          top: y0,
          width: lw,
          height: lh,
          clipPath: `inset(0 ${Math.max(0, lw - revealW)}px 0 0)`,
        }}
      >
        <Logo width={lw} />
      </div>

      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {/* Deux angles fins : haut gauche et bas droit */}
        <g opacity={fadeOut} stroke={c("text-inverse")} strokeWidth={3} fill="none" strokeLinecap="round">
          {draw > 0 && <path d={corner(box.x, box.y, 1, 1)} opacity={0.9} />}
          {draw > 0 && <path d={corner(box.x + box.w, box.y + box.h, -1, -1)} opacity={0.9} />}
        </g>

        {/* Trait cyan de balayage, avec une traîne douce */}
        {lineOpacity > 0 && (
          <g opacity={lineOpacity}>
            <rect
              x={lineX - 2}
              y={box.y + box.h / 2 - (box.h / 2) * grow}
              width={4}
              height={box.h * grow}
              rx={2}
              fill={c("accent-cyan")}
              style={{ filter: `drop-shadow(0 0 14px ${alpha(p("cyan-400"), 0.8)})` }}
            />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
