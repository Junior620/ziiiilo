import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Offre IA & Automatisation (v3.2, Figma 508:32074 / 523:26110) : page FR et EN, onglets au
 * clavier, présélection et envoi simulé du formulaire Projet IA, points d'entrée (footer, menu
 * mobile, accès rapide, service 09, bloc d'offre, études), règles de contenu, accessibilité,
 * débordement à 360 px, captures.
 */

const SHOTS = "tests/screenshots/ia";
const PAGE = "/services/ia-automatisation";
const H1 = /Intégrez l’IA aux outils que vos équipes utilisent déjà/;
const USE_CASES = [
  "Documents et factures",
  "Recherche documentaire interne",
  "Service client",
  "L’IA dans votre logiciel métier",
];

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, "débordement horizontal (px)").toBeLessThanOrEqual(0);
}

async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1200);
}

// Splash déjà vu (il a ses propres vérifications) ; consentement non donné.
test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => sessionStorage.setItem("ziiiilo-splash-vu", "1"));
});

test("page IA : rendu, un seul H1, 13 sections, aucune violation axe grave", async ({ page }, testInfo) => {
  const response = await page.goto(PAGE);
  expect(response?.status()).toBe(200);
  await page.getByRole("button", { name: "Tout refuser" }).click();

  const title = page.locator("h1:visible");
  await expect(title).toHaveCount(1);
  await expect(title).toHaveText(H1);
  // Hero + 12 sections de contenu (constat → cas d'usage → … → questions → CTA).
  await expect(page.locator("main section")).toHaveCount(13);
  await expect(page.locator("#solutions")).toBeVisible();
  await expect(page.locator("#projet-ia")).toBeAttached();
  await expectNoHorizontalOverflow(page);

  // Règles de contenu : maquettes marquées, mention d'audit, aucun lien externe.
  await expect(page.getByText("Données fictives", { exact: true }).filter({ visible: true })).toHaveCount(1);
  await expect(page.getByText(/faisabilité se confirme après un audit/)).toBeVisible();
  await expect(page.locator('main a[href^="http"]')).toHaveCount(0);

  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .disableRules(["color-contrast"])
    .analyze();
  const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious.map((v) => `${v.id} : ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);

  await scrollThrough(page);
  await page.screenshot({ path: `${SHOTS}/ia-${testInfo.project.name}.png`, fullPage: true });
});

test("page IA en anglais : route traduite, titre et hreflang", async ({ page }) => {
  const response = await page.goto("/en/services/ai-automation");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1:visible")).toHaveText(/Integrate AI into the tools your teams already use/);
  await expect(page).toHaveTitle(/AI integration and workflow automation in Cameroon/);
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute(
    "href",
    /\/services\/ia-automatisation$/,
  );
});

test("HTML initial : H1, cas d'usage, FAQ, canonique et title sans JavaScript", async ({ request }) => {
  const response = await request.get(PAGE);
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toMatch(/<h1[^>]*>[\s\S]*Intégrez l’IA aux outils que vos équipes utilisent déjà/);
  for (const title of USE_CASES) expect(html).toContain(title);
  for (const question of [
    "Peut-on garder notre logiciel actuel ?",
    "Faut-il déjà avoir des données bien organisées ?",
    "Qui valide les résultats ?",
    "Comment savoir si le projet vaut l’investissement ?",
  ])
    expect(html).toContain(question);
  expect(html).toContain("<title>Intégration IA et automatisation au Cameroun | ZIIIILO</title>");
  expect(html).toMatch(/<link rel="canonical" href="https:\/\/ziiiilo\.tech\/services\/ia-automatisation"/);
  expect(html).toContain("Décrire la tâche que je veux automatiser");
});

test("cas d'usage : le bouton présélectionne le besoin, la FAQ renvoie vers l'automatisation sans IA", async ({
  page,
}) => {
  await page.goto(PAGE);
  await page.getByRole("button", { name: "Tout refuser" }).click();
  const useCases = page.locator("#cas-usage");
  await expect(useCases.getByRole("heading", { level: 3 })).toHaveText(USE_CASES);
  await useCases
    .getByRole("listitem")
    .filter({ hasText: "L’IA dans votre logiciel métier" })
    .getByRole("link", { name: "Décrire une tâche de ce type" })
    .click();
  const form = page.locator("#projet-ia");
  await expect(form.getByRole("radio", { name: "Je veux intégrer l’IA à mon logiciel" })).toBeChecked();
  await expect(form.getByText("Inutile de joindre un document")).toBeVisible();

  const rule = page.locator("#questions").getByRole("link", { name: /Automatisation des processus/ });
  await expect(rule).toHaveAttribute("href", "/services/automatisation-integration");
});

test("bouton du hero : mène au formulaire, sujet Projet IA conservé", async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole("button", { name: "Tout refuser" }).click();
  await page.getByRole("link", { name: "Décrire la tâche que je veux automatiser" }).click();
  const form = page.locator("#projet-ia");
  await expect(form).toBeFocused();
  await expect(form.getByRole("heading", { name: "Votre projet IA" })).toBeInViewport();
  await expect(page).toHaveURL(/#projet-ia$/);
});

test("onglets secteur et démonstrations : flèches, Début, Fin", async ({ page }) => {
  await page.goto(PAGE);
  const sectors = page.getByRole("tablist", { name: "Secteurs d’activité" });
  const finance = sectors.getByRole("tab", { name: "Finance et comptabilité" });
  await expect(finance).toHaveAttribute("aria-selected", "true");
  await finance.focus();
  await page.keyboard.press("ArrowRight");
  const rh = sectors.getByRole("tab", { name: "Ressources humaines" });
  await expect(rh).toHaveAttribute("aria-selected", "true");
  await expect(rh).toBeFocused();
  await page.keyboard.press("End");
  await expect(sectors.getByRole("tab", { name: "Autres activités" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.keyboard.press("Home");
  await expect(sectors.getByRole("tab", { name: "Commerce et distribution" })).toHaveAttribute(
    "aria-selected",
    "true",
  );

  const demos = page.getByRole("tablist", { name: "Démonstrations" });
  const first = demos.getByRole("tab").first();
  await first.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(demos.getByRole("tab").last()).toHaveAttribute("aria-selected", "true");
  // Chaque démonstration garde son badge « Données fictives ».
  for (const tab of await demos.getByRole("tab").all()) {
    await tab.click();
    await expect(page.getByText("Données fictives", { exact: true }).filter({ visible: true })).toHaveCount(
      1,
    );
  }
});

test("formulaire Projet IA : présélection, erreurs puis envoi simulé", async ({ page }, testInfo) => {
  // Adresse de documentation propre à chaque projet : la limite d'envoi (5 par IP et par
  // 10 minutes) reste disponible pour le test du formulaire de contact.
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.${testInfo.workerIndex + 10}` });
  await page.goto(PAGE);
  await page.getByRole("button", { name: "Tout refuser" }).click();

  // « Étudier mon cas » d'un secteur présélectionne ce secteur.
  await page.getByRole("tab", { name: "Santé et services professionnels" }).click();
  await page.getByRole("link", { name: "Étudier mon cas" }).click();
  const form = page.locator("#projet-ia");
  await expect(form.getByLabel("Secteur d’activité")).toHaveValue("sante");

  // Une solution présélectionne le besoin.
  await page
    .locator("#solutions")
    .getByRole("link", { name: /Analyse des données & IA prédictive/ })
    .click();
  await expect(form.getByRole("radio", { name: "Je veux exploiter mes données" })).toBeChecked();

  await form.getByRole("button", { name: "Envoyer ma demande" }).click();
  await expect(form.getByRole("alert").first()).toContainText("Certains champs sont incomplets");
  await expect(form.getByLabel("Nom", { exact: true })).toBeFocused();

  await form.getByLabel("Nom", { exact: true }).fill("Test Automatisé");
  await form.getByLabel("E-mail professionnel").fill("test@example.com");
  await form
    .getByLabel("Description du processus à améliorer")
    .fill("Saisie manuelle des factures fournisseurs chaque semaine dans le logiciel comptable.");
  // Centré à l'écran : en remontant, le header mobile réapparaît et couvrirait la case en haut.
  const consent = form.getByRole("checkbox");
  await consent.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await consent.check();

  const response = page.waitForResponse(
    (r) => r.url().endsWith("/api/contact") && r.request().method() === "POST",
  );
  await form.getByRole("button", { name: "Envoyer ma demande" }).click();
  const sent = await response;
  expect(sent.status()).toBe(200);
  expect(sent.request().postDataJSON()).toMatchObject({
    type: "projet-ia",
    sector: "sante",
    need: "data",
    locale: "fr",
  });
  await expect(form.getByRole("heading", { name: "Merci, votre demande a bien été envoyée." })).toBeFocused();
  // Référence de la demande affichée ; en simulation, aucun accusé de réception n'est annoncé.
  const { reference, simulated } = (await sent.json()) as { reference: string; simulated?: boolean };
  expect(simulated).toBe(true);
  expect(reference).toMatch(/^ZL-\d{6}-[2-9A-HJKMNP-TV-Z]{4}$/);
  await expect(form.getByText(`Référence de votre demande : ${reference}`)).toBeVisible();
  await expect(form.getByText("Un e-mail de confirmation vous a été envoyé.")).toHaveCount(0);
});

