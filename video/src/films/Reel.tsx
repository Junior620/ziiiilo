/**
 * 5. Reel Facebook et statut WhatsApp · 18 s · 1080 × 1920, lecture sans son.
 * 0–4 s   : « Encore une double saisie ? », deux fiches décalées, « Devis » tapé deux fois.
 * 4–9 s   : les deux champs « Objet » se superposent, les bordures fusionnent, « Devis » reste.
 * 9–14 s  : anneau cyan de validation, la valeur glisse jusque dans la liste : « Devis · Reçu ».
 * 14–18 s : carton stable (logo, « Parlons de vos processus », ziiiilo.tech).
 * `cover` : couverture PNG (question d'ouverture centrée + les deux fiches).
 * Zones sûres : rien d'essentiel au-dessus de 220 px ni sous 1500 px (interface des Reels).
 */
import type { CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CircleCheck } from "lucide-react";
import { FONT, RADIUS, alpha, c, p } from "../brand/brand";
import { BrandBackground, Card, Field, Logo, Overline, Pill, Skel, TapRing } from "../components/ui";
import { EASE, keys, leave, prog, reveal, s, typed, typedEnd } from "../lib/motion";

export const REEL = {
  durationInFrames: s(18),
  textes: {
    accroche: ["Encore une", "double saisie ?"],
    fusion: ["Saisissez", "une fois."],
    suivi: ["Retrouvez la demande", "dans votre outil."],
    ficheA: "Commercial",
    ficheB: "Comptabilité",
    labelObjet: "Objet",
    valeur: "Devis",
    liste: "Suivi des demandes",
    statut: "Reçu",
    signature: "Parlons de vos processus",
    domaine: "ziiiilo.tech",
  },
  timing: {
    frappeA: 0.25,
    frappeB: 1.9,
    parImage: 5,
    superposition: 4.0,
    superpositionFin: 5.7,
    effacement: 6.2,
    validation: 9.2,
    glisse: 10.4,
    glisseFin: 12.0,
    carton: 14.0,
  },
};

const K = 3.1;
const CW = 880;
const CH = 500;
const A = { x: 40, y: 600 };
const B = { x: 160, y: 990 };
const FIELD_TOP = 196; // haut de la boîte « Objet » dans la fiche
const FIELD_H = 52 * K;
const LIST = { x: 60, y: 1110, w: 960 };
const ROW_Y = LIST.y + 305; // centre de la ligne ajoutée

const Headline = ({ lines, size = 96, style }: { lines: string[]; size?: number; style?: CSSProperties }) => (
  <div
    style={{
      position: "absolute",
      left: 60,
      right: 60,
      textAlign: "center",
      fontFamily: FONT.display,
      fontWeight: 600,
      fontSize: size,
      lineHeight: 1.12,
      letterSpacing: "-0.02em",
      color: c("text-inverse"),
      ...style,
    }}
  >
    {lines.map((l) => (
      <div key={l}>{l}</div>
    ))}
  </div>
);

const FicheBody = ({ title, x, y, opacity = 1 }: { title: string; x: number; y: number; opacity?: number }) => (
  <Card k={1.6} style={{ left: x, top: y, width: CW, height: CH, opacity }}>
    <div style={{ position: "absolute", left: 48, top: 44 }}>
      <Overline k={2.4} color={c("primary-default")}>
        {title}
      </Overline>
    </div>
    <div style={{ position: "absolute", left: 48, top: FIELD_TOP - 8 * K - 20 * K, fontFamily: FONT.body, fontWeight: 600, fontSize: 14 * K, color: c("text-primary") }}>
      Objet
    </div>
    <div style={{ position: "absolute", left: 48, top: FIELD_TOP + FIELD_H + 44, display: "flex", flexDirection: "column", gap: 22 }}>
      <Skel w={560} h={22} />
      <Skel w={380} h={22} />
    </div>
  </Card>
);

