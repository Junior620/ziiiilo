"use client";

import { Analytics } from "@vercel/analytics/next";
import { isConfigured, site } from "@/config/site";
import { useConsent } from "./Consent";
import { GoogleTag } from "./GoogleTag";

/**
 * Mesure d'audience, chargée seulement après accord « Mesure d'audience » du bandeau :
 * Vercel Web Analytics (activé le 30/11/2026, sans cookie) et la balise Google (02/12/2026,
 * cookies `_ga`, voir GoogleTag). Refuser (ou retirer son accord) suffit à ne plus rien envoyer.
 * Rien n'est chargé tant que `legal.analyticsTool` est vide (outil non déclaré dans les pages légales).
 */
export function ConsentedAnalytics() {
  const { consent } = useConsent();
  if (!isConfigured(site.legal.analyticsTool)) return null;
  return (
    <>
      {consent?.analytics && <Analytics />}
      <GoogleTag />
    </>
  );
}
