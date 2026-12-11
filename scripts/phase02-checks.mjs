/**
 * Phase 02 automated checks — The DONKOR World.
 * Requires a running production server (npm run build && npm start), or BASE_URL.
 * Screenshots → review/phase-02/
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "review/phase-02";
mkdirSync(OUT, { recursive: true });

const results = [];
const pass = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const near = (a, b, tol) => Math.abs(a - b) / b <= tol;

const SLUGS = ["jacket-001", ...Array.from({ length: 7 }, (_, i) => `placeholder-0${i + 2}`)];
const DIMS = {
  "jacket-001": [58, 68], "placeholder-02": [60, 118], "placeholder-03": [40, 104], "placeholder-04": [54, 72],
  "placeholder-05": [64, 70], "placeholder-06": [30, 16], "placeholder-07": [120, 4], "placeholder-08": [24, 36],
};

const browser = await chromium.launch();

// ---- Routes, overflow, console errors -------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(`${page.url()}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  for (const s of SLUGS) {
    const r = await page.goto(`${BASE}/product/${s}`, { waitUntil: "networkidle" });
    pass(`product route /product/${s}`, r?.status() === 200);
  }
  for (const w of [375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: 900 });
    const bad = [];
    for (const r of ["/", "/shop", "/collection", "/product/jacket-001"]) {
      await page.goto(BASE + r, { waitUntil: "networkidle" });
      const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (o > 0) bad.push(`${r} +${o}px`);
    }
    pass(`no page overflow @${w}px (/, /shop, /collection, product)`, bad.length === 0, bad.join(", "));
  }
  pass("no console errors", errors.length === 0, errors.slice(0, 4).join(" | "));
  const r404 = await page.goto(`${BASE}/product/not-a-product`);
  pass("unknown product slug → 404", r404?.status() === 404);
  await ctx.close();
}

// ---- Proportional catalogue -----------------------------------------------
async function catalogueGeometry(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("[data-category]")].map((li) => {
      const f = li.querySelector("[data-frame]").getBoundingClientRect();
      const slug = li.querySelector("a").getAttribute("href").split("/").pop();
      return { slug, w: f.width, h: f.height, soldOut: li.hasAttribute("data-sold-out"), kind: li.dataset.kind };
    }),
  );
}
for (const w of [1440, 375]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/shop`, { waitUntil: "networkidle" });
  const g = await catalogueGeometry(page);
  const aspectBad = g
    .filter((t) => t.kind === "placeholder")
    .filter((t) => !near(t.w / t.h, DIMS[t.slug][0] / DIMS[t.slug][1], 0.03))
    .map((t) => `${t.slug} ${(t.w / t.h).toFixed(2)}`);
  const jacket = g.find((t) => t.slug === "jacket-001");
  pass(`@${w}: every placeholder keeps its real aspect ratio`, aspectBad.length === 0, aspectBad.join(", "));
  pass(`@${w}: jacket frame keeps the video's own aspect ratio (uncropped)`, near(jacket.w / jacket.h, 910 / 512, 0.02));
  if (w === 1440) {
    const by = Object.fromEntries(g.map((t) => [t.slug, t]));
    const trenchVsHat = by["placeholder-02"].h / by["placeholder-06"].h;
    pass("@1440: one shared physical scale (trench/hat height = 118/16)", near(trenchVsHat, 118 / 16, 0.03), trenchVsHat.toFixed(2));
    const trouserVsTee = by["placeholder-03"].h / by["placeholder-04"].h;
    pass("@1440: trousers/T-shirt height = 104/72", near(trouserVsTee, 104 / 72, 0.03), trouserVsTee.toFixed(2));
    const garment = jacket.h * 0.863;
    pass("@1440: jacket garment (not video frame) on the same scale (68 vs 118 cm)", near(garment / by["placeholder-02"].h, 68 / 118, 0.04), (garment / by["placeholder-02"].h).toFixed(3));
    const beltW = by["placeholder-07"].w;
    pass("@1440: belt drawn at true length (120 cm × 4px/cm)", near(beltW, 480, 0.03), `${beltW.toFixed(0)}px`);
  } else {
    const belt = g.find((t) => t.slug === "placeholder-07");
    pass("@375: belt clamped to usable minimum, aspect still 30:1", belt.h >= 9.5 && near(belt.w / belt.h, 30, 0.03), `${belt.w.toFixed(0)}×${belt.h.toFixed(1)}`);
  }
  const sold = await page.evaluate(() => {
    const li = document.querySelector("[data-sold-out]");
    const frame = li.querySelector("[data-frame]");
    const tag = [...li.querySelectorAll("span")].find((s) => s.textContent.trim() === "Sold out");
    return { filter: getComputedStyle(frame).filter, tagVisible: !!tag && getComputedStyle(tag).filter === "none", text: li.textContent };
  });
  pass(`@${w}: sold-out demo is blurred and clearly labelled`, sold.filter.includes("blur") && sold.tagVisible && /Sold out — demonstration/.test(sold.text));
  const labelled = await page.evaluate(() =>
    [...document.querySelectorAll('[data-kind="placeholder"]')].every((li) => /placeholder/i.test(li.textContent) && /demonstration dimensions/.test(li.textContent)),
  );
  pass(`@${w}: every placeholder labelled, demo measurements flagged`, labelled);
  await page.screenshot({ path: `${OUT}/shop-${w}.png`, fullPage: true });
  await ctx.close();
}

// ---- The Assembly (desktop) -----------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const mp4 = [];
  // The campaign entrance film loads by design (brief 2026-12-11 §01); the rotation must stay lazy.
  page.on("request", (r) => r.url().endsWith(".mp4") && !r.url().includes("/media/campaign/") && mp4.push(r.url()));
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  pass("homepage: no rotation video loaded on initial entry", mp4.length === 0, `${mp4.length} requests`);
  await page.screenshot({ path: `${OUT}/home-1440.png` });

  await page.goto(`${BASE}/collection`, { waitUntil: "networkidle" });
  // scroll into the pinned lineup
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(1500);
  // Revision 02 §14: models are stationary by default; rotation starts through interaction.
  const idle = await page.evaluate(() => [...document.querySelectorAll("video")].filter((v) => !v.paused).length);
  pass("Collection: models stationary by default (no auto-rotation)", idle === 0, `${idle} playing`);
  await page.locator("[data-figure-kind]").first().focus();
  await page.waitForTimeout(800);
  const playing = await page.evaluate(() => [...document.querySelectorAll("video")].filter((v) => !v.paused).length);
  pass("Collection: selecting the jacket starts its rotation (only that one)", playing === 1, `${playing} playing`);
  const tag = await page.evaluate(() => document.body.textContent.includes("Temporary · garment only"));
  pass("Assembly: jacket entry tagged temporary · garment only", tag);

  const figures = page.locator("[data-figure-kind]");
  pass("Assembly: eight entries", (await figures.count()) === 8);
  const third = figures.nth(2);
  await third.focus();
  await page.waitForTimeout(900);
  const state = await page.evaluate(() => {
    const links = [...document.querySelectorAll("[data-figure-kind]")];
    return {
      status: document.querySelector('[aria-live="polite"]').textContent,
      selected: links.findIndex((l) => l.hasAttribute("data-selected")),
      dimmed: links.filter((l, i) => i !== 2 && parseFloat(getComputedStyle(l).opacity) < 0.6).length,
    };
  });
  pass("Assembly: focus selects the figure and announces it", state.selected === 2 && /Trousers/.test(state.status), state.status);
  pass("Assembly: surrounding figures respond (dim)", state.dimmed === 7, `${state.dimmed} dimmed`);
  await page.screenshot({ path: `${OUT}/collection-selected-1440.png` });
  await page.keyboard.press("Enter");
  await page.waitForURL("**/product/placeholder-03");
  pass("Assembly: Enter opens the product page", page.url().endsWith("/product/placeholder-03"));

  await page.goto(`${BASE}/collection`, { waitUntil: "networkidle" });
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "Pause rotation" }).click();
  await page.waitForTimeout(300);
  const pausedAll = await page.evaluate(() => [...document.querySelectorAll("video")].every((v) => v.paused));
  pass("Assembly: pause control stops rotation (WCAG 2.2.2)", pausedAll);

  // hover selection screenshot
  await page.getByRole("button", { name: "Play rotation" }).click();
  const jacketFig = figures.first();
  const bb = await jacketFig.boundingBox();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 3, { steps: 8 });
  await page.waitForTimeout(1100);
  await page.screenshot({ path: `${OUT}/collection-hover-jacket-1440.png` });

  // homepage concurrency budget
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  let maxPlaying = 0;
  for (let y = 0; y < 9000; y += 300) {
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(120);
    const n = await page.evaluate(() => [...document.querySelectorAll("video")].filter((v) => !v.paused).length);
    maxPlaying = Math.max(maxPlaying, n);
  }
  pass("homepage: at most 2 videos play simultaneously", maxPlaying <= 2, `max ${maxPlaying}`);
  await ctx.close();
}

