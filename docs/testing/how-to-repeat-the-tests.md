# How to Repeat the EnergyIQ Agent Tests Yourself

These instructions reproduce the two Step 8 tests: one **individual agent** test and one **team (orchestrator)** test. Results from the original run are in [`agent-test-results.md`](agent-test-results.md).

## Prerequisites
1. Install Claude Code and sign in (`claude` runs in a terminal). No API keys go in this repository. Authentication is handled by your own Claude Code login.
2. Clone the repository and `cd` into its root. The agents load from `.claude/agents/` automatically.
3. Optional: confirm that the agents loaded. In an interactive session, type `@agent-` and the list of EnergyIQ agents should appear. You can also just ask: *"Which project subagents are available?"*

## Test 1: Individual agent (natural-gas-trader reads its knowledge base)

**Interactive:**
```bash
claude
```
Then paste:
```text
Use the natural-gas-trader subagent for this task. Pass it this request verbatim: "Marcus, using the most recent natural gas procurement report in your knowledge folder, tell me: (1) the new monthly requirement, (2) projected monthly fuel cost under all-spot, all-fixed, Hybrid A and Hybrid B, (3) the increase versus the original budget split into price and volume effects, (4) savings versus all-spot, (5) the cost impact of the pipeline constraint, and (6) your recommendation. Identify exactly which knowledge documents you used." Then return the subagent full response to me unedited.
```

**Non-interactive (the exact form used in the original test):**
```bash
claude -p "<paste the prompt above>" --output-format stream-json --verbose --allowedTools "Agent" "Read" "Grep" "Glob" "Bash(python3:*)" > test1.jsonl
```

**Pass criteria**
- [ ] The response comes from the natural-gas-trader (introduces itself as Marcus).
- [ ] It found `knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md` **without being given the path**.
- [ ] The "Knowledge documents used" section names that file.
- [ ] The numbers match the answer key below.
- [ ] It treats the document as fictional and labels assumptions.

## Test 2: Team collaboration through the orchestrator

**Interactive:**
```bash
claude --agent orchestrator
```
Then paste:
```text
Olivia, please run a collaborative team analysis of fictional test case NG-TEST-001 (the fictional natural gas procurement report stored in the natural-gas-trader knowledge folder). Involve the relevant experts (at minimum the meteorologist, load-forecasting-analyst, natural-gas-trader, gas-scheduler, commodity-risk-analyst, financial-analyst, and calculation-auditor; add others if you judge them necessary). Produce one consolidated response with these sections: 1. Executive summary; 2. Weather and demand assessment; 3. Natural gas procurement strategy comparison; 4. Projected fuel costs; 5. Potential financial savings; 6. Supply and transportation risks; 7. Financial and operational exposure; 8. Recommended business strategy; 9. Assumptions and limitations. Also include an expert participation log (which experts you actually delegated to and what each contributed), the knowledge documents used, and the calculation-auditor verification table.
```

Alternative from a normal session: `Use the orchestrator agent to ...` followed by the same request.

**Non-interactive:**
```bash
claude --agent orchestrator -p "<paste the prompt above>" --output-format stream-json --verbose --allowedTools "Agent" "Read" "Grep" "Glob" "Bash(python3:*)" > test2.jsonl
```

**Pass criteria**
- [ ] The transcript shows `Agent` tool calls to the named experts. In stream-json, look for `"name":"Agent"` with `subagent_type`.
- [ ] All nine sections are present.
- [ ] The participation log matches the experts actually called.
- [ ] The calculation-auditor table is present, and its numbers match the answer key.
- [ ] Savings are described as modeled, not guaranteed, and no trade is executed.

### Inspecting a stream-json transcript
```bash
grep -o '"subagent_type":"[^"]*"' test2.jsonl | sort | uniq -c
```
```bash
grep -o '"file_path":"[^"]*"' test2.jsonl | sort | uniq -c
```

## Answer key (independently computed in Python)

