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
  const data = await page.evaluate(() => [...document.querySelectorAll("[data-archive-tile]")].map((t) => t.querySelector("[data-location-tag], [data-archive-label]")?.textContent ?? ""));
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
  const tag = await tile.locator("[data-location-tag], [data-archive-label]").evaluate((e) => ({ o: Number(getComputedStyle(e).opacity), t: e.textContent, w: e.scrollWidth - e.clientWidth }));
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
  const tagH = await page.locator(`[data-archive-tile="${id2}"] [data-archive-label], [data-archive-tile="${id2}"] [data-location-tag]`).evaluate((e) => e.getBoundingClientRect().height);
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

// ---- §03 / §06 · Homepage rebalance ---------------------------------------------
{
  const { ctx, page, errors } = await open("/");
  const h = await page.evaluate(() => {
    const order = ["[data-landing-rotation]", "[data-home-swipe]", "[data-shop-new]", "[data-collection]", "#flagship", "[data-home-explore]", "#site-footer"].map((s) => {
      const e = document.querySelector(s);
      return e ? e.getBoundingClientRect().top + scrollY : -1;
    });
    const leatherIn = (sel) => [...document.querySelectorAll(`${sel} [data-product], ${sel} [data-swipe-item]`)].map((e) => e.dataset.product || e.dataset.swipeItem).filter((x) => /^leather-(jacket|trousers)$|^(leather-profile|film)/.test(x));
    const swipe = [...document.querySelectorAll("[data-home-swipe] [data-swipe-item]")].map((e) => e.dataset.swipeItem);
    return {
      order,
      swipe,
      swipeImgs: [...document.querySelectorAll("[data-home-swipe] img")].map((i) => i.getAttribute("src")),
      leather: [...leatherIn("[data-home-swipe]"), ...leatherIn("[data-shop-new]"), ...leatherIn("[data-collection]")],
      jacketViews: document.querySelectorAll("[data-landing-rotation], #flagship [data-rotation-viewer]").length,
      enter: !!document.querySelector('a[href="/shop"]'),
      explore: [...document.querySelectorAll("[data-explore-route]")].map((a) => a.getAttribute("href")),
      heads: [...document.querySelectorAll("[data-shop-new] h2, [data-collection] h2")].map((e) => getComputedStyle(e).fontFamily + "|" + getComputedStyle(e).fontSize),
    };
  });
  pass("home: order — entrance → Slide Swipe → Shop New → Collection → flagship → exploration → footer", h.order.every((v, i, a) => v >= 0 && (i === 0 || v > a[i - 1])), h.order.map(Math.round).join(" < "));
  pass("home: the jacket appears only in the entrance and the flagship", h.jacketViews === 2 && h.leather.length === 0, h.leather.join(","));
  pass("home: Slide Swipe introduces a different garment in every frame (≥ 5, no repeats, no leather campaign)", h.swipe.length >= 5 && new Set(h.swipe).size === h.swipe.length && h.swipeImgs.every((s) => !/campaign/.test(s)), h.swipe.join(", "));
  pass("home: Shop New and Collection share one heading system", h.heads.length === 2 && h.heads[0] === h.heads[1], h.heads.join(" / "));
  pass("home: closing exploration links Archive · 1/1 · Information", ["/archive", "/shop/exclusive/one-of-one", "/information"].every((x) => h.explore.includes(x)));
  pass("home: direct route to shop", h.enter);
  const land = await page.evaluate(() => document.querySelector("[data-landing-rotation]").closest("section, [data-phase]").getBoundingClientRect().height / innerHeight);
  pass("home: shorter entrance (≤ 4.3 screens desktop)", land <= 4.3, land.toFixed(2) + " screens");
  pass("home: no page errors", errors.length === 0, errors.join(" | "));
  await ctx.close();
}
{
  const { ctx, page } = await open("/", phone);
  const land = await page.evaluate(() => document.querySelector("[data-landing-rotation]").closest("section, [data-phase]").getBoundingClientRect().height / innerHeight);
  pass("home phone: lighter entrance (≤ 3.2 screens)", land <= 3.2, land.toFixed(2));
  pass("home phone: no horizontal overflow", (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  await ctx.close();
}

// ---- §07 · Typography comparison -------------------------------------------------
{
  const { ctx, page } = await open("/shop?type=b");
  await page.evaluate(() => document.fonts.ready);
  const b = await page.evaluate(() => ({ h1: getComputedStyle(document.querySelector("h1")).fontFamily, flag: document.documentElement.dataset.type }));
  await page.goto(BASE + "/shop?type=a", { waitUntil: "networkidle" });
  const a = await page.evaluate(() => ({ h1: getComputedStyle(document.querySelector("h1")).fontFamily, flag: document.documentElement.dataset.type ?? null }));
  pass("type: ?type=b sets System B (Archivo only); ?type=a returns to System A (Saira)", b.flag === "b" && /primaryFace/.test(b.h1) && !/headingFace/.test(b.h1) && a.flag === null && /headingFace/.test(a.h1), `${b.h1} | ${a.h1}`);
  await ctx.close();
}

// ---- §04 / §10 / §11 · Shop ---------------------------------------------------------
{
  const { ctx, page, errors } = await open("/shop");
  const g = await page.evaluate(() => {
    const grid = document.querySelector("[data-product-grid]");
    const tiles = [...grid.children];
    const cs = (e) => getComputedStyle(e);
    const r = tiles.map((t) => t.getBoundingClientRect());
    const perRow = r.filter((x) => Math.round(x.top) === Math.round(r[0].top)).length;
    return {
      perRow,
      gap: cs(grid).columnGap,
      gridBorders: [cs(grid).borderTopWidth, cs(grid).borderLeftWidth, cs(grid).borderRightWidth],
      tileBorders: [cs(tiles[0]).borderTopWidth, cs(tiles[0]).borderLeftWidth, cs(tiles[0]).borderRightWidth, cs(tiles[0]).borderBottomWidth],
      radius: cs(tiles[0]).borderRadius,
      shadow: cs(tiles[0]).boxShadow,
      captionTops: [...new Set(tiles.slice(0, perRow).map((t) => Math.round(t.querySelector("[data-frame]").getBoundingClientRect().bottom)))].length,
      nav: [...document.querySelectorAll("[data-shop-nav] a")].map((a) => a.textContent.trim().replace(/\s+\d+$/, "")),
      count: document.querySelector("[data-product-count]")?.dataset.productCount,
      n: tiles.length,
    };
  });
  pass("shop: 4 per row on desktop", g.perRow === 4);
  pass("shop: continuous hairline grid — single 1px lines, no doubled borders, no cards/shadows/rounding", g.gap === "0px" && g.gridBorders.join() === "1px,1px,0px" && g.tileBorders.join() === "0px,0px,1px,1px" && g.radius === "0px" && g.shadow === "none", JSON.stringify(g));
  pass("shop: product information aligned across a row", g.captionTops === 1);
  pass("shop: secondary category navigation (All · 1/1 · Limited · Ready-to-wear · Collections · Accessories · Saved), no Home Supply", ["All", "1/1", "Limited", "Ready-to-wear", "Collections", "Accessories", "Saved"].every((x) => g.nav.includes(x)) && !g.nav.some((x) => /Supply/.test(x)), g.nav.join(" · "));
  pass("shop: product count shown", Number(g.count) === g.n, g.count);
  // quick type filter updates count
  await page.click('[data-filter="knitwear"]');
  await wait(400);
  const c1 = await page.evaluate(() => [document.querySelector("[data-product-count]").dataset.productCount, document.querySelectorAll("[data-product-grid] > li").length]);
  pass("shop: product count updates with filters", Number(c1[0]) === c1[1] && c1[1] < g.n, c1.join(" = "));
  await page.click('[data-filter="all"]');
  // drawer
  await page.click('[data-filter-open="inline"]');
  await wait(500);
  const facets = await page.evaluate(() => [...document.querySelectorAll("[data-filter-drawer] [data-facet]")].map((f) => f.dataset.facet));
  pass("filter drawer: only facets backed by data (category, type, availability, collection — no size/colour)", ["category", "type", "availability"].every((f) => facets.includes(f)) && !facets.some((f) => /size|colou?r/.test(f)), facets.join(", "));
  await page.click('[data-facet="availability"] [data-facet-option="Coming soon"]');
  await wait(300);
  const apply = await page.locator("[data-filter-apply]").textContent();
  await page.click("[data-filter-apply]");
  await wait(600);
  const c2 = await page.evaluate(() => [...document.querySelectorAll("[data-product-grid] > li")].map((l) => l.dataset.status));
  pass("filter drawer: availability filter applies, button states the result count", c2.length > 0 && c2.every((s) => s === "coming-soon") && apply.includes(String(c2.length)), `${apply} → ${c2.length}`);
  await page.click('[data-filter-open="inline"]');
  await wait(400);
  await page.click("[data-filter-clear]");
  await page.click("[data-filter-apply]");
  await wait(500);
  // floating filter
  const fBefore = await page.locator('[data-filter-open="floating"]').getAttribute("data-show");
  await page.evaluate(() => scrollTo(0, 900));
  await wait(700);
  const fAfter = await page.locator('[data-filter-open="floating"]').evaluate((e) => ({ show: e.dataset.show, bottom: innerHeight - e.getBoundingClientRect().bottom }));
  await page.evaluate(() => document.getElementById("site-footer").scrollIntoView());
  await wait(700);
  const fFooter = await page.locator('[data-filter-open="floating"]').getAttribute("data-show");
  pass("floating Filter: appears in the grid once controls scroll away, hides over the footer", fBefore === null && fAfter.show === "true" && fAfter.bottom >= 12 && fFooter === null, JSON.stringify({ fBefore, fAfter, fFooter }));
  // density remembered
  await page.evaluate(() => scrollTo(0, 0));
  await page.click('[data-density-option="large"]');
  await wait(300);
  const per2 = await page.evaluate(() => {
    const r = [...document.querySelectorAll("[data-product-grid] > li")].map((t) => t.getBoundingClientRect().top);
    return r.filter((t) => Math.round(t) === Math.round(r[0])).length;
  });
  await page.reload({ waitUntil: "networkidle" });
  await wait(400);
  const remembered = await page.locator('[data-density-option="large"]').getAttribute("aria-pressed");
  pass("density: larger images (2 per row) and the choice is remembered", per2 === 2 && remembered === "true", `${per2} per row, remembered ${remembered}`);
  await page.click('[data-density-option="compact"]');
  // saved
  await page.click('[data-save="spaghetti-button-down-shirt"]');
  await page.click('[data-save="wool-shimmer-scarf"]');
  await wait(200);
  const sc = await page.locator("[data-saved-count]").textContent();
  await page.click('[data-save="wool-shimmer-scarf"]');
  const pressed = await page.locator('[data-save="spaghetti-button-down-shirt"]').getAttribute("aria-pressed");
  await page.goto(BASE + "/saved", { waitUntil: "networkidle" });
  await wait(400);
  const savedList = await page.evaluate(() => [...document.querySelectorAll("[data-product-grid] > li")].map((l) => l.dataset.product));
  pass("saved: save / remove from the tile corner, count updates, saved view lists them (persisted locally)", sc.trim() === "2" && pressed === "true" && savedList.join() === "spaghetti-button-down-shirt", `count ${sc}, list ${savedList}`);
  await page.click('[data-save="spaghetti-button-down-shirt"]');
  await wait(300);
  pass("saved: empty state with a route back to Shop", (await page.locator("[data-saved-empty]").count()) === 1);
  pass("no page errors (shop features)", errors.length === 0, errors.join(" | "));
  await ctx.close();
}
{
  const { ctx, page } = await open("/shop", phone);
  const g = await page.evaluate(() => {
    const r = [...document.querySelectorAll("[data-product-grid] > li")].map((t) => t.getBoundingClientRect().top);
    return { perRow: r.filter((t) => Math.round(t) === Math.round(r[0])).length, overflow: document.documentElement.scrollWidth - innerWidth };
  });
  pass("shop phone: 2 per row, no overflow", g.perRow === 2 && g.overflow <= 0, JSON.stringify(g));
  await page.evaluate(() => scrollTo(0, 1200));
  await wait(800);
  const f = await page.locator('[data-filter-open="floating"]').evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { show: e.dataset.show, inside: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, h: r.height };
  });
  pass("shop phone: floating Filter reachable, inside the viewport, ≥ 44px", f.show === "true" && f.inside && f.h >= 44, JSON.stringify(f));
  await page.locator('[data-filter-open="floating"]').tap();
  await wait(600);
  pass("shop phone: floating Filter opens the drawer", await page.locator("[data-filter-drawer]").isVisible());
  await ctx.close();
}

