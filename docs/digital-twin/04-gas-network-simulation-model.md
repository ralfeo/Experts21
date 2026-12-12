# 4. Gas Network Simulation Model

Code: `web/src/sim/` · Tests: `tests/sim.test.mts` (21 tests) · Skill: `.claude/skills/gas-network-simulation/`

## Entities
| Entity | Fields | Meaning |
|---|---|---|
| Node | id, name, kind (supply / interconnect / compressor / delivery), lon/lat, schematic x/y | A receipt pool, hub, compressor or plant |
| Segment | from → to, bidirectional, designCapacity, operationalCapacity, firmSubscribed, othersScheduled, firmRights (utility), rate, status | A directed pipe section with physical and contractual limits |
| Route | ordered legs (segment + direction), from, to | A path the scheduler can nominate |
| Offer | supplier, receiptNode, commodityPrice, available | A supplier's day-ahead offer |
| Purchase | offer, quantity, price, purpose (baseload / replacement / incremental) | Gas the trader bought (not yet transport) |
| Nomination | purchase, route, cycle, nominated, scheduled, cut, status | The scheduler's request and the pipeline's confirmation |

## The illustrative network [HYPOTHETICAL values on public geography]
| Segment | From → To | Utility firm rights | Usage rate | Notes |
|---|---|---|---|---|
| Mainline West | Gulf Coast pool (LA) → Panhandle compressor | 120,000 | $0.15 | |
| Mainline Panhandle | Panhandle → Big Bend compressor | 110,000 | $0.15 | |
| Peninsula Lateral | Big Bend → Bayside plant | 100,000 (of 600,000 firm sold) | $0.10 | Restricted in the scenario |
| Gulf Crossing | Mobile Bay pool → Bayside plant | 35,000 (assumed via capacity release, secondary delivery point) | $0.30 | Feasible alternative |
| Southeast Lateral | East Alabama interconnect → Central Florida Hub | 0; fully scheduled by others | $0.25 | Infeasible: no rights, no interruptible capacity |
| Hub-to-Bayside Lateral | Central Florida Hub → Bayside | 50,000 | $0.10 | |
| Mobile Bay Tie | Panhandle → Mobile Bay (one way) | 0; fully scheduled | $0.05 | Infeasible as backhaul or forward |

Routes (5): Primary (LA → Mainline → Peninsula), Gulf Crossing, Southeast Lateral via Hub, Mobile Bay Tie backhaul, LA via Tie + Gulf Crossing. A graph search (`findPaths`) confirms that every directed path to the plant is in this catalogue, so the UI can explain each one.

## Rules
1. **Volumes are distinct:** purchased → nominated → scheduled → delivered. Buying never schedules transport. A nomination keeps its requested quantity even when the pipeline cuts it (`cut`).
2. **Feasibility (`evaluateRoute`):** connectivity, allowed direction, not in outage, and capacity on every leg. With firm rights: usable firm = floor(rights × min(1, operational ÷ firm subscribed)) − utility usage. Without firm rights: interruptible = operational − others' schedule − utility usage, flagged as bumpable. Infeasible routes return reasons.
3. **Nomination validation:** the route must start where the gas was bought, end at the plant, be feasible, and have room for the quantity; you cannot nominate more than you bought.
4. **Confirmation:** the pipeline schedules each pending nomination up to the route's remaining capacity.
5. **Constraint:** lowers operational capacity; firm service is cut pro rata; the utility's scheduled quantity on that segment is cut and logged. Other shippers' scheduled quantity is cut to their pro-rata firm share, `min(othersScheduled, floor((firmSubscribed − firmRights) × ratio), operational − utility)`, so total scheduled never exceeds operational capacity. `applyConstraint` is an unplanned critical notice (journey jumps to step 9); `scheduleMaintenance` applies the same rules as planned maintenance without moving the step.
6. **Close:** delivered = scheduled (model assumption); imbalance = delivered − requirement.
7. **Costs:** planned = requirement × (primary commodity + primary route usage). Actual = Σ scheduled × (commodity + route usage). Premium = actual − planned (flagged as not like-for-like when there is a shortfall).

