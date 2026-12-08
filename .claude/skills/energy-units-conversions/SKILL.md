---
name: energy-units-conversions
description: Reference and checks for natural gas and power unit conversions (MMBtu, Dth, Mcf, Bcf/d, MWh, heat rate). Use when converting volumes, energy, fuel burn or prices between units.
---

# Energy Units & Conversions

| From | To | Factor | Note |
|---|---|---|---|
| 1 Dth (dekatherm) | MMBtu | 1.0 | Identical |
| 1 Mcf natural gas | MMBtu | ≈1.037 | EIA's U.S. average heat content. Use the pipeline-specific value when you have it [CONTEXT] |
| 1 Bcf | MMBtu | ≈1,037,000 | |
| 1 Bcf/d over a 30-day month | MMBtu | ≈31.1 million | |
| 1 MWh | MMBtu of fuel | heat rate (Btu/kWh) ÷ 1,000 | A 7,000 Btu/kWh combined cycle burns 7.0 MMBtu per MWh |
| Fuel cost of power | $/MWh | gas price ($/MMBtu) × heat rate (MMBtu/MWh) | |
| 1 MMBtu | Btu | 1,000,000 | |

## Sanity checks
- A monthly volume ÷ the number of days in the month should give a plausible daily rate (MMBtu/d).
- Cost = volume × price. Check that the units multiply to dollars.
- Percentage change = (new − old) ÷ old. Say which base you used.
- Do not mix $/Mcf and $/MMBtu without converting.

## Worked example
A 625,000 MMBtu month over 31 days ≈ 20,161 MMBtu/d. At a 7.0 MMBtu/MWh heat rate, that gas makes about 89,286 MWh.