// ---- §11 E · Notify Me -------------------------------------------------------------
{
  const mode = await (await fetch(BASE + "/api/notify")).json();
  const { ctx, page, errors } = await open("/product/spaghetti-button-down-shirt");
  pass("notify: offered on an unavailable product page", (await page.locator("[data-notify-open]").count()) === 1);
  const one = await open("/product/number-3-wool-sweater");
  pass("notify: never on 1/1 pieces", (await one.page.locator("[data-notify-open]").count()) === 0);
  await one.ctx.close();
  const avail = await open("/product/leather-jacket");
  pass("notify: not on a purchasable product", (await avail.page.locator("[data-notify-open]").count()) === 0);
  await avail.ctx.close();
  await page.click("[data-notify-open]");
  await wait(500);
  await page.click("[data-notify-submit]");
  const e1 = await page.locator("[data-notify-dialog]").textContent();
  await page.fill("[data-notify-email]", "not-an-email");
  await page.click("[data-notify-submit]");
  const e2 = await page.locator("[data-notify-dialog]").textContent();
  await page.fill("[data-notify-email]", "test@example.com");
  await page.click("[data-notify-submit]");
  const e3 = await page.locator("[data-notify-dialog]").textContent();
  pass("notify: validates email and requires availability-only consent", /valid email/i.test(e1 + e2) && /Confirm that we may email/.test(e3) && /No newsletter or marketing/.test(e3));
  await page.check("[data-notify-consent]");
  await page.click("[data-notify-submit]");
  await page.waitForSelector("[data-notify-result]");
  const kind = await page.locator("[data-notify-result]").getAttribute("data-notify-result");
  const text = await page.locator("[data-notify-result]").textContent();
  if (mode.testMode) {
    pass("notify (test mode): request accepted, says no email was sent", kind === "test" && /No email was sent/i.test(text), text);
    const dup = await (await fetch(BASE + "/api/notify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: "spaghetti-button-down-shirt", variant: "Any size", email: "test@example.com", consent: true }) })).json();
    pass("notify (test mode): duplicate request detected", dup.status === "duplicate");
  } else {
    pass("notify (no backend): honest failure — 'not connected', nothing saved, never a false success", kind === "not-configured" && /Nothing was saved/i.test(text), text);
  }
  const bad = await fetch(BASE + "/api/notify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: "number-3-wool-sweater", variant: "Any size", email: "a@b.co", consent: true }) });
  pass("notify API: refuses 1/1 pieces", bad.status === 400);
  pass("no page errors (notify)", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

// ---- §15 · Bag -----------------------------------------------------------------------
{
  const { ctx, page, errors } = await open("/product/leather-jacket");
  await page.click("[data-bag-button]");
  await wait(600);
  const empty = await page.locator("dialog[open]").textContent();
  await page.keyboard.press("Escape");
  await wait(500);
  await page.locator("[data-size-option]").nth(2).click();
  await page.click("[data-add-to-bag]");
  await wait(400);
  await page.click("[data-bag-button]");
  await wait(600);
  const lines = await page.locator("[data-bag-line]").count();
  await page.click('[aria-label^="Increase quantity"]');
  await wait(200);
  const txt = await page.locator("dialog[open]").textContent();
  const checkout = await page.locator("[data-bag-checkout]").count();
  pass("bag: empty state, add, quantity, subtotal, checkout handoff", /empty/i.test(empty) && lines === 1 && /2/.test(txt) && /Subtotal/i.test(txt) && checkout === 1, txt.slice(0, 120));
  await page.click('[data-bag-line] button:has-text("Remove")');
  await wait(300);
  pass("bag: remove returns to the empty state with a way back to shopping", /empty/i.test(await page.locator("dialog[open]").textContent()) && (await page.locator('dialog[open] [data-bag-continue]').count()) > 0);
  pass("no page errors (bag)", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

// ---- §14 · Widths ----------------------------------------------------------------------
for (const w of [320, 390, 430, 768, 1024, 1440, 1920]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 800 ? 760 : 900 } });
  const page = await ctx.newPage();
  const bad = [];
  for (const path of ["/", "/shop", "/shop/ready-to-wear/accessories", "/shop/exclusive/one-of-one", "/archive", "/product/leather-jacket", "/product/spaghetti-button-down-shirt", "/information", "/saved"]) {
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (o > 0) bad.push(`${path} +${o}`);
  }
  pass(`widths: no horizontal overflow at ${w}px (9 pages)`, bad.length === 0, bad.join(", "));
  await ctx.close();
}

// ---- summary ------------------------------------------------------------------------
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (failed.length) process.exit(1);
