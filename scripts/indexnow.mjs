#!/usr/bin/env node
/**
 * IndexNow (Bing, Yandex, Seznam, Naver…) : signale les URL du sitemap ajoutées, modifiées ou
 * retirées depuis le dernier envoi. À lancer après un déploiement de production.
 *
 *   pnpm indexnow            simulation : affiche ce qui serait envoyé, n'envoie rien
 *   pnpm indexnow --send     envoi réel à api.indexnow.org (un seul point de soumission)
 *
 * Options : --site <origine> (défaut https://ziiiilo.tech), --state <fichier>.
 * Une URL est « modifiée » si son titre, sa description ou le texte de <main> a changé.
 * Garde-fous : aucun envoi hors du domaine de production ni depuis une preview ; un échec
 * n'interrompt jamais le déploiement (code de sortie 0) et l'état n'est mis à jour qu'après
 * un envoi accepté, pour que les URL soient proposées de nouveau la fois suivante.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const KEY = "d81ffdb35d6344de5c979ac1185dbffc"; // public/<KEY>.txt
const PRODUCTION = "https://ziiiilo.tech";
const ENDPOINT = "https://api.indexnow.org/indexnow";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const send = args.includes("--send");
const site = opt("--site", PRODUCTION).replace(/\/$/, "");
const statePath = opt("--state", ".indexnow-state.json");
// Le sitemap déclare toujours le domaine officiel, quelle que soit l'origine lue (--site).
const host = new URL(PRODUCTION).host;

const log = (...m) => console.log("[indexnow]", ...m);
// Pas de process.exit() : sous Windows il interrompt fetch en cours de fermeture (assertion libuv).
const done = (msg) => {
  if (msg) log(msg);
  process.exitCode = 0;
};

async function text(url) {
  const res = await fetch(url, { redirect: "manual", headers: { "user-agent": "ziiiilo-indexnow" } });
  return { status: res.status, body: res.status === 200 ? await res.text() : "" };
}

/** Empreinte du contenu éditorial (titre, description, texte de <main>), sans le balisage du build. */
function fingerprint(html) {
  const pick = (re) => (html.match(re)?.[1] ?? "").trim();
  const main = pick(/<main[^>]*>([\s\S]*?)<\/main>/i)
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
  const head = pick(/<title>([^<]*)<\/title>/i) + "|" + pick(/<meta name="description" content="([^"]*)"/i);
  return createHash("sha256")
    .update(head + "|" + main)
    .digest("hex")
    .slice(0, 16);
}

async function main() {
  const sitemap = await text(`${site}/sitemap.xml`);
  if (sitemap.status !== 200) return done(`sitemap illisible (${sitemap.status}) : rien à faire.`);
  const urls = [
    ...new Set([...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())),
  ].filter((u) => new URL(u).host === host);

  const previous = existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")) : {};
  const current = {};
  for (const url of urls) {
    // Les URL du sitemap sont celles du domaine canonique ; on lit la page sur l'origine testée.
    const page = await text(site + new URL(url).pathname);
    if (page.status === 200) current[url] = fingerprint(page.body);
    else log(`ignorée (${page.status}) : ${url}`);
  }

  const added = Object.keys(current).filter((u) => !(u in previous));
  const changed = Object.keys(current).filter((u) => u in previous && previous[u] !== current[u]);
  const removed = Object.keys(previous).filter((u) => !(u in current));
  const urlList = [...new Set([...added, ...changed, ...removed])];

  log(
    `${urls.length} URL au sitemap · ajoutées ${added.length} · modifiées ${changed.length} · retirées ${removed.length}`,
  );
  for (const u of urlList) log("  ", u);
  if (urlList.length === 0) return done("aucun changement : rien à envoyer.");

  if (!send) return done("simulation : rien n'a été envoyé (ajouter --send).");
  if (site !== PRODUCTION || process.env.VERCEL_ENV === "preview" || process.env.CI) {
    return done(`envoi refusé hors production (${site}) : simulation seulement.`);
  }

  const keyFile = await text(`${site}/${KEY}.txt`);
  if (keyFile.status !== 200 || keyFile.body.trim() !== KEY) {
    return done(`fichier de clé absent ou différent sur ${site}/${KEY}.txt : envoi annulé.`);
  }

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key: KEY, keyLocation: `${site}/${KEY}.txt`, urlList }),
  });
  if (res.status === 200 || res.status === 202) {
    writeFileSync(statePath, JSON.stringify(current, null, 2));
    return done(`envoyé (${res.status}) : ${urlList.length} URL.`);
  }
  return done(`refusé par IndexNow (${res.status}) : ${(await res.text()).slice(0, 200)}`);
}

try {
  await main();
} catch (error) {
  done(`échec sans conséquence pour le site : ${error instanceof Error ? error.message : error}`);
}
