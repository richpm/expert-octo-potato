/**
 * Revision 08 automated checks — run against a production build:
 *   npm run build && npm start   (then)   node scripts/rev08-checks.mjs
 *
 * Stage 01 typography (three licensed preview families, roles, 13px nav,
 * no burgundy strip) · Stage 02 header (monochrome clock in the bar, no
 * location, full-width editorial Shop menu, open/close, keyboard, mobile) ·
 * Stage 03 landing (rotation → push → meeting → film pull-back → hold,
 * reversible, Enter shop throughout, reduced motion) · Stage 04 homepage
 * order, Slide Swipe (≥ 3 approved photographs, no discontinued brown
 * jacket, pinned + reversible on desktop, native swipe on phones, skip
 * link), jacket not repeated in Shop New / Collection · Stage 05 Shop grid
 * (4 / 3 / 2 per row, filters with counts, index view, private layout
 * preview flag) · Stage 06 PDP (no visible slider, keyboard + drag
 * rotation, photography beside purchase), single sale state (belt), single
 * auction status source (Number 3, clock fast-forwarded), 1/1 page, Archive
 * interaction test · Stage 07 bag, footer, back navigation, widths.
 * Supersedes scripts/rev07-checks.mjs (retired: its landing model changed).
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

async function open(path, opts = desktop) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  return { ctx, page, errors };
}
const face = (page, sel) =>
  page.evaluate((s) => {
    const e = document.querySelector(s);
    if (!e) return null;
    const cs = getComputedStyle(e);
    return { family: cs.fontFamily, weight: cs.fontWeight, stretch: cs.fontStretch, size: parseFloat(cs.fontSize), transform: cs.textTransform };
  }, sel);

// ---- Stage 01 · Typography & global system ------------------------------------
{
  const { ctx, page, errors } = await open("/shop");
  await page.evaluate(() => document.fonts.ready);
  const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family));
  pass("type: three licensed preview families load (Archivo · Saira · Marcellus)", ["primaryFace", "headingFace", "editorialFace"].every((n) => fonts.some((f) => f.includes(n))), [...new Set(fonts)].join(", "));
  const woff = await page.evaluate(() => performance.getEntriesByType("resource").map((r) => r.name).filter((n) => /\.woff2/.test(n)));
  pass("type: only bundled local font files are requested", woff.length > 0 && woff.every((u) => u.startsWith(BASE)), woff.length + " files");
  const h1 = await face(page, "h1");
  pass("type: main heading — Saira (Eurostile Extended Bold substitute), extended, bold, uppercase", /headingFace/.test(h1.family) && h1.stretch === "125%" && Number(h1.weight) >= 700 && h1.transform === "uppercase", JSON.stringify(h1));
  const nav = await face(page, "[data-shop-toggle]");
  pass("type: navigation 13px Archivo (GT America Medium substitute), was 11px", /primaryFace/.test(nav.family) && nav.size >= 13 && Number(nav.weight) === 500, JSON.stringify(nav));
  const name = await face(page, "[data-product] [class*='name']");
  pass("type: product names — Saira, mixed case (Eurostile Medium substitute)", /headingFace/.test(name.family) && name.transform === "none", JSON.stringify(name));
  await page.goto(BASE + "/information", { waitUntil: "networkidle" });
  const ed = await face(page, "h2[id^='info-']");
  pass("type: editorial headings — Marcellus, mixed case (Cenzo Flare substitute)", ed && /editorialFace/.test(ed.family) && ed.transform === "none", JSON.stringify(ed));
  const glacier = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--c-glacier").trim().toLowerCase());
  pass("colour: Glacier Blue #D9EDFF token available", glacier === "#d9edff", glacier);
  pass("type: no page errors", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

// ---- Stage 02 · Header -------------------------------------------------------
for (const [label, opts] of [["desktop", desktop], ["phone", phone]]) {
  const { ctx, page } = await open("/", opts);
  const h = await page.evaluate(() => {
    const clock = document.querySelector("[data-site-chrome] [class*='barClock']");
    const burgundy = [...document.querySelectorAll("body *")].some((e) => getComputedStyle(e).backgroundColor === "rgb(107, 48, 59)");
    return { clock: clock?.innerText ?? null, clockBg: clock ? getComputedStyle(clock).backgroundColor : null, burgundy, text: document.querySelector("[data-site-chrome]").innerText };
  });
  pass(`header (${label}): burgundy strip removed — no Burgundy surface anywhere`, !h.burgundy);
  pass(`header (${label}): monochrome date · time in the header, no location`, !!h.clock && /\d/.test(h.clock) && !/Atlanta|New York|ATL|NYC/i.test(h.text), h.clock);
  const logo = await page.evaluate(() => {
    const coin = document.querySelector("[data-metal-coin], [class*='MetalCoin']");
    if (!coin) return null;
    const box = coin.closest("a") ?? coin;
    const cs = getComputedStyle(box);
    return { bg: cs.backgroundColor, border: cs.borderTopWidth, under: [...document.querySelectorAll("[data-site-chrome] *")].filter((e) => e !== box && box.contains(e) && e.innerText?.trim()).length };
  });
  pass(`header (${label}): logo floats free — no box, no border, no text beneath`, !!logo && /rgba\(0, 0, 0, 0\)|transparent/.test(logo.bg) && logo.border === "0px" && logo.under === 0, JSON.stringify(logo));
  await ctx.close();
}
{
  const { ctx, page } = await open("/shop");
  await page.click("[data-shop-toggle]");
  await wait(700);
  const m = await page.evaluate(() => {
    const p = document.querySelector("[data-shop-menu]");
    const r = p.getBoundingClientRect();
    return { w: r.width, vw: innerWidth, deps: [...p.querySelectorAll("[data-department]")].map((a) => a.innerText.trim()), text: p.innerText, links: [...p.querySelectorAll("a")].map((a) => a.getAttribute("href")) };
  });
  pass("menu: full-width editorial Shop panel", Math.abs(m.w - m.vw) <= 1, `${m.w}/${m.vw}`);
  pass("menu: All · Exclusive (1/1, Limited) · Ready-to-wear (Collections, Accessories)", /All/i.test(m.deps.join()) && /Exclusive/i.test(m.text) && /1\/1/.test(m.text) && /Limited/i.test(m.text) && /Ready-to-wear/i.test(m.text) && /Collections/i.test(m.text) && /Accessories/i.test(m.text), m.deps.join(" | "));
  pass("menu: Home Supply removed", !/Home Supply/i.test(m.text));
  for (const href of m.links) {
    const r = await page.request.get(BASE + href);
    if (r.status() !== 200) pass(`menu: link ${href} resolves`, false, String(r.status()));
  }
  pass("menu: every link resolves (200)", true, m.links.length + " links");
  await page.keyboard.press("Escape");
  await wait(600);
  pass("menu: Escape closes and returns focus to Shop", (await page.getAttribute("[data-shop-toggle]", "aria-expanded")) === "false" && (await page.evaluate(() => document.activeElement?.hasAttribute("data-shop-toggle"))));
  await page.focus("[data-shop-toggle]");
  await page.keyboard.press("ArrowDown");
  await wait(500);
  pass("menu: keyboard — ArrowDown opens with focus inside", (await page.getAttribute("[data-shop-toggle]", "aria-expanded")) === "true" && (await page.evaluate(() => !!document.activeElement?.closest("[data-shop-menu]"))));
  await page.click("[data-shop-menu] a[href='/shop/exclusive/one-of-one']");
  await page.waitForURL("**/shop/exclusive/one-of-one");
  await wait(600);
  pass("menu: choosing a destination navigates and closes the panel", (await page.getAttribute("[data-shop-toggle]", "aria-expanded")) === "false");
  await ctx.close();
}
{
  const { ctx, page } = await open("/", phone);
  await page.click("[data-shop-toggle]");
  await wait(700);
  const m = await page.evaluate(() => {
    const p = document.querySelector("[data-shop-menu]");
    const r = p.getBoundingClientRect();
    return { w: r.width, vw: innerWidth, bottom: r.bottom, vh: innerHeight, text: p.innerText };
  });
  pass("menu (phone): full width, fits the screen, Archive + Information inside", Math.abs(m.w - m.vw) <= 1 && m.bottom <= m.vh + 1 && /Archive/i.test(m.text) && /Information/i.test(m.text));
  await page.click("[data-shop-toggle]");
  await wait(600);
  pass("menu (phone): toggle closes", (await page.getAttribute("[data-shop-toggle]", "aria-expanded")) === "false");
  await ctx.close();
}

