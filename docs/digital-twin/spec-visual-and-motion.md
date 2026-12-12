<!-- Sprint 2, wave 1 specification. Written by the agent named in the first line; filed verbatim by the orchestrating session. -->

# Celeste, Creative Director (Brand, Motion & Avatars). Control-center visual and motion spec (Sprint 2, wave 1).

## Bottom line
Keep the navy/teal/glass identity. The prototype's biggest gaps are (a) labels colliding on the map ("Mob|Bay Tie", "Central Florida H"), (b) a flat, tile-less land and water look, (c) a restricted segment drawn as a flat yellow dash with the "RESTRICTED 6?000" label overprinted, (d) a constraint with no choreography, and (e) only one avatar style. Motion should always serve meaning: particles are **scheduled flow, never molecules**, and a visible chip must say so. All colors, ratios, timings and glyphs are below.

## 1. Tokens
Layers (CSS vars, `--gx-*`):

| Token | Value | Role |
|---|---|---|
| bg-0 | #050F21 | page base |
| bg-1 | #06142A | map canvas, app bg (existing) |
| bg-2 | #0B2142 | raised area |
| glass | rgba(18,44,82,.55) + blur 14px | panels |
| glass-strong | rgba(10,30,60,.78) + blur 20px | popovers, alerts |
| line | rgba(125,211,252,.18) | borders |
| line-hi | rgba(125,211,252,.38) | hover and selected borders |
| teal | #2DD4BF | scheduled flow, ok |
| cyan | #22D3EE | selection, clock, IQ |
| teal-deep | #0F766E | primary button fill |
| amber | #FBBF24 | warning, restricted |
| red | #F87171 | critical, outage |
| green | #4ADE80 | alternative |
| violet | #A78BFA | interconnect, hub |

Text tiers:
- text #E6F0FF
- muted #A3B6D3 (raised from #93A9C9)
- dim #8196B6 (large text and non-essential only)

Contrast, computed with the WCAG formula. Panel surface is approximated as #0D2140 (glass over bg-1):

| Pair | on bg #06142A | on glass #0D2140 |
|---|---|---|
| text | 16.0 | 14.0 |
| muted #A3B6D3 | 8.9 | 7.8 |
| old muted #93A9C9 | 7.7 | 6.7 |
| dim | 6.1 | 5.3 |
| teal | 9.9 | 8.6 |
| cyan | 10.2 | 8.9 |
| amber | 11.0 | 9.6 |
| red | 6.65 | 5.8 |
| green | 10.6 | 9.2 |
| violet | 6.8 | 5.9 |

- All of these pass AA (4.5:1) on bg and glass.
- On raised #12305A, dim (4.37) and red (4.76) are marginal. Use text or muted there, never dim.
- Buttons: white on #0F766E is 5.47; #04223A on cyan is 8.97; #1B1200 on amber is 11.1.
- **FAIL:** the sea-label color #3F6EA3 is 3.48 on bg. Use #7FA8D6 (7.43). Do not use #3F6EA3 for text.
- Never rely on color alone. Status also uses dash pattern and icon (see §2).

Typography (Inter, with a system fallback; tabular numerals for all quantities):

| Role | Size / weight |
|---|---|
| display (clock) | 28/600 |
| h1 | 20/600 |
| h2 | 17/600 |
| body | 13.5/400, line-height 1.45 |
| caption | 12/400 |
| micro (map labels) | 11/500 |
| overline | 11/600, uppercase, +.07em |

- KPI value 20/600.
- Minimum text size is 11px, and 12px for anything interactive.

Radii: 8 (controls), 12 (cards), 16 (panels), 999 (pills).

Shadows and glows:
- Panel shadow: `0 8px 32px rgba(0,0,0,.35)`, plus inset `0 1px 0 rgba(255,255,255,.06)`.
- Glow teal: `0 0 14px rgba(45,212,191,.55)`.
- Glow amber: `0 0 16px rgba(251,191,36,.45)`.
- Glow red: `0 0 16px rgba(248,113,113,.5)`.
- Glow green: `0 0 18px rgba(74,222,128,.55)`.

Blur: 12px (cards), 20px (overlays). Spacing is a 4px base: 4/8/12/16/24/32. The panel gap is 12.

## 2. Map styling (MapLibre + deck.gl, GeoJSON, no tiles)
Style:
- Background #06142A.
- Water is a subtle vertical gradient #071A35 to #082544, plus a faint 24px graticule at rgba(125,211,252,.05).
- Land (us-atlas) fill #10294D at 0.9.
- State borders #2A4F7F, 0.8px, rising to 1.2px at zoom 6 and above.
- Coast outline #3F6EA3, 1.2px.

Labels:
- States: 11/500 uppercase, +.12em, #7FA8D6 at 0.55 opacity, halo #06142A 3px.
- Water bodies: italic, +.25em, #7FA8D6.
- Facility names: 11px #DBEAFE, shown at zoom 5 and above; at lower zoom show only supply, plant and hub.
- Use collision handling (MapLibre `text-allow-overlap:false`) with a priority order: plant > hub > supply > compressor > segment. Segment labels go on the line (`symbol-placement:line`).
- This fixes the current clipped and overlapping labels.

