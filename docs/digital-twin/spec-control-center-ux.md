<!-- Sprint 2, wave 1 specification. Written by the agent named in the first line; filed verbatim by the orchestrating session. -->

# Uma, UX/UI & Accessibility Designer. UX spec for the gas transportation control center (for frontend-engineer).

## Bottom line
Make the map the shell and move everything else into docks around it. The current prototype is a three-column dashboard: the map is about 40% of the width, and on a phone it sits below the clock, steps and KPIs (screenshot 4). The target layout gives the map at least 55% of the viewport on desktop and puts it first on phone. Alerts get a real severity model with an acknowledge action. The map's `role="img"` hides its focusable segments from screen readers and needs fixing. Add a segments table as the non-map equivalent.

Why it matters: a scheduler under time pressure must see the constraint, the alternatives and the shortfall in one glance. The simulation is [HYPOTHETICAL] and the badge must stay visible.

Inputs used: sprint-2 brief, journey doc (13 steps), GasOps.tsx, gasops.css, 4 screenshots. Prototype defects seen: clipped "Unscheduled" column (screenshot 3); "RESTRICTED 65,000" overlapped by a label (screenshots 1 and 3); "Mobile Bay" labels colliding; "Central Florida H…" truncated; desk panel scrolls under the tabs (screenshot 2).

## 1. Layout and panels
Grid: command bar 56px; docks 12px gap; map `min-width` 560px; all panel headers 40px.

| Panel | Dock | ≥1280 default | 1024–1279 | Tablet 768–1023 | Phone 390 |
|---|---|---|---|---|---|
| Gas-day timeline + clock | Left, 300px (collapsed rail 48px) | Open | Rail (clock stays in bar) | Overlay drawer 360px, left | Tab "Timeline" |
| Alerts | Left, below timeline (accordion) | Open; critical forces open | Overlay drawer | Drawer | Tab "Alerts" with badge |
| Trading | Right, 360px accordion | Open at steps 1–4, 11 | Closed | Drawer, right | Tab |
| Scheduling | Right accordion | Open at steps 5–12 | Closed | Drawer | Tab |
| Financial results | Right accordion | Closed; KPI strip stays | Closed | Drawer | Tab |
| Ask an expert | Right accordion; "pop out" to a 420px floating panel | Closed | Closed | Drawer | Tab; full-height sheet |
| Event log | Bottom bar 40px, expands to 220px | Collapsed | Collapsed | Collapsed | Inside Timeline |

- **KPI strip:** 6 tiles, 64px high, overlaid on the map's top edge. On phone it becomes 2 rows × 3 compact tiles above the map (96px).
- **Expand behavior:**
  - Desktop docks use accordions, one open at a time in the right dock.
  - Laptop docks are push-aside, only one dock open at a time, and the map never goes below 560px.
  - Tablet uses non-modal overlay drawers, 360px, with no scrim.
  - Phone uses a bottom sheet with snap states: peek 72px, half 50dvh, full 90dvh. The map is fixed on top at 50dvh. A 56px bottom tab bar holds 6 tabs at 44px minimum target. Full state is modal: focus trap and Esc to close.
- **Shortcuts:** Each shortcut is a chord, so WCAG 2.1.4 single-key rules are not triggered. Show them in a "Keyboard shortcuts" dialog, opened with `Alt+/` or the `?` button.
  - `Alt+1…6`: toggle Timeline, Alerts, Trading, Scheduling, Results, Ask.
  - `Alt+0`: focus the map.
  - `F6` / `Shift+F6`: cycle regions.
  - `Alt+P`: play/pause. `Alt+.`: step. `Alt+R`: replay.
  - `Alt+T`: toggle the segments table.
  - `Esc`: close the inspector, popover or sheet and return focus to the trigger.
  - Map, when focused: arrows pan, `+`/`-` zoom, `0` fit.
- **Persistence:** localStorage key `eiq.gasops.layout.v1`, wrapped in try/catch. Contents: panel open states and dock, view, layers, speed, flow on/off, table-view toggle, shortcuts enabled. Never persist sim state, scenario progress or alert acknowledgements. Guided-play auto-opens are transient and do not overwrite saved prefs. Add a "Reset layout" item in the More menu. Honor `prefers-reduced-motion` on first load (flow paused).

