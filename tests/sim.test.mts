// Deterministic tests for the gas network simulation engine (no network, no AI).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ALTERNATIVE_ROUTE, CONSTRAINED_SEGMENT, PRIMARY_OFFER, PRIMARY_ROUTE, REPLACEMENT_OFFER, SCENARIOS, SimError,
  applyConstraint, closeGasDay, confirmSchedules, constraintScenario, cost, createScenario, evaluateRoute, findPaths,
  nominate, operationalAlerts, purchase, runScenario, segmentConditions, summarize, updateRequirement,
} from "../web/src/sim/engine.ts";
import type { SimState } from "../web/src/sim/types.ts";

const runAll = (s: SimState) => constraintScenario().reduce((acc, a) => a.run(acc), s);

test("money arithmetic is exact to the cent", () => {
  assert.equal(cost(100_000, 3.5), 350_000);
  assert.equal(cost(65_000, 3.1), 201_500);
  assert.equal(cost(35_000, 4.25), 148_750);
  assert.equal(cost(3, 0.1 + 0.2), 0.9);
});

test("primary route is the only feasible path before the event; other catalogue routes report why", () => {
  const s = createScenario();
  const primary = evaluateRoute(s, PRIMARY_ROUTE);
  assert.equal(primary.feasible, true);
  assert.equal(primary.maxAdditional, 100_000);
  assert.equal(primary.transportRate, 0.4);
  const se = evaluateRoute(s, "R_SE");
  assert.equal(se.feasible, false);
  assert.match(se.reasons.join(" "), /no firm rights.*no interruptible capacity/);
  const tie = evaluateRoute(s, "R_MBTIE");
  assert.equal(tie.feasible, false);
  assert.match(tie.reasons[0], /flows only/);
  assert.equal(evaluateRoute(s, ALTERNATIVE_ROUTE).maxAdditional, 35_000);
});

test("graph search agrees with the route catalogue (directional segments respected)", () => {
  const s = createScenario();
  assert.deepEqual(findPaths(s, "REC_LA", "PLANT_A"), [["MAIN_W", "MAIN_E", "MAIN_S"], ["MAIN_W", "MB_TIE", "GULF_X"]]);
  // Every graph path is in the route catalogue, so the UI can explain each one.
  const catalogue = s.network.routes.map((r) => r.legs.map((l) => l.segment).join(">"));
  for (const p of [...findPaths(s, "REC_LA", "PLANT_A"), ...findPaths(s, "REC_MB", "PLANT_A"), ...findPaths(s, "REC_AL", "PLANT_A")]) assert.ok(catalogue.includes(p.join(">")), p.join(">"));
  assert.match(evaluateRoute(s, "R_LA_TIE").reasons.join(" "), /Mobile Bay Tie/);
  assert.deepEqual(findPaths(s, "REC_MB", "PLANT_A"), [["GULF_X"]]); // the Mobile Bay tie cannot be backhauled
  assert.deepEqual(findPaths(s, "PLANT_A", "REC_LA"), []);
});

test("a purchase does not imply transport; volumes stay distinct", () => {
  let s = purchase(createScenario(), PRIMARY_OFFER, 100_000);
  let sum = summarize(s);
  assert.deepEqual([sum.purchased, sum.nominated, sum.scheduled, sum.delivered], [100_000, 0, 0, 0]);
  assert.equal(sum.shortfall, 100_000);
  s = nominate(s, s.purchases[0].id, PRIMARY_ROUTE, 100_000);
  sum = summarize(s);
  assert.deepEqual([sum.nominated, sum.scheduled], [100_000, 0]);
  s = confirmSchedules(s);
  sum = summarize(s);
  assert.deepEqual([sum.scheduled, sum.delivered, sum.shortfall], [100_000, 0, 0]);
  assert.equal(sum.totalCost, 350_000);
});

