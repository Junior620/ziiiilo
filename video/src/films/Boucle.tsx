/**
 * 2. Boucle technologique en relief · 12 s · 1920 × 1080 · cycle de 360 images.
 * Circuit fermé en vue isométrique : branche avant basse (z = 0), branche de retour haute.
 * Position de l'impulsion, intensité et caméra sont des fonctions périodiques de
 * u = image / 360 : l'image théorique 360 est identique à l'image 0.
 * Le centre reste dégagé pour un titre. Variante `logo` : logo fixe en coin.
 */
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { alpha, c, p } from "../brand/brand";
import { Logo } from "../components/ui";

export const BOUCLE = {
  cycle: 360,
  /** Hauteur de la branche haute (unités du plan). */
  hauteur: 118,
  /** Ralentissement autour du nœud arrière (0 = vitesse constante). */
  ralenti: 0.5,
  /** Longueur de la traîne lumineuse (fraction du circuit). */
  traine: 0.15,
  /** Amplitude de la caméra (radians de lacet, pixels de panoramique). */
  camLacet: 0.07,
  camPan: 26,
};

const TAU = Math.PI * 2;
const N = 720;

type P3 = { x: number; y: number; z: number };

const smooth = (a: number, b: number, v: number) => {
  const q = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return q * q * (3 - 2 * q);
};

/** Point du circuit pour q ∈ [0, 1) : 0 = nœud avant, 0,5 = nœud arrière. */
const circuit = (q: number): P3 => {
  // Super-ellipse (n = 4) : coins arrondis, droite d'abord (branche basse)
  const phi = Math.PI / 4 - TAU * q;
  const n = 4;
  const cx = Math.cos(phi);
  const sy = Math.sin(phi);
  const r = (Math.abs(cx) ** n + Math.abs(sy) ** n) ** (-1 / n);
  const x = 360 * r * cx;
  const y = 360 * r * sy;
  // Profil de hauteur : branche aller basse, montée vers le nœud arrière, retour en hauteur,
  // descente juste avant le nœud avant.
  const H = BOUCLE.hauteur;
  const z = H * (smooth(0.3, 0.42, q) - smooth(0.86, 0.97, q));
  return { x, y, z };
};

/** Projection isométrique avec lacet de caméra δ. */
const project = (pt: P3, yaw: number, s: number, ox: number, oy: number) => {
  const th = Math.PI / 4 + yaw;
  const xr = pt.x * Math.cos(th) - pt.y * Math.sin(th);
  const yr = pt.x * Math.sin(th) + pt.y * Math.cos(th);
  return { X: ox + s * xr * 1.2247, Y: oy + s * (yr * 0.7071 - pt.z), depth: yr };
};

const samples: P3[] = Array.from({ length: N }, (_, i) => circuit(i / N));

/** Distance circulaire sur [0, 1). */
const cdist = (a: number, b: number) => {
  const d = Math.abs(a - b) % 1;
  return Math.min(d, 1 - d);
};

/** Traces décoratives fines (circuit imprimé), au sol, hors du centre. */
const decor: P3[][] = [
  // décalages extérieurs du circuit
  ...[52, 92].map((off) =>
    Array.from({ length: 181 }, (_, i) => {
      const q = i / 180;
      const pt = circuit(q);
      const len = Math.hypot(pt.x, pt.y);
      return { x: pt.x * (1 + off / len), y: pt.y * (1 + off / len), z: 0 };
    }),
  ),
];

/** Pistes courtes à angles de 45°, partant des nœuds vers l'extérieur. */
const stubs: P3[][] = [
  [
    { x: 300, y: 300, z: 0 },
    { x: 420, y: 330, z: 0 },
    { x: 470, y: 380, z: 0 },
    { x: 520, y: 380, z: 0 },
  ],
  [
    { x: 300, y: 300, z: 0 },
    { x: 330, y: 420, z: 0 },
    { x: 380, y: 470, z: 0 },
    { x: 380, y: 520, z: 0 },
  ],
  [
    { x: -300, y: -300, z: 0 },
    { x: -430, y: -320, z: 0 },
    { x: -480, y: -370, z: 0 },
    { x: -540, y: -370, z: 0 },
  ],
  [
    { x: -300, y: -300, z: 0 },
    { x: -320, y: -430, z: 0 },
    { x: -370, y: -480, z: 0 },
    { x: -370, y: -540, z: 0 },
  ],
];