// ---- Reduced motion ---------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/collection`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const anyPlaying = await page.evaluate(() => [...document.querySelectorAll("video")].some((v) => !v.paused));
  const pinned = await page.evaluate(() => !!document.querySelector(".pin-spacer"));
  pass("reduced motion: no automatic rotation", !anyPlaying);
  pass("reduced motion: no pinned horizontal sequence", !pinned);
  await page.getByRole("button", { name: "Play rotation" }).click();
  await page.locator("[data-figure-kind]").first().focus();
  await page.waitForTimeout(800);
  const nowPlaying = await page.evaluate(() => [...document.querySelectorAll("video")].some((v) => !v.paused));
  pass("reduced motion: visitor can start rotation explicitly", nowPlaying);
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const homePinned = await page.evaluate(() => !!document.querySelector(".pin-spacer"));
  pass("reduced motion: homepage has no pinned sequence", !homePinned);
  await ctx.close();
}

// ---- Touch (iPhone) ---------------------------------------------------------
{
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/home-iphone13.png` });
  await page.goto(`${BASE}/collection`, { waitUntil: "networkidle" });
  const fig = page.locator("[data-figure-kind]").nth(1);
  await fig.scrollIntoViewIfNeeded();
  await fig.tap();
  await page.waitForTimeout(500);
  const stayed = page.url().endsWith("/collection");
  const status = await page.evaluate(() => document.querySelector('[aria-live="polite"]').textContent);
  pass("touch: first tap selects (no navigation)", stayed && /Trench coat/.test(status), status);
  await page.screenshot({ path: `${OUT}/collection-iphone13-selected.png` });
  await fig.tap();
  await page.waitForURL("**/product/placeholder-02");
  pass("touch: second tap opens the product", page.url().endsWith("/product/placeholder-02"));
  const swipe = await page.goto(`${BASE}/collection`, { waitUntil: "networkidle" }).then(() =>
    page.evaluate(() => {
      const t = document.querySelector("[data-sequence-track]");
      return getComputedStyle(t).overflowX === "auto" && t.scrollWidth > t.clientWidth;
    }),
  );
  pass("touch: lineup is a horizontal swipe row", swipe);
  await page.goto(`${BASE}/shop`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/shop-iphone13.png`, fullPage: true });
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} Phase 02 checks passed`);
process.exit(failed.length ? 1 : 0);