test("invalid actions are rejected", () => {
  const s = purchase(createScenario(), PRIMARY_OFFER, 100_000);
  const pid = s.purchases[0].id;
  assert.throws(() => purchase(s, PRIMARY_OFFER, 60_000), SimError); // offer has 150,000
  assert.throws(() => nominate(s, pid, ALTERNATIVE_ROUTE, 10_000), /starts at/); // wrong receipt point
  assert.throws(() => nominate(s, pid, PRIMARY_ROUTE, 120_000), /not yet nominated/);
  assert.throws(() => nominate(s, pid, PRIMARY_ROUTE, 0), SimError);
  assert.throws(() => confirmSchedules(s), /no pending/);
  assert.throws(() => createScenario({ requirement: -5 }), SimError);
});

test("constraint cuts scheduled flow to 65,000 and blocks more gas on the primary route", () => {
  const actions = constraintScenario();
  const s = actions.slice(0, 9).reduce((acc, a) => a.run(acc), createScenario());
  const sum = summarize(s);
  assert.equal(sum.scheduled, 65_000);
  assert.equal(sum.shortfall, 35_000);
  assert.equal(s.nominations[0].nominated, 100_000); // what was asked stays on record
  assert.equal(s.nominations[0].cut, 35_000);
  assert.equal(evaluateRoute(s, PRIMARY_ROUTE).feasible, false);
  assert.throws(() => nominate(s, s.purchases[0].id, PRIMARY_ROUTE, 1), /Route not feasible/);
  assert.equal(evaluateRoute(s, ALTERNATIVE_ROUTE).feasible, true);
  assert.equal(sum.segmentFlows[CONSTRAINED_SEGMENT], 65_000);
});

test("full constraint scenario reproduces the published numbers", () => {
  const s = runAll(createScenario());
  const sum = summarize(s);
  assert.equal(s.step, 13);
  assert.equal(s.clockMinutes, 57 * 60); // 09:00 on D+1, when gas day D ends
  assert.equal(sum.delivered, 100_000);
  assert.equal(sum.shortfall, 0);
  assert.equal(sum.imbalance, 0);
  assert.equal(sum.baselineCost, 350_000);
  assert.equal(sum.totalCost, 376_250);
  assert.equal(sum.premiumVsBaseline, 26_250);
  assert.equal(sum.commodityCost, 339_750);
  assert.equal(sum.transportCost, 36_500);
  assert.equal(sum.averageDeliveredPrice, 3.7625);
  const [orig, repl] = sum.byPurchase;
  assert.deepEqual([orig.purchased, orig.nominated, orig.scheduled, orig.delivered, orig.stranded], [100_000, 100_000, 65_000, 65_000, 35_000]);
  assert.deepEqual([repl.purpose, repl.purchased, repl.delivered, repl.stranded], ["replacement", 35_000, 35_000, 0]);
  assert.equal(sum.segmentFlows.GULF_X, 35_000);
  assert.ok(sum.exclusions.some((e) => /Settlement/.test(e)));
});

test("same inputs give the same outputs (deterministic)", () => {
  assert.deepEqual(summarize(runAll(createScenario())), summarize(runAll(createScenario())));
});

test("user-modified assumptions flow through, and a short alternative leaves an imbalance", () => {
  const s = runAll(createScenario({ restrictedOperationalCapacity: 300_000, alternativeFirmRights: 20_000, replacementCommodityPrice: 4.5 }));
  const sum = summarize(s);
  // firm cut to 50% → 50,000 primary; alternative can only take 20,000.
  assert.equal(sum.byPurchase[0].scheduled, 50_000);
  assert.equal(sum.byPurchase[1].purchased, 20_000);
  assert.equal(sum.delivered, 70_000);
  assert.equal(sum.shortfall, 30_000);
  assert.equal(sum.imbalance, -30_000);
  assert.equal(sum.totalCost, 50_000 * 3.5 + 20_000 * 4.8);
});

