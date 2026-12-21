/**
 * Revision 06 automated checks — run against a production build:
 *   npm run build && npm start   (then)   node scripts/rev06-checks.mjs
 *
 * Homepage editorial build-out (stages, reversibility, shortcut), flagship
 * shop (drag / touch / keyboard rotation, size, Add to Bag), single jacket
 * presentation, Slide Swipe (desktop held + horizontal, mobile native),
 * Shop New, 1/1 exhibition, navigation revisions, Archive canvas (cursor
 * zoom, drag pan, keys, overview, pinch, page scroll), layout (no overflow,
 * no overlapping product imagery) and reduced motion.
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
const mobile = devices["iPhone 13"];
const android = devices["Pixel 7"];

async function open(path, opts = desktop) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  return { ctx, page, errors };
}
const op = (page, sel) => page.evaluate((s) => Number(getComputedStyle(document.querySelector(s)).opacity), sel);
async function scrollBuild(page, f) {
  await page.evaluate((f) => {
    const b = document.querySelector("[data-campaign-build]");
    // The sequence spans the hold minus its final stage-height, where the flagship rises.
    const stage = document.querySelector("[data-build-stage]").offsetHeight;
    window.scrollTo(0, b.offsetTop + (b.offsetHeight - innerHeight - stage) * f);
  }, f);
  await wait(700);
}

// ---- Homepage build-out ------------------------------------------------------
for (const [label, opts] of [["desktop", desktop], ["mobile", mobile]]) {
  const { ctx, page, errors } = await open("/", opts);
  await wait(500);
  const start = { orig: await op(page, "[data-piece='original']"), floor: await op(page, "[data-piece='floor']"), env: await op(page, "[data-environment]") };
  pass(`${label}: build starts unassembled (original hidden, environment not placed)`, start.orig === 0 && start.floor < 0.5 && start.env === 0, JSON.stringify(start));
  await scrollBuild(page, 0.3);
  const s1 = await page.evaluate(() => ({
    placed: ["floor", "shutter-wall", "brick-wall", "ceiling"].map((id) => Number(getComputedStyle(document.querySelector(`[data-piece='${id}']`)).opacity)),
    figure: Number(getComputedStyle(document.querySelector("[data-piece='figure']")).opacity),
  }));
  pass(`${label}: stage 1 — architecture assembled before the model`, s1.placed.every((o) => o > 0.95) && s1.figure < 0.05, JSON.stringify(s1));
  await scrollBuild(page, 0.64);
  const s2 = { figure: await op(page, "[data-piece='figure']"), orig: await op(page, "[data-piece='original']") };
  pass(`${label}: stage 2 — model in place, original composition resolved`, s2.figure > 0.95 && s2.orig > 0.95, JSON.stringify(s2));
  await scrollBuild(page, 0.8);
  const scale = await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector("[data-camera]")).transform).a);
  pass(`${label}: stage 3 — camera pushes toward the jacket`, scale > 1.1, scale.toFixed(2));
  await scrollBuild(page, 1);
  pass(`${label}: stage 3 ends in the jacket's product environment`, (await op(page, "[data-environment]")) > 0.95);
  // Seamless hand-off: when the colour completes, the rotation is already arriving (no empty field).
  const lead = await page.evaluate(() => document.querySelector("#flagship [data-rotation-viewer]").getBoundingClientRect().top / innerHeight);
  pass(`${label}: flagship rotation arrives as the build completes (no empty colour field)`, lead < 1.25, lead.toFixed(2));
  // Reverse.
  await scrollBuild(page, 0.3);
  const back = { orig: await op(page, "[data-piece='original']"), figure: await op(page, "[data-piece='figure']"), env: await op(page, "[data-environment]") };
  pass(`${label}: reverse scrolling reverses the sequence`, back.orig < 0.05 && back.figure < 0.05 && back.env === 0, JSON.stringify(back));
  await scrollBuild(page, 0);
  // Sticky hold: stage stays at the top of the screen during the sequence.
  await scrollBuild(page, 0.5);
  const top = await page.evaluate(() => document.querySelector("[data-build-stage]").getBoundingClientRect().top);
  pass(`${label}: scene is held in place while it builds`, Math.abs(top) < 1, String(top));
  // Shortcut.
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(400);
  await page.click("[data-build-shortcut]");
  await wait(800);
  const fl = await page.evaluate(() => document.getElementById("flagship").getBoundingClientRect().top);
  pass(`${label}: "Shop the jacket" skips straight to the flagship shop`, Math.abs(fl) < 4, String(Math.round(fl)));
  pass(`${label}: no script errors on the homepage`, errors.length === 0, errors.join(" | "));
  await ctx.close();
}

// ---- Flagship shop -----------------------------------------------------------
{
  const { ctx, page } = await open("/");
  await page.evaluate(() => document.getElementById("flagship").scrollIntoView());
  await wait(1500);
  const box = await page.locator("#flagship [data-rotation-stage]").boundingBox();
  pass("flagship: rotation shown large (≥ 45% of the viewport width)", box.width >= 1440 * 0.45, `${Math.round(box.width)}px`);
  pass("flagship: uses the 120-frame rotation (canvas), not a static image", (await page.locator("#flagship canvas[data-ready='true']").count()) === 1);
  const i0 = Number(await page.getAttribute("#flagship [data-rotation-viewer]", "data-index"));
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2, { steps: 12 });
  await page.mouse.up();
  await wait(300);
  const i1 = Number(await page.getAttribute("#flagship [data-rotation-viewer]", "data-index"));
  pass("flagship: horizontal drag rotates the jacket (desktop)", i1 !== i0 && (await page.getAttribute("#flagship [data-rotation-viewer]", "data-playing")) === "false", `${i0} → ${i1}`);
  await page.focus("#flagship input[type='range']");
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  const ik = Number(await page.getAttribute("#flagship [data-rotation-viewer]", "data-index"));
  pass("flagship: keyboard rotates (slider Home → ArrowRight ×2)", ik === 2, String(ik));
  const info = await page.innerText("[data-flagship-info]");
  pass("flagship: product information without invented price", /Leather jacket/i.test(info) && /Price to be confirmed/.test(info) && /demonstration sizes/.test(info));
  await page.click("[data-flagship-add]");
  pass("flagship: Add to Bag asks for a size first", /Select a size first/.test(await page.innerText("[data-flagship-info]")));
  const before = await page.innerText("[data-bag-toggle], [data-bag-count]").catch(() => "");
  await page.click("[data-flagship-size='M']");
  await page.click("[data-flagship-add]");
  await wait(500);
  const bag = await page.evaluate(() => JSON.parse(localStorage.getItem("donkor-prototype:bag:v1") ?? "{}"));
  pass("flagship: Add to Bag adds the selected size to the existing bag", bag.lines?.some((l) => l.slug === "leather-jacket" && l.size === "M"), `${before} → ${JSON.stringify(bag.lines?.map((l) => l.id))}`);
  pass("flagship: link to the full product page", (await page.getAttribute("[data-flagship-product-link]", "href")) === "/product/leather-jacket");
  await ctx.close();
}
{
  // Touch swipe on mobile (pointer events of type touch on the stage).
  const { ctx, page } = await open("/", android);
  await page.evaluate(() => document.getElementById("flagship").scrollIntoView());
  await wait(1500);
  const r = await page.evaluate(async () => {
    const stage = document.querySelector("#flagship [data-rotation-stage]");
    const v = document.querySelector("#flagship [data-rotation-viewer]");
    const b = stage.getBoundingClientRect();
    const i0 = v.dataset.index;
    const ev = (type, x) => stage.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: "touch", isPrimary: true, clientX: x, clientY: b.top + b.height / 2, button: 0, buttons: 1, bubbles: true }));
    ev("pointerdown", b.left + b.width * 0.25);
    for (let k = 1; k <= 10; k++) {
      ev("pointermove", b.left + b.width * (0.25 + k * 0.05));
      await new Promise((r) => setTimeout(r, 16));
    }
    ev("pointerup", b.left + b.width * 0.75);
    return { i0, i1: v.dataset.index, touchAction: getComputedStyle(stage).touchAction };
  });
  pass("flagship (mobile): horizontal swipe rotates; vertical page scroll kept (touch-action pan-y)", r.i0 !== r.i1 && r.touchAction === "pan-y", JSON.stringify(r));
  const sizes = await page.$$eval("#flagship [data-flagship-size] + span", (els) => els.map((e) => Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height)));
  const add = await page.locator("[data-flagship-add]").boundingBox();
  pass("flagship (mobile): touch-friendly size and Add to Bag controls (≥ 44px)", sizes.every((s) => s >= 44) && add.height >= 44, `${sizes.join(",")} / ${Math.round(add.height)}`);
  await ctx.close();
}

// ---- One jacket presentation on the homepage ---------------------------------
{
  const { ctx, page } = await open("/");
  const r = await page.evaluate(() => {
    const inside = (el) => el.closest("[data-campaign-build], [data-flagship]");
    const jacketMedia = [...document.querySelectorAll("img, canvas, video")].filter((e) => !inside(e) && /jacket-001|campaign-photo-01|campaign-film-02/.test(e.currentSrc || e.src || ""));
    const jacketLinks = [...document.querySelectorAll("a[href='/product/leather-jacket']")].filter((a) => !inside(a) && !a.closest("header, footer, [data-bag-panel]"));
    return { media: jacketMedia.length, links: jacketLinks.length, film: document.querySelectorAll("main video").length, supply: !!document.querySelector("[data-home-supply]") };
  });
  pass("homepage: the flagship jacket appears only in the build-out and the flagship shop", r.media === 0 && r.links === 0, JSON.stringify(r));
  pass("homepage: standalone campaign film replaced by the build-out", r.film === 0);
  pass("homepage: Home Supply removed", !r.supply);
  const cards = await page.$$eval("[data-shop-new] [data-product-card]", (els) => els.map((e) => e.getAttribute("href")));
  pass("Shop New: other garments, each a link to its product page", cards.length === 4 && cards.every((h) => /^\/product\//.test(h) && h !== "/product/leather-jacket"), cards.join(","));
  // Interactive affordance.
  const card = page.locator("[data-shop-new] [data-product-card]").first();
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  await wait(300);
  const lift = await card.evaluate((a) => getComputedStyle(a.firstElementChild).translate);
  pass("Shop New: cards respond to hover (lift + outline)", lift !== "none" && lift !== "0px", lift);
  await ctx.close();
}

// ---- Slide Swipe — homepage --------------------------------------------------
{
  const { ctx, page } = await open("/");
  const g = await page.evaluate(() => {
    const s = document.querySelector("[data-slide-swipe='editorial']");
    return { mode: s.dataset.mode, top: s.offsetTop, h: s.offsetHeight, prev: s.previousElementSibling?.hasAttribute("data-flagship"), next: s.nextElementSibling?.hasAttribute("data-shop-new") };
  });
  pass("Slide Swipe sits between the flagship shop and Shop New", g.prev && g.next);
  pass("Slide Swipe (desktop): held section", g.mode === "pin" && g.h > 900 + 200, JSON.stringify(g));
  const at = async (f) => {
    await page.evaluate(([t, h, f]) => window.scrollTo(0, t + (h - innerHeight) * f), [g.top, g.h, f]);
    await wait(600);
    return page.evaluate(() => {
      const t = document.querySelector("[data-slide-swipe='editorial'] [data-swipe-track]");
      const v = document.querySelector("[data-slide-swipe='editorial'] [data-swipe-viewport]");
      return { x: new DOMMatrix(getComputedStyle(t).transform).e, vTop: v.getBoundingClientRect().top, lastRight: t.lastElementChild.getBoundingClientRect().right };
    });
  };
  const a0 = await at(0);
  const a5 = await at(0.5);
  const a1 = await at(1);
  pass("Slide Swipe: vertical scroll moves the photographs horizontally", a0.x === 0 && a5.x < -50 && a1.x < a5.x && Math.abs(a5.vTop) < 1, `${a0.x} → ${Math.round(a5.x)} → ${Math.round(a1.x)}`);
  pass("Slide Swipe: the final photograph is reached at the end of the hold", a1.lastRight <= 1440 + 1 && a1.lastRight > 1300, String(Math.round(a1.lastRight)));
  await page.evaluate(([t, h]) => window.scrollTo(0, t + h + 200), [g.top, g.h]);
  await wait(500);
  const after = await page.evaluate(() => document.querySelector("[data-slide-swipe='editorial'] [data-swipe-viewport]").getBoundingClientRect().bottom);
  pass("Slide Swipe: vertical scrolling resumes after the final photograph", after < 900);
  const r5 = await at(0.5);
  const r0 = await at(0);
  pass("Slide Swipe: reverses smoothly when scrolling back", Math.abs(r5.x - a5.x) < 2 && r0.x === 0, `${Math.round(r5.x)}, ${r0.x}`);
  const ov = await page.evaluate(() => {
    const rs = [...document.querySelectorAll("[data-slide-swipe='editorial'] [data-swipe-item]")].map((e) => e.getBoundingClientRect());
    const gaps = rs.slice(1).map((r, i) => Math.round(r.left - rs[i].right));
    return { heights: [...new Set(rs.map((r) => Math.round(r.height)))], gaps: [...new Set(gaps)] };
  });
  pass("Slide Swipe: one row height, one gap, no overlap", ov.heights.length === 1 && ov.gaps.length === 1 && ov.gaps[0] > 0, JSON.stringify(ov));
  const jacket = await page.$$eval("[data-slide-swipe='editorial'] img", (els) => els.filter((e) => /jacket-001|campaign-photo-01|campaign-film-02/.test(e.src)).length);
  pass("Slide Swipe: no flagship jacket imagery", jacket === 0);
  await ctx.close();
}
{
  const { ctx, page } = await open("/", mobile);
  await page.evaluate(() => document.querySelector("[data-slide-swipe='editorial']").scrollIntoView());
  await wait(400);
  const r = await page.evaluate(() => {
    const s = document.querySelector("[data-slide-swipe='editorial']");
    const t = s.querySelector("[data-swipe-track]");
    const y = window.scrollY;
    t.scrollLeft = 300;
    return { mode: s.dataset.mode, scrollable: t.scrollWidth > t.clientWidth, left: t.scrollLeft, snap: getComputedStyle(t).scrollSnapType, y, y2: window.scrollY, h: s.offsetHeight };
  });
  pass("Slide Swipe (mobile): native horizontal swipe, page scroll untouched", r.mode === "native" && r.scrollable && r.left > 0 && r.y === r.y2 && r.h < 844, JSON.stringify(r));
  await ctx.close();
}

// ---- Slide Swipe — 1/1 -------------------------------------------------------
{
  const { ctx, page } = await open("/shop/exclusive/one-of-one");
  const r = await page.evaluate(() => {
    const s = document.querySelector("[data-slide-swipe='exhibition']");
    const links = [...s.querySelectorAll("[data-swipe-link]")].map((a) => a.getAttribute("href"));
    const below = [...document.querySelectorAll("[data-shop-view] [data-edition-group] li, [data-shop-view] ul[aria-label] > li")].filter((li) => !s.contains(li)).length;
    return { mode: s.dataset.mode, links, below, first: s === document.querySelector("[data-shop-view] header").nextElementSibling };
  });
  pass("1/1: exhibition row at the top of the page, above the presentations", r.first && r.below >= 4, JSON.stringify({ below: r.below }));
  pass("1/1: every One-of-One piece, each linking to its product", r.links.length === 4 && ["wool-turtleneck-sweater", "number-3-wool-sweater", "wool-yarn-shorts", "waxed-denim-cropped-jacket"].every((s) => r.links.includes(`/product/${s}`)), r.links.join(","));
  pass("1/1: shares the Slide Swipe behaviour (held on desktop)", r.mode === "pin");
  const g = await page.evaluate(() => { const s = document.querySelector("[data-slide-swipe='exhibition']"); return { top: s.getBoundingClientRect().top + scrollY, h: s.offsetHeight }; });
  await page.evaluate(([t, h]) => window.scrollTo(0, t + h - innerHeight), [g.top, g.h]);
  await wait(600);
  const x = await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector("[data-slide-swipe='exhibition'] [data-swipe-track]")).transform).e);
  pass("1/1: scrolls through the complete collection horizontally", x < 0, String(Math.round(x)));
  // Keyboard: focusing the last item brings it into view.
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(300);
  await page.focus("[data-slide-swipe='exhibition'] [data-swipe-item]:last-child a");
  await wait(400);
  const lr = await page.evaluate(() => document.querySelector("[data-slide-swipe='exhibition'] [data-swipe-item]:last-child").getBoundingClientRect());
  pass("1/1: keyboard focus brings an item into view", lr.left >= 0 && lr.right <= 1440, `${Math.round(lr.left)}–${Math.round(lr.right)}`);
  const other = await Promise.all(["/shop", "/shop/exclusive", "/shop/ready-to-wear", "/archive"].map(async (u) => {
    const p2 = await ctx.newPage();
    await p2.goto(BASE + u, { waitUntil: "domcontentloaded" });
    const n = await p2.locator("[data-slide-swipe]").count();
    await p2.close();
    return n;
  }));
  pass("Slide Swipe not added to unrelated pages", other.every((n) => n === 0), other.join(","));
  await ctx.close();
}
{
  const { ctx, page } = await open("/shop/exclusive/one-of-one", mobile);
  const mode = await page.getAttribute("[data-slide-swipe='exhibition']", "data-mode");
  pass("1/1 (mobile): native horizontal swipe", mode === "native");
  await ctx.close();
}

// ---- Navigation --------------------------------------------------------------
{
  const { ctx, page } = await open("/");
  await wait(1200);
  const clock = await page.innerText("[data-studio-clock]");
  pass("header strip: date and time, no 'Atlanta, GA'", /\d{4}/.test(clock) && /\d{2}:\d{2}:\d{2}/.test(clock) && !/Atlanta/i.test(clock), clock.replace(/\n/g, " "));
  const t1 = await page.innerText("[data-clock-time]");
  await wait(1100);
  const t2 = await page.innerText("[data-clock-time]");
  pass("header strip: the clock still ticks", t1 !== t2, `${t1} → ${t2}`);
  await page.hover("[data-shop-toggle]");
  await wait(400);
  const items = await page.$$eval("[data-shop-menu] nav a", (els) => els.map((a) => a.textContent.trim().toUpperCase()));
  pass("Shop dropdown: Accessories beneath Ready-to-wear; no Home Supply", items.join(",") === "ALL,EXCLUSIVE,1/1,LIMITED,READY-TO-WEAR,COLLECTIONS,ACCESSORIES", items.join(","));
  await page.click("[data-shop-menu] a[href='/shop/ready-to-wear/accessories']");
  await page.waitForURL("**/accessories");
  await wait(500);
  const acc = await page.$$eval("[data-shop-view] [data-product-card], [data-shop-view] li a[href^='/product/']", (els) => [...new Set(els.map((a) => a.getAttribute("href")))]);
  pass("Accessories view lists the accessories", acc.includes("/product/wool-shimmer-scarf") && acc.includes("/product/leather-belt") && acc.every((h) => /scarf|belt/.test(h)), acc.join(","));
  await ctx.close();
}
{
  const { ctx, page } = await open("/shop/ready-to-wear");
  await page.click("[data-filter='accessories']");
  await wait(300);
  const acc = await page.$$eval("[data-shop-view] li a[href^='/product/']", (els) => [...new Set(els.map((a) => a.getAttribute("href")))]);
  pass("Ready-to-wear: existing Accessories filter preserved", acc.length >= 2 && acc.every((h) => /scarf|belt/.test(h)), acc.join(","));
  await page.goto(BASE + "/shop", { waitUntil: "networkidle" });
  const all = await page.evaluate(() => ({ home: !!document.querySelector("[data-filter='home']"), bowl: !!document.querySelector("a[href='/product/dog-bowl-set']") }));
  pass("Shop All: Home Supply filter and products withheld", !all.home && !all.bowl, JSON.stringify(all));
  const r = await page.goto(BASE + "/shop/supply/home", { waitUntil: "networkidle" });
  pass("Home Supply route, record and assets preserved", r.status() === 200 && (await page.locator("a[href='/product/dog-bowl-set']").count()) > 0);
  await ctx.close();
}

