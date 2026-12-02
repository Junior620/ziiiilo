"use client";

import Script from "next/script";
import { useEffect } from "react";
import { isConfigured, site } from "@/config/site";
import { useConsent } from "./Consent";

/**
 * Balise Google (flux GA4 « ziiiilo.tech »), rendue seulement après accord « Mesure d'audience ».
 * Avant ce choix : aucun appel à Google et aucun cookie `_ga`. Google Consent Mode v2 démarre
 * à « denied » pour tout, puis seul `analytics_storage` passe à « granted » (le bandeau ne
 * couvre que la mesure d'audience, jamais la publicité). Retirer son accord repasse la mesure
 * à « denied » et efface les cookies `_ga` déjà déposés ; le script n'est plus chargé ensuite.
 */
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const TAG_ID = /^(GTM|G)-[A-Z0-9]+$/;

/** Efface `_ga`, `_ga_*` sur l'hôte et ses domaines parents (Google les pose sur le domaine racine). */
function clearGoogleCookies() {
  const names = document.cookie
    .split("; ")
    .map((c) => c.split("=")[0])
    .filter((name) => name === "_ga" || name.startsWith("_ga_"));
  if (!names.length) return;
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.slice(0, -1).map((_, i) => `; Domain=.${parts.slice(i).join(".")}`)];
  for (const name of names) {
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
  }
}

export function GoogleTag() {
  const { consent } = useConsent();
  const id = site.analytics.googleTagId;
  const granted = consent?.analytics === true;
  const refused = consent?.analytics === false;

  useEffect(() => {
    if (granted) window.gtag?.("consent", "update", { analytics_storage: "granted" });
    if (refused) {
      window.gtag?.("consent", "update", { analytics_storage: "denied" });
      clearGoogleCookies();
    }
  }, [granted, refused]);

  if (!granted || !isConfigured(id) || !TAG_ID.test(id)) return null;

  // Code fourni par Google (« Installer manuellement »), précédé des réglages Consent Mode v2.
  return (
    <>
      <Script id="google-tag-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
gtag('consent', 'update', { analytics_storage: 'granted' });
gtag('js', new Date());`}
      </Script>
      <Script
        id="google-tag"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtm.js?id=${id}`}
      />
    </>
  );
}
