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
const JACKET = `${BASE}/product/jacket-001`;
const SLUGS = ["jacket-001", ...Array.from({ length: 7 }, (_, i) => `placeholder-0${i + 2}`)];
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
    const secs = await page.evaluate(() => ["artwork", "under-the-surface", "construction", "information"].every((id) => document.getElementById(id)));
    pass(`/product/${s}: 200 + four sections`, r?.status() === 200 && secs);
  }
  for (const w of [375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
    const bad = [];
    for (const s of ["jacket-001", "placeholder-02", "placeholder-07"]) {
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

  const stage = await page.locator("[data-rotation-viewer] [data-cursor=rotate]").boundingBox();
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
  await page.evaluate(() => window.scrollTo(0, document.getElementById("construction").offsetTop));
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
  const pinned = await page.evaluate(() => document.querySelector("[data-deconstructed]").dataset.animated);
  pass("reduced motion: deconstruction is a static list", pinned === "false");
  await page.evaluate(() => window.scrollTo(0, document.getElementById("under-the-surface").offsetTop));
  await wait(300);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector("[data-product-world]")).backgroundColor);
  pass("reduced motion: section background changes without a cross-fade", bg === "rgb(217, 237, 255)", bg);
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
  const r = await page.locator("[data-rotation-viewer] [data-cursor=rotate]").boundingBox();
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
    const stage = document.querySelector("[data-rotation-viewer] [data-cursor=rotate]").getBoundingClientRect();
    // Garment occupies x 188–708 of 910 across all frames (measured).
    const gRight = stage.left + stage.width * (708 / 910);
    const content = [...document.querySelectorAll("[data-material-lens], [data-material-typography], [data-deconstructed] ol, #information dl")].map(
      (e) => e.getBoundingClientRect().right,
    );
    return { panelLeft: panel.left, gRight, contentRight: Math.max(...content) };
  });
  pass(`@${w}: garment band clear of purchase panel`, res.gRight < res.panelLeft, `${Math.round(res.gRight)} < ${Math.round(res.panelLeft)}`);
  pass(`@${w}: section content clear of purchase panel`, res.contentRight <= res.panelLeft, `${Math.round(res.contentRight)} ≤ ${Math.round(res.panelLeft)}`);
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

  // Revision 02: the transparent Index opens beside the floating panel and
  // never covers it; both stay usable.
  await page.locator("[data-index-toggle]").click();
  await wait(700);
  const clear = await page.evaluate(() => {
    const p = document.querySelector("[data-purchase-panel]").getBoundingClientRect();
    const links = [...document.querySelectorAll("nav[aria-label='Index'] a")].map((a) => a.getBoundingClientRect());
    return links.every((l) => l.right <= p.left || l.left >= p.right || l.bottom <= p.top || l.top >= p.bottom);
  });
  pass("Index does not cover the purchase panel", clear);
  await page.keyboard.press("Escape");

  await page.goto(`${BASE}/product/placeholder-03`, { waitUntil: "networkidle" });
  const ph = page.locator("[data-purchase-panel]");
  pass("placeholder product is not purchasable", await ph.getByRole("button", { name: "Add to Bag" }).isDisabled());
  await ctx.close();
}

// ---- Floating UI steps aside at the footer --------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(JACKET, { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await wait(1200);
  const hidden = await page.evaluate(() => getComputedStyle(document.querySelector("[data-purchase-panel]")).visibility);
  pass("purchase panel never covers the footer", hidden === "hidden");
  await ctx.close();
}

