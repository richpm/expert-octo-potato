/**
 * Revision 05 checks (production build, Chromium). Run against `npm start`.
 * Derived from the Revision 04 suite (retired); everything Rev 05 kept is
 * still asserted, everything it changed is asserted in its new form.
 *
 * Foundation: palette (no Glacier Blue), one thin translucent bar that hides
 * on scroll down and returns on scroll up; independent 3D metal-coin logo
 * (genuine thickness, Y axis, still for reduced motion); homepage-only
 * Burgundy studio strip (Atlanta, GA · America/New_York); Shop dropdown
 * closes on selection; dramatically reduced footer.
 * Homepage: unframed film → SHOP NEW → photography → collection → Home Supply.
 * Shop: layouts (All 4/row, Exclusive 1/row grouped, RTW featured + 2/row,
 * Home Supply 4/row no prices), Chalk squares, hover on-model alternate,
 * sold-out blur sharpens on hover, closed auctions stay blurred, no
 * Standalone garments. Bag drawer. Product pages, redirects, auction rules,
 * Archive zoom + location tags (verified data only).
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

async function open(path, opts = desktop) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  return { ctx, page };
}

// ---- Foundation ------------------------------------------------------------
{
  const { ctx, page } = await open("/");
  const f = await page.evaluate(() => ({
    announcement: !!document.querySelector("[data-announcement], [aria-label='Announcement']"),
    customCursor: document.documentElement.classList.contains("has-custom-cursor") || !!document.querySelector("[data-cursor-root], [class*='Cursor_']"),
    bodyCursor: getComputedStyle(document.body).cursor,
    radios: document.querySelectorAll("input[name='cursor-variant'], input[name='logo-motion']").length,
    fixed: [...document.querySelectorAll("body *")].filter((e) => getComputedStyle(e).position === "fixed" && e.getBoundingClientRect().height > 0 && !e.closest("[data-purchase-panel], .skip-link")).map((e) => e.tagName + (e.dataset.siteChrome !== undefined ? "[chrome]" : "")),
    labels: [...document.querySelectorAll("[data-nav-bar] a, [data-nav-bar] [data-shop-toggle], [data-nav-bar] [data-bag-button]")].filter((e) => e.offsetParent && !e.closest("[data-shop-menu]")).map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean),
    bar: (() => { const s = getComputedStyle(document.querySelector("[data-nav-bar]")); return { bg: s.backgroundColor, blur: s.backdropFilter || s.webkitBackdropFilter }; })(),
    glacier: [...document.querySelectorAll("body *")].some((e) => /217, 237, 255/.test(getComputedStyle(e).backgroundColor)),
    navFont: (() => { const s = getComputedStyle(document.querySelector("[data-shop-toggle]")); return [s.fontSize, s.fontWeight]; })(),
    headerH: document.querySelector("[data-site-chrome] header").getBoundingClientRect().height,
  }));
  pass("announcement removed", !f.announcement);
  pass("custom cursor removed; native pointer", !f.customCursor && f.bodyCursor === "auto", f.bodyCursor);
  pass("cursor and logo review toggles removed", f.radios === 0);
  pass("pinned: only the chrome and the independent logo", f.fixed.length === 2 && f.fixed.some((x) => x.includes("[chrome]")) && f.fixed.includes("A"), f.fixed.join(","));
  pass("one bar: Shop · Archive · Information · Bag", ["SHOP", "ARCHIVE", "INFORMATION"].every((l) => f.labels.some((x) => x.toUpperCase().startsWith(l))) && f.labels.some((x) => x.toUpperCase().startsWith("BAG")) && f.labels.length === 4, f.labels.join(" | "));
  pass("thin bar, compact bold small type", f.navFont[0] === "12px" && Number(f.navFont[1]) >= 700 && f.headerH <= 48, `${f.navFont.join("/")} h=${f.headerH}`);
  pass("bar is translucent Phantom Black with backdrop blur", /rgba\(0, 0, 0, 0\.[4-8]/.test(f.bar.bg) && /blur/.test(f.bar.blur), `${f.bar.bg} ${f.bar.blur}`);
  pass("palette: Glacier Blue removed", !f.glacier);
  const tok = await page.evaluate(() => { const s = getComputedStyle(document.documentElement); return [s.getPropertyValue("--c-burgundy").trim(), s.getPropertyValue("--c-glacier-blue").trim()]; });
  pass("palette: Burgundy #6B303B token present, no Glacier token", /6b303b/i.test(tok[0]) && tok[1] === "", tok.join(" / "));

  // Logo: Y-axis coin, full turn, no perspective, two distinct times differ.
  const coin = await page.evaluate(async () => {
    const el = document.querySelector("[data-logo-spinner]");
    const cs = getComputedStyle(el);
    const a = cs.transform;
    await new Promise((r) => setTimeout(r, 1200));
    const b = getComputedStyle(el).transform;
    const anim = el.getAnimations()[0];
    const kf = anim?.effect?.getKeyframes?.() ?? [];
    return { name: cs.animationName, a, b, kf: kf.map((k) => k.transform), dur: cs.animationDuration };
  });
  pass("logo turns about the Y axis (upright spinning coin, full 360°)", /coin/.test(coin.name) && coin.kf.some((t) => /rotateY\(360deg\)/.test(t)) && coin.kf.every((t) => !/rotateZ|rotate\(/.test(t)) && coin.a !== coin.b, `${coin.name} ${coin.dur}`);
  pass("logo slow and continuous (≥ 10 s per turn, linear)", parseFloat(coin.dur) >= 10, coin.dur);
  const m3 = await page.evaluate(() => {
    const layers = [...document.querySelectorAll("[data-metal-coin] [data-logo-spinner] > *")];
    const z = layers.map((l) => new DOMMatrix(getComputedStyle(l).transform).m43);
    const link = document.querySelector("[data-logo-link]");
    return {
      layers: layers.length,
      depth: Math.max(...z) - Math.min(...z),
      faces: layers.filter((l) => l.dataset.face).map((l) => l.dataset.face).sort().join(","),
      preserve: getComputedStyle(document.querySelector("[data-logo-spinner]")).transformStyle,
      mask: getComputedStyle(layers[0]).maskImage || getComputedStyle(layers[0]).webkitMaskImage,
      inBar: !!link.closest("[data-nav-bar]"),
      linkBg: getComputedStyle(link).backgroundColor,
      width: link.getBoundingClientRect().width,
    };
  });
  pass("logo: extruded 3D object with genuine thickness (stacked layers, preserve-3d)", m3.layers >= 9 && m3.depth >= 4 && m3.preserve === "preserve-3d" && m3.faces === "back,front", `${m3.layers} layers, ${m3.depth.toFixed(1)}px deep`);
  pass("logo: the original mark (approved mask derivative), no backing plate", /donkor-logo-mask/.test(m3.mask) && /rgba\(0, 0, 0, 0\)|transparent/.test(m3.linkBg));
  pass("logo independent of the navigation bar", !m3.inBar);

  // Motion stop pauses the logo.
  await page.click("[data-ambient-toggle]");
  const paused = await page.evaluate(() => getComputedStyle(document.querySelector("[data-logo-spinner]")).animationPlayState);
  pass("motion stop pauses the logo", paused === "paused");
  await page.click("[data-ambient-toggle]");

  // Footer.
  const foot = await page.evaluate(() => ({
    links: [...document.querySelectorAll("#site-footer nav a")].map((a) => a.textContent.trim()),
    copy: document.querySelector("#site-footer")?.textContent ?? "",
  }));
  pass("footer: contact, information, shipping, returns, privacy", foot.links.join(",") === "Contact,Information,Shipping,Returns,Privacy", foot.links.join(","));
  pass("footer: copyright + compact motion control", /©\s*\d{4} DONKOR/.test(foot.copy) && /Pause motion|Play motion/.test(foot.copy));

  // Dropdown: hover opens; contents; compact; Escape; click outside; keyboard.
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(700);
  await page.hover("[data-shop-toggle]");
  await wait(350);
  const dd = await page.evaluate(() => {
    const m = document.querySelector("[data-shop-menu]");
    const r = m.getBoundingClientRect();
    return {
      visible: getComputedStyle(m).visibility === "visible",
      items: [...m.querySelectorAll("nav[aria-label='Shop'] a")].map((a) => a.textContent.trim()),
      w: r.width,
      h: r.height,
    };
  });
  pass("Shop dropdown opens on hover", dd.visible);
  pass("dropdown lists every selling department", dd.items.join(",").toUpperCase() === "ALL,EXCLUSIVE,1/1,LIMITED,READY-TO-WEAR,COLLECTIONS,SUPPLY,HOME SUPPLY", dd.items.join(","));
  pass("Archive / Information are not Shop departments", !dd.items.includes("Archive") && !dd.items.includes("Information"));
  pass("dropdown is compact (not full-screen)", dd.w < 480 && dd.h < 600, `${Math.round(dd.w)}×${Math.round(dd.h)}`);
  await page.mouse.move(1000, 600);
  await wait(500);
  pass("hover-opened dropdown closes when the pointer leaves", (await page.getAttribute("[data-shop-toggle]", "aria-expanded")) === "false");

  await page.focus("[data-shop-toggle]");
  await page.keyboard.press("Enter");
  await wait(150);
  const focused = await page.evaluate(() => document.activeElement?.textContent?.trim());
  pass("keyboard: Enter opens and focuses the first link", focused === "All", focused);
  await page.keyboard.press("ArrowDown");
  pass("keyboard: ArrowDown moves through links", (await page.evaluate(() => document.activeElement?.textContent?.trim())) === "Exclusive");
  await page.keyboard.press("Escape");
  await wait(100);
  const afterEsc = await page.evaluate(() => [document.querySelector("[data-shop-toggle]").getAttribute("aria-expanded"), document.activeElement?.hasAttribute("data-shop-toggle")]);
  pass("Escape closes and returns focus to Shop", afterEsc[0] === "false" && afterEsc[1] === true);
  await page.click("[data-shop-toggle]");
  await page.mouse.click(1100, 700);
  await wait(100);
  pass("click outside closes", (await page.getAttribute("[data-shop-toggle]", "aria-expanded")) === "false");
  await page.click("[data-shop-toggle]");
  await page.click("[data-shop-menu] a[href='/shop/exclusive']");
  await page.waitForURL("**/shop/exclusive");
  await wait(450); // fade-out
  pass("selecting a department closes the dropdown", (await page.getAttribute("[data-shop-toggle]", "aria-expanded")) === "false" && !(await page.isVisible("[data-shop-menu] a[href='/shop/exclusive']")));
  pass("Burgundy studio strip on the homepage only", !(await page.$("[data-studio-clock]")));
  pass("one navigation system: no departmental menu on Shop pages", (await page.$$("main nav")).length === 0);
  // Hide on scroll down, return on scroll up; the logo stays visible.
  await page.mouse.wheel(0, 800);
  await wait(700);
  const down = await page.evaluate(() => ({ hidden: document.querySelector("[data-site-chrome]").hasAttribute("data-hidden"), barBottom: document.querySelector("[data-nav-bar]").getBoundingClientRect().bottom, logo: document.querySelector("[data-logo-link]").getBoundingClientRect() }));
  pass("bar hides on scroll down; the logo stays visible", down.hidden && down.barBottom <= 1 && down.logo.top >= 0 && down.logo.bottom > 10, JSON.stringify({ b: down.barBottom, l: Math.round(down.logo.top) }));
  await page.mouse.wheel(0, -200);
  await wait(700);
  pass("bar returns on scroll up", await page.evaluate(() => !document.querySelector("[data-site-chrome]").hasAttribute("data-hidden") && document.querySelector("[data-nav-bar]").getBoundingClientRect().top >= 0));
  await ctx.close();
}