## 2. Command bar (56px, sticky, `<header>`)
Order, left to right:
1. Brand.
2. IQ orb (32px) as a button that opens Ask an expert; its animation is static under reduced motion.
3. Clock: tabular-nums 20px, "D-1 17:20 CCT", with a "simulated" label.
4. Scenario `<select>` ("Capacity restriction").
5. Transport group: Play/Pause (primary), Step, Replay (Reset in More). Speed as a radiogroup: 0.5/1/2/4×.
6. View toggle: GIS | Operational network.
7. Layers button, which opens a popover of checkboxes: Labels, Capacity, Particles, States.
8. HYPOTHETICAL badge: amber, always visible, never collapsed. Text "HYPOTHETICAL SIMULATION"; the long form goes in the tooltip. On phone it moves to a 20px strip under the bar.
9. Links: How it works, Resources, Expert Chat. Below 1024px they go into a "More" menu.

Rules: controls are 32px on desktop and 44px on touch. Below 1024px the scenario, speed and layers items collapse into the More menu or the sheet.

## 3. Alerts
| Level | Icon + text label | Color | Toast | aria-live | Ack |
|---|---|---|---|---|---|
| Info | ⓘ "Info" | blue | 5s | `role=status` (polite) | optional |
| Watch | 👁-style eye icon "Watch" | yellow | 8s | polite | optional |
| Warning | ▲ "Warning" | amber | until dismissed | polite | required |
| Critical | ⬣ "Critical" | red | persistent banner above the map | `role=alert` (assertive); max 1 per 10s | required |

- **Toasts:** bottom-left of the map, max 3 visible, 320px wide. They never take focus. Timers pause on hover and focus (WCAG 2.2.1). Each has a "View" button.
- **Alert rail:** a persistent list in the Alerts panel.
  - Each item shows severity icon and label, time, title, a source segment link and an Acknowledge button.
  - Unacknowledged items sort first. The tab badge shows the unacknowledged count.
  - On Acknowledge: text becomes "Acknowledged 17:21", the item moves down, an event-log entry is added, and a polite announcement "Alert acknowledged" is made.
  - Acknowledge does not resolve the alert. Focus moves to the next unacknowledged item.
- **Guided play:** auto-pauses on a Critical alert until acknowledged or Resume.
- **Step 9 (critical notice):** the banner appears, and the map flies to the restricted segment.
- **Selection:** "View" selects the segment and opens the inspector.

## 4. Map interaction
- **Tooltip:** appears 200ms after hover or immediately on focus. It shows name, status chip, scheduled / operational capacity, max width 240px. It is hoverable and Esc-dismissible (WCAG 1.4.13).
- **Inspector:** a floating card, 340px wide, top 12px, anchored to the map's right edge. It flips to the left edge if the segment sits in the right 40% of the map.
  - Contents: header, status, 6 key rows (direction, operational vs design capacity, utility rights, scheduled, available, rate) and a "More details" disclosure.
  - Buttons: "Use in route" and Close.
  - It is non-modal: `role=region` labelled by its heading, focus moves to the heading, and Esc returns focus to the segment. On phone it becomes a half sheet.
  - Facility (node) inspectors work the same way. Nodes become focusable (they are not today).
- **Route tray:** 56px at the map bottom, 5 chips, each marked ✓ or ✕. Clicking a chip or any segment of a route highlights the route.
- **Infeasible routes:** chips use `aria-disabled` (still focusable), not `disabled`. Activating one opens "Why not" in the inspector, with the first reason bold and the blocking segment pulsing as red dotted. Submit stays disabled with visible helper text.
- **Alternative reveal (step 10),** about 4.5s at 1×:
  1. Pause particles and dim other pipes to 40%.
  2. Each infeasible route flashes a red dotted line with a numbered callout showing its reason, 600ms each.
  3. The feasible route draws on in green (stroke-dashoffset, 1.2s) with a ✓ badge.
  4. A callout reads "Gulf Crossing feasible: up to 35,000 more MMBtu/d at $0.30".
  5. Hold. Under reduced motion, show the final state at once with numbered badges.
- **Legend:** keep it, and add pattern as well as color: amber dashed, red dotted, green solid with ✓.

