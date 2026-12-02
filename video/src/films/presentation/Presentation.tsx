/**
 * 3. Film de présentation · 75 s · 1920 × 1080 et 1080 × 1920, même chronologie.
 * Paysage : titre à gauche, interface à droite. Vertical : titre en haut, interface en dessous,
 * alternance de gros plans sur les champs utiles et de vues d'ensemble (caméra CAM_V).
 * La référence DV-014 est un seul élément qui traverse toutes les scènes (piste PUCE).
 */
import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, c } from "../../brand/brand";
import { BrandBackground, ClickRing, Cursor, IllustrationTag, Logo, RefChip, TapRing } from "../../components/ui";
import { EASE, keys, leave, prog } from "../../lib/motion";
import { DURATION, type SceneName, TEXTES, sceneFrames } from "./contenu";
import {
  FORM,
  L,
  QTE_BOX,
  ROW_Y,
  SEND_BTN,
  SLOT_POINT,
  STAGE,
  SceneAccroche,
  SceneHistorique,
  SceneIA,
  SceneLogiciel,
  SceneMobile,
  SceneSite,
  SceneTableau,
  TAKE_POINT,
  TILE_POINT,
  TRAJET_BOX,
  VALIDATE_POINT,
  VEH_POINT,
  BTN,
} from "./scenes";

export const PRESENTATION = { durationInFrames: DURATION };

const F = (n: SceneName) => sceneFrames(n).from;

/* ---------- Caméra du format vertical (unités de scène : point visé + zoom) ---------- */
type Cam = { f: number; x: number; y: number; z: number };
const CAM_V: Cam[] = [
  // Règle : en gros plan, le bord du cadre tombe dans un espace vide, jamais au milieu d'un texte.
  { f: 0, x: 480, y: 410, z: 1.1 },
  { f: F("site") + 15, x: 480, y: 420, z: 1.0 },
  { f: F("site") + 90, x: 480, y: 420, z: 1.0 },
  { f: F("site") + 106, x: 480, y: 330, z: 1.35 },
  { f: F("site") + 190, x: 480, y: 340, z: 1.35 },
  { f: F("site") + 210, x: 480, y: 470, z: 1.35 },
  { f: F("site") + 236, x: 480, y: 470, z: 1.35 },
  { f: F("site") + 262, x: 480, y: 420, z: 1.3 },
  { f: F("mobile") + 10, x: 480, y: 420, z: 1.3 },
  { f: F("mobile") + 40, x: 480, y: 420, z: 1.3 },
  { f: F("mobile") + 80, x: 480, y: 460, z: 1.85 },
  { f: F("mobile") + 200, x: 480, y: 460, z: 1.85 },
  { f: F("mobile") + 240, x: 480, y: 430, z: 1.3 },
  { f: F("logiciel") + 20, x: 480, y: 420, z: 1.0 },
  { f: F("logiciel") + 70, x: 480, y: 420, z: 1.0 },
  { f: F("logiciel") + 88, x: 624, y: 330, z: 1.95 },
  { f: F("logiciel") + 145, x: 624, y: 330, z: 1.95 },
  { f: F("logiciel") + 170, x: 500, y: 450, z: 1.05 },
  { f: F("historique") + 30, x: 480, y: 420, z: 1.05 },
  { f: F("historique") + 46, x: 400, y: 300, z: 1.4 },
  { f: F("historique") + 96, x: 400, y: 300, z: 1.4 },
  { f: F("historique") + 112, x: 400, y: 430, z: 1.4 },
  { f: F("historique") + 150, x: 400, y: 430, z: 1.4 },
  { f: F("historique") + 166, x: 400, y: 560, z: 1.4 },
  { f: F("historique") + 230, x: 400, y: 540, z: 1.4 },
  { f: F("historique") + 270, x: 480, y: 420, z: 1.05 },
  { f: F("ia") + 20, x: 480, y: 300, z: 1.12 },
  { f: F("ia") + 50, x: 480, y: 300, z: 1.12 },
  { f: F("ia") + 70, x: 480, y: 500, z: 1.12 },
  { f: F("ia") + 160, x: 480, y: 500, z: 1.12 },
  { f: F("ia") + 190, x: 480, y: 560, z: 1.12 },
  { f: F("ia") + 280, x: 480, y: 540, z: 1.12 },
  { f: F("ia") + 320, x: 480, y: 440, z: 1.05 },
  { f: F("tableau") + 10, x: 480, y: 420, z: 1.0 },
  { f: F("tableau") + 40, x: 480, y: 420, z: 0.94 },
  { f: F("tableau") + 92, x: 480, y: 420, z: 0.94 },
  { f: F("tableau") + 118, x: 685, y: 440, z: 2.0 },
];