## Reference scenario (reproduced exactly by tests and by the UI)
| Step | Engine result |
|---|---|
| Buy 100,000 at $3.10 (Gulf Coast pool); primary usage $0.40 | Delivered $3.50; planned **$350,000** |
| Nominate + confirm Timely | Scheduled 100,000 |
| Peninsula Lateral restricted to 390,000 of 600,000 | Firm cut 65% → **65,000** scheduled; shortfall **35,000**; 35,000 purchased-but-unscheduled |
| Alternatives | Gulf Crossing feasible (35,000); others infeasible with reasons |
| Buy 35,000 at $3.95 (Mobile Bay); usage $0.30 | Delivered $4.25 |
| Nominate Evening + confirm, close day | Delivered **100,000**; commodity $339,750; transport $36,500; total **$376,250**; premium **$26,250**; avg $3.7625 |

Independently verified by `calculation-auditor` (13/13 PASS, plus two variants; doc 11).

## Sprint 2: operating conditions, alerts and scenario library

### `segmentConditions(state): SegmentCondition[]` (one per segment, network order)
| Field | Rule |
|---|---|
| utilityScheduled / utilityPending | Σ confirmed / Σ still-pending nominations on routes that use the segment |
| totalScheduled | othersScheduled + utilityScheduled |
| utilization | round(totalScheduled × 10,000 ÷ operationalCapacity) ÷ 10,000 (integer-first, halves round up); 0 when capacity is 0 |
| availableToUtility | (firmLimit if the utility has rights, else interruptible) − utility scheduled − utility pending, floored at 0 |
| condition | `outage` if out of service or capacity 0; `constrained` if restricted or ≥ 98 %; `tight` if ≥ 85 %; else `normal` (integer comparisons) |

[HYPOTHETICAL] Baseline other-shipper schedules on the mainline were lowered (West 690,000; Panhandle 620,000; Peninsula 400,000) so that a normal day reads normal or tight before any event. Firm feasibility does not depend on these figures.

### `operationalAlerts(state): OperationalAlert[]`
This is a pure function of the state: there is no clock or randomness, and the same state always gives the same list. Each alert has a stable `id`, `severity` (critical / warning / watch / info), `title`, `message`, `segmentIds`, `routeIds`, `step` and `source` (pipeline notice / scheduling / finance / weather). The list is sorted by severity, then by the category order below.

| Category (id) | Fires when | Severity |
|---|---|---|
| Notice (`notice:<seg>`) | A segment is restricted or out of service | critical (unplanned), warning (planned maintenance) |
| Imbalance (`imbalance`) | The day is closed and delivered ≠ requirement | critical if short, warning if long |
| Shortfall (`shortfall`) | Day open, something is scheduled, and scheduled < requirement | warning; watch if pending nominations cover the gap |
| Unscheduled (`unscheduled:<P>`) | Purchased − scheduled − pending > 0 | warning if the purchase was cut or the day is closed; else info (not yet nominated) |
| Deadline (`deadline:<cycle>`) | The next NAESB nomination deadline is ≤ 60 min after the step's clock, and gas is unnominated or pending | warning if unnominated; watch if only pending |
| Tight (`tight:<seg>`) | A normal-status segment carrying utility gas is tight (≥ 85 %) or nearly full (≥ 98 %) | watch / warning |
| Weather (`weather:requirement`) | A requirement change is on record. [HYPOTHETICAL] feed | watch if raised, info if lowered |
| Premium (`premium`) | Something is scheduled and the premium vs plan is > 0 | warning if > 5 % of plan, else watch |
| Alternative (`alternative:<route>` / `alternative:none`) | Day open, uncovered gap > 0, and the primary route cannot cover it | info per feasible route; critical if none |
| Closed (`closed`) | The day closed in balance | info |

[VERIFIED] Deadlines (CCT): Timely 1:00 p.m., Evening 6:00 p.m., Intraday 1 10:00 a.m., Intraday 2 2:30 p.m., Intraday 3 7:00 p.m. (FERC Order No. 809; see `knowledge/pipeline-transportation-specialist/gas-transportation-and-scheduling-fundamentals.md` §1). The window, the thresholds and the 5 % premium band are [HYPOTHETICAL] design choices (`DEADLINE_WINDOW_MINUTES`, `TIGHT_PCT`, `CONSTRAINED_PCT`, `PREMIUM_WARNING_PCT`).