// Mobile / touch dropdown.
{
  const { ctx, page } = await open("/", { ...devices["iPhone 13"] });
  await page.tap("[data-shop-toggle]");
  await wait(250);
  const m = await page.evaluate(() => ({
    label: document.querySelector("[data-shop-toggle]").innerText.trim(),
    open: document.querySelector("[data-shop-toggle]").getAttribute("aria-expanded"),
    more: [...document.querySelectorAll("[data-shop-menu] ul[aria-label='More'] a")].filter((a) => a.offsetParent).map((a) => a.textContent.trim()),
    logo: document.querySelector("[data-logo-link]").getBoundingClientRect().width,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }));
  pass("mobile: tap opens the menu (touch equivalent)", m.open === "true", m.label);
  pass("mobile: Archive and Information reachable, outside the Shop group", m.more.join(",") === "Archive,Information");
  pass("mobile: no horizontal overflow", !m.overflow);
  pass("mobile: rotating logo visible, independent", m.logo > 40, String(m.logo));
  await ctx.close();
}

// Reduced motion: logo and film still.
{
  const { ctx, page } = await open("/", { ...desktop, reducedMotion: "reduce" });
  const r = await page.evaluate(() => ({
    logo: getComputedStyle(document.querySelector("[data-logo-spinner]")).animationName,
    film: document.querySelector("[data-campaign-film] video").paused,
  }));
  pass("reduced motion: logo still, film not playing", r.logo === "none" && r.film, JSON.stringify(r));
  await ctx.close();
}

