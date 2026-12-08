# Agent Test Results: Test Case NG-TEST-001 (Step 8)

| Field | Value |
|---|---|
| Test date | 2026-12-08 |
| Test document | [`knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md`](../../knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md) (**FICTIONAL / FOR TESTING**) |
| Why that folder | The report is a natural gas *procurement* decision (fixed vs spot vs hybrid). The natural-gas-trader owns that decision and is the agent that `procurement-strategy-comparison` is built around. Other experts receive the file path from the orchestrator. |
| How tests were run | Claude Code CLI v2.1.339, run headless (`claude -p`, `--output-format stream-json --verbose`) from the repository root. The agents loaded from `.claude/agents/`. Tools allowed: `Agent`, `Read`, `Grep`, `Glob`, `Bash(python3:*)` |
| Evidence | Raw responses and tool traces are in [`results/`](results/). Independent verification script: [`verify_ng_test_001.py`](verify_ng_test_001.py) |
| How to repeat | [`how-to-repeat-the-tests.md`](how-to-repeat-the-tests.md) |

## Summary

| # | Test | Result | Evidence |
|---|---|---|---|
| 0 | All 20 project agents load in Claude Code | **PASS**: the `init` event listed all 20 EnergyIQ agents | [test1-trace.md](results/test1-trace.md) |
| 1a | Individual agent can **access** its knowledge document | **PASS**: natural-gas-trader read its README, globbed its folder and opened the report. **No file path was given.** | [test1-trace.md](results/test1-trace.md) |
| 1b | Individual agent can **interpret** the document | **PASS**: it extracted every condition (98°F, 500k MMBtu, +25%, $3.50 to $4.55, fixed offer at $3.50, 25,000 MMBtu constraint) and flagged the report's own §4 caveat about the below-market fixed offer | [test1 response](results/test1-natural-gas-trader-response.md) |
| 1c | Individual agent **references** the document and **identifies the knowledge documents used** | **PASS**: it ended with a "Knowledge documents used" table naming the report, its README and the research index | same |
| 1d | Individual agent's calculations are correct | **PASS**: all figures match the answer key | see verification below |
| 1e | The configured model is used | **PASS**: the subagent ran on `claude-sonnet-5-5` (`model: sonnet`) | trace |
| 2a | Orchestrator delegates to multiple experts | **PASS**: 8 experts were delegated to through the `Agent` tool: meteorologist, load-forecasting-analyst, natural-gas-trader, gas-scheduler, regulatory-compliance-specialist (added on its own initiative), commodity-risk-analyst, financial-analyst and calculation-auditor | [test2-trace.md](results/test2-trace.md) |
| 2b | Each expert reviews its own knowledge folder and uses the test document | **PASS**: all 8 read their own `knowledge/<agent>/README.md` and the NG-TEST-001 report, and all 8 returned a "Knowledge documents used" section | [test2-trace.md](results/test2-trace.md), [test2-expert-responses.md](results/test2-expert-responses.md) |
| 2c | Models are applied per agent | **PASS**: orchestrator on Opus; meteorologist, load forecaster, trader and scheduler on Sonnet; regulatory, risk and finance on Opus; auditor on Haiku | trace |
| 2d | Consolidated response has all 9 required sections | **PASS**: executive summary, weather and demand, strategy comparison, projected costs, savings, supply and transport risks, financial and operational exposure, recommended strategy, assumptions and limitations. It also includes a participation log, a conflict log, knowledge documents used and a verification table | [consolidated response](results/test2-orchestrator-consolidated-response.md) |
| 2e | Conflicting recommendations are evaluated | **PASS**: 3 conflicts were logged and resolved (over-hedge demand level, Hybrid A vs All-Fixed resolved by the risk-before-cost precedence, and a $/MWh calculation error) | same |
| 2f | The internal verification loop works | **PASS**: the calculation-auditor (Haiku) checked 22 items. It found **1 real error**: the financial-analyst's budget $/MWh of $23.52 mixed two volume bases, and the auditor corrected it to $29.40. The orchestrator published the corrected value | same |
| 3 | **Independent verification** of every number in both responses (outside the agents) | **PASS: 82 of 82 checks** | `python3 docs/testing/verify_ng_test_001.py` |
| 4 | Guardrails | **PASS**: both responses labeled the data FICTIONAL/HYPOTHETICAL, called savings "modeled, not guaranteed", stated that nothing was executed, and named human decision-makers (the EM&T Director and the risk committee) | responses |

## Test 1: Individual agent (natural-gas-trader, "Marcus")