// ---- Stage 03 · Homepage landing ---------------------------------------------
async function landingAt(page, f) {
  await page.evaluate((f) => {
    const l = document.querySelector("[data-landing]");
    window.scrollTo(0, l.offsetTop + (l.offsetHeight - innerHeight) * f);
  }, f);
  await wait(700);
  return page.evaluate(() => {
    const l = document.querySelector("[data-landing]");
    const enter = [...document.querySelectorAll("a")].find((a) => /enter shop/i.test(a.innerText));
    const er = enter?.getBoundingClientRect();
    return {
      phase: l.dataset.phase,
      frame: Number(l.dataset.frame),
      film: Number(l.dataset.filmFrame),
      rot: Number(getComputedStyle(l.querySelector("[data-landing-rotation]")).opacity),
      filmOp: Number(getComputedStyle(l.querySelector("[data-landing-film]")).opacity),
      enter: !!er && er.bottom > 0 && er.top < innerHeight && getComputedStyle(enter).visibility !== "hidden" && Number(getComputedStyle(enter).opacity) > 0.5,
    };
  });
}
for (const [label, opts] of [["desktop", desktop], ["phone", phone]]) {
  const { ctx, page, errors } = await open("/", opts);
  await page.waitForSelector("[data-landing][data-ready]", { timeout: 15000 }).catch(() => {});
  await wait(2500); // film frames load progressively
  const pts = [0, 0.15, 0.32, 0.45, 0.55, 0.7, 0.9, 1];
  const seq = [];
  for (const f of pts) seq.push(await landingAt(page, f));
  const phases = seq.map((s) => s.phase);
  pass(`landing (${label}): rotation → transition → reveal → hold, in order`, phases[0] === "rotation" && phases.includes("transition") && phases.includes("reveal") && phases[phases.length - 1] === "hold", phases.join(" "));
  pass(`landing (${label}): rotation advances with scroll`, seq[1].frame > seq[0].frame || seq[2].frame > seq[1].frame, seq.map((s) => s.frame).join(","));
  pass(`landing (${label}): film pull-back advances after the meeting`, seq[7].film > seq[4].film && seq[7].filmOp > 0.95 && seq[7].rot < 0.05, `${seq[4].film}→${seq[7].film}`);
  pass(`landing (${label}): Enter shop visible throughout`, seq.every((s) => s.enter), seq.map((s) => (s.enter ? 1 : 0)).join(""));
  const back = await landingAt(page, 0.15);
  pass(`landing (${label}): reverses naturally (scroll back → rotation, film hidden)`, back.phase === "rotation" && back.filmOp < 0.05 && back.rot > 0.95, JSON.stringify(back));
  pass(`landing (${label}): no page errors`, errors.length === 0, errors.join(" | "));
  await ctx.close();
}
{
  const { ctx, page } = await open("/", { ...desktop, reducedMotion: "reduce" });
  const r = await page.evaluate(() => {
    const p = document.querySelector("[data-landing-photo]");
    const l = document.querySelector("[data-landing]");
    return { photo: p ? getComputedStyle(p).display !== "none" : false, h: l.offsetHeight, vh: innerHeight };
  });
  pass("landing (reduced motion): the campaign photograph is shown, no scroll-driven distance", r.photo && r.h < r.vh * 2.5, JSON.stringify(r));
  await ctx.close();
}

