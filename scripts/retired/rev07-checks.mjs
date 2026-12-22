/**
 * Revision 07 automated checks — run against a production build:
 *   npm run build && npm start   (then)   node scripts/rev07-checks.mjs
 *
 * Rendered typography (Archivo Variable, width/weight roles), restrained
 * colour (no blue purchase controls or blue fields), homepage landing
 * (isolated rotation → aligned campaign reveal → hold; reversible; Enter
 * shop throughout), customer-journey order, flagship after the collection
 * (shared purchase panel, drag / touch / keyboard rotation, no readouts),
 * product page cohesion, placeholders never customer-facing, Slide Swipe
 * without empty holds, Archive canvas, navigation, layout, reduced motion.
 * Supersedes scripts/rev06-checks.mjs (retired).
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
async function scrollLanding(page, f) {
  await page.evaluate((f) => {
    const l = document.querySelector("[data-landing]");
    window.scrollTo(0, l.offsetTop + (l.offsetHeight - innerHeight) * f);
  }, f);
  await wait(800);
}
const landingState = (page) =>
  page.evaluate(() => {
    const l = document.querySelector("[data-landing]");
    const f = l.querySelector("[data-landing-frame][data-active]");
    const cv = l.querySelector("[data-landing-rotation]");
    const cs = getComputedStyle(f);
    return {
      scene: l.dataset.scene,
      frame: Number(l.dataset.frame ?? -1),
      photoOpacity: Number(cs.opacity),
      radius: parseFloat(cs.getPropertyValue("--r")) || 0,
      canvasOpacity: Number(getComputedStyle(cv).opacity),
      stageTop: l.querySelector("[data-landing-stage]").getBoundingClientRect().top,
      diag: Math.hypot(innerWidth, innerHeight),
    };
  });

// ---- Typography: the loaded face and its roles -------------------------------
{
  const { ctx, page } = await open("/product/leather-jacket");
  await page.evaluate(() => document.fonts.ready);
  const r = await page.evaluate(() => {
    const fam = getComputedStyle(document.body).fontFamily.split(",")[0].trim().replace(/['"]/g, "");
    const faces = [...document.fonts].filter((f) => f.family.replace(/['"]/g, "") === fam);
    const res = performance.getEntriesByType("resource").map((e) => e.name).filter((n) => /\.woff2/.test(n));
    const st = (sel) => { const e = document.querySelector(sel); const c = getComputedStyle(e); return { family: c.fontFamily.split(",")[0].replace(/['"]/g, "").trim(), stretch: c.fontStretch, weight: c.fontWeight }; };
    return {
      fam,
      loaded: faces.map((f) => ({ status: f.status, stretch: f.stretch, weight: f.weight })),
      res,
      name: st("[data-product-name]"),
      nav: st("[data-site-chrome] header nav a"),
      body: st("body"),
      add: st("[data-add-to-bag]"),
      check: document.fonts.check(`800 expanded 32px "${fam}"`) && document.fonts.check(`400 normal 16px "${fam}"`),
    };
  });
  pass("typography: one variable face loaded (Archivo, local woff2, width 62–125 %, weight 100–900)", r.loaded.length === 1 && r.loaded[0].status === "loaded" && /62%\s+125%/.test(r.loaded[0].stretch) && /100\s+900/.test(r.loaded[0].weight) && r.res.some((n) => /\/_next\/static\/media\/.+\.woff2/.test(n)), JSON.stringify({ fam: r.fam, loaded: r.loaded, files: r.res.map((n) => n.split("/").pop()) }));
  pass("typography: every role renders in that face (no overriding family)", [r.name, r.nav, r.body, r.add].every((s) => s.family === r.fam) && r.check, JSON.stringify([r.name.family, r.nav.family, r.add.family]));
  pass("typography: widths by role — section/name 118 %, navigation 112 %, body 100 %", r.name.stretch === "118%" && r.nav.stretch === "112%" && r.body.stretch === "100%", JSON.stringify({ name: r.name, nav: r.nav, body: r.body }));
  await page.goto(BASE + "/shop", { waitUntil: "networkidle" });
  const d = await page.evaluate(() => { const c = getComputedStyle(document.querySelector("[data-shop-view] h1")); return { stretch: c.fontStretch, weight: c.fontWeight }; });
  pass("typography: major headings extended 125 %, weight 800", d.stretch === "125%" && d.weight === "800", JSON.stringify(d));
  await ctx.close();
}

// ---- Colour: blue only for deliberate states; neutral purchasing ------------
{
  const { ctx, page } = await open("/product/leather-jacket");
  const bad = [];
  for (const u of ["/", "/shop", "/shop/ready-to-wear", "/shop/exclusive/one-of-one", "/product/leather-jacket", "/archive", "/information", "/checkout"]) {
    await page.goto(BASE + u, { waitUntil: "networkidle" });
    const r = await page.evaluate(() => {
      const blue = (c) => /rgb\(0, 102, 237\)/.test(c);
      const fields = [...document.querySelectorAll("body *")].filter((e) => { const b = e.getBoundingClientRect(); return blue(getComputedStyle(e).backgroundColor) && b.width * b.height > 2400; }).map((e) => e.tagName + "." + e.className);
      const buttons = [...document.querySelectorAll("[data-add-to-bag], [data-bag-checkout], button[type=submit]")].filter((e) => blue(getComputedStyle(e).backgroundColor)).length;
      return { fields, buttons };
    });
    if (r.fields.length || r.buttons) bad.push(`${u}: ${r.fields.join(",")} ${r.buttons} blue buttons`);
  }
  pass("colour: no large DONKOR Blue fields; no blue purchase buttons", bad.length === 0, bad.join(" | "));
  await page.goto(BASE + "/product/leather-jacket", { waitUntil: "networkidle" });
  const add = await page.evaluate(() => getComputedStyle(document.querySelector("[data-add-to-bag]")).backgroundColor);
  pass("colour: Add to Bag is a black control on Chalk", add === "rgb(0, 0, 0)", add);
  await ctx.close();
}

// ---- Homepage landing ----------------------------------------------------------
for (const [label, opts, scene, alignFrame] of [["desktop", desktop, "garage", 0], ["mobile", mobile, "profile", 27]]) {
  const { ctx, page, errors } = await open("/", opts);
  await wait(1200);
  const s0 = await landingState(page);
  const first = await page.evaluate(() => {
    const e = document.querySelector("[data-enter-shop]").getBoundingClientRect();
    const j = document.querySelector("[data-landing-rotation][data-ready='true'], [data-landing-still]").getBoundingClientRect();
    const logo = document.querySelector("[data-site-chrome] [data-metal-coin], [data-site-chrome] [aria-label='DONKOR — Home']")?.getBoundingClientRect();
    return { enter: e.bottom <= innerHeight && e.top >= 0, jacket: j.width > 0 && j.top >= 0 && j.bottom <= innerHeight, logoClear: !logo || logo.bottom <= j.top + 2 };
  });
  pass(`${label}: opening — isolated jacket whole on screen, photograph not yet shown, Enter shop visible`, s0.scene === scene && s0.frame === 0 && s0.photoOpacity * (s0.radius > 0 || label === "mobile" ? 1 : 0) < 0.05 && first.enter && first.jacket, JSON.stringify({ s0, first }));
  pass(`${label}: opening — the floating logo clears the garment`, first.logoClear);
  const controls = await page.evaluate(() => {
    const l = document.querySelector("[data-landing]");
    return { inputs: l.querySelectorAll("input, [role=slider], button").length, degrees: /°|deg/i.test(l.innerText) };
  });
  pass(`${label}: no technical controls or readouts in the landing`, controls.inputs === 0 && !controls.degrees, JSON.stringify(controls));
  const frames = [];
  for (const f of [0.1, 0.2, 0.3, 0.4]) {
    await scrollLanding(page, f);
    frames.push((await landingState(page)).frame);
  }
  pass(`${label}: stage 1 — scroll turns the jacket frame by frame`, new Set(frames).size === 4 && frames.every((x) => x >= 0), frames.join(","));
  await scrollLanding(page, 0.5);
  const s1 = await landingState(page);
  pass(`${label}: stage 2 — settles on the frame that matches the photograph (${alignFrame})`, s1.frame === alignFrame, String(s1.frame));
  await scrollLanding(page, 0.62);
  const s2 = await landingState(page);
  pass(`${label}: stage 2 — the photograph opens around the jacket (no solid-colour fade)`, label === "mobile" ? s2.photoOpacity > 0.2 && s2.photoOpacity < 1 : s2.radius > 0 && s2.radius < s2.diag * 1.15, JSON.stringify(s2));
  await scrollLanding(page, 0.9);
  const s3 = await landingState(page);
  pass(`${label}: stage 3 — complete photograph held, isolated jacket dissolved`, s3.canvasOpacity < 0.02 && (label === "mobile" ? s3.photoOpacity > 0.98 : s3.radius >= s3.diag) && Math.abs(s3.stageTop) < 1, JSON.stringify(s3));
  // Alignment: the aligned rotation frame overlays the worn jacket's measured position.
  const al = await page.evaluate(() => {
    const f = document.querySelector("[data-landing-frame][data-active]").getBoundingClientRect();
    const c = document.querySelector("[data-landing-rotation]");
    const b = c.getBoundingClientRect();
    return { ratio: b.width / b.height, expected: 910 / 512, inside: b.left < f.right && b.right > f.left };
  });
  pass(`${label}: aligned frame keeps its proportions (no distortion)`, Math.abs(al.ratio - al.expected) < 0.01 && al.inside, JSON.stringify(al));
  await scrollLanding(page, 0.3);
  const back = await landingState(page);
  pass(`${label}: reverse scrolling returns to the isolated jacket`, back.canvasOpacity > 0.98 && (label === "mobile" ? back.photoOpacity < 0.02 : back.radius === 0), JSON.stringify(back));
  await scrollLanding(page, 1.2);
  const next = await page.evaluate(() => document.querySelector("[data-slide-swipe='editorial']").getBoundingClientRect().top < innerHeight);
  pass(`${label}: the page continues into the collection after the hold`, next);
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(400);
  await page.click("[data-enter-shop]");
  await page.waitForURL("**/shop");
  pass(`${label}: Enter shop goes straight to the Shop (animation never required)`, new URL(page.url()).pathname === "/shop");
  pass(`${label}: no script errors on the homepage`, errors.length === 0, errors.join(" | "));
  await ctx.close();
}
{
  const { ctx, page } = await open("/?campaign=profile");
  await wait(800);
  pass("landing: ?campaign=profile compares the lighter photograph on desktop", (await page.getAttribute("[data-landing]", "data-scene")) === "profile");
  await ctx.close();
}