// ---- Homepage ----------------------------------------------------------------
{
  const { ctx, page } = await open("/", { ...desktop, timezoneId: "Asia/Tokyo" });
  const h = await page.evaluate(() => {
    const order = [...document.querySelectorAll("[data-campaign], [data-shop-new], [data-collection], [data-home-supply]")].map((e) =>
      e.hasAttribute("data-campaign") ? "film" : e.hasAttribute("data-shop-new") ? "shop-new" : e.hasAttribute("data-collection") ? "collection" : "supply",
    );
    const sn = document.querySelector("[data-shop-new] h2");
    const blue = sn?.querySelector("span");
    const film = document.querySelector("[data-campaign-film]").getBoundingClientRect();
    const v = document.querySelector("[data-campaign-film] video");
    const clock = document.querySelector("[data-studio-clock]");
    const ny = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "2-digit", hour12: false }).format(new Date());
    const art = document.querySelector("[data-background-proof]");
    return {
      order,
      film: { left: film.left, right: window.innerWidth - film.right, ratio: film.width / film.height, top: film.top, bottom: film.bottom },
      poster: v.getAttribute("poster"),
      preload: v.getAttribute("preload"),
      buttons: [...document.querySelectorAll("[data-campaign-film] button")].filter((b) => b.getBoundingClientRect().width > 2).length,
      overlays: [...document.querySelectorAll("[data-campaign-film] > *")].filter((e) => e.tagName !== "VIDEO" && e.getBoundingClientRect().width > 2).length,
      clockText: clock.innerText,
      clockHour: clock.querySelector("[data-clock-time]").textContent.slice(0, 2),
      ny,
      zone: clock.dataset.timeZone,
      collection: [...document.querySelectorAll("[data-collection] a[href^='/product/']")].map((a) => a.getAttribute("href")),
      collectionVideo: document.querySelectorAll("[data-collection] video").length,
      collectionLink: document.querySelector("[data-collection] a[href='/shop/ready-to-wear']") != null,
      shopNew: sn?.innerText.replace(/\s+/g, " ").toUpperCase(),
      shopNewBlue: blue ? [getComputedStyle(blue).color, blue.textContent] : null,
      shopNewSize: sn ? parseFloat(getComputedStyle(sn).fontSize) : 0,
      shopNewWeight: sn ? getComputedStyle(sn).fontWeight : "",
      shopNewGap: sn ? sn.getBoundingClientRect().top - film.bottom : 999,
      homeBg: getComputedStyle(document.querySelector("main > div")).backgroundColor,
      strip: (() => { const st = document.querySelector("[data-studio-clock]"); const r = st.getBoundingClientRect(); return { bg: getComputedStyle(st).backgroundColor, h: r.height, center: Math.abs(r.left + r.width / 2 - innerWidth / 2) < 2, inChrome: !!st.closest("[data-site-chrome]") }; })(),
      editorialPlaceholders: document.querySelectorAll("[data-editorial] [data-placeholder]").length,
      editorialImgs: document.querySelectorAll("[data-editorial] img").length,
      spin: document.querySelectorAll("main [data-hover-spin], main [data-rotation-viewer]").length,
      supplyLink: document.querySelector("[data-home-supply] a[href='/shop/supply/home']") != null,
      art: art ? Number(getComputedStyle(art).opacity) : null,
      artOverFilm: art ? Number(getComputedStyle(art).zIndex) < 0 : false,
      pinned: [...document.querySelectorAll("main *")].some((e) => e.classList.contains("pin-spacer")),
    };
  });
  pass("homepage order: film → SHOP NEW → collection → Home Supply", h.order.join(",") === "film,shop-new,collection,supply", h.order.join(","));
  pass("homepage predominantly Phantom Black", h.homeBg === "rgb(0, 0, 0)", h.homeBg);
  pass("film unframed: edge to edge, 16:9", h.film.left === 0 && h.film.right === 0 && Math.abs(h.film.ratio - 16 / 9) < 0.02, h.film.ratio.toFixed(3));
  pass("film separated from the logo (starts below the chrome)", h.film.top >= 40, String(h.film.top));
  pass("SHOP NEW directly under the film, compact heavyweight", h.shopNew === "SHOP NEW" && h.shopNewGap < 60 && Number(h.shopNewWeight) >= 800 && h.shopNewSize <= 64, `${h.shopNewSize}px/${h.shopNewWeight}, gap ${Math.round(h.shopNewGap)}`);
  pass("SHOP NEW: selective DONKOR Blue emphasis (large text only)", h.shopNewBlue && h.shopNewBlue[0] === "rgb(0, 102, 237)" && /new/i.test(h.shopNewBlue[1]) && h.shopNewSize >= 24, JSON.stringify(h.shopNewBlue));
  pass("Burgundy strip: thin, centred, in the chrome", h.strip.bg === "rgb(107, 48, 59)" && h.strip.h <= 24 && h.strip.center && h.strip.inChrome, JSON.stringify(h.strip));
  pass("film: poster first, no overlays, no visible pause button", !!h.poster && h.preload === "none" && h.buttons === 0 && h.overlays === 0);
  pass("clock shows studio time (America/New_York), not the visitor's zone", h.zone === "America/New_York" && h.clockHour === h.ny, `${h.clockHour} vs NY ${h.ny}`);
  pass("clock shows date, time and location only", /\d{4}/.test(h.clockText) && /\d{2}:\d{2}:\d{2}/.test(h.clockText) && /Atlanta, GA/i.test(h.clockText), h.clockText.replace(/\n/g, " | "));
  pass("collection row leads with the jacket + trousers, still", h.collection.slice(0, 2).join(",") === "/product/leather-jacket,/product/leather-trousers" && h.collection.length <= 4 && h.collectionVideo === 0, h.collection.join(","));
  pass("collection leads to Ready-to-wear", h.collectionLink);
  pass("photography under SHOP NEW: authentic images only", h.editorialPlaceholders === 0 && h.editorialImgs >= 3);
  pass("no rotation or spin on the homepage; nothing pinned", h.spin === 0 && !h.pinned);
  pass("Home Supply discovery links to Shop › Supply › Home", h.supplyLink);
  pass("background concept proof: slightly more visible, still subtle, behind content", h.art != null && h.art > 0.07 && h.art <= 0.16 && h.artOverFilm, String(h.art));
  await ctx.close();
}