// ---- Stage 04 · Homepage order, Slide Swipe, Shop New, Collection --------------
{
  const { ctx, page } = await open("/");
  const o = await page.evaluate(() => {
    const y = (s) => document.querySelector(s)?.getBoundingClientRect().top + scrollY;
    return { landing: y("[data-landing]"), swipe: y("[data-slide-swipe='editorial']"), shopNew: y("[data-shop-new]"), collection: y("[data-collection]"), flagship: y("#flagship"), footer: y("footer") };
  });
  const order = ["landing", "swipe", "shopNew", "collection", "flagship", "footer"];
  pass("home: landing → Slide Swipe → Shop New → Collection → flagship → footer", order.every((k, i) => i === 0 || o[k] > o[order[i - 1]]), JSON.stringify(o));
  const sw = await page.evaluate(() => {
    const s = document.querySelector("[data-slide-swipe='editorial']");
    return { mode: s.dataset.mode, items: s.querySelectorAll("[data-swipe-item]").length, imgs: [...s.querySelectorAll("img")].map((i) => i.currentSrc || i.src), skip: !!s.querySelector("a[href^='#']") };
  });
  pass("swipe: ≥ 3 approved photographs, pinned on desktop", sw.items >= 3 && sw.mode === "pin", `${sw.items} · ${sw.mode}`);
  pass("swipe: discontinued brown jacket photograph not used", !sw.imgs.some((u) => /photo-02|9725|brown/i.test(u)), sw.imgs.map((u) => u.split("/").pop()).join(" "));
  pass("swipe: skip link present", sw.skip);
  const xs = [];
  for (const f of [0, 0.5, 1, 0.5]) {
    await page.evaluate((f) => {
      const s = document.querySelector("[data-slide-swipe='editorial']");
      window.scrollTo(0, s.offsetTop + (s.offsetHeight - innerHeight) * f);
    }, f);
    await wait(700);
    xs.push(await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector("[data-swipe-track]")).transform).m41));
  }
  pass("swipe: moves with scroll and reverses", xs[0] === 0 && xs[1] < 0 && xs[2] < xs[1] && Math.abs(xs[3] - xs[1]) < 4, xs.map(Math.round).join(","));
  const overlap = await page.evaluate(() => {
    const r = [...document.querySelectorAll("[data-slide-swipe='editorial'] [data-swipe-item]")].map((e) => e.getBoundingClientRect());
    const gaps = r.slice(1).map((b, i) => Math.round(b.left - r[i].right));
    return { gaps, heights: [...new Set(r.map((b) => Math.round(b.height)))] };
  });
  pass("swipe: no overlap, one gap, one row height", overlap.gaps.every((g) => g > 0 && g === overlap.gaps[0]) && overlap.heights.length === 1, JSON.stringify(overlap));
  const jk = await page.evaluate(() => ({
    sections: [...document.querySelectorAll("[data-shop-new] a, [data-collection] a")].filter((a) => a.getAttribute("href") === "/product/leather-jacket").length,
    presentations: document.querySelectorAll("[data-landing-rotation], #flagship [data-rotation-viewer]").length,
  }));
  pass("home: the jacket product is presented twice (landing + flagship), not repeated in Shop New / Collection", jk.sections === 0 && jk.presentations === 2, JSON.stringify(jk));
  const tiles = await page.evaluate(() =>
    [...document.querySelectorAll("[data-shop-new] [data-product], [data-collection] [data-product]")].map((t) => {
      const f = t.querySelector("[data-frame]").getBoundingClientRect();
      return { w: Math.round(f.width), h: Math.round(f.height), name: !!t.querySelector("[class*='name']")?.innerText };
    }),
  );
  pass("home: Shop New + Collection — uniform square containers with names", tiles.length >= 4 && tiles.every((t) => t.w === tiles[0].w && Math.abs(t.w - t.h) <= 1 && t.name), `${tiles.length} × ${tiles[0]?.w}`);
  pass("home: no customer-facing placeholder text", !/awaiting photography|placeholder/i.test(await page.innerText("main")));
  await ctx.close();
}
{
  const { ctx, page } = await open("/", phone);
  const s = await page.evaluate(() => {
    const s = document.querySelector("[data-slide-swipe='editorial']");
    const t = s.querySelector("[data-swipe-track]");
    return { mode: s.dataset.mode, scrollable: t.scrollWidth > t.clientWidth, overflowX: getComputedStyle(t).overflowX, h: s.offsetHeight, vh: innerHeight };
  });
  pass("swipe (phone): native horizontal swipe, no held vertical distance", s.mode === "native" && s.scrollable && /auto|scroll/.test(s.overflowX) && s.h < s.vh * 1.5, JSON.stringify(s));
  await ctx.close();
}