const camAt = (f: number, landscape: boolean) => {
  const k = (sel: (c: Cam) => number) => keys(f, CAM_V.map((c) => ({ f: c.f, v: sel(c) })));
  const cam = { x: k((c) => c.x), y: k((c) => c.y), z: k((c) => c.z) };
  if (!landscape) return cam;
  // Paysage : la même intention, adoucie (place pour le titre, interface entière visible)
  const a = 0.22;
  return { x: 480 + (cam.x - 480) * a, y: 420 + (cam.y - 420) * a, z: 1 + (cam.z - 1) * a };
};

/* ---------- Piste de la référence DV-014 (centre, unités de scène) ---------- */
const PUCE: { f: number; x: number; y: number; k: number }[] = [
  { f: F("site") + L.site.accuse + 32, x: 480, y: FORM.y + 432, k: 1.6 },
  { f: F("mobile") + 48, x: 480, y: FORM.y + 432, k: 1.6 },
  { f: F("mobile") + 75, x: 403, y: 350, k: 1.3 },
  { f: F("logiciel"), x: 403, y: 350, k: 1.3 },
  { f: F("logiciel") + 36, x: 145, y: 240, k: 1.3 },
  { f: F("historique") + 4, x: 145, y: 240, k: 1.3 },
  { f: F("historique") + 30, x: 140, y: 180, k: 1.5 },
  { f: F("tableau") + 8, x: 140, y: 180, k: 1.5 },
  { f: F("tableau") + 34, x: 240, y: 400, k: 1.5 },
  { f: F("tableau") + L.tableau.liste + 12, x: 240, y: 400, k: 1.5 },
  { f: F("tableau") + L.tableau.liste + 38, x: 539, y: ROW_Y(3), k: 1.15 },
];

/* ---------- Curseur (unités de scène) ---------- */
type Way = { f: number; x: number; y: number };
const way = (base: number, pts: [number, number, number][]): Way[] => pts.map(([f, x, y]) => ({ f: base + f, x, y }));
const CURSOR: { ways: Way[]; show: [number, number]; hide: [number, number]; clicks: number[] }[] = [
  {
    ways: way(F("site"), [
      [36, 880, 800],
      [60, BTN.x + 210, BTN.y + 46],
      [L.site.clicTrajet - 8, TRAJET_BOX.x + 440, TRAJET_BOX.y + 50],
      [L.site.clicQte - 10, TRAJET_BOX.x + 440, TRAJET_BOX.y + 50],
      [L.site.clicQte - 4, QTE_BOX.x + 440, QTE_BOX.y + 50],
      [L.site.clicEnvoyer - 22, QTE_BOX.x + 440, QTE_BOX.y + 50],
      [L.site.clicEnvoyer - 4, SEND_BTN.x + 214, SEND_BTN.y + 64],
      [L.site.accuse + 20, SEND_BTN.x + 200, SEND_BTN.y + 140],
    ]),
    show: [F("site") + 36, F("site") + 46],
    hide: [F("site") + L.site.accuse + 4, F("site") + L.site.accuse + 20],
    clicks: [F("site") + L.site.clicBouton, F("site") + L.site.clicTrajet, F("site") + L.site.clicQte, F("site") + L.site.clicEnvoyer],
  },
  {
    ways: way(F("logiciel"), [
      [62, 880, 760],
      [L.logiciel.clicCreneau - 4, SLOT_POINT.x + 6, SLOT_POINT.y + 6],
      [L.logiciel.clicVehicule - 26, SLOT_POINT.x + 6, SLOT_POINT.y + 6],
      [L.logiciel.clicVehicule - 4, VEH_POINT.x + 6, VEH_POINT.y + 6],
      [235, 880, 780],
    ]),
    show: [F("logiciel") + 62, F("logiciel") + 72],
    hide: [F("logiciel") + 205, F("logiciel") + 232],
    clicks: [F("logiciel") + L.logiciel.clicCreneau, F("logiciel") + L.logiciel.clicVehicule],
  },
  {
    ways: way(F("ia"), [
      [160, 900, 790],
      [L.ia.clic - 6, VALIDATE_POINT.x, VALIDATE_POINT.y],
      [260, 900, 800],
    ]),
    show: [F("ia") + 160, F("ia") + 170],
    hide: [F("ia") + 236, F("ia") + 258],
    clicks: [F("ia") + L.ia.clic],
  },
  {
    ways: way(F("tableau"), [
      [58, 880, 790],
      [L.tableau.clic - 4, TILE_POINT.x, TILE_POINT.y],
      [L.tableau.clic + 40, TILE_POINT.x, TILE_POINT.y],
      [180, 940, 830],
    ]),
    show: [F("tableau") + 58, F("tableau") + 68],
    hide: [F("tableau") + 150, F("tableau") + 178],
    clicks: [F("tableau") + L.tableau.clic],
  },
];

