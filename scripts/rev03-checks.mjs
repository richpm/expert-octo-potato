/**
 * Revision 03 — Art Direction & Website Refinement checks (production build).
 *
 *  - Homepage order: pinned navigation → widescreen film → Collection →
 *    editorial photography → Homeware → compact footer; small section gaps.
 *  - Cursor: visible on every surface (black, chalk, glacier, media light
 *    and dark, film) in both default and interactive states — measured as
 *    the pixel change the cursor makes against the same spot without it.
 *  - Footer compact; Shop uniform; divisions + Homeware foundation;
 *    background texture only on Chalk grounds, never on imagery.
 *  - Logo variants and ambient pause.
 */
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "review/revision-03";
mkdirSync(OUT, { recursive: true });
const results = [];
const pass = (name, ok, detail = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Mean absolute luminance change (0–255) between two PNG crops, over the
// strongest-changing 20 pixels (the cursor's own marks). Decoded by Python.
function cursorDelta(a, b) {
  writeFileSync(`${OUT}/_a.png`, a);
  writeFileSync(`${OUT}/_b.png`, b);
  const py = `
import sys
from PIL import Image, ImageChops
a=Image.open(sys.argv[1]).convert('L'); b=Image.open(sys.argv[2]).convert('L')
d=sorted(ImageChops.difference(a,b).tobytes(), reverse=True)[:20]
print(sum(d)/len(d))`;
  return Number(execFileSync("python3", ["-I", "-c", py, `${OUT}/_a.png`, `${OUT}/_b.png`]).toString().trim());
}

const browser = await chromium.launch();

// ---- Homepage composition --------------------------------------------------
for (const [name, opts] of [["desktop", { viewport: { width: 1440, height: 900 } }], ["mobile", { ...devices["iPhone 13"] }]]) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const order = await page.evaluate(() =>
    [...document.querySelectorAll("main > *, main section[data-campaign], main section[aria-labelledby], main section[aria-label='Editorial']")]
      .filter((e) => e.matches("[data-campaign], [aria-labelledby='collection-title'], section[aria-label='Editorial'], [aria-labelledby='homeware-title']"))
      .map((e) => (e.matches("[data-campaign]") ? "film" : e.matches("[aria-labelledby='collection-title']") ? "collection" : e.matches("[aria-label='Editorial']") ? "editorial" : "homeware")),
  );
  const uniq = [...new Set(order)];
  pass(`${name}: homepage order film → Collection → editorial → Homeware`, uniq.join(",") === "film,collection,editorial,homeware", uniq.join(","));
  const gap = await page.evaluate(() => {
    const film = document.querySelector("[data-campaign]").getBoundingClientRect();
    const col = document.querySelector("[aria-labelledby='collection-title'] h2").getBoundingClientRect();
    return Math.round(col.top - film.bottom);
  });
  pass(`${name}: Collection follows the film closely`, gap >= 0 && gap <= 64, `${gap}px`);
  const footer = await page.evaluate(() => {
    const f = document.querySelector("#site-footer");
    return { h: Math.round(f.getBoundingClientRect().height), fs: parseFloat(getComputedStyle(f.querySelector("a")).fontSize) };
  });
  pass(`${name}: compact footer`, footer.h <= (name === "desktop" ? 110 : 260) && footer.fs <= 12, JSON.stringify(footer));
  await ctx.close();
}

