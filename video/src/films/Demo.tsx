/**
 * 4. Démo d'interface · 22 s · 1080 × 1350 (données fictives, « Démonstration illustrative »).
 * 0–6 s   : le curseur active « Objet », saisie de « Demande de devis ».
 * 6–10 s  : le curseur rejoint « Envoyer » ; un clic → état pressé → état d'envoi.
 * 10–15 s : « Demande reçue · DEMO-014 », cadrage stable.
 * 15–22 s : le cadre s'élargit ; la confirmation devient une ligne de la liste des demandes,
 *           avec le même objet et la même référence. Le curseur s'en va.
 */
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CircleCheck } from "lucide-react";
import { FONT, RADIUS, alpha, c, p } from "../brand/brand";
import { BrandBackground, Button, Card, ClickRing, Cursor, Field, IllustrationTag, Pill, RefChip, Skel } from "../components/ui";
import { EASE, keys, lerp, logLerp, prog, reveal, s, typed, typedEnd } from "../lib/motion";

export const DEMO = {
  durationInFrames: s(22),
  textes: {
    mention: "Démonstration illustrative",
    titre: "Nouvelle demande",
    labelObjet: "Objet",
    objet: "Demande de devis",
    labelMessage: "Message",
    placeholderMessage: "Décrivez votre besoin",
    envoyer: "Envoyer",
    envoi: "Envoi…",
    recue: "Demande reçue",
    labelReference: "Référence",
    reference: "DEMO-014",
    liste: "Demandes",
    colObjet: "Objet",
    colReference: "Référence",
    colStatut: "Statut",
    statut: "Reçue",
  },
  /** Repères temporels (secondes). */
  timing: {
    clicObjet: 1.35,
    frappe: 1.75,
    parImage: 4,
    versEnvoyer: 6.0,
    clicEnvoyer: 7.5,
    confirmation: 10.0,
    elargir: 15.0,
    elargirFin: 17.4,
    departCurseur: 18.0,
  },
};

const K = 2.8; // échelle des composants du site (lecture à 360 px de large)
const CARD = { x: 60, y: 210, w: 960, h: 940 };
const FIELD_BOX = { x: CARD.x + 56, y: CARD.y + 236, w: CARD.w - 112, h: 52 * K };
const BTN = { x: CARD.x + CARD.w - 56 - 380, y: CARD.y + CARD.h - 56 - 52 * K, w: 380, h: 52 * K };
const ROW = { x: 56, y: 400, w: 968, h: 210 };

