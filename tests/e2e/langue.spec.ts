import { expect, test } from "@playwright/test";

/** Langue automatique (src/proxy.ts) : navigateur anglais, robots, choix du sélecteur. */

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => sessionStorage.setItem("ziiiilo-splash-vu", "1"));
});

test.describe("navigateur en anglais", () => {
  test.use({ locale: "en-US" });

  test("pages traduites en anglais, pages françaises seules inchangées", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await page.goto("/realisations?categorie=creativetech");
    await expect(page).toHaveURL(/\/en\/work\?categorie=creativetech$/);

    await page.goto("/services/ia-automatisation");
    await expect(page).toHaveURL(/\/en\/services\/ai-automation$/);

    // Pas de version anglaise : la page française reste affichée.
    const legal = await page.goto("/mentions-legales");
    expect(legal?.status()).toBe(200);
    await expect(page).toHaveURL(/\/mentions-legales$/);
  });

  test("le choix « FR » du sélecteur l'emporte sur le navigateur", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1440", "sélecteur compact du header desktop");
    await page.goto("/en/about");
    await page.getByRole("link", { name: "Français" }).first().click();
    await expect(page).toHaveURL(/\/a-propos$/);
    await page.goto("/");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");

    await page.getByRole("link", { name: "English" }).first().click();
    await expect(page).toHaveURL(/\/en$/);
    await page.goto("/contact");
    await expect(page).toHaveURL(/\/en\/contact$/);
  });
});

test("navigateur en français ou sans langue : aucune redirection", async ({ request }) => {
  for (const lang of ["fr-CM,fr;q=0.9,en;q=0.8", "de-DE,de;q=0.9", ""]) {
    const res = await request.get("/", {
      headers: { "accept-language": lang, "sec-fetch-dest": "document" },
      maxRedirects: 0,
    });
    expect(res.status(), lang || "sans en-tête").toBe(200);
  }
});

test("préférence anglaise : redirection 307 non mise en cache ; robots jamais redirigés", async ({
  request,
}) => {
  const en = { "accept-language": "en-GB,en;q=0.9,fr;q=0.5", "sec-fetch-dest": "document" };
  const res = await request.get("/a-propos", { headers: en, maxRedirects: 0 });
  expect(res.status()).toBe(307);
  expect(res.headers()["location"]).toMatch(/\/en\/about$/);
  expect(res.headers()["cache-control"]).toContain("no-store");

  const bot = await request.get("/a-propos", {
    headers: {
      ...en,
      "user-agent": "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    },
    maxRedirects: 0,
  });
  expect(bot.status()).toBe(200);

  // Préchargement et navigation interne : pas de redirection.
  const internal = await request.get("/a-propos", {
    headers: { ...en, "sec-fetch-dest": "empty", rsc: "1" },
    maxRedirects: 0,
  });
  // (Next répond lui-même 307 vers `?_rsc` à une requête RSC sans ce paramètre : jamais vers /en.)
  expect(internal.headers()["location"] ?? "").not.toContain("/en");
});
