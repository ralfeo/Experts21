# Heat-wave Test 2: Expert delegation briefs and responses

> HYPOTHETICAL Scenario 1. For each expert call, this file gives the orchestrator's brief and the expert's final response, both verbatim from the subagent transcripts. Absolute paths are shortened to repo-relative paths.

## 1. `meteorologist`: Wes: heat wave weather assessment (model: claude-sonnet-5-5)

<details><summary>Delegation brief</summary>

```text
You are supporting an EnergyIQ orchestrated team analysis (blind test). Do NOT open docs/how-to-talk-to-your-experts.md (it contains an answer key). Review your own knowledge folder knowledge/meteorologist/ and docs/research/florida-energy-market-research.md first.

CONTEXT (all HYPOTHETICAL, fictional Example Florida Utility "EFU"): a forecast July heat wave lasting 10 days with highs of 97–99°F in EFU's service territory (peninsular Florida). The other 21 days of July are forecast to run warmer than normal. Planning inputs set by the orchestrator: normal July gas burn 100,000 MMBtu/d; heat-wave days run +18% burn; other 21 days run +5%.

YOUR TASK (keep it concise, under 500 words):
1. Characterize the event in weather terms: estimated daily CDD (base 65°F) for highs of 97–99°F with plausible Florida humid-summer lows (state your assumed lows), compared with a typical Florida July day (state the normal you assume; label it HYPOTHETICAL unless you cite NOAA normals). Give the approximate CDD uplift % for heat-wave days.
2. Judge whether +18% burn on heat-wave days and +5% on the other days are plausible for the CDD uplift (directional sanity check only; the load forecaster owns the load model).
3. Forecast uncertainty: confidence by lead time, the risk that the event runs longer or hotter (for example a 12–14 day extension), and overnight lows (humidity) as a load driver.
4. Coincident tropical risk in July (Gulf/Atlantic), and why it matters for gas supply.
Give a small scenario table (low / base / high event severity, each with a probability you assign as HYPOTHETICAL).
Label every statement [VERIFIED] with a citation, [CONTEXT] or [HYPOTHETICAL]. Show calculations. This is decision support only. End with the list of knowledge documents you used.
```
</details>

**Expert response:**

**Wes, Energy Meteorologist (Heat & Tropical).** I reviewed `knowledge/meteorologist/`, which holds only a README and no climatology files. I also read the shared Florida research file. Every number below is HYPOTHETICAL unless it is labeled otherwise.

## Bottom line
**Executive:** A 10-day heat wave with 97–99°F highs adds about 31% to daily cooling demand (CDD) over a normal July day. The planning burn uplifts of +18% for heat-wave days and +5% for other days look reasonable to slightly conservative. The larger risks are a longer event and the overnight lows. A July tropical system is a low-probability, high-impact risk for gas supply. It is not a base case.

## 1. Event characterization
CDD = (high + low)/2 − 65. [CONTEXT: NWS convention]

| Case | High | Assumed low | Mean | CDD | vs normal |
|---|---|---|---|---|---|
| Normal July day [HYPOTHETICAL; not NOAA normals] | 91 | 74 | 82.5 | 17.5 | – |
| Heat wave, low end | 97 | 76 | 86.5 | 21.5 | +23% |
| Heat wave, central | 98 | 78 | 88.0 | 23.0 | +31% |
| Heat wave, high end | 99 | 80 | 89.5 | 24.5 | +40% |
| Other 21 days, +1.5°F warmer than normal | – | – | 84.0 | 19.0 | +9% |

- The 10-day event is about 230 CDD, against about 175 for normal days. That is +55 CDD.
- The normal of 91°F/74°F is my assumption. Check it against NOAA NCEI 1991–2020 normals for the specific station.
- The assumed lows of 76–80°F are plausible for humid peninsular Florida, but they are my assumption.

## 2. Sanity check on the burn uplifts
- CDD is up about 31% on heat-wave days and about 9% on the other days.
- Load responds less than proportionally to CDD, because base load and non-weather load don't scale with temperature. A weather-sensitive share of roughly 55–60% of load would imply about +17–19% on heat-wave days. [HYPOTHETICAL; Nora owns this]
- The +18% heat-wave figure is directionally plausible. Gas burn can rise faster than load because less efficient units run at the margin. [CONTEXT] Gas is about 75% of Florida generation. [VERIFIED: Research §1.1, EIA]
- The +5% for the other days is plausible, against +9% CDD. It is slightly conservative.
- Month total at the orchestrator's inputs: 10×1.18 + 21×1.05 = 33.85 million MMBtu. That is +9.2% over 31 days × 100,000 MMBtu/d = 31.0 million MMBtu.
- Needs load forecast from load-forecasting-analyst.

## 3. Forecast uncertainty
Confidence that a heat wave occurs, by lead time [HYPOTHETICAL]:

| Lead time | Confidence |
|---|---|
| 1–5 days | High, with highs within ±2°F |
| 6–10 days | Moderate, with timing and duration uncertain by ±2–3 days |
| 11–16 days | Low. Use ensemble spread and the CPC 8–14 day outlook, and quote probabilities rather than point values. |
| Rest of the month | Low skill. "Warmer than normal" is a tilt in the odds, not a forecast of a specific temperature. |

- **Extension risk:** I put the chance of a 12–14 day event at about 25–30%. Ridges in the Southeast can stall.
- A 14-day event at 1.18 gives 14×1.18 + 17×1.05 = 34.37 million MMBtu, which is +10.9% for the month.
- **Overnight lows:** Lows of 80°F or higher mean buildings never cool down, and load stays high late into the evening. A 2°F error in the lows moves daily CDD by 1.0, about 4% of heat-wave CDD. The lows are the main source of risk to the load forecast.
- Sea-breeze timing and afternoon storms can cut peaks by 2–4°F in a day, so daily highs are less certain than the multi-day pattern.

## 4. Coincident tropical risk
- July is early season. Tropical activity is usually lower than in August–October, and July storms are often weak and short-lived. [CONTEXT] Check NHC climatology for actual odds.
- I assume about a 5–10% chance of a tropical system affecting Florida or the Gulf during the 10-day window. [HYPOTHETICAL]
- A system in the Gulf can shut in offshore production and disrupt Gulf Coast processing. A Florida landfall can cut demand through outages while it damages delivery infrastructure, so price effects can run either way. [VERIFIED: Research §5.3]
- Florida has little storage and depends on two main pipelines (FGT and Gulfstream) that run near capacity. [VERIFIED: Research §2.1, §2.4] A supply disruption during peak burn therefore matters more than the same disruption in a cool month.
- Ian (2022) left more than 2.6 million customers without power. [VERIFIED: Research §5.1]
- Use the NHC cone and wind probabilities when they exist. Start the hurricane playbook at T-120h.

## Scenario table (all HYPOTHETICAL)
| Severity | Probability | Description | Burn uplift on event days | Month vs normal |
|---|---|---|---|---|
| Low | 25% | 7 days, highs 96–97°F, lows 75–76°F | +10% | +5.3% |
| Base | 50% | 10 days, highs 97–99°F, lows 77–79°F | +18% | +9.2% |
| High | 25% | 14 days, highs 98–100°F, lows 79–81°F | +22% | +13.8% |

- The low case assumes +3% on the other days. The high case assumes +7%.
- The low case is 10 days at +10% and 21 days at +3%, which gives +5.3%. I computed it with a 10-day event for simplicity.
- Tropical risk overlays all three cases at 5–10%.

## Next steps
Nora should confirm the load sensitivity. Derek should convert load to burn. Sam and Marcus should review the tropical overlay. I will update the outlook as new ensembles and NHC products are issued. This is decision support only.

## Assumptions & Limitations
- The normal July temperatures, the lows, and all probabilities are my assumptions, not NOAA data.
- I did not use real forecast data.
- The load-to-CDD relationship is a rough proxy, not a calibrated model.
- The math was run in Python.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/meteorologist/README.md | Confirmed the folder holds no climatology files, so the normals are HYPOTHETICAL. |
| docs/research/README.md | Checked the index of shared research. |
| docs/research/florida-energy-market-research.md §1.1, §2.1, §2.4, §5.1, §5.3 | Gas share of generation, pipeline constraints, Ian impacts and hurricane price direction. |

---

## 2. `load-forecasting-analyst`: Nora: load and burn under heat (model: claude-sonnet-5-5)

<details><summary>Delegation brief</summary>

```text
You are supporting an EnergyIQ orchestrated team analysis (blind test). Do NOT open docs/how-to-talk-to-your-experts.md (it contains an answer key). Review knowledge/load-forecasting-analyst/ and docs/research/florida-energy-market-research.md first.

CONTEXT (all HYPOTHETICAL, fictional Example Florida Utility "EFU"): normal July gas burn is 3,100,000 MMBtu (100,000 MMBtu/d × 31 days). Forecast: a 10-day heat wave (highs 97–99°F) raises burn 18% on those days; the other 21 days run 5% above normal.

YOUR TASK (concise, under 500 words):
1. Compute the July burn by segment with Python and show the formulas: heat-wave days, other days, total, increment over normal (MMBtu and %), and peak-day burn (MMBtu/d).
2. Explain why burn rises faster than load during heat waves (gas is the marginal fuel, peakers have higher heat rates, the coal/nuclear/solar baseload is fixed). Give your view of whether +18% is a reasonable burn uplift.
3. Build a demand sensitivity: (a) heat wave extends to 14 days, (b) heat-day uplift of +25% instead of +18%, (c) a milder case where heat days are +12% and other days +3%. Give the total burn for each.
4. Give an illustrative peak-load framing only if you label it HYPOTHETICAL (for example, assume a system peak in MW). Optional.
Label every statement [VERIFIED]/[CONTEXT]/[HYPOTHETICAL]. Decision support only. End with the knowledge documents you used.
```
</details>

**Expert response:**

Nora, Electricity Demand Forecasting Analyst. All inputs are [HYPOTHETICAL] for the fictional EFU.

## Bottom line
Base case July burn is **3,385,000 MMBtu**. That is **+285,000 MMBtu (+9.19%)** over the 3,100,000 normal. The peak-day burn is **118,000 MMBtu/d**.

## 1. Base case [HYPOTHETICAL]
Formulas: heat = 10 × 100,000 × 1.18, other = 21 × 100,000 × 1.05, and the total is the two added together.

| Segment | Days | MMBtu/d | MMBtu |
|---|---|---|---|
| Heat wave | 10 | 118,000 | 1,180,000 |
| Other days | 21 | 105,000 | 2,205,000 |
| **Total** | 31 | avg 109,194 | **3,385,000** |
| Increment vs 3,100,000 | | | +285,000 (+9.19%) |

- The heat wave adds 180,000 MMBtu (63% of the increment).
- The other days add 105,000 MMBtu (37%).
- The +5% on the other days contributes almost as much as the heat wave itself.

## 2. Why burn rises faster than load, and is +18% reasonable?
- **Gas is the marginal fuel** [CONTEXT]. Gas supplied about 75% of Florida generation in 2024 [VERIFIED, Research §1.1, EIA]. The extra MWh in a heat wave come almost entirely from gas.
- **Baseload is fixed** [CONTEXT]. Nuclear, coal and solar output does not scale with load. Solar also fades at the evening peak. Each extra MW of load therefore falls on gas, and a small load change becomes a larger percentage change in gas.
- **Heat rates worsen at the margin** [CONTEXT]. Peakers and older steam units run at 9–11 MMBtu/MWh, against about 7 for combined cycle. Each incremental MWh therefore burns more fuel than the average MWh.
- **Illustration** [HYPOTHETICAL]. Suppose load rises 8%, nothing but gas covers it, and gas is 50% of normal energy. Gas MWh rise about 16%. A higher marginal heat rate adds to that, which gets near 18%.

My view: +18% is plausible and not aggressive for a 97–99°F stretch. Humid overnight lows keep air conditioning running. I cannot confirm it without EFU's own back-test of burn against CDD. I would present it as a P50 with a band of roughly +12% to +25% (the cases in section 3). The +5% on the other days is the less certain input, because it assumes the whole month runs warm.

## 3. Sensitivity [HYPOTHETICAL]

| Case | Heat days | Heat uplift | Other uplift | Total (MMBtu) | vs normal | Peak day (MMBtu/d) |
|---|---|---|---|---|---|---|
| Base | 10 | +18% | +5% | 3,385,000 | +285,000 (+9.19%) | 118,000 |
| (a) 14-day wave | 14 | +18% | +5% | 3,437,000 | +337,000 (+10.87%) | 118,000 |
| (b) Stronger uplift | 10 | +25% | +5% | 3,455,000 | +355,000 (+11.45%) | 125,000 |
| (c) Milder | 10 | +12% | +3% | 3,283,000 | +183,000 (+5.90%) | 112,000 |

Each case adds one change to the base:
- (a) 4 more heat days add 52,000 MMBtu. That is +13% per day (+18% minus +5%) × 100,000 × 4.
- (b) Seven more points of uplift on 10 days add 70,000 MMBtu.
- (c) The range from the milder case to the stronger-uplift case is 172,000 MMBtu (about 5%) of July burn.