// ---- Shop ------------------------------------------------------------------
{
  const { ctx, page } = await open("/shop");
  const all = await page.evaluate(() => [...document.querySelectorAll("[data-product]")].map((e) => e.dataset.product));
  pass("Shop › All: unified catalogue (18 line-sheet products listed)", all.length === 18, String(all.length));
  pass("drafts to reconcile are not published", !all.some((s) => /graphic-t-shirt|measuring-tape|white-fur|silver-buckle/.test(s)));
  pass("no Sculpt Leggings; brown jacket not in Shop", !all.some((s) => /sculpt|brown/.test(s)));
  const banned = await page.evaluate(() => /backorder|waitlist|wait list|restock|notify me|back in stock/i.test(document.body.innerText));
  pass("no backorders, waitlists or restock notices", !banned);
  const square = await page.evaluate(() => [...document.querySelectorAll("[data-frame] > *")].every((e) => { const r = e.getBoundingClientRect(); return Math.abs(r.width - r.height) < 2; }));
  pass("square product containers", square);
  const lay = await page.evaluate(() => {
    const tiles = [...document.querySelectorAll("[data-product]")];
    const top = tiles[0].getBoundingClientRect().top;
    return {
      perRow: tiles.filter((t) => Math.abs(t.getBoundingClientRect().top - top) < 2).length,
      w: tiles[0].getBoundingClientRect().width,
      chalk: [...document.querySelectorAll("[data-frame] [data-still]")].every((e) => /241, 240, 234/.test(getComputedStyle(e).backgroundColor) || e.dataset.still === "placeholder"),
      spin: document.querySelectorAll("main video, [data-hover-spin], [data-rotation-viewer]").length,
      ground: getComputedStyle(document.querySelector("[data-shop-view]")).backgroundColor,
    };
  });
  pass("All: four per row, smaller squares (desktop)", lay.perRow === 4 && lay.w < 360, `${lay.perRow} × ${Math.round(lay.w)}px`);
  pass("uniform Chalk containers on the Phantom Black shop ground", lay.chalk && lay.ground === "rgb(0, 0, 0)");
  pass("no rotation in the catalogue", lay.spin === 0);
  const filters = await page.evaluate(() => [...document.querySelectorAll("[data-filter]")].map((b) => b.dataset.filter));
  pass("style filters generated from real styles", filters.join(",") === "all,outerwear,pants,tops,knitwear,shorts,accessories,home", filters.join(","));
  await page.click("[data-filter='accessories']");
  const acc = await page.evaluate(() => [...document.querySelectorAll("[data-product]")].map((e) => e.dataset.product));
  pass("Accessories is a filter (scarf, belt)", acc.join(",") === "wool-shimmer-scarf,leather-belt", acc.join(","));
  await ctx.close();
}
{
  const { ctx, page } = await open("/shop/exclusive");
  const ex = await page.evaluate(() => {
    const tiles = [...document.querySelectorAll("[data-product]")];
    const xs = new Set(tiles.map((t) => Math.round(t.getBoundingClientRect().left)));
    const ended = document.querySelector("[data-product='wool-yarn-shorts']");
    return {
      count: tiles.length,
      perRow: xs.size,
      size: Math.round(tiles[0].getBoundingClientRect().width),
      spin: document.querySelectorAll("[data-hover-spin]").length,
      endedText: ended.innerText,
      endedBlur: getComputedStyle(ended.querySelector("[data-frame] > * > *")).filter,
      groups: [...document.querySelectorAll("[data-edition-group]")].map((g) => g.dataset.editionGroup),
      alt: document.querySelectorAll("[data-alternate]").length,
    };
  });
  pass("Exclusive: one large square per row", ex.perRow === 1 && ex.size >= 560, `${ex.count} tiles, ${ex.size}px`);
  pass("Exclusive: subcategories 1/1 then Limited", ex.groups.join(",") === "1/1,Limited", ex.groups.join(","));
  pass("Exclusive: still — no spin, no alternate", ex.spin === 0 && ex.alt === 0);
  pass("ended unsold 1/1: blurred, marked Ended, never 'sold out'", /blur/.test(ex.endedBlur) && /Ended/.test(ex.endedText) && !/sold out/i.test(ex.endedText), ex.endedText.replace(/\n/g, " "));
  await page.hover("[data-product='wool-yarn-shorts'] a");
  await page.focus("[data-product='wool-yarn-shorts'] a");
  const still = await page.evaluate(() => getComputedStyle(document.querySelector("[data-product='wool-yarn-shorts'] [data-frame] > * > *")).filter);
  pass("ended auction: blur stays on hover and focus", /blur/.test(still), still);
  // Sold out (no sold-out product exists in the line sheet: exercise the rule on a tile).
  await page.evaluate(() => { const t = document.querySelector("[data-product='printed-donkorduroy']"); t.dataset.blurred = "sold-out"; });
  await page.mouse.move(5, 5);
  await wait(700);
  const so1 = await page.evaluate(() => getComputedStyle(document.querySelector("[data-product='printed-donkorduroy'] [data-frame] > * > *")).filter);
  await page.hover("[data-product='printed-donkorduroy'] [data-frame]");
  await wait(700);
  const so2 = await page.evaluate(() => getComputedStyle(document.querySelector("[data-product='printed-donkorduroy'] [data-frame] > * > *")).filter);
  await page.mouse.move(5, 5);
  await wait(700);
  const so3 = await page.evaluate(() => getComputedStyle(document.querySelector("[data-product='printed-donkorduroy'] [data-frame] > * > *")).filter);
  pass("sold out: blurred, sharpens on hover, blur restored on leave", /blur/.test(so1) && so2 === "none" && /blur/.test(so3), [so1, so2, so3].join(" → "));
  const auc = await page.evaluate(() => document.querySelector("[data-product='wool-turtleneck-sweater']").innerText);
  pass("Exclusive auction tile: status, current bid, time, test label", /Auction open/.test(auc) && /\$/.test(auc) && /Test data/.test(auc), auc.replace(/\n/g, " "));
  const one = await page.goto(BASE + "/shop/exclusive/one-of-one").then(() => page.evaluate(() => [...document.querySelectorAll("[data-product]")].map((e) => e.dataset.product)));
  pass("Exclusive › 1/1 view", one.length === 4, one.join(","));
  const lim = await page.goto(BASE + "/shop/exclusive/limited").then(() => page.evaluate(() => [...document.querySelectorAll("[data-product]")].map((e) => e.dataset.product)));
  pass("Limited: fixed-price, never auctioned", !(await page.evaluate(() => /Auction|Current bid/i.test(document.querySelector("main").innerText))));
  pass("Exclusive › Limited view", lim.join(",") === "waxed-all-over-print-denim,alpaca-wool-hoodie,printed-donkorduroy", lim.join(","));
  const hist = await page.evaluate(() => /\$159|\$150|\$120/.test(document.body.innerText));
  pass("historical prices never shown as current", !hist);
  await ctx.close();
}
{
  const { ctx, page } = await open("/shop/ready-to-wear");
  const r = await page.evaluate(() => {
    const row = document.querySelector("[data-featured-row]");
    const grid = [...document.querySelectorAll("[data-product]:not([data-featured])")];
    const xs = new Set(grid.map((t) => Math.round(t.getBoundingClientRect().left)));
    return {
      featured: row ? [...row.querySelectorAll("[data-product]")].map((e) => e.dataset.product) : [],
      overflowX: row ? getComputedStyle(row).overflowX : "",
      perRow: xs.size,
      meta: document.querySelector("[data-product='leather-jacket']").innerText,
      alt: document.querySelectorAll("[data-product='leather-jacket'] [data-alternate]").length,
      spin: document.querySelectorAll("main video, [data-hover-spin]").length,
    };
  });
  pass("RTW: horizontal featured row (the collection)", r.featured.join(",") === "leather-jacket,leather-trousers" && r.overflowX === "auto", r.featured.join(","));
  pass("RTW: two per row below", r.perRow === 2, String(r.perRow));
  pass("RTW: name, price, size/availability", /Leather jacket/i.test(r.meta) && /Price to be confirmed/.test(r.meta) && /XS–XL/.test(r.meta), r.meta.replace(/\n/g, " "));
  pass("RTW: on-model alternate only where authentic photography exists; no spin in tiles", r.alt === 1 && r.spin === 0);
  const op = () => page.evaluate(() => getComputedStyle(document.querySelector("[data-product='leather-jacket'] [data-still-alt]")).opacity);
  const o1 = await op();
  await page.hover("[data-product='leather-jacket'] [data-frame]");
  await wait(900);
  const o2 = await op();
  await page.mouse.move(5, 5);
  await wait(900);
  pass("RTW: hover cross-fades isolated garment → on-model photograph, and back", o1 === "0" && o2 === "1" && (await op()) === "0", `${o1} → ${o2}`);
  await page.focus("[data-product='leather-jacket'] a");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await wait(900);
  pass("RTW: keyboard focus shows the alternate too", (await op()) === "1");
  const coll = await page.goto(BASE + "/shop/ready-to-wear/collections").then(() => page.evaluate(() => [...document.querySelectorAll("[data-product]")].map((e) => e.dataset.product)));
  pass("RTW › Collections", coll.join(",") === "leather-jacket,leather-trousers", coll.join(","));
  await page.goto(BASE + "/shop/ready-to-wear/standalone");
  pass("Standalone garments removed (old URL → Ready-to-wear)", page.url().endsWith("/shop/ready-to-wear"));
  await page.click("[data-filter='tops']");
  const tops = await page.evaluate(() => [...document.querySelectorAll("[data-product]")].map((e) => e.dataset.product));
  pass("independent RTW garments stay in their style categories (Tops)", tops.join(",") === "spaghetti-button-down-shirt,baby-ringer-tee,corset", tops.join(","));
  await ctx.close();
}
{
  const { ctx, page } = await open("/shop/supply/home");
  const s = await page.evaluate(() => ({
    cols: getComputedStyle(document.querySelector("ul[aria-label='Home Supply']")).gridTemplateColumns.split(" ").length,
    title: document.querySelector("h1").innerText,
    text: document.querySelector("main").innerText,
    items: [...document.querySelectorAll("[data-product]")].map((e) => e.dataset.product),
    add: document.querySelectorAll("[data-compact-add]").length,
  }));
  pass("Home Supply: renamed, 4 per row", /home supply/i.test(s.title) && s.cols === 4, `${s.title} ${s.cols}`);
  pass("Supply: no price in the grid", !/\$|Price/.test(s.text.replace(/Supply|Home/g, "")));
  pass("Supply: Home Supply only (dog bowl set; no invented homeware)", s.items.join(",") === "dog-bowl-set", s.items.join(","));
  pass("Supply: compact purchase", s.add === 1);
  await page.click("[data-compact-add]");
  await wait(200);
  pass("compact purchase adds to the prototype bag", /\(1\)/.test(await page.textContent("[data-bag-count]")));
  await ctx.close();
}