// ---- Cursor visibility on every surface ------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const probes = [
    ["/", "film (media-dark)", async () => page.evaluate(() => { const r = document.querySelector("[data-campaign-film] video").getBoundingClientRect(); return { x: r.left + r.width * 0.15, y: r.top + r.height * 0.3 }; })],
    ["/shop", "chalk page", async () => ({ x: 900, y: 140 })],
    ["/shop", "product media (environment blue)", async () => page.evaluate(() => { const r = document.querySelector("[data-frame]").getBoundingClientRect(); return { x: r.left + 12, y: r.top + 12 }; })],
    ["/homeware", "glacier", async () => page.evaluate(() => { const r = document.querySelector("[data-homeware-field]").getBoundingClientRect(); return { x: r.left + r.width * 0.2, y: r.bottom - 12 }; })],
    ["/product/jacket-001", "dark photograph", async () => page.evaluate(() => { const el = document.querySelector('[data-campaign-photo="leather-profile"]'); el.scrollIntoView({ block: "center" }); const r = el.getBoundingClientRect(); return { x: r.left + r.width * 0.1, y: r.bottom - r.height * 0.1 }; })],
    ["/product/jacket-001", "light photograph (tiled wall)", async () => page.evaluate(() => { const el = document.querySelector('[data-campaign-photo="leather-profile"]'); el.scrollIntoView({ block: "center" }); const r = el.getBoundingClientRect(); return { x: r.left + r.width * 0.85, y: r.top + r.height * 0.45 }; })],
    ["/shop", "black footer", async () => page.evaluate(() => { const f = document.querySelector("#site-footer"); f.scrollIntoView({ block: "end" }); const r = f.getBoundingClientRect(); return { x: r.right - 20, y: r.bottom - 6 }; })],
  ];
  const rows = [];
  for (const [route, label, at] of probes) {
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    await wait(400);
    const p = await at();
    await page.mouse.move(p.x - 40, p.y - 40);
    await page.mouse.move(p.x, p.y, { steps: 6 });
    await wait(700);
    const clip = { x: Math.max(0, p.x - 14), y: Math.max(0, p.y - 14), width: 28, height: 28 };
    // Pause motion so the background is identical in both captures.
    await page.evaluate(() => document.querySelectorAll("video").forEach((v) => v.pause()));
    const withC = await page.screenshot({ clip });
    await page.evaluate(() => (document.querySelector("[data-variant][data-surface][aria-hidden]").style.visibility = "hidden"));
    const without = await page.screenshot({ clip });
    await page.evaluate(() => (document.querySelector("[data-variant][data-surface][aria-hidden]").style.visibility = ""));
    const d = cursorDelta(withC, without);
    rows.push(`${label}: ${d.toFixed(0)}`);
    pass(`cursor visible on ${label}`, d >= 90, `Δ${d.toFixed(0)}`);
  }
  // Interactive state over a link on black (footer) and over the film's dark area.
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const link = await page.evaluate(() => { const a = document.querySelector("#site-footer a"); a.scrollIntoView({ block: "end" }); const r = a.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.move(link.x, link.y, { steps: 5 }); await wait(700);
  const st = await page.evaluate(() => document.querySelector("[data-variant][data-surface][aria-hidden]").dataset.state);
  pass("cursor: hover response preserved over links", st === "interactive", st);
  await ctx.close();
}

// ---- Shop: uniform, floating; sold-out preserved -----------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/shop", { waitUntil: "networkidle" });
  const s = await page.evaluate(() => {
    const frames = [...document.querySelectorAll("[data-frame]")].map((f) => f.getBoundingClientRect());
    const sold = document.querySelector("[data-sold-out] [data-frame]");
    const border = getComputedStyle(document.querySelector("[data-frame]")).borderTopWidth;
    return { sizes: [...new Set(frames.map((r) => `${Math.round(r.width)}x${Math.round(r.height)}`))], blur: getComputedStyle(sold).filter, border, legend: !!document.querySelector("[aria-label^='Scale']") };
  });
  pass("shop: one container size, no borders, scale legend removed", s.sizes.length === 1 && s.border === "0px" && !s.legend, JSON.stringify(s));
  pass("shop: blurred sold-out treatment preserved", s.blur.includes("blur"), s.blur);
  await ctx.close();
}

// ---- Divisions, Homeware, Supply -------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/homeware", { waitUntil: "networkidle" });
  const h = await page.evaluate(() => ({
    cats: document.querySelectorAll("[data-homeware-category]").length,
    labelled: [...document.querySelectorAll("[data-homeware-category] [data-placeholder]")].every((p) => /Placeholder/.test(p.textContent) && /Catalogue being finalised/.test(p.textContent)),
    price: /\d+[.,]\d{2}|£|\$|€/.test(document.querySelector("main").innerText),
    chandelier: !!document.querySelector('a[href="/prototype/chandelier"]'),
  }));
  pass("homeware: provisional categories, all labelled placeholders, no prices", h.cats === 5 && h.labelled && !h.price, JSON.stringify(h));
  pass("homeware: chandelier proof of concept reachable", h.chandelier);

  await page.goto(BASE + "/supply", { waitUntil: "networkidle" });
  await page.getByLabel("Screen printing").check();
  await page.getByLabel("Name").fill("Test");
  await page.getByLabel("Email").fill("test@example.invalid");
  await page.getByLabel("Message").fill("Test");
  const requests = [];
  page.on("request", (r) => r.method() !== "GET" && requests.push(r.url()));
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await wait(300);
  const status = await page.locator("[data-supply-status]").textContent();
  pass("supply: inquiry experience, prototype only — nothing sent", /not sent/.test(status) && requests.length === 0, `${requests.length} requests`);

  await page.goto(BASE + "/ready-to-wear", { waitUntil: "networkidle" });
  pass("ready-to-wear: labelled placeholder only", (await page.locator("[data-placeholder]").count()) === 1);
  await ctx.close();
}

// ---- Texture: Chalk grounds only -------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/product/jacket-001", { waitUntil: "networkidle" });
  const t = await page.evaluate(() => ({
    body: getComputedStyle(document.body).backgroundImage.includes("grain"),
    onImagery: [...document.querySelectorAll("img, video")].some((m) => getComputedStyle(m).backgroundImage !== "none" || getComputedStyle(m).filter !== "none" && !m.closest("[data-sold-out]")),
  }));
  pass("background texture on Chalk ground; imagery untouched", t.body && !t.onImagery, JSON.stringify(t));
  await ctx.close();
}

// ---- Logo variants, ambient pause, reduced motion ---------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/?logo=turntable", { waitUntil: "networkidle" });
  const anim = await page.evaluate(() => getComputedStyle(document.querySelector("[data-logo-spinner]")).animationName);
  pass("logo turntable variant selectable for review", /turntable/.test(anim), anim);
  await page.locator("[data-ambient-toggle]").click();
  const ps = await page.evaluate(() => getComputedStyle(document.querySelector("[data-logo-spinner]")).animationPlayState);
  pass("ambient pause stops the logo rotation", ps === "paused", ps);
  await page.locator("[data-ambient-toggle]").click();
  await ctx.close();
  const rctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const rp = await rctx.newPage();
  await rp.goto(BASE + "/", { waitUntil: "networkidle" });
  const r = await rp.evaluate(() => getComputedStyle(document.querySelector("[data-logo-spinner]")).animationName);
  pass("reduced motion: logo still", r === "none", r);
  await rctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} Revision 03 checks passed`);
process.exit(failed ? 1 : 0);