### Other additions
- `updateRequirement(state, newRequirement, reason)`: a pure action that rejects a closed day, a non-integer, a value ≤ 0 or > 1,000,000, an unchanged value or an empty reason. It records `{step, from, to, reason}` in `requirementChanges` and does not move the step. The plan is re-based to the new requirement; `assumptions.requirement` keeps the original.
- `conditionHistory`: one `{step, clock, utilization, condition}` snapshot per journey step reached (the last logged action of the step wins), for sparklines.
- Pipeline confirmations are now logged at the step when scheduled quantities post (Timely: step 7; Evening: step 12).
- `SCENARIOS`, `scenarioById(id)`, `runScenario(id, assumptions?)`. Every scenario ends with the day closed.

### Scenario library [HYPOTHETICAL]
| id | Story | Delivered | Commodity | Transport | Total | Plan | Premium |
|---|---|---|---|---|---|---|---|
| `pipeline-constraint` | Reference scenario (above) | 100,000 | $339,750 | $36,500 | $376,250 | $350,000 | $26,250 (7.5 %) |
| `planned-maintenance` | Peninsula Lateral maintenance (390,000 of 600,000) posted at step 5, before Timely. The trader buys 65,000 at the Gulf Coast pool ($3.10) and 35,000 at Mobile Bay ($3.95); both are nominated Timely (65,000 primary, 35,000 Gulf Crossing). | 100,000; no cut, 0 stranded | $339,750 | $36,500 | $376,250 | $350,000 | $26,250 |
| `demand-spike` | After the Timely schedule (100,000 primary), a weather update at step 9 raises the requirement to 120,000. Primary firm on the Peninsula Lateral is full, so 20,000 is bought at Mobile Bay ($3.95), nominated Evening on Gulf Crossing ($0.30) and confirmed. | 120,000 | $389,000 | $46,000 | $435,000 | $420,000 (re-based) | $15,000 (3.57 %) |

- **Planned maintenance:** the cost matches the reference, but no gas is stranded. The reference leaves 35,000 of stranded gas whose settlement cost is excluded, so the true benefit of advance notice is the avoided settlement exposure, which this model does not price. In this scenario, purchases happen at step 5 (after the notice), not at step 4.
- **Demand spike:** against the original $350,000 plan the variance is +$85,000. That splits into a volume effect of 20,000 × $3.50 = $70,000 and a price effect of 120,000 × ($3.625 − $3.50) = $15,000.

## Assumptions and limitations (disclosed in the UI)
- Replacement supply, alternative firm rights and downstream capacity are **assumed available**.
- **Excluded costs:** settlement of the 35,000 stranded original gas, imbalance and OFO penalties, reservation charges (sunk), fuel retention and L&U, taxes. The premium is therefore a **floor**, not total exposure.
- Full-day quantities only; real intraday nominations affect only the remaining hours.
- The restriction is applied immediately to scheduled quantities; on a real pipeline the cut appears in the next cycle's scheduled quantities.
- No primary/secondary firm priority, bumping or interruptible ranking; interruptible = leftover capacity.
- One-way segments are hard limits; real backhaul/displacement service is not modeled.
- No upstream/downstream confirmation step; delivered = scheduled; no burn variance or tolerances.
- No fuel retention, pressure or hydraulics: this is a contractual/capacity model, not a hydraulic one.
- Users can change requirement, prices, restricted capacity and alternative rights in the Assumptions tab.


**Variance convention (verified by calculation-auditor, 2026-12-12).** Volume effect = (V1 − V0) × P0; price effect = V1 × (P1 − P0), where P1 is the actual average delivered price. The price effect therefore includes the interaction term ($2,500 in the demand-spike case). The alternative convention (price effect on baseline volume) gives $12,500 price / $72,500 volume; both reconcile to $85,000.
