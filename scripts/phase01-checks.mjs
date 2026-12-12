/**
 * Phase 01 automated checks (Playwright, uses the pre-installed browser).
 * Requires a running server: `npm run build && npm start` (port 3000), or
 * set BASE_URL.
 *
 * Checks
 *  1. Every route responds 200 and renders an <h1>.
 *  2. No horizontal page overflow at 375/390/768/1024/1440/1920.
 *  3. No console errors.
 *  4. Index (Revision 02 §10 — transparent disclosure, not a modal): opens,
 *     focus moves inside, ArrowDown moves focus, page behind is NOT inert,
 *     Escape closes and returns focus to the toggle, outside click closes.
 *  5. Reduced motion: Lenis not active, directory still works.
 *  6. Touch device: custom cursor not rendered.
 *  7. Fine pointer: custom cursor rendered; hidden over text input.
 *  8. Screenshots of key states → review/phase-01/.
 */
import { createRequire } from "node:module";
// Playwright is pre-installed globally in the dev container; resolve it via require.
const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "review/phase-01";
mkdirSync(OUT, { recursive: true });

const ROUTES = [
  "/", "/collection", "/shop", "/product/jacket-001", "/homeware", "/supply", "/ready-to-wear", "/archive",
  "/information", "/checkout", "/foundation",
];
const WIDTHS = [375, 390, 768, 1024, 1440, 1920];

const results = [];
const pass = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};

const browser = await chromium.launch();

// 1–3: routes, overflow, console errors
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(`${page.url()}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  for (const r of ROUTES) {
    const res = await page.goto(BASE + r, { waitUntil: "networkidle" });
    const h1 = await page.locator("h1").count();
    pass(`route ${r}`, res?.status() === 200 && h1 >= 1, `status ${res?.status()}, h1=${h1}`);
  }

  for (const w of WIDTHS) {
    await page.setViewportSize({ width: w, height: 900 });
    const offenders = [];
    for (const r of ROUTES) {
      await page.goto(BASE + r, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 0) offenders.push(`${r} (+${overflow}px)`);
    }
    pass(`no horizontal overflow @${w}px`, offenders.length === 0, offenders.join(", "));
  }
  pass("no console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
  const res404 = await page.goto(BASE + "/does-not-exist");
  pass("unknown route returns 404", res404?.status() === 404);
  await ctx.close();
}

// 4: directory keyboard behaviour
async function directoryChecks(label, ctxOptions) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...ctxOptions });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const toggle = page.locator("[data-index-toggle]");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(700);
  const expanded = await toggle.getAttribute("aria-expanded");
  const focusInList = await page.evaluate(() => document.activeElement?.closest('nav[aria-label="Index"]') !== null);
  const mainInert = await page.evaluate(() => document.getElementById("main")?.hasAttribute("inert"));
  const noOverlay = await page.evaluate(() => {
    const nav = document.querySelector('nav[aria-label="Index"]');
    const r = nav.getBoundingClientRect();
    return r.width < window.innerWidth * 0.8 && getComputedStyle(nav).backgroundColor === "rgba(0, 0, 0, 0)";
  });
  const first = await page.evaluate(() => document.activeElement?.textContent);
  await page.keyboard.press("ArrowDown");
  const second = await page.evaluate(() => document.activeElement?.textContent);
  pass(`${label}: Index opens with focus inside`, expanded === "true" && focusInList, `focused "${first}"`);
  pass(`${label}: Index is transparent, not a full-screen overlay; page not inert`, mainInert === false && noOverlay);
  pass(`${label}: ArrowDown moves focus`, first !== second, `→ "${second}"`);
  if (label === "default") await page.screenshot({ path: `${OUT}/index-open-1440.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);
  const closed = (await toggle.getAttribute("aria-expanded")) === "false";
  const focusBack = await page.evaluate(() => document.activeElement?.hasAttribute("data-index-toggle"));
  const hidden = await page.evaluate(() => getComputedStyle(document.querySelector('nav[aria-label="Index"]')).visibility === "hidden");
  pass(`${label}: Escape closes and returns focus to toggle`, closed && focusBack && hidden);
  await toggle.click();
  await page.waitForTimeout(600);
  await page.mouse.click(900, 600);
  await page.waitForTimeout(300);
  pass(`${label}: outside click closes the Index`, (await toggle.getAttribute("aria-expanded")) === "false");
  // navigate via Index
  await toggle.click();
  await page.waitForTimeout(600);
  await page.getByRole("navigation", { name: "Index" }).getByRole("link", { name: /^shop$/i }).click();
  await page.waitForURL("**/shop");
  pass(`${label}: Index link navigates`, page.url().endsWith("/shop"));
  const lenis = await page.evaluate(() => document.documentElement.classList.contains("lenis"));
  await ctx.close();
  return lenis;
}
const lenisDefault = await directoryChecks("default", {});
pass("smooth scroll (Lenis) active by default", lenisDefault === true);
const lenisReduced = await directoryChecks("reduced-motion", { reducedMotion: "reduce" });
pass("reduced motion: Lenis disabled", lenisReduced === false);