Pipe base width by capacity (px at zoom 4; scale ×1.15 per zoom step):

| Design capacity (MMBtu/d) | Width |
|---|---|
| ≤150k | 3 |
| 150–400k | 5 |
| 400–700k | 7 |
| >700k | 9 |

- Pipe color #36597F, opacity 0.9, round caps.
- Inner "core" is 40% of the width, #4B77A8, so capacity reads as a tube.

Flow trails (deck.gl TripsLayer):
- `trailLength` 1.2 s of loop time, `fadeTrail` true, `capRounded` true.
- Loop 6 s at 1× (speed multiplier scales this).
- Width = 2 + 5·(scheduled/capacity) px, clamped to the range 2 to 7.
- Spacing: one trip per about 60k MMBtu/d, minimum 2 trips per segment.
- Color by state:
  - normal: teal #2DD4BF (head #CCFBF1)
  - restricted: amber #FBBF24, trail 0.6 s, speed 0.5×, dashed pipe 10 6
  - outage: no trips, pipe red #F87171 dashed 4 6 plus an "X" glyph
  - alternative: green #4ADE80
  - other shippers (context): dim #5B86B5 at 0.35, no glow
- Trips appear only on segments with scheduled utility flow.
- Required chip, always visible: "Animated particles show scheduled flow, not tracked molecules. Speed is not transit time."

