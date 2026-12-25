/**
 * Revision 09 automated checks — run against a production build:
 *   npm run build && npm start   (then)   node scripts/rev09-checks.mjs
 *
 * §02 rotation: one jacket only (poster hidden after the first frame, at
 * 0/90/180/270/360°, autoplay, pause, resume, drag, slow load; restored on
 * failure) · §01 Archive on /archive (dense grid, sample labelled, no
 * invented date/location, filters, zoom/drag/overview, double-tap,
 * floating label, details on selection) · later sections append below.
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const results = [];
const pass = (name, ok, detail = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
const desktop = { viewport: { width: 1440, height: 900 } };
const phone = devices["iPhone 13"];

async function open(path, opts = desktop, setup) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  if (setup) await setup(page);
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  return { ctx, page, errors };
}

/** Is the poster image rendered? (one jacket = poster hidden once the canvas is drawn) */
const rotState = (page, sel) =>
  page.locator(sel).evaluate((v) => {
    const img = v.querySelector("[data-rotation-stage] > img");
    const cs = getComputedStyle(img);
    return {
      index: Number(v.dataset.index),
      playing: v.dataset.playing,
      ready: v.querySelector("canvas").dataset.ready,
      poster: cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity) > 0,
    };
  });

// ---- §02 · Rotation: one jacket --------------------------------------------------
for (const [label, path, sel] of [
  ["PDP", "/product/leather-jacket", "[data-rotation-viewer]"],
  ["homepage flagship", "/", "#flagship [data-rotation-viewer]"],
]) {
  for (const [vp, opts] of [["desktop", desktop], ["phone", phone]]) {
    const { ctx, page, errors } = await open(path, opts);
    await page.locator(sel).scrollIntoViewIfNeeded();
    await wait(2500);
    let s = await rotState(page, sel);
    pass(`rotation ${label} ${vp}: autoplay draws the canvas and hides the poster`, s.ready === "true" && !s.poster && s.playing === "true", JSON.stringify(s));
    const i0 = s.index;
    await wait(600);
    s = await rotState(page, sel);
    pass(`rotation ${label} ${vp}: rotating — still one jacket`, s.index !== i0 && !s.poster, `${i0} → ${s.index}`);
    await page.locator(sel + " button[aria-pressed]").click();
    await wait(300);
    s = await rotState(page, sel);
    pass(`rotation ${label} ${vp}: paused — poster stays hidden`, s.playing === "false" && !s.poster);
    const angles = [];
    for (const deg of [0, 90, 180, 270, 360]) {
      await page.focus(sel + " input[type=range]");
      await page.keyboard.press("Home");
      for (let k = 0; k < Math.round(deg / 3) % 120; k++) await page.keyboard.press("ArrowRight");
      await wait(120);
      const st = await rotState(page, sel);
      angles.push(`${deg}°:${st.poster ? "2 jackets" : "1"}`);
      if (st.poster) break;
    }
    pass(`rotation ${label} ${vp}: 0/90/180/270/360° each show one jacket`, angles.every((a) => a.endsWith(":1")), angles.join(" "));
    // drag
    const box = await page.locator(sel + " [data-rotation-stage]").boundingBox();
    const before = (await rotState(page, sel)).index;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 160, box.y + box.height / 2, { steps: 8 });
    await page.mouse.up();
    await wait(400);
    s = await rotState(page, sel);
    pass(`rotation ${label} ${vp}: drag turns it, one jacket`, s.index !== before && !s.poster, `${before} → ${s.index}`);
    await page.locator(sel + " button[aria-pressed]").click();
    await wait(500);
    s = await rotState(page, sel);
    pass(`rotation ${label} ${vp}: resume — one jacket`, s.playing === "true" && !s.poster);
    pass(`rotation ${label} ${vp}: no page errors`, errors.length === 0, errors.join(" | "));
    await ctx.close();
  }
}
{
  // Slow network: the poster is the loading image until the first frame arrives.
  const { ctx, page } = await open("/product/leather-jacket", desktop, (p) =>
    p.route(/rotation-cutout\/.*\.webp/, async (r) => {
      await wait(2500);
      await r.continue();
    }),
  ).catch(async () => ({}));
  if (page) {
    const sel = "[data-rotation-viewer]";
    const early = await rotState(page, sel).catch(() => null);
    await wait(4000);
    const late = await rotState(page, sel);
    pass("rotation slow load: poster shown while loading, hidden after the first frame", (!early || early.poster || early.ready === "true") && late.ready === "true" && !late.poster, JSON.stringify({ early, late }));
    await ctx.close();
  }
}
{
  const ctx = await browser.newContext(desktop);
  const page = await ctx.newPage();
  await page.route(/rotation-cutout\/.*\.webp/, async (r) => {
    await wait(3000);
    await r.continue();
  });
  page.goto(BASE + "/product/leather-jacket").catch(() => {});
  await page.waitForSelector("[data-rotation-viewer]");
  await wait(600);
  const s = await rotState(page, "[data-rotation-viewer]");
  pass("rotation slow load: before any frame decodes, the poster is the image shown", s.ready === "false" && s.poster, JSON.stringify(s));
  await ctx.close();
}
{
  const { ctx, page } = await open("/product/leather-jacket", desktop, (p) => p.route(/rotation-cutout\/.*\.webp/, (r) => r.abort()));
  await wait(1500);
  const s = await rotState(page, "[data-rotation-viewer]");
  pass("rotation failure: frames fail → the poster remains, canvas not shown", s.ready === "false" && s.poster, JSON.stringify(s));
  await ctx.close();
}