test("total outage stops all flow on the segment", () => {
  const actions = constraintScenario();
  let s = actions.slice(0, 8).reduce((acc, a) => a.run(acc), createScenario());
  s = applyConstraint(s, CONSTRAINED_SEGMENT, 0, "Line break (hypothetical).");
  assert.equal(summarize(s).scheduled, 0);
  assert.match(evaluateRoute(s, PRIMARY_ROUTE).reasons[0], /out of service/);
  assert.throws(() => closeGasDay(closeGasDay(s)), /already closed/);
});

test("replacement gas cannot use the primary receipt route", () => {
  let s = constraintScenario().slice(0, 9).reduce((acc, a) => a.run(acc), createScenario());
  s = purchase(s, REPLACEMENT_OFFER, 35_000, "replacement");
  assert.throws(() => nominate(s, s.purchases[1].id, PRIMARY_ROUTE, 35_000), /starts at/);
  assert.throws(() => nominate(s, s.purchases[1].id, "R_MBTIE", 35_000), /flows only/);
});

test("auditor variant: restriction to 450,000 needs only 25,000 of replacement (independently computed $368,750)", () => {
  const sum = summarize(runAll(createScenario({ restrictedOperationalCapacity: 450_000 })));
  assert.equal(sum.byPurchase[0].scheduled, 75_000);
  assert.equal(sum.byPurchase[1].purchased, 25_000);
  assert.equal(sum.commodityCost, 331_250);
  assert.equal(sum.transportCost, 37_500);
  assert.equal(sum.totalCost, 368_750);
  assert.equal(sum.premiumVsBaseline, 18_750);
});

// ---------- Sprint 2: operating conditions, alerts, scenario library ----------
const runTo = (n: number) => constraintScenario().slice(0, n).reduce((acc, a) => a.run(acc), createScenario());
const cond = (s: SimState, id: string) => segmentConditions(s).find((c) => c.segmentId === id)!;
const ids = (s: SimState) => operationalAlerts(s).map((a) => `${a.severity}:${a.id}`);

test("segmentConditions: utilization, availability and labels change with the day", () => {
  let s = createScenario();
  // Baseline (no utility gas): MAIN_W 690,000/900,000 = 0.7667 normal; SE_N fully scheduled by others → constrained.
  assert.deepEqual([cond(s, "MAIN_W").utilization, cond(s, "MAIN_W").condition], [0.7667, "normal"]);
  assert.deepEqual([cond(s, "MAIN_S").utilization, cond(s, "MAIN_S").condition, cond(s, "MAIN_S").availableToUtility], [0.6667, "normal", 100_000]);
  assert.equal(cond(s, "SE_N").condition, "constrained");
  assert.equal(cond(s, "GULF_X").condition, "tight"); // 900,000/1,000,000 = 90%
  s = runTo(7); // Timely confirmed: 100,000 on the primary route
  const w = cond(s, "MAIN_W"); // (690,000 + 100,000) / 900,000 = 0.87777… → 0.8778 tight; firm 120,000 − 100,000 = 20,000 left
  assert.deepEqual([w.utilityScheduled, w.totalScheduled, w.utilization, w.condition, w.availableToUtility], [100_000, 790_000, 0.8778, "tight", 20_000]);
  assert.deepEqual([cond(s, "MAIN_E").utilization, cond(s, "MAIN_E").condition], [0.9, "tight"]); // 720,000/800,000
  assert.deepEqual([cond(s, "MAIN_S").utilization, cond(s, "MAIN_S").condition, cond(s, "MAIN_S").availableToUtility], [0.8333, "normal", 0]);
  s = runTo(9); // restriction: firm ×0.65 → utility 65,000; others floor(500,000×0.65)=325,000 (≤ 400,000) → 390,000/390,000
  const m = cond(s, "MAIN_S");
  assert.deepEqual([m.othersScheduled, m.utilityScheduled, m.totalScheduled, m.utilization, m.condition, m.status], [325_000, 65_000, 390_000, 1, "constrained", "restricted"]);
  assert.deepEqual([cond(s, "MAIN_W").utilization, cond(s, "MAIN_W").condition], [0.8389, "normal"]); // 755,000/900,000 relaxes
  assert.equal(cond(s, "MAIN_E").utilization, 0.8563); // 685,000/800,000 = 0.85625 → half rounds up
  const out = applyConstraint(runTo(8), CONSTRAINED_SEGMENT, 0, "Line break (hypothetical).");
  assert.deepEqual([cond(out, "MAIN_S").utilization, cond(out, "MAIN_S").condition, cond(out, "MAIN_S").totalScheduled], [0, "outage", 0]);
});

