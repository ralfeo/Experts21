// UI smoke test for the EnergyIQ control center, pages and PWA. Run against a served production build:
//   npx vite preview --port 4173 &   then   node tests/gasops-smoke.cjs [baseUrl] [screenshotDir]
const { chromium } = require("playwright");
const base = process.argv[2] || "http://localhost:4173";
const shots = process.argv[3];
const assert = (c, m) => { if (!c) throw new Error("FAIL: " + m); console.log("PASS:", m); };

(async () => {
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: shots ? 2 : 1, serviceWorkers: "allow" });
  await ctx.addInitScript(() => { try { localStorage.setItem("eiq.intro.v1", "done"); } catch { /* ignore */ } }); // returning visitor: "#/" is the landing page
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|\/api\//.test(m.text())) errors.push("console: " + m.text()); });

  // ---------- routes and shared nav ----------
  await page.goto(base + "/#/");
  await page.waitForSelector("#site-main .ui-page *");
  assert(await page.locator("header.site-nav").count() === 1, "landing renders with the shared nav");
  for (const [hash, h1, nav] of [["#/how-it-works", /How EnergyIQ works/, true], ["#/resources", /^Resources$/, true]]) {
    await page.goto(base + "/" + hash);
    await page.getByRole("heading", { level: 1, name: h1 }).waitFor();
    assert((await page.locator("header.site-nav").count()) === 1 || !nav, `${hash} renders with the shared nav`);
  }
  const hrefs = await page.locator(".pg-cards a").evaluateAll((a) => a.map((x) => x.href));
  assert(hrefs.some((h) => h.startsWith("https://github.com/ralfeo/Experts21")) && hrefs.some((h) => /naesb\.org/.test(h)) && hrefs.some((h) => /maplibre\.org/.test(h)) && hrefs.some((h) => /deck\.gl/.test(h)) && hrefs.some((h) => /docs\.netlify\.com/.test(h)) && hrefs.some((h) => /platform\.claude\.com/.test(h)), "resources links: repo, Netlify, Claude API, MapLibre, deck.gl, NAESB");
  await page.goto(base + "/#/chat");
  await page.locator(".topbar").waitFor();
  assert(await page.locator("header.site-nav").count() === 1, "#/chat: Expert Chat still renders, with the shared nav");
  await page.locator('header.site-nav a:has-text("Resources")').click();
  await page.getByRole("heading", { level: 1, name: "Resources" }).waitFor();
  assert(page.url().endsWith("#/resources"), "nav link navigates by hash");

  // ---------- control center, 1600 px ----------
  await page.goto(base + "/#/gas-ops");
  await page.locator(".gx-top").waitFor();
  await page.locator("[data-seg]").first().waitFor({ state: "attached" });
  assert(await page.locator("[data-seg]").count() === 7, "7 pipeline segments render as [data-seg] buttons");
  const engine = await page.locator("section.gx-map").first().getAttribute("data-engine");
  console.log("INFO: map engine =", engine);
  if (engine === "webgl") { await page.waitForTimeout(800); assert(await page.locator(".cm-host canvas").count() >= 1, "MapLibre canvas mounted (worker loaded under vite preview)"); }
  assert(await page.locator(".gx-badge").isVisible(), "HYPOTHETICAL badge visible in the command bar");
  assert(/not tracked molecules/.test(await page.locator(".gx-honest").innerText()), "chip: particles show scheduled flow, not tracked molecules");
  const mw = await page.locator(".gx-center").evaluate((e) => e.getBoundingClientRect().width);
  assert(mw / 1600 >= 0.55, `map column is ${(100 * mw / 1600).toFixed(1)}% of the screen (>= 55%)`);
  const kpi = (label) => page.locator(".gx-kpi").filter({ has: page.locator("small", { hasText: new RegExp("^" + label + "$") }) }).locator("b").innerText();
  const accBtn = (name) => page.locator(".gx-dock.right .gx-acc > h2 > button", { hasText: name });
  const openAcc = async (name) => { const b = accBtn(name); if ((await b.getAttribute("aria-expanded")) !== "true") await b.click(); };

  // Manual path: trader buys, scheduler nominates, pipeline confirms.
  await openAcc("Trading");
  await page.locator("tr", { hasText: "Bayou Energy" }).getByRole("button", { name: "Buy" }).click();
  assert((await kpi("Purchased")) === "100,000", "purchase recorded");
  assert((await kpi("Scheduled")) === "0", "purchase does not schedule transport");
  await openAcc("Scheduling");
  await page.locator(".gx-routes").getByRole("button", { name: /Primary: Mainline/ }).click();
  await page.getByRole("button", { name: "Submit nomination" }).click();
  assert((await kpi("Nominated")) === "100,000", "nomination recorded");
  await page.getByRole("button", { name: "Pipeline: confirm schedules" }).click();
  assert((await kpi("Scheduled")) === "100,000", "pipeline scheduled 100,000");
  await page.waitForTimeout(600);
  if (shots) await page.screenshot({ path: `${shots}/gasops-1-scheduled.png` });

  // Constraint: critical alert, banner, acknowledge.
  await page.getByRole("button", { name: "Trigger constraint" }).click();
  assert((await kpi("Scheduled")) === "65,000", "constraint cuts scheduled flow to 65,000");
  assert((await kpi("Shortfall")) === "35,000", "shortfall 35,000");
  const se = page.locator(".gx-routes li", { hasText: "Southeast Lateral" });
  assert(/no firm rights/.test(await se.innerText()), "infeasible route explains why");
  await page.locator(".gx-critical").waitFor();
  assert(await page.locator(".gx-critical").isVisible(), "critical alert banner above the map");
  assert(await page.locator('[role="alert"]', { hasText: /Critical alert/ }).count() >= 1, "critical alert announced in the assertive live region");
  assert(await page.locator(".gx-inspector").isVisible(), "inspector opens on the constrained segment");
  await page.locator('[data-seg="MAIN_S"]').first().dispatchEvent("click");
  assert(/RESTRICTED/.test(await page.locator(".gx-inspector").innerText()), "segment inspector shows restriction");
  if (shots) await page.screenshot({ path: `${shots}/gasops-2-constraint.png` });
  // Alerts dock (acknowledge, live regions).
  const ackBtn = page.locator(".gx-rail button.ack").first();
  await ackBtn.waitFor();
  await ackBtn.click();
  assert((await page.locator(".gx-alert-item.acked").count()) >= 1 && /Acknowledged/.test(await page.locator(".gx-alert-item.acked").first().innerText()), "alert acknowledged (text, not colour)");
  assert(await page.locator('[role="status"][aria-live="polite"]').filter({ hasText: /Alert acknowledged/ }).count() === 1, "acknowledge announced politely");
  assert((await page.locator(".gx-critical").count()) === 0, "banner clears after acknowledge");

  // Replacement purchase on the alternative.
  await openAcc("Trading");
  await page.locator("tr", { hasText: "Gulf Shore" }).getByRole("button", { name: "Buy" }).click();
  await openAcc("Scheduling");
  await page.locator(".gx-routes").getByRole("button", { name: /Gulf Crossing from Mobile Bay/ }).click();
  await page.getByRole("button", { name: "Submit nomination" }).click();
  await page.getByRole("button", { name: "Pipeline: confirm schedules" }).click();
  await page.getByRole("button", { name: "Close gas day" }).click();
  assert((await kpi("Delivered")) === "100,000", "100,000 delivered after replacement");
  assert((await kpi("Delivered cost")) === "$376,250.00", "revised cost $376,250");
  // Closing the gas day closes the segment inspector and opens the Results panel on its own.
  await page.locator(".gx-inspector").waitFor({ state: "detached", timeout: 3000 }).then(() => assert(true, "gas day closed: segment inspector closed"), () => assert(false, "gas day closed: segment inspector closed"));
  await page.waitForFunction(() => [...document.querySelectorAll(".gx-dock.right .gx-acc > h2 > button")].some((b) => /Results/.test(b.textContent || "") && b.getAttribute("aria-expanded") === "true"), null, { timeout: 3000 });
  assert(true, "gas day closed: Results panel opened");
  const res = page.locator(".gx-dock.right .gx-accbody");
  await page.waitForFunction(() => { const t = document.querySelector(".gx-dock.right .gx-accbody")?.textContent ?? ""; return /\$350,000\.00/.test(t) && /\$26,250\.00/.test(t) && /\$376,250\.00/.test(t); }, null, { timeout: 5000 });
  assert(/\$350,000\.00/.test(await res.innerText()) && /\$26,250\.00/.test(await res.innerText()), "results (animated numbers settle): plan $350,000, premium $26,250, total $376,250");
  if (shots) await page.screenshot({ path: `${shots}/gasops-3-results.png` });

  // Event log bar.
  await page.locator(".gx-loghead").click();
  assert(await page.locator(".gx-logol li").count() > 5, "bottom event log expands");
  await page.locator(".gx-loghead").click();

  // Guided autoplay replays the same story (it pauses on the critical alert until acknowledged).
  await page.getByRole("radio", { name: "4×" }).click();
  await page.getByRole("button", { name: "↻ Replay" }).click();
  await page.waitForFunction(() => {
    const resume = [...document.querySelectorAll(".gx-critical button")].find((b) => /resume/i.test(b.textContent || ""));
    if (resume) resume.click();
    return document.querySelector(".gx-clock-time")?.textContent?.startsWith("D+1");
  }, null, { timeout: 40000, polling: 300 });
  await page.waitForTimeout(300);
  assert((await kpi("Delivered cost")) === "$376,250.00", "guided replay reaches the same result");

  // Network view.
  await page.getByRole("button", { name: "Operational network" }).first().click();
  await page.waitForSelector(".cm-stage.network, .gx-svg.network");
  assert(await page.locator(".cm-stage.network, .gx-svg.network").count() >= 1, "operational network view");

  // ---------- 390 px phone ----------
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  assert(await page.locator(".gx-strip").isVisible(), "phone: HYPOTHETICAL strip visible");
  assert(await page.locator(".gx-tabbar").isVisible(), "phone: tab bar visible");
  const mapBox = await page.locator(".gx-mapwrap").boundingBox();
  assert(mapBox.y < 400, "phone: map is above the tab sheet");
  await page.locator(".gx-tabbar button", { hasText: "Timeline" }).click();
  assert(await page.locator(".gx-sheet").isVisible(), "phone: tab opens the sheet below the map");
  if (shots) await page.screenshot({ path: `${shots}/gasops-4-mobile.png` });
  for (const t of ["Alerts", "Trading", "Scheduling", "Results", "Ask"]) {
    await page.locator(".gx-tabbar button", { hasText: t }).click();
    const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(o <= 1, `390px: no horizontal overflow with the ${t} sheet open`);
  }
  for (const h of ["#/how-it-works", "#/resources", "#/chat", "#/"]) {
    await page.goto(base + "/" + h);
    await page.waitForTimeout(500);
    const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(o <= 1, `390px: no horizontal overflow on ${h}`);
  }

  // ---------- reduced motion ----------
  const rmc = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1600, height: 1000 } });
  const rm = await rmc.newPage();
  await rm.goto(base + "/#/gas-ops");
  await rm.locator(".gx-top").waitFor();
  assert((await rm.getByRole("button", { name: "Flow paused" }).count()) === 1, "reduced-motion users start with flow paused");

  // ---------- PWA ----------
  const mf = await (await page.request.get(base + "/manifest.webmanifest")).json();
  assert(mf.theme_color === "#06142A" && mf.display === "standalone", "manifest: theme #06142A, standalone");
  for (const sz of ["192x192", "512x512"]) assert(mf.icons.some((i) => i.sizes === sz && i.type === "image/png"), `manifest: ${sz} PNG icon`);
  assert(mf.icons.some((i) => i.type === "image/svg+xml"), "manifest: SVG icon");
  for (const f of mf.icons.map((i) => i.src).concat(["/offline.html", "/sw.js"])) assert((await page.request.get(base + f)).ok(), `served: ${f}`);
  assert(await page.locator('link[rel="manifest"]').count() === 1, "index.html links the manifest");
  await page.goto(base + "/#/gas-ops");
  const swState = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return r.active ? "active" : "none"; });
  assert(swState === "active", "service worker registered and active (production build)");
  await page.evaluate(() => fetch("/api/config").catch(() => 0));
  const cached = await page.evaluate(async () => { const out = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) out.push(new URL(r.url).pathname); return out; });
  assert(cached.includes("/offline.html") && !cached.some((p) => p.startsWith("/api/") || p.startsWith("/.netlify/")), "SW caches the shell and offline page, never /api or /.netlify");
  await ctx.setOffline(true);
  await page.goto(base + "/", { waitUntil: "domcontentloaded" }).catch(() => {});
  assert(/You are offline/.test(await page.locator("h1").first().innerText()), "offline navigation serves offline.html");
  await ctx.setOffline(false);

  assert(errors.length === 0, "no page errors " + errors.join("; "));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
