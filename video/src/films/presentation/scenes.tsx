/**
 * Scènes du film de présentation, dessinées dans une scène commune de 960 × 840 unités
 * (la caméra et la mise en page de chaque format sont gérées par Presentation.tsx).
 * `l` = image locale de la scène. Chaque scène part de l'état final de la précédente.
 */
import { Bell, Check, CircleCheck, Clock, Sparkles } from "lucide-react";
import { FONT, RADIUS, alpha, c, p, t } from "../../brand/brand";
import { BrowserBar, PhoneBezel, type Rect, Tabs, TracedShell, lerpRect } from "../../components/frames";
import { Button, Field, Overline, Pill, Skel } from "../../components/ui";
import { EASE, keys, prog, reveal, s, typed, typedEnd } from "../../lib/motion";
import { TEXTES } from "./contenu";

const D = TEXTES.dossier;

export const STAGE = { w: 960, h: 840 };

/* Géométrie partagée entre scènes (unités de scène) */
export const WIN: Rect = { x: 40, y: 60, w: 880, h: 720 };
export const WIN_WIDE: Rect = { x: 0, y: 20, w: 960, h: 800 };
export const NOTIF: Rect = { x: 130, y: 330, w: 700, h: 150 };
export const BTN: Rect = { x: 100, y: 420, w: 340, h: 72 };
export const FORM: Rect = { x: 100, y: 120, w: 760, h: 640 };
export const PHONE: Rect = { x: 300, y: 20, w: 360, h: 800 };
export const PHONE_CARD: Rect = { x: 330, y: 310, w: 300, h: 300 };
export const PLAN_CARD: Rect = { x: 72, y: 200, w: 296, h: 250 };

const FK = 1.6; // échelle des champs du formulaire
const FIELD_W = FORM.w - 96;
export const TRAJET_BOX = { x: FORM.x + 48, y: FORM.y + 120 + 28 * FK, h: 52 * FK };
export const QTE_BOX = { x: FORM.x + 48, y: FORM.y + 290 + 28 * FK, h: 52 * FK };
export const SEND_BTN = { x: FORM.x + FORM.w - 48 - 260, y: FORM.y + 480, w: 260, h: 52 * FK };

/** Repères temporels internes (images locales). */
export const L = {
  site: {
    clicBouton: 66,
    formulaire: 72,
    clicTrajet: 108,
    frappeTrajet: 114,
    clicQte: 160,
    frappeQte: 166,
    clicEnvoyer: 218,
    accuse: 250,
  },
  mobile: { morph: 40, fiche: 50, contact: 140, statut: 150 },
  logiciel: { clicCreneau: 96, clicVehicule: 134, tournee: 150, lien: 170 },
  historique: { etapes: [50, 105, 160] },
  ia: { champs: 10, ligne1: 60, ligne2: 110, clic: 200, envoyee: 225 },
  tableau: { compteur: 40, clic: 90, liste: 96 },
};

const text = (size: number, weight = 500, color = c("text-primary"), family: string = FONT.body) => ({
  fontFamily: family,
  fontWeight: weight,
  fontSize: size,
  color,
  whiteSpace: "nowrap" as const,
});

const abs = (r: Partial<Rect>) => ({ position: "absolute" as const, left: r.x, top: r.y, width: r.w, height: r.h });

/* ======================= 1. Accroche ======================= */

export const SceneAccroche = ({ l }: { l: number }) => {
  const trace = prog(l, 8, 38, EASE.sweep);
  const fill = prog(l, 30, 55, EASE.reveal);
  const dim = 0.66 * prog(l, 60, 90);
  const out = prog(l, 185, 205);
  const n = reveal(l, 40, s(0.7), 0, 0);
  const slide = keys(l, [
    { f: 40, v: -160 },
    { f: 62, v: 0, ease: EASE.ui },
  ]);
  return (
    <>
      <div style={{ opacity: 1 - out }}>
        <TracedShell rect={WIN} radius={RADIUS.lg} trace={trace} fill={fill}>
          {/* passe à l'arrière-plan : assombri (pas de gris délavé) */}
          <div style={{ position: "absolute", inset: 0, background: alpha(p("navy-950"), dim), zIndex: 3 }} />
          <Tabs labels={TEXTES.onglets} active={-1} k={1} appear={prog(l, 35, 62, EASE.reveal)} />
          <div style={{ padding: 32, display: "flex", flexDirection: "column", gap: 18 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} style={{ height: 76, borderRadius: RADIUS.md, background: c("background-subtle"), border: `1px solid ${c("border-default")}`, display: "flex", alignItems: "center", gap: 28, padding: "0 24px", opacity: prog(l, 40 + i * 4, 60 + i * 4) }}>
                <Skel w={90} h={14} />
                <Skel w={220} h={14} />
                <Skel w={120} h={14} />
              </div>
            ))}
          </div>
        </TracedShell>
      </div>
      {/* Notification : arrive par translation depuis le haut */}
      <div
        style={{
          ...abs(NOTIF),
          opacity: n.opacity,
          transform: `translateY(${slide}px)`,
          background: c("surface-default"),
          borderRadius: RADIUS.lg,
          boxShadow: `${t("shadow-hero-cyan")}`,
          display: "flex",
          alignItems: "center",
          gap: 28,
          padding: "0 36px",
        }}
      >
        <div style={{ width: 76, height: 76, borderRadius: RADIUS.md, background: c("primary-soft"), display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Bell size={38} color={c("primary-default")} strokeWidth={1.75} />
        </div>
        <div>
          <Overline k={1.7} color={c("primary-default")}>
            {TEXTES.notification}
          </Overline>
          <div style={{ ...text(34, 600), marginTop: 10, letterSpacing: "-0.005em" }}>{D.resume}</div>
        </div>
      </div>
    </>
  );
};

