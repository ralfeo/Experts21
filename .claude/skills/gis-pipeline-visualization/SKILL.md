---
name: gis-pipeline-visualization
description: "Standards for EnergyIQ's pipeline maps and flow animation: GIS vs operational network views, layers, clickable segments, directional flow particles that represent scheduled flow (never tracked molecules), constraint and alternative-route styling, and map library selection. Use when designing or building map and animation features."
---

# GIS Pipeline Visualization

Strategy and library evaluation: `docs/digital-twin/05-pipeline-visualization-strategy.md`. Prototype code: `web/src/gasops/`.

## Two views, one state
- **GIS view:** geographic context (state boundaries, supply areas, hubs). Pipeline geometry is **approximate and labeled as illustrative** unless it comes from a licensed, public dataset.
- **Operational network view:** a schematic of the same nodes and segments for fast operational reading.
Both views render from the same simulation state and the same segment IDs.

## Interaction
- Every segment is clickable **and** keyboard reachable (Tab, Enter/Space) with an `aria-label`. Selecting it shows: direction, status, design and operational capacity, other shippers' schedule, the utility's rights and usable firm capacity, scheduled and available quantity, usage rate and constraint notes.
- Zoom (buttons, wheel), pan (drag), fit, and layer toggles (labels, capacity, particles, base map).
- Routes are selectable from the map or the list; infeasible routes show why they cannot be selected.

## Flow animation semantics
- Particles appear **only** on segments with scheduled utility flow. Density and line width scale with scheduled quantity; base pipe width scales with capacity.
- Restricted segments: amber dashed; outages: red; feasible alternatives: green glow after an event.
- **Animation speed is not physical transport time.** Show this in the UI. Particles represent scheduled flow, **not tracked molecules**.
- Controls: speed, pause/resume flow, replay scenario. Respect `prefers-reduced-motion` (start paused; no pulsing).

## Labels and honesty
Always show a source/assumption line: base map source and license, and that pipeline names, capacities, rights and prices are hypothetical.

## Library choice (summary)
Prototype: d3-geo + SVG (ISC, no tiles, no keys). Production recommendation: MapLibre GL JS (BSD-3) + deck.gl (MIT) with self-hosted PMTiles or a free-tier tile provider; React Flow (MIT) for the schematic if it grows. Mapbox and ArcGIS need accounts and usage-based billing: only with product-owner approval.