test("total scheduled never exceeds operational capacity in any scenario step", () => {
  for (const sc of SCENARIOS) {
    let s = createScenario();
    for (const a of sc.actions) {
      s = a.run(s);
      for (const c of segmentConditions(s)) assert.ok(c.totalScheduled <= c.operationalCapacity, `${sc.id} ${a.label} ${c.segmentId}`);
    }
  }
});

test("operationalAlerts follow the reference gas day deterministically", () => {
  assert.deepEqual(ids(createScenario()), []);
  // Step 5 (12:00, 60 min before the 1:00 p.m. Timely deadline): 100,000 bought, nothing nominated.
  assert.deepEqual(ids(runTo(5)), ["warning:deadline:Timely", "info:unscheduled:P-1"]);
  assert.deepEqual(ids(runTo(6)), ["watch:deadline:Timely"]); // 12:45, pending confirmation
  const a6 = operationalAlerts(runTo(6))[0];
  assert.match(a6.title, /15 min/);
  assert.deepEqual(a6.routeIds, [PRIMARY_ROUTE]);
  assert.deepEqual(ids(runTo(8)), ["watch:tight:MAIN_W", "watch:tight:MAIN_E"]);
  assert.deepEqual(ids(runTo(9)), [
    "critical:notice:MAIN_S", "warning:shortfall", "warning:unscheduled:P-1", "watch:tight:MAIN_E", "info:alternative:R_GULFX",
  ]);
  const alt = operationalAlerts(runTo(9)).find((a) => a.id === "alternative:R_GULFX")!;
  assert.match(alt.message, /35,000 MMBtu\/d more/);
  const notice = operationalAlerts(runTo(9))[0];
  assert.deepEqual([notice.source, notice.step, notice.segmentIds], ["pipeline notice", 9, ["MAIN_S"]]);
  const end = runAll(createScenario());
  // Premium 26,250 / 350,000 = 7.5% > 5% → warning. Imbalance 0 → closed in balance.
  assert.deepEqual(ids(end), [
    "critical:notice:MAIN_S", "warning:unscheduled:P-1", "warning:premium", "watch:tight:MAIN_E", "watch:tight:GULF_X", "info:closed",
  ]);
  assert.match(operationalAlerts(end).find((a) => a.id === "premium")!.title, /\$26,250 \(7\.5%\)/);
  // Pure: same state → same alerts, state not mutated.
  const frozen = JSON.stringify(end);
  assert.deepEqual(operationalAlerts(end), operationalAlerts(end));
  assert.equal(JSON.stringify(end), frozen);
});

test("a short day closes with a critical imbalance alert; an uncovered gap with no route is critical", () => {
  const actions = constraintScenario();
  const s0 = createScenario({ restrictedOperationalCapacity: 300_000, alternativeFirmRights: 20_000, replacementCommodityPrice: 4.5 });
  const beforeClose = actions.slice(0, 13).reduce((acc, a) => a.run(acc), s0);
  assert.ok(ids(beforeClose).includes("critical:alternative:none")); // 30,000 uncovered, Gulf Crossing full
  const end = actions[13].run(beforeClose);
  const imb = operationalAlerts(end).find((a) => a.id === "imbalance")!;
  assert.deepEqual([imb.severity, imb.title], ["critical", "Gas day closed short: imbalance −30,000 MMBtu"]);
});

