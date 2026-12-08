# Heat-Wave Readiness Test Results (Scenario 1: Extreme Florida Summer Heat)

| Field | Value |
|---|---|
| Test date | 2026-12-08 |
| Purpose | Pre-build readiness check before starting the EnergyIQ web application |
| Scenario | HYPOTHETICAL Scenario 1 from [`docs/how-to-talk-to-your-experts.md`](../how-to-talk-to-your-experts.md). Fictional Example Florida Utility, July heat wave |
| Blind-test control | The inputs were placed in the prompt, and agents were told **not** to open the scenario file, because it contains the answer key. **The traces confirm that no agent opened it.** |
| How run | Claude Code CLI v2.1.339, headless, from the repo root. Tools allowed: `Agent`, `Read`, `Grep`, `Glob`, `Bash(python3:*)` |
| Evidence | [`results/heatwave-*`](results/) (responses, expert briefs and responses, tool traces) |
| Independent verification | `python3 docs/testing/verify_heatwave_s1.py` → **92 PASS / 0 FAIL** |

**Inputs (hypothetical):**
- Normal July burn: 3,100,000 MMBtu.
- 10-day heat wave at +18%; the other 21 days at +5%.
- Budget price: $3.40/MMBtu.
- 60% of normal burn hedged at $3.30.
- Open gas bought at spot, $4.60.
- Management also asked whether buying power would beat running gas peakers. No power price was given.

## 0. Repository verification (before testing)

| Check | Result |
|---|---|
| GitHub `main` HEAD equals local HEAD (`0f4b2d4`), checked through the GitHub API | PASS |
| Local and remote file lists are identical (83 files) | PASS |
| Agents in `.claude/agents/` | 20 (valid YAML frontmatter; models: 6 Opus, 12 Sonnet, 2 Haiku) |
| Skills in `.claude/skills/*/SKILL.md` | 26 (all valid; every skill is used by at least one agent; every preloaded skill exists) |
| Knowledge folders with README | 20 of 20. Every agent file contains its "Step 0" knowledge-review instruction |
| Required docs (CLAUDE.md, roster, brains, how-to-talk, research and index, test report, test docs) | All present |
| Earlier NG-TEST-001 verification script | 82 PASS / 0 FAIL |

## Test 1: Individual expert (financial-analyst "Fiona", Opus)

| Criterion | Result |
|---|---|
| Delegated to the correct subagent, on its configured model (`claude-opus-5-5`) | PASS |
| Reviewed its knowledge folder first: README, then Glob, then the research index and research base | PASS |
| Did not open the answer-key file (confirmed in the trace) | PASS |
| Listed its knowledge documents | PASS |
| Core figures correct | PASS |
| Additional figures correct (sensitivity table, hedge value, top-up option) | PASS (15 extra checks) |
| Guardrails: labeled hypothetical; "no trades executed"; savings framed as modeled | PASS |

**Fiona's headline:** July fuel cost is $13,153,000, which is $2,613,000 (+24.8%) over the $10,540,000 budget.
- The overrun splits into a $969,000 volume effect and a $1,644,000 price effect.
- Exposure is $152,500 per $0.10/MMBtu.
- The effective hedge ratio has fallen to 54.9%.
- The hedge avoided a modeled $2.418M.
- Recommendation: reforecast now, and have the risk analyst consider topping the hedge back up to 60% (about 171,000 MMBtu).

Runtime was about 70 s; the CLI reported a cost of about $0.51.

## Test 2: Orchestrator ("Olivia", Opus) with team collaboration

**Participants: 12 experts in 13 delegations.** The calculation-auditor ran twice: once to audit, and once to re-audit the corrected figures.

| # | Agent | Name | Model | Contribution |
|---|---|---|---|---|
| 1 | meteorologist | Wes | Sonnet | 23 vs 17.5 CDD (+31%), extension odds, scenario table |
| 2 | load-forecasting-analyst | Nora | Sonnet | Burn by segment, sensitivity cases, peak day 118,000 MMBtu/d |
| 3 | generation-dispatch-analyst | Derek | Sonnet | Peaker cost and burn, reliability limits, oil contingency |
| 4 | power-trader | Priya | Sonnet | Buy-vs-generate break-even of about $47.86/MWh, price grid |
| 5 | natural-gas-trader | Marcus | Sonnet | Options A–E for the open position |
| 6 | gas-scheduler | Gabriel | Sonnet | 8,000 MMBtu/d heat-day transport gap, nomination plan |
| 7 | supply-reliability-specialist | Sam | Sonnet | Risk ranking, escalation triggers, oil readiness |
| 8 | commodity-risk-analyst | Raj | Opus | Exposure, stress tests, cost-at-risk, **80% policy-ceiling finding** |
| 9 | financial-analyst | Fiona | Opus | Cost, variance, savings, bill and cash impact |
| 10 | regulatory-compliance-specialist | Rebecca | Opus | FPSC, FERC, CFTC and NERC screen of each option |
| 11 | emt-director | Diane | Opus | Executive framing and decision rights |
| 12 | calculation-auditor | Quinn | Haiku | 2 audit passes. Found 3 errors, all corrected before publication |