// Checkout: native scroll only
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/checkout", { waitUntil: "networkidle" });
  const lenis = await page.evaluate(() => document.documentElement.classList.contains("lenis"));
  pass("checkout: Lenis disabled (native scroll)", lenis === false);
  await ctx.close();
}

// 6: touch — no custom cursor
{
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  const page = await ctx.newPage();
  await page.goto(BASE + "/foundation", { waitUntil: "networkidle" });
  const has = await page.evaluate(() => document.documentElement.classList.contains("has-custom-cursor"));
  pass("touch device: custom cursor disabled", has === false);
  await page.screenshot({ path: `${OUT}/home-iphone13-foundation.png` });
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/home-iphone13.png` });
  await page.locator("[data-index-toggle]").tap();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/index-iphone13.png` });
  await ctx.close();
}

// 7: fine pointer cursor
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/foundation", { waitUntil: "networkidle" });
  const has = await page.evaluate(() => document.documentElement.classList.contains("has-custom-cursor"));
  pass("desktop: custom cursor enabled", has === true);
  const input = page.locator('input[type="text"]');
  await input.scrollIntoViewIfNeeded();
  const box = await input.boundingBox();
  await page.mouse.move(box.x + 10, box.y + 10, { steps: 4 });
  await page.waitForTimeout(300);
  const visibleOverInput = await page.evaluate(() => document.querySelector('[data-visible]')?.getAttribute("data-visible"));
  const nativeCursor = await input.evaluate((el) => getComputedStyle(el).cursor);
  pass("cursor hidden over text input, native text cursor shown", visibleOverInput === "false" && nativeCursor === "text", `visible=${visibleOverInput}, cursor=${nativeCursor}`);
  const surfaces = {};
  for (const s of ["glacier", "blue", "media"]) {
    const z = page.locator(`main [data-surface="${s}"]`).filter({ hasText: /cursor|inverts|solid|Outline/i }).first();
    await z.scrollIntoViewIfNeeded();
    const b = await z.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + 20, { steps: 4 });
    await page.waitForTimeout(250);
    surfaces[s] = await page.evaluate(() => document.querySelector('[data-visible]')?.getAttribute("data-surface"));
  }
  pass("cursor surface rule (glacier/blue/media)", surfaces.glacier === "glacier" && surfaces.blue === "blue" && surfaces.media === "media", JSON.stringify(surfaces));
  const state = page.locator('[data-cursor="inspect"]').first();
  await state.scrollIntoViewIfNeeded();
  const sb = await state.boundingBox();
  await page.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2, { steps: 6 });
  await page.waitForTimeout(500);
  const st = await page.evaluate(() => document.querySelector('[data-visible]')?.getAttribute("data-state"));
  pass("contextual cursor state (inspect)", st === "inspect");
  await page.screenshot({ path: `${OUT}/cursor-inspect-1440.png` });
  await ctx.close();
}

// 9: small text never set in or on DONKOR Blue (#0066ED, D-016)
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const offenders = [];
  for (const r of ["/", "/foundation", "/shop"]) {
    await page.goto(BASE + r, { waitUntil: "networkidle" });
    const found = await page.evaluate(() => {
      const BLUE = "rgb(0, 102, 237)";
      const bgOf = (el) => {
        for (let e = el; e; e = e.parentElement) {
          const b = getComputedStyle(e).backgroundColor;
          if (b && b !== "rgba(0, 0, 0, 0)" && b !== "transparent") return b;
        }
        return "";
      };
      const out = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const t = walker.currentNode;
        const el = t.parentElement;
        if (!t.textContent.trim() || !el || el.closest('[aria-hidden="true"], [role="dialog"]')) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none") continue;
        const size = parseFloat(cs.fontSize);
        const bold = parseInt(cs.fontWeight, 10) >= 700;
        const large = size >= 24 || (bold && size >= 18.66);
        if (!large && (cs.color === BLUE || bgOf(el) === BLUE)) out.push(`${t.textContent.trim().slice(0, 24)} (${size}px)`);
      }
      return out;
    });
    offenders.push(...found.map((f) => `${r}: ${f}`));
  }
  pass("no small text in/on DONKOR Blue", offenders.length === 0, offenders.slice(0, 6).join(" | "));
  await ctx.close();
}

// 8: screenshots across widths
for (const w of [375, 768, 1440, 1920]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 768 ? 812 : 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/home-${w}.png` });
  await page.goto(BASE + "/foundation", { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/foundation-${w}-full.png`, fullPage: true });
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
