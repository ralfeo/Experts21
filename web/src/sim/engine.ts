// Deterministic natural gas network simulation for the EnergyIQ Gas Operations prototype.
// Pure functions: every action takes a state and returns a new state (or throws SimError).
// No randomness, no clocks, no network and no AI: the same inputs always give the same outputs.
// Money is computed in integer ten-thousandths of a dollar to avoid floating-point drift.
import { NETWORK } from "./network.ts";
import type {
  Assumptions, DaySummary, GasNetwork, LegCheck, LogEntry, NaesbCycle, Nomination, Purchase, PurchaseSummary,
  Route, RouteEvaluation, Segment, SimState,
} from "./types.ts";

export class SimError extends Error {}

export const DEFAULT_ASSUMPTIONS: Assumptions = {
  requirement: 100_000,
  primaryCommodityPrice: 3.10,
  replacementCommodityPrice: 3.95,
  restrictedOperationalCapacity: 390_000,
  alternativeFirmRights: 35_000,
};

export const PLANT_ID = "PLANT_A";
export const PRIMARY_OFFER = "O_BAYOU";
export const REPLACEMENT_OFFER = "O_GULFSHORE";
export const PRIMARY_ROUTE = "R_PRIMARY";
export const ALTERNATIVE_ROUTE = "R_GULFX";
export const CONSTRAINED_SEGMENT = "MAIN_S";

/** The 13-step gas-day journey. Clock times are a simplified teaching timeline in Central Clock Time (CCT); see docs.
 *  `minutes` counts from 00:00 on D-1 (D starts at 24*60; the gas day D runs 09:00 D to 09:00 D+1). */
export const JOURNEY: { step: number; title: string; clock: string; minutes: number; actor: string }[] = [
  { step: 1, title: "Review weather and generation fuel requirements", clock: "D-1 08:00", minutes: 8 * 60, actor: "Meteorologist / Dispatch" },
  { step: 2, title: "Evaluate existing supply commitments", clock: "D-1 09:00", minutes: 9 * 60, actor: "Gas Trader" },
  { step: 3, title: "Compare supplier prices and availability", clock: "D-1 10:00", minutes: 10 * 60, actor: "Gas Trader" },
  { step: 4, title: "Purchase gas", clock: "D-1 11:00", minutes: 11 * 60, actor: "Gas Trader" },
  { step: 5, title: "Review transport capacity and rights", clock: "D-1 12:00", minutes: 12 * 60, actor: "Gas Scheduler" },
  { step: 6, title: "Create nominations (Timely cycle, deadline 1:00 p.m. CCT)", clock: "D-1 12:45", minutes: 12 * 60 + 45, actor: "Gas Scheduler" },
  { step: 7, title: "Confirm scheduled transport (Timely scheduled quantities, 5:00 p.m. CCT)", clock: "D-1 17:00", minutes: 17 * 60, actor: "Pipeline / Scheduler" },
  { step: 8, title: "Activate animated routes (planned flow for gas day D)", clock: "D-1 17:05", minutes: 17 * 60 + 5, actor: "Gas Scheduler" },
  { step: 9, title: "Receive unexpected operational event (critical notice)", clock: "D-1 17:20", minutes: 17 * 60 + 20, actor: "Pipeline" },
  { step: 10, title: "Evaluate feasible alternatives", clock: "D-1 17:30", minutes: 17 * 60 + 30, actor: "Gas Scheduler" },
  { step: 11, title: "Coordinate replacement purchase", clock: "D-1 17:40", minutes: 17 * 60 + 40, actor: "Gas Trader" },
  { step: 12, title: "Adjust nominations and schedules (Evening cycle: nominate by 6:00 p.m.; scheduled quantities 9:00 p.m. CCT)", clock: "D-1 17:50", minutes: 17 * 60 + 50, actor: "Gas Scheduler" },
  { step: 13, title: "Review deliveries, costs and imbalances (after gas day D ends 9:00 a.m. CCT on D+1)", clock: "D+1 09:00", minutes: 57 * 60, actor: "Trader / Scheduler / Finance" },
];

// ---------- arithmetic helpers ----------
const U = 10_000; // ten-thousandths of a dollar
const units = (price: number) => Math.round(price * U);
/** quantity (MMBtu, integer) × price ($/MMBtu) → dollars, exact to $0.0001 then rounded to cents. */
export const cost = (quantity: number, price: number) => Math.round((Math.round(quantity) * units(price)) / 100) / 100;
const sumPrices = (prices: number[]) => prices.reduce((a, p) => a + units(p), 0) / U;
const fmt = (n: number) => n.toLocaleString("en-US");

