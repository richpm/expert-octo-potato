/**
 * Revision 04 checks (production build, Chromium). Run against `npm start`.
 *
 * Foundation: no announcement, no custom cursor or review toggles; pinned
 * compact header; upright-coin logo (Y axis, still for reduced motion,
 * paused by the motion stop); compact Shop dropdown (hover, keyboard,
 * touch/click, Escape, click outside); reduced footer.
 * Homepage: order; studio date/time/location (America/New_York, never the
 * visitor's zone); inset 16:9 film; still collection (jacket + trousers);
 * real editorial photographs only; Home Supply link; background proof.
 * Shop: department views and layouts; filters from real styles; persistent
 * blur; "Ended" (never "sold out") for unsold 1/1; no backorder/waitlist/
 * restock; Supply grid without prices; drafts unpublished.
 * Product pages per division; redirects; auction rules (eligibility,
 * minimum, 2-minute extended close, payment recovery, archive);
 * Archive zoom (buttons, keys, pinch, position kept, no captions).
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
    labels: [...document.querySelectorAll("[data-site-chrome] header [data-tone-probe]")].map((e) => e.textContent.replace(/\s+/g, " ").trim()).filter(Boolean),
    navFont: (() => { const s = getComputedStyle(document.querySelector("[data-shop-toggle]")); return [s.fontSize, s.fontWeight]; })(),
    headerH: document.querySelector("[data-site-chrome] header").getBoundingClientRect().height,
  }));
  pass("announcement removed", !f.announcement);
  pass("custom cursor removed; native pointer", !f.customCursor && f.bodyCursor === "auto", f.bodyCursor);
  pass("cursor and logo review toggles removed", f.radios === 0);
  pass("only the main header is pinned", f.fixed.length === 1 && f.fixed[0].includes("[chrome]"), f.fixed.join(","));
  pass("header: Shop · Archive · Information · Bag", ["Shop", "Archive", "Information"].every((l) => f.labels.some((x) => x.startsWith(l))) && f.labels.some((x) => x.startsWith("Bag")), f.labels.join(" | "));
  pass("header compact, small bold type", f.navFont[0] === "12px" && Number(f.navFont[1]) >= 700 && f.headerH <= 70, `${f.navFont.join("/")} h=${f.headerH}`);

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
  pass("logo turns about the Y axis (upright coin, full 360°)", /logo-coin/.test(coin.name) && coin.kf.some((t) => /rotateY\(360deg\)/.test(t)) && coin.a !== coin.b, `${coin.name} ${coin.dur}`);
  pass("logo: no perspective (no distortion)", coin.kf.every((t) => !/perspective/.test(t)));
  pass("logo slow and weighted (≥ 10 s per turn)", parseFloat(coin.dur) >= 10, coin.dur);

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
  pass("dropdown lists every selling department", dd.items.join(",") === "All,Exclusive,1/1,Limited,Ready-to-wear,Collections,Standalone garments,Supply,Home", dd.items.join(","));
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
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }));
  pass("mobile: tap opens the menu (touch equivalent)", m.open === "true", m.label);
  pass("mobile: Archive and Information reachable, outside the Shop group", m.more.join(",") === "Archive,Information");
  pass("mobile: no horizontal overflow", !m.overflow);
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
    const order = [...document.querySelectorAll("[data-campaign], [data-collection], [data-editorial], [data-home-supply]")].map((e) =>
      e.hasAttribute("data-campaign") ? "entrance" : e.hasAttribute("data-collection") ? "collection" : e.hasAttribute("data-editorial") ? "editorial" : "supply",
    );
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
      collectionLink: document.querySelector("[data-collection] a[href='/shop/ready-to-wear/collections']") != null,
      editorialPlaceholders: document.querySelectorAll("[data-editorial] [data-placeholder]").length,
      editorialImgs: document.querySelectorAll("[data-editorial] img").length,
      spin: document.querySelectorAll("main [data-hover-spin], main [data-rotation-viewer]").length,
      supplyLink: document.querySelector("[data-home-supply] a[href='/shop/supply/home']") != null,
      art: art ? Number(getComputedStyle(art).opacity) : null,
      artOverFilm: art ? Number(getComputedStyle(art).zIndex) < 0 : false,
      pinned: [...document.querySelectorAll("main *")].some((e) => e.classList.contains("pin-spacer")),
    };
  });
  pass("homepage order: entrance → collection → editorial → Home Supply", h.order.join(",") === "entrance,collection,editorial,supply", h.order.join(","));
  pass("film inset with gallery margins (not full-bleed)", h.film.left >= 16 && h.film.right >= 16, `${Math.round(h.film.left)} / ${Math.round(h.film.right)}`);
  pass("film 16:9, whole frame in the first view", Math.abs(h.film.ratio - 16 / 9) < 0.01 && h.film.bottom <= 900, h.film.ratio.toFixed(3));
  pass("film: poster first, no overlays, no visible pause button", !!h.poster && h.preload === "none" && h.buttons === 0 && h.overlays === 0);
  pass("clock shows studio time (America/New_York), not the visitor's zone", h.zone === "America/New_York" && h.clockHour === h.ny, `${h.clockHour} vs NY ${h.ny}`);
  pass("clock shows date, time and location only", /\d{4}/.test(h.clockText) && /\d{2}:\d{2}:\d{2}/.test(h.clockText) && /Atlanta, Georgia/.test(h.clockText) && h.clockText.split("\n").length <= 3, h.clockText.replace(/\n/g, " | "));
  pass("collection: leather jacket + trousers only, still", h.collection.join(",") === "/product/leather-jacket,/product/leather-trousers" && h.collectionVideo === 0, h.collection.join(","));
  pass("collection leads to Ready-to-wear", h.collectionLink);
  pass("editorial: real photographs only", h.editorialPlaceholders === 0 && h.editorialImgs >= 2);
  pass("no rotation or spin on the homepage; nothing pinned", h.spin === 0 && !h.pinned);
  pass("Home Supply discovery links to Shop › Supply › Home", h.supplyLink);
  pass("background concept proof: extremely faint, behind content", h.art != null && h.art <= 0.1 && h.artOverFilm, String(h.art));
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
      endedBlur: getComputedStyle(ended.querySelector("[data-frame] > *")).filter,
    };
  });
  pass("Exclusive: one large square per row", ex.perRow === 1 && ex.size >= 600, `${ex.count} tiles, ${ex.size}px`);
  pass("Exclusive: no spin", ex.spin === 0);
  pass("ended unsold 1/1: blurred, marked Ended, never 'sold out'", /blur/.test(ex.endedBlur) && /Ended/.test(ex.endedText) && !/sold out/i.test(ex.endedText), ex.endedText.replace(/\n/g, " "));
  await page.hover("[data-product='wool-yarn-shorts'] a");
  await page.focus("[data-product='wool-yarn-shorts'] a");
  const still = await page.evaluate(() => getComputedStyle(document.querySelector("[data-product='wool-yarn-shorts'] [data-frame] > *")).filter);
  pass("blur stays on hover and focus", /blur/.test(still), still);
  const auc = await page.evaluate(() => document.querySelector("[data-product='wool-turtleneck-sweater']").innerText);
  pass("Exclusive auction tile: status, current bid, time, test label", /Auction open/.test(auc) && /\$/.test(auc) && /Test data/.test(auc), auc.replace(/\n/g, " "));
  const one = await page.goto(BASE + "/shop/exclusive/one-of-one").then(() => page.evaluate(() => [...document.querySelectorAll("[data-product]")].map((e) => e.dataset.product)));
  pass("Exclusive › 1/1 view", one.length === 4, one.join(","));
  const lim = await page.goto(BASE + "/shop/exclusive/limited").then(() => page.evaluate(() => [...document.querySelectorAll("[data-product]")].map((e) => e.dataset.product)));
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
      spin: document.querySelectorAll("[data-product='leather-jacket'] [data-hover-spin]").length,
      otherSpin: document.querySelectorAll("[data-product]:not([data-product='leather-jacket']) [data-hover-spin]").length,
    };
  });
  pass("RTW: horizontal featured row (the collection)", r.featured.join(",") === "leather-jacket,leather-trousers" && r.overflowX === "auto", r.featured.join(","));
  pass("RTW: two per row below", r.perRow === 2, String(r.perRow));
  pass("RTW: name, price, size/availability, action", /Leather jacket/.test(r.meta) && /Price to be confirmed/.test(r.meta) && /XS–XL/.test(r.meta) && /Select size/.test(r.meta), r.meta.replace(/\n/g, " "));
  pass("RTW: 360° alternate view only where real media exists", r.spin === 1 && r.otherSpin === 0);
  await page.hover("[data-product='leather-jacket'] a");
  await wait(900);
  const playing = await page.evaluate(() => { const v = document.querySelector("[data-hover-spin]"); return !v.paused && getComputedStyle(v).opacity === "1"; });
  pass("RTW: hover plays the approved rotation", playing);
  const coll = await page.goto(BASE + "/shop/ready-to-wear/collections").then(() => page.evaluate(() => [...document.querySelectorAll("[data-product]")].map((e) => e.dataset.product)));
  pass("RTW › Collections", coll.join(",") === "leather-jacket,leather-trousers", coll.join(","));
  const sa = await page.goto(BASE + "/shop/ready-to-wear/standalone").then(() => page.evaluate(() => [...document.querySelectorAll("[data-product]")].map((e) => e.dataset.product)));
  pass("RTW › Standalone garments (shirt not in the leather collection)", sa.includes("spaghetti-button-down-shirt") && !sa.includes("leather-jacket"), sa.join(","));
  await ctx.close();
}
{
  const { ctx, page } = await open("/shop/supply/home");
  const s = await page.evaluate(() => ({
    cols: getComputedStyle(document.querySelector("[aria-label='Home']")).gridTemplateColumns.split(" ").length,
    text: document.querySelector("main").innerText,
    items: [...document.querySelectorAll("[data-product]")].map((e) => e.dataset.product),
    add: document.querySelectorAll("[data-compact-add]").length,
  }));
  pass("Supply › Home: 4 per row", s.cols === 4, String(s.cols));
  pass("Supply: no price in the grid", !/\$|Price/.test(s.text.replace(/Supply|Home/g, "")));
  pass("Supply: Home Supply only (dog bowl set; no invented homeware)", s.items.join(",") === "dog-bowl-set", s.items.join(","));
  pass("Supply: compact purchase", s.add === 1);
  await page.click("[data-compact-add]");
  await wait(200);
  pass("compact purchase adds to the prototype bag", /\(1\)/.test(await page.textContent("[data-bag-count]")));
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
    if (variant === "supply") pass("Supply page: price, dimensions, materials, delivery; compact purchase", /Price/.test(v.text) && /Dimensions/.test(v.text) && /Materials/.test(v.text) && /Delivery/.test(v.text) && /Add to bag/.test(v.text));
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
    return { blur: getComputedStyle(el.querySelector("[data-frame] > *")).filter, text: el.innerText };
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
console.log(`\nRevision 04: ${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