export const Demo = () => {
  const f = useCurrentFrame();
  const T = DEMO.timing;
  const X = DEMO.textes;

  const tClic = s(T.clicObjet);
  const tType = s(T.frappe);
  const tTypeEnd = typedEnd(X.objet, tType, T.parImage);
  const tSend = s(T.clicEnvoyer);
  const tConf = s(T.confirmation);
  const tWide = s(T.elargir);
  const tWideEnd = s(T.elargirFin);

  const focused = f >= tClic && f < tSend;
  const value = typed(X.objet, f, tType, T.parImage);

  const pressed = f >= tSend && f < tSend + 6 ? 1 : 0;
  const loading = f >= tSend + 6 && f < tConf - 4;
  const formOut = prog(f, tConf - 6, tConf + 6, EASE.sweep);

  // Cible du curseur
  const fieldClick = { x: FIELD_BOX.x + 560, y: FIELD_BOX.y + FIELD_BOX.h / 2 + 8 };
  const btnClick = { x: BTN.x + BTN.w / 2 + 40, y: BTN.y + BTN.h / 2 + 10 };
  const curX = keys(f, [
    { f: 0, v: 1000 },
    { f: tClic - 4, v: fieldClick.x },
    { f: s(T.versEnvoyer), v: fieldClick.x },
    { f: tSend - 6, v: btnClick.x },
    { f: s(T.departCurseur), v: btnClick.x },
    { f: s(T.departCurseur) + s(1.4), v: 1220 },
  ]);
  const curY = keys(f, [
    { f: 0, v: 1300 },
    { f: tClic - 4, v: fieldClick.y },
    { f: s(T.versEnvoyer), v: fieldClick.y },
    { f: tSend - 6, v: btnClick.y },
    { f: s(T.departCurseur), v: btnClick.y },
    { f: s(T.departCurseur) + s(1.4), v: 1480 },
  ]);
  const curPress = (f >= tClic && f < tClic + 5) || (f >= tSend && f < tSend + 6) ? 1 : 0;
  const curOpacity = prog(f, 4, 14) * (1 - prog(f, s(T.departCurseur) + s(0.8), s(T.departCurseur) + s(1.4)));

  // Élargissement : la carte devient une ligne de la liste
  const wide = prog(f, tWide, tWideEnd, EASE.sweep);
  const rect = {
    x: lerp(CARD.x, ROW.x, wide),
    y: lerp(CARD.y, ROW.y, wide),
    w: lerp(CARD.w, ROW.w, wide),
    h: logLerp(CARD.h, ROW.h, wide),
  };
  const confOut = prog(f, tWide, tWide + s(0.5));
  const panel = prog(f, tWide + s(1.2), tWideEnd + s(0.3), EASE.reveal);

  // Repère 1 : l'objet (champ → confirmation → ligne)
  const objX = keys(f, [
    { f: tConf - 8, v: FIELD_BOX.x + 17 * K },
    { f: tConf + 10, v: CARD.x + 56 },
    { f: tWide, v: CARD.x + 56 },
    { f: tWideEnd, v: ROW.x + 40 },
  ]);
  const objY = keys(f, [
    { f: tConf - 8, v: FIELD_BOX.y + FIELD_BOX.h / 2 },
    { f: tConf + 10, v: CARD.y + 494 },
    { f: tWide, v: CARD.y + 494 },
    { f: tWideEnd, v: ROW.y + 64 },
  ]);
  const objSize = keys(f, [
    { f: tConf - 8, v: 16 * K },
    { f: tConf + 10, v: 48 },
    { f: tWide, v: 48 },
    { f: tWideEnd, v: 48 },
  ]);

  // Repère 2 : la référence (confirmation → ligne)
  const refX = keys(f, [
    { f: tWide, v: CARD.x + 56 },
    { f: tWideEnd, v: ROW.x + 40 },
  ]);
  const refY = keys(f, [
    { f: tWide, v: CARD.y + 666 },
    { f: tWideEnd, v: ROW.y + 150 },
  ]);
  const refK = keys(f, [
    { f: tWide, v: 2.6 },
    { f: tWideEnd, v: 2.4 },
  ]);
  const refIn = prog(f, tConf + s(0.7), tConf + s(1.0), EASE.reveal);

  // Confirmation (§8 n° 10) : cercle 500 ms, coche 300 ms à 400 ms, texte à 700 ms
  const circle = prog(f, tConf, tConf + s(0.5), EASE.reveal);
  const tick = prog(f, tConf + s(0.4), tConf + s(0.7), EASE.reveal);

  const statusIn = prog(f, tWideEnd, tWideEnd + s(0.4), EASE.reveal);
  const rowHighlight = prog(f, tWideEnd + s(0.2), tWideEnd + s(0.8), EASE.reveal);

  return (
    <AbsoluteFill>
      <BrandBackground ring={0.14} />

      <IllustrationTag text={X.mention} k={2.5} style={{ left: 60, top: 70 }} />

      {/* Panneau « Demandes » (vue élargie) */}
      {panel > 0 && (
        <div style={{ position: "absolute", left: 40, top: 250, width: 1000, opacity: panel, transform: `translateY(${(1 - panel) * 24}px)` }}>
          <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 56, color: c("text-inverse"), letterSpacing: "-0.01em" }}>
            {X.liste}
          </div>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 16,
                top: ROW.y - 250 + ROW.h + 28 + i * 150,
                width: ROW.w,
                height: 126,
                borderRadius: RADIUS.lg,
                background: c("glass-card"),
                border: `1.5px solid ${c("glass-card-border")}`,
                display: "flex",
                alignItems: "center",
                gap: 60,
                paddingLeft: 36,
                opacity: prog(f, tWide + s(0.5) + i * 5, tWideEnd + i * 5, EASE.reveal),
              }}
            >
              <Skel w={300} h={18} dark />
              <Skel w={200} h={18} dark />
              <Skel w={150} h={18} dark />
            </div>
          ))}
        </div>
      )}

      {/* Carte : formulaire → confirmation → ligne */}
      <Card
        k={K * 0.6}
        style={{
          left: rect.x,
          top: rect.y,
          width: rect.w,
          height: rect.h,
          opacity: prog(f, 0, 12, EASE.reveal),
          transform: `translateY(${(1 - prog(f, 0, 12, EASE.reveal)) * 24}px)`,
          outline: rowHighlight > 0 ? `${3}px solid ${alpha(p("cyan-400"), rowHighlight)}` : undefined,
          boxShadow: rowHighlight > 0 ? `0 0 ${40 * rowHighlight}px ${alpha(p("cyan-400"), 0.35 * rowHighlight)}` : undefined,
        }}
      >
        {/* Formulaire */}
        {formOut < 1 && (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - formOut }}>
            <div style={{ position: "absolute", left: 56, top: 56, fontFamily: FONT.display, fontWeight: 600, fontSize: 56, color: c("text-primary"), letterSpacing: "-0.01em" }}>
              {X.titre}
            </div>
            <Field
              label={X.labelObjet}
              value={f >= tConf - 8 ? "" : value}
              caret={focused}
              frame={f}
              typingUntil={tTypeEnd}
              state={focused ? "focus" : value ? "filled" : "default"}
              k={K}
              width={FIELD_BOX.w}
              style={{ position: "absolute", left: 56, top: 236 - 8 * K - 20 * K }}
            />
            <div style={{ position: "absolute", left: 56, top: 430, width: FIELD_BOX.w }}>
              <div style={{ fontFamily: FONT.body, fontWeight: 600, fontSize: 14 * K, color: c("text-primary"), marginBottom: 8 * K }}>{X.labelMessage}</div>
              <div style={{ height: 170, borderRadius: RADIUS.md * K, border: `${K}px solid ${c("border-input")}`, padding: `${14 * K}px ${16 * K}px`, fontFamily: FONT.body, fontWeight: 500, fontSize: 16 * K, color: c("text-muted") }}>
                {X.placeholderMessage}
              </div>
            </div>
            <div style={{ position: "absolute", left: BTN.x - CARD.x, top: BTN.y - CARD.y, width: BTN.w, display: "flex", justifyContent: "flex-end" }}>
              <Button
                label={loading ? X.envoi : X.envoyer}
                k={K}
                pressed={pressed}
                loading={loading}
                frame={f}
                style={{ width: BTN.w }}
              />
            </div>
          </div>
        )}

        {/* Confirmation */}
        {f >= tConf && confOut < 1 && (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - confOut }}>
            <svg width={150} height={150} style={{ position: "absolute", left: 50, top: 50 }}>
              <circle cx={75} cy={75} r={64} fill={c("success-subtle")} opacity={circle} />
              <circle cx={75} cy={75} r={64} fill="none" stroke={c("success-default")} strokeWidth={6} pathLength={1} strokeDasharray={`${circle} 1`} transform="rotate(-90 75 75)" />
              <path d="M48 77 L67 95 L103 57" fill="none" stroke={c("success-default")} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${tick} 1`} />
            </svg>
            <div style={{ position: "absolute", left: 56, top: 236, fontFamily: FONT.display, fontWeight: 600, fontSize: 72, color: c("text-primary"), letterSpacing: "-0.015em", ...reveal(f, tConf + s(0.7), s(0.3), 12, 0) }}>
              {X.recue}
            </div>
            <div style={{ position: "absolute", left: 56, top: 408, fontFamily: FONT.body, fontWeight: 600, fontSize: 30, color: c("text-secondary"), letterSpacing: "0.12em", textTransform: "uppercase", ...reveal(f, tConf + s(0.6), s(0.3), 8, 0) }}>
              {X.labelObjet}
            </div>
            <div style={{ position: "absolute", left: 56, top: 580, fontFamily: FONT.body, fontWeight: 600, fontSize: 30, color: c("text-secondary"), letterSpacing: "0.12em", textTransform: "uppercase", ...reveal(f, tConf + s(0.8), s(0.3), 8, 0) }}>
              {X.labelReference}
            </div>
          </div>
        )}
      </Card>

      {/* Repère « Objet » : la même valeur, de l'écran au champ, puis à la ligne */}
      {f >= tConf - 8 && (
        <div
          style={{
            position: "absolute",
            left: objX,
            top: objY,
            transform: "translateY(-50%)",
            fontFamily: FONT.body,
            fontWeight: f >= tConf + 10 ? 600 : 500,
            fontSize: objSize,
            color: c("text-primary"),
            whiteSpace: "nowrap",
          }}
        >
          {X.objet}
        </div>
      )}

      {/* Repère « DEMO-014 » */}
      {refIn > 0 && (
        <div style={{ position: "absolute", left: refX, top: refY, transform: `translateY(-50%) scale(${0.9 + 0.1 * refIn})`, transformOrigin: "left center", opacity: refIn }}>
          <RefChip code={X.reference} k={refK} />
        </div>
      )}

      {/* Statut de la ligne */}
      {statusIn > 0 && (
        <div style={{ position: "absolute", right: 1080 - ROW.x - ROW.w + 40, top: ROW.y + 64, transform: "translateY(-50%)", opacity: statusIn }}>
          <Pill tone="success" k={2.9} icon={<CircleCheck size={36} strokeWidth={2} />}>
            {X.statut}
          </Pill>
        </div>
      )}

      <ClickRing x={fieldClick.x} y={fieldClick.y} frame={f} at={tClic} radius={40} />
      <ClickRing x={btnClick.x} y={btnClick.y} frame={f} at={tSend} radius={40} />
      <Cursor x={curX} y={curY} size={64} press={curPress} opacity={curOpacity} />
    </AbsoluteFill>
  );
};