// ---------- construction ----------
export function createScenario(assumptions: Partial<Assumptions> = {}, network: GasNetwork = NETWORK): SimState {
  const a = { ...DEFAULT_ASSUMPTIONS, ...assumptions };
  validateAssumptions(a);
  const net: GasNetwork = structuredClone(network);
  const offer = (id: string) => net.offers.find((o) => o.id === id)!;
  offer(PRIMARY_OFFER).commodityPrice = a.primaryCommodityPrice;
  offer(REPLACEMENT_OFFER).commodityPrice = a.replacementCommodityPrice;
  net.segments.find((s) => s.id === "GULF_X")!.firmRights = a.alternativeFirmRights;
  const state: SimState = {
    network: net, assumptions: a, plantId: PLANT_ID, requirement: a.requirement,
    purchases: [], nominations: [], step: 1, clockMinutes: JOURNEY[0].minutes, dayClosed: false, log: [], seq: 0,
  };
  return logged(state, "Dispatch", "info",
    `Gas day D fuel requirement at ${nodeName(state, PLANT_ID)}: ${fmt(a.requirement)} MMBtu/d (hypothetical, from the weather → load → dispatch chain).`);
}

export function validateAssumptions(a: Assumptions) {
  const pos = (v: number, name: string, max = Infinity) => {
    if (!Number.isFinite(v) || v < 0 || v > max) throw new SimError(`${name} must be a number between 0 and ${max === Infinity ? "∞" : fmt(max)}.`);
  };
  pos(a.requirement, "Requirement", 1_000_000);
  if (a.requirement <= 0 || !Number.isInteger(a.requirement)) throw new SimError("Requirement must be a positive whole number of MMBtu/d.");
  pos(a.primaryCommodityPrice, "Primary commodity price", 100);
  pos(a.replacementCommodityPrice, "Replacement commodity price", 100);
  pos(a.restrictedOperationalCapacity, "Restricted capacity", 600_000);
  pos(a.alternativeFirmRights, "Alternative firm rights", 1_000_000);
}

// ---------- lookups ----------
export const segmentById = (s: SimState, id: string): Segment => {
  const seg = s.network.segments.find((x) => x.id === id);
  if (!seg) throw new SimError(`Unknown segment ${id}`);
  return seg;
};
export const routeById = (s: SimState, id: string): Route => {
  const r = s.network.routes.find((x) => x.id === id);
  if (!r) throw new SimError(`Unknown route ${id}`);
  return r;
};
export const nodeName = (s: SimState, id: string) => s.network.nodes.find((n) => n.id === id)?.name ?? id;
const purchaseById = (s: SimState, id: string) => {
  const p = s.purchases.find((x) => x.id === id);
  if (!p) throw new SimError(`Unknown purchase ${id}`);
  return p;
};
export const routeRate = (s: SimState, routeId: string) => sumPrices(routeById(s, routeId).legs.map((l) => segmentById(s, l.segment).rate));

// ---------- capacity ----------
/** Quantity a nomination currently occupies: its request while pending, its scheduled quantity once confirmed. */
const occupies = (n: Nomination) => (n.status === "nominated" ? n.nominated : n.scheduled);

/** The utility's usable firm capacity on a segment: firm rights, cut pro rata if the pipeline restricts firm service. */
export function firmLimit(seg: Segment): number {
  if (seg.status === "outage" || seg.operationalCapacity <= 0) return 0;
  const ratio = Math.min(1, seg.operationalCapacity / seg.firmSubscribed);
  return Math.floor(seg.firmRights * ratio);
}
/** Interruptible capacity available to a shipper without firm rights (lower priority; can be bumped). */
export const interruptibleAvailable = (seg: Segment) => (seg.status === "outage" ? 0 : Math.max(0, seg.operationalCapacity - seg.othersScheduled));

export function utilityUsage(s: SimState, segmentId: string, exclude?: string): number {
  return s.nominations
    .filter((n) => n.id !== exclude && routeById(s, n.routeId).legs.some((l) => l.segment === segmentId))
    .reduce((a, n) => a + occupies(n), 0);
}

