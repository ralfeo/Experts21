---
name: load-forecast-methods
description: Methods for weather-normalized electricity load forecasting (hourly, peak, monthly energy), weather sensitivity estimation and forecast error tracking. Use when building or explaining demand forecasts.
---

# Load Forecast Methods

## Approaches
- **Regression on weather**: load = f(CDD, humidity, day type, hour, economic trend)
- **Similar-day / analog**: match historical days with similar weather
- **Ensemble**: blend the models and weight them by recent accuracy

## Weather sensitivity
- Estimate MW per °F above a threshold from history. Florida summer loads are highly temperature- and humidity-sensitive. Use utility data, or label the value HYPOTHETICAL.
- Peak vs energy: a heat wave raises both peak MW and monthly MWh. Fuel needs follow MWh.

## Error tracking
MAPE, bias, and peak error in MW. Report the forecast with a confidence band (P10/P50/P90).

## Output
| Period | P10 | P50 | P90 | Driver notes |
Hand the MWh to generation-dispatch-analyst to convert it to fuel burn.
