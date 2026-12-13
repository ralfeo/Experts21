// Sprint 2 final QA pass: every route at 1440 and 390 px, console errors, overflow, guided play, segment click,
// Studio disabled message, manifest and service worker file. Run against `npx vite preview` (no functions).
//   node tests/sprint2-e2e.cjs http://localhost:4173 <screenshotDir>
const { chromium } = require("playwright");
const base = process.argv[2] || "http://localhost:4173";
const dir = process.argv[3] || ".";
const routes = [["landing", "#/"], ["gas-ops", "#/gas-ops"], ["studio", "#/studio"], ["how-it-works", "#/how-it-works"], ["resources", "#/resources"], ["workforce", "#/workforce"], ["chat", "#/chat"]];
let fails = 0;
const check = (ok, m) => { console.log((ok ? "PASS: " : "FAIL: ") + m); if (!ok) fails++; };

(async () => {
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { try { localStorage.setItem("eiq.intro.v1", "done"); } catch { /* ignore */ } }); // returning visitor: "#/" is the landing page, not the Power Challenge opening
    for (const [name, hash] of routes) {
      const page = await ctx.newPage();
      const errs = [];
      page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
      // Preview has no Netlify Functions: failed /api and /.netlify loads are expected there.
      page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|\/api\/|\.netlify/.test(m.text())) errs.push("console: " + m.text()); });
      await page.goto(`${base}/${hash}`);
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${dir}/e2e-${w}-${name}.png` });
      check(errs.length === 0, `${w}px ${hash}: no console errors${errs.length ? " -> " + errs.join(" | ").slice(0, 200) : ""}`);
      if (w === 390) {
        const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        check(ov <= 0, `390px ${hash}: no horizontal overflow (scrollWidth-clientWidth=${ov})`);
      }
      if (name === "workforce") {
        check(await page.locator(".wf-card").count() === 37, `${w}px workforce: 37 agent cards`);
        check(await page.getByRole("heading", { name: "Technical team (built this application)" }).isVisible(), `${w}px workforce: technical section`);
      }
      if (name === "studio") {
        check(await page.getByRole("heading", { name: "Studio is not enabled on this deployment" }).isVisible(), `${w}px studio: shows "Studio is not enabled on this deployment"`);
      }
      await page.close();
    }
    await ctx.close();
  }

  // Guided play to the end and a segment click, at 1440 px.
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem("eiq.intro.v1", "done"); } catch { /* ignore */ } });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|\/api\/|\.netlify/.test(m.text())) errs.push("console: " + m.text()); });
  await page.goto(`${base}/#/gas-ops`);
  await page.locator(".gx-top").waitFor();
  await page.locator("[data-seg]").first().waitFor({ state: "attached" });
  await page.locator('[data-seg="MAIN_S"]').first().dispatchEvent("click");
  await page.locator(".gx-inspector").waitFor();
  check(await page.locator(".gx-inspector").isVisible(), "gas-ops: clicking a pipeline segment opens the inspector");
  // Speed lives in the More menu below 1600 px.
  await page.getByRole("button", { name: /^More/ }).click();
  await page.getByRole("radio", { name: "4×" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Replay|Guided|Play/ }).first().click();
  let ended = true;
  try {
    await page.waitForFunction(() => {
      const r = [...document.querySelectorAll(".gx-critical button")].find((b) => /resume/i.test(b.textContent || ""));
      if (r) r.click();
      return document.querySelector(".gx-clock-time")?.textContent?.startsWith("D+1");
    }, null, { timeout: 60000, polling: 300 });
  } catch { ended = false; }
  check(ended, "gas-ops: guided play runs to the end (clock reaches D+1)");
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${dir}/e2e-1440-gasops-guided-end.png` });
  const txt = await page.locator("body").innerText();
  check(/376,250\.00/.test(txt), "gas-ops: guided end state shows revised cost $376,250.00");
  check(errs.length === 0, "gas-ops interaction: no console errors" + (errs.length ? " -> " + errs.join(" | ").slice(0, 200) : ""));
  await ctx.close();

  // Manifest and service worker file.
  const mr = await fetch(`${base}/manifest.webmanifest`);
  let man = null; try { man = await mr.json(); } catch {}
  check(mr.ok && man && man.name && man.start_url && man.display === "standalone" && Array.isArray(man.icons) && man.icons.length >= 3, "manifest: served, valid JSON, name/start_url/standalone/icons");
  const sw = await fetch(`${base}/sw.js`);
  const swt = await sw.text();
  check(sw.ok && /javascript/.test(sw.headers.get("content-type") || "") && swt.length > 100 && !/<html/i.test(swt), "service worker: /sw.js served as JavaScript (not the SPA fallback)");

  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED");
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error("FAIL: crashed:", e.message); process.exit(1); });