// ---- Customer journey order --------------------------------------------------
{
  const { ctx, page } = await open("/");
  const order = await page.evaluate(() => {
    const keys = { "data-landing": "landing", "data-slide-swipe": "swipe", "data-shop-new": "shop-new", "data-collection": "collection", "data-flagship": "flagship" };
    const list = [];
    for (const [a, k] of Object.entries(keys)) { const e = document.querySelector(`main [${a}]`); if (e) list.push([e.getBoundingClientRect().top + scrollY, k]); }
    const foot = document.querySelector("footer").getBoundingClientRect().top + scrollY;
    return { order: list.sort((a, b) => a[0] - b[0]).map((x) => x[1]), footerLast: list.every(([t]) => t < foot) };
  });
  pass("homepage order: landing → Slide Swipe → Shop New → Collection → flagship → footer", order.order.join(",") === "landing,swipe,shop-new,collection,flagship" && order.footerLast, order.order.join(","));
  const r = await page.evaluate(() => {
    const inside = (el) => el.closest("[data-landing], [data-flagship]");
    const jacketMedia = [...document.querySelectorAll("img, canvas, video")].filter((e) => !inside(e) && /jacket-001|campaign-photo-01|campaign-film-02/.test(e.currentSrc || e.src || ""));
    const jacketLinks = [...document.querySelectorAll("a[href='/product/leather-jacket']")].filter((a) => !inside(a) && !a.closest("header, footer, [data-bag-panel]"));
    return { media: jacketMedia.length, links: jacketLinks.length, supply: !!document.querySelector("[data-home-supply]") };
  });
  pass("homepage: the jacket appears exactly twice — landing and flagship", r.media === 0 && r.links === 0, JSON.stringify(r));
  pass("homepage: Home Supply withheld", !r.supply);
  const cards = await page.$$eval("[data-shop-new] [data-product-card]", (els) => els.map((e) => e.getAttribute("href")));
  pass("Shop New: other garments, each a link to its product page", cards.length === 4 && cards.every((h) => /^\/product\//.test(h) && h !== "/product/leather-jacket"), cards.join(","));
  const row = page.locator("[data-shop-new] [data-product-card]").first();
  await row.scrollIntoViewIfNeeded();
  const p0 = await row.evaluate((a) => getComputedStyle(a).paddingLeft);
  await row.hover();
  await wait(500);
  const p1 = await row.evaluate((a) => getComputedStyle(a).paddingLeft);
  pass("Shop New: clear, responsive click areas (hover moves the row)", p0 !== p1 && (await row.boundingBox()).height >= 44, `${p0} → ${p1}`);
  await ctx.close();
}

// ---- Placeholders never customer-facing ---------------------------------------
{
  const { ctx, page } = await open("/");
  const bad = [];
  const pages = ["/", "/shop", "/shop/ready-to-wear", "/shop/ready-to-wear/collections", "/shop/exclusive", "/shop/exclusive/one-of-one", "/shop/exclusive/limited", "/archive", "/information", "/product/leather-jacket", "/product/leather-trousers", "/product/wool-turtleneck-sweater", "/product/alpaca-wool-hoodie"];
  for (const u of pages) {
    await page.goto(BASE + u, { waitUntil: "networkidle" });
    const r = await page.evaluate(() => ({
      boxes: document.querySelectorAll("main [data-placeholder]").length,
      text: /\bplaceholders?\b|awaiting (approved )?photography|stands in for/i.test(document.querySelector("main").innerText),
    }));
    if (r.boxes || r.text) bad.push(`${u}: ${r.boxes} boxes${r.text ? ", text" : ""}`);
  }
  pass("no empty placeholder boxes or technical messages on customer pages", bad.length === 0, bad.join(" | "));
  const resp = await page.goto(BASE + "/product/leather-trousers", { waitUntil: "networkidle" });
  pass("unphotographed products stay accessible (typographic presentation)", resp.status() === 200 && (await page.locator("[data-product-name], h1").count()) > 0);
  await ctx.close();
}

// ---- Flagship (after the collection) -----------------------------------------
{
  const { ctx, page } = await open("/");
  await page.evaluate(() => document.getElementById("flagship").scrollIntoView());
  await wait(1500);
  const box = await page.locator("#flagship [data-rotation-stage]").boundingBox();
  pass("flagship: rotation shown large (≥ 45% of the viewport width)", box.width >= 1440 * 0.45, `${Math.round(box.width)}px`);
  pass("flagship: 120-frame rotation on the transparent ground", (await page.locator("#flagship canvas[data-ready='true']").count()) === 1 && (await page.getAttribute("#flagship [data-rotation-viewer]", "data-ground")) === "transparent");
  const ro = await page.evaluate(() => ({ readout: /\d+\s*°/.test(document.querySelector("#flagship").innerText), pause: !!document.querySelector("#flagship button[aria-label='Pause rotation'], #flagship button[aria-label='Play rotation']"), cue: !!document.querySelector("#flagship [aria-hidden=true]") }));
  pass("flagship: no degree readouts; accessible Pause; subtle interaction cue", !ro.readout && ro.pause && ro.cue, JSON.stringify(ro));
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
  pass("flagship: product information without invented price", /Leather jacket/i.test(info) && /Price to be confirmed/.test(info) && /demonstration sizes/i.test(info));
  pass("flagship: shares the product page's purchase panel", (await page.locator("#flagship [data-purchase-panel][data-layout='inline']").count()) === 1);
  await page.click("#flagship [data-add-to-bag]");
  pass("flagship: Add to Bag asks for a size first", /Select a size first/.test(await page.innerText("[data-flagship-info]")));
  await page.click("#flagship [data-size-option='M']");
  await page.click("#flagship [data-add-to-bag]");
  await wait(600);
  const bag = await page.evaluate(() => JSON.parse(localStorage.getItem("donkor-prototype:bag:v1") ?? "{}"));
  pass("flagship: Add to Bag adds the selected size to the prototype bag", bag.lines?.some((l) => l.slug === "leather-jacket" && l.size === "M"), JSON.stringify(bag.lines?.map((l) => l.id)));
  pass("flagship: bag confirmation shown (prototype bag notice)", await page.locator("[data-bag-toast]").isVisible());
  pass("flagship: link to the full product page", (await page.getAttribute("[data-flagship-product-link]", "href")) === "/product/leather-jacket");
  await ctx.close();
}
{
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
  const sizes = await page.$$eval("#flagship [data-size-option] + span", (els) => els.map((e) => Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height)));
  const add = await page.locator("#flagship [data-add-to-bag]").boundingBox();
  pass("flagship (mobile): touch-friendly size and Add to Bag controls (≥ 44px)", sizes.length > 0 && sizes.every((s) => s >= 44) && add.height >= 44, `${sizes.join(",")} / ${Math.round(add.height)}`);
  await ctx.close();
}

// ---- Product page cohesion ----------------------------------------------------
{
  const { ctx, page } = await open("/product/leather-jacket");
  await wait(1200);
  const r = await page.evaluate(() => {
    const sec = document.querySelector("#product");
    const bgs = [...document.querySelectorAll("main section")].map((s) => getComputedStyle(s).backgroundColor).filter((c) => c !== "rgba(0, 0, 0, 0)");
    return {
      ground: document.querySelector("[data-rotation-viewer]")?.dataset.ground,
      inline: !!sec.querySelector("[data-purchase-panel][data-layout='inline']"),
      floating: document.querySelectorAll("[data-purchase-panel]:not([data-layout='inline'])").length,
      bgs: [...new Set(bgs)],
      readout: /\d+\s*°/.test(sec.innerText),
    };
  });
  pass("product page: rotation on the same transparent ground as the flagship", r.ground === "transparent");
  pass("product page: one inline purchase panel beside the garment (shared with the flagship)", r.inline && r.floating === 0, JSON.stringify(r));
  pass("product page: one consistent ground, no readouts", r.bgs.length <= 1 && !r.readout, r.bgs.join(","));
  await page.click("[data-add-to-bag]");
  pass("product page: size required before Add to Bag", /Select a size first/.test(await page.innerText("[data-purchase-panel]")));
  await page.click("[data-size-option='L']");
  await page.click("[data-add-to-bag]");
  await wait(600);
  const bag = await page.evaluate(() => JSON.parse(localStorage.getItem("donkor-prototype:bag:v1") ?? "{}"));
  pass("product page: Add to Bag uses the prototype bag", bag.lines?.some((l) => l.size === "L"));
  await ctx.close();
}

// ---- Slide Swipe — no empty holds ---------------------------------------------
{
  const { ctx, page } = await open("/");
  const g = await page.evaluate(() => {
    const s = document.querySelector("[data-slide-swipe='editorial']");
    const imgs = [...s.querySelectorAll("img")].map((i) => i.getAttribute("src"));
    return { mode: s.dataset.mode, h: s.offsetHeight, items: s.querySelectorAll("[data-swipe-item]").length, imgs, ph: s.querySelectorAll("[data-placeholder]").length };
  });
  pass("Slide Swipe (homepage): supplied editorial photography only, no pending slots", g.items === g.imgs.length && g.items > 0 && g.ph === 0 && g.imgs.every((s) => !/jacket-001|campaign-photo-01|campaign-film-02/.test(s)), JSON.stringify(g));
  pass("Slide Swipe (homepage): not held with too little photography (no empty scroll distance)", g.items >= 3 ? g.mode === "pin" : g.mode === "native" && g.h < 900, JSON.stringify({ mode: g.mode, h: g.h }));
  await ctx.close();
}
{
  const { ctx, page } = await open("/shop/exclusive/one-of-one");
  const r = await page.evaluate(() => {
    const s = document.querySelector("[data-slide-swipe='exhibition']");
    const links = [...s.querySelectorAll("[data-swipe-link]")].map((a) => a.getAttribute("href"));
    const items = [...s.querySelectorAll("[data-swipe-item]")].map((e) => e.getBoundingClientRect());
    return { mode: s.dataset.mode, links, plates: s.querySelectorAll("[data-exhibit-plate]").length, first: s === document.querySelector("[data-shop-view] header").nextElementSibling, visible: items.every((b) => b.right <= innerWidth + 1) };
  });
  pass("1/1: exhibition first, every piece linked to its product", r.first && r.links.length === 4 && ["wool-turtleneck-sweater", "number-3-wool-sweater", "wool-yarn-shorts", "waxed-denim-cropped-jacket"].every((s) => r.links.includes(`/product/${s}`)), r.links.join(","));
  pass("1/1: pieces without photography presented typographically; not held", r.plates === 4 && r.mode === "native" && r.visible, JSON.stringify(r));
  const words = await page.$$eval("[data-exhibit-plate] > span:nth-child(2)", (els) => els.every((e) => {
    const plate = e.parentElement.getBoundingClientRect();
    const r = document.createRange();
    r.selectNodeContents(e);
    return [...r.getClientRects()].every((b) => b.left >= plate.left - 1 && b.right <= plate.right + 1);
  }));
  pass("1/1: plate names never overflow their column", words);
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
  // A point on a photograph under the cursor stays fixed while zooming toward it.
  const tile = await page.locator("[data-archive-tile='brown-textured-jacket']").boundingBox();
  const px = tile.x + tile.width * 0.5;
  const py = tile.y + tile.height * 0.4;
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
      const boxes = [...document.querySelectorAll("[data-product-card] > :first-child, [data-swipe-item], [data-spread-slot], [data-shop-view] [data-frame], [data-flagship] [data-rotation-stage], [data-purchase-panel]")]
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
  await wait(600);
  const r = await page.evaluate(() => {
    const l = document.querySelector("[data-landing]");
    const f = l.querySelector("[data-landing-frame][data-active]");
    return {
      h: l.offsetHeight,
      photo: Number(getComputedStyle(f).opacity),
      mask: getComputedStyle(f).maskImage,
      canvas: getComputedStyle(l.querySelector("[data-landing-rotation]")).display,
      enter: !!l.querySelector("[data-enter-shop]"),
      swipe: document.querySelector("[data-slide-swipe]").dataset.mode,
      playing: document.querySelector("#flagship [data-rotation-viewer]").dataset.playing,
    };
  });
  pass("reduced motion: the complete campaign photograph, still; no held sequence", r.h <= 900 && r.photo === 1 && (r.mask === "none" || !r.mask) && r.canvas === "none" && r.enter, JSON.stringify(r));
  pass("reduced motion: Slide Swipe native; rotation does not autoplay", r.swipe === "native" && r.playing === "false");
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\nRevision 07: ${results.length - failed.length}/${results.length} passed`);
if (failed.length) process.exitCode = 1;
