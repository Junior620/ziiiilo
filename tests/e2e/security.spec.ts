import { expect, test } from "@playwright/test";

/**
 * Garde-fous de l'audit de sécurité du 30/11/2026 : en-têtes (CSP, HSTS), adresse Vercel
 * renvoyée vers le domaine, security.txt, et API du formulaire (taille, champs forgés,
 * limite par IP qui ne se contourne plus par un en-tête écrit par le client).
 * L'API tourne en simulation (CONTACT_SIMULATE=1) : aucun e-mail n'est envoyé.
 */

const VALID = {
  locale: "fr",
  name: "Test Sécurité",
  email: "securite@example.com",
  projectTypes: ["web"],
  message: "Message de test suffisamment long pour la validation.",
  consent: true,
  website: "",
};

test("en-têtes : CSP stricte, HSTS sur les sous-domaines, aucune iframe", async ({ request }) => {
  const res = await request.get("/");
  const csp = res.headers()["content-security-policy"];
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).toContain("object-src 'none'");
  expect(csp).toContain("form-action 'self'");
  expect(res.headers()["strict-transport-security"]).toContain("includeSubDomains");
  expect(res.headers()["x-frame-options"]).toBe("DENY");
});

test("CSP : aucune violation sur les pages principales", async ({ page }) => {
  test.setTimeout(120_000);
  const violations: string[] = [];
  await page.addInitScript(() => {
    sessionStorage.setItem("ziiiilo-splash-vu", "1");
    document.addEventListener("securitypolicyviolation", (e) => {
      (window as unknown as { __csp: string[] }).__csp ??= [];
      (window as unknown as { __csp: string[] }).__csp.push(`${e.violatedDirective} ${e.blockedURI}`);
    });
  });
  page.on("console", (m) => {
    if (m.type() === "error" && /Content Security Policy/i.test(m.text())) violations.push(m.text());
  });
  for (const path of [
    "/",
    "/contact",
    "/services/ia-automatisation",
    "/realisations",
    "/realisations/cocoatrack",
    "/politique-cookies",
    "/en",
  ]) {
    await page.goto(path, { waitUntil: "networkidle" });
    violations.push(...(await page.evaluate(() => (window as unknown as { __csp?: string[] }).__csp ?? [])));
  }
  // Mesure d’audience acceptée : Vercel Analytics et la balise Google doivent passer la CSP.
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Tout accepter" }).click();
  await page.goto("/contact", { waitUntil: "networkidle" });
  violations.push(...(await page.evaluate(() => (window as unknown as { __csp?: string[] }).__csp ?? [])));
  expect(violations).toEqual([]);
});

test("ziiiilo.vercel.app renvoie vers ziiiilo.tech ; security.txt publié", async ({ request }) => {
  const redirect = await request.get("/contact", {
    headers: { host: "ziiiilo.vercel.app" },
    maxRedirects: 0,
  });
  expect(redirect.status()).toBe(308);
  expect(redirect.headers().location).toBe("https://ziiiilo.tech/contact");

  const txt = await request.get("/.well-known/security.txt");
  expect(txt.status()).toBe(200);
  expect(await txt.text()).toContain("Contact: mailto:");
});

test("API : corps trop gros, champs forgés, limite par IP non contournable", async ({ request }) => {
  const post = (data: unknown, headers: Record<string, string> = {}) =>
    request.post("/api/contact", { data: data as object, headers });

  expect((await post({ ...VALID, message: "x".repeat(4000), pad: "p".repeat(40_000) })).status()).toBe(413);

  const crlf = await post({ ...VALID, name: "Jean\r\nBcc: autre@example.com" });
  expect(crlf.status()).toBe(400);
  expect((await crlf.json()).fields).toContain("name");
  expect((await post({ ...VALID, name: "A".repeat(101) })).status()).toBe(400);
  expect((await post({ ...VALID, budget: "B".repeat(500) })).status()).toBe(400);

  // IP unique à chaque exécution (le serveur est partagé entre les projets) ; `cf-connecting-ip`,
  // écrit par le client, ne doit plus donner un nouveau quota.
  const ip = {
    "x-real-ip": `2001:db8::${crypto.randomUUID().slice(0, 4)}:${Date.now().toString(16).slice(-4)}`,
  };
  for (let i = 0; i < 5; i++) expect((await post(VALID, ip)).status()).toBe(200);
  const spoofed = await post(VALID, { ...ip, "cf-connecting-ip": "203.0.113.99" });
  expect(spoofed.status()).toBe(429);
});

test("/en : aucun préchargement en boucle vers les pages françaises", async ({ page }) => {
  let count = 0;
  page.on("request", (r) => {
    if (new URL(r.url()).pathname === "/politique-cookies") count++;
  });
  await page.addInitScript(() => sessionStorage.setItem("ziiiilo-splash-vu", "1"));
  await page.goto("/en", { waitUntil: "load" });
  await page.waitForTimeout(4000);
  expect(count).toBeLessThan(3);
});
