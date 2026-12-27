/**
 * Screenshots for visual checks. One browser at a time across every caller (lock file).
 *   node scripts/shot.mjs <path> <name> [--size=1440x900,375x812] [--at=#id|px,...] [--full] [--reduced] [--wait=ms]
 *                         [--hover=selector] [--click=selector] [--base=http://localhost:3000]
 * Writes .shots/<name>-<size>[-n].png and prints console errors and horizontal overflow.
 */
import { chromium } from "@playwright/test";
import { existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const [path = "/", name = "page", ...flags] = process.argv.slice(2);
const flag = (k, d) => flags.find((f) => f.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const has = (k) => flags.includes(`--${k}`);
const base = flag("base", "http://localhost:3000");
mkdirSync(".shots", { recursive: true });
const lock = ".shots/.lock";
const t0 = Date.now();
for (;;) {
  try { mkdirSync(lock); break; } catch {
    if (existsSync(lock) && Date.now() - statSync(lock).mtimeMs > 90_000) rmSync(lock, { recursive: true, force: true });
    if (Date.now() - t0 > 240_000) { console.error("gave up waiting for the browser lock"); process.exit(1); }
    await sleep(700);
  }
}
let browser;
try {
  browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  for (const size of flag("size", "1440x900").split(",")) {
    const [width, height] = size.split("x").map(Number);
    const ctx = await browser.newContext({
      viewport: { width, height }, deviceScaleFactor: 1, hasTouch: width < 800, isMobile: width < 800,
      reducedMotion: has("reduced") ? "reduce" : "no-preference",
    });
    const page = await ctx.newPage();
    const problems = [];
    page.on("console", (m) => ["error", "warning"].includes(m.type()) && problems.push(`${m.type()}: ${m.text().slice(0, 300)}`));
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message.slice(0, 300)}`));
    await page.goto(base + path, { waitUntil: "load", timeout: 60_000 });
    await page.waitForTimeout(Number(flag("wait", "1800")));
    if (has("full")) {
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += height * 0.6) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(140); }
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
      await page.screenshot({ path: `.shots/${name}-${size}.png`, fullPage: true });
    } else {
      const stops = flag("at", "0").split(",");
      for (const [i, at] of stops.entries()) {
        await page.evaluate((a) => {
          const [sel, off] = a.split("+");
          const y = sel.startsWith("#") ? document.querySelector(sel).getBoundingClientRect().top + scrollY : Number(sel);
          window.scrollTo(0, y + Number(off ?? 0));
        }, at);
        await page.waitForTimeout(i || at !== "0" ? 1700 : 100);
        const click = flag("click"); if (click && i === 0) { await page.locator(click).first().click(); await page.waitForTimeout(900); }
        const hover = flag("hover"); if (hover) { await page.locator(hover).first().hover(); await page.waitForTimeout(700); }
        await page.screenshot({ path: `.shots/${name}-${size}${stops.length > 1 ? `-${i + 1}` : ""}.png` });
      }
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(`${size}: overflow ${overflow}px, ${problems.length} console problems`);
    [...new Set(problems)].slice(0, 8).forEach((p) => console.log("  " + p));
    await ctx.close();
  }
} finally { await browser?.close(); rmSync(lock, { recursive: true, force: true }); }
