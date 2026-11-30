import { expect, test, type Page } from "@playwright/test";

/**
 * Effet « liquid glass » et ajouts v3.4 (§12 bis) : méga-menu Services (desktop), barre d'action
 * mobile, filtres collés des réalisations, commandes du carrousel IA, repli sans transparence.
 */

async function refuseCookies(page: Page) {
  await page.getByRole("button", { name: "Tout refuser" }).click();
}

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => sessionStorage.setItem("ziiiilo-splash-vu", "1"));
});

test("méga-menu Services : survol, clavier, Échap, liens", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1440", "navigation desktop uniquement");
  await page.goto("/");
  await refuseCookies(page);
  const services = page.locator("header nav").getByRole("link", { name: "Services", exact: true });
  const panel = page.locator("#mega-menu-services");

  // Survol : ouverture ; sortie du survol : fermeture après 200 ms.
  await services.hover();
  await expect(panel).toBeVisible();
  await expect(services).toHaveAttribute("aria-expanded", "true");
  await expect(services).toHaveAttribute("aria-controls", "mega-menu-services");
  await expect(panel).toHaveAttribute("role", "region");
  await expect(panel.getByRole("link")).toHaveCount(10);
  await page.mouse.move(700, 850);
  await expect(panel).toHaveCount(0);
  await expect(services).toHaveAttribute("aria-expanded", "false");

  // Clavier : le focus ouvre, Échap ferme et rend le focus au lien, qui ne rouvre pas le menu.
  await services.focus();
  await expect(panel).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(panel.getByRole("link").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(services).toBeFocused();

  // Clic extérieur : fermeture.
  await services.hover();
  await expect(panel).toBeVisible();
  await page.mouse.click(700, 850);
  await expect(panel).toHaveCount(0);

  // Le clic sur « Services » navigue toujours ; les liens du panneau mènent aux pages.
  await services.hover();
  await panel.getByRole("link", { name: /^Applications mobiles/ }).click();
  await expect(page).toHaveURL(/\/services\/applications-mobiles$/);
  await expect(panel).toHaveCount(0);
  await services.click();
  await expect(page).toHaveURL(/\/services$/);
});

test("barre d'action mobile : remplace le bouton d'appel, pages prévues", async ({ page }, testInfo) => {
  const bar = page.locator("[data-action-bar]");
  if (testInfo.project.name === "desktop-1440") {
    await page.goto("/");
    await expect(bar).toBeHidden();
    return;
  }
  await page.goto("/");
  await refuseCookies(page);
  await expect(bar).toBeVisible();
  await expect(bar).toHaveAttribute("aria-label", "Actions rapides");
  await expect(bar.getByRole("link", { name: /^Appeler/ })).toHaveAttribute("href", /^tel:/);
  await expect(bar.getByRole("link", { name: "Démarrer un projet" })).toHaveAttribute("href", "/contact");

  // Le pied de page garde de la place pour la barre.
  const pad = await page.locator("footer").evaluate((el) => parseFloat(getComputedStyle(el).paddingBottom));
  expect(pad).toBeGreaterThanOrEqual(88);

  // Sur Contact, « Démarrer un projet » fait défiler jusqu'au formulaire.
  await page.goto("/contact");
  await expect(bar.getByRole("link", { name: "Démarrer un projet" })).toHaveAttribute("href", "#formulaire");
  await expect(page.locator("#formulaire")).toBeAttached();

  for (const path of ["/services", "/realisations", "/services/ia-automatisation"]) {
    await page.goto(path);
    await expect(bar).toBeVisible();
  }
  // Ailleurs (FAQ, pages juridiques, études) : pas de barre.
  for (const path of ["/faq", "/mentions-legales", "/realisations/staftrack"]) {
    await page.goto(path);
    await expect(bar).toHaveCount(0);
  }
});

test("barre d'action mobile : aucun bouton ne déborde, de 320 à 412 px", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-390", "une seule passe suffit");
  await page.goto("/");
  await refuseCookies(page);
  const bar = page.locator("[data-action-bar]");
  for (const width of [320, 360, 375, 390, 412]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(bar).toBeVisible();
    const overflow = await bar.evaluate((el) => {
      const inner = el.getBoundingClientRect().right - parseFloat(getComputedStyle(el).paddingRight);
      return Math.max(
        ...[...el.children].map((k) => {
          const box = k.getBoundingClientRect();
          // Débordement hors de la barre, ou texte plus large que son bouton
          return Math.max(box.right - inner, k.scrollWidth - k.clientWidth);
        }),
      );
    });
    expect(overflow, `débordement à ${width} px`).toBeLessThanOrEqual(0.5);
  }
});

test("réalisations : barre de filtres collée sous l'en-tête", async ({ page }) => {
  await page.goto("/realisations");
  await refuseCookies(page);
  const filters = page.getByRole("group", { name: /filtr/i });
  await page.evaluate(() => window.scrollTo(0, 1600));
  await expect
    .poll(async () => Math.round((await filters.boundingBox())?.y ?? -1), { timeout: 3000 })
    .toBeLessThan(110);
  expect((await filters.boundingBox())?.y).toBeGreaterThan(0);
});

test("IA : commandes du carrousel mobile", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "desktop-1440", "grille sur desktop");
  await page.goto("/services/ia-automatisation");
  await refuseCookies(page);
  const prev = page.getByRole("button", { name: "Solution précédente" });
  const next = page.getByRole("button", { name: "Solution suivante" });
  const status = page.getByText(/^Solution \d sur 8$/);
  await next.scrollIntoViewIfNeeded();
  await expect(prev).toBeDisabled();
  await expect(status).toHaveText("Solution 1 sur 8");
  await expect(next).toHaveAttribute("aria-controls", "ia-solutions-liste");
  await next.click();
  await expect(status).toHaveText("Solution 2 sur 8");
  await expect(prev).toBeEnabled();
  await prev.click();
  await expect(status).toHaveText("Solution 1 sur 8");
});

test("verre : translucide par défaut, opaque si la transparence est réduite", async ({ page }) => {
  await page.goto("/");
  // Le bandeau cookies est en « Panneau clair ».
  const banner = page.locator(".glass-panel").first();
  await expect(banner).toBeVisible();
  const style = () =>
    banner.evaluate((el) => {
      const s = getComputedStyle(el);
      const rgba = s.backgroundColor.match(/^rgba\(.*,\s*([\d.]+)\)$/);
      return { alpha: rgba ? Number(rgba[1]) : 1, blur: s.backdropFilter };
    });
  const glass = await style();
  expect(glass.blur).toContain("blur");
  expect(glass.alpha).toBeLessThan(1);

  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
  });
  const solid = await style();
  expect(solid.blur).toBe("none");
  expect(solid.alpha).toBe(1);
});