/* ---------- Mise en page par format ---------- */
const layoutFor = (landscape: boolean) =>
  landscape
    ? {
        stage: { x: 800, y: 100, w: 1040, h: 880 },
        title: { x: 120, y: 0, w: 500, size: 60, align: "center" as const },
        logo: { x: 120, y: 72, w: 180 },
        // sous la colonne de titres : la scène peut déborder de sa zone quand la caméra s'approche
        tag: { x: 120, y: 990 },
        end: { logo: 460, title: 76, phone: 54, domain: 46, top: 200 },
      }
    : {
        stage: { x: 40, y: 600, w: 1000, h: 1160 },
        title: { x: 72, y: 300, w: 936, size: 68, align: "top" as const },
        logo: { x: (1080 - 220) / 2, y: 96, w: 220 },
        tag: { x: 72, y: 1800 },
        end: { logo: 620, title: 84, phone: 62, domain: 54, top: 470 },
      };

const SCENE_ORDER: SceneName[] = ["accroche", "site", "mobile", "logiciel", "historique", "ia", "tableau"];
const TITLE_START: Partial<Record<SceneName, number>> = { accroche: 66 };

const Title = ({ f, landscape }: { f: number; landscape: boolean }) => {
  const lay = layoutFor(landscape).title;
  const name = SCENE_ORDER.find((n) => f >= sceneFrames(n).from && f < sceneFrames(n).to);
  if (!name) return null;
  const { from, to } = sceneFrames(name);
  const l = f - from;
  const start = TITLE_START[name] ?? 14;
  const text = TEXTES.titres[name as keyof typeof TEXTES.titres];
  if (!text || l < start) return null;
  const out = leave(f, to - 10, 9, 14);
  const words = text.split(" ");
  const body: ReactNode = words.map((w, i) => {
    const q = prog(l, start + i * 4, start + i * 4 + 20, EASE.reveal);
    return (
      <span key={i} style={{ display: "inline-block", opacity: q, transform: `translateY(${(1 - q) * 20}px)`, filter: q < 1 ? `blur(${(1 - q) * 10}px)` : undefined, marginRight: "0.26em" }}>
        {w}
      </span>
    );
  });
  return (
    <div
      style={{
        position: "absolute",
        left: lay.x,
        width: lay.w,
        ...(lay.align === "center" ? { top: 0, bottom: 0, display: "flex", alignItems: "center" } : { top: lay.y }),
        ...out,
      }}
    >
      <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: lay.size, lineHeight: 1.14, letterSpacing: "-0.02em", color: c("text-inverse") }}>{body}</div>
    </div>
  );
};

const SceneSwitch = ({ f }: { f: number }) => {
  const at = (n: SceneName) => f >= sceneFrames(n).from && f < sceneFrames(n).to;
  const l = (n: SceneName) => f - sceneFrames(n).from;
  if (at("accroche")) return <SceneAccroche l={l("accroche")} />;
  if (at("site")) return <SceneSite l={l("site")} />;
  if (at("mobile")) return <SceneMobile l={l("mobile")} />;
  if (at("logiciel")) return <SceneLogiciel l={l("logiciel")} />;
  if (at("historique")) return <SceneHistorique l={l("historique")} />;
  if (at("ia")) return <SceneIA l={l("ia")} />;
  if (at("tableau")) return <SceneTableau l={l("tableau")} />;
  return null;
};

