import { chromium, webkit } from "playwright";

const SITE = process.env.SHIPSITE_URL || "http://localhost:4317/";
const BROWSER = process.env.SHIPSITE_BROWSER || "chromium";
const results = { controls: [], downloads: [], share: { ok: true, detail: "no share link on this site" }, overflow: [], consoleErrors: [], failedRequests: [] };
let failed = false;
const ok = (name, cond, detail) => {
  results.controls.push({ name, ok: !!cond, detail: String(detail).slice(0, 120) });
  if (!cond) failed = true;
};

async function driveCore(page, label, width) {
  // Status filter: choose Working, expect only working codes
  const status = page.locator("#explorer-status");
  await status.selectOption("working");
  await page.waitForTimeout(200);
  const slips = page.locator("[data-tool-output] .slip");
  const n = await slips.count();
  ok(`${label}: filter working`, n === 2, `${n} slips (expect 2: UPDATE4, 400KLIKES)`);
  const firstText = (await slips.first().innerText()).toUpperCase();
  ok(`${label}: working slip shows UPDATE4`, firstText.includes("UPDATE4"), firstText.slice(0, 40));

  // Search narrows further
  await page.fill("#explorer-search", "400K");
  await page.waitForTimeout(200);
  const n2 = await slips.count();
  const t2 = (await slips.first().innerText()).toUpperCase();
  ok(`${label}: search 400K`, n2 === 1 && t2.includes("400KLIKES"), `${n2} slips`);

  // Reset filters
  await status.selectOption("all");
  await page.fill("#explorer-search", "");
  await page.waitForTimeout(200);
  const n3 = await slips.count();
  ok(`${label}: reset shows all`, n3 === 21, `${n3} slips (expect 21)`);

  // Copy button: clipboard + visible "Copied" feedback.
  // Capture what the site writes to the clipboard: wrap clipboard.writeText and
  // listen for 'copy' events (the execCommand fallback path). Works in WebKit,
  // which does not grant clipboard-read.
  await page.evaluate(() => {
    const w = window;
    w.__lastCopy = "";
    if (!w.__copyHooked) {
      w.__copyHooked = true;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        const orig = navigator.clipboard.writeText.bind(navigator.clipboard);
        navigator.clipboard.writeText = (t) => { w.__lastCopy = String(t); return orig(t); };
      }
      document.addEventListener("copy", (e) => {
        const t = e.clipboardData ? e.clipboardData.getData("text") : "";
        if (t) w.__lastCopy = t;
      }, true);
    }
  });
  const copyBtn = page.locator("[data-tool-output] .slip .copy-btn").first();
  await copyBtn.click();
  await page.waitForTimeout(300);
  const btnText = (await copyBtn.innerText()).toUpperCase();
  ok(`${label}: copy feedback`, btnText.includes("COPIED"), btnText);
  let clip = "";
  try { clip = await page.evaluate(() => window.__lastCopy || navigator.clipboard.readText()); } catch (e) {
    try { clip = await page.evaluate(() => window.__lastCopy || ""); } catch {}
  }
  ok(`${label}: clipboard holds code`, String(clip).trim().toUpperCase().includes("UPDATE4"), clip.slice(0, 40));

  // Disputed slip expands to show both claims
  await status.selectOption("disputed");
  await page.waitForTimeout(200);
  const dispCount = await page.locator("[data-tool-output] .slip").count();
  ok(`${label}: disputed filter`, dispCount === 10, `${dispCount} disputed slips (expect 10)`);
  const claims = await page.locator("[data-tool-output] .slip").first().innerText();
  ok(`${label}: disputed shows claims`, claims.length > 40, "per-source claims and dates on the slip");
  await status.selectOption("all");
}

const browserType = BROWSER === "webkit" ? webkit : chromium;
const browser = await browserType.launch();
try {
  // Desktop core flow
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("Report Only")) results.consoleErrors.push(m.text().slice(0, 120)); });
  page.on("requestfailed", (r) => { if (r.url().startsWith(new URL(SITE).origin)) results.failedRequests.push(r.url().slice(0, 120)); });
  page.on("response", (r) => { if (r.url().startsWith(new URL(SITE).origin) && r.status() >= 400) results.failedRequests.push(`${r.status()} ${r.url().slice(0, 110)}`); });
  await page.goto(SITE, { waitUntil: "networkidle" });
  ok("desktop: tool output present", await page.locator("[data-tool-output]").count() > 0, "board rendered");
  await driveCore(page, "desktop", 1440);

  // First screen at 1440x900: tool controls visible
  const inScreen = await page.evaluate(() => {
    const el = document.querySelector("#active-codes");
    return el ? el.getBoundingClientRect().top < window.innerHeight : false;
  });
  ok("desktop: tool in first screen", inScreen, "#active-codes top above fold");

  // All top-level pages open
  for (const path of ["/contact/", "/privacy/", "/terms/", "/cookies/"]) {
    const r = await page.goto(new URL(path, SITE).href, { waitUntil: "networkidle" });
    ok(`page ${path}`, r.status() === 200, `status ${r.status()}`);
    if (path === "/contact/") {
      await page.fill('input[name="email"]', "visitor@example.com");
      await page.fill('textarea[name="message"]', "400KLIKES stopped working for me today.");
      await page.click('form[data-shipsite-contact] button[type="submit"]');
      await page.waitForTimeout(1500);
      const statusLine = await page.locator('[data-shipsite-status]').innerText();
      ok("contact: status line responds", statusLine.trim().length > 0, statusLine.slice(0, 80));
    }
    if (path === "/privacy/") {
      const anchors = await page.evaluate(() => ["what-we-collect", "what-we-dont", "your-files"].every((id) => !!document.getElementById(id)));
      ok("privacy: section anchors", anchors, "all sections have ids");
    }
  }

  await page.close();

  // Phone: core flow at 390x844 without WebGPU
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await phone.addInitScript(() => { delete Navigator.prototype.gpu; });
  await phone.goto(SITE, { waitUntil: "networkidle" });
  await driveCore(phone, "phone", 390);
  const ow = await phone.evaluate(() => document.documentElement.scrollWidth);
  if (ow > 391) results.overflow.push(`phone scrollWidth ${ow}`);
  ok("phone: no horizontal overflow", ow <= 391, `scrollWidth ${ow}`);
  await phone.close();
} finally {
  await browser.close();
}

console.log("VERIFY_LIVE " + JSON.stringify(results));
process.exit(failed || results.overflow.length || results.consoleErrors.length || results.failedRequests.length ? 1 : 0);