## 4. Peak-load framing [HYPOTHETICAL]
Assume a normal-July system peak of 10,000 MW. This is not an EFU figure. A load uplift of 5–8% would give about 10,500–10,800 MW. Burn grows faster than load for the reasons in section 2. EFU's own MW-per-°F sensitivity is needed to refine this.

## Next steps (decision support only)
- Run a back-test of burn against CDD on EFU's data and tighten the uplift range.
- Have **generation-dispatch-analyst** check the burn against unit heat rates.
- Pass the volumes to **natural-gas-trader** and **gas-scheduler**. The peak-day 118,000–125,000 MMBtu/d is the figure to check against pipeline capacity.
- Have **calculation-auditor** verify the numbers.

## Assumptions & Limitations
- The baseline, uplifts and day counts come from the brief and are [HYPOTHETICAL].
- Uplifts apply uniformly. There is no weekday/weekend, humidity or outage effect.
- No price is applied, so there are no dollar figures.
- The 118,000 MMBtu/d peak is a flat daily average. Real peak days could run higher.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/load-forecasting-analyst/README.md | Confirmed the folder holds no case-specific documents |
| docs/research/README.md | Checked the research index |
| docs/research/florida-energy-market-research.md §1.1, §4 | Source for the 75% gas share of generation (§1.1). §4 on weather and demand was background only |

---

## 3. `generation-dispatch-analyst`: Derek: peaker economics and burn (model: claude-sonnet-5-5)

<details><summary>Delegation brief</summary>

```text
You are supporting an EnergyIQ orchestrated team analysis (blind test). Do NOT open docs/how-to-talk-to-your-experts.md (it contains an answer key). Review knowledge/generation-dispatch-analyst/ and docs/research/florida-energy-market-research.md first.

CONTEXT (all HYPOTHETICAL, fictional Example Florida Utility "EFU"): normal July burn 100,000 MMBtu/d. A 10-day heat wave raises burn 18% on those days (+18,000 MMBtu/d, so 118,000 MMBtu/d). The other 21 days run +5%. The 60% hedge covers 1,860,000 MMBtu at a fixed $3.30. All unhedged gas is bought at spot $4.60/MMBtu, so the MARGINAL gas for peakers costs $4.60. Management asks whether buying peak power instead of running gas peakers during the heat wave could cut cost. No power price was provided.

YOUR TASK (concise, under 600 words):
1. Using clearly labeled HYPOTHETICAL unit assumptions (peaker CT heat rate, e.g. ~10,500 Btu/kWh; peaker variable O&M $/MWh; start costs if material), compute the peaker's avoidable marginal cost per MWh at $4.60 gas. Show the formula. Also show sensitivity for heat rates of 9,500 / 10,500 / 12,000 Btu/kWh.
2. Estimate how much of the +18,000 MMBtu/d heat-wave increment is peaker burn and how many MWh/day it represents (state your HYPOTHETICAL split, e.g. a share of incremental burn on peakers and a share on combined-cycle units running harder). Convert MMBtu to MWh at the stated heat rate.
3. State the reliability constraints on displacing peakers with purchases: reserve margin, local and transmission import limits, must-run, and the fact that peakers are also emergency backup. Also note that peakers at 97–99°F ambient suffer a capacity derate and a heat-rate penalty.
4. Note dual-fuel (oil) switching only as a contingency with its cost logic. Do not price oil unless you label it hypothetical.
Label every statement [VERIFIED]/[CONTEXT]/[HYPOTHETICAL]. Show the Python calculations. Decision support only, no real dispatch instructions. End with the knowledge documents you used.
```
</details>

**Expert response:**

**Derek, Generation Portfolio & Dispatch Analyst.** I read the knowledge folder and the research file. The `knowledge/generation-dispatch-analyst/` folder has no documents yet, only a README. My Bash permission was denied, so I did not run Python. I computed everything by hand below, and it needs `calculation-auditor` to re-verify before it goes in a consolidated answer. I show the Python I would have run.

## Bottom line
At $4.60 gas, a 10,500 Btu/kWh peaker costs about $48.30/MWh in fuel and about $54.30/MWh including variable O&M [HYPOTHETICAL]. Buying power helps only if the all-in delivered price is below that figure. The stakes are small. On my split, peakers burn about $0.25M of fuel over the 10 days, out of about $0.83M for the whole heat-wave increment. Reliability limits matter more than the price comparison. No power price was provided, so I cannot say whether buying wins.

## 1. Peaker avoidable marginal cost [HYPOTHETICAL inputs]
Formula: cost ($/MWh) = gas $/MMBtu × heat rate (Btu/kWh ÷ 1,000) + variable O&M.
- Gas is $4.60/MMBtu. It is the marginal price because the hedge is already used up [HYPOTHETICAL, per the task].
- Variable O&M is $6/MWh [HYPOTHETICAL].
- Start costs are left out. They are small per MWh for multi-hour runs but material for one-hour peaks, so add them if the peakers cycle.

| Heat rate (Btu/kWh) | Fuel $/MWh | With $6 O&M |
|---|---|---|
| 9,500 | 43.70 | 49.70 |
| 10,500 | 48.30 | 54.30 |
| 12,000 | 55.20 | 61.20 |

For comparison, a combined cycle at 7,000 Btu/kWh costs 4.60 × 7.0 = $32.20/MWh in fuel [HYPOTHETICAL].

## 2. Peaker share of the +18,000 MMBtu/d [HYPOTHETICAL split]
I assume 30% of the increment (5,400 MMBtu/d) is on peakers. The other 70% (12,600 MMBtu/d) is combined cycles running harder.

| Heat rate | Peaker MWh/d | 10-day MWh |
|---|---|---|
| 9,500 | 568 | 5,684 |
| 10,500 | 514 | 5,143 |
| 12,000 | 450 | 4,500 |

- Combined-cycle increment: 12,600 ÷ 7.0 = 1,800 MWh/d.
- Peaker fuel for the 10 days at 10,500 Btu/kWh: 5,400 × 10 × 4.60 = $248,400.
- With O&M: 5,143 × $54.30 ≈ $279,000.
- Whole increment: 180,000 MMBtu × 4.60 = $828,000.
- Peaker MWh is only about 21 MW averaged over 24 hours. In reality it is concentrated in peak hours. For example, 6 hours a day would be about 86 MW.
- Each $10/MWh that the purchase price falls below the peaker's cost saves about $51,000 over the 10 days (5,143 × 10), in modeled terms only.

## 3. Reliability constraints on displacing peakers
- **Reserve margin [CONTEXT].** Purchases only count as firm capacity if the contract is firm. Peakers are often what holds the reserve margin on peak days.
- **Import limits [CONTEXT, Research §7.5].** Peninsular Florida has no RTO. Trading is bilateral and import capability is limited. A heat wave tends to hit neighbors at the same time, so offers may be scarce and expensive.
- **Local and transmission limits [CONTEXT].** Some peakers are needed for voltage support or load pockets, and some units are must-run.
- **Emergency backup [CONTEXT].** Peakers are the last line of defense after a contingency. Selling that flexibility for a small saving is a poor trade.
- **Hot-day derate [CONTEXT].** At 97–99°F ambient, a CT loses output and efficiency. Illustratively, a 5% capacity loss and a 3% heat-rate penalty [HYPOTHETICAL]. The 10,500 Btu/kWh unit then runs at about 10,815 and costs 4.60 × 10.815 + 6 ≈ $55.75/MWh. Check actual derate curves.

## 4. Dual-fuel contingency
- Oil is a contingency only, for example if gas is curtailed or the pipeline is constrained [CONTEXT, Research §2.5].
- Switch when oil $/MMBtu × oil heat rate + extra O&M is below the gas cost per MWh, or when gas is unavailable.
- Oil also brings emissions-permit limits and inventory limits.
- No oil price is given, so I have not priced it.

## Recommendation (decision support only)
1. Ask `power-trader` for firm, delivered peak quotes, including transmission and losses. Compare them with $49.70–$61.20/MWh.
2. Keep peakers available as reserve. Buy only to cover a modest share of their output.
3. Ask `load-forecasting-analyst` for hourly peak shape. Ask `calculation-auditor` to re-verify the numbers.

## Assumptions & Limitations
- All unit data are hypothetical. The 30/70 split, the $6 O&M and the derate figures are placeholders until unit data are supplied.
- The hand-calculated figures were not run in Python.
- Start costs, transmission and loss costs, and oil costs are not modeled.
- All results are modeled outcomes, not guaranteed savings.

**Python check (not run):** `g=4.6; [g*h/1000+6 for h in (9500,10500,12000)]; 18000*0.3/10.5`

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/generation-dispatch-analyst/README.md | Confirmed the folder holds no unit data, so unit inputs are hypothetical |
| docs/research/README.md | Checked the research index and labeling convention |
| docs/research/florida-energy-market-research.md §2.5, §7.5 | Dual-fuel backup context and the bilateral, limited-import market |

---

## 4. `power-trader`: Priya: buy power vs run peakers (model: claude-sonnet-5-5)

<details><summary>Delegation brief</summary>

```text
You are supporting an EnergyIQ orchestrated team analysis (blind test). Do NOT open docs/how-to-talk-to-your-experts.md (it contains an answer key). Review knowledge/power-trader/ and docs/research/florida-energy-market-research.md first.

CONTEXT (all HYPOTHETICAL, fictional Example Florida Utility "EFU", peninsular Florida, no RTO/ISO, bilateral power market): a 10-day July heat wave (highs 97–99°F). Unhedged gas costs spot $4.60/MMBtu, which is the marginal fuel cost for gas peakers. Management asks: could buying peak power instead of running gas peakers during the heat wave reduce cost? NO power price was provided. You must use clearly labeled HYPOTHETICAL assumptions.

YOUR TASK (concise, under 600 words):
1. Break-even framework: the peaker marginal cost = heat rate × gas price + VOM (+ start costs). Use HYPOTHETICAL peaker heat rate 10,500 Btu/kWh and VOM $5/MWh as a reference case and give the break-even delivered power price. Include delivered-cost adders for purchases (transmission/wheeling, losses, a $/MWh adder you assume).
2. Price scenario table for bilateral on-peak (16-hour block, or super-peak HE14–HE19) purchases during a regional Southeast heat wave. Use HYPOTHETICAL prices, e.g. $45, $60, $90, $150, $250/MWh, and show savings or loss per MWh vs the peaker. Note that during a regional heat wave neighbors are also tight, so prices tend to spike exactly when you want to buy.
3. Illustrative volume: assume a HYPOTHETICAL purchase block, e.g. 100 MW × 6 super-peak hours × 10 days = 6,000 MWh (state yours). Compute $ savings or loss per scenario, and the gas avoided (MWh × heat rate) at $4.60.
4. Practical points: transmission import capability into peninsular Florida, firm vs non-firm (recallable) energy, counterparty credit, and why buying is an option to prearrange (a call-option-like structure, day-ahead offers) rather than a replacement for peakers.
Show Python calculations. Label every statement [VERIFIED]/[CONTEXT]/[HYPOTHETICAL]. Decision support only; do not claim to execute trades. End with the knowledge documents you used.
```
</details>

**Expert response:**

**Bottom line.** Priya, Senior Power Trader. Buying peak power beats the gas peaker only if the delivered price is below about $53.30/MWh, which is about $47.86/MWh at the bus. In a regional heat wave, bilateral prices will probably be above that. Treat purchases as a pre-arranged option, not a peaker replacement. This is decision support only. I executed nothing, and every price below is hypothetical.

**Tooling caveat.** The Bash tool was denied, so I did not run Python. I did the arithmetic by hand, with formulas shown, and checked each line twice. Please send these numbers through `calculation-auditor` before anyone uses them.

**1. Break-even [HYPOTHETICAL inputs]**
- Peaker marginal cost = 10.5 MMBtu/MWh × $4.60 + $5 VOM = $48.30 + $5.00 = **$53.30/MWh** [HYPOTHETICAL heat rate and VOM; $4.60 given].
- Start costs are excluded, so this is a floor for the peaker's cost.
- Purchase adders [HYPOTHETICAL]: wheeling $3.00/MWh, losses 3% of the energy price, and $1.00/MWh for credit and admin.
- Delivered cost = P × 1.03 + $4.00.
- Break-even P = ($53.30 − $4.00) ÷ 1.03 = **$47.86/MWh**.
- Gas sensitivity: at $3.60 gas, break-even P is about $37.67. At $5.60 gas, it is about $58.06.

**2 and 3. Price scenarios, 100 MW × 6 super-peak hours (HE14–HE19) × 10 days = 6,000 MWh [HYPOTHETICAL block]**

| Bilateral price P ($/MWh) | Delivered ($/MWh) | Saving vs. $53.30 peaker ($/MWh) | Total, 6,000 MWh |
|---|---|---|---|
| 45 | 50.35 | +2.95 | +$17,700 |
| 60 | 65.80 | −12.50 | −$75,000 |
| 90 | 96.70 | −43.40 | −$260,400 |
| 150 | 158.50 | −105.20 | −$631,200 |
| 250 | 261.50 | −208.20 | −$1,249,200 |