export const Boucle = ({ logo = false }: { logo?: boolean }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = (frame % BOUCLE.cycle) / BOUCLE.cycle;

  // Position de l'impulsion : u + k·sin(2πu)/2π → plus lente autour du nœud arrière
  const k = BOUCLE.ralenti;
  const q = (((u + (k * Math.sin(TAU * u)) / TAU) % 1) + 1) % 1;

  // Caméra : lacet et panoramique périodiques, maximum pendant le contournement arrière
  const yaw = BOUCLE.camLacet * Math.sin(TAU * (u - 0.2));
  const panX = BOUCLE.camPan * Math.sin(TAU * (u - 0.2));
  const panY = BOUCLE.camPan * 0.35 * Math.sin(TAU * (2 * u));

  const scale = 0.9;
  const ox = width / 2 + panX;
  const oy = height / 2 + 54 + panY;
  const P = (pt: P3) => project(pt, yaw, scale, ox, oy);

  // Intensité de l'impulsion (respiration périodique) et éclat aux nœuds
  const intensity = 0.82 + 0.18 * Math.cos(TAU * (u * 2));
  const nodeFront = Math.exp(-((cdist(q, 0) / 0.045) ** 2));
  const nodeBack = Math.exp(-((cdist(q, 0.5) / 0.06) ** 2));

  // Plan arrière : décalé par parallaxe (moitié du panoramique, sens opposé)
  const back = { x: -panX * 0.6, y: -panY * 0.6 };

  // Tronçons du circuit triés par profondeur (peintre)
  const CH = 60;
  const chunks = Array.from({ length: CH }, (_, ci) => {
    const pts: P3[] = [];
    for (let i = 0; i <= N / CH; i++) pts.push(samples[(ci * (N / CH) + i) % N]);
    const proj = pts.map(P);
    const depth = proj.reduce((a, b) => a + b.depth, 0) / proj.length;
    const zAvg = pts.reduce((a, b) => a + b.z, 0) / pts.length;
    return { ci, pts, proj, depth, zAvg };
  }).sort((a, b) => a.depth - b.depth);

  const line = (pts: { X: number; Y: number }[]) => pts.map((pp, i) => `${i ? "L" : "M"}${pp.X.toFixed(2)} ${pp.Y.toFixed(2)}`).join(" ");

  // Ombres courtes au sol (lumière haut gauche) : décalage proportionnel à la hauteur
  const shadowPts = samples
    .filter((_, i) => i % 2 === 0)
    .map((pt) => ({ ...pt, x: pt.x + pt.z * 0.28, y: pt.y + pt.z * 0.18, z: 0 }));

  // Traîne lumineuse
  const trailSegs = 36;
  const trail = Array.from({ length: trailSegs }, (_, i) => {
    const a = q - BOUCLE.traine * (1 - i / trailSegs);
    const b = q - BOUCLE.traine * (1 - (i + 1) / trailSegs);
    const pa = P(circuit(((a % 1) + 1) % 1));
    const pb = P(circuit(((b % 1) + 1) % 1));
    return { pa, pb, o: ((i + 1) / trailSegs) ** 1.6 };
  });

  const pulse3 = circuit(q);
  const pulse = P(pulse3);
  const pulseGround = P({ ...pulse3, z: 0 });

  const F = circuit(0);
  const B = circuit(0.5);

  const cyl = (pt: P3, rx: number, h: number, key: string, glow: number) => {
    const top = P({ ...pt, z: pt.z + h });
    const bot = P({ ...pt, z: pt.z });
    const ry = rx * 0.5;
    return (
      <g key={key}>
        <path
          d={`M${bot.X - rx} ${bot.Y} A${rx} ${ry} 0 0 0 ${bot.X + rx} ${bot.Y} L${top.X + rx} ${top.Y} A${rx} ${ry} 0 0 1 ${top.X - rx} ${top.Y} Z`}
          fill={p("navy-900")}
          stroke={alpha(p("cyan-300"), 0.25)}
          strokeWidth={1.2}
        />
        <ellipse cx={top.X} cy={top.Y} rx={rx} ry={ry} fill={p("navy-800")} stroke={alpha(p("cyan-400"), 0.45 + 0.55 * glow)} strokeWidth={2} />
        <ellipse cx={top.X} cy={top.Y} rx={rx * 0.55} ry={ry * 0.55} fill="none" stroke={alpha(p("cyan-300"), 0.25 + 0.5 * glow)} strokeWidth={1.5} />
        <ellipse cx={top.X} cy={top.Y} rx={rx * 0.22} ry={ry * 0.22} fill={alpha(p("cyan-400"), 0.35 + 0.65 * glow)} />
      </g>
    );
  };

  return (
    <AbsoluteFill style={{ background: c("background-inverse") }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="fond" cx="50%" cy="42%" r="70%">
            <stop offset="0" stopColor={p("navy-900")} />
            <stop offset="1" stopColor={p("navy-950")} />
          </radialGradient>
          <radialGradient id="violet" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor={p("violet-600")} stopOpacity={0.42} />
            <stop offset="1" stopColor={p("violet-600")} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="halo" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor={p("cyan-400")} stopOpacity={0.55} />
            <stop offset="0.4" stopColor={p("cyan-400")} stopOpacity={0.16} />
            <stop offset="1" stopColor={p("cyan-400")} stopOpacity={0} />
          </radialGradient>
          <filter id="flou" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <filter id="lueur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        <rect width={width} height={height} fill="url(#fond)" />

        {/* Plan arrière (parallaxe) : profondeur violette et trame de points */}
        <g transform={`translate(${back.x} ${back.y})`}>
          <ellipse cx={width / 2} cy={height * 0.3} rx={760} ry={330} fill="url(#violet)" />
          {Array.from({ length: 13 }, (_, i) =>
            Array.from({ length: 13 }, (_, j) => {
              const g = P({ x: (i - 6) * 120, y: (j - 6) * 120, z: 0 });
              const d = Math.hypot(i - 6, j - 6);
              if (d < 3.2) return null;
              return <circle key={`${i}-${j}`} cx={g.X - panX} cy={g.Y - panY} r={1.6} fill={alpha(p("cyan-300"), 0.18)} />;
            }),
          )}
        </g>

        {/* Traces décoratives au sol */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {decor.map((d, i) => (
            <path key={i} d={line(d.map(P))} stroke={alpha(p("cyan-300"), i === 0 ? 0.16 : 0.09)} strokeWidth={1.4} />
          ))}
          {stubs.map((d, i) => {
            const pts = d.map(P);
            const end = pts[pts.length - 1];
            return (
              <g key={i}>
                <path d={line(pts)} stroke={alpha(p("cyan-300"), 0.2)} strokeWidth={1.6} />
                <circle cx={end.X} cy={end.Y} r={4} fill="none" stroke={alpha(p("cyan-300"), 0.35)} strokeWidth={1.4} />
              </g>
            );
          })}
        </g>

        {/* Ombres courtes au sol */}
        <path
          d={line(shadowPts.map(P)) + " Z"}
          fill="none"
          stroke={alpha(p("navy-950"), 0.85)}
          strokeWidth={30}
          strokeLinejoin="round"
          filter="url(#flou)"
        />

        {/* Lueur localisée au sol sous l'impulsion */}
        <ellipse
          cx={pulseGround.X}
          cy={pulseGround.Y}
          rx={150}
          ry={75}
          fill="url(#halo)"
          opacity={0.55 * intensity}
        />


        {/* Circuit : paroi, dessus, arête, rainure ; piliers sous la branche haute */}
        {chunks.map(({ ci, pts, proj, zAvg }) => {
          const wall = proj.map((pp) => ({ X: pp.X, Y: pp.Y + 12 }));
          const pillar = ci % 4 === 0 && zAvg > 30;
          const mid = pts[Math.floor(pts.length / 2)];
          const top = P(mid);
          const foot = P({ ...mid, z: 0 });
          return (
            <g key={ci} fill="none" strokeLinecap="round" strokeLinejoin="round">
              {pillar && (
                <g>
                  <line x1={foot.X} y1={foot.Y} x2={top.X} y2={top.Y + 12} stroke={p("navy-900")} strokeWidth={10} />
                  <line x1={foot.X + 3} y1={foot.Y} x2={top.X + 3} y2={top.Y + 12} stroke={alpha(p("violet-600"), 0.55)} strokeWidth={2} />
                  <ellipse cx={foot.X} cy={foot.Y} rx={12} ry={6} fill={alpha(p("navy-950"), 0.8)} />
                </g>
              )}
              <path d={line(wall)} stroke={p("navy-950")} strokeWidth={24} />
              <path d={line(proj)} stroke={p("navy-800")} strokeWidth={24} />
            </g>
          );
        })}

        {/* Arête claire et rainure centrale, tracées d'un seul trait (aucun raccord visible) */}
        {(() => {
          const all = samples.map(P);
          return (
            <g fill="none" strokeLinejoin="round">
              <path d={line(all.map((pp) => ({ X: pp.X, Y: pp.Y - 9 }))) + " Z"} stroke={alpha(p("cyan-300"), 0.3)} strokeWidth={1.4} />
              <path d={line(all) + " Z"} stroke={p("navy-950")} strokeWidth={4} />
            </g>
          );
        })()}

        {/* Nœud avant (au sol), posé sur la piste */}
        {cyl(F, 54, 18, "F", nodeFront)}

        {/* Nœud arrière (en hauteur, sur pilier) */}
        {(() => {
          const top = P(B);
          const foot = P({ ...B, z: 0 });
          return (
            <g>
              <line x1={foot.X} y1={foot.Y} x2={top.X} y2={top.Y} stroke={p("navy-900")} strokeWidth={30} />
              <line x1={foot.X + 9} y1={foot.Y} x2={top.X + 9} y2={top.Y} stroke={alpha(p("violet-600"), 0.6)} strokeWidth={3} />
              <ellipse cx={foot.X} cy={foot.Y} rx={36} ry={18} fill={alpha(p("navy-950"), 0.85)} />
              <ellipse cx={top.X} cy={top.Y} rx={120} ry={60} fill="url(#violet)" opacity={0.6 + 0.4 * nodeBack} />
            </g>
          );
        })()}
        {cyl(B, 54, 18, "B", nodeBack)}

        {/* Traîne : la piste s'éclaire brièvement derrière l'impulsion */}
        <g strokeLinecap="round">
          {trail.map(({ pa, pb, o }, i) => (
            <line key={i} x1={pa.X} y1={pa.Y} x2={pb.X} y2={pb.Y} stroke={alpha(p("cyan-400"), 0.85 * o * intensity)} strokeWidth={8} />
          ))}
          <g filter="url(#lueur)">
            {trail.map(({ pa, pb, o }, i) =>
              i % 2 ? null : (
                <line key={i} x1={pa.X} y1={pa.Y} x2={pb.X} y2={pb.Y} stroke={alpha(p("cyan-400"), 0.75 * o * intensity)} strokeWidth={18} />
              ),
            )}
          </g>
        </g>

        {/* Impulsion */}
        <circle cx={pulse.X} cy={pulse.Y} r={64} fill="url(#halo)" opacity={intensity} />
        <circle cx={pulse.X} cy={pulse.Y} r={11} fill={p("cyan-300")} filter="url(#lueur)" opacity={intensity} />
        <circle cx={pulse.X} cy={pulse.Y} r={6.5} fill={c("text-inverse")} />
      </svg>

      {logo && (
        <div style={{ position: "absolute", right: 64, top: 52 }}>
          <Logo width={208} />
        </div>
      )}
    </AbsoluteFill>
  );
};