test("scenario library: ids, every scenario closes the day, pipeline-constraint equals the reference", () => {
  assert.deepEqual(SCENARIOS.map((x) => x.id), ["pipeline-constraint", "planned-maintenance", "demand-spike"]);
  for (const sc of SCENARIOS) {
    assert.ok(sc.title && sc.description && sc.assumptions.length >= 3);
    const s = runScenario(sc.id);
    assert.equal(s.dayClosed, true, sc.id);
    assert.equal(s.step, 13, sc.id);
  }
  assert.deepEqual(summarize(runScenario("pipeline-constraint")), summarize(runAll(createScenario())));
  assert.throws(() => runScenario("nope"), /Unknown scenario/);
});

test("planned-maintenance: split up front, no cut, no stranded gas (hand-computed)", () => {
  // Inputs: requirement 100,000; MAIN_S restricted to 390,000 of 600,000 firm sold → utility firm floor(100,000 × 0.65) = 65,000.
  // Buy 65,000 at $3.10 (Gulf Coast pool) + 35,000 at $3.95 (Mobile Bay); usage $0.40 primary, $0.30 Gulf Crossing.
  // Commodity 65,000×3.10 = 201,500 + 35,000×3.95 = 138,250 → 339,750.
  // Transport 65,000×0.40 = 26,000 + 35,000×0.30 = 10,500 → 36,500. Total 376,250. Plan 100,000×3.50 = 350,000. Premium 26,250.
  const s = runScenario("planned-maintenance");
  const sum = summarize(s);
  assert.deepEqual([sum.purchased, sum.nominated, sum.scheduled, sum.delivered, sum.shortfall, sum.imbalance, sum.strandedVolume], [100_000, 100_000, 100_000, 100_000, 0, 0, 0]);
  assert.deepEqual([sum.commodityCost, sum.transportCost, sum.totalCost, sum.baselineCost, sum.premiumVsBaseline, sum.averageDeliveredPrice], [339_750, 36_500, 376_250, 350_000, 26_250, 3.7625]);
  assert.ok(s.nominations.every((n) => n.cut === 0 && n.cycle === "Timely"));
  assert.deepEqual(s.nominations.map((n) => [n.routeId, n.scheduled]), [[PRIMARY_ROUTE, 65_000], [ALTERNATIVE_ROUTE, 35_000]]);
  assert.deepEqual(s.purchases.map((p) => p.purpose), ["baseload", "baseload"]);
  const seg = s.network.segments.find((g) => g.id === CONSTRAINED_SEGMENT)!;
  assert.deepEqual([seg.constraintKind, seg.constraintStep], ["planned", 5]);
  const a = operationalAlerts(s);
  assert.equal(a[0].id, "notice:MAIN_S");
  assert.equal(a[0].severity, "warning"); // planned maintenance, not a critical notice
  assert.ok(!a.some((x) => x.id.startsWith("unscheduled")));
  // At step 5 (before purchases) the scheduler already sees the Gulf Crossing alternative.
  const s5 = SCENARIOS[1].actions.slice(0, 4).reduce((acc, x) => x.run(acc), createScenario());
  assert.equal(s5.step, 5);
  assert.deepEqual(ids(s5), ["warning:notice:MAIN_S", "info:alternative:R_GULFX"]);
});

