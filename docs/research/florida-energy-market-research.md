# Florida Energy Market Research Base

> **Purpose.** Public-source industry research that grounds the EnergyIQ expert team.
> **Compiled:** December 2026 (Step 4). **Status of the repository at that time:** the repository held only a `README.md`; the `docs/` research referenced in the project brief was **not present**, so this research base was created to replace it. Add any earlier research files you have to this folder and register them in [`README.md`](README.md).
>
> **How to read this document.** Every statement is labeled:
> - **[VERIFIED]**: taken from a cited public source (government agency, regulator, or reliability organization). Re-check the source before using a figure in a filing or a board deck, because agencies revise data.
> - **[CONTEXT]**: widely known industry practice, stated without a single source. Treat it as background, not as a statistic.
> - **[HYPOTHETICAL]**: an assumption made for modeling. Never present it as fact.

---

## 1. Florida's power-generation fuel mix

| # | Finding | Label | Source |
|---|---|---|---|
| 1.1 | Natural gas supplied about **75%** of Florida's total net electricity generation in 2024; nuclear about 11%; renewables and coal supplied nearly all of the rest. | VERIFIED | [EIA Florida State Profile](https://www.eia.gov/state/?sid=FL); [EIA Florida Electricity Profile](https://www.eia.gov/electricity/state/florida/) |
| 1.2 | Florida's 2024 total net generation was about **266.1 million MWh**, second-highest of any state. | VERIFIED | [EIA Florida Electricity Profile](https://www.eia.gov/electricity/state/florida/) |
| 1.3 | Florida's gas share of generation reached 75% by 2022 and has held near that level since. | VERIFIED | [EIA Today in Energy, Florida](https://www.eia.gov/todayinenergy/detail.php?id=60221) |
| 1.4 | More than 85% of the natural gas consumed in Florida is used for electricity generation. | VERIFIED | [EIA Today in Energy #31972](https://www.eia.gov/todayinenergy/detail.php?id=31972) |

**Why it matters to EnergyIQ.** A Florida utility's fuel bill is mostly a natural gas bill. Gas price, gas deliverability and weather-driven gas burn are the main drivers of fuel cost and customer bills.

## 2. Natural gas supply and pipeline infrastructure

| # | Finding | Label | Source |
|---|---|---|---|
| 2.1 | Florida has very little natural gas storage and limited in-state production. Historically that has left it dependent on two main interstate pipelines: **Florida Gas Transmission (FGT)** and the **Gulfstream Natural Gas System**. | VERIFIED | [EIA Today in Energy #2850](https://www.eia.gov/todayinenergy/detail.php?id=2850); [EIA #1530](https://www.eia.gov/todayinenergy/detail.php?id=1530) |
| 2.2 | FGT's Phase VIII expansion, in service April 2011, added 0.82 Bcf/d of design capacity and raised peak capacity into Florida by more than 20%. | VERIFIED | [EIA Today in Energy #1530](https://www.eia.gov/todayinenergy/detail.php?id=1530) |
| 2.3 | **Sabal Trail** (515 miles, Transco interconnect in Tallapoosa County, AL, to the Central Florida Hub in Osceola County, FL) entered service in 2017 as part of the Southeast Market Pipelines. **Florida Southeast Connection** can deliver 640 MMcf/d to Indiantown in South Florida. | VERIFIED | [EIA Today in Energy #31972](https://www.eia.gov/todayinenergy/detail.php?id=31972) |
| 2.4 | Pipelines into Florida have historically run near capacity (for example, an average of 86% utilization during one 2011 period). | VERIFIED (historical) | [EIA Today in Energy #2850](https://www.eia.gov/todayinenergy/detail.php?id=2850) |
| 2.5 | Gas-fired fleets in the state commonly maintain dual-fuel (distillate oil) capability as a backup to pipeline gas. | CONTEXT | Industry practice. Verify unit-level capability in each utility's Ten-Year Site Plan filed with the Florida PSC. |

**Why it matters.** Pipeline deliverability, not just price, is a primary procurement risk. Firm transportation, backup fuel and nomination timing are as important as the commodity purchase.

## 3. Natural gas prices and volatility

| # | Finding | Label | Source |
|---|---|---|---|
| 3.1 | The Henry Hub spot price averaged about **$2.2/MMBtu in 2024** ($2.21–$2.22 across two EIA articles), the lowest annual average on record in inflation-adjusted terms. It was 16% below 2023 and 68% below 2022, the largest two-year decline on record. | VERIFIED | [EIA Today in Energy #64184](https://www.eia.gov/todayinenergy/detail.php?id=64184); [EIA #64445](https://www.eia.gov/todayinenergy/detail.php?id=64445) |
| 3.2 | The Henry Hub average for 2025 was about **$3.52/MMBtu**, up 56% from 2024. | VERIFIED | [EIA Today in Energy #66984](https://www.eia.gov/todayinenergy/detail.php?id=66984) |
| 3.3 | EIA's 2026 Short-Term Energy Outlook forecasts for 2026 Henry Hub moved substantially from edition to edition: about $3.50 (Jan), $4.30 (Feb), $3.76 (Mar), and a 3Q26 forecast cut to about $2.87 in August 2026. | VERIFIED | [EIA STEO](https://www.eia.gov/outlooks/steo/); [EIA Today in Energy #67004](https://www.eia.gov/todayinenergy/detail.php?id=67004) |
| 3.4 | Florida delivered gas prices include pipeline transportation and basis on top of Henry Hub, so they differ from the Henry Hub benchmark. | CONTEXT | Check market-area index publications (for example, FGT Zone 3 and Florida citygate indices) before modeling. |

**Why it matters.** Even official forecasts swing by **±20%** within months (3.3). A single-point fuel budget is fragile, which is the core case for scenario modeling and a structured hedge/procurement mix.

## 4. Weather and demand

| # | Finding | Label | Source |
|---|---|---|---|
| 4.1 | U.S. natural gas consumption for power reached the highest summer levels ever recorded in July–August 2024, driven by air-conditioning load. | VERIFIED | [EIA Today in Energy #64845](https://www.eia.gov/todayinenergy/detail.php?id=64845) |
| 4.2 | The electric power sector consumed about 41% of U.S. natural gas in 2024. | VERIFIED | [EIA Today in Energy #64845](https://www.eia.gov/todayinenergy/detail.php?id=64845) |
| 4.3 | Summer 2025 had 73 fewer U.S. cooling degree days (May–Aug) than 2024. EIA's May 2026 STEO projects summer 2027 power-sector gas use of 46.1 Bcf/d, 3% above the 2024 record. | VERIFIED | [EIA Today in Energy #67365](https://www.eia.gov/todayinenergy/detail.php?id=67365) |
| 4.4 | NERC's 2025 Summer Reliability Assessment projected aggregate peak demand growth of about 10 GW across its assessment areas, more than double the prior year's increase. FERC publishes an annual summer assessment. | VERIFIED | [NERC 2025 SRA announcement](https://www.nerc.com/news/Headlines%20DL/05142025%20SRA%20Announcement%20Final.pdf); [FERC 2025 Summer Assessment](https://www.ferc.gov/news-events/news/ferc-releases-2025-summer-assessment) |
| 4.5 | FRCC publishes a Regional Load & Resource Plan with Florida summer peak history and forecasts. It is filed with the Florida PSC alongside utility Ten-Year Site Plans. | VERIFIED (document exists) | [FRCC 2025 RLRP (FPSC)](https://floridapsc.com/pscfiles/website-files/PDF/Utilities/Electricgas/TenYearSitePlans/2025/FRCC_RLRP.pdf) |

## 5. Hurricanes and supply reliability

| # | Finding | Label | Source |
|---|---|---|---|
| 5.1 | Hurricane Ian (2022) left more than **2.6 million** Florida customers without power, some for over two weeks. DOE situation reports cite a peak near 2.7 million. | VERIFIED | [EIA Today in Energy #61303](https://www.eia.gov/todayinenergy/detail.php?id=61303); [DOE Ian Situation Update](https://www.energy.gov/sites/default/files/2022-10/TLP-CLEAR_Ian_DOE%20Situation%20Update_21-Final%20%281%29.pdf) |
| 5.2 | Florida customers averaged 19.1 hours of interrupted power in 2022, among the highest in the U.S. | VERIFIED | [EIA Today in Energy #61303](https://www.eia.gov/todayinenergy/detail.php?id=61303) |
| 5.3 | Gulf of Mexico hurricanes can shut in offshore production and disrupt Gulf Coast processing. A Florida landfall can **reduce** power demand (outages) while damaging delivery infrastructure, so the price effects can run in either direction. | CONTEXT | S&P Global reporting on Ian noted weaker prices as demand fell ([S&P Global, Sept 29 2022](https://www.spglobal.com/commodityinsights/en/market-insights/latest-news/natural-gas/092922-hurricane-ian-cuts-service-to-24-million-power-gas-flows-drop-prices-weaken)) |
| 5.4 | Winter Storm Elliott (Dec 2022): unplanned generation outages peaked at **90,500 MW**. Natural gas fuel-supply issues accounted for about **20%** of unplanned outages, derates and failures to start. FERC/NERC recommendations covered gas-electric coordination. | VERIFIED | [FERC–NERC Elliott final report release](https://www.ferc.gov/news-events/news/ferc-nerc-release-final-report-lessons-winter-storm-elliott) |
| 5.5 | NERC cold-weather standard EOP-012 (EOP-012-1 approved Feb 2023; EOP-012-3 effective Oct 1, 2025). | VERIFIED | [FERC Reliability Spotlight](https://ferc.gov/ReliabilitySpotlight) |

## 6. Gas scheduling rules

| # | Finding | Label | Source |
|---|---|---|---|
| 6.1 | FERC Order No. 809 (April 2015; effective April 1, 2016) moved the Timely nomination deadline to **1:00 p.m. Central Clock Time** and created **three** intraday cycles. The Evening cycle stayed at 6:00 p.m. CCT, and Intraday 3 is the "no-bump" cycle. | VERIFIED | [FERC news release, Apr 16 2015](https://ferc.gov/news-events/news/ferc-approves-final-rule-improve-gas-electric-coordination); [Federal Register 2015-09275](https://www.govinfo.gov/content/pkg/FR-2015-04-24/pdf/2015-09275.pdf) |
| 6.2 | Primary firm service has the highest scheduling priority. Scheduled interruptible service can be bumped by firm nominations in later cycles. | VERIFIED | Same as 6.1 |
| 6.3 | Following Elliott, NAESB began gas-electric coordination standards work (December 2023). Confirm the current NAESB standard version before relying on cycle times. | VERIFIED / check currency | [FERC Reliability Spotlight](https://ferc.gov/ReliabilitySpotlight) |

## 7. Florida regulatory environment

| # | Finding | Label | Source |
|---|---|---|---|
| 7.1 | Florida investor-owned utilities recover fuel and purchased-power costs through the FPSC **Fuel and Purchased Power Cost Recovery Clause** (annual docket "xx0001-EI"). Prudence of hedging is reviewed at the annual fuel hearing, typically in November. | VERIFIED (historical orders) | [FPSC Order 2008](https://floridapsc.com/library/Orders/2008/09516-2008.pdf); [FPSC 2015 staff recommendation](https://www.floridapsc.com/library/FILINGS/2015/07318-2015/07318-2015.pdf) |
| 7.2 | In the 2015–2017 fuel dockets, major Florida IOUs moved away from **financial** natural gas hedging. FPL agreed to a moratorium through Dec 31, 2020, and the PSC undertook a comprehensive hedging review. | VERIFIED (historical) | [FPSC 2017 agenda item](https://floridapsc.com/pscfiles/website-files/PDF/Agendas/archive/170404cc/17040403.html); [FL Senate bill analysis 2017](https://flsenate.gov/Session/Bill/2017/1238/Analyses/2017s01238.pre.rc.PDF) |
| 7.3 | Current hedging policy status **must be checked** in the latest fuel-clause docket before any recommendation. | ACTION | FPSC docket search |
| 7.4 | Florida's four investor-owned electric utilities (FPL, Duke Energy Florida, Tampa Electric, Florida Public Utilities) serve about 75% of the state's population; about 33–35 municipal utilities and 16 rural cooperatives serve the rest. | VERIFIED (counts vary by source/year) | [UF Florida Energy Facts](https://floridaenergy.ufl.edu/florida-energy-facts); [FPSC Facts & Figures May 2026](https://www.floridapsc.com/pscfiles/website-files/PDF/Publications/Reports/General/FactsAndFigures/May%202026.pdf); [FPSC Statistics of the Florida Electric Utility Industry](https://floridapsc.com/pscfiles/website-files/PDF/Publications/Reports/ElectricGas/Statistics/2024.pdf) |
| 7.5 | Peninsular Florida is **not** in an RTO/ISO organized market. Utilities are vertically integrated, and wholesale power trades bilaterally. | CONTEXT | Verify current market arrangements, including any Southeast bilateral/energy-exchange participation, before modeling. |
| 7.6 | Federal oversight relevant to EM&T: FERC (interstate pipelines, wholesale power, market manipulation rules), NERC (reliability standards), CFTC (swaps, position limits, reporting). | CONTEXT | ferc.gov, nerc.com, cftc.gov |

## 8. Market for EnergyIQ (customer and business research)

| # | Finding | Label | Source |
|---|---|---|---|
| 8.1 | The U.S. had almost 3,000 electric distribution utilities in 2017 (about 168 investor-owned, about 812 cooperatives, about 1,958 publicly owned, plus federal and others). | VERIFIED (2017; refresh with EIA-861) | [EIA Today in Energy #40913](https://www.eia.gov/todayinenergy/detail.php?id=40913) |
| 8.2 | Third-party estimates of the global ETRM software market range from about **$1.6B to $37B** (2024) because their scope definitions differ. Any TAM built on them must state which definition it uses. | VERIFIED that the estimates diverge; the figures themselves are vendor research | [Credence Research](https://www.credenceresearch.com/report/energy-trading-risk-management-etrm-software-market); [GII/QYR](https://www.giiresearch.com/report/qyr1856129-energy-trading-risk-management-etrm-global-market.html); [DataHorizzon](https://datahorizzonresearch.com/energy-trading-and-risk-management-etrm-market-66035) |
| 8.3 | A bottom-up TAM/SAM/SOM (utilities × users × price) is more defensible than top-down vendor reports. | CONTEXT / method | See skill `market-sizing-tam-sam-som` |

## 9. Implications for the expert team (synthesis)

1. **Gas is the business.** About 75% of generation is gas-fired, so the team needs deep gas trading, **scheduling/transportation** and fuel-forecasting skills.
2. **Weather drives both demand and risk.** Florida's two weather extremes are summer heat (load) and hurricanes (supply and outages). That calls for a meteorologist and a load forecaster working as a pair.
3. **Deliverability is a separate risk from price.** Pipelines run near capacity and there is little storage, so the team needs a reliability/business-continuity specialist and a scheduler. Dual-fuel generation dispatch matters as well, which justifies adding a **Generation Portfolio & Dispatch Analyst**.
4. **Regulation shapes the hedging choice.** Fuel-clause recovery and the history of hedging scrutiny make regulatory input mandatory for any hedge or fixed-price recommendation.
5. **Forecast uncertainty is large** (STEO swings of about ±20%), so scenario modeling, risk metrics and calculation verification are core. This justifies a **Calculation & Model QA Auditor**.
6. **Commercial viability of EnergyIQ** requires market sizing, segmentation, differentiation, subscription pricing and customer ROI. This justifies splitting market strategy from revenue strategy.