/** Validate a route leg by leg: connectivity, direction, outages, rights and capacity. */
export function evaluateRoute(s: SimState, routeId: string, exclude?: string): RouteEvaluation {
  const route = routeById(s, routeId);
  const reasons: string[] = [];
  const legs: LegCheck[] = [];
  let at = route.from;
  for (const leg of route.legs) {
    const seg = segmentById(s, leg.segment);
    const [entry, exit] = leg.direction === "forward" ? [seg.from, seg.to] : [seg.to, seg.from];
    const check: LegCheck = { segment: seg.id, ok: true, available: 0 };
    if (entry !== at) { check.ok = false; check.reason = `${seg.name} does not connect to ${nodeName(s, at)}.`; }
    else if (leg.direction === "reverse" && !seg.bidirectional) {
      check.ok = false; check.reason = `${seg.name} flows only ${nodeName(s, seg.from)} → ${nodeName(s, seg.to)}; the route needs the opposite direction (backhaul/displacement service is not modeled in this prototype).`;
    } else if (seg.status === "outage") { check.ok = false; check.reason = `${seg.name} is out of service.`; }
    else {
      const used = utilityUsage(s, seg.id, exclude);
      if (seg.firmRights > 0) {
        check.available = Math.max(0, firmLimit(seg) - used);
        if (check.available === 0) {
          check.ok = false;
          check.reason = seg.status === "restricted"
            ? `${seg.name} is restricted: firm rights cut to ${fmt(firmLimit(seg))} and fully used.`
            : `All ${fmt(seg.firmRights)} MMBtu/d of the utility's firm rights on ${seg.name} are in use.`;
        }
      } else {
        check.interruptible = true;
        check.available = Math.max(0, interruptibleAvailable(seg) - used);
        if (check.available === 0) {
          check.ok = false;
          check.reason = `The utility holds no firm rights on ${seg.name} and no interruptible capacity is available (segment fully scheduled).`;
        }
      }
    }
    legs.push(check);
    if (!check.ok && check.reason) reasons.push(check.reason);
    at = exit;
  }
  if (at !== route.to) reasons.push(`The route ends at ${nodeName(s, at)}, not ${nodeName(s, route.to)}.`);
  const feasible = reasons.length === 0;
  const maxAdditional = feasible ? Math.min(...legs.map((l) => l.available)) : 0;
  if (feasible && legs.some((l) => l.interruptible)) reasons.push("Uses interruptible capacity: lower priority and may be bumped.");
  return { routeId, name: route.name, feasible, maxAdditional, transportRate: routeRate(s, routeId), reasons, legs };
}

/** All directed simple paths between two nodes over forward (or bidirectional) segments. Used to cross-check the route catalogue. */
export function findPaths(s: SimState, from: string, to: string): string[][] {
  const out: string[][] = [];
  const walk = (node: string, path: string[], seen: Set<string>) => {
    if (node === to) { out.push(path); return; }
    for (const seg of s.network.segments) {
      const next = seg.from === node ? seg.to : seg.bidirectional && seg.to === node ? seg.from : null;
      if (next && !seen.has(next)) walk(next, [...path, seg.id], new Set([...seen, next]));
    }
  };
  walk(from, [], new Set([from]));
  return out;
}

// ---------- actions ----------
function logged(s: SimState, actor: string, kind: LogEntry["kind"], message: string): SimState {
  const clock = JOURNEY.find((j) => j.step === s.step)?.clock ?? "";
  return { ...s, log: [...s.log, { step: s.step, clock, actor, kind, message }] };
}
const advance = (s: SimState, step: number): SimState => {
  const next = Math.max(s.step, step);
  return { ...s, step: next, clockMinutes: Math.max(s.clockMinutes, JOURNEY[next - 1].minutes) };
};
const nextId = (s: SimState, prefix: "P" | "N"): [SimState, string] =>
  [{ ...s, seq: s.seq + 1 }, `${prefix}-${(prefix === "P" ? s.purchases.length : s.nominations.length) + 1}`];

export function advanceTo(s: SimState, step: number): SimState {
  if (step < 1 || step > JOURNEY.length) throw new SimError("Unknown step");
  return advance(s, step);
}