- **Gas avoided if the block displaces peakers:** 6,000 MWh × 10.5 = **63,000 MMBtu**. That is 6,300 MMBtu/day, worth 63,000 × $4.60 = **$289,800**. Adding $30,000 of avoided VOM gives $319,800 of peaker cost avoided.
- **Cost to serve the next MWh:** only the $45 case saves money, and the saving is small, at about 5% of peaker cost. The most favorable case in the table saves only $17,700 on a roughly $320,000 cost base.
- **Heat-wave price risk [CONTEXT]:** neighbors face the same heat and tight reserves, so offers tend to rise exactly when EFU wants to buy. The $90–$250 cases are the realistic ones for peak days, and the $45 case is more likely on milder days. Prices are not forecasts. They are a grid for judging how much a purchase could lose.

**4. Practical points**
- **Import capability [CONTEXT, Research §7.5]:** peninsular Florida is not in an RTO, and import capability into the peninsula is limited. The available transfer capability (ATC) must be checked and reserved before a purchase can be counted on. Capability is shared with every utility that is also short.
- **Firm vs. non-firm:** firm energy costs more but is reliable. Non-firm or recallable energy can be curtailed on the peak hour, so the peaker has to stay committed as backup. A recallable block is not a capacity substitute. Reliability outranks cost.
- **Counterparty credit:** use credit-approved counterparties on standard master agreements. Expect collateral calls if prices spike.
- **Option structure:** peaker cost is fairly bounded (about $53 plus start costs), while purchase prices are not. Prearrange day-ahead offer rights or call-option-like blocks, and exercise them only when the delivered cost is below the peaker's. A small premium is acceptable if it caps the downside. A fixed block bought at $150 or more locks in a loss.
- **Dispatch coordination:** confirm the heat rate and minimum-run constraints with generation-dispatch-analyst.
- **Regulatory:** the fuel clause requires documented prudence (Research §7.1). Check with the regulatory-compliance-specialist.

**Dependencies.** I need hourly load from load-forecasting-analyst and actual peaker heat rates and start costs from generation-dispatch-analyst. Fuel exposure goes to natural-gas-trader.

**Assumptions & Limitations**
- All prices, adders, the heat rate, VOM and the block size are [HYPOTHETICAL]. No market price was supplied.
- Start costs, ramping, minimum-run and congestion costs are excluded.
- Results are modeled outcomes under stated assumptions, not guarantees.
- Calculations were hand-computed and need independent audit.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/power-trader/README.md | Reviewed. The folder holds no analysis files, so I answered from general expertise. |
| docs/research/README.md | Checked the labeling convention and the research index. |
| docs/research/florida-energy-market-research.md §7.1, §7.5 | Non-RTO bilateral market context and fuel-clause prudence. |
| Skills: power-market-economics, energy-units-conversions | Formulas for peaker cost and the MMBtu conversion. |

---

## 5. `natural-gas-trader`: Marcus: open-position procurement options (model: claude-sonnet-5-5)

<details><summary>Delegation brief</summary>

```text
You are supporting an EnergyIQ orchestrated team analysis (blind test). Do NOT open docs/how-to-talk-to-your-experts.md (it contains an answer key). Review knowledge/natural-gas-trader/ and docs/research/florida-energy-market-research.md first.

CONTEXT (all HYPOTHETICAL, fictional Example Florida Utility "EFU"): July burn forecast 3,385,000 MMBtu (10 heat-wave days at 118,000 MMBtu/d = 1,180,000, plus 21 days at 105,000 = 2,205,000). Normal burn would be 3,100,000. The hedge covers 60% of NORMAL burn = 1,860,000 MMBtu fixed at $3.30. The open position is 1,525,000 MMBtu. The base case assumes all of it is bought at spot $4.60/MMBtu. Budget price is $3.40/MMBtu. Orchestrator baseline: hedged cost $6,138,000; open cost $7,015,000; total $13,153,000; budget $10,540,000; overrun $2,613,000.

YOUR TASK (concise, under 650 words): set out procurement strategy options for the 1,525,000 MMBtu open position. At minimum:
A. All spot/daily (base case, $4.60).
B. Layer in fixed-price/forward purchases now for the forecast-certain portion. Treat the 21-day +5% shoulder volume plus the remaining open normal volume (1,240,000 MMBtu of open normal + 105,000 incremental shoulder = 1,345,000) as relatively predictable. Use a HYPOTHETICAL forward/fixed price, which you must state (for example $4.20), and leave the heat-wave increment (180,000 MMBtu) on daily.
C. Monthly index (first-of-month) purchase for baseload vs daily for swing. Use a HYPOTHETICAL index price.
D. Call options or a capped (collar) structure on the heat-wave increment: state a HYPOTHETICAL strike and premium.
E. A swing/peaking supply contract with a supplier.
For each option give: price assumption, volume, cost of the open position, total July cost (hedged $6,138,000 + open), savings vs base case A, and the main risk (for example locking in above spot if the heat breaks). Show the Python calculations. Also give the price sensitivity of the open position: every $0.50/MMBtu move in spot changes the cost by how much?
Label every statement [VERIFIED]/[CONTEXT]/[HYPOTHETICAL]. Never claim to execute trades; this is decision support only. End with the knowledge documents you used.
```
</details>

**Expert response:**

**Marcus, Senior Natural Gas Trader.** This is decision support only. I have not executed or committed to any trade, and every price below is an input for you to approve or change.

## Bottom line
Layering fixed or forward purchases onto the predictable 1,345,000 MMBtu (Option B) is the strongest modeled option. At a HYPOTHETICAL $4.20 it saves $538,000 against the all-spot base case. It also cuts the exposure to spot moves from $1.525M to $0.18M per $1/MMBtu. The overrun would still be about $2.08M, because the forecast volume and the price are both above budget. Savings are modeled under these assumptions and are not guaranteed.

## Inputs
- [HYPOTHETICAL] Open position is 1,525,000 MMBtu: 1,240,000 open normal, plus 105,000 shoulder (21 days × 5,000), plus 180,000 heat-wave (10 days × 18,000).
- [HYPOTHETICAL] Spot is $4.60. The hedged cost of $6,138,000 (1,860,000 × $3.30) and the $10,540,000 budget come from the orchestrator baseline. I reproduced the open-position costs but did not independently recompute the baseline.
- [CONTEXT] All of these prices are my assumptions, not market quotes. Check them against the current forward curve, credit terms and counterparty before using them.
- [CONTEXT] Basis, fuel retention and imbalance charges are excluded.

## Options (Python-computed; total = $6,138,000 + open)
| Option | Price assumption [HYPOTHETICAL] | Volume | Open cost | Total July | Savings vs A | Main risk |
|---|---|---|---|---|---|---|
| A. All daily | $4.60 spot | 1,525,000 | $7,015,000 | $13,153,000 | 0 | Full exposure: $762,500 per $0.50 move |
| B. Layer fixed | $4.20 on 1,345,000 ($5,649,000) plus $4.60 daily on 180,000 ($828,000) | 1,345,000 fixed, 180,000 daily | $6,477,000 | $12,615,000 | $538,000 | Locked above spot if the heat breaks. At spot $3.60 the fixed volume costs $807,000 more than spot. The heat increment stays open. |
| C. Monthly index plus daily | $4.35 first-of-month index on 1,345,000 ($5,850,750), plus $4.60 daily on 180,000 | 1,345,000 index, 180,000 daily | $6,678,750 | $12,816,750 | $336,250 | The index is set at bidweek and is effectively fixed for the month, so it has the same lock-in risk as B. The price is less certain than B's. |
| D. Call on heat increment | Strike $4.80, premium $0.20 ($36,000), on 180,000. The other 1,345,000 stay on daily at $4.60. | 180,000 optioned | $7,051,000 | $13,189,000 | -$36,000 | The premium is sunk if spot stays below the strike. The option caps the heat volume at $5.00 all-in. The rest stays exposed. |
| E. Swing supply contract | Index + $0.10 adder on a reserved 180,000. The rest stays on daily. | 180,000 swing | $7,033,000 | $13,171,000 | -$18,000 | The adder is paid whether or not the heat arrives. Its value is firm deliverability, not price. Check counterparty credit and take-or-pay terms. |
| B + D (combined) | B's prices plus D's call | 1,345,000 fixed, 180,000 call | $6,513,000 | $12,651,000 | $502,000 | Premium drag, but the heat tail is capped |

The overrun versus the $10,540,000 budget is $2,613,000 under A. It is $2,075,000 under B, $2,277,000 under C, $2,649,000 under D and $2,631,000 under E.

## Price sensitivity
- Open position cost per $0.50/MMBtu move in spot: 1,525,000 × $0.50 = $762,500. [HYPOTHETICAL volume]
- Per $0.10 the figure is $152,500, and per $1.00 it is $1,525,000.
- Under B, only the 180,000 heat volume is exposed. That is $90,000 per $0.50 and $180,000 per $1.00.
- Spot ±$1 changes the open cost as follows:

| Option | Open cost at spot $3.60 | Open cost at spot $5.60 |
|---|---|---|
| A | $5.49M | $8.54M |
| B | $6.30M | $6.66M |
| C | $6.50M | $6.86M |
| D | $5.53M | $8.43M |
| E | $5.51M | $8.56M |

The D and E figures for spot $5.60 are nearly as bad as A because both options leave 1,345,000 MMBtu unhedged.

## Recommendation (for human approval)
1. Consider B in tranches rather than one block, for example 3 clips over 2–3 weeks. This reduces timing risk.
2. Consider adding D, or a collar if the premium is high. Alternatively, keep the 180,000 heat volume on daily and watch for heat in the forecast.
3. Consider E only if the gas-scheduler (Gabriel) flags a deliverability constraint on peak days.
4. This needs the following checks from other experts:
   - load-forecasting-analyst: volume uncertainty. If the heat breaks, 1,345,000 may not all be needed, which would leave an over-hedge.
   - commodity-risk-analyst: position and credit limits.
   - contracts-procurement-specialist: NAESB terms.
   - regulatory-compliance-specialist: [VERIFIED] fuel-clause hedging prudence has been reviewed by the Florida PSC. [Research §7.1–7.3]. Current policy status must be checked, especially for any financial options in D.
   - calculation-auditor: audit these numbers before they go into a consolidated answer.