test("contact : option « IA & automatisation »", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByRole("checkbox", { name: "IA & automatisation" })).toBeAttached();
});

test("points d'entrée vers l'offre IA", async ({ page, isMobile }, testInfo) => {
  const ia = 'a[href="/services/ia-automatisation"]';

  // Footer : un lien visible dans la colonne Services.
  await page.goto("/");
  await expect(page.locator(`footer ${ia}`).filter({ visible: true })).toHaveCount(1);

  // Bloc d'offre de l'accueil, après les expertises.
  const homeBlock = page.locator("section", { has: page.locator("#ia-offer-home") });
  await expect(homeBlock.locator(ia)).toBeVisible();

  // Menu mobile : sous-lien sous Services.
  if (isMobile || testInfo.project.name === "tablet-834") {
    await page.getByRole("button", { name: /menu/i }).click();
    await expect(page.locator(`#menu-mobile ${ia}`)).toBeVisible();
    await page.keyboard.press("Escape");
  }

  // Services : bloc d'offre, pastille de tête et bouton du service 09.
  await page.goto("/services");
  await expect(page.locator(`section:has(#ia-offer-services) ${ia}`)).toBeVisible();
  const chips = page.getByRole("navigation", { name: "Accès rapide aux services" });
  await expect(chips.getByRole("listitem").first().locator(ia)).toHaveText("IA & Automatisation");
  await expect(page.locator(`#data-science-ia ${ia}`).first()).toBeAttached();

  // Services voisins : encart descriptif vers l'offre ; un service sans lien n'en a pas.
  for (const slug of ["logiciels-sur-mesure", "transformation-digitale", "automatisation-integration"]) {
    await page.goto(`/services/${slug}`);
    await expect(page.getByRole("link", { name: "Intégration IA et automatisation" })).toHaveAttribute(
      "href",
      "/services/ia-automatisation",
    );
  }
  await page.goto("/services/sites-web");
  await expect(page.getByRole("link", { name: "Intégration IA et automatisation" })).toHaveCount(0);

  // Études liées à l'IA : bandeau en fin de page ; une étude sans lien IA n'en a pas.
  for (const slug of ["scpb-commercial", "golden-beans", "previsions-cacao-robusta"]) {
    await page.goto(`/realisations/${slug}`);
    await expect(page.getByRole("link", { name: "Découvrir l’offre IA" })).toBeVisible();
  }
  await page.goto("/realisations/staftrack");
  await expect(page.getByRole("link", { name: "Découvrir l’offre IA" })).toHaveCount(0);
});

test("aucun débordement horizontal à 360 px", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 360, height: 780 });
  for (const path of [PAGE, "/en/services/ai-automation", "/", "/services"]) {
    await page.goto(path);
    await expectNoHorizontalOverflow(page);
  }
});