// ---- Bag drawer (Rev 05 §13) -----------------------------------------------------
for (const [label, opts, lo, hi] of [["desktop", desktop, 0.28, 0.4], ["mobile", { ...devices["iPhone 13"] }, 0.84, 0.92]]) {
  const { ctx, page } = await open("/shop/supply/home", opts);
  await page.click("[data-compact-add]");
  await page.evaluate(() => window.scrollTo(0, 320));
  await wait(300);
  await page.evaluate(() => window.scrollTo(0, scrollY - 30)); // a small scroll up reveals the bar
  await wait(500);
  const y0 = await page.evaluate(() => scrollY);
  await page.click("[data-bag-button]");
  await wait(700);
  const d = await page.evaluate(() => {
    const dlg = document.querySelector("dialog[open]");
    const r = dlg.getBoundingClientRect();
    const cs = getComputedStyle(dlg);
    const count = dlg.querySelector("[data-bag-heading-count]");
    const co = dlg.querySelector("[data-bag-checkout]");
    const foot = dlg.querySelector("footer").getBoundingClientRect();
    const sub = dlg.querySelector("[data-bag-subtotal]").getBoundingClientRect();
    return {
      frac: r.width / innerWidth,
      right: Math.round(innerWidth - r.right),
      bg: cs.backgroundColor,
      blur: cs.backdropFilter || cs.webkitBackdropFilter,
      heading: dlg.querySelector("h2").innerText.replace(/\s+/g, " "),
      countColor: getComputedStyle(count).color,
      checkoutBg: getComputedStyle(co).backgroundColor,
      checkoutSize: parseFloat(getComputedStyle(co).fontSize),
      lines: dlg.querySelectorAll("[data-bag-line]").length,
      thumb: dlg.querySelectorAll("[data-bag-thumb]").length,
      controls: ["Decrease quantity", "Increase quantity"].every((l) => dlg.querySelector(`[aria-label='${l}']`)) && /Remove/.test(dlg.innerText) && !!dlg.querySelector("[data-bag-continue]") && !!dlg.querySelector("[data-dialog-close]"),
      footBottom: Math.abs(r.bottom - foot.bottom),
      subInFoot: sub.top >= foot.top && co.getBoundingClientRect().top >= foot.top,
      extraLinks: [...dlg.querySelectorAll("a")].filter((a) => !a.closest("[data-bag-line]") && !a.hasAttribute("data-bag-checkout")).length,
      promo: /recommend|you may also|promo|discount|sale/i.test(dlg.innerText),
    };
  });
  pass(`bag (${label}): right-hand drawer ≈ ${label === "desktop" ? "1/3" : "85–90%"} width`, d.right === 0 && d.frac >= lo && d.frac <= hi, d.frac.toFixed(2));
  pass(`bag (${label}): dark, translucent, subtly blurred`, /rgba\(0, 0, 0, 0\.[5-8]/.test(d.bg) && /blur/.test(d.blur), `${d.bg} ${d.blur}`);
  pass(`bag (${label}): bold "Bag" heading with a DONKOR Blue count`, /^BAG 1/i.test(d.heading) && d.countColor === "rgb(0, 102, 237)", d.heading);
  pass(`bag (${label}): line with thumbnail, quantity, remove; continue + close`, d.lines === 1 && d.thumb === 1 && d.controls);
  pass(`bag (${label}): DONKOR Blue checkout (large text), subtotal at the bottom`, d.checkoutBg === "rgb(0, 102, 237)" && d.checkoutSize >= 18.66 && d.footBottom <= 2 && d.subInFoot, `${d.checkoutSize}px`);
  pass(`bag (${label}): no recommendations, promotions or unrelated merchandise`, d.extraLinks === 0 && !d.promo);
  await page.keyboard.press("Escape");
  await wait(700);
  pass(`bag (${label}): closing keeps the page and scroll position`, Math.abs((await page.evaluate(() => scrollY)) - y0) <= 2 && page.url().endsWith("/shop/supply/home"));
  const manu = await page.evaluate(() => [...document.querySelectorAll("form")].length);
  pass("manufacturing: no page or form", manu === 0 && (await page.goto(BASE + "/supply")).url().endsWith("/shop/supply/home"));
  await ctx.close();
}

// ---- Product pages ------------------------------------------------------------
{
  const { ctx, page } = await open("/product/jacket-001");
  pass("one canonical URL: /product/jacket-001 → /product/leather-jacket", page.url().endsWith("/product/leather-jacket"));
  const rtw = await page.evaluate(() => ({
    variant: document.querySelector("[data-product-variant]")?.dataset.productVariant,
    rotation: document.querySelectorAll("[data-rotation-viewer], [aria-label*='Interactive rotation'], [role='img'][aria-label*='rotation']").length,
    panel: !!document.querySelector("[data-purchase-panel]"),
    photo: [...document.querySelectorAll("#spread img")].length,
    origin: /fabric origin|country of origin/i.test(document.body.innerText),
    sections: [...document.querySelectorAll("#information button, #information summary, #information h3")].map((e) => e.textContent.trim()),
  }));
  pass("RTW page: 360° rotation, purchase panel beside the artwork", rtw.variant === "rtw" && rtw.rotation >= 1 && rtw.panel, JSON.stringify(rtw.variant));
  pass("RTW page: supplied photography in the spread", rtw.photo >= 1);
  pass("product information: no fabric-origin field", !rtw.origin);
  for (const [path, variant] of [["/product/waxed-all-over-print-denim", "exclusive"], ["/product/wool-turtleneck-sweater", "exclusive"], ["/product/dog-bowl-set", "supply"]]) {
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    const v = await page.evaluate(() => ({
      variant: document.querySelector("[data-product-variant]")?.dataset.productVariant,
      rotation: document.querySelectorAll("canvas, [data-hover-spin], video").length,
      text: document.querySelector("main").innerText,
    }));
    pass(`${path}: ${variant} page, no rotation`, v.variant === variant && v.rotation === 0);
    if (variant === "supply") pass("Supply page: price, dimensions, materials, delivery; compact purchase", /Price/.test(v.text) && /Dimensions/.test(v.text) && /Materials/.test(v.text) && /Delivery/.test(v.text) && /Add to bag/.test(v.text) && /Home Supply/.test(v.text));
    if (path.includes("turtleneck")) pass("1/1 page: test data clearly labelled; no designer statement", /Test data — not a live auction/.test(v.text) && !/designer statement|statement/i.test(v.text));
  }
  for (const [from, to] of [["/collection", "/shop/ready-to-wear/collections"], ["/ready-to-wear", "/shop/ready-to-wear"], ["/homeware", "/shop/supply/home"], ["/home", "/shop/supply/home"]]) {
    await page.goto(BASE + from);
    pass(`redirect ${from} → ${to}`, page.url().endsWith(to));
  }
  const draft = await page.goto(BASE + "/product/graphic-t-shirt");
  pass("draft product has no public page", draft.status() === 404);
  await ctx.close();
}

// ---- Auction prototype ---------------------------------------------------------
{
  const { ctx, page } = await open("/product/number-3-wool-sweater");
  const read = () => page.evaluate(() => ({
    status: document.querySelector("[data-auction-panel] [data-auction-status]")?.textContent,
    current: document.querySelector("[data-auction-panel] [data-auction-current]")?.textContent,
    min: document.querySelector("[data-auction-panel] [data-auction-minimum]")?.textContent,
    rem: document.querySelector("[data-auction-panel] [data-auction-remaining]")?.textContent,
    live: document.querySelector("[data-auction-panel] [role='status']")?.textContent,
    text: document.querySelector("[data-auction-panel]")?.innerText ?? "",
  }));
  let a = await read();
  pass("auction public view: status, current bid, time remaining, next minimum", a.status === "Auction open" && a.current === "$525" && a.min === "$550" && /^\d+:\d{2}$/.test(a.rem), JSON.stringify([a.current, a.min, a.rem]));
  pass("auction public view: no bidder identity, history or count", !/bidder|history|\d+ bids?\b/i.test(a.text.replace(/second-place bidder/, "")));
  await page.click("text=Place a bid");
  await page.fill("[data-bid-amount]", "600");
  await page.click("[data-bid-submit]");
  a = await read();
  pass("bidding requires verified payment and accepted terms", /Verify a payment method/.test(a.live) && a.current === "$525");
  await page.check("[data-verify]");
  await page.check("[data-terms]");
  await page.fill("[data-bid-amount]", "530");
  await page.click("[data-bid-submit]");
  a = await read();
  pass("bid below the next minimum is refused", /at least the next minimum/.test(a.live) && a.current === "$525");
  // Wait until inside the final two minutes, then bid: the close moves to bid + 2 min.
  const secs = (r) => { const [m, s] = r.split(":").map(Number); return m * 60 + s; };
  while (secs((await read()).rem) > 115) await wait(1000);
  const before = secs((await read()).rem);
  await page.fill("[data-bid-amount]", "550");
  await page.click("[data-bid-submit]");
  await wait(300);
  a = await read();
  pass("extended close: a bid in the final 2 minutes resets the close to 2:00", a.current === "$550" && secs(a.rem) >= 118 && secs(a.rem) > before && /two minutes/.test(a.live), `${before}s → ${a.rem}`);
  pass("next minimum = current + increment", a.min === "$575");

  await page.goto(BASE + "/product/waxed-denim-cropped-jacket", { waitUntil: "networkidle" });
  a = await read();
  pass("closed auction: no bidding, public status 'Auction closed'", a.status === "Auction closed" && !(await page.$("[data-bid-submit]")));
  await page.click("text=Payment fails");
  pass("payment failure → 24-hour recovery; no relisting; second bidder never charged", /24-hour recovery window/.test(await page.innerText("[data-auction-panel]")));
  await page.click("text=Payment succeeds");
  pass("paid → moves to Archive", /moves to Archive/.test(await page.innerText("[data-auction-panel]")));
  await ctx.close();
}
{
  // D-080: payment not recovered within 24 hours → closed and blurred until
  // manually relisted or removed; never relisted, next bidder never charged.
  const { ctx, page } = await open("/product/waxed-denim-cropped-jacket");
  await page.click("text=Payment fails");
  await page.click("[data-advance-24h]");
  const u = await page.evaluate(() => ({
    text: document.querySelector("[data-auction-panel]").innerText,
    blur: getComputedStyle(document.querySelector("[data-product-variant] [data-blurred] > *")).filter,
    bid: !!document.querySelector("[data-bid-submit]"),
  }));
  pass("unrecovered after 24 h: closed and blurred until manually relisted or removed", /closed and blurred until DONKOR relists or removes it/.test(u.text) && /blur/.test(u.blur) && !u.bid, u.blur);
  await page.goto(BASE + "/shop/exclusive/one-of-one", { waitUntil: "networkidle" });
  await page.hover("[data-product='waxed-denim-cropped-jacket'] a");
  const t = await page.evaluate(() => {
    const el = document.querySelector("[data-product='waxed-denim-cropped-jacket']");
    return { blur: getComputedStyle(el.querySelector("[data-frame] > * > *")).filter, text: el.innerText };
  });
  pass("unrecovered listing stays blurred in Shop (hover included), 'Auction closed', never 'sold out'", /blur/.test(t.blur) && /Auction closed/.test(t.text) && !/sold out/i.test(t.text), t.text.replace(/\n/g, " "));
  await ctx.close();
}

// ---- Archive -------------------------------------------------------------------
{
  const { ctx, page } = await open("/archive");
  const g = await page.evaluate(() => ({
    brown: !!document.querySelector("[data-archive-tile='brown-textured-jacket'] img"),
    captions: document.querySelectorAll("[data-archive-grid] figcaption").length,
    groups: [...document.querySelectorAll("[data-archive-grid] h2")].map((h) => h.textContent),
    cols: document.querySelector("[data-archive-grid]").dataset.cols,
    gap: getComputedStyle(document.querySelector("[data-archive-grid] ul")).columnGap,
    touch: getComputedStyle(document.querySelector("[data-archive-grid]")).touchAction,
    viewport: document.querySelector("meta[name='viewport']").content,
  }));
  pass("Archive: brown textured jacket present", g.brown);
  pass("Archive: no location tags without verified metadata (none supplied)", (await page.$$("[data-location-tag]")).length === 0);
  pass("Archive: no captions under tiles; minimal gutters", g.captions === 0 && parseFloat(g.gap) <= 4, g.gap);
  pass("Archive: no fabricated dates (uncertain items ungrouped)", g.groups.join(",") === "Undated", g.groups.join(","));
  pass("Archive: page zoom not disabled globally", !/user-scalable=no|maximum-scale=1/.test(g.viewport) && g.touch.includes("pan"));
  await page.click("[data-zoom-in]");
  const c1 = await page.getAttribute("[data-archive-grid]", "data-cols");
  await page.click("[data-zoom-out]");
  await page.click("[data-zoom-out]");
  const c2 = await page.getAttribute("[data-archive-grid]", "data-cols");
  pass("zoom controls change density", c1 === "4" && c2 === "8", `${g.cols} → ${c1} → ${c2}`);
  await page.focus("[data-archive-grid]");
  await page.keyboard.press("+");
  pass("keyboard + changes density", (await page.getAttribute("[data-archive-grid]", "data-cols")) === "6");
  await page.mouse.move(700, 600);
  await page.mouse.wheel(0, -120);
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -120);
  await page.keyboard.up("Control");
  await wait(100);
  pass("trackpad pinch (ctrl + wheel) zooms in", (await page.getAttribute("[data-archive-grid]", "data-cols")) === "4");
  // Position preserved: the tile at the viewport centre stays put.
  await page.evaluate(() => window.scrollTo(0, 700));
  await wait(150);
  const anchor = await page.evaluate(() => {
    const mid = innerHeight / 2;
    const t = [...document.querySelectorAll("[data-archive-tile]")].map((e) => [e.dataset.archiveTile, e.getBoundingClientRect()]).sort((a, b) => Math.abs(a[1].top + a[1].height / 2 - mid) - Math.abs(b[1].top + b[1].height / 2 - mid))[0];
    return { id: t[0], top: t[1].top };
  });
  await page.click("[data-zoom-in]");
  await wait(150);
  const after = await page.evaluate((id) => document.querySelector(`[data-archive-tile="${id}"]`).getBoundingClientRect().top, anchor.id);
  pass("position preserved when density changes", Math.abs(after - anchor.top) <= 2, `${anchor.id}: ${Math.round(anchor.top)} → ${Math.round(after)}`);
  // Plain wheel still scrolls (no scroll trap).
  const y0 = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 400);
  await wait(400);
  pass("ordinary scrolling not trapped", (await page.evaluate(() => scrollY)) > y0);
  await ctx.close();
}

// ---- Information + language ------------------------------------------------------
{
  const { ctx, page } = await open("/information");
  const i = await page.evaluate(() => ({
    ids: ["contact", "shipping", "returns", "privacy"].every((id) => document.getElementById(id)),
    type: /private-preview fallback/i.test(document.body.innerText),
    themes: /In Plain Sight|Against the Grain|Ordinary Things Out of Place|Experimental Design & Supply|experimental laboratory|streetwear/i.test(document.body.innerText),
  }));
  pass("Information: footer anchors exist", !!i.ids);
  pass("typeface fallback labelled (not presented as the approved face)", i.type);
  pass("internal themes never customer-facing", !i.themes);
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\nRevision 05: ${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
