// Deterministic natural gas network simulation for the EnergyIQ Gas Operations prototype.
// Pure functions: every action takes a state and returns a new state (or throws SimError).
// No randomness, no clocks, no network and no AI: the same inputs always give the same outputs.
// Money is computed in integer ten-thousandths of a dollar to avoid floating-point drift.
import { NETWORK } from "./network.ts";
import type {
  AlertSeverity, AlertSource, Assumptions, ConditionLabel, ConditionSnapshot, DaySummary, GasNetwork, LegCheck, LogEntry,
  NaesbCycle, Nomination, OperationalAlert, Purchase, PurchaseSummary, Route, RouteEvaluation, Segment, SegmentCondition, SimState,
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
    requirementChanges: [], conditionHistory: [],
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
  return recordConditions({ ...s, log: [...s.log, { step: s.step, clock, actor, kind, message }] });
}
/** Upsert this step's utilization snapshot (the last logged action of a step wins), for trend sparklines. */
function recordConditions(s: SimState): SimState {
  const conds = segmentConditions(s);
  const snap: ConditionSnapshot = {
    step: s.step, clock: JOURNEY.find((j) => j.step === s.step)?.clock ?? "",
    utilization: Object.fromEntries(conds.map((c) => [c.segmentId, c.utilization])),
    condition: Object.fromEntries(conds.map((c) => [c.segmentId, c.condition])),
  };
  const prev = s.conditionHistory;
  const history = prev.length && prev[prev.length - 1].step === s.step ? [...prev.slice(0, -1), snap] : [...prev, snap];
  return { ...s, conditionHistory: history };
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
  s = advance({ ...s, purchases: [...s.purchases, p] }, purpose === "baseload" ? 4 : 11);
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
  s = advance({ ...s, nominations: [...s.nominations, n] }, p.purpose !== "baseload" || cycle !== "Timely" ? 12 : 6);
  return logged(s, "Gas Scheduler", "action", `Nominated ${fmt(quantity)} MMBtu/d (${cycle} cycle) on ${route.name}.`);
}

/** The pipeline confirms pending nominations, scheduling each up to the capacity still available on its route. */
export function confirmSchedules(s0: SimState): SimState {
  const pending = s0.nominations.filter((n) => n.status === "nominated");
  if (!pending.length) throw new SimError("There are no pending nominations to confirm.");
  const later = pending.some((n) => n.cycle !== "Timely" || purchaseById(s0, n.purchaseId).purpose !== "baseload");
  // Confirmations are logged at the step when the pipeline posts scheduled quantities (Timely: step 7; Evening: step 12).
  let s = advance(s0, later ? 12 : 7);
  for (const n of pending) {
    const ev = evaluateRoute(s, n.routeId, n.id);
    const scheduled = Math.min(n.nominated, ev.maxAdditional);
    s = { ...s, nominations: s.nominations.map((x) => (x.id === n.id ? { ...x, scheduled, status: "scheduled" as const } : x)) };
    s = logged(s, "Pipeline", scheduled < n.nominated ? "warning" : "action",
      `${n.cycle} cycle: scheduled ${fmt(scheduled)} of ${fmt(n.nominated)} MMBtu/d nominated on ${routeById(s, n.routeId).name}.`);
  }
  return recordConditions(advance(s, later ? 12 : 8));
}

/** A pipeline critical notice restricts a segment. Already scheduled quantities on it are cut to the new limit. */
export function applyConstraint(s0: SimState, segmentId: string, operationalCapacity: number, note: string): SimState {
  return restrict(s0, segmentId, operationalCapacity, note, "unplanned");
}
/** Planned maintenance posted in advance: same capacity rules as a critical notice, but it does not jump the journey
 *  to step 9, so the scheduler can plan around it before the Timely nomination. */