/* ======================= 2. Site web ======================= */

export const SceneSite = ({ l }: { l: number }) => {
  const T = L.site;
  const trace = prog(l, 0, 30);
  const fill = prog(l, 20, 45, EASE.reveal);

  // Notification → bouton « Demander un devis »
  const fold = prog(l, 0, 28, EASE.sweep);
  const btnRect = lerpRect(NOTIF, BTN, fold);
  const pressedBtn = l >= T.clicBouton && l < T.clicBouton + 5 ? 1 : 0;

  // Bouton → formulaire
  const open = prog(l, T.formulaire, T.formulaire + 24, EASE.sweep);
  const formRect = lerpRect(BTN, FORM, open);
  const formContent = prog(l, T.formulaire + 16, T.formulaire + 32, EASE.reveal);

  const trajet = typed(D.trajet, l, T.frappeTrajet, 2);
  const trajetEnd = typedEnd(D.trajet, T.frappeTrajet, 2);
  const qte = typed(D.quantite, l, T.frappeQte, 2);
  const qteEnd = typedEnd(D.quantite, T.frappeQte, 2);
  const focusTrajet = l >= T.clicTrajet && l < T.clicQte;
  const focusQte = l >= T.clicQte && l < T.clicEnvoyer;
  const pressed = l >= T.clicEnvoyer && l < T.clicEnvoyer + 4 ? 1 : 0;
  const loading = l >= T.clicEnvoyer + 4 && l < T.accuse - 4;

  const formOut = prog(l, T.accuse - 4, T.accuse + 6);
  const circle = prog(l, T.accuse, T.accuse + 15, EASE.reveal);
  const tick = prog(l, T.accuse + 12, T.accuse + 21, EASE.reveal);

  return (
    <>
      <TracedShell rect={WIN} radius={RADIUS.lg} trace={trace} fill={fill}>
        <BrowserBar />
        <div style={{ position: "absolute", left: 40, top: 84, opacity: 1 - open, ...text(26, 600, c("text-primary"), FONT.display) }}>{TEXTES.site.nom}</div>
        <div style={{ position: "absolute", right: 40, top: 92, display: "flex", gap: 26 }}>
          <Skel w={70} h={12} />
          <Skel w={70} h={12} />
          <Skel w={70} h={12} />
        </div>
        <div style={{ position: "absolute", left: 60, top: 200, display: "flex", flexDirection: "column", gap: 18, opacity: 1 - open }}>
          <Skel w={560} h={30} style={{ background: c("border-strong") }} />
          <Skel w={420} h={30} style={{ background: c("border-strong") }} />
          <Skel w={480} h={14} style={{ marginTop: 22 }} />
          <Skel w={360} h={14} />
        </div>
      </TracedShell>

      {/* Notification qui se replie en bouton */}
      {open < 1 && (
        <div style={{ ...abs(btnRect), opacity: 1 - prog(l, T.formulaire, T.formulaire + 10) }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: RADIUS.lg + (RADIUS.full - RADIUS.lg) * fold,
              background: c("surface-default"),
              boxShadow: t("shadow-hero-cyan"),
              opacity: 1 - prog(l, 14, 22),
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
            }}
          >
            <div style={{ ...text(34, 600), opacity: 1 - prog(l, 0, 12) }}>{D.resume}</div>
          </div>
          <div style={{ position: "absolute", inset: 0, opacity: prog(l, 4, 16), display: "flex" }}>
            <Button label={TEXTES.site.bouton} k={1.38} pressed={pressedBtn} style={{ width: "100%" }} />
          </div>
        </div>
      )}

      {/* Formulaire de devis puis accusé de réception */}
      {open > 0 && (
        <div style={{ ...abs(formRect), background: c("surface-default"), borderRadius: RADIUS.lg, boxShadow: t("shadow-hero-card"), border: `1px solid ${c("border-default")}`, overflow: "hidden" }}>
          {formOut < 1 && (
            <div style={{ position: "absolute", left: 0, top: 0, width: FORM.w, height: FORM.h, opacity: formContent * (1 - formOut) }}>
              <div style={{ position: "absolute", left: 48, top: 44, ...text(38, 600, c("text-primary"), FONT.display), letterSpacing: "-0.01em" }}>{TEXTES.site.formulaire}</div>
              <Field label={TEXTES.site.trajet} value={trajet} caret={focusTrajet} frame={l} typingUntil={trajetEnd} state={focusTrajet ? "focus" : trajet ? "filled" : "default"} k={FK} width={FIELD_W} style={{ position: "absolute", left: 48, top: 120 }} />
              <Field label={TEXTES.site.quantite} value={qte} caret={focusQte} frame={l} typingUntil={qteEnd} state={focusQte ? "focus" : qte ? "filled" : "default"} k={FK} width={FIELD_W} style={{ position: "absolute", left: 48, top: 290 }} />
              <div style={{ position: "absolute", left: SEND_BTN.x - FORM.x, top: SEND_BTN.y - FORM.y }}>
                <Button label={loading ? TEXTES.site.envoi : TEXTES.site.envoyer} k={FK} pressed={pressed} loading={loading} frame={l} style={{ width: SEND_BTN.w }} />
              </div>
            </div>
          )}
          {l >= T.accuse && (
            <div style={{ position: "absolute", left: 0, top: 0, width: FORM.w, height: FORM.h }}>
              <svg width={120} height={120} style={{ position: "absolute", left: FORM.w / 2 - 60, top: 70 }}>
                <circle cx={60} cy={60} r={50} fill={c("success-subtle")} opacity={circle} />
                <circle cx={60} cy={60} r={50} fill="none" stroke={c("success-default")} strokeWidth={5} pathLength={1} strokeDasharray={`${circle} 1`} transform="rotate(-90 60 60)" />
                <path d="M38 62 L53 76 L82 46" fill="none" stroke={c("success-default")} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${tick} 1`} />
              </svg>
              <div style={{ position: "absolute", left: 0, right: 0, top: 214, textAlign: "center", ...text(46, 600, c("text-primary"), FONT.display), ...reveal(l, T.accuse + 21, 9, 12, 0) }}>{TEXTES.site.recue}</div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", ...text(30, 500, c("text-secondary")), ...reveal(l, T.accuse + 26, 9, 12, 0) }}>{D.resume}</div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 362, display: "flex", justifyContent: "center", ...reveal(l, T.accuse + 30, 9, 8, 0) }}>
                <Overline k={1.8} color={c("text-secondary")}>
                  {TEXTES.site.reference}
                </Overline>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

/* ======================= 3. Application mobile ======================= */

export const SceneMobile = ({ l }: { l: number }) => {
  const T = L.mobile;
  const m = prog(l, 0, T.morph, EASE.sweep);
  const r = lerpRect(FORM, PHONE, m);
  const ackOut = prog(l, 0, 14);
  const inside = prog(l, T.morph - 6, T.morph + 20, EASE.reveal);
  const cardTrace = prog(l, T.fiche, T.fiche + 25);
  const cardFill = prog(l, T.fiche + 15, T.fiche + 40, EASE.reveal);
  const taken = l >= T.statut;
  const pressed = l >= T.contact && l < T.contact + 6 ? 1 : 0;
  const statusFlash = prog(l, T.statut, T.statut + 20, EASE.reveal);
  const qIn = (i: number) => {
    const q = prog(l, T.morph + i * 6, T.morph + 26 + i * 6, EASE.ui);
    return { opacity: q, transform: `translateY(${(1 - q) * 60}px)` };
  };
  return (
    <>
      {/* Navigateur qui se resserre en écran mobile ; la référence reste en place */}
      <div style={{ ...abs(r), borderRadius: RADIUS.lg + (52 - RADIUS.lg) * m, background: c("surface-default"), boxShadow: t("shadow-hero-card"), overflow: "hidden", opacity: 1 - prog(l, T.morph - 4, T.morph + 4) }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 214 - 120 * m, textAlign: "center", opacity: 1 - ackOut, ...text(46, 600, c("text-primary"), FONT.display) }}>{TEXTES.site.recue}</div>
      </div>
      {m > 0.6 && (
        <PhoneBezel rect={r} opacity={prog(l, T.morph * 0.6, T.morph)}>
          <div style={{ position: "absolute", inset: 0, opacity: inside }}>
            <div style={{ position: "absolute", left: 26, top: 60, ...text(34, 600, c("text-primary"), FONT.display) }}>{TEXTES.mobile.titre}</div>
            <div style={{ position: "absolute", left: 26, top: 112 }}>
              <Overline k={1.5} color={c("text-secondary")}>
                {TEXTES.mobile.jour}
              </Overline>
            </div>
            <div style={{ position: "absolute", left: 16, top: 150, width: 300, height: 126, borderRadius: RADIUS.lg, background: c("surface-default"), border: `1px solid ${c("border-default")}`, padding: 20, display: "flex", flexDirection: "column", gap: 16, ...qIn(0) }}>
              <Skel w={100} h={14} />
              <Skel w={200} h={14} />
              <Skel w={150} h={14} />
            </div>
            <div style={{ position: "absolute", left: 16, top: 610, width: 300, height: 160, borderRadius: RADIUS.lg, background: c("surface-default"), border: `1px solid ${c("border-default")}`, padding: 20, display: "flex", flexDirection: "column", gap: 16, ...qIn(2) }}>
              <Skel w={100} h={14} />
              <Skel w={220} h={14} />
              <Skel w={140} h={14} />
            </div>
          </div>
        </PhoneBezel>
      )}
      {/* Fiche DV-014 : le contour se trace autour de la référence, les champs s'alignent */}
      {l >= T.fiche && (
        <TracedShell rect={PHONE_CARD} radius={RADIUS.lg} trace={cardTrace} fill={cardFill} style={{ zIndex: 2 }}>
          <MobileCard l={l} taken={taken} pressed={pressed} statusFlash={statusFlash} />
        </TracedShell>
      )}
    </>
  );
};

const MobileCard = ({ l, taken, pressed, statusFlash }: { l: number; taken: boolean; pressed: number; statusFlash: number }) => {
  const T = L.mobile;
  const a = (i: number) => reveal(l, T.fiche + 28 + i * 5, 14, 10, 0);
  return (
    <>
      <div style={{ position: "absolute", right: 18, top: 22, ...a(0) }}>
        {taken ? (
          <Pill tone="warning" k={1.25} icon={<Clock size={17} strokeWidth={2.2} />} style={{ boxShadow: `0 0 0 ${6 * (1 - statusFlash)}px ${alpha(p("orange-500"), 0.5 * (1 - statusFlash))}` }}>
            {TEXTES.mobile.enCours}
          </Pill>
        ) : (
          <Pill tone="info" k={1.25}>
            {TEXTES.mobile.nouveau}
          </Pill>
        )}
      </div>
      <div style={{ position: "absolute", left: 20, top: 78, ...text(28, 600), ...a(1) }}>{D.trajet}</div>
      <div style={{ position: "absolute", left: 20, top: 122, ...text(24, 500, c("text-secondary")), ...a(2) }}>{D.quantite}</div>
      <div style={{ position: "absolute", left: 20, right: 20, top: 194, ...a(3) }}>
        {taken ? (
          <Button label={TEXTES.mobile.pris} k={1.15} variant="secondary" icon={<Check size={20} strokeWidth={2.4} color={c("success-default")} />} style={{ width: "100%" }} />
        ) : (
          <Button label={TEXTES.mobile.prendre} k={1.15} pressed={pressed} style={{ width: "100%" }} />
        )}
      </div>
    </>
  );
};

/** Point de contact « Prendre en charge » (unités de scène). */
export const TAKE_POINT = { x: PHONE_CARD.x + PHONE_CARD.w / 2, y: PHONE_CARD.y + 194 + 30 };

/* ======================= 4. Logiciel métier ======================= */

const CHIP_Y = 205;
const VEH_Y = 335;
const chipX = (i: number) => 410 + i * 124;
const vehX = (i: number) => 410 + i * 214;
export const SLOT_POINT = { x: chipX(1) + 55, y: CHIP_Y + 28 };
export const VEH_POINT = { x: vehX(1) + 100, y: VEH_Y + 28 };
const TOUR: Rect = { x: 470, y: 540, w: 380, h: 124 };

const Choice = ({ label, on, x, y, w }: { label: string; on: number; x: number; y: number; w: number }) => (
  <div
    style={{
      ...abs({ x, y, w, h: 56 }),
      borderRadius: RADIUS.full,
      border: `1.5px solid ${on > 0.5 ? c("primary-default") : c("border-strong")}`,
      background: on > 0.5 ? c("primary-default") : c("surface-default"),
      color: on > 0.5 ? c("text-inverse") : c("text-primary"),
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONT.body,
      fontWeight: 600,
      fontSize: 22,
      transform: `scale(${1 + 0.06 * Math.sin(Math.PI * on) * (on < 1 ? 1 : 0)})`,
    }}
  >
    {label}
  </div>
);

/** Fiche de dossier (mobile → planning → historique). */
const DossierCard = ({ rect, slot, opacity = 1 }: { rect: Rect; slot: number; opacity?: number }) => (
  <div style={{ ...abs(rect), opacity, background: c("surface-default"), borderRadius: RADIUS.lg, boxShadow: t("shadow-hero-card"), border: `1px solid ${c("border-default")}`, overflow: "hidden" }}>
    <div style={{ position: "absolute", right: 18, top: 22 }}>
      <Pill tone="warning" k={1.25} icon={<Clock size={17} strokeWidth={2.2} />}>
        {TEXTES.mobile.enCours}
      </Pill>
    </div>
    <div style={{ position: "absolute", left: 20, top: 78, ...text(28, 600) }}>{D.trajet}</div>
    <div style={{ position: "absolute", left: 20, top: 122, ...text(24, 500, c("text-secondary")) }}>{D.quantite}</div>
    {slot > 0 && (
      <div style={{ position: "absolute", left: 20, top: 176, display: "flex", alignItems: "center", gap: 10, opacity: slot, transform: `translateY(${(1 - slot) * 10}px)` }}>
        <Clock size={22} color={c("primary-default")} strokeWidth={2} />
        <span style={{ ...text(22, 600, c("primary-hover"), FONT.mono) }}>
          {D.creneau} · {D.vehicule}
        </span>
      </div>
    )}
  </div>
);

export const SceneLogiciel = ({ l, outro = 0 }: { l: number; outro?: number }) => {
  const T = L.logiciel;
  const phoneOut = prog(l, 0, 12);
  const move = prog(l, 0, 36, EASE.sweep);
  const card = lerpRect(PHONE_CARD, { ...PLAN_CARD, h: PHONE_CARD.h - 50 + 50 * (1 - move) }, move);
  const trace = prog(l, 5, 35);
  const fill = prog(l, 25, 50, EASE.reveal);
  const appear = (i: number) => reveal(l, 40 + i * 4, 16, 14, 0);
  const slotOn = prog(l, T.clicCreneau, T.clicCreneau + 8, EASE.ui);
  const vehOn = prog(l, T.clicVehicule, T.clicVehicule + 8, EASE.ui);
  const tour = prog(l, T.tournee, T.tournee + 22, EASE.ui);
  const link = prog(l, T.lien, T.lien + 36, EASE.sweep);
  const cardSlot = prog(l, T.lien + 30, T.lien + 44, EASE.reveal);
  const from = { x: PLAN_CARD.x + PLAN_CARD.w, y: PLAN_CARD.y + 188 };
  const to = { x: TOUR.x, y: TOUR.y + TOUR.h / 2 };
  const shift = { opacity: 1 - outro, transform: `translateX(${-80 * outro}px)` };
  return (
    <>
      {l < 14 && (
        <PhoneBezel rect={{ ...PHONE, x: PHONE.x - 40 * phoneOut }} opacity={1 - phoneOut} />
      )}
      <TracedShell rect={WIN} radius={RADIUS.lg} trace={trace} fill={fill}>
        <Tabs labels={TEXTES.onglets} active={outro > 0 ? 1 + prog(outro, 0, 1) : 1} appear={prog(l, 35, 60, EASE.reveal)} />
      </TracedShell>
      <div style={{ position: "absolute", inset: 0, ...shift }}>
        <div style={{ position: "absolute", left: 72, top: 150, ...appear(0) }}>
          <Overline k={1.6} color={c("text-secondary")}>
            {TEXTES.logiciel.aPlanifier}
          </Overline>
        </div>
        <div style={{ position: "absolute", left: 410, top: 150, ...appear(1) }}>
          <Overline k={1.6} color={c("text-secondary")}>
            {TEXTES.logiciel.creneau}
          </Overline>
        </div>
        <div style={appear(2)}>
          {TEXTES.logiciel.creneaux.map((h, i) => (
            <Choice key={h} label={h} on={i === 1 ? slotOn : 0} x={chipX(i)} y={CHIP_Y} w={110} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 410, top: 282, ...appear(3) }}>
          <Overline k={1.6} color={c("text-secondary")}>
            {TEXTES.logiciel.vehicule}
          </Overline>
        </div>
        <div style={appear(4)}>
          {TEXTES.logiciel.vehicules.map((v, i) => (
            <Choice key={v} label={v} on={i === 1 ? vehOn : 0} x={vehX(i)} y={VEH_Y} w={200} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 410, top: 440, ...appear(5) }}>
          <Overline k={1.6} color={c("text-secondary")}>
            {TEXTES.logiciel.tournees}
          </Overline>
        </div>
        <div style={{ ...abs({ x: 410, y: 478, w: 470, h: 250 }), borderRadius: RADIUS.md, background: c("surface-sunken"), border: `1px dashed ${c("border-strong")}`, ...appear(6) }} />
        {tour > 0 && (
          <div style={{ ...abs(TOUR), borderRadius: RADIUS.md, background: c("primary-soft"), border: `2px solid ${c("primary-default")}`, padding: "22px 24px", opacity: tour, transform: `translateX(${(1 - tour) * -40}px)` }}>
            <div style={text(23, 600)}>{TEXTES.logiciel.tournee}</div>
            <div style={{ ...text(22, 600, c("primary-hover"), FONT.mono), marginTop: 14 }}>
              {D.creneau} · {D.vehicule}
            </div>
          </div>
        )}
        {link > 0 && (
          <svg width={STAGE.w} height={STAGE.h} style={{ position: "absolute", inset: 0, overflow: "visible", zIndex: 3 }}>
            <path
              d={`M${from.x} ${from.y} C${from.x + 70} ${from.y}, ${to.x - 70} ${to.y}, ${to.x} ${to.y}`}
              fill="none"
              stroke={c("accent-cyan")}
              strokeWidth={4}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={`${link} 1`}
              style={{ filter: `drop-shadow(0 0 6px ${alpha(p("cyan-400"), 0.7)})` }}
            />
            <circle cx={from.x} cy={from.y} r={7} fill={c("accent-cyan")} />
            {link >= 1 && <circle cx={to.x} cy={to.y} r={7} fill={c("accent-cyan")} />}
          </svg>
        )}
        <DossierCard rect={card} slot={cardSlot} />
      </div>
    </>
  );
};

/* ======================= 5. Historique ======================= */

const STEP_Y = [300, 430, 560];

export const SceneHistorique = ({ l, outro = 0 }: { l: number; outro?: number }) => {
  const steps = L.historique.etapes;
  const inQ = prog(l, 8, 34, EASE.ui);
  const head = { opacity: inQ, transform: `translateX(${(1 - inQ) * 80}px)` };
  return (
    <>
      <TracedShell rect={WIN} radius={RADIUS.lg} trace={1} fill={1}>
        <Tabs labels={TEXTES.onglets} active={2} />
      </TracedShell>
      {l < 24 && <SceneLogiciel l={330} outro={prog(l, 0, 22)} />}
      <div style={{ position: "absolute", left: 230, top: 160, ...text(30, 600), ...head }}>{D.trajet} · {D.quantite}</div>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - outro, transform: `translateY(${outro * 30}px)` }}>
        <svg width={STAGE.w} height={STAGE.h} style={{ position: "absolute", inset: 0 }}>
          {steps.map((st, i) =>
            i === 0 ? null : (
              <line key={i} x1={110} y1={STEP_Y[i - 1] + 18} x2={110} y2={STEP_Y[i - 1] + 18 + (STEP_Y[i] - STEP_Y[i - 1] - 36) * prog(l, st - 20, st)} stroke={c("primary-default")} strokeWidth={4} strokeLinecap="round" />
            ),
          )}
          {steps.map((st, i) => {
            const q = prog(l, st, st + 10, EASE.ui);
            return (
              <g key={i} opacity={q}>
                <circle cx={110} cy={STEP_Y[i]} r={18 * (0.6 + 0.4 * q)} fill={c("success-default")} />
                <path d={`M${101} ${STEP_Y[i]} l6 6 l11 -12`} fill="none" stroke={c("text-inverse")} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })}
        </svg>
        {TEXTES.historique.etapes.map((e, i) => (
          <div key={e.titre} style={{ position: "absolute", left: 156, top: STEP_Y[i] - 24, ...reveal(l, steps[i] + 4, 14, 14, 0) }}>
            <div style={text(32, 600)}>{e.titre}</div>
            <div style={{ ...text(24, 500, c("text-secondary")), marginTop: 10 }}>{e.detail}</div>
          </div>
        ))}
      </div>
    </>
  );
};

/* ======================= 6. Automatisation et IA ======================= */

const IA_FIELDS = [
  { x: 80, w: 300 },
  { x: 404, w: 170 },
  { x: 598, w: 250 },
];
const IA_FIELD_Y = 236;
const PANEL: Rect = { x: 80, y: 376, w: 800, h: 330 };
export const VALIDATE_POINT = { x: PANEL.x + 290 + 80, y: PANEL.y + 252 + 30 };

export const SceneIA = ({ l }: { l: number }) => {
  const T = L.ia;
  const histOut = prog(l, 0, 20);
  const panel = prog(l, 36, 58, EASE.ui);
  const l1 = typed(TEXTES.ia.ligne1, l, T.ligne1, 1);
  const l2 = typed(TEXTES.ia.ligne2, l, T.ligne2, 1);
  const links = prog(l, T.ligne1 - 14, T.ligne1 + 6, EASE.sweep) * (1 - prog(l, 160, 180));
  const pressed = l >= T.clic && l < T.clic + 5 ? 1 : 0;
  const loading = l >= T.clic + 5 && l < T.envoyee - 3;
  const sent = l >= T.envoyee;
  const sentQ = prog(l, T.envoyee, T.envoyee + 14, EASE.reveal);
  const used = (i: number) => (i === 0 ? prog(l, T.ligne1 + 9, T.ligne1 + 16) : prog(l, T.ligne2 + 19, T.ligne2 + 24));
  return (
    <>
      <TracedShell rect={WIN} radius={RADIUS.lg} trace={1} fill={1}>
        <Tabs labels={TEXTES.onglets} active={2} />
      </TracedShell>
      <div style={{ position: "absolute", left: 230, top: 160, ...text(30, 600) }}>{D.trajet} · {D.quantite}</div>
      {histOut < 1 && <SceneHistorique l={300} outro={histOut} />}

      {/* Champs du dossier */}
      {TEXTES.ia.champs.map((ch, i) => (
        <Field
          key={ch.label}
          label={ch.label}
          value={ch.valeur}
          k={1.15}
          width={IA_FIELDS[i].w}
          highlight={i < 2 ? used(i) * (1 - prog(l, 170, 190)) : 0}
          style={{ position: "absolute", left: IA_FIELDS[i].x, top: IA_FIELD_Y - 30, ...reveal(l, T.champs + i * 6, 16, 16, 0) }}
        />
      ))}

      {/* Liens des champs vers le message */}
      {links > 0 && (
        <svg width={STAGE.w} height={STAGE.h} style={{ position: "absolute", inset: 0, zIndex: 2 }}>
          {[0, 1].map((i) => {
            const x = IA_FIELDS[i].x + IA_FIELDS[i].w / 2;
            const y0 = IA_FIELD_Y + 34;
            const y1 = PANEL.y + 100 + i * 46;
            return <path key={i} d={`M${x} ${y0} L${x} ${y1}`} stroke={c("accent-cyan")} strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" opacity={links} />;
          })}
        </svg>
      )}

      {/* Suggestion de message */}
      <div style={{ ...abs(PANEL), borderRadius: RADIUS.lg, background: c("surface-default"), border: `2px solid ${alpha(p("violet-600"), 0.35)}`, boxShadow: t("shadow-hero-violet"), opacity: panel, transform: `translateY(${(1 - panel) * 30}px)` }}>
        <div style={{ position: "absolute", left: 32, top: 28, display: "flex", alignItems: "center", gap: 12 }}>
          <Sparkles size={28} color={c("accent-violet")} strokeWidth={2} />
          <Overline k={1.7} color={c("accent-violet")}>
            {TEXTES.ia.suggestion}
          </Overline>
        </div>
        <div style={{ position: "absolute", right: 28, top: 22 }}>
          {sent ? (
            <Pill tone="success" k={1.35} icon={<CircleCheck size={18} strokeWidth={2.2} />} style={{ transform: `scale(${0.9 + 0.1 * sentQ})`, opacity: sentQ }}>
              {TEXTES.ia.envoyee}
            </Pill>
          ) : (
            <Pill tone="neutral" k={1.35}>
              {TEXTES.ia.brouillon}
            </Pill>
          )}
        </div>
        <div style={{ position: "absolute", left: 32, top: 92, ...text(27, 500), lineHeight: "46px" }}>
          <div>{l1}</div>
          <div>{l2}</div>
        </div>
        <div style={{ position: "absolute", left: 32, top: 236, display: "flex", gap: 16 }}>
          <Button label={TEXTES.ia.modifier} k={1.15} variant="secondary" />
          {sent ? (
            <div style={{ height: 60, display: "flex", alignItems: "center", gap: 10, paddingLeft: 12, opacity: sentQ, ...text(22, 600, c("success-default")) }}>
              <Check size={24} strokeWidth={2.4} />
              {TEXTES.ia.envoyee}
            </div>
          ) : (
            <Button label={TEXTES.ia.valider} k={1.15} pressed={pressed} loading={loading} frame={l} icon={undefined} />
          )}
        </div>
      </div>
    </>
  );
};

/* ======================= 7. Tableau de bord ======================= */

const TILE: Rect = { x: 50, y: 150, w: 380, h: 300 };
const LISTP: Rect = { x: 460, y: 150, w: 450, h: 590 };
export const TILE_POINT = { x: TILE.x + 190, y: TILE.y + 150 };
export const ROW_Y = (i: number) => LISTP.y + 100 + i * 112;

export const SceneTableau = ({ l }: { l: number }) => {
  const T = L.tableau;
  const widen = prog(l, 0, 36, EASE.sweep);
  const win = lerpRect(WIN, WIN_WIDE, widen);
  const tabsOut = prog(l, 0, 16);
  const inQ = (i: number) => reveal(l, 14 + i * 5, 18, 16, 0);
  const roll = prog(l, T.compteur, T.compteur + 12, EASE.ui);
  const list = prog(l, T.liste, T.liste + 24, EASE.ui);
  const hl = prog(l, T.liste + 44, T.liste + 60, EASE.reveal);
  const clickFlash = prog(l, T.clic, T.clic + 14, EASE.reveal);
  const iaOut = prog(l, 0, 12);
  return (
    <>
      <TracedShell rect={win} radius={RADIUS.lg} trace={1} fill={1}>
        <div style={{ opacity: 1 - tabsOut }}>
          <Tabs labels={TEXTES.onglets} active={2} />
        </div>
        <div style={{ position: "absolute", left: 50, top: 46, ...text(36, 600, c("text-primary"), FONT.display), ...inQ(0) }}>{TEXTES.tableau.titre}</div>
      </TracedShell>
      {/* l'écran précédent s'efface par-dessus la fenêtre déjà posée */}
      {iaOut < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - iaOut }}>
          <SceneIA l={330} />
        </div>
      )}
      {/* Compteur */}
      <div style={{ ...abs(TILE), borderRadius: RADIUS.lg, background: c("surface-default"), border: `${l >= T.clic ? 3 : 1.5}px solid ${l >= T.clic ? c("accent-cyan") : c("border-strong")}`, boxShadow: l >= T.clic ? `0 0 ${30 * (1 - clickFlash) + 12}px ${alpha(p("cyan-400"), 0.35)}` : t("shadow-sm"), ...inQ(1) }}>
        <div style={{ position: "absolute", left: 30, top: 30, width: 320, ...text(24, 600, c("text-secondary")), whiteSpace: "normal" }}>{TEXTES.tableau.compteur}</div>
        <div style={{ position: "absolute", left: 30, top: 96, height: 120, width: 120, overflow: "hidden" }}>
          <div style={{ transform: `translateY(${-120 * roll}px)` }}>
            {[TEXTES.tableau.avant, TEXTES.tableau.apres].map((v) => (
              <div key={v} style={{ height: 120, ...text(112, 600, c("text-primary"), FONT.display), lineHeight: "120px" }}>
                {v}
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Liste des dossiers concernés */}
      {list > 0 && (
        <div style={{ ...abs(LISTP), borderRadius: RADIUS.lg, background: c("surface-default"), border: `1.5px solid ${c("border-strong")}`, boxShadow: t("shadow-md"), opacity: list, transform: `translateX(${(1 - list) * 40}px)` }}>
          <div style={{ position: "absolute", left: 28, top: 30 }}>
            <Overline k={1.6} color={c("text-secondary")}>
              {TEXTES.tableau.liste} · {TEXTES.tableau.apres}
            </Overline>
          </div>
        </div>
      )}
      {list > 0 &&
        TEXTES.tableau.dossiers.map((d, i) => {
          const q = prog(l, T.liste + 8 + i * 5, T.liste + 26 + i * 5, EASE.ui);
          const mine = i === 3;
          return (
            <div
              key={d.ref}
              style={{
                ...abs({ x: LISTP.x + 16, y: ROW_Y(i) - 46, w: LISTP.w - 32, h: 92 }),
                borderRadius: RADIUS.md,
                background: mine ? alpha(p("cyan-400"), 0.1 * hl) : c("background-subtle"),
                border: `${mine ? 3 : 1}px solid ${mine && hl > 0 ? alpha(p("cyan-400"), hl) : c("border-default")}`,
                opacity: q,
                transform: `translateY(${(1 - q) * 16}px)`,
              }}
            >
              {!mine && (
                <div style={{ position: "absolute", left: 16, top: 28, height: 36, padding: "0 10px", borderRadius: RADIUS.sm, background: c("background-muted"), display: "flex", alignItems: "center", ...text(20, 500, c("text-secondary"), FONT.mono) }}>{d.ref}</div>
              )}
              <div style={{ position: "absolute", left: 150, top: 30, ...text(24, 600) }}>{d.trajet}</div>
            </div>
          );
        })}
    </>
  );
};
