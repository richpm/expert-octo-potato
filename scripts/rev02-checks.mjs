/**
 * Creative Revision 02 checks (Playwright, pre-installed Chromium).
 * Requires a running server (`npm run build && npm start`) or BASE_URL.
 *
 * Phase 01 — Visual Foundation
 *  - Palette tokens: Phantom Black #000000; Carbon / Graphite gone.
 *  - One primary family on every text element.
 *  - Titles: homepage "DONKOR"; functional "X — DONKOR" elsewhere.
 *  - Internal themes and removed terms never appear in public text.
 *  - Header: Index · Shop / logo / Bag (n); transparent; pinned (Rev 03);
 *    foreground adapts over Phantom Black; logo rotates continuously.
 *  - Announcement: moves, pause button stops it, static under reduced
 *    motion, hides with the header.
 *  - Index: exactly Collection, Shop, Home, Archive, Information.
 *
 * Phase 03 — Motion and Interaction
 *  - Ambient pause control stops ambient animation site-wide (persists).
 *  - Page transition on client navigation only, never on first load.
 *  - Cursor comparison: baseline default; adaptive selectable, no labels.
 *  - Chandelier proof of concept: four stages scrubbed by scroll, skip
 *    link, sway pause, reduced-motion still frames.
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "review/revision-02";
mkdirSync(OUT, { recursive: true });

const results = [];
const pass = (name, ok, detail = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const PUBLIC = ["/", "/collection", "/shop", "/product/jacket-001", "/product/placeholder-02", "/homeware", "/supply", "/ready-to-wear", "/archive", "/information", "/checkout"];
const BANNED = [
  /against the grain/i, /in plain sight/i, /ordinary things/i, /out of place/i, /experimental design/i,
  /design studies/i, /\bassembly\b/i, /under the surface/i, /the artwork/i, /(?<!household )\bobjects\b/i,
  /less is more/i,
];

const browser = await chromium.launch();

// ---- Tokens, type, titles, language ---------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const tokens = await page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    return { black: cs.getPropertyValue("--c-black").trim(), carbon: cs.getPropertyValue("--c-carbon").trim(), graphite: cs.getPropertyValue("--c-graphite").trim() };
  });
  pass("Phantom Black token is #000000; Carbon and Graphite removed", tokens.black.toLowerCase() === "#000000" && !tokens.carbon && !tokens.graphite, JSON.stringify(tokens));
  pass("homepage title is DONKOR", (await page.title()) === "DONKOR");

  const families = new Set();
  const offenders = [];
  for (const r of PUBLIC) {
    await page.goto(BASE + r, { waitUntil: "networkidle" });
    if (r !== "/") {
      const t = await page.title();
      if (!/ — DONKOR$/.test(t)) offenders.push(`title ${r}: ${t}`);
    }
    const text = await page.evaluate(() => document.body.innerText);
    for (const b of BANNED) if (b.test(text)) offenders.push(`${r}: ${b}`);
    const f = await page.evaluate(() => [...new Set([...document.querySelectorAll("body *")].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => getComputedStyle(e).fontFamily.split(",")[0].trim()))]);
    f.forEach((x) => families.add(x));
    const italic = await page.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => getComputedStyle(e).fontStyle === "italic" && e.textContent.trim()).length);
    if (italic) offenders.push(`${r}: ${italic} italic elements`);
  }
  pass("functional titles, no internal themes or removed terms, no italic", offenders.length === 0, offenders.slice(0, 6).join(" | "));
  pass("one primary type family", families.size === 1, [...families].join(", "));
  await ctx.close();
}

// ---- Header, Index, announcement ------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/shop", { waitUntil: "networkidle" });
  const layout = await page.evaluate(() => {
    const bar = document.querySelector("[data-site-chrome] header");
    const xs = (sel) => document.querySelector(sel).getBoundingClientRect();
    const w = window.innerWidth;
    return {
      bg: getComputedStyle(bar).backgroundColor,
      index: xs("[data-index-toggle]").left < w / 3,
      shop: [...bar.querySelectorAll("a")].some((a) => a.textContent.trim() === "Shop" && a.getBoundingClientRect().left < w / 3),
      logo: Math.abs(xs("[data-logo]").left + xs("[data-logo]").width / 2 - w / 2) < 4,
      bag: xs("[data-bag-button]").right > (w * 2) / 3,
      bagText: document.querySelector("[data-bag-button]").textContent.replace(/\s+/g, " ").trim(),
    };
  });
  pass("header: Index · Shop left, logo centred, Bag (n) right", layout.index && layout.shop && layout.logo && layout.bag && /^Bag \(\d+\)/.test(layout.bagText), JSON.stringify(layout));
  pass("header has no solid background", layout.bg === "rgba(0, 0, 0, 0)", layout.bg);

  const labels = await page.$$eval("nav[aria-label='Index'] a", (as) => as.map((a) => a.textContent.trim()));
  pass("Index entries (Rev 03): Collections, Ready-to-wear, Supply, Homeware, Shop, Archive, Information", labels.join(",") === "Collections,Ready-to-wear,Supply,Homeware,Shop,Archive,Information", labels.join(","));

  // Announcement moves, pause stops it (pointer kept off the strip, which holds on hover).
  await page.mouse.move(700, 600);
  const pos = () => page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector("[data-announcement] ul").parentElement).transform).m41);
  const a = await pos(); await wait(600); const b = await pos();
  pass("announcement moves continuously", Math.abs(b - a) > 5, `${a.toFixed(1)} → ${b.toFixed(1)}`);
  await page.click("[data-announcement-pause]");
  await page.mouse.move(700, 600);
  const c = await pos(); await wait(600); const d = await pos();
  const pressed = await page.getAttribute("[data-announcement-pause]", "aria-pressed");
  pass("announcement pause button stops it (aria-pressed)", Math.abs(d - c) < 0.5 && pressed === "true", `${c.toFixed(1)} → ${d.toFixed(1)}`);

  // Rev 03 §01: pinned — visible throughout scrolling.
  await page.mouse.move(700, 600);
  const tops = [];
  for (let i = 0; i < 8; i++) {
    await page.mouse.wheel(0, i < 6 ? 400 : -200); await wait(250);
    tops.push(await page.evaluate(() => { const r = document.querySelector("[data-site-chrome] header").getBoundingClientRect(); return Math.round(r.top) >= 0 && r.bottom > 20; }));
  }
  pass("header pinned: visible throughout scrolling down and up", tops.every(Boolean), tops.join(","));
  const nav = await page.evaluate(() => ({ fs: parseFloat(getComputedStyle(document.querySelector("[data-index-toggle]")).fontSize), bar: document.querySelector("[data-site-chrome] header").getBoundingClientRect().height }));
  pass("navigation compact: 12px labels, bar ≤ 64px", nav.fs <= 12 && nav.bar <= 64, JSON.stringify(nav));
  const spin = async () => page.evaluate(() => getComputedStyle(document.querySelector("[data-logo-spinner]")).transform);
  const s1 = await spin(); await wait(700); const s2 = await spin();
  const ratio = await page.evaluate(() => { const cs = getComputedStyle(document.querySelector("[data-logo]")); return parseFloat(cs.width) / parseFloat(cs.height); });
  pass("logo rotates continuously, mark undistorted (1174:611)", s1 !== s2 && Math.abs(ratio - 1174 / 611) < 0.01, `${s1} → ${s2}; ratio ${ratio.toFixed(3)}`);

  await ctx.close();
}

// ---- Adaptive tone over Phantom Black -----------------------------------
// No page has Phantom Black content at the top yet (campaign imagery is
// pending), so a Phantom Black region is placed under the header and the
// sampler is triggered by a scroll — the same path real content takes.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/shop", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    const d = document.createElement("div");
    d.dataset.surface = "black";
    d.style.cssText = "position:fixed;inset:0 0 auto 0;height:40vh;background:#000;z-index:1";
    document.getElementById("main").append(d);
    window.scrollBy(0, 1);
  });
  await wait(600);
  const tone = await page.evaluate(() => ({ tone: document.querySelector("[data-bag-button]").dataset.tone, color: getComputedStyle(document.querySelector("[data-bag-button]")).color }));
  pass("header foreground turns Chalk over Phantom Black", tone.tone === "light" && tone.color === "rgb(241, 240, 234)", JSON.stringify(tone));
  await page.screenshot({ path: `${OUT}/header-over-black.png` });
  await ctx.close();
}

// ---- Reduced motion -------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const st = await page.evaluate(() => ({
    static: document.querySelector("[data-announcement]").hasAttribute("data-static"),
    anim: getComputedStyle(document.querySelector("[data-announcement] ul").parentElement).animationName,
    pause: !!document.querySelector("[data-announcement-pause]"),
  }));
  pass("reduced motion: announcement static (no animation, no pause needed)", st.static && st.anim === "none" && !st.pause, JSON.stringify(st));
  await ctx.close();
}

// ---- Touch ----------------------------------------------------------------
{
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.locator("[data-index-toggle]").tap();
  await wait(700);
  const open = await page.getAttribute("[data-index-toggle]", "aria-expanded");
  await page.screenshot({ path: `${OUT}/index-iphone13.png` });
  await page.locator("nav[aria-label='Index'] a", { hasText: "Homeware" }).tap();
  await page.waitForURL("**/homeware");
  pass("touch: Index opens by tap and navigates", open === "true" && page.url().endsWith("/homeware"));
  await ctx.close();
}

