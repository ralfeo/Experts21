// UI smoke test for the Gas Operations prototype. Run against a served build:
//   npx vite preview --port 4173 &   then   node tests/gasops-smoke.cjs [baseUrl] [screenshotDir]
const { chromium } = require("playwright");
const base = process.argv[2] || "http://localhost:4173";
const shots = process.argv[3];
const assert = (c, m) => { if (!c) throw new Error("FAIL: " + m); console.log("PASS:", m); };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: shots ? 2 : 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + "/#/gas-ops");
  await page.getByText("Gas Operations Digital Twin").waitFor();
  assert(await page.locator(".gx-states path").count() >= 8, "state outlines render");
  assert(await page.locator("[data-seg]").count() === 7, "7 pipeline segments render");
  const kpi = (label) => page.locator(".gx-kpi").filter({ has: page.locator("small", { hasText: new RegExp("^" + label + "$") }) }).locator("b").innerText();

  // Manual path: trader buys, scheduler nominates, pipeline confirms.
  await page.locator("tr", { hasText: "Bayou Energy" }).getByRole("button", { name: "Buy" }).click();
  assert((await kpi("Purchased")) === "100,000", "purchase recorded");
  assert((await kpi("Scheduled")) === "0", "purchase does not schedule transport");
  await page.getByRole("tab", { name: "Scheduling desk" }).click();
  await page.getByRole("button", { name: /Primary: Mainline/ }).click();
  await page.getByRole("button", { name: "Submit nomination" }).click();
  assert((await kpi("Nominated")) === "100,000", "nomination recorded");
  await page.getByRole("button", { name: "Pipeline: confirm schedules" }).click();
  assert((await kpi("Scheduled")) === "100,000", "pipeline scheduled 100,000");
  await page.waitForTimeout(600);
  assert(await page.locator(".gx-particles circle").count() > 0, "flow particles animate on scheduled route");
  if (shots) await page.screenshot({ path: `${shots}/gasops-1-scheduled.png` });

  // Constraint.
  await page.getByRole("button", { name: "Trigger constraint" }).click();
  assert((await kpi("Scheduled")) === "65,000", "constraint cuts scheduled flow to 65,000");
  assert((await kpi("Shortfall")) === "35,000", "shortfall 35,000");
  assert(await page.locator(".gx-seg.alt").count() >= 1, "feasible alternative illuminates");
  const se = page.locator(".gx-routes li", { hasText: "Southeast Lateral" });
  assert(/no firm rights/.test(await se.innerText()), "infeasible route explains why");
  await page.locator('[data-seg="MAIN_S"]').click();
  assert(/RESTRICTED/.test(await page.locator(".gx-panel").innerText()), "segment panel shows restriction");
  if (shots) await page.screenshot({ path: `${shots}/gasops-2-constraint.png` });

  // Replacement purchase on the alternative.
  await page.getByRole("tab", { name: "Trading desk" }).click();
  await page.locator("tr", { hasText: "Gulf Shore" }).getByRole("button", { name: "Buy" }).click();
  await page.getByRole("tab", { name: "Scheduling desk" }).click();
  await page.getByRole("button", { name: /Gulf Crossing from Mobile Bay/ }).click();
  await page.getByRole("button", { name: "Submit nomination" }).click();
  await page.getByRole("button", { name: "Pipeline: confirm schedules" }).click();
  await page.getByRole("button", { name: "Close gas day" }).click();
  assert((await kpi("Delivered")) === "100,000", "100,000 delivered after replacement");
  assert((await kpi("Delivered cost")) === "$376,250.00", "revised cost $376,250");
  await page.getByRole("tab", { name: "Day results" }).click();
  const results = await page.locator(".gx-panel").innerText();
  assert(/\$350,000\.00/.test(results) && /\$26,250\.00/.test(results), "plan $350,000 and premium $26,250");
  if (shots) await page.screenshot({ path: `${shots}/gasops-3-results.png` });

  // Guided autoplay replays the same story.
  await page.getByRole("button", { name: "4×" }).click();
  await page.getByRole("button", { name: "↻ Replay" }).click();
  await page.waitForFunction(() => document.querySelector(".gx-clock-time")?.textContent?.startsWith("D+1"), null, { timeout: 30000 });
  assert((await kpi("Delivered cost")) === "$376,250.00", "guided replay reaches the same result");

  // Network view and mobile.
  await page.getByRole("button", { name: "Operational network" }).click();
  assert(await page.locator(".gx-svg.network").count() === 1, "operational network view");
  await page.setViewportSize({ width: 390, height: 844 });
  if (shots) await page.screenshot({ path: `${shots}/gasops-4-mobile.png`, fullPage: false });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(overflow <= 1, "no horizontal overflow on a phone-width screen");

  // Reduced motion: no particle animation by default.
  const rm = await browser.newPage({ reducedMotion: "reduce" });
  await rm.goto(base + "/#/gas-ops");
  await rm.locator(".gx-svg").waitFor();
  assert((await rm.getByRole("button", { name: "Flow paused" }).count()) === 1, "reduced-motion users start with flow paused");

  assert(errors.length === 0, "no page errors " + errors.join("; "));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
