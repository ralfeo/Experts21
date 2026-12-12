# Natural Gas Transportation and Scheduling Fundamentals (public sources)

- **Date:** 2026-12-12
- **Prepared for:** pipeline-transportation-specialist, gas-scheduler, natural-gas-trader, network-simulation-engineer
- **Status:** PUBLIC-VERIFIED where marked [VERIFIED]; [CONTEXT] is general industry practice that varies by pipeline tariff; [HYPOTHETICAL] marks simulator choices.
- **Important:** These are public descriptions of the interstate market. They are **not** any utility's internal procedures, and each pipeline's FERC-approved tariff (General Terms & Conditions) governs the details.

## 1. Gas day and nomination cycles
| # | Fact | Label | Source |
|---|---|---|---|
| 1.1 | The standard gas day runs **9:00 a.m. to 9:00 a.m. Central Clock Time (CCT)**. FERC kept the 9:00 a.m. start in Order No. 809. | VERIFIED | [FERC news release, Apr 16 2015](https://ferc.gov/news-events/news/ferc-approves-final-rule-improve-gas-electric-coordination); [Federal Register 2015-09275](https://www.govinfo.gov/content/pkg/FR-2015-04-24/pdf/2015-09275.pdf) |
| 1.2 | **Timely** nominations are due **1:00 p.m. CCT** on the day before gas flows; scheduled quantities are posted at **5:00 p.m. CCT**. | VERIFIED | Same as 1.1 |
| 1.3 | **Evening** nominations are due **6:00 p.m. CCT**; scheduled quantities at **9:00 p.m. CCT**; flow starts at 9:00 a.m. on the gas day. | VERIFIED | Same as 1.1 |
| 1.4 | **Intraday 1**: due 10:00 a.m. CCT, flows from 2:00 p.m. **Intraday 2**: due 2:30 p.m., flows from 6:00 p.m. **Intraday 3**: due 7:00 p.m., flows from 10:00 p.m. Intraday 3 cannot bump scheduled interruptible service ("no-bump"). | VERIFIED | Same as 1.1; repo research §6.1 |
| 1.5 | These standards took effect for the gas day beginning **April 1, 2016**. | VERIFIED | Same as 1.1 |
| 1.6 | An intraday nomination normally changes only the hours that remain in the gas day (pipelines apply hourly/ratable rules in their tariffs). | CONTEXT | Pipeline tariffs; FERC RM14-2 record |

## 2. Transportation service and capacity rights
| # | Fact | Label | Source |
|---|---|---|---|
| 2.1 | **Firm** transportation is the highest-quality service and anticipates no planned interruption; firm shippers pay a **reservation charge plus a usage charge**. | VERIFIED | [FERC Capacity Release fact sheet](https://www.ferc.gov/fact-sheet-capacity-release) |
| 2.2 | **Interruptible** shippers pay only a usage charge and have lower priority; service can be reduced or suspended. | VERIFIED | FERC fact sheet; [INGAA service primer](https://ingaa.org/wp-content/uploads/2024/02/INGAA_ServicePrimer_FactSheet.pdf) |
| 2.3 | Firm shippers can **release** unneeded capacity to other shippers through the pipeline's capacity release program, under FERC rules (18 CFR Part 284). | VERIFIED | FERC fact sheet |
| 2.4 | Firm contracts name **primary** receipt and delivery points; Order No. 636 gave firm shippers **secondary** rights at other points in the paid-for path/zone, ranked below primary firm but above interruptible. | VERIFIED | D.C. Circuit summaries of Order 636 (see FERC fact sheet and court record cited in search results) |
| 2.5 | When a pipeline cannot serve all firm nominations through a constraint, tariffs typically cut firm service **pro rata** after interruptible and secondary service are cut. | CONTEXT | Typical tariff scheduling-priority provisions; verify in each tariff |
| 2.6 | Pipeline segments have a physical flow direction; moving gas "against" it is a **backhaul** or displacement, available only where the tariff and operating conditions allow. | CONTEXT | General tariff practice |

## 3. Constraints, OFOs and imbalances
| # | Fact | Label | Source |
|---|---|---|---|
| 3.1 | Pipelines issue **Operational Flow Orders (OFOs)** to protect system integrity; shippers must take specified actions, and tariffs impose penalties for noncompliance. | VERIFIED | [18 CFR 284.12 (eCFR)](https://www.ecfr.gov/current/title-18/chapter-I/subchapter-I/part-284/subpart-A/section-284.12); [Constellation OFO paper](https://energy.constellation.com/wp-content/uploads/2026/02/Effectively-Managing-Natural-Gas-Operational-Flow-Orders.pdf) |
| 3.2 | FERC requires pipelines to take all reasonable actions to minimize OFOs and their impact, and to give shippers timely imbalance information. | VERIFIED | 18 CFR 284.12; FERC Order No. 637 (2000) |
| 3.3 | Maintenance and unplanned outages are posted as **critical notices** on the pipeline's public informational postings website. | CONTEXT | Pipeline EBB/informational postings practice |
| 3.4 | An **imbalance** is the difference between what a shipper delivered into and took out of the system; cash-out and penalty rules are tariff-specific. | CONTEXT | Pipeline tariffs |

## 4. Florida supply corridors (public geography)
| # | Fact | Label | Source |
|---|---|---|---|
| 4.1 | Florida has little storage and in-state production and depends on interstate pipelines: historically **FGT** and **Gulfstream**. | VERIFIED | [EIA #2850](https://www.eia.gov/todayinenergy/detail.php?id=2850) |
| 4.2 | FGT's Phase VIII expansion (April 2011) added 0.82 Bcf/d of design capacity. | VERIFIED | [EIA #1530](https://www.eia.gov/todayinenergy/detail.php?id=1530) |
| 4.3 | **Sabal Trail** runs 515 miles from a Transco interconnect in Tallapoosa County, AL, to the **Central Florida Hub** in Osceola County, FL. Phase I was designed for 810 MMcf/d, rising to 1,050 MMcf/d with later phases. **Florida Southeast Connection** can deliver 640 MMcf/d to Indiantown. | VERIFIED | [EIA #31972](https://www.eia.gov/todayinenergy/detail.php?id=31972) |
| 4.4 | Gulfstream entered service in 2002 and crosses the Gulf from the Mobile Bay / Mississippi area to the Tampa Bay area. Current capacity should be checked in Gulfstream's public postings. | CONTEXT | EIA #2850; pipeline public postings |

## 5. Purchases, replacement gas and costs
| # | Fact | Label | Source |
|---|---|---|---|
| 5.1 | Delivered cost = commodity price at the receipt point + transportation (usage charges, fuel retention, surcharges); firm reservation charges are a fixed cost of holding capacity. | CONTEXT | FERC fact sheet (rate structure); repo research §3.4 |
| 5.2 | Buying gas does not move it: the buyer (or its agent) must nominate transportation and the pipeline must confirm and schedule it. | CONTEXT | NAESB nomination/confirmation process (1.1–1.4) |
| 5.3 | When supply or transport fails, replacement gas is usually bought at a different point and price; contract remedies (e.g., under the NAESB Base Contract) depend on the deal terms and are outside this simulator. | CONTEXT | NAESB Base Contract (verify terms before relying on them) |

## 6. How the simulator uses this
[HYPOTHETICAL] The prototype keeps the real **order** of events and real NAESB deadlines on its timeline, but it uses fictional pipelines, suppliers, rights and prices, schedules full-day quantities, and excludes penalties and contract settlement. See `docs/digital-twin/04-gas-network-simulation-model.md`.