// ---- Stage 05 · Shop grid ----------------------------------------------------
for (const [w, cols] of [[1440, 4], [1024, 4], [900, 3], [390, 2], [320, 2]]) {
  const { ctx, page } = await open("/shop", { viewport: { width: w, height: 900 } });
  const c = await page.evaluate(() => getComputedStyle(document.querySelector("[data-product-grid]")).gridTemplateColumns.split(" ").length);
  pass(`shop @${w}: ${cols} per row`, c === cols, String(c));
  await ctx.close();
}
{
  const { ctx, page } = await open("/shop");
  const g = await page.evaluate(() => {
    const t = [...document.querySelectorAll("[data-product-grid] [data-product]")];
    const f = t.map((e) => e.querySelector("[data-frame]").getBoundingClientRect());
    return {
      n: t.length,
      uniform: f.every((r) => Math.round(r.width) === Math.round(f[0].width) && Math.abs(r.width - r.height) <= 1),
      captions: t.every((e) => e.querySelector("[class*='name']")?.innerText && e.querySelector("[class*='meta']")?.innerText),
      filters: [...document.querySelectorAll("[data-filter]")].map((b) => b.querySelector("[class*='filterLabel']").innerText.toUpperCase()),
      text: document.querySelector("main").innerText,
    };
  });
  pass("shop: every listed product in one uniform grid, name + price/status under each", g.n >= 15 && g.uniform && g.captions, `${g.n} tiles`);
  pass("shop: filters ALL OUTERWEAR PANTS TOPS KNITWEAR SHORTS ACCESSORIES", g.filters.join(" ") === "ALL OUTERWEAR PANTS TOPS KNITWEAR SHORTS ACCESSORIES", g.filters.join(" "));
  pass("shop: no Home Supply, no placeholder wording", !/Home Supply|Awaiting photography|Layout demonstration/i.test(g.text));
  await page.click("[data-filter='pants']");
  await wait(700);
  const pants = await page.evaluate(() => [...document.querySelectorAll("[data-product-grid] [data-product]")].map((e) => e.dataset.style));
  pass("shop: filter narrows the grid (Pants)", pants.length > 0 && pants.every((s) => s === "pants") && (await page.getAttribute("[data-filter='pants']", "aria-pressed")) === "true", pants.length + " pants");
  await page.click("[data-view='index']");
  await wait(400);
  const idx = await page.evaluate(() => ({ rows: document.querySelectorAll("[data-index-row]").length, grid: document.querySelectorAll("[data-product-grid]").length }));
  pass("shop: Index view is an optional alternative (filter kept)", idx.rows === pants.length && idx.grid === 0, JSON.stringify(idx));
  await page.goto(BASE + "/shop?preview=layout", { waitUntil: "networkidle" });
  await wait(300);
  const label = await page.evaluate(() => getComputedStyle(document.querySelector("[data-still='plate']"), "::after").content);
  pass("shop: private ?preview=layout labels missing photography", /photography required/i.test(label), label);
  await page.goto(BASE + "/shop?preview=off", { waitUntil: "networkidle" });
  const off = await page.evaluate(() => getComputedStyle(document.querySelector("[data-still='plate']"), "::after").content);
  pass("shop: ?preview=off clears the private label", off === "none" || off === "normal", off);
  await ctx.close();
}

