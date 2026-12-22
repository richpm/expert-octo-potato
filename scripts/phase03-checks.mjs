/**
 * Phase 03 automated checks — Product Experience.
 * Requires a running production server (npm run build && npm start), or BASE_URL.
 * Screenshots → review/phase-03/
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "review/phase-03";
mkdirSync(OUT, { recursive: true });
const results = [];
const pass = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const JACKET = `${BASE}/product/leather-jacket`;
const SLUGS = ["leather-jacket", "leather-trousers", "spaghetti-button-down-shirt", "baby-ringer-tee", "wool-shimmer-scarf", "leather-belt", "corset"];
const manifest = JSON.parse(readFileSync("src/content/rotation/jacket-001.json", "utf8"));
const viewer = (page) =>
  page.evaluate(() => {
    const v = document.querySelector("[data-rotation-viewer]");
    return { index: +v.dataset.index, loaded: +v.dataset.loaded, playing: v.dataset.playing === "true" };
  });
const browser = await chromium.launch();

// ---- Frames: manifest integrity + every file served -----------------------
{
  const frames = manifest.frames.map((f) => f.frame);
  pass("manifest: 120 frames, all distinct source frames", frames.length === 120 && new Set(frames).size === 120);
  const monotonic = manifest.frames.every((f, i) => i === 0 || f.estDeg > manifest.frames[i - 1].estDeg);
  const maxErr = Math.max(...manifest.frames.map((f) => Math.abs(f.estDeg - f.deg)));
  pass("manifest: angles increase monotonically; |est − target| ≤ 1.5°", monotonic && maxErr <= 1.5, `max ${maxErr.toFixed(2)}°`);
  pass("manifest: timeline covers every source frame", manifest.timeline.length === manifest.sourceFrames);
  const ctx = await browser.newContext();
  let missing = 0;
  for (const size of ["lg", "sm"])
    for (let i = 0; i < 120; i++) {
      const r = await ctx.request.head(`${BASE}/media/products/jacket-001/rotation/${size}/${String(i).padStart(3, "0")}.webp`);
      if (r.status() !== 200) missing++;
    }
  pass("all 240 frame files served (lg + sm)", missing === 0, `${missing} missing`);
  await ctx.close();
}

// ---- Routes, overflow, console errors -------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(`${page.url()}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  for (const s of SLUGS) {
    const r = await page.goto(`${BASE}/product/${s}`, { waitUntil: "networkidle" });
    // Rev 07 D-103/D-104: the photography spread renders only when photography is supplied.
    const secs = await page.evaluate(() => ["product", "information"].every((id) => document.getElementById(id)) && (!!document.getElementById("spread") === document.querySelectorAll("[data-spread-slot]").length > 0));
    pass(`/product/${s}: 200 + product, information (spread only with photography)`, r?.status() === 200 && secs);
  }
  for (const w of [375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
    const bad = [];
    for (const s of ["leather-jacket", "leather-trousers", "leather-belt"]) {
      await page.goto(`${BASE}/product/${s}`, { waitUntil: "networkidle" });
      const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (o > 0) bad.push(`${s} +${o}px`);
    }
    pass(`no product-page overflow @${w}px`, bad.length === 0, bad.join(", "));
  }
  pass("no console errors on product pages", errors.length === 0, errors.slice(0, 3).join(" | "));
  await ctx.close();
}

// ---- Rotation viewer ------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(JACKET, { waitUntil: "networkidle" });
  await page.waitForFunction(() => +document.querySelector("[data-rotation-viewer]").dataset.loaded === 120, null, { timeout: 15000 });
  pass("rotation: progressive load completes (120/120)", true);
  const lcp = await page.evaluate(() => document.querySelector("[data-rotation-viewer] img")?.getAttribute("fetchpriority"));
  pass("rotation: approved loading image is high-priority", lcp === "high");

  const a = await viewer(page);
  await wait(1200);
  const b = await viewer(page);
  pass("auto-rotation runs (motion allowed)", a.playing && a.index !== b.index, `${a.index}→${b.index}`);

  // Speed profile: one full revolution in the source duration (10.03s at 30fps).
  const t0 = await page.evaluate(() => performance.now());
  const seen = new Set();
  while ((await page.evaluate(() => performance.now())) - t0 < 10300) {
    seen.add((await viewer(page)).index);
    await wait(40);
  }
  pass("auto-rotation covers the full revolution in ≈10s (approved pace)", seen.size >= 100, `${seen.size} distinct frames shown`);

  await page.getByRole("button", { name: "Pause rotation" }).click();
  const p1 = await viewer(page);
  await wait(800);
  const p2 = await viewer(page);
  pass("pause control stops rotation", !p2.playing && p1.index === p2.index);

  const stage = await page.locator("[data-rotation-viewer] [data-rotation-stage]").boundingBox();
  const before = (await viewer(page)).index;
  await page.mouse.move(stage.x + stage.width * 0.4, stage.y + stage.height / 2);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(stage.x + stage.width * 0.4 + i * 18, stage.y + stage.height / 2);
  await page.mouse.up();
  const after = (await viewer(page)).index;
  await wait(1600);
  const settled1 = (await viewer(page)).index;
  await wait(400);
  const settled2 = (await viewer(page)).index;
  pass("drag rotates the garment", after !== before, `${before}→${after}`);
  pass("inertia settles without oscillation", settled1 === settled2);

  const range = page.locator("[data-rotation-viewer] input[type=range]");
  await range.focus();
  await page.keyboard.press("Home");
  const h = (await viewer(page)).index;
  await page.keyboard.press("ArrowRight");
  const r1 = (await viewer(page)).index;
  await page.keyboard.press("End");
  const e = (await viewer(page)).index;
  const vt = await range.getAttribute("aria-valuetext");
  pass("keyboard: Home/Arrow/End step through frames", h === 0 && r1 === 1 && e === 119, `${h},${r1},${e}`);
  pass("slider announces estimated angle", /estimated/.test(vt ?? ""), vt ?? "");

  // Offscreen pause
  await page.getByRole("button", { name: "Play rotation" }).click();
  await page.evaluate(() => window.scrollTo(0, document.getElementById("spread").offsetTop + 600));
  await wait(900);
  const o1 = (await viewer(page)).index;
  await wait(800);
  const o2 = (await viewer(page)).index;
  pass("rotation does not advance off-screen", o1 === o2);
  await ctx.close();
}

// ---- Reduced motion -------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(JACKET, { waitUntil: "networkidle" });
  const a = await viewer(page);
  await wait(1000);
  const b = await viewer(page);
  pass("reduced motion: no auto-rotation", !a.playing && a.index === b.index);
  await page.evaluate(() => window.scrollTo(0, document.getElementById("spread").offsetTop));
  await wait(300);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector("[data-product-world]")).backgroundColor);
  pass("reduced motion: background changes to Chalk without a cross-fade", bg === "rgb(241, 240, 234)", bg);
  await ctx.close();
}

// ---- A-01 environment: seam deltas measured in the rendered page ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(JACKET, { waitUntil: "networkidle" });
  await page.waitForFunction(() => +document.querySelector("[data-rotation-viewer]").dataset.loaded === 120);
  await page.mouse.move(2, 400);
  const png = (await page.screenshot()).toString("base64");
  const r = await page.locator("[data-rotation-viewer] [data-rotation-stage]").boundingBox();
  const seams = await page.evaluate(
    async ({ png, r }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0);
      const px = (x, y) => g.getImageData(Math.round(x), Math.round(y), 1, 1).data;
      const d = (p, q) => (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2])) / 3;
      const out = {};
      const xs = Array.from({ length: 24 }, (_, i) => r.x + r.width * (0.04 + (0.16 * i) / 24)); // left band (never garment)
      const xr = Array.from({ length: 24 }, (_, i) => r.x + r.width * (0.8 + (0.16 * i) / 24)); // right band
      const ys = Array.from({ length: 24 }, (_, i) => r.y + r.height * (0.08 + (0.84 * i) / 24));
      const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
      out.top = mean([...xs, ...xr].map((x) => d(px(x, r.y - 2), px(x, r.y + 2))));
      out.bottom = mean([...xs, ...xr].map((x) => d(px(x, r.y + r.height + 2), px(x, r.y + r.height - 2))));
      out.left = mean(ys.map((y) => d(px(r.x - 2, y), px(r.x + 2, y))));
      out.right = mean(ys.map((y) => d(px(r.x + r.width + 2, y), px(r.x + r.width - 2, y))));
      return out;
    },
    { png, r },
  );
  const worst = Math.max(...Object.values(seams));
  pass(
    "A-01 environment: frame-edge seams ≤ 2.5 RGB levels (mean)",
    worst <= 2.5,
    Object.entries(seams).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(", "),
  );
  await ctx.close();
}

// ---- Purchase panel: never covers the garment or section content ----------
for (const [w, h] of [[1024, 768], [1440, 900], [1920, 1080]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(JACKET, { waitUntil: "networkidle" });
  const res = await page.evaluate(() => {
    const panel = document.querySelector("[data-purchase-panel]").getBoundingClientRect();
    const stage = document.querySelector("[data-rotation-viewer] [data-rotation-stage]").getBoundingClientRect();
    // Garment occupies x 188–708 of 910 across all frames (measured).
    const gRight = stage.left + stage.width * (708 / 910);
    const info = document.querySelector("[data-product-information]").getBoundingClientRect();
    return { panelLeft: panel.left, gRight, panelBottom: panel.bottom + scrollY, infoTop: info.top + scrollY };
  });
  pass(`@${w}: garment band clear of purchase panel`, res.gRight < res.panelLeft, `${Math.round(res.gRight)} < ${Math.round(res.panelLeft)}`);
  // Rev 07 D-103: the panel is inline beside the garment; following sections start below it.
  pass(`@${w}: following content starts below the inline purchase panel`, res.infoTop >= res.panelBottom, `${Math.round(res.infoTop)} ≥ ${Math.round(res.panelBottom)}`);
  if (w === 1440) await page.screenshot({ path: `${OUT}/product-artwork-1440.png` });
  await ctx.close();
}

// ---- Purchase interactions + size guide -----------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(JACKET, { waitUntil: "networkidle" });
  const panel = page.locator("[data-purchase-panel]");
  await panel.getByRole("button", { name: "Add to Bag" }).click();
  pass("Add to Bag without size asks for a size", (await panel.getByRole("status").textContent()).includes("Select a size"));
  await panel.getByRole("radio", { name: "M", exact: true }).click();
  pass("size radio selectable", await panel.locator("input[value=M]").isChecked());
  pass("demonstration sizes are labelled", (await panel.locator("legend").textContent()).includes("demonstration"));
  pass("unknown price stays unknown", (await panel.textContent()).includes("Price to be confirmed"));

  const guideBtn = panel.getByRole("button", { name: "Size guide" });
  await guideBtn.click();
  await wait(600);
  const open = await page.evaluate(() => {
    const d = document.querySelector("dialog[open]");
    return { open: !!d, focusInside: d?.contains(document.activeElement), placeholder: d?.textContent.includes("TBC") };
  });
  pass("size guide opens as a modal with focus inside", open.open && open.focusInside);
  pass("size guide chart is a labelled placeholder (TBC values)", open.placeholder);
  await page.screenshot({ path: `${OUT}/size-guide.png` });
  await page.keyboard.press("Escape");
  await wait(700);
  const closed = await page.evaluate(() => ({ open: !!document.querySelector("dialog[open]"), focus: document.activeElement?.textContent }));
  pass("Escape closes the size guide and returns focus", !closed.open && closed.focus === "Size guide", closed.focus);

  // Revision 08 Stage 02: the Shop menu is a full-width editorial panel that
  // overlays the page only while open; closing it leaves the purchase panel
  // reachable (supersedes the Rev 04 compact-menu check).
  await page.locator("[data-shop-toggle]").click();
  await wait(400);
  await page.keyboard.press("Escape");
  await wait(900);
  const clear = await page.evaluate(() => {
    const p = document.querySelector("[data-purchase-panel]").getBoundingClientRect();
    const hit = document.elementFromPoint(p.left + p.width / 2, p.top + 20);
    return getComputedStyle(document.querySelector("[data-shop-menu]")).visibility === "hidden" && !!hit?.closest("[data-purchase-panel]");
  });
  pass("Shop menu closes clear of the purchase panel", clear);
  await page.keyboard.press("Escape");

  await page.goto(`${BASE}/product/corset`, { waitUntil: "networkidle" });
  const ph = page.locator("[data-purchase-panel]");
  pass("coming-soon product is not purchasable", await ph.getByRole("button", { name: "Add to Bag" }).isDisabled());
  await ctx.close();
}

// ---- Floating UI steps aside at the footer --------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(JACKET, { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await wait(1200);
  const r = await page.evaluate(() => { const p = document.querySelector("[data-purchase-panel]").getBoundingClientRect(); const f = document.querySelector("footer").getBoundingClientRect(); return { pos: getComputedStyle(document.querySelector("[data-purchase-panel]")).position, over: p.bottom > f.top && p.top < f.bottom }; });
  pass("purchase panel never covers the footer", r.pos !== "fixed" && !r.over, JSON.stringify(r));
  await ctx.close();
}

// ---- Close-up, product information, spread (Revision 02 §16) -----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(JACKET, { waitUntil: "networkidle" });
  const removed = await page.evaluate(() => !document.querySelector("[data-material-lens], [data-material-typography], [data-deconstructed], nav[aria-label='Product sections']"));
  pass("Under the Surface, Material Typography, Deconstruction and section index removed", removed);
  const h1 = await page.locator("h1").textContent();
  pass("product name is the page title (not 'The Artwork')", h1 === "Leather jacket", h1);

  const frame = page.locator("[data-close-up] [data-closeup-frame]");
  await frame.scrollIntoViewIfNeeded();
  await wait(1200);
  const box = await frame.boundingBox();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3);
  await wait(300);
  pass("close-up: magnifier follows the pointer", (await page.locator("[data-close-up] [class*=loupe]").count()) === 1);
  // Brief 2026-12-11 §03: an authentic crop of the side-profile photograph replaces the rotation-frame stand-in.
  pass("close-up: uses the side-profile crop, no stand-in label", (await page.locator("[data-close-up] img").getAttribute("src")).includes("closeup") && (await page.locator("[data-close-up] figcaption").count()) === 0);
  await page.mouse.move(5, 5);
  await frame.focus();
  await page.keyboard.press("ArrowRight");
  const l1 = await page.locator("[data-close-up] [class*=loupe]").evaluate((e) => e.style.left);
  await page.keyboard.press("ArrowRight");
  const l2 = await page.locator("[data-close-up] [class*=loupe]").evaluate((e) => e.style.left);
  pass("close-up: keyboard moves the magnifier", l1 !== l2, `${l1}→${l2}`);

  const groups = await page.$$eval("[data-info-group] summary", (ss) => ss.map((s) => s.textContent.trim()));
  pass("product information (Rev 04 §07): Product Details · Size & Fit · Care · Shipping & Returns", groups.join("|") === "Product Details|Size & Fit|Care|Shipping & Returns", groups.join("|"));
  const sf = page.locator("[data-info-group='size-fit'] summary");
  await sf.focus();
  await page.keyboard.press("Enter");
  pass("product information: keyboard expands a section", await page.locator("[data-info-group='size-fit']").evaluate((d) => d.open));
  const text = await page.locator("[data-product-information]").textContent();
  pass("product information invents nothing (composition, returns to be confirmed)", /Composition\s*To be confirmed/.test(text) && /Returns\s*To be confirmed/.test(text));

  await page.evaluate(() => window.scrollTo(0, document.getElementById("spread").offsetTop));
  await wait(1500);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector("[data-product-world]")).backgroundColor);
  pass("background moves from the product environment into Chalk", bg === "rgb(241, 240, 234)", bg);
  await ctx.close();
}

// ---- Mobile ---------------------------------------------------------------
{
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  const page = await ctx.newPage();
  await page.goto(JACKET, { waitUntil: "networkidle" });
  const bar = page.locator("[data-purchase-panel]");
  const bb = await bar.boundingBox();
  const vh = await page.evaluate(() => innerHeight);
  // Rev 07 D-103: on phones the shared panel sits in the page flow beneath the garment (no docked bar).
  pass("mobile: purchase panel in the page flow beneath the garment", (await bar.evaluate((e) => getComputedStyle(e).position)) !== "fixed" && bb.y > 0, `y=${Math.round(bb.y)} vh=${vh}`);
  const sizeBox = await bar.locator("label").first().boundingBox();
  pass("mobile: size targets ≥ 44px", sizeBox.height >= 44 && sizeBox.width >= 44);
  const addBox = await bar.locator("[data-add-to-bag]").boundingBox();
  pass("mobile: Add to Bag full-width touch target", addBox.height >= 44 && addBox.width >= 300, `${Math.round(addBox.width)}×${Math.round(addBox.height)}`);
  await bar.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/mobile-panel-open.png` });
  // Touch drag rotates (horizontal), vertical swipe remains page scroll (touch-action: pan-y).
  const ta = await page.evaluate(() => getComputedStyle(document.querySelector("[data-rotation-viewer] [data-rotation-stage]")).touchAction);
  pass("mobile: rotation stage keeps vertical page scroll (touch-action pan-y)", ta === "pan-y");
  await page.screenshot({ path: `${OUT}/product-artwork-mobile.png` });
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
