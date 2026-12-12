// Deterministic tests for the gas network simulation engine (no network, no AI).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ALTERNATIVE_ROUTE, CONSTRAINED_SEGMENT, PRIMARY_OFFER, PRIMARY_ROUTE, REPLACEMENT_OFFER, SimError,
  applyConstraint, closeGasDay, confirmSchedules, constraintScenario, cost, createScenario, evaluateRoute, findPaths,
  nominate, purchase, summarize,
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