## 5. Guided play, 13 steps (panel actions; the map follows)
| # | Panels | Map | Alerts |
|---|---|---|---|
| 1 | Timeline open; Trading closed | fit view, KPI Requirement highlighted | none |
| 2 | Trading opens | none | none |
| 3 | Trading offers table | supply nodes pulse once | none |
| 4 | Trading, Buy row highlights | none | Info "Purchase made" |
| 5 | Scheduling opens, route list | route chips visible | none |
| 6 | Scheduling, form | primary route highlighted | none |
| 7 | Scheduling | none | Info "Scheduled 100,000" |
| 8 | Scheduling | particles start on 3 segments | none |
| 9 | Alerts forced open | flies to Peninsula Lateral, amber dashed, inspector opens | Critical, play pauses |
| 10 | Scheduling route list | alternative reveal | Watch "Shortfall 35,000" |
| 11 | Trading opens | Mobile Bay node highlighted | Info |
| 12 | Scheduling | flow resumes, green path carries flow | alert auto-resolves, remains in rail |
| 13 | Results opens; bottom log expands | fit view | Info "Day closed, premium $26,250" |

## 6. Accessibility acceptance criteria (WCAG 2.2 AA)
- **Map semantics:** replace `role="img"` with `role="group"` plus a descriptive `aria-label`. Each segment and node is a button with a label that includes direction and status. Visible labels use text halos and never collide.
- **Segments table (non-map equivalent):**
  - A "Table view" toggle sits in the map toolbar (`Alt+T`), plus a skip link.
  - Columns: Segment, From→To, Status (icon + text), Operational capacity, Scheduled (utility), Available, Usage rate, In routes.
  - Sortable; a visible `<caption>`; row action "Inspect".
  - A route table lists the 5 routes with feasibility and reasons.
  - Updates announce through one polite region.
- **Clock and log:** the clock is not live. Announce step changes only, through a single polite region (1.3.1, 4.1.3).
- **Keyboard:** no traps outside modal sheets (2.1.2); focus is never hidden behind sticky bars (2.4.11, `scroll-padding-top` 72px); focus ring 2px amber with 3:1 contrast (2.4.7).
- **Pointer:** targets at least 24px (2.5.8), 44px on touch. Pan and zoom have button equivalents (2.5.7).
- **Color and contrast:** contrast 4.5:1 for text and 3:1 for graphics (1.4.3, 1.4.11). Verify `--gx-muted` on glass with a tool. Color is never the only signal (1.4.1).
- **Reflow:** works at 320 CSS px with no horizontal scroll except data tables inside a scroll container (1.4.10). Text spacing is tolerated (1.4.12).
- **Motion:** particles and pulses can be paused (2.2.2); reduced motion starts with flow paused and disables the reveal animation.
- **Honesty:** the HYPOTHETICAL badge and the "particles = scheduled flow, not molecules" note are always reachable.

## 7. Prioritized changes versus the prototype
1. Restructure to map-first docks (top bar, left and right docks, bottom log) and make the map at least 55% of the viewport.
2. Phone: map on top at 50dvh, bottom sheet with 6 tabs.
3. Fix `role="img"` on the SVG and make nodes focusable.
4. Add the segments table view and route table.
5. Alert system: severity, toast, rail, acknowledge, live regions.
6. Floating inspector card anchored at the map edge, plus hover and focus tooltips.
7. Route tray with `aria-disabled` infeasible chips and "Why not".
8. Alternative-route reveal sequence plus reduced-motion variant.
9. Command bar: clock, scenario selector, layers popover, More menu, How it works and Resources links.
10. Guided play drives panels per the step table and auto-pauses on critical.
11. localStorage layout persistence, keyboard shortcuts and a help dialog.
12. Label collision and truncation fixes, plus the clipped results table (wrap it in a scroll container or switch to a stacked layout).

## Assumptions & Limitations
- [HYPOTHETICAL] All sizes and timings are design proposals. Validate them in usability tests with schedulers.
- Pixel values assume the current 3200×2000 screenshot proportions; verify against a real build.
- Contrast ratios are not measured. Run an automated plus manual check.
- No usability testing has been done.
- Dependencies: creative-director for visual and motion; visualization-engineer for the IQ and avatar components; gis-engineer for `ControlMap.tsx`.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/ux-ui-designer/README.md | Reviewed the knowledge base; it holds no specific documents |
| docs/research/README.md | Checked shared research index; nothing applied to UX |
| docs/digital-twin/sprint-2-brief.md | Experience vision, constraints, file ownership |
| docs/digital-twin/06-gas-day-user-journey.md | The 13 steps and timing for the journey table |
| web/src/gasops/GasOps.tsx, gasops.css | Prototype audit (current structure, ARIA, CSS breakpoints) |
| docs/digital-twin/screenshots/gasops-1…4.png | Visual defects (label collisions, clipping, mobile order) |
| .claude/skills (gis-pipeline-visualization, web-app-engineering-standards) | Map and a11y standards |