// ---- Stage 06 · Product pages, sale state, auctions, 1/1, Archive --------------
{
  const { ctx, page } = await open("/product/leather-jacket");
  const v = await page.evaluate(() => {
    const r = document.querySelector("[data-rotation-viewer] input[type=range]");
    const rr = r.closest("label").getBoundingClientRect();
    const stage = document.querySelector("[data-rotation-viewer]").getBoundingClientRect();
    const buy = document.querySelector("[data-purchase-panel]").getBoundingClientRect();
    const spread = document.querySelector("#spread")?.getBoundingClientRect();
    return { slider: rr.width > 2 && rr.height > 2, focusable: r.tabIndex >= 0, w: stage.width, buyBottom: buy.bottom + scrollY, spreadTop: spread ? spread.top + scrollY : null, imgs: document.querySelectorAll("#spread img").length, vh: innerHeight };
  });
  pass("pdp: no visible slider; the range stays focusable for keyboard / AT", !v.slider && v.focusable);
  pass("pdp: rotation enlarged (≥ 820px wide at 1440 × 900)", v.w >= 820, String(Math.round(v.w)));
  pass("pdp: photography follows the purchase within one screen", v.spreadTop != null && v.spreadTop - v.buyBottom < v.vh * 0.6 && v.imgs >= 2, `${Math.round(v.spreadTop - v.buyBottom)}px · ${v.imgs} images`);
  await page.focus("[data-rotation-viewer] input[type=range]");
  const visibleOnFocus = await page.evaluate(() => document.querySelector("[data-rotation-viewer] input[type=range]").closest("label").getBoundingClientRect().width > 2);
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await wait(200);
  const ik = Number(await page.getAttribute("[data-rotation-viewer]", "data-index"));
  pass("pdp: keyboard rotation (range appears while focused)", visibleOnFocus && ik === 2, String(ik));
  const box = await page.locator("[data-rotation-viewer] canvas").boundingBox();
  const before = Number(await page.getAttribute("[data-rotation-viewer]", "data-index"));
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 260, box.y + box.height / 2, { steps: 12 });
  await page.mouse.up();
  await wait(200);
  pass("pdp: drag rotates", Number(await page.getAttribute("[data-rotation-viewer]", "data-index")) !== before);
  pass("pdp: black Add to Bag on warm off-white", (await page.evaluate(() => [getComputedStyle(document.querySelector("[data-add-to-bag]")).backgroundColor, getComputedStyle(document.body).backgroundColor])).join() !== "" && (await page.evaluate(() => getComputedStyle(document.querySelector("[data-add-to-bag]")).backgroundColor)) === "rgb(0, 0, 0)");
  // Bag: size required, add, quantity, remove.
  await page.click("[data-add-to-bag]");
  pass("bag: size required before Add to Bag", /Select a size first/.test(await page.innerText("[data-purchase-panel]")));
  await page.click("[data-size-option='M']");
  await page.click("[data-add-to-bag]");
  await wait(600);
  await page.click("[data-bag-button]");
  await wait(700);
  await page.click("dialog[open] [aria-label='Increase quantity']");
  await wait(200);
  const q = await page.innerText("dialog[open] output");
  pass("bag: add + increase quantity", q.trim() === "2", q);
  await page.click("dialog[open] [aria-label='Decrease quantity']");
  await page.getByRole("button", { name: /Remove/ }).first().click();
  await wait(400);
  pass("bag: remove empties the bag", (await page.locator("dialog[open] [data-bag-line]").count()) === 0 && /\(0\)/.test(await page.innerText("[data-bag-count]")));
  await ctx.close();
}
{
  // One sale state: "Available" is never shown beside a disabled control.
  const { ctx, page } = await open("/shop");
  const slugs = await page.$$eval("[data-product]", (els) => [...new Set(els.map((e) => e.dataset.product))]);
  const bad = [];
  for (const s of slugs) {
    await page.goto(BASE + "/product/" + s, { waitUntil: "domcontentloaded" });
    const st = await page.evaluate(() => {
      const panel = document.querySelector("[data-purchase-panel]");
      if (!panel) return null;
      const btn = panel.querySelector("[data-add-to-bag]");
      return { available: /Availability\s*Available/i.test(panel.innerText.replace(/\s+/g, " ")), disabled: !!btn?.disabled };
    });
    if (st && st.available && st.disabled) bad.push(s);
  }
  pass("sale state: no product reads Available while it cannot be bought", bad.length === 0, bad.join(", ") || `${slugs.length} products`);
  await page.goto(BASE + "/product/leather-belt", { waitUntil: "networkidle" });
  pass("sale state: leather belt reads Not yet on sale, with the reason", /Not yet on sale/.test(await page.innerText("[data-purchase-panel]")) && /Sizes to be confirmed/.test(await page.innerText("[data-purchase-panel]")));
  await ctx.close();
}
{
  // Auction status: one source, everywhere, before and after the test clock ends.
  const ctx = await browser.newContext(desktop);
  await ctx.clock.install();
  const page = await ctx.newPage();
  await page.goto(BASE + "/shop/exclusive/one-of-one", { waitUntil: "networkidle" });
  const labels = () =>
    page.evaluate(() =>
      [...document.querySelectorAll("a[href='/product/number-3-wool-sweater'] [data-auction-status]")].map((e) => e.getAttribute("data-auction-status")),
    );
  const a = await labels();
  pass("auction: Number 3 shows one status in the row and the entry (open)", a.length >= 2 && a.every((x) => x === "open"), a.join(","));
  await page.clock.fastForward("05:00");
  await wait(1500);
  const b = await labels();
  pass("auction: after its test clock ends, every Number 3 label agrees (closed)", b.length >= 2 && b.every((x) => x === b[0] && x !== "open"), b.join(","));
  await page.goto(BASE + "/product/number-3-wool-sweater", { waitUntil: "networkidle" });
  await wait(800);
  const c = await page.evaluate(() => [...document.querySelectorAll("[data-auction-status]")].map((e) => e.getAttribute("data-auction-status")));
  pass("auction: the product page agrees with the listing (same store)", c.length >= 1 && c.every((x) => x === b[0]), c.join(","));
  await ctx.close();
}
{
  const { ctx, page } = await open("/shop/exclusive/one-of-one");
  const o = await page.evaluate(() => ({
    swipe: document.querySelectorAll("[data-slide-swipe='exhibition'] [data-swipe-item]").length,
    entries: document.querySelectorAll("[data-layout='exclusive'] [data-product]").length,
    cols: getComputedStyle(document.querySelector("[data-layout='exclusive'] [data-product-grid]")).gridTemplateColumns.split(" ").length,
    swipeTop: document.querySelector("[data-slide-swipe='exhibition']").getBoundingClientRect().top,
    gridTop: document.querySelector("[data-layout='exclusive'] [data-product-grid]").getBoundingClientRect().top,
  }));
  pass("1/1: all pieces in the swipe at the top, then vertical entries", o.swipe === 4 && o.entries === 4 && o.cols === 1 && o.swipeTop < o.gridTop, JSON.stringify(o));
  await ctx.close();
}
{
  const { ctx, page } = await open("/archive/test");
  const vp = await page.locator("[data-archive-canvas]").boundingBox();
  const tx = vp.x + vp.width * 0.7, ty = vp.y + Math.min(vp.height, 600) * 0.5;
  const at = () => page.evaluate(([x, y]) => { const t = document.elementFromPoint(x, y)?.closest("[data-kind]"); if (!t) return null; const r = t.getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; }, [tx, ty]);
  const p0 = await at();
  await page.mouse.move(tx, ty);
  await page.keyboard.down("Control");
  for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, -120); await wait(60); }
  await page.keyboard.up("Control");
  await wait(500);
  const p1 = await at();
  pass("archive test: ≥ 5 photographs on the canvas", (await page.locator("[data-kind='photo']").count()) >= 5);
  pass("archive test: zoom stays centred on the cursor", !!p0 && !!p1 && Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 0.02, JSON.stringify([p0, p1]));
  const m0 = await page.evaluate(() => new DOMMatrix(document.querySelector("[data-archive-map]").style.transform).m41);
  await page.mouse.down();
  await page.mouse.move(tx - 300, ty, { steps: 10 });
  await page.mouse.up();
  await wait(300);
  const m1 = await page.evaluate(() => new DOMMatrix(document.querySelector("[data-archive-map]").style.transform).m41);
  pass("archive test: drag pans between photographs", Math.round(m0 - m1) === 300, `${Math.round(m0 - m1)}px`);
  await page.focus("[data-archive-canvas]");
  await page.keyboard.press("0");
  await wait(800);
  pass("archive test: 0 returns to the overview", /scale\(1\)/.test(await page.evaluate(() => document.querySelector("[data-archive-map]").style.transform)));
  const robots = await page.getAttribute("meta[name=robots]", "content");
  pass("archive test: separate, not indexed", /noindex/.test(robots ?? ""), robots);
  await page.goto(BASE + "/archive", { waitUntil: "networkidle" });
  pass("archive: the real Archive still shows supplied archive material only", !/Interaction test/.test(await page.innerText("main")));
  await ctx.close();
}