const EndCard = ({ landscape }: { landscape: boolean }) => {
  const e = layoutFor(landscape).end;
  const S = TEXTES.signature;
  return (
    <AbsoluteFill>
      <BrandBackground ring={0.2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: e.top, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <Logo width={e.logo} />
        <div style={{ marginTop: landscape ? 56 : 90, fontFamily: FONT.display, fontWeight: 600, fontSize: e.title, lineHeight: 1.15, letterSpacing: "-0.015em", color: c("text-inverse"), maxWidth: landscape ? 1400 : 900 }}>{S.accroche}</div>
        <div style={{ marginTop: landscape ? 40 : 64, fontFamily: FONT.body, fontWeight: 600, fontSize: e.phone, color: c("text-inverse") }}>{S.telephone}</div>
        <div style={{ marginTop: landscape ? 16 : 24, fontFamily: FONT.mono, fontWeight: 500, fontSize: e.domain, color: c("text-accent-on-dark") }}>{S.domaine}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Presentation = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const landscape = width > height;
  const lay = layoutFor(landscape);

  if (f >= F("signature")) return <EndCard landscape={landscape} />;

  const base = Math.min(lay.stage.w / STAGE.w, lay.stage.h / STAGE.h);
  const cam = camAt(f, landscape);
  const z = base * cam.z;
  const tx = lay.stage.w / 2 - cam.x * z;
  const ty = lay.stage.h / 2 - cam.y * z;

  // Référence DV-014
  const puceOn = f >= PUCE[0].f - 8;
  const puce = {
    x: keys(f, PUCE.map((p) => ({ f: p.f, v: p.x }))),
    y: keys(f, PUCE.map((p) => ({ f: p.f, v: p.y }))),
    k: keys(f, PUCE.map((p) => ({ f: p.f, v: p.k }))),
    o: prog(f, PUCE[0].f - 8, PUCE[0].f, EASE.reveal),
  };
  const puceGlow = Math.max(
    1 - prog(f, PUCE[0].f, PUCE[0].f + 30),
    ...[F("mobile") + 48, F("logiciel"), F("historique") + 4, F("tableau") + 8, F("tableau") + L.tableau.liste + 12].map((g) => Math.sin(Math.PI * prog(f, g, g + 30, EASE.linear))),
  );

  return (
    <AbsoluteFill>
      <BrandBackground ring={landscape ? 0.1 : 0.08} />

      {/* Signature discrète dès l'ouverture */}
      <div style={{ position: "absolute", left: lay.logo.x, top: lay.logo.y, opacity: 0.92 * prog(f, 6, 22, EASE.reveal) }}>
        <Logo width={lay.logo.w} />
      </div>

      <Title f={f} landscape={landscape} />

      {/* Scène (interface), cadrée par la caméra */}
      <div style={{ position: "absolute", left: lay.stage.x, top: lay.stage.y, width: lay.stage.w, height: lay.stage.h, overflow: landscape ? "visible" : "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: STAGE.w, height: STAGE.h, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${z})` }}>
          <SceneSwitch f={f} />

          {puceOn && (
            <div style={{ position: "absolute", left: puce.x, top: puce.y, transform: "translate(-50%, -50%)", opacity: puce.o, zIndex: 10 }}>
              <RefChip code={TEXTES.dossier.reference} k={puce.k} glow={puceGlow} />
            </div>
          )}

          <TapRing x={TAKE_POINT.x} y={TAKE_POINT.y} frame={f} at={F("mobile") + L.mobile.contact} radius={56} />

          {CURSOR.map((cu, i) => {
            if (f < cu.show[0] || f > cu.hide[1]) return null;
            const x = keys(f, cu.ways.map((w) => ({ f: w.f, v: w.x })));
            const y = keys(f, cu.ways.map((w) => ({ f: w.f, v: w.y })));
            const o = prog(f, cu.show[0], cu.show[1]) * (1 - prog(f, cu.hide[0], cu.hide[1]));
            const press = cu.clicks.some((ck) => f >= ck && f < ck + 5) ? 1 : 0;
            return (
              <div key={i} style={{ position: "absolute", inset: 0, zIndex: 20 }}>
                {cu.clicks.map((ck) => (
                  <ClickRing key={ck} x={x} y={y} frame={f} at={ck} radius={30} />
                ))}
                <Cursor x={x} y={y} size={40} press={press} opacity={o} />
              </div>
            );
          })}
        </div>
      </div>

      <IllustrationTag text={TEXTES.mention} k={landscape ? 1.25 : 1.7} style={{ left: lay.tag.x, top: lay.tag.y, opacity: prog(f, 30, 50) }} />
    </AbsoluteFill>
  );
};

