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
  # --- Team test: orchestrator consolidated response (agent-introduced HYPOTHETICAL assumptions noted)
  ("[Team] Normal weather at actual prices", 11_842_000, H * PH + (N - H) * PS),
  ("[Team] Normal weather vs budget", 1_302_000, H * PH + (N - H) * PS - B),
  ("[Team] Heat-wave-only cost add", 1_311_000, (T - N) * PS),
  ("[Team] Heat-day increment cost", 828_000, inc_hw * PS),
  ("[Team] Rest-of-month increment cost", 483_000, inc_rest * PS),
  ("[Team] Option B cost (fix 1,345,000 @4.20)", 12_615_000, H * PH + 1_345_000 * 4.20 + 180_000 * PS),
  ("[Team] Option B saving", 538_000, C - (H * PH + 1_345_000 * 4.20 + 180_000 * PS)),
  ("[Team] Option B hedge ratio %", 94.7, (H + 1_345_000) / T * 100, 0.05),
  ("[Team] Option B loss vs A @3.60", 807_000, (H * PH + 1_345_000 * 4.20 + 180_000 * 3.60) - (H * PH + U * 3.60)),
  ("[Team] Option C cost (FOM index 4.35)", 12_816_750, H * PH + 1_345_000 * 4.35 + 180_000 * PS),
  ("[Team] Option D cost (call, unexercised)", 13_189_000, C + 180_000 * 0.20),
  ("[Team] Option E cost (swing +0.10 on increment)", 13_171_000, C + 180_000 * 0.10),
  ("[Team] Option B+D cost", 12_651_000, H * PH + 1_345_000 * 4.20 + 180_000 * PS + 180_000 * 0.20),
]
def R(p): return H * PH + 750_000 * 4.20 + 180_000 * (min(p, 4.80) + 0.20) + 595_000 * p
def A(p): return H * PH + U * p
EXTRA += [
  ("[Team] Option R cost @4.60", 12_889_000, R(4.60)), ("[Team] Option R saving @4.60", 264_000, A(4.60) - R(4.60)),
  ("[Team] Option R cost @3.60", 12_114_000, R(3.60)), ("[Team] Option R saving @3.60", -486_000, A(3.60) - R(3.60)),
  ("[Team] Option R cost @5.60", 13_520_000, R(5.60)), ("[Team] Option R saving @5.60", 1_158_000, A(5.60) - R(5.60)),
  ("[Team] Option R cost @7.00", 14_353_000, R(7.00)), ("[Team] Option A cost @7.00", 16_813_000, A(7.00)),
  ("[Team] Option R saving @7.00", 2_460_000, A(7.00) - R(7.00)),
  ("[Team] Call net saving @7.00", 360_000, 180_000 * (7.00 - 4.80) - 180_000 * 0.20),
  ("[Team] Option R vs budget", 2_349_000, R(4.60) - B), ("[Team] Option R $/MMBtu", 3.808, R(4.60) / T, 0.0005),
  ("[Team] Option R hedge ratio %", 77.1, (H + 750_000) / T * 100, 0.05),
  ("[Team] Low case volume (10d +10%, 21d +3%)", 3_263_000, 10 * 110_000 + 21 * 103_000),
  ("[Team] Option R hedge ratio low case %", 79.99, (H + 750_000) / 3_263_000 * 100, 0.01),
  ("[Team] Option R hedge ratio normal burn %", 84.2, (H + 750_000) / N * 100, 0.05),
  ("[Team] 80% band headroom, low case", 750_400, 0.80 * 3_263_000 - H),
  ("[Team] Mild case (+12%/+3%)", 3_283_000, 10 * 112_000 + 21 * 103_000),
  ("[Team] 14-day wave", 3_437_000, 14 * 118_000 + 17 * 105_000),
  ("[Team] Heat days +25%", 3_455_000, 10 * 125_000 + 21 * 105_000),
  ("[Team] High case (14d +22%, 17d +7%)", 3_527_000, 14 * 122_000 + 17 * 107_000),
  ("[Team] High case vs normal %", 13.77, (3_527_000 / N - 1) * 100, 0.01),
  ("[Team] CDD heat day (98/78 mean)", 23, (98 + 78) / 2 - 65), ("[Team] CDD uplift % vs 17.5 normal", 31.4, (23 / 17.5 - 1) * 100, 0.1),
  ("[Team] 95% one-month cost-at-risk A (4% daily vol, 21 days)", 2_120_000, 1.645 * PS * 0.04 * 21 ** 0.5 * U, 10_000),
  ("[Team] 95% one-month cost-at-risk B", 250_000, 1.645 * PS * 0.04 * 21 ** 0.5 * 180_000, 5_000),
  ("[Team] Option B MTM @3.60", 807_000, 1_345_000 * (4.20 - 3.60)),
  ("[Team] B MTM net of existing hedge @3.60", 249_000, 1_345_000 * (4.20 - 3.60) + H * (PH - 3.60)),
  ("[Team] Collateral above $500K threshold", 307_000, 1_345_000 * (4.20 - 3.60) - 500_000),
  ("[Team] Implied July sales MWh", 602_000, T / 7.5 / 0.75, 500),
  ("[Team] Overrun $/MWh A", 4.34, (C - B) / (T / 7.5 / 0.75), 0.005),
  ("[Team] Overrun $/MWh R", 3.90, (R(4.60) - B) / (T / 7.5 / 0.75), 0.005),
  ("[Team] Overrun $/MWh B", 3.45, (12_615_000 - B) / (T / 7.5 / 0.75), 0.005),
  ("[Team] Peaker cost $/MWh (10.5 HR, $5 VOM)", 53.30, 10.5 * PS + 5, 0.005),
  ("[Team] Breakeven bilateral $/MWh (+$4 adder, 3% losses)", 47.86, (10.5 * PS + 5 - 4) / 1.03, 0.005),
  ("[Team] Breakeven @ $3.60 gas", 37.67, (10.5 * 3.60 + 5 - 4) / 1.03, 0.005),
  ("[Team] Breakeven @ $5.60 gas", 58.06, (10.5 * 5.60 + 5 - 4) / 1.03, 0.005),
  ("[Team] 6,000 MWh block @ $45", 17_700, 6_000 * (10.5 * PS + 5 - (45 * 1.03 + 4))),
  ("[Team] 6,000 MWh block @ $60", -75_000, 6_000 * (10.5 * PS + 5 - (60 * 1.03 + 4))),
  ("[Team] 6,000 MWh block @ $90", -260_400, 6_000 * (10.5 * PS + 5 - (90 * 1.03 + 4))),
  ("[Team] 6,000 MWh block @ $150", -631_200, 6_000 * (10.5 * PS + 5 - (150 * 1.03 + 4))),
  ("[Team] 6,000 MWh block @ $250", -1_249_200, 6_000 * (10.5 * PS + 5 - (250 * 1.03 + 4))),
  ("[Team] Peaker fuel only, 6,000 MWh", 289_800, 6_000 * 10.5 * PS),
  ("[Team] Peaker fuel + $6 VOM, 6,000 MWh", 325_800, 6_000 * (10.5 * PS + 6)),
  ("[Team] Heat-day transport gap (118k vs 110k firm) x10", 80_000, (118_000 - 110_000) * 10),
  ("[Team] Heat-day demand vs firm capacity %", 107.3, 118_000 / 110_000 * 100, 0.05),
]
for label, claimed, actual, *tol in EXTRA: chk(label, claimed, actual, *(tol or [0.51]))
w = max(len(c[0]) for c in checks)
for c in checks: print(f"{c[3]:4} | {c[0]:<{w}} | claimed {c[1]:>14,} | recomputed {c[2]:>16,}")
print(f"\n{sum(c[3]=='PASS' for c in checks)} PASS / {sum(c[3]=='FAIL' for c in checks)} FAIL of {len(checks)} checks")