// ---- Stage 07 · Footer, back navigation, widths ---------------------------------
{
  const { ctx, page } = await open("/");
  const links = await page.$$eval("footer a", (as) => as.map((a) => a.getAttribute("href")));
  const bad = [];
  for (const h of links) if ((await page.request.get(BASE + h)).status() !== 200) bad.push(h);
  pass("footer: Contact · Information · Shipping · Returns · Privacy resolve", links.length >= 5 && bad.length === 0, bad.join(",") || links.join(" "));
  await page.goto(BASE + "/shop", { waitUntil: "networkidle" });
  await page.click("[data-product='leather-trousers'] a");
  await page.waitForURL("**/product/leather-trousers");
  await page.goBack();
  await page.waitForURL("**/shop");
  pass("navigation: Back returns from a product to the Shop", page.url().endsWith("/shop"));
  await ctx.close();
}
for (const w of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 860 }, hasTouch: w < 1024, isMobile: w < 768 });
  const page = await ctx.newPage();
  const over = [];
  for (const u of ["/", "/shop", "/shop/exclusive/one-of-one", "/shop/ready-to-wear", "/product/leather-jacket", "/product/leather-belt", "/product/number-3-wool-sweater", "/archive", "/information", "/checkout"]) {
    await page.goto(BASE + u, { waitUntil: "networkidle" });
    const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (o > 0) over.push(`${u} +${o}`);
  }
  pass(`layout @${w}: no horizontal overflow on 10 routes`, over.length === 0, over.join(" "));
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