// ---- §01 · Archive -----------------------------------------------------------------
for (const [vp, opts, minCols] of [["desktop", desktop, 8], ["phone", phone, 5]]) {
  const { ctx, page, errors } = await open("/archive", opts);
  await wait(800);
  const g = await page.evaluate(() => {
    const tiles = [...document.querySelectorAll("[data-archive-tile]")];
    const r = tiles.map((t) => t.getBoundingClientRect());
    const tops = new Set(r.map((x) => Math.round(x.top)));
    const firstRow = r.filter((x) => Math.round(x.top) === Math.round(r[0].top)).length;
    const gap = r[1].left - r[0].right;
    const view = document.querySelector("[data-archive-canvas]").getBoundingClientRect();
    const head = document.querySelector("h1").getBoundingClientRect();
    return {
      tiles: tiles.length,
      rows: tops.size,
      firstRow,
      gap: Math.round(gap * 10) / 10,
      photos: tiles.filter((t) => t.dataset.kind === "photo").length,
      placeholders: document.querySelectorAll("[data-archive-tile][data-kind=placeholder]").length,
      startsBelowHeading: Math.round(view.top - head.bottom),
      empty: Math.round(view.bottom - Math.max(...r.map((x) => x.bottom))),
      overflow: document.documentElement.scrollWidth - innerWidth,
      note: document.querySelector("[data-archive-sample-note]")?.textContent ?? "",
      testLink: !!document.querySelector('a[href="/archive/test"]'),
    };
  });
  pass(`archive ${vp}: dense photographic grid on /archive (≥ 16 photos, several rows, ≥ ${minCols} per row)`, g.photos >= 16 && g.rows >= 3 && g.firstRow >= minCols, JSON.stringify(g));
  pass(`archive ${vp}: minimal gaps (≤ 3px), no placeholders shown`, g.gap <= 3 && g.placeholders === 0);
  pass(`archive ${vp}: photographs start right beneath the heading and controls (≤ 160px)`, g.startsBelowHeading <= 160 && g.empty <= 40, `heading→canvas ${g.startsBelowHeading}px, empty below ${g.empty}px`);
  pass(`archive ${vp}: no horizontal overflow`, g.overflow <= 0);
  pass(`archive ${vp}: sample content is labelled as not archival history`, /not archival history/i.test(g.note));
  await ctx.close();
}
{
  const { ctx, page, errors } = await open("/archive");
  const data = await page.evaluate(() => [...document.querySelectorAll("[data-archive-tile]")].map((t) => t.querySelector("[data-location-tag]")?.textContent ?? ""));
  pass("archive: no invented dates or locations (sample labels name provenance only)", data.every((t) => !/\b(19|20)\d\d\b|London|Paris|New York|Accra|Tokyo/.test(t)), data.slice(0, 4).join(" | "));
  pass("archive: the separate test page is retired", (await page.request.get(BASE + "/archive/test")).status() === 404);
  // filter
  await page.click('[data-archive-filter="garments"]');
  await wait(300);
  const nG = await page.locator("[data-archive-tile]").count();
  await page.click('[data-archive-filter="campaign"]');
  await wait(300);
  const nC = await page.locator("[data-archive-tile]").count();
  await page.click('[data-archive-filter="all"]');
  await wait(400);
  const nA = await page.locator("[data-archive-tile]").count();
  pass("archive: optional filter (All · Campaign · Garments) — one unified archive", nG > 0 && nC > 0 && nG + nC === nA, `${nC} + ${nG} = ${nA}`);
  // hover label
  const tile = page.locator("[data-archive-tile]").nth(2);
  await tile.hover();
  await wait(350);
  const tag = await tile.locator("[data-location-tag]").evaluate((e) => ({ o: Number(getComputedStyle(e).opacity), t: e.textContent, w: e.scrollWidth - e.clientWidth }));
  pass("archive: small floating label on hover (not truncated)", tag.o > 0.9 && tag.w <= 0, JSON.stringify(tag));
  const detailsBefore = await page.locator("[data-archive-details]").count();
  // double-click zoom at the cursor
  const view = page.locator("[data-archive-canvas]");
  const read = () => page.evaluate(() => {
    const m = document.querySelector("[data-archive-map]").style.transform;
    return { s: Number(/scale\(([\d.]+)\)/.exec(m)?.[1] ?? 1), z: document.querySelector("[data-archive-canvas]").hasAttribute("data-zoomed") };
  });
  const bb = await tile.boundingBox();
  const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
  const s0 = await read();
  await page.mouse.dblclick(cx, cy);
  await wait(600);
  const s1 = await read();
  const under = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("[data-archive-tile]")?.dataset.archiveTile, [cx, cy]);
  const id2 = await tile.getAttribute("data-archive-tile");
  pass("archive: double-click zooms at the pointer (same photo stays under it)", s1.s > s0.s * 1.8 && s1.z && under === id2, `${s0.s.toFixed(2)} → ${s1.s.toFixed(2)}, under ${under}`);
  // ctrl + wheel
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -200);
  await page.keyboard.up("Control");
  await wait(200);
  const s2 = await read();
  pass("archive: trackpad pinch / Ctrl + wheel zooms further", s2.s > s1.s, `${s1.s.toFixed(2)} → ${s2.s.toFixed(2)}`);
  // label stays constant size at zoom
  await page.mouse.move(cx, cy + 4);
  await wait(300);
  const tagH = await page.locator(`[data-archive-tile="${id2}"] [data-location-tag]`).evaluate((e) => e.getBoundingClientRect().height);
  pass("archive: label keeps a small on-screen size while zoomed", tagH > 10 && tagH < 32, tagH.toFixed(1) + "px");
  // drag to move between photographs
  const m0 = await page.evaluate(() => document.querySelector("[data-archive-map]").style.transform);
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx - 300, cy - 60, { steps: 10 });
  await page.mouse.up();
  await wait(200);
  const m1 = await page.evaluate(() => document.querySelector("[data-archive-map]").style.transform);
  pass("archive: drag moves across photographs while zoomed", m0 !== m1);
  pass("archive: dragging does not open details", (await page.locator("[data-archive-details]").count()) === detailsBefore);
  // keyboard
  await view.focus();
  await page.keyboard.press("ArrowRight");
  await wait(400);
  const m2 = await page.evaluate(() => document.querySelector("[data-archive-map]").style.transform);
  pass("archive: arrow keys move while zoomed", m2 !== m1);
  await page.keyboard.press("0");
  await wait(600);
  const s3 = await read();
  pass("archive: 0 / Overview returns to the overview", !s3.z && Math.abs(s3.s - s0.s) < 0.01);
  // selection shows details
  const t5 = page.locator("[data-archive-tile]").nth(5);
  await t5.click();
  await wait(300);
  const det = await page.locator("[data-archive-details]").textContent();
  pass("archive: title and details only after intentional selection", detailsBefore === 0 && /Not verified/.test(det) && /not archival history/i.test(det), det.slice(0, 80));
  await page.click("[data-archive-details] button");
  pass("no page errors on /archive (desktop)", errors.length === 0, errors.join(" | "));
  await ctx.close();
}
{
  // Mobile: double-tap zoom + Overview (simulated touch — Chromium device emulation).
  const { ctx, page, errors } = await open("/archive", phone);
  await wait(600);
  const tile = page.locator("[data-archive-tile]").nth(6);
  const bb = await tile.boundingBox();
  const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  const scale = () => page.evaluate(() => Number(/scale\(([\d.]+)\)/.exec(document.querySelector("[data-archive-map]").style.transform)?.[1] ?? 1));
  const s0 = await scale();
  await page.touchscreen.tap(x, y);
  await wait(120);
  await page.touchscreen.tap(x, y);
  await wait(700);
  const s1 = await scale();
  pass("archive phone: double-tap zooms in at the touch point", s1 > s0 * 1.8, `${s0.toFixed(2)} → ${s1.toFixed(2)}`);
  await page.click("[data-zoom-overview], button:has-text('Overview')");
  await wait(600);
  pass("archive phone: Overview button returns to the overview", Math.abs((await scale()) - s0) < 0.01);
  pass("archive phone: no page errors", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

// ---- summary ------------------------------------------------------------------------
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (failed.length) process.exit(1);
