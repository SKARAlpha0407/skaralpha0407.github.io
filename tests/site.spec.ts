import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { projects } from "../src/data/projects";
import { sections, site } from "../src/data/site";

const problems = (page: Page) => {
  const found: string[] = [];
  page.on("console", (m) => m.type() === "error" && found.push(m.text()));
  page.on("pageerror", (e) => found.push(e.message));
  return found;
};
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test("home shows every section in order, with one h1 and no console errors", async ({ page }) => {
  const errors = problems(page);
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveAccessibleName(site.name);
  const ids = await page.locator("main section[id][data-hour]").evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(sections.map((s) => s.id));
  for (const s of sections.slice(1)) await expect(page.locator(`#${s.id} h2`).first()).toBeAttached();
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test("the city scene goes live", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-scene", "live", { timeout: 15_000 });
});

test("no sideways scrolling at any size", async ({ page }) => {
  for (const [width, height] of [[320, 640], [375, 812], [768, 1024], [1440, 900], [1920, 1080]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.waitForTimeout(400);
    expect(await overflow(page), `home at ${width}`).toBeLessThanOrEqual(0);
  }
});

test("section navigation scrolls and moves focus", async ({ page, isMobile }) => {
  await page.goto("/");
  await page.waitForTimeout(1200);
  if (isMobile) {
    await page.getByRole("button", { name: /menu/i }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Skills" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
  } else {
    await page.getByRole("navigation").getByRole("link", { name: /Skills/ }).first().click();
  }
  await expect(page).toHaveURL(/#arsenal$/);
  await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById("arsenal")!.getBoundingClientRect().top)), { timeout: 8000 }).toBeLessThan(140);
  await expect(page.locator("#arsenal")).toBeFocused();
});

test("the menu closes with Escape and gives focus back", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone menu");
  await page.goto("/");
  await page.waitForTimeout(1200);
  const button = page.getByRole("button", { name: /menu/i });
  await button.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button).toBeFocused();
});

test("skip link is the first stop", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard");
  await page.goto("/");
  await page.waitForTimeout(600);
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveText(/skip/i);
  await page.keyboard.press("Enter");
  await expect(page.locator("#work")).toBeFocused({ timeout: 6000 });
});

test("contact links are real", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(`#contact a[href^="mailto:${site.email}"]`).first()).toBeAttached();
  await expect(page.locator(`#contact a[href="${site.linkedin}"]`).first()).toBeAttached();
  await expect(page.locator(`#contact a[href="${site.github}"]`).first()).toBeAttached();
});

test("no link is dead", async ({ page, request }) => {
  await page.goto("/");
  const hrefs = await page.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
  expect(hrefs.filter((h) => h === "" || h === "#")).toEqual([]);
  const internal = [...new Set(hrefs.filter((h) => h.startsWith("/")).map((h) => h.split("#")[0]!))];
  for (const h of internal) expect((await request.get(h)).status(), h).toBe(200);
  for (const h of new Set(hrefs.filter((x) => x.startsWith("#")))) await expect(page.locator(`[id="${h.slice(1)}"]`), h).toHaveCount(1);
});

for (const project of projects) {
  test(`case study: ${project.slug}`, async ({ page }) => {
    const errors = problems(page);
    await page.goto(`/work/${project.slug}`);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText(project.title);
    await expect(page.locator("main")).toContainText(project.problem);
    for (const d of project.decisions) await expect(page.locator("main")).toContainText(d.choice);
    for (const o of project.outcomes) await expect(page.locator("main")).toContainText(o.source);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.waitForTimeout(600);
    expect(errors).toEqual([]);
  });
}

test("unknown project is a 404", async ({ request }) => {
  expect((await request.get("/work/nope")).status()).toBe(404);
});

test("reduced motion: everything is visible and nothing is pinned or smoothed", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto("/");
  await page.waitForTimeout(1500);
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  expect(await page.locator(".pin-spacer").count()).toBe(0);
  expect(await page.evaluate(() => document.documentElement.classList.contains("lenis"))).toBe(false);
  const hidden = await page.locator("main [data-reveal], main [data-split]").evaluateAll((els) => els.filter((e) => Number(getComputedStyle(e).opacity) < 0.99).length);
  expect(hidden).toBe(0);
  await context.close();
});

test("works without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator("#work h2").first()).toBeVisible();
  await context.close();
});

for (const path of ["/", "/work/kavosh", "/work/ai-tool-finder"]) {
  test(`accessibility: ${path}`, async ({ browser }) => {
    // Motion off gives axe a settled page to read colours from.
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    await page.goto(path);
    await page.waitForTimeout(1200);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    await context.close();
  });
}

test("search and sharing files", async ({ request, page }) => {
  expect((await request.get("/robots.txt")).status()).toBe(200);
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/work/kavosh");
  await page.goto("/");
  const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
  expect(og).toBeTruthy();
  expect((await request.get(new URL(og!).pathname)).headers()["content-type"]).toContain("image/");
  await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
});
