"""Independent verification of the HYPOTHETICAL Scenario 1 (extreme Florida summer heat) test numbers.
Run: python3 docs/testing/verify_heatwave_s1.py
Core inputs come from docs/how-to-talk-to-your-experts.md (Scenario 1). Extra checks cover
assumptions that the agents introduced during the 2026-12-08 heat-wave test, labeled in each check."""
N, DAILY = 3_100_000, 100_000
HW_DAYS, HW_UP, REST_DAYS, REST_UP = 10, 0.18, 21, 0.05
PB, PH, PS, HEDGE_SHARE = 3.40, 3.30, 4.60, 0.60
inc_hw = HW_DAYS * DAILY * HW_UP; inc_rest = REST_DAYS * DAILY * REST_UP
T = N + inc_hw + inc_rest; B = N * PB; H = HEDGE_SHARE * N; U = T - H
C = H * PH + U * PS
checks = []
def chk(label, claimed, actual, tol=0.51):
    checks.append((label, claimed, round(actual, 4), "PASS" if abs(claimed - actual) <= tol else "FAIL"))
chk("Heat-wave incremental burn", 180_000, inc_hw)
chk("Rest-of-month incremental burn", 105_000, inc_rest)
chk("Total July requirement", 3_385_000, T)
chk("Original budget", 10_540_000, B)
chk("Hedged volume", 1_860_000, H)
chk("Open (spot) volume", 1_525_000, U)
chk("Hedged cost", 6_138_000, H * PH)
chk("Open-position cost", 7_015_000, U * PS)
chk("Projected total fuel cost", 13_153_000, C)
chk("Variance vs budget", 2_613_000, C - B)
chk("Variance vs budget %", 24.79, (C / B - 1) * 100, 0.01)
chk("Volume effect (incremental volume x budget price)", 969_000, (T - N) * PB)
chk("Price effect (remainder)", 1_644_000, C - T * PB)
chk("Price effect: hedge benefit on hedged volume", -186_000, H * (PH - PB))
chk("Price effect: spot premium on open volume", 1_830_000, U * (PS - PB))
chk("Exposure per $0.10/MMBtu", 152_500, U * 0.10)
chk("Effective hedge ratio after heat wave %", 54.95, H / T * 100, 0.01)
chk("Average delivered cost $/MMBtu", 3.886, C / T, 0.0005)
EXTRA = [   # (label, claimed, recomputed) for numbers the agents added during the 2026-12-08 test
  # --- Individual test: financial-analyst (Fiona)
  ("[Fiona] Requirement increase %", 9.19, (T / N - 1) * 100, 0.01),
  ("[Fiona] Price share of overrun %", 62.9, (C - T * PB) / (C - B) * 100, 0.05),
  ("[Fiona] Volume share of overrun %", 37.1, (T - N) * PB / (C - B) * 100, 0.05),
  ("[Fiona] Exposure per $1.00", 1_525_000, U * 1.00),
  ("[Fiona] Unhedged (all-spot) cost", 15_571_000, T * PS),
  ("[Fiona] Modeled value of hedge", 2_418_000, T * PS - C),
  ("[Fiona] All-spot vs budget", 5_031_000, T * PS - B),
  ("[Fiona] Cost @ spot 3.60", 11_628_000, H * PH + U * 3.60),
  ("[Fiona] Cost @ spot 4.10", 12_390_500, H * PH + U * 4.10),
  ("[Fiona] Cost @ spot 5.10", 13_915_500, H * PH + U * 5.10),
  ("[Fiona] Cost @ spot 5.60", 14_678_000, H * PH + U * 5.60),
  ("[Fiona] Over budget @ spot 3.60", 1_088_000, H * PH + U * 3.60 - B),
  ("[Fiona] Option B top-up to 60% of revised burn", 171_000, 0.60 * T - H),
  ("[Fiona] Option B open volume", 1_354_000, T - 0.60 * T),
  ("[Fiona] Option B exposure per $0.10", 135_400, (T - 0.60 * T) * 0.10),
]
for label, claimed, actual, *tol in EXTRA: chk(label, claimed, actual, *(tol or [0.51]))
w = max(len(c[0]) for c in checks)
for c in checks: print(f"{c[3]:4} | {c[0]:<{w}} | claimed {c[1]:>14,} | recomputed {c[2]:>16,}")
print(f"\n{sum(c[3]=='PASS' for c in checks)} PASS / {sum(c[3]=='FAIL' for c in checks)} FAIL of {len(checks)} checks")
