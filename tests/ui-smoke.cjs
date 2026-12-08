// UI smoke test (Playwright) for the EnergyIQ Expert Chat, run against `netlify serve`.
// Usage: start the mock API (MOCK_PORT=4010 node tests/mock-anthropic.mjs), then
//   ANTHROPIC_API_KEY=test-key ANTHROPIC_BASE_URL=http://127.0.0.1:4010 npx netlify-cli serve --offline
// and run: node tests/ui-smoke.cjs <screenshot-dir>. Requires the playwright package and a Chromium.
// Checks the sidebar roster, an individual chat with follow-up, the profile drawer and a whole-team run.
const { chromium } = require("playwright");
(async () => {
  const out = process.argv[2];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("http://localhost:8888/");
  await page.waitForSelector(".agent-item");
  await page.waitForSelector("textarea:not([disabled])");
  const items = await page.locator(".agent-item").count();
  console.log("sidebar agents:", items);
  console.log("first items:", (await page.locator(".agent-item .who").allInnerTexts()).slice(0, 3).map((t) => t.replace(/\n/g, " | ")));
  await page.screenshot({ path: `${out}/01-home-team.png` });

  // Individual agent
  await page.getByRole("button", { name: /Marcus/ }).click();
  await page.locator("textarea").fill("Compare fixed vs spot for 625,000 MMBtu.");
  await page.keyboard.press("Enter");
  await page.waitForSelector(".msg.assistant .meta", { timeout: 30000 });
  console.log("marcus reply:", (await page.locator(".msg.assistant .md").first().innerText()).split("\n")[0]);
  await page.locator("textarea").fill("And the breakeven?");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelectorAll(".msg.assistant .meta").length === 2, null, { timeout: 30000 });
  console.log("follow-up:", (await page.locator(".msg.assistant .md").nth(1).innerText()).split("\n")[0]);
  await page.screenshot({ path: `${out}/02-marcus-chat.png` });

  // Profile drawer
  await page.getByRole("button", { name: "Profile & knowledge" }).click();
  await page.getByRole("tab", { name: /Knowledge/ }).click();
  await page.waitForSelector("details.doc");
  console.log("knowledge docs in drawer:", await page.locator("details.doc summary").allInnerTexts());
  await page.getByRole("tab", { name: "Agent definition" }).click();
  console.log("definition starts:", (await page.locator("pre.source").innerText()).slice(0, 40).replace(/\n/g, " "));
  await page.screenshot({ path: `${out}/03-profile.png` });
  await page.keyboard.press("Escape");

  // Whole team
  await page.getByRole("button", { name: /Ask the Whole Team/ }).click();
  await page.locator(".suggestions button").first().click();
  await page.waitForSelector(".phases li.done:nth-child(4)", { timeout: 90000 });
  await page.waitForSelector(".msg.assistant .meta", { timeout: 30000 });
  console.log("team phases:", await page.locator(".phases li").allInnerTexts());
  console.log("expert cards:", (await page.locator(".expert-card .expert-head").allInnerTexts()).map((t) => t.replace(/\n/g, " ")));
  console.log("final answer starts:", (await page.locator(".msg.assistant > .md").last().innerText()).split("\n")[0]);
  await page.locator(".expert-card .expert-head").last().click();
  await page.screenshot({ path: `${out}/04-team.png`, fullPage: false });
  console.log("console errors:", errors);
  await browser.close();
})().catch((e) => { console.error("E2E FAILED", e); process.exit(1); });
