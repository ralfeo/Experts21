// Power Challenge figures. Every number comes from the deterministic engine (web/src/sim), never typed by hand.
// Imports use .ts extensions so Node's test runner can load this file (tests/challenge.test.mts).
import { ALTERNATIVE_ROUTE, DEFAULT_ASSUMPTIONS, PRIMARY_ROUTE, createScenario, routeRate, runScenario, summarize } from "../../sim/engine.ts";

export interface ChallengeFigures {
  planned: number; cut: number; replacement: number; cutPct: number;
  primaryDelivered: number; alternativeDelivered: number;
  originalCost: number; revisedCost: number; premium: number;
}

const sum2 = (a: number, b: number) => Math.round((a + b) * 10_000) / 10_000;

export function challengeFigures(): ChallengeFigures {
  const base = createScenario(DEFAULT_ASSUMPTIONS);
  const s = summarize(runScenario("pipeline-constraint"));
  const planned = DEFAULT_ASSUMPTIONS.requirement;
  const cut = s.byPurchase[0].scheduled; // gas still scheduled on the primary route after the constraint
  const replacement = s.byPurchase[1].scheduled; // replacement gas scheduled on the alternative route
  return {
    planned, cut, replacement, cutPct: Math.round(((planned - cut) / planned) * 100),
    primaryDelivered: sum2(DEFAULT_ASSUMPTIONS.primaryCommodityPrice, routeRate(base, PRIMARY_ROUTE)),
    alternativeDelivered: sum2(DEFAULT_ASSUMPTIONS.replacementCommodityPrice, routeRate(base, ALTERNATIVE_ROUTE)),
    originalCost: s.baselineCost, revisedCost: s.totalCost, premium: s.premiumVsBaseline,
  };
}
