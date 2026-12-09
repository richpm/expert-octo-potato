/**
 * Phase 04 automated checks — Design Studies, Archive, Objects, Information,
 * shopping bag and simulated checkout.
 * Requires a running production server (npm run build && npm start), or BASE_URL.
 * Screenshots → review/phase-04/
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "review/phase-04";
mkdirSync(OUT, { recursive: true });
const results = [];
const pass = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ROUTES = ["/design-studies", "/design-studies/in-development", "/design-studies/experiments", "/archive", "/objects", "/information", "/checkout"];
const JACKET = `${BASE}/product/jacket-001`;
const browser = await chromium.launch();

const count = (page) => page.locator("[data-bag-count]").textContent();
async function addJacket(page, size) {
  const panel = page.locator("[data-purchase-panel]");
  const toggle = panel.getByRole("button", { name: "Select size" });
  if (await toggle.isVisible()) await toggle.click();
  await panel.getByRole("radio", { name: size, exact: true }).check();
  await panel.getByRole("button", { name: "Add to Bag" }).click();
}

// ---- Routes, overflow, console errors, placeholder integrity --------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(`${page.url()}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  for (const r of ROUTES) {
    const res = await page.goto(BASE + r, { waitUntil: "networkidle" });
    const h1 = await page.locator("h1").count();
    pass(`${r}: 200 with one h1`, res?.status() === 200 && h1 === 1);
  }
  for (const w of [375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: 900 });
    const bad = [];
    for (const r of ROUTES) {
      await page.goto(BASE + r, { waitUntil: "networkidle" });
      const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (o > 0) bad.push(`${r} +${o}px`);
    }
    pass(`no overflow @${w}px (Phase 04 routes)`, bad.length === 0, bad.join(", "));
  }
  pass("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));

  await page.setViewportSize({ width: 1440, height: 900 });
  let unlabelled = 0;
  let total = 0;
  for (const r of ["/design-studies/in-development", "/design-studies/experiments", "/archive"]) {
    await page.goto(BASE + r, { waitUntil: "networkidle" });
    const res = await page.$$eval("[data-editorial-entry]", (els) =>
      els.map((e) => /placeholder/i.test(e.textContent) && e.textContent.includes("Awaiting founder-approved content")),
    );
    total += res.length;
    unlabelled += res.filter((x) => !x).length;
  }
  pass("every editorial entry is a labelled placeholder (no invented work)", total > 0 && unlabelled === 0, `${total} entries`);

  // Archive: one destination, several paths.
  const paths = [];
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  paths.push(await page.locator("#site-footer a[href='/archive']").count());
  paths.push(await page.locator("[role=dialog] a[href='/archive']").count());
  await page.goto(`${BASE}/design-studies`, { waitUntil: "networkidle" });
  paths.push(await page.locator("main a[href='/archive']").count());
  await page.goto(`${BASE}/design-studies/experiments`, { waitUntil: "networkidle" });
  paths.push(await page.locator("main a[href='/archive']").count());
  pass("Archive reachable from footer, directory, Design Studies and divisions", paths.every((n) => n >= 1), paths.join(","));

  await page.goto(`${BASE}/objects`, { waitUntil: "networkidle" });
  const objs = await page.$$eval("[data-category]", (els) => els.map((e) => e.dataset.category));
  pass("Objects lists only object products", objs.length > 0 && objs.every((c) => c === "object"), objs.join(","));
  await page.screenshot({ path: `${OUT}/objects.png` });
  await ctx.close();
}

// ---- Bag ------------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(JACKET, { waitUntil: "networkidle" });
  pass("bag starts empty", (await count(page)) === "(0)");

  await addJacket(page, "M");
  await wait(300);
  const toast = page.locator("[data-bag-toast]");
  pass("floating confirmation after Add to Bag", (await toast.isVisible()) && (await toast.textContent()).includes("Size M"));
  pass("header count updates", (await count(page)) === "(1)");
  const focusStayed = await page.evaluate(() => document.activeElement?.textContent?.includes("Add to Bag"));
  pass("confirmation does not steal focus", !!focusStayed);
  await page.screenshot({ path: `${OUT}/bag-toast.png` });

  await addJacket(page, "M");
  await addJacket(page, "L");
  await wait(200);
  pass("same size increments; new size adds a line", (await count(page)) === "(3)");

  await page.reload({ waitUntil: "networkidle" });
  pass("bag persists across visits (localStorage)", (await count(page)) === "(3)");

  await page.locator("[data-bag-button]").click();
  await wait(700);
  const dlg = await page.evaluate(() => {
    const d = document.querySelector("dialog[open]");
    const r = d?.getBoundingClientRect();
    return {
      open: !!d,
      bg: d && getComputedStyle(d).backgroundColor,
      right: r && Math.round(r.right),
      focus: d?.contains(document.activeElement),
      lines: d?.querySelectorAll("[data-bag-line]").length,
    };
  });
  pass("bag opens as a modal dialog with focus inside", dlg.open && dlg.focus);
  pass("bag panel is Glacier Blue and docked right", dlg.bg === "rgb(217, 237, 255)" && dlg.right === 1440, `${dlg.bg} right=${dlg.right}`);
  pass("bag lists two lines", dlg.lines === 2);
  await page.screenshot({ path: `${OUT}/bag-panel.png` });

  const line = page.locator("[data-bag-line='jacket-001:M']");
  await line.getByRole("button", { name: "Increase quantity" }).click();
  pass("quantity increases", (await line.locator("output").textContent()) === "3");
  await line.getByRole("button", { name: "Decrease quantity" }).click();
  pass("quantity decreases", (await line.locator("output").textContent()) === "2");
  pass("subtotal stays 'To be confirmed' without a confirmed price", (await page.locator("[data-bag-subtotal]").textContent()) === "To be confirmed");
  await page.locator("[data-bag-line='jacket-001:L']").getByRole("button", { name: /Remove/ }).click();
  pass("remove deletes a line", (await page.locator("[data-bag-line]").count()) === 1 && (await count(page)) === "(2)");

  await page.keyboard.press("Escape");
  await wait(700);
  const after = await page.evaluate(() => ({ open: !!document.querySelector("dialog[open]"), focus: document.activeElement?.hasAttribute("data-bag-button") }));
  pass("Escape closes the bag and returns focus to the Bag button", !after.open && after.focus);

  // Directory entry opens the bag.
  await page.locator("header button[aria-controls]").click();
  await wait(700);
  await page.locator("[role=dialog] button", { hasText: "Bag" }).click();
  await wait(800);
  pass("directory Bag entry opens the bag", await page.evaluate(() => !!document.querySelector("dialog[open]")));
  await page.getByRole("button", { name: "Continue exploring" }).click();
  await wait(700);
  pass("'Continue exploring' keeps the visitor on the page", page.url() === JACKET && !(await page.evaluate(() => !!document.querySelector("dialog[open]"))));
  await ctx.close();
}

// ---- Checkout -------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
  pass("checkout with empty bag shows empty state", (await page.textContent("[data-checkout]")).includes("Your bag is empty"));

  await page.goto(JACKET, { waitUntil: "networkidle" });
  await addJacket(page, "S");
  await page.locator("[data-bag-button]").click();
  await wait(600);
  await page.getByRole("link", { name: /Checkout/ }).click();
  await page.waitForURL("**/checkout");
  await page.waitForLoadState("networkidle");
  pass("bag → checkout", page.url().endsWith("/checkout"));
  const lenis = await page.evaluate(() => document.documentElement.classList.contains("lenis"));
  pass("checkout uses native scroll (Lenis off)", lenis === false);
  const text = await page.textContent("[data-checkout]");
  pass("checkout clearly labelled as prototype", /Prototype checkout/.test(text) && /no payment details/i.test(text));
  pass("market: United States · USD · English", text.includes("United States · USD · English"));
  const payment = await page.$$eval("input", (els) =>
    els.filter((e) => /cc-|card|cvc|cvv|iban|account/i.test(`${e.name} ${e.autocomplete} ${e.id}`)).length,
  );
  pass("no payment fields exist", payment === 0);

  await page.getByRole("button", { name: "Complete prototype checkout" }).click();
  await wait(300);
  const errs = await page.evaluate(() => ({
    focused: document.activeElement?.getAttribute("role") === "alert",
    invalid: document.querySelectorAll("[aria-invalid=true]").length,
    links: document.querySelectorAll("[role=alert] a").length,
  }));
  pass("validation: error summary focused, fields marked invalid", errs.focused && errs.invalid === 6 && errs.links === 6, JSON.stringify(errs));
  await page.screenshot({ path: `${OUT}/checkout-errors.png`, fullPage: true });

  await page.getByRole("button", { name: "Fill with example details" }).click();
  await page.getByRole("button", { name: "Complete prototype checkout" }).click();
  await wait(400);
  const done = await page.evaluate(() => ({
    heading: document.activeElement?.textContent,
    text: document.querySelector("[data-checkout]").textContent,
    stored: localStorage.getItem("donkor-prototype:bag:v1"),
  }));
  pass("confirmation states no order was placed", done.heading === "Prototype checkout complete" && done.text.includes("No order was placed"));
  pass("bag cleared after completion; nothing else stored", (await count(page)) === "(0)" && JSON.parse(done.stored).lines.length === 0);
  await page.screenshot({ path: `${OUT}/checkout-complete.png` });
  await ctx.close();
}

// ---- Mobile ---------------------------------------------------------------
{
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  const page = await ctx.newPage();
  await page.goto(JACKET, { waitUntil: "networkidle" });
  await addJacket(page, "XL");
  await wait(300);
  pass("mobile: add to bag from the bottom panel", (await count(page)) === "(1)");
  await page.locator("[data-bag-button]").tap();
  await wait(700);
  const w = await page.evaluate(() => Math.round(document.querySelector("dialog[open]").getBoundingClientRect().width));
  pass("mobile: bag panel uses the full width", w === 390, `${w}px`);
  await page.screenshot({ path: `${OUT}/bag-mobile.png` });
  await page.getByRole("link", { name: /Checkout/ }).tap();
  await page.waitForURL("**/checkout");
  await page.waitForLoadState("networkidle");
  await wait(800); // bag panel finishes its closing transition
  const closed = await page.evaluate(() => !document.querySelector("dialog[open]"));
  pass("mobile: bag closes when continuing to checkout", closed);
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  pass("mobile: checkout fits", ov === 0);
  await page.screenshot({ path: `${OUT}/checkout-mobile.png`, fullPage: true });
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
