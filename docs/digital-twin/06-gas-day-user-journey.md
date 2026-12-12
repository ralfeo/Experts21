# 6. Gas-Day User Journey

Primary characters: **Marcus** (gas trader) and **Gabriel** (gas scheduler). Supporting: Wes (weather), Elena (market), Penelope (pipelines), Fiona (finance), Raj (risk), Diane (trading director). **IQ** is the always-available companion.

## Real timing vs simulated timing
| Real NAESB / FERC Order 809 convention [VERIFIED] | Prototype simplification [HYPOTHETICAL] |
|---|---|
| Gas day runs 9:00 a.m.–9:00 a.m. CCT | Same; the clock shows D-1, D, D+1 |
| Timely: nominate by 1:00 p.m. CCT on D-1; scheduled quantities 5:00 p.m. | Nominate at 12:45, confirm at 17:00 |
| Evening: nominate by 6:00 p.m. CCT; scheduled quantities 9:00 p.m. | Replacement nominated 17:50; schedules confirmed in the same step (step 12) |
| Intraday 1/2/3: 10:00 a.m., 2:30 p.m., 7:00 p.m.; flow 2:00 p.m., 6:00 p.m., 10:00 p.m.; ID3 no-bump | Selectable label only; full-day quantity scheduled |
| A restriction posted after schedules shows up as cuts in a later cycle | Applied immediately to scheduled quantities |
Sources: [FERC news release, Apr 16 2015](https://ferc.gov/news-events/news/ferc-approves-final-rule-improve-gas-electric-coordination); [80 FR 23197 (2015-09275)](https://www.govinfo.gov/content/pkg/FR-2015-04-24/pdf/2015-09275.pdf).

## The 13 steps (as implemented)
| # | Clock (CCT) | Who | What the user does / sees | State change |
|---|---|---|---|---|
| 1 | D-1 08:00 | Wes, Derek | Fuel requirement for gas day D: 100,000 MMBtu/d at Bayside | requirement set |
| 2 | 09:00 | Marcus | Reviews commitments (none cover D in this scenario) | log |
| 3 | 10:00 | Marcus | Compares 4 fictional offers with delivered prices | log |
| 4 | 11:00 | Marcus | **Buys** 100,000 at Gulf Coast pool, $3.10 | purchase; scheduled still 0 |
| 5 | 12:00 | Gabriel, Penelope | Reviews routes, rights and availability | route evaluations |
| 6 | 12:45 | Gabriel | **Nominates** 100,000 on the primary route (Timely) | nomination pending |
| 7 | 17:00 | Pipeline | **Confirms**: 100,000 scheduled | scheduled 100,000 |
| 8 | 17:05 | Gabriel | **Route animates** (planned flow for D) | particles on 3 segments |
| 9 | 17:20 | Pipeline | **Critical notice**: Peninsula Lateral restricted | firm cut to 65,000; shortfall 35,000; amber segment |
| 10 | 17:30 | Gabriel, Penelope | **Evaluates alternatives**: Gulf Crossing feasible; 3 others infeasible with reasons | green glow on Gulf Crossing |
| 11 | 17:40 | Marcus | **Replacement purchase** 35,000 at Mobile Bay, $3.95 | purchase (replacement) |
| 12 | 17:50 | Gabriel | **Adjusts nominations** (Evening) and pipeline confirms | 100,000 scheduled again |
| 13 | D+1 09:00 | Marcus, Gabriel, Fiona | **Reviews** deliveries, costs, imbalance, exclusions | delivered 100,000; $376,250; premium $26,250 |

## Interaction modes
- **Guided:** ▶ Play scenario runs the 13 steps automatically (speed 0.5×–4×), with Step, Pause, Reset and Replay.
- **Hands-on:** the user performs each action on the desks; invalid actions are refused with a reason (e.g., wrong receipt point, infeasible route, more than purchased).
- **Ask an expert:** at any step, ask Gabriel, Marcus, Fiona or Raj; they receive the current state as context (real Claude responses).

## Next scenarios (Phase 3)
Normal day · planned maintenance · capacity restriction (done) · unexpected demand spike · price spike · extreme weather (cold snap / hurricane) · replacement gas with partial availability.