test("demand-spike: +20,000 after Timely, bought at Mobile Bay and scheduled in the Evening cycle (hand-computed)", () => {
  // Inputs: 100,000 at $3.10 on the primary route ($0.40) scheduled Timely; requirement → 120,000 at step 9.
  // Primary firm on MAIN_S (100,000) is full, so 20,000 is bought at $3.95 (Mobile Bay) and moved on Gulf Crossing ($0.30).
  // Commodity 310,000 + 79,000 = 389,000. Transport 40,000 + 6,000 = 46,000. Total 435,000.
  // Plan re-based: 120,000 × 3.50 = 420,000. Premium 15,000 (3.57% → watch). Average 435,000/120,000 = 3.625.
  // Versus the original 350,000 plan: +85,000 = volume 20,000×3.50 = 70,000 + price 120,000×(3.625−3.50) = 15,000.
  const s = runScenario("demand-spike");
  const sum = summarize(s);
  assert.deepEqual([sum.requirement, sum.purchased, sum.scheduled, sum.delivered, sum.shortfall, sum.imbalance, sum.strandedVolume], [120_000, 120_000, 120_000, 120_000, 0, 0, 0]);
  assert.deepEqual([sum.commodityCost, sum.transportCost, sum.totalCost, sum.baselineCost, sum.premiumVsBaseline, sum.averageDeliveredPrice], [389_000, 46_000, 435_000, 420_000, 15_000, 3.625]);
  const inc = s.purchases[1];
  assert.deepEqual([inc.purpose, inc.quantity, inc.offerId], ["incremental", 20_000, REPLACEMENT_OFFER]);
  assert.deepEqual(s.nominations.map((n) => [n.cycle, n.routeId, n.scheduled, n.cut]), [["Timely", PRIMARY_ROUTE, 100_000, 0], ["Evening", ALTERNATIVE_ROUTE, 20_000, 0]]);
  assert.deepEqual(s.requirementChanges.map((c) => [c.step, c.from, c.to]), [[9, 100_000, 120_000]]);
  assert.equal(s.assumptions.requirement, 100_000); // the original input stays on record
  // Right after the weather update: weather alert, shortfall, Gulf Crossing alternative.
  const s9 = SCENARIOS[2].actions.slice(0, 9).reduce((acc, x) => x.run(acc), createScenario());
  assert.deepEqual(ids(s9), ["warning:shortfall", "watch:tight:MAIN_W", "watch:tight:MAIN_E", "watch:weather:requirement", "info:alternative:R_GULFX"]);
  assert.equal(operationalAlerts(s9).find((a) => a.source === "weather")!.step, 9);
  const prem = operationalAlerts(s).find((a) => a.id === "premium")!;
  assert.equal(prem.severity, "watch");
  assert.match(prem.message, /original plan was \$350,000/);
});

test("updateRequirement validates input and is pure", () => {
  const s = runTo(8);
  assert.throws(() => updateRequirement(s, 0, "x"), SimError);
  assert.throws(() => updateRequirement(s, 100_000.5, "x"), SimError);
  assert.throws(() => updateRequirement(s, 100_000, "x"), /unchanged/);
  assert.throws(() => updateRequirement(s, 120_000, "  "), /reason/);
  assert.throws(() => updateRequirement(runAll(createScenario()), 120_000, "x"), /closed/);
  const lower = updateRequirement(s, 90_000, "Cooler forecast (hypothetical).");
  assert.equal(s.requirement, 100_000);
  assert.equal(lower.requirement, 90_000);
  assert.equal(operationalAlerts(lower).find((a) => a.source === "weather")!.severity, "info");
});

test("conditionHistory records one utilization snapshot per step reached", () => {
  const s = runAll(createScenario());
  assert.deepEqual(s.conditionHistory.map((h) => h.step), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
  // MAIN_S: 400,000/600,000 until Timely confirmation (step 7) → 500,000/600,000 → restricted 390,000/390,000.
  assert.deepEqual(s.conditionHistory.map((h) => h.utilization.MAIN_S), [0.6667, 0.6667, 0.6667, 0.6667, 0.6667, 0.6667, 0.8333, 0.8333, 1, 1, 1, 1, 1]);
  assert.deepEqual(s.conditionHistory.map((h) => h.utilization.GULF_X).slice(10), [0.9, 0.935, 0.935]);
  assert.equal(s.conditionHistory[8].condition.MAIN_S, "constrained");
  assert.deepEqual(runAll(createScenario()).conditionHistory, s.conditionHistory);
});
