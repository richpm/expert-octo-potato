/**
 * Phase 05 audit — accessibility (axe-core, WCAG 2.2 A/AA rules), Core Web
 * Vitals under throttling, responsive overflow sweep, keyboard reachability.
 * Requires a running production server. Writes review/phase-05/.
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "review/phase-05";
mkdirSync(OUT, { recursive: true });
const ROUTES = [
  "/", "/collection", "/shop", "/product/jacket-001", "/product/placeholder-02", "/objects", "/design-studies",
  "/design-studies/in-development", "/design-studies/experiments", "/archive", "/information", "/checkout", "/foundation",
];
const results = [];
const pass = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const browser = await chromium.launch();
const report = { axe: {}, vitals: {}, overflow: {} };

// ---- Accessibility (axe) ---------------------------------------------------
async function axe(page, label) {
  await page.addScriptTag({ content: AXE });
  const r = await page.evaluate(async () =>
    // eslint-disable-next-line no-undef
    axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } }),
  );
  const v = r.violations.map((x) => ({ id: x.id, impact: x.impact, nodes: x.nodes.length, sample: x.nodes[0]?.target.join(" ") }));
  report.axe[label] = v;
  pass(`axe WCAG 2.2 AA: ${label}`, v.length === 0, v.map((x) => `${x.id}×${x.nodes} (${x.sample})`).join("; "));
}
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  for (const r of ROUTES) {
    await page.goto(BASE + r, { waitUntil: "networkidle" });
    await axe(page, `${r} @${w}`);
  }
  if (w === 1440) {
    // States: directory open, bag open, size guide open, checkout errors.
    await page.goto(BASE + "/product/jacket-001", { waitUntil: "networkidle" });
    await page.locator("header button[aria-controls]").click();
    await page.waitForTimeout(300);
    await axe(page, "directory open");
    await page.keyboard.press("Escape");
    await page.locator("[data-bag-button]").click();
    await page.waitForTimeout(300);
    await axe(page, "bag open");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    await page.locator("[data-purchase-panel]").getByRole("button", { name: "Size guide" }).click();
    await page.waitForTimeout(300);
    await axe(page, "size guide open");
    await page.keyboard.press("Escape");
    await page.evaluate(() => localStorage.setItem("donkor-prototype:bag:v1", JSON.stringify({ lines: [{ id: "jacket-001:M", slug: "jacket-001", name: "Charcoal-grey distressed jacket", size: "M", sizeIsDemonstration: true, quantity: 1, unitPrice: null, href: "/product/jacket-001" }] })));
    await page.goto(BASE + "/checkout", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Complete prototype checkout" }).click();
    await axe(page, "checkout with errors");
  }
  await ctx.close();
}

// ---- Keyboard: every interactive element reachable, focus always visible ---
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const r of ["/", "/product/jacket-001", "/checkout", "/design-studies"]) {
    await page.goto(BASE + r, { waitUntil: "networkidle" });
    let invisible = 0;
    let steps = 0;
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press("Tab");
      steps++;
      const ok = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return true;
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const ring = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0;
        return ring && r.width > 0 && r.height > 0;
      });
      if (!ok) invisible++;
    }
    pass(`keyboard: visible focus indicator on every tab stop (${r})`, invisible === 0, `${invisible}/${steps} without ring`);
  }
  await ctx.close();
}

// ---- Material Typography never clipped (all products, phone + desktop) ---
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const bad = [];
  for (const w of [375, 1440]) {
    await page.setViewportSize({ width: w, height: 900 });
    for (let i = 1; i <= 8; i++) {
      const slug = i === 1 ? "jacket-001" : `placeholder-0${i}`;
      await page.goto(`${BASE}/product/${slug}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(200);
      const r = await page.evaluate(() => {
        const el = document.querySelector("[data-material-typography] [data-word]");
        return { word: el.scrollWidth, box: el.parentElement.clientWidth };
      });
      if (r.word > r.box) bad.push(`${slug}@${w} ${r.word}>${r.box}`);
    }
  }
  pass("material typography fits its stage on every product (375, 1440)", bad.length === 0, bad.join(", "));
  await ctx.close();
}

// ---- Core Web Vitals (lab) -------------------------------------------------
async function vitals(route, { mobile }) {
  const ctx = await browser.newContext(
    mobile ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } },
  );
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  if (mobile) {
    // ≈ Lighthouse "slow 4G": 150 ms RTT, 1.6 Mbps down; 4× CPU slowdown.
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  await page.addInitScript(() => {
    window.__v = { lcp: 0, cls: 0, inp: 0 };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__v.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__v.cls += e.value))).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => e.interactionId && (window.__v.inp = Math.max(window.__v.inp, e.duration)))).observe({ type: "event", buffered: true, durationThreshold: 16 });
  });
  await page.goto(BASE + route, { waitUntil: "load" });
  await page.waitForTimeout(3000);
  // Interactions for INP: open/close the directory, click the first in-page button.
  await page.locator("header button[aria-controls]").click();
  await page.waitForTimeout(500);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  const btn = page.locator("main button:visible").first();
  if (await btn.count()) {
    await btn.click({ trial: false }).catch(() => {});
    await page.waitForTimeout(500);
  }
  await page.mouse.wheel(0, 1200);
  await page.waitForTimeout(1500);
  const v = await page.evaluate(() => window.__v);
  await ctx.close();
  return v;
}
for (const mobile of [false, true]) {
  for (const r of ["/", "/collection", "/shop", "/product/jacket-001", "/design-studies/in-development", "/checkout"]) {
    const v = await vitals(r, { mobile });
    const key = `${r} ${mobile ? "mobile (slow 4G, 4× CPU)" : "desktop"}`;
    report.vitals[key] = v;
    pass(
      `vitals ${key}: LCP ≤ 2500 ms, CLS ≤ 0.1, INP ≤ 200 ms`,
      v.lcp <= 2500 && v.cls <= 0.1 && v.inp <= 200,
      `LCP ${Math.round(v.lcp)} · CLS ${v.cls.toFixed(3)} · INP ${Math.round(v.inp)}`,
    );
  }
}

// ---- Responsive overflow sweep (all routes, six widths) -------------------
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  for (const w of [375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: w < 768 ? 844 : w < 1440 ? 1024 : 1080 });
    const bad = [];
    for (const r of ROUTES) {
      await page.goto(BASE + r, { waitUntil: "networkidle" });
      const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (o > 0) bad.push(`${r} +${o}`);
      if (["/", "/product/jacket-001", "/shop", "/checkout"].includes(r))
        await page.screenshot({ path: `${OUT}/${w}${r.replaceAll("/", "_") || "_home"}.png` });
    }
    report.overflow[w] = bad;
    pass(`no horizontal overflow @${w}px on all ${ROUTES.length} routes`, bad.length === 0, bad.join(", "));
  }
  await ctx.close();
}

await browser.close();
writeFileSync(`${OUT}/audit.json`, JSON.stringify(report, null, 1));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
