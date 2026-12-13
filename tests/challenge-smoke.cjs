// Power Challenge smoke test (Playwright) at 390x844 and 1440x900. Run against `npx vite preview --port 4330` (no functions needed).
//   node tests/challenge-smoke.cjs [baseUrl=http://localhost:4330] [screenshotDir=.]
// Covers: first-visit opening, Skip + memory key, reload goes to landing, #/challenge always opens, 100 and 0 scores, engine figures,
// Enter EnergyIQ transition, Operations Center deep link, no /api or /.netlify requests, no page errors, no horizontal overflow,
// keyboard answering with focus on the explanation, and prefers-reduced-motion.
const { chromium } = require("playwright");
const base = process.argv[2] || "http://localhost:4330";
const dir = process.argv[3] || ".";
const KEY = "eiq.intro.v1";
let fails = 0;
const check = (ok, m) => { console.log((ok ? "PASS: " : "FAIL: ") + m); if (!ok) fails++; };

// Answer text as rewritten by the owner-approved Studio proposal (commit fcf5d5e).
const BEST = [/They make much more electricity/, /Through long underground pipelines/, /Buy 35,000 units/, /Pay the extra for gas/];
const PARTIAL = [/Solar and wind easily/, /Trucks bring it/, /Make less electricity/, /Buy only some of it/];
const WRONG = [/Nothing\. Plants run/, /stockpiled at the plant/, /Buy the cheapest gas/, /Switch to the cheapest fuel/];

