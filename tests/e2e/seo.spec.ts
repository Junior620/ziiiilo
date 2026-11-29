import { expect, test, type APIRequestContext } from "@playwright/test";

/**
 * Non-régression SEO technique, en vraies requêtes HTTP sur le build de production (HTML brut,
 * sans JavaScript) : robots.txt, sitemap, statuts, canoniques, hreflang, H1, description, JSON-LD.
 * Un seul projet suffit : rien ici ne dépend de la largeur d'écran.
 */

const ORIGIN = "https://ziiiilo.tech";
const KEY = "d81ffdb35d6344de5c979ac1185dbffc";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1440", "un seul projet");
});

type Attrs = Record<string, string>;

/** Attributs de chaque balise `<tag …>` du document (insensible à la casse, ordre libre). */
function tags(html: string, tag: string): Attrs[] {
  const out: Attrs[] = [];
  for (const [, body] of html.matchAll(new RegExp(`<${tag}\\b([^>]*)>`, "gi"))) {
    const attrs: Attrs = {};
    for (const [, name, value] of body.matchAll(/([\w:-]+)="([^"]*)"/g)) {
      attrs[name.toLowerCase()] = value.replaceAll("&amp;", "&");
    }
    out.push(attrs);
  }
  return out;
}

const canonicalOf = (html: string) => tags(html, "link").find((l) => l.rel === "canonical")?.href;
const alternatesOf = (html: string) =>
  Object.fromEntries(
    tags(html, "link")
      .filter((l) => l.rel === "alternate" && l.hreflang)
      .map((l) => [l.hreflang, l.href]),
  );
const metaOf = (html: string, name: string) => tags(html, "meta").find((m) => m.name === name)?.content;
const strip = (url: string) => url.replace(/\/$/, "");
/** Adresse publique → chemin servi par le serveur de test. */
const local = (url: string) => new URL(url).pathname + new URL(url).search;

function jsonLd(html: string): unknown[] {
  return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(
    ([, raw]) => JSON.parse(raw),
  );
}
/** Tous les `@type` d'un bloc JSON-LD, `@graph` compris. */
function types(data: unknown[]): string[] {
  const out: string[] = [];
  const visit = (node: unknown) => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object") return;
    const t = (node as { "@type"?: string | string[] })["@type"];
    if (t) out.push(...(Array.isArray(t) ? t : [t]));
    Object.values(node).forEach(visit);
  };
  data.forEach(visit);
  return out;
}

async function sitemapUrls(request: APIRequestContext): Promise<string[]> {
  const res = await request.get("/sitemap.xml");
  expect(res.status()).toBe(200);
  const xml = await res.text();
  return [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, u]) => u))];
}

async function page(request: APIRequestContext, path: string) {
  const res = await request.get(path, { maxRedirects: 0 });
  return { status: res.status(), headers: res.headers(), html: await res.text() };
}

