---
name: weather-demand-impact
description: Translate temperature and cooling degree days into electricity demand (MW/MWh) and natural gas burn (MMBtu) for Florida. Use for heat waves, weather-driven load and fuel requirement questions.
---

# Weather → Demand → Gas Burn

## Chain
Temperature → CDD → load (MW, MWh) → generation mix → gas burn (MMBtu) → fuel cost ($)

## Definitions
- **CDD** (cooling degree days) = max(0, daily mean temperature °F − 65). A day with a 98°F high and a 80°F low has a mean of 89°F, which is 24 CDD. [CONTEXT: NWS convention]
- **Load sensitivity**: incremental MW per °F of temperature above normal. This is utility-specific. Get it from the load-forecasting analyst or label it HYPOTHETICAL.
- **Gas burn** = incremental MWh served by gas × marginal heat rate (MMBtu/MWh).

## Rules of thumb (HYPOTHETICAL until calibrated)
- Florida summer peak demand responds strongly to temperature and humidity. Overnight lows matter because buildings do not cool down.
- The marginal units during heat waves are often less efficient (higher heat rate), so gas burn rises faster than load.
- About 75% of Florida generation is gas (Research §1.1), and the marginal MWh in summer is usually gas-fired.

## Output
| Item | Normal | Heat scenario | Change |
|---|---|---|---|
| Avg daily CDD | | | |
| Monthly energy (MWh) | | | |
| Gas burn (MMBtu) | | | |
| Fuel cost ($) | | | |

When a document gives the volume increase directly (for example +25%), use that figure and do not re-derive it. Explain how the weather is consistent with it.