// ---- Material Lens, Material Typography, Deconstruction, sections ---------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(JACKET, { waitUntil: "networkidle" });
  const spec = page.locator("[data-material-lens] [data-cursor=inspect]");
  await spec.scrollIntoViewIfNeeded();
  await wait(1200);
  const box = await spec.boundingBox();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3);
  await wait(300);
  pass("lens engages on hover", (await spec.getAttribute("data-engaged")) === "true");
  pass("lens target is labelled as placeholder calibration", (await spec.textContent()).includes("calibration target"));
  await page.mouse.move(5, 5);
  await spec.focus();
  const l1 = await page.locator("[data-material-lens] [class*=loupe]").first().evaluate((e) => e.style.left);
  await page.keyboard.press("ArrowRight");
  const l2 = await page.locator("[data-material-lens] [class*=loupe]").first().evaluate((e) => e.style.left);
  pass("lens: keyboard moves the loupe", l1 !== l2, `${l1}→${l2}`);
  await page.getByRole("button", { name: "Zoom in" }).click();
  pass("lens: zoom control", (await page.locator("[data-material-lens] output").textContent()) === "4×");
  await page.getByRole("tab", { name: "Surface" }).focus();
  await page.keyboard.press("ArrowRight");
  pass("lens: detail tabs use arrow keys", (await page.getByRole("tab", { name: "Stitching" }).getAttribute("aria-selected")) === "true");

  const mt = page.locator("[data-material-typography]");
  await mt.getByRole("radio", { name: "Layered" }).click();
  await wait(200);
  pass("material typography: preset switch", (await mt.getAttribute("data-behaviour")) === "layered");
  pass(
    "material typography: labelled artistic interpretation + accessible word",
    (await mt.textContent()).includes("Artistic interpretation") && (await mt.locator("p").first().textContent()) === "Jacket",
  );

  const deco = await page.evaluate(() => {
    const d = document.querySelector("[data-deconstructed]");
    return { animated: d.dataset.animated, pinned: !!d.closest(".pin-spacer") };
  });
  pass("deconstruction pins and scrubs @1440", deco.animated === "true" && deco.pinned);

  await page.evaluate(() => window.scrollTo(0, document.getElementById("under-the-surface").offsetTop));
  await wait(1500);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector("[data-product-world]")).backgroundColor);
  pass("background transitions to Glacier in Under the Surface", bg === "rgb(217, 237, 255)", bg);

  await page.locator("nav[aria-label='Product sections'] a[href='#information']").click();
  await wait(2200);
  const inf = await page.evaluate(() => ({
    top: Math.round(document.getElementById("information").getBoundingClientRect().top),
    current: document.querySelector("nav[aria-label='Product sections'] a[aria-current]")?.getAttribute("href"),
  }));
  pass("section index navigates and marks the current section", Math.abs(inf.top) < 80 && inf.current === "#information", JSON.stringify(inf));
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
  pass("mobile: compact bottom purchase bar (≤ 96px, docked to bottom)", bb.height <= 96 && Math.abs(bb.y + bb.height - vh) <= 1, `h=${Math.round(bb.height)}`);
  const toggle = bar.getByRole("button", { name: "Select size" });
  await toggle.tap();
  await wait(600);
  pass("mobile: bar expands (aria-expanded)", (await bar.getByRole("button", { name: "Close" }).getAttribute("aria-expanded")) === "true");
  const sizeBox = await bar.locator("label").first().boundingBox();
  pass("mobile: size targets ≥ 44px", sizeBox.height >= 44 && sizeBox.width >= 44);
  await page.screenshot({ path: `${OUT}/mobile-panel-open.png` });
  await bar.getByRole("button", { name: "Close" }).tap();
  const deco = await page.evaluate(() => document.querySelector("[data-deconstructed]").dataset.animated);
  pass("mobile: deconstruction is a static list", deco === "false");
  // Touch drag rotates (horizontal), vertical swipe remains page scroll (touch-action: pan-y).
  const ta = await page.evaluate(() => getComputedStyle(document.querySelector("[data-rotation-viewer] [data-cursor=rotate]")).touchAction);
  pass("mobile: rotation stage keeps vertical page scroll (touch-action pan-y)", ta === "pan-y");
  await page.screenshot({ path: `${OUT}/product-artwork-mobile.png` });
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