// ---- Archive canvas ----------------------------------------------------------
{
  const { ctx, page } = await open("/archive");
  await wait(500);
  const cam = () => page.evaluate(() => {
    const m = document.querySelector("[data-archive-map]");
    const t = new DOMMatrix(getComputedStyle(m).transform);
    return { s: t.a, x: t.e, y: t.f, zoom: Number(m.dataset.zoom) };
  });
  const view = await page.locator("[data-archive-canvas]").boundingBox();
  const c0 = await cam();
  // A point under the cursor stays fixed while zooming toward it.
  const px = view.x + view.width * 0.7;
  const py = view.y + view.height * 0.3;
  const mapPoint = (c) => ({ x: (px - view.x - c.x) / c.s, y: (py - view.y - c.y) / c.s });
  const before = mapPoint(c0);
  await page.mouse.move(px, py);
  await page.keyboard.down("Control");
  for (let k = 0; k < 4; k++) await page.mouse.wheel(0, -60);
  await page.keyboard.up("Control");
  await wait(200);
  const c1 = await cam();
  const after = mapPoint(c1);
  pass("Archive: Ctrl/pinch + wheel zooms toward the cursor", c1.zoom > 1.5 && Math.hypot(after.x - before.x, after.y - before.y) < 2, `zoom ${c1.zoom}, drift ${Math.hypot(after.x - before.x, after.y - before.y).toFixed(2)}px`);
  // Drag pans in both directions.
  await page.mouse.move(view.x + view.width / 2, view.y + view.height / 2);
  await page.mouse.down();
  await page.mouse.move(view.x + view.width / 2 + 160, view.y + view.height / 2 + 90, { steps: 10 });
  await page.mouse.up();
  const c2 = await cam();
  pass("Archive: click-and-drag pans horizontally and vertically while zoomed", Math.abs(c2.x - c1.x) > 50 && Math.abs(c2.y - c1.y) > 20 && c2.s === c1.s, `${Math.round(c2.x - c1.x)}, ${Math.round(c2.y - c1.y)}`);
  await page.focus("[data-archive-canvas]");
  await page.keyboard.press("ArrowLeft");
  await wait(600);
  const c3 = await cam();
  pass("Archive: arrow keys move between photographs without resetting the zoom", c3.s === c2.s && c3.x !== c2.x);
  // Plain wheel scrolls the page.
  const y0 = await page.evaluate(() => scrollY);
  await page.mouse.move(view.x + view.width / 2, view.y + view.height / 2);
  await page.mouse.wheel(0, 300);
  await wait(900);
  const y1 = await page.evaluate(() => scrollY);
  pass("Archive: normal page scrolling stays available over the canvas", y1 > y0 && (await cam()).s === c3.s, `${y0} → ${y1}`);
  await page.click("[data-zoom-overview]");
  await wait(700);
  const c4 = await cam();
  pass("Archive: Overview returns to the whole Archive", Math.abs(c4.zoom - 1) < 0.01 && Math.abs(c4.s - c0.s) < 0.001);
  await page.click("[data-zoom-in]");
  await wait(700);
  pass("Archive: existing + / − controls kept", (await cam()).zoom > 1.4);
  await page.focus("[data-archive-canvas]");
  await page.keyboard.press("0");
  await wait(700);
  pass("Archive: key 0 returns to the overview", Math.abs((await cam()).zoom - 1) < 0.01);
  await page.dblclick("[data-archive-tile='brown-textured-jacket']");
  await wait(700);
  pass("Archive: double-click zooms into a photograph", (await cam()).zoom > 1.9);
  const g = await page.evaluate(() => ({ brown: !!document.querySelector("[data-archive-tile='brown-textured-jacket'] img"), groups: [...document.querySelectorAll("[data-archive-grid] h2")].map((h) => h.textContent), tags: document.querySelectorAll("[data-location-tag]").length, vp: document.querySelector("meta[name=viewport]").content }));
  pass("Archive: imagery, grouping and verified-only location tags preserved", g.brown && g.groups.join(",") === "Undated" && g.tags === 0);
  pass("Archive: page zoom not disabled globally", !/user-scalable=no|maximum-scale=1/.test(g.vp));
  await ctx.close();
}
{
  // Pinch on touch (synthetic two-pointer gesture).
  const { ctx, page } = await open("/archive", android);
  await wait(500);
  const r = await page.evaluate(async () => {
    const v = document.querySelector("[data-archive-canvas]");
    const m = document.querySelector("[data-archive-map]");
    const b = v.getBoundingClientRect();
    const cx = b.left + b.width / 2;
    const cy = b.top + b.height / 2;
    const ev = (type, id, x, y) => v.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: "touch", clientX: x, clientY: y, bubbles: true, buttons: 1 }));
    ev("pointerdown", 1, cx - 20, cy);
    ev("pointerdown", 2, cx + 20, cy);
    for (let k = 1; k <= 10; k++) {
      ev("pointermove", 1, cx - 20 - k * 8, cy);
      ev("pointermove", 2, cx + 20 + k * 8, cy);
      await new Promise((r) => setTimeout(r, 16));
    }
    ev("pointerup", 1, cx - 100, cy);
    ev("pointerup", 2, cx + 100, cy);
    const z = Number(m.dataset.zoom);
    const ta = getComputedStyle(v).touchAction;
    // One finger now pans.
    const t0 = new DOMMatrix(getComputedStyle(m).transform);
    ev("pointerdown", 3, cx, cy);
    for (let k = 1; k <= 8; k++) {
      ev("pointermove", 3, cx + k * 10, cy + k * 6);
      await new Promise((r) => setTimeout(r, 16));
    }
    ev("pointerup", 3, cx + 80, cy + 48);
    const t1 = new DOMMatrix(getComputedStyle(m).transform);
    return { z, ta, dx: t1.e - t0.e, dy: t1.f - t0.f, before: "pan-y" };
  });
  pass("Archive (mobile): pinch zooms at the touch focal point", r.z > 2, String(r.z));
  pass("Archive (mobile): one-finger pan while zoomed", Math.abs(r.dx) > 20 && Math.abs(r.dy) > 10 && r.ta === "none", JSON.stringify(r));
  await ctx.close();
}