export const Reel = ({ cover = false }: { cover?: boolean }) => {
  const frame = useCurrentFrame();
  const f = cover ? s(3.6) : frame;
  const T = REEL.timing;
  const X = REEL.textes;

  const tA = s(T.frappeA);
  const tB = s(T.frappeB);
  const tAEnd = typedEnd(X.valeur, tA, T.parImage);
  const tBEnd = typedEnd(X.valeur, tB, T.parImage);
  const tMerge = s(T.superposition);
  const tMergeEnd = s(T.superpositionFin);
  const tFade = s(T.effacement);
  const tValid = s(T.validation);
  const tGlide = s(T.glisse);
  const tGlideEnd = s(T.glisseFin);
  const tEnd = s(T.carton);

  if (!cover && f >= tEnd) {
    return (
      <AbsoluteFill>
        <BrandBackground ring={0.18} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Logo width={640} />
          <div style={{ marginTop: 80, fontFamily: FONT.display, fontWeight: 600, fontSize: 76, lineHeight: 1.15, letterSpacing: "-0.015em", color: c("text-inverse"), textAlign: "center" }}>
            Parlons de vos
            <br />
            processus
          </div>
          <div style={{ marginTop: 48, fontFamily: FONT.mono, fontWeight: 500, fontSize: 60, color: c("text-accent-on-dark") }}>
            {X.domaine}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Déplacement de la fiche B sur la fiche A (translation pure)
  const m = prog(f, tMerge, tMergeEnd, EASE.sweep);
  const bx = B.x + (A.x - B.x) * m;
  const by = B.y + (A.y - B.y) * m;
  const merged = prog(f, tMergeEnd - 4, tMergeEnd + 8, EASE.reveal);
  const bodiesOut = prog(f, tFade, tFade + s(0.7), EASE.sweep);

  const valueA = typed(X.valeur, f, tA, T.parImage);
  const valueB = typed(X.valeur, f, tB, T.parImage);

  // Glissement de la valeur vers la liste, le long d'un tracé
  const g = prog(f, tGlide, tGlideEnd, EASE.sweep);
  const start = { x: A.x + 48 + 17 * K, y: A.y + FIELD_TOP + FIELD_H / 2 };
  const end = { x: LIST.x + 44, y: ROW_Y };
  const ctrl = { x: start.x + 620, y: (start.y + end.y) / 2 };
  const bez = (q: number) => ({
    x: (1 - q) ** 2 * start.x + 2 * (1 - q) * q * ctrl.x + q * q * end.x,
    y: (1 - q) ** 2 * start.y + 2 * (1 - q) * q * ctrl.y + q * q * end.y,
  });
  const pos = bez(g);
  const fieldOut = prog(f, tGlide + s(0.5), tGlide + s(0.7), EASE.sweep);
  const listIn = prog(f, tValid + s(0.3), tGlide, EASE.reveal);
  const statusIn = prog(f, tGlideEnd, tGlideEnd + s(0.35), EASE.reveal);
  const pathDraw = prog(f, tGlide - s(0.3), tGlide + s(0.4), EASE.reveal);
  const pathOut = prog(f, tGlideEnd, tGlideEnd + s(0.8), EASE.sweep);

  // Titres
  const h1Out = leave(f, tMerge, s(0.35));
  const h2In = reveal(f, tMerge + s(0.45), s(0.8));
  const h2Out = leave(f, tValid + s(0.2), s(0.35));
  const h3In = reveal(f, tValid + s(0.6), s(0.8));

  const textY = cover ? 860 : 268;

  return (
    <AbsoluteFill>
      <BrandBackground ring={0.12} />

      {cover ? (
        <Headline lines={X.accroche} size={112} style={{ top: textY }} />
      ) : (
        <>
          {f < tMerge + s(0.4) && <Headline lines={X.accroche} style={{ top: textY, ...h1Out }} />}
          {f >= tMerge + s(0.4) && f < tValid + s(0.6) && <Headline lines={X.fusion} style={{ top: textY, ...h2In, ...(f >= tValid ? h2Out : {}) }} />}
          {f >= tValid + s(0.6) && <Headline lines={X.suivi} size={84} style={{ top: textY, ...h3In }} />}
        </>
      )}

      {/* Fiches */}
      {(() => {
        const ax = A.x;
        const ay = cover ? 300 : A.y;
        const bxx = cover ? B.x : bx;
        const byy = cover ? 1180 : by;
        const fieldBox = (x: number, y: number) => ({ left: x + 48, top: y + FIELD_TOP - 8 * K - 20 * K });
        const fieldA =
          fieldOut < 1 ? (
            <Field
              value={g > 0 ? "" : valueA}
              caret={!cover && f < tB - 4}
              frame={f}
              typingUntil={tAEnd}
              state={!cover && f < tB - 4 ? "focus" : "filled"}
              k={K}
              width={CW - 96}
              highlight={merged}
              style={{ position: "absolute", ...fieldBox(ax, ay), paddingTop: 20 * K + 8 * K, opacity: 1 - fieldOut }}
            />
          ) : null;
        return (
          <>
            {/* Fiche A, puis fiche B par-dessus ; une fois superposés, le champ fusionné passe devant */}
            <FicheBody title={X.ficheA} x={ax} y={ay} opacity={cover ? 1 : 1 - prog(f, tMergeEnd - 2, tMergeEnd)} />
            {merged === 0 && fieldA}
            <FicheBody title={X.ficheB} x={bxx} y={byy} opacity={1 - bodiesOut} />
            {merged < 1 && (
              <Field
                value={valueB}
                caret={!cover && f >= tB - 4 && f < tMerge}
                frame={f}
                typingUntil={tBEnd}
                state={!cover && f >= tB - 4 && f < tMerge ? "focus" : "filled"}
                k={K}
                width={CW - 96}
                style={{ position: "absolute", ...fieldBox(bxx, byy), paddingTop: 20 * K + 8 * K }}
              />
            )}
            {merged > 0 && fieldA}
          </>
        );
      })()}

      {!cover && (
        <>
          {/* Validation : anneau cyan bref et coche */}
          <TapRing x={A.x + CW - 130} y={A.y + FIELD_TOP + FIELD_H / 2} frame={f} at={tValid} radius={70} />
          {f >= tValid + 6 && fieldOut < 1 && (
            <div style={{ position: "absolute", left: A.x + CW - 170, top: A.y + FIELD_TOP + FIELD_H / 2 - 34, opacity: (1 - fieldOut) * prog(f, tValid + 6, tValid + 14) }}>
              <CircleCheck size={68} strokeWidth={2} color={c("accent-cyan")} />
            </div>
          )}

          {/* Liste de suivi */}
          {listIn > 0 && (
            <div style={{ position: "absolute", left: LIST.x, top: LIST.y, width: LIST.w, opacity: listIn, transform: `translateY(${(1 - listIn) * 30}px)` }}>
              <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 56, lineHeight: "70px", color: c("text-inverse") }}>{X.liste}</div>
              <div style={{ marginTop: 28, height: 112, borderRadius: RADIUS.lg * 1.6, background: c("glass-card"), border: `2px solid ${c("glass-card-border")}`, display: "flex", alignItems: "center", gap: 40, paddingLeft: 40 }}>
                <Skel w={260} h={20} dark />
                <Skel w={160} h={20} dark />
              </div>
              <div
                style={{
                  marginTop: 20,
                  height: 150,
                  borderRadius: RADIUS.lg * 1.6,
                  background: statusIn > 0 ? alpha(p("cyan-400"), 0.12 * statusIn) : c("glass-card"),
                  border: `${statusIn > 0 ? 3 : 2}px solid ${statusIn > 0 ? alpha(p("cyan-400"), 0.4 + 0.6 * statusIn) : c("glass-card-border")}`,
                }}
              />
            </div>
          )}

          {/* Tracé suivi par la valeur */}
          {pathDraw > 0 && pathOut < 1 && (
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - pathOut }}>
              <path
                d={`M${start.x} ${start.y + 40} Q${ctrl.x} ${ctrl.y} ${end.x} ${end.y + 40}`}
                fill="none"
                stroke={c("accent-cyan")}
                strokeWidth={4}
                strokeDasharray="2 14"
                strokeLinecap="round"
                opacity={0.9 * pathDraw}
              />
            </svg>
          )}

          {/* La valeur « Devis » : une seule donnée qui circule */}
          {g > 0 && (
            <div
              style={{
                position: "absolute",
                left: pos.x,
                top: pos.y,
                transform: "translateY(-50%)",
                fontFamily: FONT.body,
                fontWeight: g >= 1 ? 600 : 500,
                fontSize: 16 * K + (62 - 16 * K) * g,
                color: g >= 1 ? c("text-inverse") : c("text-primary"),
                background: g < 1 ? c("surface-default") : "transparent",
                padding: g < 1 ? "4px 14px" : 0,
                marginLeft: g < 1 ? -14 : 0,
                borderRadius: RADIUS.sm,
                boxShadow: g < 1 ? `0 0 30px ${alpha(p("cyan-400"), 0.5)}` : undefined,
                whiteSpace: "nowrap",
              }}
            >
              {X.valeur}
            </div>
          )}
          {statusIn > 0 && (
            <div style={{ position: "absolute", left: LIST.x + 250, top: ROW_Y, transform: `translateY(-50%) translateX(${(1 - statusIn) * -16}px)`, opacity: statusIn, display: "flex", alignItems: "center", gap: 24 }}>
              <span style={{ fontFamily: FONT.body, fontWeight: 600, fontSize: 54, color: c("text-inverse-muted") }}>·</span>
              <Pill tone="success" k={3.3} icon={<CircleCheck size={42} strokeWidth={2} />}>
                {X.statut}
              </Pill>
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};