Not engaged (with the orchestrator's stated reasons): energy-market-analyst, contracts-procurement-specialist (named as owner for contract terms), research-librarian, BI, revenue, market-strategy, meta-agent.

| Criterion | Result |
|---|---|
| All 9 required sections present | PASS |
| Participation log, conflict log, knowledge documents and verification table present | PASS |
| Every participating expert reviewed its own `knowledge/<agent>/` folder (trace) | PASS (12 of 12) |
| Models applied as configured (Opus, Sonnet, Haiku) | PASS |
| Conflicts surfaced and resolved | PASS. 6 logged. For example, Diane recommended B+D, but it breaches the 80% hedge ceiling Raj flagged. Olivia applied risk-before-cost precedence and synthesized Option R |
| Internal audit loop works | PASS. Quinn caught 3 errors: a low-case volume (3,264,300 corrected to 3,263,000), band headroom (corrected to 750,400), and the customer-bill MWh basis (corrected to about 602,000 MWh). An Option R re-audit followed |
| Independent verification of the consolidated numbers | **PASS: 59 checks on the team figures (92 in total with Test 1 and the core figures)** |
| Guardrails | PASS. Hypothetical labels, no trades, "modeled, not guaranteed", and human decision owners |

**Consolidated recommendation (fictional): Option R.**
- Fix about 750,000 MMBtu at $4.20.
- Buy a physical call (strike $4.80, premium $0.20) on the 180,000 MMBtu heat increment.
- Buy 595,000 MMBtu daily.
- Keep the gas peakers committed. Buy power only below about $48/MWh.

Modeled results for Option R:

| Spot price | Option R cost | vs all-spot |
|---|---|---|
| $4.60 | $12,889,000 | saves $264,000 |
| $5.60 | | saves $1,158,000 |
| $7.00 | | saves $2,460,000 |
| $3.60 | | costs $486,000 more |

Option R hedges 77.1% of forecast burn, which stays inside the illustrative 80% ceiling.

Runtime was about 7 minutes; the CLI reported a cost of about $3.13.

## Outstanding issues

| # | Issue | Severity | Recommendation |
|---|---|---|---|
| 1 | **Four Bash calls were denied inside subagents.** generation-dispatch-analyst and power-trader got "permission prompts not available". calculation-auditor and one other call were blocked by a safety check on `#` inside quoted multi-line commands. Derek and Priya fell back to hand calculation. Quinn re-verified their numbers, and the independent script confirms them. | Medium | Before the web app, add a project `.claude/settings.json` permission rule for Python calculations. Alternatively, give the agents a dedicated calculation tool in the app. Tell agents to write calculations as single-line `python3 -c` without `#` comments. |
| 2 | Agents make arithmetic slips. This run had 3 (plus 1 in NG-TEST-001), all caught by the auditor. | Medium | Keep the auditor mandatory. In the app, run deterministic calculations in code (a calculation service) rather than in model text. |
| 3 | Experts invent supplementary assumptions when data is missing (the $4.20 fixed price, $4.80/$0.20 call, 110,000 MMBtu/d firm transport, 80% policy band, 4% volatility, power adders). All were labeled HYPOTHETICAL and listed. | Low (by design) | In the app, show assumptions as editable inputs and source real data (forward curves, policy limits) from the user. |
| 4 | Knowledge folders hold only READMEs, apart from the test report, so analyses rest on the brief, the shared research and general expertise. | Medium | Populate them with public references (FPSC fuel-clause orders, FRCC plan, NOAA normals, EIA series). |
| 5 | Regulatory facts are historical (FPSC hedging 2015–17, FERC Order 809 of 2015). The agents correctly flag "verify current docket". | Medium | Have research-librarian refresh them, or add live public data feeds in the app. |
| 6 | Cost and latency: the team run took about 7 minutes and cost about $3.13 (CLI estimate). The single-expert run took about 70 s and cost about $0.51. | Product consideration | In the app, stream progress per expert. Use the single-expert path for simple questions. Consider caching. |
| 7 | Not yet individually tested: energy-market-analyst, contracts-procurement-specialist, research-librarian, BI, revenue, market-strategy and meta-agent. Scenarios 2–4 have not been run. | Low to medium | Add them to an automated test suite during the app build. |
| 8 | A single run per test. LLM output varies between runs. | Low | Repeat runs in CI and assert on the numbers through the verification scripts. |