// ---- Layout: overflow, overlapping imagery ------------------------------------
for (const [label, opts] of [["320", { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true }], ["iPhone 13", mobile], ["Pixel 7", android], ["iPad", devices["iPad (gen 7)"]], ["1024", { viewport: { width: 1024, height: 768 } }], ["1440", desktop]]) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const bad = [];
  for (const u of ["/", "/shop", "/shop/exclusive/one-of-one", "/shop/ready-to-wear", "/shop/ready-to-wear/accessories", "/archive", "/product/leather-jacket"]) {
    await page.goto(BASE + u, { waitUntil: "networkidle" });
    const r = await page.evaluate(async () => {
      const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      // Product / gallery imagery outside the deliberate build-out layers.
      const boxes = [...document.querySelectorAll("[data-product-card] > :first-child, [data-swipe-item], [data-spread-slot], [data-shop-view] [data-frame], [data-flagship] [data-rotation-stage]")]
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.width > 0);
      let overlaps = 0;
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i], b = boxes[j];
          const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (w > 1 && h > 1 && !(Math.abs(a.left - b.left) < 1 && Math.abs(a.top - b.top) < 1)) overlaps++;
        }
      return { over, overlaps };
    });
    if (r.over > 0 || r.overlaps > 0) bad.push(`${u}: overflow ${r.over}, overlaps ${r.overlaps}`);
  }
  pass(`${label}: no horizontal page overflow, no overlapping product imagery`, bad.length === 0, bad.join(" | "));
  await ctx.close();
}

