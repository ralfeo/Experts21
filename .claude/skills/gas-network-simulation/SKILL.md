---
name: gas-network-simulation
description: "Rules for EnergyIQ's deterministic natural gas network simulation: nodes/segments graph, directional flow, firm and interruptible capacity, purchased vs nominated vs scheduled vs delivered volumes, constraint cuts, feasible-route validation and cost calculation. Use when designing, changing, testing or explaining the gas operations simulator."
---

# Gas Network Simulation

The engine lives in `web/src/sim/` (`engine.ts`, `network.ts`, `types.ts`) and is tested by `tests/sim.test.mts`. The full model description is `docs/digital-twin/04-gas-network-simulation-model.md`.

## Principles
1. **Deterministic and pure.** Actions take a state and return a new state. No randomness, clocks, network calls or AI inside the engine.
2. **No AI arithmetic.** Operational and financial numbers come only from engine functions. Agents receive the engine's results as context and explain them.
3. **One shared state.** Map, animation, desks, timeline, finance and agents all read the same `SimState`.
4. **Exact money.** Prices are converted to integer ten-thousandths of a dollar before multiplying, then rounded to cents.

## Model
- **Nodes:** supply pools (receipt), interconnects, compressors, delivery points (plants).
- **Segments:** directed `from → to` (unless `bidirectional`), with design capacity, operational capacity, total firm subscribed, other shippers' scheduled quantity, the utility's firm rights and a usage rate.
- **Routes:** ordered legs (segment + direction) from a receipt node to the plant. `findPaths` cross-checks the catalogue against the graph.
- **Volumes are distinct:** purchased (trader) → nominated (scheduler request) → scheduled (pipeline confirmation) → delivered (after the gas day closes). A purchase never implies transport.

## Feasibility (`evaluateRoute`)
A route is feasible only if every leg: connects to the previous node; is used in an allowed direction; is not in outage; and has capacity for the utility. With firm rights, usable firm = `floor(firmRights × min(1, operationalCapacity / firmSubscribed))` (pro-rata cut) minus the utility's existing usage. Without firm rights, interruptible availability = `operationalCapacity − othersScheduled` minus usage, flagged as bumpable. Every infeasible route returns plain-language reasons.

## Constraints
`applyConstraint` lowers operational capacity, marks the segment restricted or out of service, and cuts the utility's scheduled quantity on it. The original nomination is kept on record with a `cut` amount.

## Costs (`summarize`)
- Planned (baseline) = requirement × (primary commodity + primary route usage rate).
- Actual = Σ scheduled (or delivered) × (commodity + route usage rate).
- Premium = actual − planned. Purchased-but-unscheduled gas is reported separately.
- **Excluded and disclosed:** settlement of stranded gas, imbalance and OFO penalties, reservation charges, fuel retention, taxes. Replacement supply, alternative rights and downstream capacity are assumed available.

## Reference scenario (must stay green in tests)
100,000 MMBtu/d at $3.50 delivered → restriction cuts firm to 65,000 → 35,000 replacement at $4.25 delivered → planned $350,000, revised $376,250, premium $26,250.

## Changing the engine
Write or update the test first, keep functions pure, document new assumptions in the model doc, run `npm test`, and have `calculation-auditor` re-check any new published number.