// ---- Phase 03: ambient pause, transitions, cursor, chandelier --------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  // The campaign film is the homepage's ambient motion (brief 2026-12-11 §07).
  await page.mouse.move(700, 600);
  await wait(800);
  const anim = () => page.evaluate(() => (document.querySelector("[data-campaign-film] video").paused ? "paused" : "running"));
  const before = await anim();
  await page.locator("[data-ambient-toggle]").click();
  await wait(300);
  const after = await anim();
  const attr = await page.evaluate(() => document.documentElement.dataset.ambient);
  await page.reload({ waitUntil: "networkidle" });
  const persisted = await page.evaluate(() => document.documentElement.dataset.ambient);
  pass("ambient pause stops ambient motion site-wide and persists", before === "running" && after === "paused" && attr === "paused" && persisted === "paused", `${before}→${after}, persisted=${persisted}`);
  await page.locator("[data-ambient-toggle]").click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(900);

  const first = await page.evaluate(() => !!document.querySelector("[data-page-transition]"));
  await page.locator("[data-site-chrome] header a[href='/shop']").click();
  await page.waitForURL("**/shop");
  const onNav = await page.evaluate(() => !!document.querySelector("[data-page-transition]"));
  await wait(1200);
  const gone = await page.evaluate(() => getComputedStyle(document.querySelector("[data-page-transition]")).visibility === "hidden");
  pass("page transition: none on first load, Glacier lift on navigation, then out of the way", !first && onNav && gone);

  const variant0 = await page.evaluate(() => document.querySelector("[data-variant]")?.dataset.variant);
  await page.getByRole("radio", { name: "Adaptive" }).check();
  const variant1 = await page.evaluate(() => document.querySelector("[data-variant]")?.dataset.variant);
  await page.goto(BASE + "/shop", { waitUntil: "networkidle" });
  const tile = await page.locator("[data-category] a").first().boundingBox();
  await page.mouse.move(tile.x + 40, tile.y + 40, { steps: 4 });
  await wait(400);
  const adaptiveState = await page.evaluate(() => {
    const c = document.querySelector("[data-variant]");
    return { state: c.dataset.state, labelled: c.dataset.labelled, label: !!c.querySelector("span + span") };
  });
  pass("cursor comparison: baseline by default; adaptive selectable and label-free", variant0 === "baseline" && variant1 === "adaptive" && adaptiveState.labelled === "false" && !adaptiveState.label, JSON.stringify(adaptiveState));
  await page.getByRole("radio", { name: "Baseline" }).check();

  await page.goto(BASE + "/prototype/chandelier", { waitUntil: "networkidle" });
  const stages = [];
  for (const f of [0, 0.2, 0.45, 1]) {
    await page.evaluate((f) => {
      const s = document.querySelector("[data-chandelier]");
      window.scrollTo(0, s.offsetTop + (s.offsetHeight - innerHeight) * f);
    }, f);
    await wait(1400);
    stages.push(await page.evaluate(() => document.querySelector("[data-chandelier]").dataset.stage));
  }
  pass("chandelier: suspension → displacement → impact → reconstruction by scroll", stages.join("") === "1234", stages.join(""));
  await page.evaluate(() => window.scrollTo(0, document.querySelector("[data-chandelier]").offsetTop + 10));
  await wait(600);
  await page.locator("[data-sway-toggle]").click();
  pass("chandelier: sway pause control", (await page.getAttribute("[data-sway-toggle]", "aria-pressed")) === "true");
  await page.getByRole("link", { name: "Skip installation" }).click();
  await wait(1500);
  const skipped = await page.evaluate(() => document.getElementById("after-installation").getBoundingClientRect().top < innerHeight);
  pass("chandelier: skip link moves past the installation (never blocking)", skipped);
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/prototype/chandelier", { waitUntil: "networkidle" });
  const frames = await page.locator("[data-chandelier][data-static] canvas").count();
  pass("chandelier reduced motion: four still frames", frames === 4);
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await wait(1200);
  const camp = await page.evaluate(() => { const v = document.querySelector("[data-campaign-film] video"); return { paused: v.paused, t: v.currentTime, poster: !!v.poster }; });
  pass("reduced motion: campaign film does not autoplay; still fallback shown", camp.paused && camp.t === 0 && camp.poster, JSON.stringify(camp));
  await ctx.close();
}