// ---- Layout stability on load -----------------------------------------------
for (const [label, opts] of [["desktop", desktop], ["mobile", android]]) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__cls += e.value))).observe({ type: "layout-shift", buffered: true });
  });
  const res = [];
  for (const u of ["/", "/shop/exclusive/one-of-one", "/archive", "/product/leather-jacket"]) {
    await page.goto(BASE + u, { waitUntil: "networkidle" });
    await wait(800);
    res.push([u, await page.evaluate(() => window.__cls)]);
  }
  pass(`${label}: no unnecessary layout shifts on load (CLS < 0.1)`, res.every(([, c]) => c < 0.1), res.map(([u, c]) => `${u} ${c.toFixed(3)}`).join(", "));
  await ctx.close();
}

// ---- Reduced motion ------------------------------------------------------------
{
  const { ctx, page } = await open("/", { ...desktop, reducedMotion: "reduce" });
  await wait(400);
  const r = await page.evaluate(() => ({
    h: document.querySelector("[data-campaign-build]").offsetHeight,
    orig: getComputedStyle(document.querySelector("[data-piece='original']")).opacity,
    pieces: [...document.querySelectorAll("[data-piece]:not([data-piece='original'])")].every((e) => getComputedStyle(e).display === "none"),
    swipe: document.querySelector("[data-slide-swipe]").dataset.mode,
    playing: document.querySelector("#flagship [data-rotation-viewer]").dataset.playing,
  }));
  pass("reduced motion: complete campaign photograph, no held sequence", r.h < 1000 && r.orig === "1" && r.pieces, JSON.stringify(r));
  pass("reduced motion: Slide Swipe becomes a native row; rotation does not autoplay", r.swipe === "native" && r.playing === "false");
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\nRevision 06: ${results.length - failed.length}/${results.length} passed`);
if (failed.length) process.exitCode = 1;