test("robots.txt : règles de production et sitemap absolu sur le domaine officiel", async ({ request }) => {
  const res = await request.get("/robots.txt");
  expect(res.status()).toBe(200);
  const robots = await res.text();
  expect(robots).toMatch(/User-Agent: \*/i);
  expect(robots).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
  expect(robots).toMatch(/Disallow: \/api\//);
  // Jamais de blocage total en production (réservé aux previews Vercel).
  expect(robots).not.toMatch(/^Disallow: \/\s*$/m);
});

test("sitemap : chaque URL répond 200, indexable, canonique vers elle-même, H1 et description", async ({
  request,
}) => {
  test.setTimeout(180_000);
  const urls = await sitemapUrls(request);
  expect(urls.length).toBeGreaterThan(20);
  const canonicals = new Set<string>();

  for (const url of urls) {
    expect(new URL(url).origin, url).toBe(ORIGIN);
    const { status, headers, html } = await page(request, local(url));
    expect(status, url).toBe(200);
    expect(headers["x-robots-tag"] ?? "", url).not.toMatch(/noindex/i);
    expect(metaOf(html, "robots") ?? "", url).not.toMatch(/noindex/i);

    const canonical = canonicalOf(html);
    expect(canonical, `${url} : canonique`).toBeDefined();
    expect(strip(canonical!), url).toBe(strip(url));
    canonicals.add(strip(canonical!));

    expect(html, `${url} : H1 dans le HTML brut`).toMatch(/<h1[\s>]/);
    expect((metaOf(html, "description") ?? "").length, `${url} : description`).toBeGreaterThan(50);
    expect(html, `${url} : <title>`).toMatch(/<title>[^<]{10,}<\/title>/);
  }
  // Canoniques toutes distinctes (jamais toutes vers l'accueil).
  expect(canonicals.size).toBe(urls.length);
});

test("titres et descriptions : uniques sur toutes les pages du sitemap", async ({ request }) => {
  test.setTimeout(180_000);
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();
  for (const url of await sitemapUrls(request)) {
    const { html } = await page(request, local(url));
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
    const description = metaOf(html, "description") ?? "";
    expect(titles.get(title), `titre en double : « ${title} »`).toBeUndefined();
    expect(descriptions.get(description), `description en double : ${url}`).toBeUndefined();
    titles.set(title, url);
    descriptions.set(description, url);
  }
});

test("hreflang : paires FR / EN réciproques, autoréférence et x-default", async ({ request }) => {
  test.setTimeout(180_000);
  const urls = await sitemapUrls(request);
  const english = urls.filter((u) => new URL(u).pathname === "/en" || new URL(u).pathname.startsWith("/en/"));
  expect(english.length).toBeGreaterThanOrEqual(10);

  for (const url of urls) {
    const { html } = await page(request, local(url));
    const alt = alternatesOf(html);
    if (Object.keys(alt).length === 0) continue; // page publiée en français seulement
    expect(Object.keys(alt).sort(), url).toEqual(["en", "fr", "x-default"]);
    expect(strip(alt["x-default"]), url).toBe(strip(alt.fr));
    const self = new URL(url).pathname.startsWith("/en") ? "en" : "fr";
    expect(strip(alt[self]), `${url} : autoréférence`).toBe(strip(url));

    const other = self === "en" ? "fr" : "en";
    const back = alternatesOf((await page(request, local(alt[other]))).html);
    expect(strip(back[self] ?? ""), `${alt[other]} → ${url}`).toBe(strip(url));
  }

  // Une page sans traduction n'annonce aucune alternance.
  expect(alternatesOf((await page(request, "/mentions-legales")).html)).toEqual({});
});

test("paramètres de suivi : la canonique reste l'URL propre", async ({ request }) => {
  const { status, html } = await page(request, "/contact?utm_source=x&utm_medium=y");
  expect(status).toBe(200);
  expect(canonicalOf(html)).toBe(`${ORIGIN}/contact`);
  const services = await page(request, "/services?utm_source=x");
  expect(canonicalOf(services.html)).toBe(`${ORIGIN}/services`);
});

test("404 réels : URL, slugs inconnus et pages anglaises non traduites", async ({ request }) => {
  for (const path of [
    "/page-qui-n-existe-pas",
    "/services/inconnu",
    "/realisations/inconnue",
    "/en/legal-notice",
    "/en/solutions",
    "/en/work/staftrack",
    "/en/services/inconnu",
  ]) {
    const { status } = await page(request, path);
    expect(status, path).toBe(404);
  }
  expect((await request.get("/api/contact")).status()).toBe(405);
});

test("pages anglaises : langue, H1 et description traduits", async ({ request }) => {
  for (const path of ["/en", "/en/services/logiciels-sur-mesure", "/en/contact", "/en/work"]) {
    const { status, html } = await page(request, path);
    expect(status, path).toBe(200);
    expect(html, path).toMatch(/<html[^>]*lang="en"/);
    expect(metaOf(html, "description") ?? "", path).not.toMatch(/\b(nous|votre|vos|logiciels)\b/i);
    // Liens vers le français : URL canoniques, jamais `/fr/…` (qui redirige).
    expect(html, path).not.toMatch(/href="\/fr(\/|")/);
  }
});

test("JSON-LD : valide, Organization et WebSite sur l'accueil, fil d'Ariane sur les détails", async ({
  request,
}) => {
  const home = jsonLd((await page(request, "/")).html);
  expect(types(home)).toEqual(expect.arrayContaining(["Organization", "ProfessionalService", "WebSite"]));

  const service = jsonLd((await page(request, "/services/logiciels-sur-mesure")).html);
  expect(types(service)).toContain("BreadcrumbList");
  expect(types(service)).not.toContain("Organization");

  const en = jsonLd((await page(request, "/en")).html);
  expect(JSON.stringify(en)).toContain('"inLanguage":"en"');
});

test("IndexNow : fichier de clé servi ; aucune balise de vérification sans variable", async ({ request }) => {
  const res = await request.get(`/${KEY}.txt`);
  expect(res.status()).toBe(200);
  expect((await res.text()).trim()).toBe(KEY);
  if (!process.env.GOOGLE_SITE_VERIFICATION) {
    expect(metaOf((await page(request, "/")).html, "google-site-verification")).toBeUndefined();
  }
});