async function newCtx(browser, w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...opts });
  ctx.errs = []; ctx.reqs = [];
  return ctx;
}
function watch(page, ctx) {
  page.on("pageerror", (e) => ctx.errs.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) ctx.errs.push("console: " + m.text()); });
  page.on("request", (r) => { if (/\/api\/|\/\.netlify\//.test(new URL(r.url()).pathname)) ctx.reqs.push(r.url()); });
}
const overflow = (page) => page.evaluate(() => Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth, document.getElementById("site-main") ? document.getElementById("site-main").scrollWidth - document.getElementById("site-main").clientWidth : 0));
const key = (page) => page.evaluate((k) => localStorage.getItem(k), KEY);

/** Plays all four scenes with the given answer patterns; returns the final score text. */
async function play(page, pats, tag, w, shots) {
  await page.getByRole("button", { name: "Begin the Challenge" }).click();
  let ov = 0;
  for (let i = 0; i < 4; i++) {
    await page.waitForSelector(".ch-ans");
    check(await page.getByText(`Scene ${i + 1} of 4`).isVisible(), `${w}px ${tag}: "Scene ${i + 1} of 4" shown`);
    check(await page.getByRole("button", { name: "Skip", exact: true }).isVisible(), `${w}px ${tag}: Skip visible in scene ${i + 1}`);
    await page.waitForTimeout(shots ? 2600 : 300);
    ov = Math.max(ov, await overflow(page));
    if (shots) await page.screenshot({ path: `${dir}/scene${i + 1}-${w}-question.png` });
    const btn = page.locator(".ch-ans", { hasText: pats[i] });
    const h = await btn.boundingBox();
    check(h.height >= 48, `${w}px ${tag}: scene ${i + 1} answer is >= 48px tall (${Math.round(h.height)})`);
    if (w === 390) check(h.width >= 390 * 0.8, `${w}px ${tag}: scene ${i + 1} answer is near full width (${Math.round(h.width)})`);
    if (i === 0) { await btn.focus(); await page.keyboard.press("Enter"); } else await btn.click();
    await page.waitForSelector(".ch-explain");
    await page.waitForTimeout(150);
    if (i === 0) check(await page.evaluate(() => !!document.activeElement && !!document.activeElement.closest(".ch-feedback")), `${w}px ${tag}: keyboard Enter answers and focus moves to the explanation`);
    check(await page.locator(".ch-ans[aria-disabled='true']").count() === 3, `${w}px ${tag}: choices locked after answering (scene ${i + 1})`);
    check(await page.locator(".ch-feedback").getAttribute("aria-live") === "polite", `${w}px ${tag}: feedback is aria-live polite`);
    if (i === 3) {
      await page.waitForTimeout(2800);
      const txt = await page.locator(".ch-scene").innerText();
      for (const f of ["350,000", "376,250", "26,250"]) check(txt.includes(f), `${w}px ${tag}: scene 4 shows ${f}`);
      check(/Hypothetical scenario/.test(txt), `${w}px ${tag}: scene 4 labelled "Hypothetical scenario"`);
      check(!/saving/i.test(txt), `${w}px ${tag}: scene 4 never says "saving"`);
    } else await page.waitForTimeout(shots ? 1800 : 100);
    if (shots) await page.screenshot({ path: `${dir}/scene${i + 1}-${w}-answered.png`, fullPage: true });
    ov = Math.max(ov, await overflow(page));
    await page.getByRole("button", { name: i < 3 ? "Continue" : "See my result" }).click();
  }
  await page.waitForSelector(".ch-finish");
  await page.waitForTimeout(shots ? 3200 : 2400);
  if (shots) await page.screenshot({ path: `${dir}/finish-${w}-${tag}.png` });
  ov = Math.max(ov, await overflow(page));
  check(ov <= 0, `${w}px ${tag}: no horizontal overflow during the run (${ov})`);
  return { score: (await page.locator(".ch-score").innerText()).trim(), rating: (await page.locator(".ch-rating").innerText()).trim() };
}

(async () => {
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    // 1. fresh visitor: opening at "/", Skip -> landing + key, reload -> landing, #/challenge always opens
    let ctx = await newCtx(browser, w, h); let page = await ctx.newPage(); watch(page, ctx);
    await page.goto(base + "/");
    await page.waitForSelector(".ch-open h1");
    check((await page.locator("h1").innerText()).startsWith("What does it take to keep the lights on?"), `${w}px: fresh context at / shows the opening`);
    check(await page.getByText("ENERGYIQ PRESENTS").count() === 1, `${w}px: opening has the ENERGYIQ PRESENTS line`);
    await page.waitForTimeout(3600);
    check(await page.getByRole("button", { name: "Begin the Challenge" }).isVisible(), `${w}px: primary Begin the Challenge is visible`);
    check(await overflow(page) <= 0, `${w}px: opening has no horizontal overflow`);
    await page.screenshot({ path: `${dir}/opening-${w}.png` });
    await page.getByRole("button", { name: /Skip Introduction/ }).click();
    await page.waitForSelector(".ln");
    check(await key(page) === "skipped", `${w}px: Skip sets ${KEY}=skipped`);
    check(!(await page.evaluate(() => location.hash)).includes("challenge") && await page.locator(".ch").count() === 0, `${w}px: Skip lands on the landing page`);
    check(await page.getByRole("link", { name: "Replay the Power Challenge" }).count() === 1, `${w}px: landing has the Replay the Power Challenge link`);
    await page.reload(); await page.waitForSelector(".ln");
    check(await page.locator(".ch").count() === 0, `${w}px: reload at / goes to the landing page`);
    await page.goto(base + "/#/challenge"); await page.reload();
    await page.waitForSelector(".ch-open h1");
    check(true, `${w}px: #/challenge always opens the challenge (key present)`);
    await page.goto(base + "/#/how-it-works"); await page.waitForSelector("h1");
    check(await page.locator(".ch").count() === 0, `${w}px: other routes open directly`);

    // 2. all best answers on a fresh context: 100; no API calls; no errors
    await ctx.close(); ctx = await newCtx(browser, w, h); page = await ctx.newPage(); watch(page, ctx);
    await page.goto(base + "/#/challenge"); await page.waitForSelector(".ch-open h1");
    let r = await play(page, BEST, "best", w, true);
    check(r.score === "100", `${w}px: all best answers score 100 (got ${r.score})`);
    check(r.rating === "Strong Operator", `${w}px: 100 rates Strong Operator (got ${r.rating})`);
    check(await key(page) === "done", `${w}px: finishing sets ${KEY}=done`);
    check(/You've just experienced some of the decisions energy professionals face every day/.test(await page.locator(".ch-finish").innerText()), `${w}px: closing text shown`);
    check(ctx.reqs.length === 0, `${w}px: no /api or /.netlify requests during the challenge${ctx.reqs.length ? " -> " + ctx.reqs.join(",") : ""}`);
    // Replay then partial run
    await page.getByRole("button", { name: "Replay" }).click(); await page.waitForSelector(".ch-open h1");
    check(true, `${w}px: Replay returns to the opening`);
    r = await play(page, PARTIAL, "partial", w, false);
    check(r.score === "40" && r.rating === "Every expert started here", `${w}px: all partly-right scores 40 / "Every expert started here" (got ${r.score}, ${r.rating})`);
    await page.getByRole("button", { name: "Replay" }).click(); await page.waitForSelector(".ch-open h1");
    // all wrong
    r = await play(page, WRONG, "wrong", w, false);
    check(r.score === "0" && r.rating === "Every expert started here", `${w}px: all wrong answers score 0 (got ${r.score}, ${r.rating})`);
    // Enter EnergyIQ: cinematic transition to the landing page
    await page.getByRole("button", { name: "Enter EnergyIQ" }).click();
    await page.waitForTimeout(150);
    check(await page.locator(".ch.is-leaving").count() === 1, `${w}px: Enter EnergyIQ starts the fade and scale transition`);
    await page.waitForSelector(".ln", { timeout: 4000 });
    check(await page.evaluate(() => location.hash === "#/" || location.hash === ""), `${w}px: Enter EnergyIQ reaches the landing page (#/)`);
    check(/From Purchase\s+to Power/.test((await page.locator(".ln-h1").innerText()).replace(/\n/g, " ")), `${w}px: landing shows "From Purchase to Power"`);
    // Operations Center link
    await page.goto(base + "/#/challenge"); await page.waitForSelector(".ch-open h1");
    await play(page, BEST, "ops", w, false);
    await page.getByRole("button", { name: "See this disruption in the Operations Center" }).click();
    await page.waitForSelector(".gx", { timeout: 8000 });
    await page.waitForTimeout(1500);
    const hash = await page.evaluate(() => location.hash);
    check(hash === "#/gas-ops?scenario=pipeline-constraint&autoplay=1", `${w}px: Operations Center link opens ${hash}`);
    if (!(await page.locator("select[aria-label='Scenario']").count())) await page.getByRole("button", { name: /More/ }).first().click().catch(() => {});
    const sel = await page.locator("select[aria-label='Scenario']").first().inputValue().catch(() => "missing");
    check(sel === "pipeline-constraint", `${w}px: Gas Ops scenario selector shows pipeline-constraint (${sel})`);
    await page.waitForTimeout(2500);
    check(await page.locator(".gx").count() > 0, `${w}px: Gas Ops rendered`);
    await page.screenshot({ path: `${dir}/gasops-from-challenge-${w}.png` });
    check(ctx.errs.length === 0, `${w}px: no page errors${ctx.errs.length ? " -> " + ctx.errs.join(" | ").slice(0, 300) : ""}`);
    await ctx.close();

    // 3. reduced motion
    ctx = await newCtx(browser, w, h, { reducedMotion: "reduce" }); page = await ctx.newPage(); watch(page, ctx);
    await page.goto(base + "/#/challenge"); await page.waitForSelector(".ch-open h1");
    const anim = await page.evaluate(() => [getComputedStyle(document.querySelector(".ch-w.on")).animationName, getComputedStyle(document.querySelector(".ch-line")).animationName, getComputedStyle(document.querySelector(".ch-in")).opacity]);
    check(anim[0] === "none" && anim[1] === "none" && anim[2] === "1", `${w}px: reduced motion makes the opening static and fully visible (${anim.join(",")})`);
    await page.getByRole("button", { name: "Begin the Challenge" }).click(); await page.waitForSelector(".ch-ans");
    check(await page.evaluate(() => getComputedStyle(document.querySelector(".ch-merc")).transform !== "none" && getComputedStyle(document.querySelector(".ch-flow, .ch-sun") || document.body).animationName === "none"), `${w}px: reduced motion scene is static`);
    await page.reload(); await page.waitForSelector(".ch-open h1");
    r = await play(page, BEST, "reduced", w, false);
    check(r.score === "100", `${w}px: reduced-motion run still scores 100 (got ${r.score})`);
    check(ctx.errs.length === 0, `${w}px: reduced-motion run has no page errors`);
    check(ctx.reqs.length === 0, `${w}px: reduced-motion run makes no /api or /.netlify requests`);
    await ctx.close();
  }
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED");
  process.exit(fails ? 1 : 0);
})();
