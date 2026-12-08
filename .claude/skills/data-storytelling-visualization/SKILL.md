---
name: data-storytelling-visualization
description: Turn analysis into decision-driving data stories and visualization specs (chart choice, dashboard layout, KPI tiles, situation-complication-resolution narrative). Use when presenting results to executives or designing dashboards.
---

# Data Storytelling & Visualization

## Story structure (SCR)
1. **Situation**: what normally happens (baseline budget, normal weather).
2. **Complication**: what changed and why it matters in dollars (heat, price spike, pipeline constraint).
3. **Resolution**: the recommended action, the quantified benefit, and the residual risk.

## Chart selection
| Message | Chart |
|---|---|
| Compare strategies' cost | Horizontal bar, sorted, with the budget shown as a reference line |
| Budget to new cost (price vs volume effects) | Waterfall |
| Cost across price scenarios | Line chart with one line per strategy (crossovers show breakeven) |
| Risk vs cost trade-off | Scatter (expected cost vs cost-at-risk) |
| Timeline (hurricane) | Gantt / swimlane |
| KPI status | Stat tiles with the delta vs budget |

## Rules
- Use one message per chart and put the insight in the title ("Hybrid saves $525K vs spot while keeping 20% upside").
- Always include the data table under the chart spec.
- Label hypothetical data on the chart itself.
- Use a consistent unit and currency format: $X.XXM and $/MMBtu to 2 decimals.
- Use accessible color: do not rely on color alone; label directly.

## Output
A chart spec (type, x, y, series, title, annotation) plus a data table and a 3-sentence narrative.