| Item | Formula | Value |
|---|---|---|
| New monthly requirement | 500,000 × 1.25 | **625,000 MMBtu** |
| Original budget | 500,000 × $3.50 | **$1,750,000** |
| All-spot cost | 625,000 × $4.55 | **$2,843,750** |
| All-fixed cost | 625,000 × $3.50 | **$2,187,500** |
| Hybrid A (500k fixed + 125k spot) | 1,750,000 + 125,000 × 4.55 | **$2,318,750** |
| Hybrid B (70% fixed / 30% spot) | 437,500 × 3.50 + 187,500 × 4.55 | **$2,384,375** |
| Increase vs budget (all-spot) | 2,843,750 − 1,750,000 | **$1,093,750 (+62.5%)** |
| Volume effect | 125,000 × $3.50 | **$437,500** |
| Price effect | 625,000 × $1.05 | **$656,250** |
| Increase vs budget: fixed / Hybrid A / Hybrid B | | **$437,500 (+25%) / $568,750 (+32.5%) / $634,375 (+36.25%)** |
| Savings vs all-spot: fixed / Hybrid A / Hybrid B | | **$656,250 (23.1%) / $525,000 (18.5%) / $459,375 (16.2%)** |
| Pipeline constraint cost | 25,000 × $1.50 | **$37,500** |
| Spot at $3.00: spot / fixed / A / B | | $1,875,000 / $2,187,500 / $2,125,000 / $2,093,750 |
| Spot at $6.00: spot / fixed / A / B | | $3,750,000 / $2,187,500 / $2,500,000 / $2,656,250 |
| Fixed-price opportunity cost if spot = $3.00 | 625,000 × $0.50 | $312,500 |
| Exposure per $0.10: spot / A / B / fixed | | $62,500 / $12,500 / $18,750 / $0 |
| Daily rate (31-day month) | 625,000 ÷ 31 | ≈ 20,161 MMBtu/d (vs ≈ 16,129 originally) |

Verify the key yourself:
```bash
python3 -c "V0=500000;V1=V0*1.25;print(V1, V0*3.5, V1*4.55, V1*3.5, V0*3.5+(V1-V0)*4.55, .7*V1*3.5+.3*V1*4.55, 25000*1.5)"
```

## Heat-wave readiness tests (Scenario 1)

These are blind tests: the inputs are in the prompt, and the agents are told not to open the scenario file, which contains the answer key.

**Individual expert (financial-analyst):**
```bash
claude -p "Use the financial-analyst subagent for this task. Pass it this request verbatim: \"Fiona, HYPOTHETICAL Florida summer heat-wave test for fictional Example Florida Utility (do NOT open docs/how-to-talk-to-your-experts.md; it contains an answer key and this is a blind test). Inputs: normal July gas burn 3,100,000 MMBtu (100,000 MMBtu/d x 31 days); a 10-day heat wave raises burn 18% on those days; the other 21 days run 5% above normal; budget price \$3.40/MMBtu; 60% of the NORMAL burn is hedged at a fixed \$3.30/MMBtu; all other gas is bought at spot \$4.60/MMBtu. Calculate: (1) total July requirement, (2) original budget, (3) projected total fuel cost, (4) variance vs budget split into volume and price effects, (5) remaining exposure per \$0.10/MMBtu spot move, (6) effective hedge ratio after the heat wave, and (7) your recommendation to the CFO. Review your knowledge folder first and identify exactly which knowledge documents you used.\" Return the subagent full response unedited." --output-format stream-json --verbose --allowedTools "Agent" "Read" "Grep" "Glob" "Bash(python3:*)" > hw1.jsonl
```

**Orchestrator team test:** run `claude --agent orchestrator` and paste the prompt quoted at the top of [`results/heatwave-test2-trace.md`](results/heatwave-test2-trace.md), or the equivalent from [`heatwave-test-results.md`](heatwave-test-results.md). In short: give the same inputs, add "Management also asks whether buying peak power instead of running gas peakers could reduce cost", request the 9 sections plus the participation log, conflict log, knowledge documents and auditor table, and include the blind-test instruction.

**Answer key:** 3,385,000 MMBtu; budget $10,540,000; cost $13,153,000; variance +$2,613,000 (volume $969,000, price $1,644,000); $152,500 per $0.10; hedge ratio 54.9%. Check every number in a response with:
```bash
python3 docs/testing/verify_heatwave_s1.py
```