export function purchase(s0: SimState, offerId: string, quantity: number, purpose: Purchase["purpose"] = "baseload"): SimState {
  if (s0.dayClosed) throw new SimError("The gas day is closed.");
  const offer = s0.network.offers.find((o) => o.id === offerId);
  if (!offer) throw new SimError(`Unknown offer ${offerId}`);
  if (!Number.isInteger(quantity) || quantity <= 0) throw new SimError("Quantity must be a positive whole number of MMBtu/d.");
  const bought = s0.purchases.filter((p) => p.offerId === offerId).reduce((a, p) => a + p.quantity, 0);
  if (bought + quantity > offer.available) throw new SimError(`${offer.supplier} has only ${fmt(offer.available - bought)} MMBtu/d left.`);
  let [s, id] = nextId(s0, "P");
  const p: Purchase = { id, offerId, supplier: offer.supplier, receiptNode: offer.receiptNode, quantity, commodityPrice: offer.commodityPrice, purpose };
  s = advance({ ...s, purchases: [...s.purchases, p] }, purpose === "replacement" ? 11 : 4);
  return logged(s, "Gas Trader", "action",
    `Bought ${fmt(quantity)} MMBtu/d from ${offer.supplier} at ${nodeName(s, offer.receiptNode)} for $${offer.commodityPrice.toFixed(2)}/MMBtu commodity. Transport is NOT yet confirmed.`);
}

export function nominate(s0: SimState, purchaseId: string, routeId: string, quantity: number, cycle: NaesbCycle = "Timely"): SimState {
  if (s0.dayClosed) throw new SimError("The gas day is closed.");
  const p = purchaseById(s0, purchaseId);
  const route = routeById(s0, routeId);
  if (route.from !== p.receiptNode) throw new SimError(`${route.name} starts at ${nodeName(s0, route.from)}, but this gas was bought at ${nodeName(s0, p.receiptNode)}.`);
  if (route.to !== s0.plantId) throw new SimError(`${route.name} does not deliver to the plant.`);
  if (!Number.isInteger(quantity) || quantity <= 0) throw new SimError("Quantity must be a positive whole number of MMBtu/d.");
  const alreadyNominated = s0.nominations.filter((n) => n.purchaseId === purchaseId).reduce((a, n) => a + occupies(n), 0);
  if (alreadyNominated + quantity > p.quantity) throw new SimError(`Only ${fmt(p.quantity - alreadyNominated)} MMBtu/d of this purchase is not yet nominated.`);
  const ev = evaluateRoute(s0, routeId);
  if (!ev.feasible) throw new SimError(`Route not feasible: ${ev.reasons.join(" ")}`);
  if (quantity > ev.maxAdditional) throw new SimError(`${route.name} can take at most ${fmt(ev.maxAdditional)} more MMBtu/d.`);
  let [s, id] = nextId(s0, "N");
  const n: Nomination = { id, purchaseId, routeId, cycle, nominated: quantity, scheduled: 0, cut: 0, status: "nominated" };
  s = advance({ ...s, nominations: [...s.nominations, n] }, p.purpose === "replacement" ? 12 : 6);
  return logged(s, "Gas Scheduler", "action", `Nominated ${fmt(quantity)} MMBtu/d (${cycle} cycle) on ${route.name}.`);
}

/** The pipeline confirms pending nominations, scheduling each up to the capacity still available on its route. */
export function confirmSchedules(s0: SimState): SimState {
  let s = s0;
  const pending = s.nominations.filter((n) => n.status === "nominated");
  if (!pending.length) throw new SimError("There are no pending nominations to confirm.");
  for (const n of pending) {
    const ev = evaluateRoute(s, n.routeId, n.id);
    const scheduled = Math.min(n.nominated, ev.maxAdditional);
    s = { ...s, nominations: s.nominations.map((x) => (x.id === n.id ? { ...x, scheduled, status: "scheduled" as const } : x)) };
    s = logged(s, "Pipeline", scheduled < n.nominated ? "warning" : "action",
      `${n.cycle} cycle: scheduled ${fmt(scheduled)} of ${fmt(n.nominated)} MMBtu/d nominated on ${routeById(s, n.routeId).name}.`);
  }
  const replacement = pending.some((n) => purchaseById(s, n.purchaseId).purpose === "replacement");
  return advance(s, replacement ? 12 : 8);
}