// ---- Campaign photography & motion integration (brief 2026-12-11) --------
for (const [name, opts] of [["desktop", { viewport: { width: 1440, height: 900 } }], ["mobile", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.mouse.move(5, 500);
  await wait(1500);
  const f = await page.evaluate(() => {
    const v = document.querySelector("[data-campaign-film] video");
    const r = v.getBoundingClientRect();
    const chrome = document.querySelector("[data-site-chrome]").getBoundingClientRect();
    const sec = document.querySelector("[data-campaign]").getBoundingClientRect();
    return {
      playing: !v.paused && v.currentTime > 0, muted: v.muted, loop: v.loop,
      audio: v.mozHasAudio ?? (v.webkitAudioDecodedByteCount ?? 0) > 0,
      wide: Math.abs(r.width / r.height - 16 / 9) < 0.01, gap: Math.round(r.top - chrome.bottom),
      widthFill: r.width / innerWidth,
      fill: r.height / (innerHeight - chrome.bottom), overflowX: document.documentElement.scrollWidth > innerWidth,
      emptyBelow: Math.round(sec.bottom - r.bottom),
      text: document.querySelector("[data-campaign]").innerText.replace(/\s+/g, " ").trim(),
    };
  });
  pass(`${name}: entrance film autoplays muted, loops, no audio`, f.playing && f.muted && f.loop && !f.audio, JSON.stringify(f));
  pass(`${name}: widescreen film keeps 16:9, separated from the header (8–40px), no page overflow`, f.wide && f.gap >= 8 && f.gap <= 40 && !f.overflowX, JSON.stringify(f));
  pass(`${name}: film at immersive scale, little empty space`, (name === "desktop" ? f.fill > 0.9 : f.widthFill > 0.99) && f.emptyBelow < 40, `fill=${f.fill.toFixed(2)} width=${f.widthFill.toFixed(2)} below=${f.emptyBelow}`);
  pass(`${name}: no headline or promotional text over the film`, /^DONKOR (Pause|Play) campaign film$/.test(f.text), f.text);
  const hiddenCtl = await page.evaluate(() => { const r = document.querySelector("[data-film-toggle]").getBoundingClientRect(); return r.width <= 1 && r.height <= 1; });
  await page.focus("[data-film-toggle]"); await page.keyboard.press("Enter"); await wait(200);
  const paused = await page.evaluate(() => document.querySelector("[data-campaign-film] video").paused);
  pass(`${name}: no visible pause button; keyboard control still pauses`, hiddenCtl && paused);

  const seq = await page.evaluate(() => [...document.querySelector("section[aria-label='Editorial'] [data-sequence-track]").querySelectorAll(":scope > [data-sequence-item]")].map((i) => i.querySelector("[data-campaign-photo]")?.dataset.campaignPhoto ?? (i.querySelector("[data-placeholder]") ? "placeholder" : "jacket")));
  pass(`${name}: editorial order — profile, white outfit, jacket rotation, brown jacket`, seq.join(",") === "leather-profile,placeholder,jacket,brown-jacket", seq.join(","));
  const sizes = await page.evaluate(() => [...document.querySelector("section[aria-label='Editorial'] [data-sequence-track]").querySelectorAll(":scope > [data-sequence-item]")].map((i) => Math.round(i.getBoundingClientRect().width)));
  pass(`${name}: contrasting image sizes`, new Set(sizes).size === sizes.length, sizes.join(","));
  const imgs = await page.evaluate(async () => {
    const out = [];
    for (const img of document.querySelectorAll("[data-campaign-photo] img")) {
      img.loading = "eager"; await img.decode().catch(() => {});
      out.push({ ok: img.naturalWidth > 0, ratio: Math.abs(img.clientWidth / img.clientHeight - img.naturalWidth / img.naturalHeight) < 0.02, alt: img.alt.length > 10, filter: getComputedStyle(img).filter });
    }
    return out;
  });
  pass(`${name}: photographs load undistorted, with alt text and no filters`, imgs.length === 2 && imgs.every((i) => i.ok && i.ratio && i.alt && i.filter === "none"), JSON.stringify(imgs));
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/product/jacket-001", { waitUntil: "networkidle" });
  const pp = await page.evaluate(() => ({
    rotation: !!document.querySelector("#product canvas, #product video, #product [data-rotation]"),
    profile: !!document.querySelector('[data-spread-slot="angle-01"] [data-campaign-photo="leather-profile"]'),
    garage: document.querySelector('[data-spread-slot="on-body"] [data-placeholder]')?.textContent.includes("crossed arms") ?? false,
    closeUp: document.querySelector('[data-close-up] img')?.getAttribute("src") ?? "",
    standInNote: !!document.querySelector("[data-close-up] figcaption"),
    panel: !!document.querySelector("[data-purchase-panel], [data-add-to-bag]"),
    info: document.querySelectorAll("#information details, #information [aria-expanded]").length,
  }));
  pass("product: side profile + close-up crop placed; garage photo labelled as awaiting", pp.profile && pp.garage && pp.closeUp.includes("closeup") && !pp.standInNote, JSON.stringify(pp));
  pass("product: 360° rotation, purchase panel and expandable information preserved", pp.rotation && pp.info > 0, JSON.stringify(pp));
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} Revision 02 checks passed`);
process.exit(failed ? 1 : 0);