Node glyphs (24px, 2px halo stroke #06142A). Each has a distinct shape, so state never relies on color alone:

| Facility | Glyph |
|---|---|
| supply pool | cyan circle with 3 stacked wave bars |
| compressor | slate #94A3B8 diamond with an inner spinner dot |
| hub | violet hexagon |
| power plant | amber rounded square with a bolt, 2.6 s breathing halo |

Node states:
- **normal:** steady, 3.2 s breathe (scale 1 to 1.04).
- **restricted:** amber ring, 1.6 s pulse.
- **outage:** red fill, gray-out, "X" badge, no animation after the landing sequence.
- **selected:** 2px #E2E8F0 ring plus a cyan outer ring at 8px.
- **alternative:** green ring, 1.4 s opacity pulse between 0.45 and 1.

**Constraint landing** (T0 is the event; ms):
- 0: the sim clock pauses its ambient scanline.
- 0 to 200: the map dims 12% (a vignette).
- 100 to 600: a ring ripple radiates from the node. Radius goes 0 to 80px, stroke amber 2px, opacity 0.9 to 0, easing `cubic-bezier(.2,.7,.2,1)`.
- 200 to 700: the segment morphs teal to amber, with dash drawing in. Trails slow to 0.5×. The node glyph shakes ±2px, twice.
- 500: the label chip "RESTRICTED 65,000" slides in over 250ms, offset so it never overprints the pipe.
- 700 to 1100: the KPI "Shortfall" tile flips to amber, with a 400ms glow and its number counting up to the new value.
- 1100: the alert card appears in the right panel. The screen-reader live region announces once.
- 1200: the vignette lifts over 300ms and ambient motion resumes.
- Total about 1.5 s.

**Alternative illumination:**
- 0: the previous selection fades over 150ms.
- 0 to 700: the green path draws from the source node to the plant. A stroke-dash reveal at about 800 px/s is staggered 90ms per node along the route.
- Each node pops (scale 0.8 to 1.15 to 1, 220ms) as the draw reaches it.
- 700 to 1000: a full-length bloom glow, 0.2 to 0.6 to 0.35.
- 1000: the capacity chip appears ("up to 35,000 MMBtu/d").
- 1100: green trips start.
- 1200: the list card gets a checkmark.
- The infeasible routes' ✕ cards do a one-time 120ms shake only if clicked.

## 3. Motion language
Durations: micro 120ms, standard 220ms, panel 320ms, emphasis 600ms, choreography up to 1500ms.

Easing:
- standard `cubic-bezier(.2,0,0,1)`
- enter `cubic-bezier(.2,.7,.2,1)`
- exit `cubic-bezier(.4,0,1,1)`
- spring-ish `cubic-bezier(.34,1.56,.64,1)` (pop, only for nodes and avatars)
- Linear only for ambient loops and flow.

Stagger: 40ms for list items and 90ms along routes, capped at 8 items.

Ambient motion:
- A slow scanline: a 1px line at rgba(34,211,238,.10), crossing the map in 14 s, linear.
- Node breathing: 3.2 s, ±4% scale.
- Compressor spinner: 4 s.
- Trails loop at 6 s.
- Total ambient opacity stays under 0.15 so it never competes with alerts.
- Ambient pauses when the tab is hidden, and pauses for 1.5 s during any constraint choreography.

`prefers-reduced-motion: reduce`:
- Flow starts paused, and the user can press Play.
- With flow paused, direction is shown by static chevrons every 48px along each segment.
- Scanline, breathing, pulses, shakes, ripples and bloom are removed.
- Constraint and alternative changes become instant state swaps. A 150ms opacity cross-fade is allowed.
- The avatar bob and IQ spin stop; state is shown by static icon or ring.
- The counter-up becomes an immediate value.
- Nothing flashes more than 3 times per second.

## 4. Avatars (SVG + CSS)
Common frame: 48px circle, a 2px ring in the character color, a plain 2-letter-free shape motif inside (no photos). Idle is a 3 s bob of 2px with a per-avatar delay offset. Listening: the ring brightens and an outer ring pulses at 1.2 s. Thinking: three dots orbit the ring at 1 s and the motif dims 20%. Speaking: 4 equalizer bars under the avatar, 0.35 s staggered.

| Agent | Color | Shape motif |
|---|---|---|
| Marcus (trader) | amber #FBBF24 | rising chevron / candlestick |
| Gabriel (scheduler) | cyan #22D3EE | clock face with hands |
| Penelope (pipelines) | teal #2DD4BF | pipe elbow with a flow dot |
| Fiona (finance) | green #4ADE80 | coin / bar trio |
| Raj (risk) | red #F87171 | shield |
| Wes (weather) | violet #A78BFA | cloud + spiral |
| Elena (markets) | sky #7DD3FC | line chart / wave |
| Diane (director) | gold-white #FDE68A | compass star |

- Avoid pairing red and green as the only difference; the motifs differ in silhouette.
- Motif strokes are 2px, `stroke-linecap: round`.

**IQ orb** (cyan radial gradient #A5F3FC → #0EA5B7 → #0B2142):
- **idle:** 3.2 s breathe, glow 18px, ring slow spin 2.8s.
- **attentive:** ring brightens, a gentle 6° tilt toward the focus, glow 24px.
- **thinking:** ring spin 1.0 s, inner shimmer 0.9 s, three small satellites.
- **alert:** ring amber, 1.2 s double-pulse, glow amber 22px. This is used for constraints.
- **celebrating:** 600ms burst of 8 teal sparks, then 1 s settle. Use it once, on gas-day close with no shortfall.
- Reduced motion shows static ring color per state.

## 5. Landing storyboard (later)
Six beats on one scrolling canvas of continuous teal flow:
1. **Wellhead** (0–4 s): dark field, a supply pool wakes with wave bars, the first trail begins. Headline: "From the ground to the grid."
2. **Gathering and compression** (4–8 s): trails merge, compressor spinners start, line widens.
3. **The long haul** (8–13 s): camera drifts along the pipeline across the Gulf Coast, state labels fade by.
4. **The pinch** (13–17 s): a constraint lands (§2 sequence), flow turns amber. Avatars Gabriel and Penelope appear.
5. **The reroute** (17–21 s): the green alternative illuminates, the orb goes from alert to thinking to attentive.
6. **The power plant** (21–25 s): the plant glow breathes, a KPI strip resolves, the orb celebrates, then call to action. A footer says the scenario is hypothetical.
- Loop quietly after the sixth beat. Reduced motion shows 6 static frames with captions.

## 6. Priority changes vs prototype
1. Fix label collisions: collision priority, on-line segment labels, and keep chips off the pipe.
2. Raise muted text to #A3B6D3; fix the sea label to #7FA8D6.
3. Replace circle particles with TripsLayer trails (width by quantity, state color).
4. Add the constraint landing choreography (§2).
5. Add the alternative illumination choreography.
6. Distinct node glyph shapes and the 5 node states.
7. Capacity tube pipes in 4 width bands.
8. Always-visible "scheduled flow, not molecules" chip.
9. Build the 8 avatars with 4 states, and the 5 IQ orb states.
10. Reduced-motion rules (paused start, static chevrons, instant swaps).

## Assumptions & Limitations
- [CONTEXT] The WCAG ratios are my computation from the contrast formula, using an approximated glass surface (#0D2140). Real glass over a map or gradient will vary, so re-check in the browser.
- [HYPOTHETICAL] Timings, widths and the capacity bands are design proposals to tune with users. They carry no operational meaning.
- All pipeline names, capacities and flows in the map are hypothetical simulation data, labeled as such.
- Dependencies: gis-engineer (layer order and label collision in MapLibre), visualization-engineer (TripsLayer parameters, motion.css), frontend-engineer (panel integration and the reduced-motion media query), ux-ui-designer (panel layout).
- I did not run any code or change files.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/creative-director/README.md | Confirmed the folder holds no design notes yet (only the README) |
| docs/digital-twin/sprint-2-brief.md | Scope, experience vision, file ownership and rules |
| docs/digital-twin/README.md | Prototype scope and honesty notes |
| web/src/gasops/gasops.css | Existing tokens, glow, seg/node/avatar/orb CSS, reduced-motion rule |
| web/src/gasops/GasOps.tsx (Orb and avatar lines only, via Grep) | Where the orb and avatars are used |
| docs/digital-twin/screenshots/gasops-1-scheduled.png, gasops-2-constraint.png, gasops-4-mobile.png | Visual review (label collisions, flat restricted dash, orb); gasops-3-results.png not opened |
| .claude/skills/gis-pipeline-visualization/SKILL.md | Flow semantics: particles show scheduled flow only, state styling, reduced motion |
| docs/research/README.md | Not opened; no research facts used |