export function scheduleMaintenance(s0: SimState, segmentId: string, operationalCapacity: number, note: string): SimState {
  return restrict(s0, segmentId, operationalCapacity, note, "planned");
}
function restrict(s0: SimState, segmentId: string, operationalCapacity: number, note: string, kind: "planned" | "unplanned"): SimState {
  if (s0.dayClosed) throw new SimError("The gas day is closed.");
  const segBefore = segmentById(s0, segmentId);
  if (!Number.isFinite(operationalCapacity) || operationalCapacity < 0 || operationalCapacity > segBefore.designCapacity)
    throw new SimError(`Restricted capacity must be between 0 and ${fmt(segBefore.designCapacity)}.`);
  let s: SimState = {
    ...s0,
    network: {
      ...s0.network,
      segments: s0.network.segments.map((seg) => seg.id === segmentId
        ? { ...seg, operationalCapacity, status: operationalCapacity === 0 ? "outage" as const : "restricted" as const, constraintNote: note,
            constraintKind: kind, constraintStep: kind === "unplanned" ? Math.max(s0.step, 9) : s0.step }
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
  // Other shippers' firm service is cut pro rata too, so total scheduled never exceeds operational capacity.
  const utilityAfter = s.nominations.filter((n) => affected.some((a) => a.id === n.id)).reduce((a, n) => a + occupies(n), 0);
  const ratio = seg.status === "outage" ? 0 : Math.min(1, seg.operationalCapacity / seg.firmSubscribed);
  const othersCap = Math.min(Math.floor(Math.max(0, seg.firmSubscribed - seg.firmRights) * ratio), Math.max(0, operationalCapacity - utilityAfter));
  s = { ...s, network: { ...s.network, segments: s.network.segments.map((g) => g.id === segmentId ? { ...g, othersScheduled: Math.min(g.othersScheduled, othersCap) } : g) } };
  if (kind === "unplanned") {
    s = advance(s, 9);
    s = logged(s, "Pipeline", "event", `Critical notice: ${seg.name} operational capacity reduced to ${fmt(operationalCapacity)} MMBtu/d. ${note}`);
  } else {
    s = logged(s, "Pipeline", "event", `Planned maintenance notice: ${seg.name} operational capacity will be ${fmt(operationalCapacity)} MMBtu/d for gas day D; the utility's firm rights are cut pro rata to ${fmt(firmLimit(seg))} MMBtu/d. ${note}`);
  }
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

/** The day's fuel requirement changes (e.g. a weather update raises expected burn). Pure; does not move the journey step.
 *  The plan (baseline) is re-based to the new requirement at the primary delivered price; the change is kept on record. */
export function updateRequirement(s0: SimState, newRequirement: number, reason: string): SimState {
  if (s0.dayClosed) throw new SimError("The gas day is closed.");
  if (!Number.isInteger(newRequirement) || newRequirement <= 0 || newRequirement > 1_000_000)
    throw new SimError("Requirement must be a positive whole number of MMBtu/d up to 1,000,000.");
  if (!reason.trim()) throw new SimError("Give a reason for the requirement change.");
  if (newRequirement === s0.requirement) throw new SimError("The requirement is unchanged.");
  const from = s0.requirement;
  const s: SimState = { ...s0, requirement: newRequirement, requirementChanges: [...s0.requirementChanges, { step: s0.step, from, to: newRequirement, reason }] };
  const d = newRequirement - from;
  return logged(s, "Dispatch", "event",
    `Requirement ${d > 0 ? "raised" : "lowered"} from ${fmt(from)} to ${fmt(newRequirement)} MMBtu/d (${d > 0 ? "+" : "−"}${fmt(Math.abs(d))}). ${reason}`);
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

// ---------- operating conditions ----------
/** Utilization bands (percent of operational capacity). Compared with integers, so there is no float edge drift. */
export const TIGHT_PCT = 85;
export const CONSTRAINED_PCT = 98;

/** Per-segment operating condition: what is scheduled, how full it is, and what the utility can still add. */
export function segmentConditions(s: SimState): SegmentCondition[] {
  return s.network.segments.map((seg) => {
    let utilityScheduled = 0, utilityPending = 0;
    for (const n of s.nominations) {
      if (!routeById(s, n.routeId).legs.some((l) => l.segment === seg.id)) continue;
      if (n.status === "scheduled") utilityScheduled += n.scheduled; else utilityPending += n.nominated;
    }
    const cap = seg.operationalCapacity;
    const totalScheduled = seg.othersScheduled + utilityScheduled;
    const limit = seg.firmRights > 0 ? firmLimit(seg) : interruptibleAvailable(seg);
    const condition: ConditionLabel =
      seg.status === "outage" || cap <= 0 ? "outage"
      : seg.status === "restricted" || totalScheduled * 100 >= CONSTRAINED_PCT * cap ? "constrained"
      : totalScheduled * 100 >= TIGHT_PCT * cap ? "tight" : "normal";
    return {
      segmentId: seg.id, name: seg.name, status: seg.status, designCapacity: seg.designCapacity, operationalCapacity: cap,
      othersScheduled: seg.othersScheduled, utilityScheduled, utilityPending, totalScheduled,
      utilization: cap > 0 ? Math.round((totalScheduled * 10_000) / cap) / 10_000 : 0, // integer-first; halves round up
      availableToUtility: Math.max(0, limit - utilityScheduled - utilityPending),
      condition,
    };
  });
}

/** NAESB nomination deadlines on the simplified timeline (minutes from 00:00 on D-1, CCT). [VERIFIED] times: NAESB WGQ / FERC Order 809. */
export const CYCLE_DEADLINES: { cycle: NaesbCycle; minutes: number; label: string }[] = [
  { cycle: "Timely", minutes: 13 * 60, label: "1:00 p.m. CCT on D-1" },
  { cycle: "Evening", minutes: 18 * 60, label: "6:00 p.m. CCT on D-1" },
  { cycle: "Intraday 1", minutes: 34 * 60, label: "10:00 a.m. CCT on D" },
  { cycle: "Intraday 2", minutes: 38 * 60 + 30, label: "2:30 p.m. CCT on D" },
  { cycle: "Intraday 3", minutes: 43 * 60, label: "7:00 p.m. CCT on D" },
];
/** A deadline alert fires when the next nomination deadline is this close (or closer). */
export const DEADLINE_WINDOW_MINUTES = 60;
/** The premium alert escalates from "watch" to "warning" above this share of the plan. */
export const PREMIUM_WARNING_PCT = 5;

const SEVERITY_ORDER: Record<AlertSeverity, number> = { critical: 0, warning: 1, watch: 2, info: 3 };

/** Deterministic, ordered alerts derived only from the state (no clock, no randomness).
 *  Order: severity (critical → info), then a fixed category order, then network/purchase order. */
export function operationalAlerts(s: SimState): OperationalAlert[] {
  const out: OperationalAlert[] = [];
  const add = (id: string, severity: AlertSeverity, source: AlertSource, title: string, message: string,
    segmentIds: string[] = [], routeIds: string[] = [], step = s.step) => out.push({ id, severity, title, message, segmentIds, routeIds, step, source });
  const sum = summarize(s);
  const conds = segmentConditions(s);
  const routesUsing = (segId: string) => s.network.routes.filter((r) => r.legs.some((l) => l.segment === segId)).map((r) => r.id);
  const pending = s.nominations.filter((n) => n.status === "nominated").reduce((a, n) => a + n.nominated, 0);
  const anyScheduled = s.nominations.some((n) => n.status === "scheduled");
  const gap = s.requirement - sum.scheduled - pending;

  // 1. Pipeline notices (critical for unplanned events, warning for planned maintenance).
  for (const seg of s.network.segments) {
    if (seg.status === "normal") continue;
    const planned = seg.constraintKind === "planned";
    const what = seg.status === "outage" ? "out of service" : `restricted to ${fmt(seg.operationalCapacity)} of ${fmt(seg.designCapacity)} MMBtu/d`;
    add(`notice:${seg.id}`, planned ? "warning" : "critical", "pipeline notice",
      `${planned ? "Planned maintenance" : "Critical notice"}: ${seg.name} ${seg.status === "outage" ? "out of service" : "restricted"}`,
      `${seg.name} is ${what}. The utility's usable firm is ${fmt(firmLimit(seg))} of ${fmt(seg.firmRights)} MMBtu/d (pro-rata cut).${seg.constraintNote ? " " + seg.constraintNote : ""}`,
      [seg.id], routesUsing(seg.id), seg.constraintStep ?? s.step);
  }
  // 2. Day closed with an imbalance.
  if (s.dayClosed && sum.imbalance !== null && sum.imbalance !== 0) {
    const short = sum.imbalance < 0;
    add("imbalance", short ? "critical" : "warning", "scheduling", `Gas day closed ${short ? "short" : "long"}: imbalance ${short ? "−" : "+"}${fmt(Math.abs(sum.imbalance))} MMBtu`,
      `Delivered ${fmt(sum.delivered)} vs requirement ${fmt(sum.requirement)} MMBtu/d. Imbalance and OFO penalty charges are excluded from the cost totals.`);
  }
  // 3. Shortfall: confirmed schedules do not cover the requirement (day open).
  if (!s.dayClosed && anyScheduled && sum.scheduled < s.requirement) {
    const cutRoutes = [...new Set(s.nominations.filter((n) => n.cut > 0).map((n) => n.routeId))];
    add("shortfall", gap > 0 ? "warning" : "watch", "scheduling", `Shortfall: ${fmt(s.requirement - sum.scheduled)} MMBtu/d not scheduled`,
      `Scheduled ${fmt(sum.scheduled)} of ${fmt(s.requirement)} MMBtu/d required.` +
      (pending > 0 ? ` ${fmt(pending)} MMBtu/d is nominated and awaiting confirmation.` : "") +
      (gap > 0 ? ` ${fmt(gap)} MMBtu/d is not covered by any schedule or pending nomination.` : " Pending nominations cover the gap if confirmed in full."),
      s.network.segments.filter((g) => g.status !== "normal").map((g) => g.id), cutRoutes);
  }
  // 4. Purchased but unscheduled gas.
  for (const p of sum.byPurchase) {
    const noms = s.nominations.filter((n) => n.purchaseId === p.purchaseId);
    const pend = noms.filter((n) => n.status === "nominated").reduce((a, n) => a + n.nominated, 0);
    const idle = p.purchased - p.scheduled - pend;
    if (idle <= 0) continue;
    const cut = noms.some((n) => n.cut > 0);
    add(`unscheduled:${p.purchaseId}`, cut || s.dayClosed ? "warning" : "info", "scheduling",
      `${fmt(idle)} MMBtu/d purchased but not scheduled (${p.purchaseId})`,
      cut || s.dayClosed
        ? `${p.supplier}: ${fmt(p.purchased)} bought, ${fmt(p.scheduled)} scheduled. The rest cannot reach the plant on confirmed transport; settlement (resale, cash-out or contract remedy) is excluded from the totals.`
        : `${p.supplier}: ${fmt(idle)} MMBtu/d is bought but not yet nominated. A purchase does not move gas until transport is nominated and scheduled.`,
      [], [...new Set(noms.map((n) => n.routeId))]);
  }
  // 5. Nomination deadline approaching (from the journey step's clock).
  const next = CYCLE_DEADLINES.find((c) => c.minutes >= s.clockMinutes);
  if (!s.dayClosed && next && next.minutes - s.clockMinutes <= DEADLINE_WINDOW_MINUTES) {
    const left = next.minutes - s.clockMinutes;
    const unnominated = s.purchases.reduce((a, p) => a + p.quantity - s.nominations.filter((n) => n.purchaseId === p.id).reduce((b, n) => b + n.nominated, 0), 0);
    if (unnominated > 0 || pending > 0) {
      add(`deadline:${next.cycle}`, unnominated > 0 ? "warning" : "watch", "scheduling",
        `${next.cycle} nomination deadline in ${left} min (${next.label})`,
        (unnominated > 0 ? `${fmt(unnominated)} MMBtu/d is purchased but not nominated. ` : "") +
        (pending > 0 ? `${fmt(pending)} MMBtu/d is nominated and pending pipeline confirmation.` : ""),
        [], [...new Set(s.nominations.filter((n) => n.status === "nominated").map((n) => n.routeId))]);
    }
  }
  // 6. Tight or nearly full segments that carry the utility's gas (restricted ones are covered by notices).
  for (const c of conds) {
    if (c.status !== "normal" || c.utilityScheduled + c.utilityPending === 0) continue;
    if (c.condition !== "tight" && c.condition !== "constrained") continue;
    add(`tight:${c.segmentId}`, c.condition === "constrained" ? "warning" : "watch", "scheduling",
      `${c.name} is ${c.condition === "constrained" ? "nearly full" : "tight"} (${(c.utilization * 100).toFixed(1)}%)`,
      `${fmt(c.totalScheduled)} of ${fmt(c.operationalCapacity)} MMBtu/d scheduled (all shippers). The utility can add ${fmt(c.availableToUtility)} MMBtu/d.`,
      [c.segmentId], routesUsing(c.segmentId));
  }
  // 7. Weather-driven requirement change (hypothetical feed).
  const rc = s.requirementChanges[s.requirementChanges.length - 1];
  if (rc) {
    const up = rc.to > rc.from;
    add("weather:requirement", up ? "watch" : "info", "weather", `Weather update: requirement ${up ? "raised" : "lowered"} to ${fmt(rc.to)} MMBtu/d`,
      `[HYPOTHETICAL] ${rc.reason} Requirement ${fmt(rc.from)} → ${fmt(rc.to)} MMBtu/d (${up ? "+" : "−"}${fmt(Math.abs(rc.to - rc.from))}).`, [], [], rc.step);
  }
  // 8. Premium above plan.
  if (sum.scheduled > 0 && sum.premiumVsBaseline > 0) {
    const pct = (sum.premiumVsBaseline / sum.baselineCost) * 100;
    const original = s.requirementChanges.length ? cost(s.assumptions.requirement, sumPrices([s.network.offers.find((o) => o.id === PRIMARY_OFFER)!.commodityPrice, routeRate(s, PRIMARY_ROUTE)])) : null;
    add("premium", sum.premiumVsBaseline * 100 > PREMIUM_WARNING_PCT * sum.baselineCost ? "warning" : "watch", "finance",
      `Premium above plan: $${fmt(sum.premiumVsBaseline)} (${pct.toFixed(1)}%)`,
      `${s.dayClosed ? "Delivered" : "Scheduled"} cost $${fmt(sum.totalCost)} vs plan $${fmt(sum.baselineCost)} for ${fmt(s.requirement)} MMBtu/d.` +
      (original !== null ? ` The plan is re-based to the new requirement; the original plan was $${fmt(original)}.` : "") +
      (sum.shortfall > 0 ? " Not like-for-like: part of the requirement is not scheduled." : "") +
      " Excluded costs (stranded-gas settlement, penalties, reservation, fuel) make this a floor.");
  }
  // 9. Feasible alternatives when the primary route cannot cover the uncovered gap.
  if (!s.dayClosed && gap > 0 && evaluateRoute(s, PRIMARY_ROUTE).maxAdditional < gap) {
    const alts = s.network.routes.filter((r) => r.id !== PRIMARY_ROUTE).map((r) => evaluateRoute(s, r.id)).filter((e) => e.feasible && e.maxAdditional > 0);
    if (!alts.length) add("alternative:none", "critical", "scheduling", "No feasible alternative route",
      `${fmt(gap)} MMBtu/d is uncovered and no catalogue route can take more gas. Consider demand-side or other-fuel options (outside this model).`);
    for (const e of alts) {
      const r = routeById(s, e.routeId);
      add(`alternative:${e.routeId}`, "info", "scheduling", `Feasible alternative: ${r.name}`,
        `Can take up to ${fmt(e.maxAdditional)} MMBtu/d more at $${e.transportRate.toFixed(2)}/MMBtu usage; gas must be bought at ${nodeName(s, r.from)}. Uncovered gap: ${fmt(gap)} MMBtu/d.`,
        r.legs.map((l) => l.segment), [e.routeId]);
    }
  }
  // 10. Closed in balance.
  if (s.dayClosed && sum.imbalance === 0) add("closed", "info", "scheduling", "Gas day closed in balance",
    `Delivered ${fmt(sum.delivered)} MMBtu, equal to the requirement.`);
  // Stable sort: severity first, insertion (category) order within a severity.
  return out.map((a, i) => [a, i] as const).sort((x, y) => SEVERITY_ORDER[x[0].severity] - SEVERITY_ORDER[y[0].severity] || x[1] - y[1]).map(([a]) => a);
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

// ---------- scenario library ----------
/** Hypothetical weather-driven increase used by the demand-spike scenario (MMBtu/d). */
export const DEMAND_SPIKE_INCREMENT = 20_000;

const prelude = (): ScenarioAction[] => constraintScenario().slice(0, 3);

/** Planned maintenance on the Peninsula Lateral is posted before the Timely cycle; supply and nominations are split up front. */
export function plannedMaintenanceScenario(): ScenarioAction[] {
  return [
    ...prelude(),
    { label: "Planned maintenance notice (posted in advance)", run: (s) => scheduleMaintenance(advanceTo(s, 5), CONSTRAINED_SEGMENT, s.assumptions.restrictedOperationalCapacity, "Planned compressor maintenance at the Big Bend Compressor Station, posted in advance (hypothetical).") },
    { label: "Buy gas for the remaining primary firm", run: (s) => purchase(s, PRIMARY_OFFER, Math.min(s.requirement, evaluateRoute(s, PRIMARY_ROUTE).maxAdditional)) },
    { label: "Buy Mobile Bay gas for the alternative", run: (s) => {
      const q = Math.min(s.requirement - s.purchases.reduce((a, p) => a + p.quantity, 0), evaluateRoute(s, ALTERNATIVE_ROUTE).maxAdditional);
      return q > 0 ? purchase(s, REPLACEMENT_OFFER, q) : logged(s, "Gas Trader", "info", "No alternative supply needed.");
    } },
    { label: "Nominate on the primary route (Timely)", run: (s) => nominate(s, s.purchases[0].id, PRIMARY_ROUTE, s.purchases[0].quantity, "Timely") },
    { label: "Nominate on the alternative (Timely)", run: (s) => s.purchases[1] ? nominate(s, s.purchases[1].id, ALTERNATIVE_ROUTE, s.purchases[1].quantity, "Timely") : s },
    { label: "Pipeline confirms schedules", run: (s) => confirmSchedules(s) },
    { label: "Activate route animation", run: (s) => logged(advanceTo(s, 8), "Gas Scheduler", "info", "Split flow shown on the map (visualization only: particles are not tracked molecules).") },
    { label: "Close the gas day and review", run: (s) => closeGasDay(s) },
  ];
}

/** After the Timely schedule a weather update raises the requirement; incremental gas is bought and scheduled in the Evening cycle. */
export function demandSpikeScenario(): ScenarioAction[] {
  return [
    ...constraintScenario().slice(0, 8),
    { label: "Weather update raises the requirement", run: (s) => updateRequirement(advanceTo(s, 9), s.requirement + DEMAND_SPIKE_INCREMENT,
      "Hypothetical weather update: afternoon highs revised up 3°F; dispatch adds a peaking block and more combined-cycle burn.") },
    { label: "Evaluate feasible routes for the increment", run: (s) => logged(advanceTo(s, 10), "Gas Scheduler", "info", `Primary route can add ${fmt(evaluateRoute(s, PRIMARY_ROUTE).maxAdditional)} MMBtu/d; Gulf Crossing can add ${fmt(evaluateRoute(s, ALTERNATIVE_ROUTE).maxAdditional)} MMBtu/d.`) },
    { label: "Buy incremental gas", run: (s) => purchase(s, REPLACEMENT_OFFER, Math.min(summarize(s).shortfall, evaluateRoute(s, ALTERNATIVE_ROUTE).maxAdditional), "incremental") },
    { label: "Nominate incremental gas (Evening cycle)", run: (s) => { const p = s.purchases[s.purchases.length - 1]; return nominate(s, p.id, ALTERNATIVE_ROUTE, p.quantity, "Evening"); } },
    { label: "Pipeline confirms Evening schedules", run: (s) => confirmSchedules(s) },
    { label: "Close the gas day and review", run: (s) => closeGasDay(s) },
  ];
}

export interface ScenarioDefinition { id: string; title: string; description: string; assumptions: string[]; actions: ScenarioAction[] }
const COMMON_ASSUMPTIONS = [
  "All quantities, prices, rights and suppliers are hypothetical; NAESB cycle times are real public rules on a simplified timeline.",
  "Delivered = scheduled; no burn variance, tolerances or hydraulics.",
  "Excluded: stranded-gas settlement, imbalance/OFO penalties, reservation charges (sunk), fuel retention, taxes.",
];
/** The scenario library (ordered for the UI). Every scenario ends with the gas day closed. */
export const SCENARIOS: ScenarioDefinition[] = [
  { id: "pipeline-constraint", title: "Unplanned pipeline constraint",
    description: "After the Timely schedule, a critical notice restricts the Peninsula Lateral; firm is cut pro rata and replacement gas moves on the Gulf Crossing in the Evening cycle.",
    assumptions: [...COMMON_ASSUMPTIONS, "Restriction to the Assumptions-tab capacity (default 390,000 of 600,000 → 65% firm).", "Replacement supply and alternative firm rights are available."],
    actions: constraintScenario() },
  { id: "planned-maintenance", title: "Planned maintenance (known in advance)",
    description: "Maintenance on the Peninsula Lateral is posted at step 5, before the Timely cycle. The trader buys only what the cut primary firm can carry plus Mobile Bay gas, and the scheduler splits the Timely nomination, so nothing is cut later.",
    assumptions: [...COMMON_ASSUMPTIONS, "Same restricted capacity as the constraint scenario, but known before purchase and nomination.", "Purchases are made at step 5 (after the notice), not step 4.", "Mobile Bay gas is baseload supply here, not replacement."],
    actions: plannedMaintenanceScenario() },
  { id: "demand-spike", title: "Demand spike (weather update)",
    description: `After the Timely schedule, a hypothetical weather update raises the requirement by ${fmt(DEMAND_SPIKE_INCREMENT)} MMBtu/d. The primary firm is full, so incremental gas is bought at Mobile Bay and scheduled on the Gulf Crossing in the Evening cycle.`,
    assumptions: [...COMMON_ASSUMPTIONS, `Requirement rises by ${fmt(DEMAND_SPIKE_INCREMENT)} MMBtu/d at step 9.`, "The plan is re-based to the new requirement at the primary delivered price.", "No pipeline restriction in this scenario."],
    actions: demandSpikeScenario() },
];
export const scenarioById = (id: string): ScenarioDefinition => {
  const sc = SCENARIOS.find((x) => x.id === id);
  if (!sc) throw new SimError(`Unknown scenario ${id}`);
  return sc;
};
/** Run a whole scenario from a fresh state (used by tests and autoplay). */
export const runScenario = (id: string, assumptions: Partial<Assumptions> = {}): SimState =>
  scenarioById(id).actions.reduce((acc, a) => a.run(acc), createScenario(assumptions));