/** A pipeline critical notice restricts a segment. Already scheduled quantities on it are cut to the new limit. */
export function applyConstraint(s0: SimState, segmentId: string, operationalCapacity: number, note: string): SimState {
  if (s0.dayClosed) throw new SimError("The gas day is closed.");
  const segBefore = segmentById(s0, segmentId);
  if (!Number.isFinite(operationalCapacity) || operationalCapacity < 0 || operationalCapacity > segBefore.designCapacity)
    throw new SimError(`Restricted capacity must be between 0 and ${fmt(segBefore.designCapacity)}.`);
  let s: SimState = {
    ...s0,
    network: {
      ...s0.network,
      segments: s0.network.segments.map((seg) => seg.id === segmentId
        ? { ...seg, operationalCapacity, status: operationalCapacity === 0 ? "outage" as const : "restricted" as const, constraintNote: note }
        : seg),
    },
  };
  const seg = segmentById(s, segmentId);
  let remaining = seg.firmRights > 0 ? firmLimit(seg) : interruptibleAvailable(seg);
  const affected = s.nominations.filter((n) => routeById(s, n.routeId).legs.some((l) => l.segment === segmentId));
  const updates = new Map<string, Nomination>();
  for (const n of affected) {
    const keep = Math.min(occupies(n), remaining);
    remaining -= keep;
    if (n.status === "scheduled") updates.set(n.id, { ...n, scheduled: keep, cut: n.cut + (n.scheduled - keep) });
    else updates.set(n.id, { ...n, nominated: keep });
  }
  s = { ...s, nominations: s.nominations.map((n) => updates.get(n.id) ?? n) };
  s = advance(s, 9);
  s = logged(s, "Pipeline", "event", `Critical notice: ${seg.name} operational capacity reduced to ${fmt(operationalCapacity)} MMBtu/d. ${note}`);
  const cut = [...updates.values()].reduce((a, n) => a + n.cut, 0) - affected.reduce((a, n) => a + n.cut, 0);
  if (cut > 0) s = logged(s, "Pipeline", "warning", `The utility's scheduled quantity on ${seg.name} was cut by ${fmt(cut)} MMBtu/d (firm service reduced pro rata).`);
  return s;
}

/** Gas day ends: in this model the pipeline delivers what it scheduled. */
export function closeGasDay(s0: SimState): SimState {
  if (s0.dayClosed) throw new SimError("The gas day is already closed.");
  if (s0.nominations.some((n) => n.status === "nominated")) throw new SimError("Confirm or withdraw pending nominations before closing the day.");
  const s = advance({ ...s0, dayClosed: true }, 13);
  const sum = summarize(s);
  return logged(s, "Finance", sum.shortfall > 0 ? "warning" : "info",
    `Gas day closed: delivered ${fmt(sum.delivered)} of ${fmt(sum.requirement)} MMBtu/d; total delivered cost $${fmt(sum.totalCost)}.`);
}

// ---------- results ----------
export function summarize(s: SimState): DaySummary {
  const plannedRate = routeRate(s, PRIMARY_ROUTE);
  const primaryPrice = s.network.offers.find((o) => o.id === PRIMARY_OFFER)!.commodityPrice;
  const baselineCost = cost(s.requirement, sumPrices([primaryPrice, plannedRate]));
  const segmentFlows: Record<string, number> = Object.fromEntries(s.network.segments.map((g) => [g.id, 0]));
  let commodityUnits = 0, transportUnits = 0;
  const byPurchase: PurchaseSummary[] = s.purchases.map((p) => {
    const noms = s.nominations.filter((n) => n.purchaseId === p.id);
    const nominated = noms.reduce((a, n) => a + n.nominated, 0);
    const scheduled = noms.reduce((a, n) => a + n.scheduled, 0);
    for (const n of noms) {
      commodityUnits += n.scheduled * units(p.commodityPrice);
      transportUnits += n.scheduled * units(routeRate(s, n.routeId));
      for (const l of routeById(s, n.routeId).legs) segmentFlows[l.segment] += n.scheduled;
    }
    const delivered = s.dayClosed ? scheduled : 0;
    return { purchaseId: p.id, supplier: p.supplier, purpose: p.purpose, commodityPrice: p.commodityPrice,
      purchased: p.quantity, nominated, scheduled, delivered, stranded: p.quantity - scheduled };
  });
  const tot = (k: keyof PurchaseSummary) => byPurchase.reduce((a, b) => a + (b[k] as number), 0);
  const scheduled = tot("scheduled");
  const delivered = tot("delivered");
  const commodityCost = Math.round(commodityUnits / 100) / 100;
  const transportCost = Math.round(transportUnits / 100) / 100;
  const totalCost = Math.round((commodityUnits + transportUnits) / 100) / 100;
  const basis = s.dayClosed ? delivered : scheduled;
  return {
    requirement: s.requirement, purchased: tot("purchased"), nominated: tot("nominated"), scheduled, delivered,
    shortfall: Math.max(0, s.requirement - basis),
    imbalance: s.dayClosed ? delivered - s.requirement : null,
    baselineCost, commodityCost, transportCost, totalCost,
    premiumVsBaseline: Math.round((totalCost - baselineCost) * 100) / 100,
    averageDeliveredPrice: basis ? Math.round(((commodityUnits + transportUnits) / basis / U) * 10_000) / 10_000 : 0,
    strandedVolume: tot("stranded"),
    byPurchase, segmentFlows,
    exclusions: [
      "Settlement of purchased gas that could not be transported (resale, cash-out or contract remedy) is excluded.",
      "Pipeline imbalance and OFO penalty charges are excluded.",
      "Reservation (demand) charges for firm capacity are treated as sunk and excluded; only usage rates are costed.",
      "Fuel retention, lost-and-unaccounted-for gas and taxes are excluded.",
      "Replacement supply, alternative firm rights and downstream capacity are assumed available.",
    ],
  };
}