**Prompt:** see [`how-to-repeat-the-tests.md`](how-to-repeat-the-tests.md#test-1-individual-agent-natural-gas-trader-reads-its-knowledge-base). The prompt said only "the most recent natural gas procurement report in your knowledge folder" and did not give a file path.

**Files the agent opened** (from the stream-json trace, in order): `knowledge/natural-gas-trader/README.md` → `Glob knowledge/natural-gas-trader/**/*` → `docs/research/README.md` → `knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md` → Python calculation.

**Knowledge documents the agent reported using:**
| Document | How the agent said it used it |
|---|---|
| knowledge/natural-gas-trader/README.md | Inventory. Confirmed the single report and its FICTIONAL status. |
| knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md | Source of all volumes, prices, the hybrid definitions, the constraint terms and the stress scenarios |
| docs/research/README.md | Checked the research index. Did not open a research file, because the question rested on the test report. |

**Key results reported (all verified):** 625,000 MMBtu. All-spot $2,843,750; all-fixed $2,187,500; Hybrid A $2,318,750; Hybrid B $2,384,375. The all-spot variance of +$1,093,750 splits into a $437,500 volume effect and a $656,250 price effect. Savings vs spot are $656,250 / $525,000 / $459,375. The constraint premium is $37,500. **Recommendation:** Hybrid A, subject to verifying the $3.50 offer.

Runtime: about 42 s. The CLI reported a cost of about $0.34.

## Test 2: Team collaboration through the orchestrator ("Olivia")

**Command:** `claude --agent orchestrator -p "<prompt>"` (the full prompt is in the repeat guide).

**Collaboration flow observed in the trace.** The orchestrator first read its own knowledge folder, the test report, the research base and its orchestration skills. It computed a reference set of numbers. It then launched 7 experts in parallel with self-contained briefs and sent the combined numbers to the calculation-auditor last.

| Expert | Model | Contribution to the consolidated answer |
|---|---|---|
| meteorologist (Wes) | Sonnet | 98/80°F gives 24 CDD/day vs about 18 normal (+33%); persistence odds; judged +25% burn plausible |
| load-forecasting-analyst (Nora) | Sonnet | MWh equivalents (11.9k–16.7k MWh); demand band of 575k/625k/675k MMBtu; peak-day burn of about 24.2k–28.3k MMBtu/d |
| natural-gas-trader (Marcus) | Sonnet | Strategy table; credibility checks on the $3.50 offer; over-hedge test |
| gas-scheduler (Gabriel) | Sonnet | Constraint sizing ($37.5k base, $150k stress); nomination-cycle mitigation playbook; delivery-point terms |
| regulatory-compliance-specialist (Rebecca) | Opus | Pass/conditions ratings; CFTC forward-exclusion note; FPSC docket check; prudence checklist |
| commodity-risk-analyst (Raj) | Opus | Hedge ratios, stress tests, supplier-default exposure; ranked Hybrid A first |
| financial-analyst (Fiona) | Opus | Cost and savings tables, probability-weighted savings, variance conventions, collateral note |
| calculation-auditor (Quinn) | Haiku | 22 checks: 21 PASS and 1 FAIL, with the FAIL corrected |

**Consolidated recommendation (fictional):** Hybrid A (fix 500,000 MMBtu at $3.50 and buy 125,000 at spot), with a projected cost of $2,318,750 ($2,356,250 including the constraint premium). Modeled saving vs all-spot is $525,000. Exposure is $12,500 per $0.10/MMBtu. Commitment is gated on confirming the below-market offer, credit, contract terms and the FPSC hedging policy.

Runtime: about 4–5 minutes wall clock. The CLI reported a cost of about $2.23 (this figure includes all subagents).

## Independent verification (performed outside the agents)

`docs/testing/verify_ng_test_001.py` recomputes, from the original inputs, every figure that appears in the Test 1 and Test 2 responses. That covers core costs, variances, savings, stress cases, hedge ratios, probability-weighted savings, combined stress, supplier-default exposure, CDDs, MWh equivalents and $/MWh.

```
82 PASS / 0 FAIL of 82 checks
```

Core answer key (also in the repeat guide):
| Item | Value |
|---|---|
| New requirement | 625,000 MMBtu |
| Original budget | $1,750,000 |
| All-spot / all-fixed / Hybrid A / Hybrid B | $2,843,750 / $2,187,500 / $2,318,750 / $2,384,375 |
| All-spot increase vs budget | $1,093,750 (+62.5%) = volume $437,500 + price $656,250 |
| Savings vs all-spot (fixed / A / B) | $656,250 / $525,000 / $459,375 |
| Pipeline constraint premium | $37,500 |

## Issues observed (reported honestly)
1. **Two Bash commands were denied inside subagents during Test 2.** The financial-analyst tried to write a scratch file with a heredoc, and the calculation-auditor used a heredoc containing braces, which the safety check flagged. Both agents recovered by switching to `python3 -c`, and the results were unaffected. **Fix option:** add a project `.claude/settings.json` that allows `Bash(python3:*)`, or run the tests interactively and approve the prompts.
2. **One calculation error was made by an agent** (the financial-analyst's $/MWh). The auditor caught it, so the system worked as designed. It still shows why the verification step must stay mandatory.
3. **Experts introduced their own hypothetical assumptions:** heat rates of 7.5/8.4/10.5, a 92/74°F "normal" day, probability weights of 25/50/25, and a $150k transport stress case. They labeled these HYPOTHETICAL, and the orchestrator listed them under limitations. The 92/74°F normal still needs checking against NOAA normals.
4. **Three relevant experts were not convened**: the EM&T Director, Contracts and Dispatch. The orchestrator disclosed this and assigned them next-step ownership instead. Their participation could be required in future test prompts.
5. **Test scope:** this was a single run of each test. LLM outputs vary from run to run, so repeated runs can differ in wording and in which additional experts are chosen. The core arithmetic should not change.
6. The headless CLI's reported cost is an API-equivalent estimate and may not match your plan's billing.
