---
name: calculation-verification
description: Independently recompute and verify every financial and volumetric calculation with Python, check units and reconcile totals, and report PASS/FAIL. Use before any number is published in a recommendation.
---

# Calculation Verification

## Procedure
1. Extract every input (volume, price, percentage, share) and every claimed output.
2. Recompute from the **original inputs** with Python. Do not reuse others' intermediate results:
   ```bash
   python3 -c "V0=500000; P0=3.50; V1=V0*1.25; print(V1, V1*4.55, V1*3.50)"
   ```
3. Check the units ($ = MMBtu × $/MMBtu) and round only at the end.
4. Reconcile: the parts sum to the totals, the variance splits into price and volume effects, and each percentage is taken from a stated base.
5. Report:

| # | Item | Claimed | Recomputed | Status |
|---|---|---|---|---|
| 1 | All-spot cost | $2,843,750 | $2,843,750 | PASS |

6. For each FAIL, give the corrected value and its likely cause.

## Rules
- A calculation is "verified" only if you actually ran it.
- Flag any assumption the calculation depends on.