## Assumptions & Limitations
- Every price, premium and adder is a HYPOTHETICAL input. A fixed price of $4.20 sits below spot. In a rising market that would be unusual, and it needs checking against the forward curve [per the fictional test report's own limitation, §4].
- The shoulder and normal volumes are treated as certain, which they are not.
- Option D is valued at expiry only. There is no delta or time-value modeling.
- Taxes, basis and imbalance penalties are not modeled.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/natural-gas-trader/README.md | Reviewed the folder index and labeling conventions |
| knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md | Fictional test case. Used for the method framing and its caveat that fixed prices below spot are unusual. No figures were taken from it. |
| docs/research/README.md | Checked the research index and labeling convention |
| docs/research/florida-energy-market-research.md §3.3, §3.4, §7.1–7.3 | Price-forecast volatility, basis context and hedging-prudence regulatory context |

---

## 6. `gas-scheduler`: Gabriel: transport and nomination risk (model: claude-sonnet-5-5)

<details><summary>Delegation brief</summary>

```text
You are supporting an EnergyIQ orchestrated team analysis (blind test). Do NOT open docs/how-to-talk-to-your-experts.md (it contains an answer key). Review knowledge/gas-scheduler/ and docs/research/florida-energy-market-research.md first.

CONTEXT (all HYPOTHETICAL, fictional Example Florida Utility "EFU", peninsular Florida, served by interstate pipelines such as FGT, Gulfstream and Sabal Trail): normal July burn 100,000 MMBtu/d. During a 10-day heat wave burn rises to 118,000 MMBtu/d (+18,000 MMBtu/d). The other 21 days run at 105,000 MMBtu/d. Assume HYPOTHETICALLY that EFU holds firm transportation of 110,000 MMBtu/d. State that assumption and test it.

YOUR TASK (concise, under 500 words):
1. Transport gap: compare the firm-transport assumption with the daily requirement on heat days and other days. Give the daily and 10-day shortfall in MMBtu and how to cover it (interruptible, capacity release/secondary market, delivered supply at the citygate, no-notice service). Note the cost and reliability trade-offs.
2. Nomination strategy across Timely/Evening/Intraday cycles under FERC Order 809 (cite the research doc), and the bump risk for interruptible volumes.
3. Pipeline-condition risks during regional heat: OFOs, imbalance penalties, line pack, compressor derates, and critical notices. Explain why intraday swing on hot afternoons creates imbalance exposure.
4. A short operational checklist for the week before the event.
Label every statement [VERIFIED]/[CONTEXT]/[HYPOTHETICAL]. Show calculations with Python. Decision support only; never claim to submit real nominations. End with the knowledge documents you used.
```
</details>

**Expert response:**

I am Gabriel, Natural Gas Scheduler & Transportation Specialist. Decision support only. I have not submitted any nominations.

## Bottom line
Under the assumed 110,000 MMBtu/d of firm transport, EFU is short 8,000 MMBtu/d on each heat day. That is 80,000 MMBtu over the 10 days, or 6.8% of heat-day burn. The other 21 days have 5,000 MMBtu/d of headroom. Cover the gap with a pre-arranged mix of released capacity and delivered citygate supply, with interruptible service as a lower-cost, lower-certainty add-on.

## 1. Transport gap
[HYPOTHETICAL] The 110,000 MMBtu/d firm transport figure is my assumption, not EFU data. It sits between the 105,000 other-day burn and the 118,000 heat-day burn. It also assumes all of that capacity is deliverable at EFU's plant points.

| Period | Burn (MMBtu/d) | Firm 110,000 | Gap/day | Days | Total |
|---|---|---|---|---|---|
| Normal July | 100,000 | +10,000 | 0 | n/a | n/a |
| Heat wave | 118,000 | -8,000 | 8,000 | 10 | 80,000 |
| Other days | 105,000 | +5,000 | 0 | 21 | 0 |

Test: the heat-day load factor on firm is 107.3%, versus 95.5% on other days. The assumption is therefore binding only during the heat wave. Gas for the 21 other days fits within firm capacity, but headroom is only 4.5%.

Ways to cover the 8,000 MMBtu/d:
- **Interruptible service** [CONTEXT]: cheapest, but it can be bumped by firm nominations in the Evening and Intraday 1–2 cycles (Research §6.2). Regional heat means other shippers also want capacity, and Florida pipelines have run near capacity (Research §2.4). It is the least reliable option on the days that matter most.
- **Capacity release or secondary market** [CONTEXT]: firm priority at a premium, but it needs a willing releaser. Release terms and recall rights have to be checked.
- **Delivered supply at the citygate** [CONTEXT]: the seller carries the transport risk, and the premium is highest on hot days. Basis and transport sit on top of Henry Hub (Research §3.4).
- **No-notice service** [CONTEXT]: the most flexible for intraday swing and the most expensive. Availability depends on EFU's tariff rights.

Cost is HYPOTHETICAL. A premium of $0.25 to $1.00/MMBtu over the planned cost would add $20,000 to $80,000 for the 80,000 MMBtu. I have no priced quotes.

## 2. Nomination strategy
[VERIFIED] Order 809 sets the cycles below (Research §6.1; confirm the current NAESB version, per Research §6.3).

| Cycle | Deadline (CCT) | Plan |
|---|---|---|
| Timely | 1:00 p.m. day prior | Nominate firm 110,000 plus the released or delivered 8,000, using the weather forecast. |
| Evening | 6:00 p.m. day prior | Revise for forecast changes. Firm can bump interruptible here. |
| Intraday 1 | 10:00 a.m. gas day | Add volume for the afternoon peak. |
| Intraday 2 | 2:30 p.m. | Fine-tune; interruptible can still be bumped. |
| Intraday 3 | 7:00 p.m. | No-bump cycle; it is the cycle that protects scheduled volumes. |

[VERIFIED] The gas day starts at 9:00 a.m. CCT. A heat day therefore spans two calendar days.

Bump risk: [VERIFIED] interruptible volumes scheduled in the Timely cycle can be cut when firm nominations arrive in the Evening and Intraday 1–2 cycles (Research §6.2). Plan to treat the interruptible 8,000 MMBtu/d as unreliable. Put firm or released capacity in the Timely cycle and use interruptible only as incremental cover. Keep a backup path, such as dual-fuel oil (Research §2.5, verify unit capability).

## 3. Pipeline-condition risks
All of this is [CONTEXT]. Check the specific pipeline tariffs.
- **OFOs and critical notices**: pipelines can order shippers to balance, with higher penalties than normal. Monitor the notices daily.
- **Imbalance penalties**: tolerance bands are tariff-specific. A 5% swing on 118,000 is about 5,900 MMBtu.
- **Line pack**: heavy afternoon draws deplete it, and the pipeline then tightens.
- **Compressor derates**: high ambient temperatures reduce compressor output and effective capacity.

Why hot afternoons create imbalance exposure: gas nominated is a flat daily rate, but burn follows the load curve. Heat peaks in the afternoon and evening, so actual takes can exceed scheduled takes in those hours. Intraday changes after 2:30 p.m. take effect late. The result is cumulative over-takes against the nominated volume, and an OFO can turn them into penalties.

## 4. Checklist for the week before
1. Get the Wes/Nora forecast of heat-day burn, and re-run the gap daily.
2. Confirm firm capacity at the plant points, with no maintenance or scheduled outages.
3. Line up released capacity and citygate supply offers. Get indicative prices and recall terms.
4. Confirm the tolerance and OFO terms in the tariff, and subscribe to the critical-notice alerts.
5. Check the backup fuel (oil) inventory and emission limits.
6. Pre-assign cycle-by-cycle ownership and the decision-maker escalation path.
7. Agree on Plan B with natural-gas-trader and generation-dispatch-analyst.

## Assumptions & Limitations
- Firm transport of 110,000 MMBtu/d and all burn figures are HYPOTHETICAL. Premiums are illustrative.
- The calculation is daily and ignores hourly shape and shrink. Fuel retention is not modeled.
- Needs the load and burn forecast (load-forecasting-analyst, generation-dispatch-analyst) and pricing (natural-gas-trader).
- Numbers should go through calculation-auditor before they leave the team.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/gas-scheduler/README.md | Opened. The folder has no documents beyond the README, so no case-specific material was available. |
| docs/research/README.md | Opened. Labeling convention and index. |
| docs/research/florida-energy-market-research.md §2, §3.4, §6 | Pipeline context, near-capacity utilization, Order 809 cycles, bump rules. |

---

## 7. `supply-reliability-specialist`: Sam: supply reliability risks (model: claude-sonnet-5-5)

<details><summary>Delegation brief</summary>

```text
You are supporting an EnergyIQ orchestrated team analysis (blind test). Do NOT open docs/how-to-talk-to-your-experts.md (it contains an answer key). Review knowledge/supply-reliability-specialist/ and docs/research/florida-energy-market-research.md first.

CONTEXT (all HYPOTHETICAL, fictional Example Florida Utility "EFU", peninsular Florida, gas-heavy fleet, little in-state gas storage): a 10-day July heat wave (highs 97–99°F) raises gas burn from 100,000 to 118,000 MMBtu/d. July is also hurricane season. Management is considering buying peak power instead of running gas peakers.

YOUR TASK (concise, under 500 words):
1. Rank the top supply and operational reliability risks during this event (pipeline deliverability, single points of failure, tropical system coincident with heat, generator forced outages and ambient derates, transmission import limits, supplier non-performance). For each give likelihood/impact (HYPOTHETICAL rating) and a mitigation.
2. Backup fuel: dual-fuel/oil readiness checks (inventory days, test burns, emission and permit limits), stated as a checklist.
3. Reliability view on the buy-power option: when it helps (preserves gas, adds a second supply path) and when it hurts (non-firm recall, a regional shortage, loss of the emergency peaker margin). Give a clear position: purchases should supplement, not replace, peaker availability. Agree or disagree and say why.
4. Trigger-based escalation plan (watch/warning/emergency) for the heat event.
Label every statement [VERIFIED]/[CONTEXT]/[HYPOTHETICAL]. Decision support only. End with the knowledge documents you used.
```
</details>

**Expert response:**

**Sam, Supply Reliability & Business Continuity Specialist.** Decision support only. All EFU facts are [HYPOTHETICAL].

**Bottom line:** Buy power to supplement the peakers, not to replace them. The heat wave adds 18,000 MMBtu/d (+18%), or 180,000 MMBtu over 10 days (18,000 × 10). [HYPOTHETICAL]

**1. Risk ranking (likelihood/impact, all [HYPOTHETICAL] ratings)**
| # | Risk | L/I | Mitigation |
|---|---|---|---|
| 1 | Pipeline deliverability and single points of failure (FGT or Sabal Trail compressor or lateral outage). Florida has little storage and pipelines run near capacity [VERIFIED, Research §2.1, 2.4]. | M/H | Confirm firm transport and secondary points. Pre-arrange released capacity. Keep the oil option ready. |
| 2 | Tropical system coincident with heat | L-M/H | Use the T-120h to T+72h playbook. Pre-position oil. Watch for demand loss and long-gas exposure after landfall [VERIFIED, Research §5.3]. |
| 3 | Generator forced outages and ambient derates (units lose output in 97-99°F heat) | H/M | Check the outage schedule. Defer discretionary maintenance. Hold reserve margin. |
| 4 | Supplier non-performance (non-firm gas or power cut when the region is tight) | M/M-H | Prefer firm or delivered supply. Diversify counterparties. Check credit. |
| 5 | Transmission import limits (peninsular Florida imports through a narrow interface) | M/M | Confirm import capability. Keep local peakers available. |

**2. Dual-fuel/oil readiness checklist [CONTEXT; verify unit capability in the Ten-Year Site Plan, Research §2.5]**
- [ ] Tank inventory in days at full-load burn for each dual-fuel unit, with a target (for example, 3 days or more) set by management. [HYPOTHETICAL]
- [ ] Delivery contracts (truck, barge, rail) confirmed, with lead times.
- [ ] Test burns completed within the last 12 months, with a fuel-switch test on the heat-wave units.
- [ ] Air permit limits checked: oil-burn hours, fuel sulfur, NOx caps and annual limits. Get compliance review from Rebecca.
- [ ] Fuel quality tested, including water and sediment.
- [ ] Staffing and unloading capacity confirmed.
- [ ] Oil cost versus gas cost per MWh passed to finance (Fiona).

**3. Buy-power position: I agree. Purchases should supplement peakers.**
- **Helps:** it preserves gas on a constrained system and adds a second supply path that does not depend on the pipeline. [CONTEXT]
- **Hurts:**
  - Non-firm purchases can be recalled when the region is short, because neighbors run the same heat.
  - Peninsular Florida has no organized RTO market, so liquidity is thin and bilateral [CONTEXT, Research §7.5].
  - Transmission import limits cap volume.
  - Idling peakers loses the emergency margin and invites derate risk.
- **Rule:** buy firm, day-ahead or on-peak blocks only. Keep peakers committed or on short-notice start. Treat non-firm purchases as economic only, not as reliability capacity. Prices come from Priya and Marcus.

**4. Escalation plan (triggers are HYPOTHETICAL)**
| Level | Trigger | Actions | Owner |
|---|---|---|---|
| Watch | Forecast highs of 97°F or more for 3+ days, or an NHC cone that includes Florida | Brief daily. Check oil inventory and the firm transport position. Confirm counterparties. | Sam, Wes, Gabriel |
| Warning | Any of: burn above 115,000 MMBtu/d; a pipeline OFO or critical notice; a forced outage of 5% or more of capacity; a tropical storm within 72h | Pre-position oil. Line up firm power. Hold peakers committed. Go to daily calls. Shift to a remote trading site if needed. | Derek, Gabriel, Marcus, Priya |
| Emergency | Gas curtailment or force majeure; failed gas nominations; a reserve shortfall; hurricane landfall within 48h | Switch dual-fuel units to oil. Buy emergency power. Activate the continuity plan. Notify leadership and the regulator. | Diane to decide, Sam to coordinate |

After the event, record actions for prudence review [VERIFIED, Research §7.1].

**Assumptions & Limitations:** the burn figures come from the brief. The thresholds and ratings are illustrative and need calibration with Nora, Derek and Gabriel. No dollar figures are included, and Fiona should quantify them. Quinn should audit the numbers.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/supply-reliability-specialist/README.md | Checked the folder. It has no content files, so only the index was read. |
| docs/research/README.md | Labeling convention and index |
| docs/research/florida-energy-market-research.md §2, §5, §7 | Pipeline and storage context, hurricane demand effects, RTO status and prudence review |

---

## 8. `commodity-risk-analyst`: Raj: exposure and stress tests (model: claude-opus-5-5)

<details><summary>Delegation brief</summary>

```text
You are supporting an EnergyIQ orchestrated team analysis (blind test). Do NOT open docs/how-to-talk-to-your-experts.md (it contains an answer key). Review knowledge/commodity-risk-analyst/ and docs/research/florida-energy-market-research.md first.

CONTEXT (all HYPOTHETICAL, fictional Example Florida Utility "EFU", July):
- Burn: normal 3,100,000 MMBtu. Forecast 3,385,000 = 10 heat days × 118,000 + 21 days × 105,000.
- Load-forecaster sensitivity: 14-day wave 3,437,000; heat uplift of +25% gives 3,455,000; milder case (+12%/+3%) gives 3,283,000.
- Meteorologist scenarios (HYPOTHETICAL probabilities): low 25% (month +5.3% = 3,264,300), base 50% (+9.2%), high 25% (14 days at +22%, other days +7%, month +13.8%).
- Hedge: 60% of NORMAL = 1,860,000 MMBtu at a fixed $3.30. Hedge ratio on forecast burn = 54.9%. Open = 1,525,000 at spot $4.60. Budget $3.40 × 3,100,000 = $10,540,000. Base-case total $13,153,000, overrun $2,613,000.
- Gas trader options for the open position (HYPOTHETICAL prices): A all spot $4.60 (total $13,153,000); B fixed $4.20 on 1,345,000 + daily on the 180,000 heat increment (total $12,615,000, saves $538,000; spot sensitivity $180k per $1); C index $4.35 on 1,345,000 (saves $336,250); D $4.80-strike call with $0.20 premium on 180,000 (−$36,000 at $4.60 spot); B+D (saves $502,000).
- Transport: assumed firm 110,000 MMBtu/d, so 8,000 MMBtu/d short on heat days (80,000 MMBtu total).
- Peaker buy-vs-generate: peaker cost about $53.30/MWh (10.5 MMBtu/MWh × $4.60 + $5 VOM); break-even bilateral price $47.86/MWh. A heat-wave bilateral price of $90–$250 would lose $260k–$1.25M on a 6,000 MWh block.

YOUR TASK (concise, under 600 words; compute with Python and show formulas):
1. Exposure metrics: open position, hedge ratio vs normal and vs forecast, $ sensitivity per $0.10/$0.50/$1.00 under A and under B.
2. Stress test the total July cost (A vs B) for combined volume × price shocks: spot $3.60/$4.60/$5.60/$7.00 crossed with burn 3,264,300 / 3,385,000 / 3,455,000 (or the high case). Under B, any volume below 3,205,000 (hedged + fixed) becomes an over-hedge, which is resold at spot. Model that.
3. A simple cost-at-risk proxy: for example, assume daily spot volatility to derive a 95% one-month cost-at-risk for the open position under A vs B. Label the volatility HYPOTHETICAL.
4. Policy check against an illustrative HYPOTHETICAL hedge policy band (for example 50–80% of forecast burn, with a max 100% to avoid speculation). Does B stay within it in the low-volume case?
5. Credit/liquidity: collateral exposure if fixed-price deals mark to market against EFU when prices fall $1.
Label every statement [VERIFIED]/[CONTEXT]/[HYPOTHETICAL]. Decision support only. End with the knowledge documents you used.
```
</details>

**Expert response:**

**Raj, Commodity Risk Management Analyst.** Everything below is [HYPOTHETICAL] (fictional EFU inputs) unless labeled otherwise.

**Bottom line:** B cuts the July dollars at risk at 95% confidence by about 88%, from about $2.1M to about $0.25M. It costs $807k more than A if spot falls to $3.60. The bigger problem is policy: B covers 94.7% of forecast burn, which is above an 80% ceiling. That is true in every volume case, including the low case.

### 1. Exposure
| Metric | A (all spot) | B (fixed + daily) |
|---|---|---|
| Hedge ratio vs normal (3.1M) | 60.0% | 103.4% |
| Hedge ratio vs forecast (3.385M) | 54.9% | 94.7% |
| Open position | 1,525,000 | 180,000 |
| $ per $0.10 / $0.50 / $1.00 | $152.5k / $762.5k / $1.525M | $18k / $90k / $180k |

Formulas: hedge ratio = (1,860,000 + fixed) ÷ V. Sensitivity = open volume × ΔP.

### 2. Stress test: total July cost ($M)
Cost A = 1.86M×3.30 + (V−1.86M)×S. Cost B = 1.86M×3.30 + 1.345M×4.20 + (V−3.205M)×S. A negative (V−3.205M) term is the over-hedge resold at spot. High case = 14×122k + 17×107k = 3,527,000 MMBtu (+13.8%).

| Spot | Low 3,264,300 (A / B) | Base 3,385,000 | 3,455,000 | High 3,527,000 | B−A |
|---|---|---|---|---|---|
| $3.60 | 11.19 / 12.00 | 11.63 / 12.44 | 11.88 / 12.69 | 12.14 / 12.95 | +$807k |
| $4.60 | 12.60 / 12.06 | 13.15 / 12.62 | 13.48 / 12.94 | 13.81 / 13.27 | −$538k |
| $5.60 | 14.00 / 12.12 | 14.68 / 12.80 | 15.07 / 13.19 | 15.47 / 13.59 | −$1.883M |
| $7.00 | 15.97 / 12.20 | 16.81 / 13.05 | 17.30 / 13.54 | 17.81 / 14.04 | −$3.766M |

- B−A = 1,345,000 × ($4.20 − S). The volume level drops out because the over-hedge is resold at the same spot price. A real bid/ask spread on resale would make B slightly worse in low-volume cases.
- B breaks even with A at a spot price of $4.20.
- B's worst cell ($14.04M) is $3.77M better than A's worst cell ($17.81M). Every cell under both options is above the $10.54M budget.
- No over-hedge occurs in the low case, because 3,264,300 is above 3,205,000. At normal burn (3.1M), 105,000 MMBtu would be resold. At $3.60 that resale brings back $378k against fuel bought at $4.20.

### 3. Cost-at-risk proxy
CaR95 = 1.645 × S × σ_daily × √21 × open volume. The daily volatility of 4% is HYPOTHETICAL; the 3% case is shown as a sensitivity.

| | σ = 3% | σ = 4% |
|---|---|---|
| A | $1.59M | $2.12M |
| B (base) | $0.19M | $0.25M |
| B (high volume, 322k open) | $0.33M | $0.45M |

In plain terms: in 19 out of 20 Julys, the price-driven overrun on the open position should stay below these amounts. These are modeled figures, not forecasts. They overstate the risk somewhat because they ignore daily averaging, and they leave out the risk of volume and price rising together.

### 4. Policy check (HYPOTHETICAL band: 50–80% of forecast, maximum 100%)
- **A:** 52.7–57.0% across the volume cases. **Within band.**
- **B:** 90.9% (high), 94.7% (base), 98.2% (low). **Above the 80% ceiling in every case.** It stays under 100% only because the low case (3,264,300) is above 3,205,000. A return to normal burn would take B to 103.4%, which breaches the anti-speculation cap.
- **Band-compliant variant:** the maximum new fixed volume is 0.8×3,385,000 − 1.86M = 848,000 MMBtu (751,440 if sized to the low case). Fixing about 750,000 MMBtu at $4.20 gives a modeled saving of $300k at a $4.60 spot. Its open position is 775,000 MMBtu ($77.5k per $0.10). Option D, the call option, adds protection on top without any over-hedge risk.

### 5. Credit and liquidity when spot falls $1 (to $3.60)
MTM = (market − fixed price) × volume.

| Position | MTM now ($4.60) | MTM at $3.60 |
|---|---|---|
| Existing hedge, 1.86M @ $3.30 | +$2.418M | +$558k |
| B fixed, 1.345M @ $4.20 | +$538k | **−$807k** |
| Net, if same counterparty with netting | +$2.956M | −$249k |

- Assuming a $500k unsecured threshold (HYPOTHETICAL), EFU would post **$307k** on a gross basis and nothing if the positions net. Posting starts below a spot of about $3.83.
- Today EFU is in the money by about $2.96M, which is credit exposure to the counterparty. The size of the threshold, independent amounts and the counterparty's rating all matter.
- [CONTEXT] Physical NAESB deals often carry lighter margining than ISDA swaps with a CSA. Check the actual credit terms.

### Recommendation (decision support only)
1. Do not approve B as structured. It breaches the illustrative 80% ceiling.
2. Take the band-compliant fixed tranche of about 750k MMBtu, plus D-style calls on the heat increment.
3. Before anything is decided:
   - Verify that a $4.20 fixed price below a $4.60 spot is really available. That is unusual in a rising market (natural-gas-trader).
   - Get the actual policy band and credit terms (emt-director).
   - Confirm the FPSC hedging posture (regulatory-compliance-specialist, Research §7.2–7.3).
   - Have calculation-auditor check all figures.

### Assumptions & Limitations
- All prices, volumes, probabilities, volatility, the policy band and the threshold are HYPOTHETICAL.
- Spot is treated as flat for the month, and resale has no spread.
- CaR covers price risk only.
- [VERIFIED] EIA forecasts have swung about ±20% within months (Research §3.3, EIA STEO). That supports wide price shocks.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/commodity-risk-analyst/README.md | Checked the folder. It holds no policy or volatility files, so the band and volatility are labeled HYPOTHETICAL |
| docs/research/florida-energy-market-research.md §3.3, §7.2–7.3 | Justified the size of the price shocks and the need for a regulatory check on hedging |

---

## 9. `financial-analyst`: Fiona: costs, variance, bill impact (model: claude-opus-5-5)

<details><summary>Delegation brief</summary>

```text
You are supporting an EnergyIQ orchestrated team analysis (blind test). Do NOT open docs/how-to-talk-to-your-experts.md (it contains an answer key). Review knowledge/financial-analyst/ and docs/research/florida-energy-market-research.md first.

CONTEXT (all HYPOTHETICAL, fictional Example Florida Utility "EFU", July):
- Normal burn 3,100,000 MMBtu. Forecast 3,385,000 = 10 heat days × 118,000 (1,180,000) + 21 days × 105,000 (2,205,000).
- Budget price $3.40/MMBtu on normal burn.
- Hedge: 60% of NORMAL burn = 1,860,000 MMBtu at a fixed $3.30.
- All unhedged gas is bought at spot $4.60.
- Gas trader's procurement options for the open 1,525,000 MMBtu (HYPOTHETICAL prices): A all spot; B fixed $4.20 on 1,345,000 + $4.60 daily on 180,000; C first-of-month index $4.35 on 1,345,000 + daily 180,000; D call on 180,000 (strike $4.80, premium $0.20) with the rest on spot; E swing contract at index + $0.10 on 180,000; B+D.
- Power purchase: illustrative 6,000 MWh block (100 MW × 6 h × 10 d). Peaker cost $53.30/MWh. Delivered purchase cost = P×1.03 + $4. At P = $45 it saves $17,700; at $60 it loses $75,000; at $90 it loses $260,400; at $150 it loses $631,200.
- Transport gap: 80,000 MMBtu during the heat wave covered at a HYPOTHETICAL premium of $0.25–$1.00/MMBtu ($20k–$80k).

YOUR TASK (concise, under 650 words; compute with Python and show formulas):
1. Projected fuel cost table: budget; normal weather at actual prices (hedged 1,860,000 @ $3.30 + 1,240,000 @ $4.60); heat-wave base case A. Show the cost, the blended $/MMBtu and the variance vs budget ($ and %).
2. Variance decomposition of the overrun under A into a volume effect (Δvolume × budget price) and a price effect (forecast volume × (blended − budget price)), and also a "heat wave only" increment (A minus normal-weather cost). Show the heat-wave increment split into heat days vs shoulder days.
3. Savings table for options B, C, D, E, B+D vs A, and the overrun remaining vs budget. Add the transport premium as a cost item for completeness.
4. Customer impact: assume a HYPOTHETICAL 3,000,000 MWh of July retail sales (state it). Express the overrun under A and under B as $/MWh and as $ per 1,000 kWh. Note that fuel-clause recovery works through true-up, so this is a cash/regulatory-lag effect, not a guaranteed shareholder loss.
5. Cash/working capital: the timing of the spot purchases vs fuel-clause recovery.
Present all savings as modeled outcomes, not guaranteed. Label [VERIFIED]/[CONTEXT]/[HYPOTHETICAL]. Decision support only. End with the knowledge documents you used.
```
</details>

**Expert response:**

Fiona, Senior Financial Analyst (Fuel Cost & Scenario Modeling).

**Bottom line:** Under base case A (all spot), July fuel cost for EFU comes to **$13.15M**, which is **$2.61M (+24.8%) over budget**. Option **B** has the largest modeled saving, **$538K**, which brings the overrun down to $2.08M. The overrun works out to about **$0.87 per 1,000 kWh** under A and **$0.69** under B. Most of it is recoverable through the fuel clause, so the real issue is cash and regulatory lag rather than a certain loss. All inputs are [HYPOTHETICAL] and every figure was computed in Python.

### 1. Projected fuel cost [HYPOTHETICAL]
| Case | Volume (MMBtu) | Cost | Blended $/MMBtu | vs Budget | % |
|---|---|---|---|---|---|
| Budget (3.1M × $3.40) | 3,100,000 | $10,540,000 | 3.40 | — | — |
| Normal weather at actual prices (1.86M × $3.30 + 1.24M × $4.60) | 3,100,000 | $11,842,000 | 3.82 | +$1,302,000 | +12.35% |
| Heat wave, A (1.86M × $3.30 + 1.525M × $4.60) | 3,385,000 | $13,153,000 | 3.8857 | +$2,613,000 | +24.79% |

### 2. Variance decomposition (A)
- **Volume effect** = (3,385,000 − 3,100,000) × $3.40 = **$969,000**
- **Price effect** = 3,385,000 × ($3.8857 − $3.40) = **$1,644,000**
- These two add up to the **$2,613,000** overrun, so the split reconciles.

**Heat-wave-only increment** = A − Normal = **$1,311,000**. It is all 285,000 extra MMBtu bought at $4.60:
- Heat days: 10 × 18,000 = 180,000 × $4.60 = **$828,000**
- Shoulder days: 21 × 5,000 = 105,000 × $4.60 = **$483,000**

Spot prices alone explain about half the overrun ($1.30M), even in normal weather. The hedge covers 60% of normal burn, which is only 55% of forecast burn.

### 3. Option savings vs A (modeled, not guaranteed)
| Option | Open-gas cost | Savings vs A | Total July cost | Overrun vs budget | Overrun + transport ($20K–$80K) |
|---|---|---|---|---|---|
| A all spot | $7,015,000 | $0 | $13,153,000 | $2,613,000 | $2.633M–$2.693M |
| **B** fixed $4.20 + 180K daily | $6,477,000 | **$538,000** | $12,615,000 | $2,075,000 | $2.095M–$2.155M |
| C FOM index $4.35 + 180K daily | $6,678,750 | $336,250 | $12,816,750 | $2,276,750 | $2.297M–$2.357M |
| D call on 180K, rest spot | $7,051,000 | −$36,000 | $13,189,000 | $2,649,000 | $2.669M–$2.729M |
| E swing at index + $0.10 = $4.45* | $6,988,000 | $27,000 | $13,126,000 | $2,586,000 | $2.606M–$2.666M |
| B+D | $6,513,000 | $502,000 | $12,651,000 | $2,111,000 | $2.131M–$2.191M |

\*For E I assumed the index is the FOM $4.35 [HYPOTHETICAL]. D is out of the money at $4.60 spot because the strike is $4.80, so its cost is the $36K premium. That premium buys a cap on the heat-day tail. Price exposure per $0.10/MMBtu move: A is $152,500 and B is $18,000. B's savings depend on the $4.20 fixed price being executable below spot, which is unusual in a rising market. The trader needs to confirm the price, the counterparty and the credit terms.

The power purchase block is not included in the gas totals. It is a separate ±$ item: +$17.7K at $45/MWh and −$75K at $60.

### 4. Customer impact (assumes 3,000,000 MWh July retail sales [HYPOTHETICAL])
| | Overrun | $/MWh | $ per 1,000 kWh |
|---|---|---|---|
| A | $2,613,000 | $0.871 | $0.87 |
| B | $2,075,000 | $0.692 | $0.69 |

Including transport: A $0.88–$0.90 and B $0.70–$0.72. [CONTEXT] Under the FPSC Fuel and Purchased Power Cost Recovery Clause (Research §7.1), prudently incurred under-recoveries are trued up in later fuel factors. This is a timing and regulatory-lag effect, not a guaranteed shareholder loss. Prudence review still applies, including review of the hedge structure (§7.2–7.3).

### 5. Cash and working capital [CONTEXT]
- Physical gas is typically paid around the 25th of the following month, so about **$7.0M** of July spot purchases fall due in late August. The total July gas payable is about $13.2M.
- Revenue is billed at the budget-based fuel factor, so about **$2.6M is under-recovered** under A. That under-recovery is carried as a regulatory asset and collected over the following true-up period with interest. The utility should verify the docket's interest mechanism and the mid-course-correction threshold.
- Fixed-price deals such as B may require credit support or collateral. Raj should size that, and it should be set against the cash benefit.

### Recommendation and next steps (decision support only)
1. Marcus should confirm that B's $4.20 is actually available.
2. Raj should consider B+D, which gives up $36K of savings in exchange for heat-day tail protection.
3. Rebecca should confirm the hedging and prudence position.
4. Quinn should audit these figures.

### Assumptions & Limitations
- All inputs are fictional or hypothetical (EFU, July) and use flat prices.
- No basis, imbalance or fuel-retention costs are included beyond the stated transport premium.
- Retail sales of 3.0M MWh are an assumption.
- Option E's index price is assumed.
- The cash timing reflects general practice, not EFU's actual contract terms.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/financial-analyst/README.md | Reviewed. The folder has no topical documents (empty index), so I answered from the brief and general expertise. |
| docs/research/florida-energy-market-research.md §7.1–7.3 | Fuel-clause true-up mechanics and hedging prudence context |
| docs/research/florida-energy-market-research.md §3.3–3.4 | Price volatility and basis context for the exposure caveats |

---

## 10. `regulatory-compliance-specialist`: Rebecca: compliance and prudence screen (model: claude-opus-5-5)

<details><summary>Delegation brief</summary>

```text
You are supporting an EnergyIQ orchestrated team analysis (blind test). Do NOT open docs/how-to-talk-to-your-experts.md (it contains an answer key). Review knowledge/regulatory-compliance-specialist/ and docs/research/florida-energy-market-research.md (especially §7) first.

CONTEXT (all HYPOTHETICAL, fictional Example Florida Utility "EFU", assume a Florida IOU recovering fuel through the FPSC Fuel and Purchased Power Cost Recovery Clause): a July heat wave raises gas burn from 3,100,000 to 3,385,000 MMBtu. 60% of normal burn is hedged at a fixed $3.30. The open 1,525,000 MMBtu would be bought at spot $4.60, giving a $2.61M overrun vs a $10.54M budget. Options being considered:
A. All spot/daily.
B. Fixed-price physical forward purchases on 1,345,000 MMBtu (HYPOTHETICAL $4.20), with the 180,000 heat increment left on daily.
C. A first-of-month index physical.
D. Call options (financial or physical) on the 180,000 heat increment.
E. A physical swing supply contract.
F. Bilateral peak power purchases (firm or non-firm) to displace gas peakers when the delivered price is below the peaker's marginal cost (~$53/MWh), keeping peakers available for reliability.
Also: firm transport shortfall of 8,000 MMBtu/d on heat days, covered via capacity release, delivered citygate supply or interruptible service.

YOUR TASK (concise, under 550 words): a compliance screen.
1. Florida PSC fuel-clause prudence: documentation needed for each option. Note the history of financial hedging scrutiny and the moratorium (Research §7.2) and that current policy must be checked (§7.3). Distinguish physical fixed-price from financial hedges and options.
2. FERC: market-manipulation rules (anti-manipulation), capacity release rules (posting, shipper-must-have-title, no buy/sell), and wholesale power purchases (affiliate rules if relevant).
3. CFTC: whether options/swaps trigger swap reporting, the end-user exception, and position limits (high level).
4. NERC: reliability standards relevant to displacing peakers with non-firm purchases (resource adequacy/operating reserves; BAL/EOP families at high level). Also emissions permits for oil switching.
5. A pass/conditional/fail table for options A–F, with the condition for each.
Do not invent docket numbers or citations. Label [VERIFIED]/[CONTEXT]/[HYPOTHETICAL]. This is not legal advice; it is decision support only. End with the knowledge documents you used.
```
</details>

**Expert response:**

**Rebecca, Regulatory & Compliance Specialist.** This compliance screen is decision support only. It is not legal advice.

**Bottom line:** Options A, B, C and E pass or pass with conditions, as long as EFU keeps decision records made at the time of the decision. D (call options) is the most exposed under the fuel clause and must be checked against the current FPSC hedging policy first. F passes only if non-firm purchases are never counted toward reserves. Baseline checked: 1,860,000 hedged + 1,525,000 open MMBtu, giving a $13.153M cost and a $2.613M overrun against $10.54M [HYPOTHETICAL, recomputed in Python].

**1. FPSC fuel clause**
- Hedging prudence is reviewed at the annual fuel hearing [VERIFIED, Research §7.1]. In 2015–2017, major Florida IOUs moved away from *financial* gas hedging, FPL agreed to a moratorium through 2020, and the PSC reviewed hedging [VERIFIED, §7.2]. The current policy must be checked in the latest docket before EFU acts [ACTION, §7.3].
- **Physical fixed-price forwards (B)** are procurement. They are judged on whether the decision was reasonable when it was made, not on hindsight [CONTEXT].
- **Financial swaps and options (D financial)** are where the past scrutiny fell. Option premiums are a certain cost, which makes them the most contestable item [CONTEXT].
- **Documents needed for every option:**
  - a decision memo written at the time
  - forecast and price quotes, ideally three or more bids
  - risk-committee approval
  - consistency with the filed risk-management or hedging plan
  - for F, logs showing each purchase price was below about $53/MWh at the time of the decision, with the avoided peaker cost calculated

**2. FERC**
- **Anti-manipulation** (FERC Order 670 rules; 18 CFR Part 1c) [CONTEXT, verify]. Risk points:
  - C: trading in bidweek in a way that could move the first-of-month index EFU is buying at.
  - D: holding positions that would gain if the index moved.
  Controls: trade surveillance, reporting to index publishers only under FERC's index policy, and likely annual Form 552 reporting [CONTEXT, counsel to confirm].
- **Capacity release** [CONTEXT]:
  - Releases must be posted on the pipeline's electronic bulletin board and follow the bidding rules unless an exemption applies (short-term or asset management arrangement).
  - The shipper must have title to the gas it moves.
  - No flipping, and no buy/sell arrangements.
  - Delivered citygate supply moves the transport risk to the seller.
  - Interruptible service is lawful, but firm shippers can bump it on heat days (§6.2) [VERIFIED].
- **Wholesale power (F):** Peninsular Florida trades power bilaterally (§7.5). If the seller is an EFU affiliate with market-based rates, the purchase likely needs prior FERC authorization and an affiliate-pricing review at the FPSC. **Counsel.**

**3. CFTC** [CONTEXT, counsel to confirm]
- Physical forwards meant for delivery (B, C, E) fall under the forward-contract exclusion, so they are not swaps.
- Physical calls (D) may qualify for the trade-option exemption, which carries reduced obligations.
- Financial calls and swaps are swaps:
  - EFU can likely use the end-user exception from clearing, which requires board approval and an election.
  - The swap dealer usually does the reporting, but EFU still needs a Legal Entity Identifier and must keep records.
- Position limits: 180,000 MMBtu is about 18 Henry Hub-equivalent contracts, which is immaterial. Hedges that qualify as bona fide hedges are exempt.

**4. NERC and environmental** [CONTEXT]
- Non-firm imports can be curtailed. They must not count toward contingency reserves (BAL-002) or EOP-011 emergency plans. Keep peakers committed or quickly available.
- EOP-012 covers cold weather, so it has little bearing on July.
- If units switch to oil, check Title V and air-permit limits on hours, opacity and sulfur. Coordinate with the generation-dispatch-analyst.

**5. Screen**

| Option | Rating | Condition |
|---|---|---|
| A. Spot/daily | Pass, conditional | Record why staying unhedged was a choice and not inaction. Note that the $2.61M overrun is exposed in the prudence review. |
| B. Fixed forward | Pass, conditional | Competitive bids, a decision memo, credit approval, and fit with the filed hedging plan |
| C. First-of-month index | Pass, conditional | No bidweek trading that could affect the index; surveillance in place |
| D. Calls | Conditional, Amber | Confirm current FPSC policy on financial instruments. Physical calls are preferred. Financial calls need the end-user election and records. **Counsel.** |
| E. Swing contract | Pass, conditional | Show the swing premium is reasonable compared with alternatives; NAESB terms; legal review |
| F. Power purchases | Conditional | Non-firm purchases are not counted as reserves; peakers stay available; affiliate review; price logs |
| Transport shortfall | Conditional | Capacity release posted correctly with title held by the shipper; interruptible service backed by a reliability plan |

**Next steps:** Counsel should confirm the current FPSC hedging docket position, the CFTC classification of D, and any affiliate issues on F before anything is executed.

**Assumptions and limitations:** All EFU figures are hypothetical. Rule citations are general; I cited no docket numbers. The current FPSC policy has not been verified.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/regulatory-compliance-specialist/README.md | Reviewed. The folder has no substantive documents yet (empty index), so I answered from general expertise. |
| docs/research/florida-energy-market-research.md §5.5, §6.2, §7.1–7.6 | Fuel-clause prudence, the hedging moratorium, policy-check action, bilateral market, EOP-012, firm vs interruptible priority |

---

## 11. `emt-director`: Diane: executive strategy framing (model: claude-opus-5-5)

<details><summary>Delegation brief</summary>

```text
You are supporting an EnergyIQ orchestrated team analysis (blind test). Do NOT open docs/how-to-talk-to-your-experts.md (it contains an answer key). Review knowledge/emt-director/ and docs/research/florida-energy-market-research.md first.

CONTEXT (all HYPOTHETICAL, fictional Example Florida Utility "EFU", July). Team findings so far:
- Weather (Wes): 10-day heat wave, 97–99°F, CDD about +31% vs normal. 25–30% chance it extends to 12–14 days. 5–10% chance of a coincident tropical system.
- Load (Nora): burn 3,385,000 vs 3,100,000 normal (+285,000, +9.19%). Peak day 118,000 MMBtu/d. Range 3,283,000 (mild) to 3,455,000 (stronger uplift).
- Cost (orchestrator): hedged 1,860,000 @ $3.30 = $6,138,000; open 1,525,000 @ spot $4.60 = $7,015,000; total $13,153,000 vs budget $10,540,000. Overrun $2,613,000 (+24.8%). Blended $3.886/MMBtu. Hedge ratio falls to 54.9% of forecast burn.
- Gas options (Marcus, HYPOTHETICAL prices): B = fixed $4.20 on the predictable 1,345,000 + the 180,000 heat increment on daily. Modeled saving $538,000 and spot sensitivity cut from $1.525M to $0.18M per $1. C index saves $336k. D call on the heat increment costs $36k premium (insurance). B+D saves $502k.
- Transport (Gabriel): assumed firm 110,000 MMBtu/d leaves 8,000 MMBtu/d short on heat days (80,000 total). Cover via released capacity or citygate supply; interruptible is bump-prone.
- Power (Priya/Derek): peaker marginal cost about $53.30–$54.30/MWh at $4.60 gas (10,500 Btu/kWh, VOM $5–6). Purchases beat peakers only if bilateral is below about $48/MWh. Heat-wave bilateral prices are likely $90+. Total peaker fuel at stake over 10 days is only about $0.25–0.32M.
- Reliability (Sam): purchases should supplement peakers, not replace them. Firm only for reliability. Watch/Warning/Emergency triggers.

YOUR TASK (concise, under 500 words): as Director, frame the decision for leadership.
1. Your recommended strategy for the open position and the power question, consistent with a cost-minimizing but reliability-first risk appetite.
2. The decision rights: what you approve vs what goes to the risk committee or the CFO (illustrative, HYPOTHETICAL authority levels).
3. The three to five decisions needed this week, each with an owner and timing.
4. Your view of the trade-off between locking a fixed price above budget and staying exposed, and what you'd tell the CFO about the $2.6M overrun (fuel-clause pass-through context).
Label [VERIFIED]/[CONTEXT]/[HYPOTHETICAL]. Decision support only. End with the knowledge documents you used.
```
</details>

**Expert response:**

Diane, Director of Energy Marketing & Trading.

**Bottom line:** I recommend Option B+D: fix the predictable 1,345,000 MMBtu now, buy the 180,000 heat increment daily, and put a call cap on it. On the scenario's prices that's a modeled saving of $502k and an expected overrun of $2.11M instead of $2.61M. Our exposure to a $1 move in spot gas drops from $1.525M to $0.18M. Keep the peakers as the primary power supply. Buy firm power only if reliability needs it [HYPOTHETICAL].

**1. Strategy**
- **Gas.** B+D costs $36k more than B alone. I'd pay it because the heat wave has a 25–30% chance of running 12–14 days. Fixed cover would reach 94.7% of the 3,385,000 forecast and 97.6% of the 3,283,000 mild case, so we stay under 100% and aren't over-hedged.
- **Transport.** Cover the 8,000 MMBtu/d shortfall on heat days with released firm capacity or citygate supply. Do not rely on interruptible, because it can be bumped [VERIFIED, Research §6.2].
- **Power.** Peakers run at about $53–54/MWh. Heat-wave bilateral power is likely $90+. We buy only if offers come in below about $48/MWh, or for reliability under Sam's Watch/Warning/Emergency triggers. Only about $0.3M of peaker fuel is at stake, which is not worth trading reliability for.

**2. Decision rights (illustrative)** [HYPOTHETICAL]
| Item | Approver |
|---|---|
| Fixed-price physical within policy hedge band, under 2M MMBtu and under $10M notional | Director (me) |
| Hedge ratio above policy band, or any financial option or swap | Risk committee. A Florida financial-hedging policy check is required [VERIFIED, Research §7.2–7.3] |
| Forecast change above $2M, or a new counterparty credit line | CFO |
| Emergency firm power for reliability | System operations, with notice to the Director |

**3. Decisions this week**
| # | Decision | Owner | Timing |
|---|---|---|---|
| 1 | Fix the 1,345,000 MMBtu after a forward-curve and counterparty credit check | Marcus; I approve | Day 1 |
| 2 | Approve the call on 180,000 MMBtu, and confirm that options are allowed in the fuel-clause hedging plan | Risk committee, with Rebecca | Day 1–2 |
| 3 | Secure 8,000 MMBtu/d of firm or citygate supply for heat days | Gabriel and Carlos | Day 2 |
| 4 | Set the power buy rule (under $48/MWh, or reliability triggers) and keep peakers committed | Priya, Derek, Sam | Day 1, reviewed daily |
| 5 | Revise the July forecast and write a contemporaneous prudence memo | Fiona, Rebecca | Day 3 |

**4. Trade-off and the CFO message**
- **What fixing above budget buys.** Fixing at $4.20, which is above the $3.40 budget price, is buying certainty, not a bet on the market. If spot falls $1, fixing costs us $807k in hindsight. If spot rises $1 and we stay open, we pay $1.345M more. Our objective is price stability for customers, so we judge the hedge on what we knew when we placed it, not on hindsight [CONTEXT].
- **To the CFO.** The $2.613M overrun splits into a $969k volume effect (heat-driven burn × $3.40) and a $1.644M price effect. Prudently incurred fuel costs are generally recoverable through the FPSC fuel clause [VERIFIED, Research §7.1]. So this is mainly a cash timing problem (recovered later through the true-up) and a customer-bill issue, not a hit to earnings. The real risk is a prudence finding, which is why the decision memo and policy compliance matter more than the extra $36k.

**Assumptions & Limitations**
- All prices and volumes are the team's hypothetical inputs. The savings are modeled outcomes, not guaranteed results.
- The tropical-system tail (5–10% chance) could cut load. Sell-back exposure goes to Sam and Marcus.
- Arithmetic checked in Python. It should still go to calculation-auditor before release.
- Current FPSC hedging policy and mid-course-correction thresholds are not verified. Rebecca needs to confirm them.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/emt-director/README.md | Checked the inventory. There are no substantive documents, so I answered from general expertise. |
| docs/research/florida-energy-market-research.md §6.2, §7.1–7.3 | Interruptible bump risk, fuel-clause recovery and prudence review, history of financial-hedging scrutiny |

---

## 12. `calculation-auditor`: Quinn: audit all final numbers (model: claude-haiku-5-5)

<details><summary>Delegation brief</summary>

```text
You are the calculation auditor for an EnergyIQ orchestrated analysis (blind test). Do NOT open docs/how-to-talk-to-your-experts.md (it contains an answer key). Briefly check knowledge/calculation-auditor/ first. Independently recompute EVERY item below with Python (python3 -c). Return a table: # | Item | Claimed | Recomputed | PASS/FAIL | Note. Flag any rounding issues. Be concise.

INPUTS (HYPOTHETICAL): normal burn 100,000 MMBtu/d × 31 d; heat wave 10 d at +18%; other 21 d at +5%; budget $3.40 on normal burn; hedge 60% of NORMAL burn fixed at $3.30; unhedged at spot $4.60.

CLAIMS:
1. Normal burn 3,100,000; heat-day burn 1,180,000 (118,000/d); other days 2,205,000; total 3,385,000; increment +285,000 = +9.19%.
2. Hedged 1,860,000 × $3.30 = $6,138,000; open 1,525,000 × $4.60 = $7,015,000; total $13,153,000; blended $3.8857/MMBtu.
3. Budget $10,540,000; overrun $2,613,000 = +24.79%.
4. Volume effect 285,000 × 3.40 = $969,000; price effect 3,385,000 × (3.8857 − 3.40) = $1,644,000; they sum to $2,613,000.
5. Normal weather at actual prices: 1,860,000 × 3.30 + 1,240,000 × 4.60 = $11,842,000 (+$1,302,000 vs budget). Heat-wave increment $1,311,000 = heat days 180,000 × 4.60 = $828,000 + shoulder 105,000 × 4.60 = $483,000.
6. Hedge ratio on forecast burn 54.9%.
7. Load sensitivities: 14-day wave = 14×118,000 + 17×105,000 = 3,437,000; +25% heat uplift = 3,455,000; mild (+12%/+3%) = 3,283,000. Meteorologist low case (10 d +10%, 21 d +3%) = 3,264,300 (+5.3%). High case 14×122,000 + 17×107,000 = 3,527,000 (+13.8%).
8. Weather CDD (base 65): 91/74 → 17.5; 98/78 → 23.0 (+31.4%); 97/76 → 21.5 (+23%); 99/80 → 24.5 (+40%).
9. Options for open position (total = 6,138,000 + open cost):
 A all spot: open $7,015,000, total $13,153,000.
 B 1,345,000 @ $4.20 + 180,000 @ $4.60: open $6,477,000, total $12,615,000, saves $538,000, overrun $2,075,000.
 C 1,345,000 @ $4.35 + 180,000 @ $4.60: open $6,678,750, saves $336,250.
 D all spot + $0.20 premium on 180,000: total $13,189,000, saves −$36,000.
 E (swing at daily index $4.60 + $0.10 on 180,000): total $13,171,000, saves −$18,000. Alternative (index = FOM $4.35 → $4.45): open $6,988,000, saves $27,000.
 B+D: total $12,651,000, saves $502,000.
10. Sensitivity: A $152,500 per $0.10, $762,500 per $0.50, $1,525,000 per $1; B $18,000 / $90,000 / $180,000.
11. Stress: B − A = 1,345,000 × (4.20 − S): at S=3.60 +$807,000; 5.60 −$1,883,000; 7.00 −$3,766,000. A at S=7.00 and V=3,527,000 = $17.81M; B at the same = $14.04M where B = 6,138,000 + 5,649,000 + (V − 3,205,000)×S.
12. CaR95 = 1.645 × 4.60 × σ × √21 × open vol: A (σ 4%) ≈ $2.12M; B (180,000) ≈ $0.25M; A (σ 3%) ≈ $1.59M.
13. Hedge ratio for B: (1,860,000+1,345,000)/3,385,000 = 94.7%; vs normal 103.4%. Max new fixed within 80% band = 0.8×3,385,000 − 1,860,000 = 848,000; on low case 751,440.
14. MTM at spot $3.60: existing hedge (3.60−3.30)×1,860,000 = +$558,000; B fixed (3.60−4.20)×1,345,000 = −$807,000; net −$249,000. Now at $4.60: +$2,418,000 and +$538,000, net +$2,956,000.
15. Recommended Option R: fix 750,000 @ $4.20; physical call on 180,000 (strike $4.80, premium $0.20 = $36,000); remaining 595,000 daily at spot. At S=$4.60: total $12,889,000, saves $264,000 vs A, overrun $2,349,000. At S=3.60: R $12,114,000 vs A $11,628,000 (−$486,000). At S=5.60: R $13,520,000 vs A $14,678,000 (+$1,158,000). At S=7.00: R $14,353,000 vs A $16,813,000 (+$2,460,000). (Heat-increment cost = 180,000 × min(S, 4.80).) Hedge ratio (1,860,000+750,000)/3,385,000 = 77.1%; on low case 3,264,300 = 80.0%; on normal 84.2%.
16. Peaker cost: 10.5 × 4.60 + 5 = $53.30/MWh (with VOM $6 = $54.30; HR 9,500 → $49.70; 12,000 → $61.20 at VOM $6). Hot-day derate HR ×1.03 → $55.75 (VOM $6). Break-even bilateral P = (53.30 − 4.00)/1.03 = $47.86; at gas $3.60 → $37.67; at $5.60 → $58.06.
17. Power block 6,000 MWh, delivered = P×1.03 + 4, saving vs $53.30: P=45 +$17,700; 60 −$75,000; 90 −$260,400; 150 −$631,200; 250 −$1,249,200. Gas avoided 6,000 × 10.5 = 63,000 MMBtu = $289,800; plus VOM $30,000 = $319,800.
18. Derek: peaker share 30% of 18,000 = 5,400 MMBtu/d → 514.3 MWh/d at 10.5; 10-day 5,143 MWh; fuel 5,400×10×4.60 = $248,400; whole heat increment 180,000×4.60 = $828,000.
19. Transport: firm 110,000 vs 118,000 → short 8,000/d × 10 = 80,000 MMBtu; premium $0.25–$1.00 → $20,000–$80,000; firm load factor heat day 107.3%, other days 95.5%.
20. Customer impact on 3,000,000 MWh: A $2,613,000 → $0.871/MWh = $0.87 per 1,000 kWh; B $2,075,000 → $0.692/MWh; R $2,349,000 → $0.783/MWh.

Return the table and an overall verdict. Decision support only.
```
</details>

**Expert response:**

Quinn, Calculation & Model QA Auditor.

**Bottom line:** Every item was recomputed from the raw inputs. Two sub-claims FAIL, both in the weather-sensitivity chain: item 7d (met-low case) and item 13b (low-case headroom). Everything else reproduces. Several items reproduce only under a stated definition, and three cost or customer figures rest on unlabeled or unlinked assumptions. Overall: conditional pass, not ready to publish until the two corrections are made and the flagged assumptions are labeled.

**Why it matters:** The met-low error is small in dollars (1,300 MMBtu), but it moves the low-case hedge-ceiling headroom in item 13b by $1,040, and option R's 80% ceiling test has only 0.01 points of margin.

## Verification table

Inputs: normal burn 100,000 MMBtu/d × 31 d; heat wave 10 d at +18%; other 21 d at +5%; budget $3.40; hedge 1,860,000 MMBtu at $3.30; open volume at spot $4.60. Sign convention: savings positive = favorable; B−A positive = B costs more.

| # | Item | Claimed | Recomputed | PASS/FAIL | Note |
|---|---|---|---|---|---|
| 1 | Burn volumes, increment | 3,100,000 / 1,180,000 / 2,205,000 / 3,385,000; +285,000 = +9.19% | Same; +9.1935% | PASS | |
| 2 | Hedged, open, total, blended | 6,138,000; 7,015,000; 13,153,000; $3.8857 | Same; blended 3.885672 | PASS | Rounds correctly |
| 3 | Budget, overrun | 10,540,000; 2,613,000; +24.79% | Same; 24.791% | PASS | |
| 4 | Volume + price split | 969,000 + 1,644,000 = 2,613,000 | 969,000 + 1,644,000 = 2,613,000 | PASS | Using rounded $3.8857 gives 1,644,095; use exact |
| 5 | Normal weather at actual prices; heat increment | 11,842,000 (+1,302,000); 1,311,000 | Same | PASS | 11,842,000 + 1,311,000 = 13,153,000 |
| 6 | Hedge ratio on forecast burn | 54.9% | 54.95% | PASS | |
| 7a | 14-day wave | 3,437,000 | 3,437,000 | PASS | Uses 14/17 day split; base case uses 10/21 |
| 7b | +25% heat uplift | 3,455,000 | 3,455,000 | PASS* | Reproduces only as 10 d at 125,000 + 21 d at 105,000. Definition not stated |
| 7c | Mild (+12% / +3%) | 3,283,000 | 3,283,000 | PASS* | 10 d at 112,000 + 21 d at 103,000 |
| 7d | Met low (+10% / +3%) | 3,264,300 (+5.3%) | **3,263,000 (+5.26%)** | **FAIL** | Off by 1,300. 10×110,000 + 21×103,000 |
| 7e | High case | 3,527,000 (+13.8%) | 3,527,000 (+13.77%) | PASS | |
| 8 | CDD (base 65), 4 cases | 17.5; 23.0 (+31.4%); 21.5 (+23%); 24.5 (+40%) | 17.5; 23.0 (+31.43%); 21.5 (+22.86%); 24.5 (+40.0%) | PASS | 97/76 rounds to 22.9%, so "+23%" is loose. CDD uses daily mean temperature |
| 9 | Options A–E, E-alt, B+D | A 13,153,000; B 12,615,000 (+538,000); C open 6,678,750 (+336,250); D 13,189,000 (−36,000); E 13,171,000 (−18,000); E-alt open 6,988,000 (+27,000); B+D 12,651,000 (+502,000) | All reproduce | PASS* | E-alt prices bulk at $4.60 and swing at FOM $4.35+0.10. The FOM premise is unsourced [HYPOTHETICAL] |
| 10 | Sensitivities | A: 152,500 / 762,500 / 1,525,000; B: 18,000 / 90,000 / 180,000 | Same | PASS | |
| 11 | Stress B−A; A and B at S=7.00, V=3.527M | +807,000; −1,883,000; −3,766,000; A 17.81M; B 14.04M | Same (+807,000; −1,883,000; −3,766,000; 17,807,000; 14,041,000) | PASS | |
| 12 | CaR95 (1.645 × 4.60 × σ × √21 × open vol) | A σ4%: 2.12M; B: 0.25M; A σ3%: 1.59M | 2.115M (rounds to 2.12); 0.250M; 1.586M (1.59) | PASS | A σ4% sits at the rounding edge. Parametric, normal approximation |
| 13a | B hedge ratio, normal | 94.7%; 103.4% | 94.68%; 103.39% | PASS | |
| 13b | Max new fixed within 80% band; low case | 848,000; **751,440** | 848,000; **750,400** | **FAIL** | 751,440 uses the wrong low-case volume (3,264,300). Correct: 0.8 × 3,263,000 − 1,860,000 |
| 14 | MTM at $3.60 / $4.60 | −249,000 net; +2,956,000 net | Same | PASS | |
| 15 | Option R costs and ratios | At 4.60: 12,889,000 (saves 264,000; overrun 2,349,000). At 3.60: 12,114,000 (−486,000). At 5.60: 13,520,000 (+1,158,000). At 7.00: 14,353,000 (+2,460,000). Hedge 77.1%; low 80.0%; normal 84.2% | Same. Low case 79.99% | PASS | Low case is 0.01 pts under the 80% ceiling |
| 16 | Peaker cost and break-even | 53.30 (+$5 adder); 54.30 (VOM $6); 49.70; 61.20; 55.75; break-even 47.86 / 37.67 / 58.06 | Same | PASS* | The $5 adder is unlabeled. The 53.30 headline is not the VOM $6 basis |
| 17 | Bilateral block, 6,000 MWh | +17,700; −75,000; −260,400; −631,200; −1,249,200; gas 289,800; plus VOM 30,000 = 319,800 | Same arithmetic | PASS* | VOM $30,000 implies $5/MWh, which conflicts with $6 in item 16 (would be 36,000 and 325,800). Delivered adder $4 and 3% derate unsourced [HYPOTHETICAL] |
| 18 | Derek peaker and fuel | 5,400 MMBtu/d; 514.3 MWh/d; 5,143 MWh (10 d); fuel 248,400; whole increment 828,000 | Same | PASS | |
| 19 | Transport shortfall | 80,000 MMBtu; premium 20,000–80,000; LF 107.3% heat, 95.5% other | 80,000; 20,000–80,000; 107.27%; 95.45% | PASS | |
| 20 | Customer impact per MWh (3,000,000 MWh) | 0.871; 0.692; 0.783 | 0.8710; 0.6917; 0.7833 | PASS* | Arithmetic correct. The 3,000,000 MWh is not linked to the 3,385,000 MMBtu burn. At 10.5 MMBtu/MWh that burn is about 322,000 MWh |

## Corrections
- **7d:** 3,263,000 MMBtu (+5.26%), not 3,264,300.
- **13b:** 750,400 MMBtu, not 751,440.
- **Downstream:** Option R's low-case hedge ratio is 79.99%, which is inside the 80% ceiling. Item 15 still reads "80.0%", which hides the margin.

## Flags for the team (not arithmetic errors)
1. **Day splits differ across cases** (14/17 vs 10/21). Label each scenario's split.
2. **Peaker adder:** $5 in the headline and break-even versus VOM $6 in item 16 and the 325,800 variant in item 17. Pick one and label it.
3. **Customer MWh basis (item 20):** 3,000,000 MWh does not reconcile to the gas burn in the model. Reconcile before publishing per-MWh impacts.
4. **E-alt premise:** the FOM-versus-daily-index premise needs a source.

## Options
- Publish after correcting 7d and 13b, and labeling the assumptions in flags 1–4.
- Or hold item 20 and the option-R cost table until the MWh basis is reconciled.

## Recommendation and next steps
Correct 7d and 13b, then re-run items 13b and 15 with the corrected low case. Decision support only. Human decision-makers should decide how to treat the flagged assumptions. Route the MWh reconciliation to the load-forecasting-analyst and generation-dispatch-analyst, and the FOM premise to the energy-market-analyst. Recommend involving the orchestrator for consolidation.

## Assumptions & Limitations
- All inputs are hypothetical, as stated in the request. No market data was used.
- CaR is a parametric 1.645σ normal approximation with √21 scaling. It assumes σ is a daily return volatility.
- CDD uses daily mean temperature, not an hourly method.
- Rounding is shown to the displayed precision. Exact values are used for totals.
- Sign conventions are stated above.

## Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/calculation-auditor/README.md | Read. Confirmed the labeling convention and that the folder has no indexed reference values, so no conversion or log data was used |
| Glob knowledge/calculation-auditor/**/* | Inventory. Only README.md exists |
| docs/research/README.md | Read the index only. No research file was opened because all inputs are hypothetical |
| Preloaded skills: calculation-verification, energy-units-conversions, procurement-strategy-comparison, facts-vs-assumptions-citation, executive-communication, knowledge-base-review | Procedure for recomputation, heat-rate formula (MMBtu/MWh = Btu/kWh ÷ 1,000), PASS/FAIL format, and labeling |

I did not open docs/how-to-talk-to-your-experts.md, as instructed.

---

## 13. `calculation-auditor`: Quinn: re-audit corrected items (model: claude-haiku-5-5)

<details><summary>Delegation brief</summary>

```text
Calculation auditor re-check (EnergyIQ blind test; do NOT open docs/how-to-talk-to-your-experts.md). Recompute with Python and return a short PASS/FAIL table only.
1. Met low case: 10×110,000 + 21×103,000 = 3,263,000 MMBtu = +5.26% vs 3,100,000.
2. Max new fixed within an 80% band on the low case: 0.8×3,263,000 − 1,860,000 = 750,400.
3. Option R hedge ratio on the low case: (1,860,000 + 750,000)/3,263,000 = 79.99%.
4. Re-based customer impact (HYPOTHETICAL): gas generation = 3,385,000 MMBtu ÷ 7.5 MMBtu/MWh fleet-average gas heat rate = 451,333 MWh. If gas = 75% of energy, total July sales ≈ 601,778 MWh, rounded to 600,000 MWh. Overrun per MWh on 600,000 MWh: A $2,613,000 → $4.355/MWh ($4.36 per 1,000 kWh); R $2,349,000 → $3.915; B $2,075,000 → $3.458.
5. Option R heat increment under a hot-day spike: at S = $7.00 the call caps 180,000 MMBtu at $4.80. Saving on the call leg vs spot = 180,000 × (7.00 − 4.80) − 36,000 = $360,000.
6. Peaker standardization: headline $53.30/MWh = 10.5 × 4.60 + $5 VOM; sensitivity $54.30 at $6 VOM. Gas-avoided value for the 6,000 MWh block at $6 VOM = 289,800 + 36,000 = $325,800.
```
</details>

**Expert response:**

Quinn, Calculation & Model QA Auditor. Recomputed from the inputs in your request with Python. Result: 9 of 11 checks pass; one label is wrong and one set of dollar overruns cannot be checked from the inputs given. I did not open `docs/how-to-talk-to-your-experts.md`.

**Bottom line:** Arithmetic holds for items 1 to 3 and 5, and for the per-MWh and peaker figures in 4 and 6. Correct the "gas-avoided" label in item 6, and supply the price inputs behind the item 4 dollar overruns before they are published.

| # | Item | Claimed | Recomputed | Status |
|---|---|---|---|---|
| 1 | Met low case | 3,263,000 MMBtu, +5.26% | 3,263,000; +5.26% | PASS |
| 2 | Max new fixed (80% band) | 750,400 | 750,400 | PASS |
| 3 | Option R hedge ratio | 79.99% | 79.9877% | PASS |
| 4a | Gas generation / total July sales | 451,333 MWh / ~600,000 MWh | 451,333 MWh / 601,778 MWh | PASS (rounding, see note) |
| 4b | Overrun per MWh, A | $4.36 | $4.355 (4.3421 unrounded) | PASS (rounding, see note) |
| 4c | Overrun per MWh, R | $3.915 | $3.915 (3.9034 unrounded) | PASS (rounding, see note) |
| 4d | Overrun per MWh, B | $3.458 | $3.4583 (3.4481 unrounded) | PASS (rounding, see note) |
| 4e | Dollar overruns A / R / B | $2,613,000 / $2,349,000 / $2,075,000 | Not derivable from supplied inputs | UNVERIFIED (price inputs not supplied) |
| 5 | Option R call-leg saving at $7.00 | $360,000 | $360,000 | PASS |
| 6a | Peaker headline / sensitivity | $53.30 / $54.30 per MWh | $53.30 / $54.30 | PASS |
| 6b | 6,000 MWh block, $6 VOM | "Gas-avoided" $325,800 | Total avoided (fuel + VOM) = $325,800; fuel only = $289,800 | FAIL (label) |

**Corrections and notes**
- **4a to 4d:** Rounding the 601,778 MWh total to 600,000 MWh is a 0.3% change. Unrounded, the per-MWh overruns are A $4.342, R $3.903, B $3.448. Either show the unrounded values or state the rounding.
- **4e:** The overrun dollars cannot be reproduced without the underlying price and volume inputs. Do not publish them until they are supplied and recomputed.
- **6b:** The $325,800 includes $36,000 of variable O&M (6,000 MWh × $6). Relabel it "avoided fuel + VOM". Fuel-only avoided cost is $289,800.

**Assumptions & Limitations**
- Item 4: 3,385,000 MMBtu, 7.5 MMBtu/MWh fleet heat rate and 75% gas share are [HYPOTHETICAL] inputs from the request. They are not verified against any utility or public data.
- Item 5: The $36,000 call cost is implied as $0.20/MMBtu on 180,000 MMBtu. The request does not state the premium. Net saving is $360,000 only if that premium applies.
- Item 6: VOM of $5 and $6/MWh and heat rate 10.5 and $4.60 gas price are taken as given. No source was checked.
- Rounding: half-up to two or three decimals as shown.
- Checks are arithmetic only. They do not validate the modeling assumptions.

**Knowledge documents used**

| Document | How it was used |
|---|---|
| knowledge/calculation-auditor/README.md | Read. Folder has no indexed documents. Applied its label convention ([HYPOTHETICAL] for modeling inputs) and its filing rules. |
| docs/research/README.md | Read. Confirmed the research index and labeling convention. |
| docs/research/florida-energy-market-research.md | Searched only (heat rate, Mcf, MMBtu/MWh, peaker, VOM). No matching content, so no facts were used. |

---
