---
name: pipeline-transportation-analysis
description: Analyze natural gas pipeline transportation for Florida, covering firm vs interruptible capacity, constraints, shortfall volumes and costs, alternate routes, capacity release and backup fuel. Use for pipeline disruption, deliverability or transportation cost questions.
---

# Pipeline Transportation Analysis

## Florida context [VERIFIED, Research §2]
- Florida has very little storage and limited production, and relies on interstate pipelines: FGT and Gulfstream, plus Sabal Trail and Florida Southeast Connection since 2017.
- Pipelines have historically run at high utilization, so constraints can bind on peak days.

## Analysis steps
1. **Requirement**: daily and monthly volume needed at each delivery point (MMBtu/d).
2. **Capacity held**: firm (primary and secondary points) vs interruptible.
3. **Constraint**: the volume that cannot be delivered (critical notice, force majeure, maintenance, OFO).
4. **Mitigation options**, cheapest feasible first:
   - Re-route on another pipeline with available capacity
   - Buy delivered gas or released capacity (pay a premium)
   - Shift dispatch to units on unconstrained laterals
   - Switch to backup fuel oil (dual-fuel units; mind emissions limits and inventory)
   - Buy power instead of generating (with the power trader)
5. **Cost of the constraint** = Σ (volume moved to alternative × (alternative cost − planned cost)) + penalties.
6. **Residual risk**: volume still uncovered, which is a reliability risk to escalate.

## Output
| Option | Volume (MMBtu) | Incremental $/MMBtu | Incremental cost | Feasibility | Lead time |