// ---------- the guided constraint scenario ----------
export type ScenarioAction = { label: string; run: (s: SimState) => SimState };
/** The complete pipeline-constraint scenario as an ordered list of actions (used by the autoplay and the tests). */
export function constraintScenario(): ScenarioAction[] {
  return [
    { label: "Review weather and fuel requirement", run: (s) => logged(advanceTo(s, 1), "Meteorologist", "info", "Hot, humid day expected; combined-cycle units dispatched at high output (hypothetical).") },
    { label: "Evaluate existing commitments", run: (s) => logged(advanceTo(s, 2), "Gas Trader", "info", "No term supply covers gas day D in this scenario: the full requirement must be bought in the day-ahead market (hypothetical).") },
    { label: "Compare supplier offers", run: (s) => logged(advanceTo(s, 3), "Gas Trader", "info", "Cheapest delivered option: Bayou Energy Marketing at the Gulf Coast pool via the primary route.") },
    { label: "Purchase baseload gas", run: (s) => purchase(s, PRIMARY_OFFER, s.requirement) },
    { label: "Review transport capacity and rights", run: (s) => logged(advanceTo(s, 5), "Gas Scheduler", "info", `Primary route firm availability: ${fmt(evaluateRoute(s, PRIMARY_ROUTE).maxAdditional)} MMBtu/d.`) },
    { label: "Nominate on the primary route", run: (s) => nominate(s, s.purchases[0].id, PRIMARY_ROUTE, s.requirement, "Timely") },
    { label: "Pipeline confirms schedules", run: (s) => confirmSchedules(s) },
    { label: "Activate route animation", run: (s) => logged(advanceTo(s, 8), "Gas Scheduler", "info", "Scheduled flow shown on the map (visualization only: particles are not tracked molecules).") },
    { label: "Critical notice: compressor maintenance", run: (s) => applyConstraint(s, CONSTRAINED_SEGMENT, s.assumptions.restrictedOperationalCapacity, "Unplanned maintenance at the Big Bend Compressor Station (hypothetical).") },
    { label: "Evaluate alternatives", run: (s) => logged(advanceTo(s, 10), "Gas Scheduler", "info", `Feasible: ${s.network.routes.filter((r) => r.id !== PRIMARY_ROUTE && evaluateRoute(s, r.id).feasible).map((r) => r.name).join("; ") || "none"}.`) },
    { label: "Buy replacement gas", run: (s) => purchase(s, REPLACEMENT_OFFER, Math.min(summarize(s).shortfall, evaluateRoute(s, ALTERNATIVE_ROUTE).maxAdditional), "replacement") },
    { label: "Nominate replacement (Evening cycle)", run: (s) => { const p = s.purchases[s.purchases.length - 1]; return nominate(s, p.id, ALTERNATIVE_ROUTE, p.quantity, "Evening"); } },
    { label: "Pipeline confirms Evening schedules", run: (s) => confirmSchedules(s) },
    { label: "Close the gas day and review", run: (s) => closeGasDay(s) },
  ];
}
