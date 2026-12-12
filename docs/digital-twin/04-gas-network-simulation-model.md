# 4. Gas Network Simulation Model

Code: `web/src/sim/` · Tests: `tests/sim.test.mts` (12 tests) · Skill: `.claude/skills/gas-network-simulation/`

## Entities
| Entity | Fields | Meaning |
|---|---|---|
| Node | id, name, kind (supply / interconnect / compressor / delivery), lon/lat, schematic x/y | A receipt pool, hub, compressor or plant |
| Segment | from → to, bidirectional, designCapacity, operationalCapacity, firmSubscribed, othersScheduled, firmRights (utility), rate, status | A directed pipe section with physical and contractual limits |
| Route | ordered legs (segment + direction), from, to | A path the scheduler can nominate |
| Offer | supplier, receiptNode, commodityPrice, available | A supplier's day-ahead offer |
| Purchase | offer, quantity, price, purpose (baseload / replacement) | Gas the trader bought (not yet transport) |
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
5. **Constraint:** lowers operational capacity; firm service is cut pro rata; the utility's scheduled quantity on that segment is cut and logged.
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
