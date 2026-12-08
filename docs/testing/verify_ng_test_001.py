"""Independent verification of every number in the NG-TEST-001 agent test responses.
Run: python3 docs/testing/verify_ng_test_001.py   (prints PASS/FAIL for each check)
All inputs are FICTIONAL test data from knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md
plus the hypothetical assumptions the agents introduced (noted inline)."""
V0, P0, G, PS, PF = 500_000, 3.50, 0.25, 4.55, 3.50
V1 = V0 * (1 + G)
B0 = V0 * P0
def strat(name, P, V=V1, fixed=None):
    fx = {"spot": 0, "fixed": V1, "A": V0, "B": 0.7 * V1}[name] if fixed is None else fixed
    fx_used = min(fx, V); surplus = max(fx - V, 0)
    return fx_used * PF + (V - fx_used) * P + surplus * (PF - P)   # surplus resold at spot P
checks = []
def chk(label, claimed, actual, tol=0.51):
    checks.append((label, claimed, round(actual, 2), "PASS" if abs(claimed - actual) <= tol else "FAIL"))
# --- Core (Test 1 and Test 2)
chk("New requirement (MMBtu)", 625_000, V1)
chk("Original budget", 1_750_000, B0)
for n, c in [("spot", 2_843_750), ("fixed", 2_187_500), ("A", 2_318_750), ("B", 2_384_375)]:
    chk(f"Cost @4.55 {n}", c, strat(n, PS))
for n, c in [("spot", 1_093_750), ("fixed", 437_500), ("A", 568_750), ("B", 634_375)]:
    chk(f"Increase vs budget {n}", c, strat(n, PS) - B0)
chk("Volume effect", 437_500, (V1 - V0) * P0)
chk("Price effect (all-spot)", 656_250, V1 * (PS - P0))
chk("Price effect on original volume (convention B)", 525_000, V0 * (PS - P0))
chk("Overlap term (convention B)", 131_250, (V1 - V0) * (PS - P0))
for n, c in [("fixed", 656_250), ("A", 525_000), ("B", 459_375)]:
    chk(f"Savings vs spot {n}", c, strat("spot", PS) - strat(n, PS))
for P, vals in [(3.00, (1_875_000, 2_187_500, 2_125_000, 2_093_750)), (6.00, (3_750_000, 2_187_500, 2_500_000, 2_656_250))]:
    for n, c in zip(("spot", "fixed", "A", "B"), vals): chk(f"Cost @{P:.2f} {n}", c, strat(n, P))
chk("Fixed opportunity cost @3.00", 312_500, strat("fixed", 3.0) - strat("spot", 3.0))
chk("Hybrid A cost above spot @3.00", 250_000, strat("A", 3.0) - strat("spot", 3.0))
for n, c in [("spot", 62_500), ("A", 12_500), ("B", 18_750)]:
    chk(f"Exposure per $0.10 {n}", c, strat(n, PS + 0.10) - strat(n, PS))
chk("Pipeline constraint premium", 37_500, 25_000 * 1.50)
chk("Constraint vs fixed price (Test 1)", 63_750, 25_000 * (PS + 1.50 - PF))
chk("Daily rate (31 d)", 20_161, V1 / 31)
chk("Avg cost Hybrid A $/MMBtu", 3.71, strat("A", PS) / V1, 0.005)
chk("Avg cost Hybrid B $/MMBtu", 3.815, strat("B", PS) / V1, 0.0005)
chk("Offer discount to spot (%)", 23.08, (PS - PF) / PS * 100, 0.01)
# --- Test 2 extras (agent-introduced HYPOTHETICAL assumptions)
w = (0.25, 0.50, 0.25); prices = (3.00, PS, 6.00)
for n, c in [("fixed", 640_625), ("A", 512_500), ("B", 448_437.5)]:
    chk(f"Prob-weighted savings {n}", c, sum(wi * (strat("spot", p) - strat(n, p)) for wi, p in zip(w, prices)))
chk("Expected spot price", 4.525, sum(wi * p for wi, p in zip(w, prices)), 0.0001)
chk("Fixed minus Hybrid A expected savings (~$128K)", 128_125, 640_625 - 512_500)
for n, c in [("spot", 1_875_000), ("fixed", 0), ("A", 375_000), ("B", 562_500)]:
    chk(f"Cost range $3-$6 {n}", c, strat(n, 6.0) - strat(n, 3.0))
for n, c in [("spot", 1_725_000), ("fixed", 2_037_500), ("A", 1_975_000), ("B", 1_943_750)]:
    chk(f"Demand 575k @ $3 {n}", c, strat(n, 3.0, V=575_000))
chk("Fixed resale loss at 575k", 25_000, 50_000 * (PF - 3.0))
chk("Fixed resale loss at 550k", 37_500, 75_000 * (PF - 3.0))
for n, c in [("spot", 4_200_000), ("fixed", 2_637_500), ("A", 2_950_000), ("B", 3_106_250)]:
    chk(f"Combined stress 675k/$6/+150k {n}", c, strat(n, 6.0, V=675_000) + 150_000)
chk("Combined stress Hybrid B resized to 70% of 675k", 3_018_750, strat("B", 6.0, V=675_000, fixed=0.7 * 675_000) + 150_000)
chk("Combined stress all-spot % over budget", 140.0, (4_200_000 / B0 - 1) * 100, 0.05)
chk("Combined stress Hybrid A % over budget", 68.6, (2_950_000 / B0 - 1) * 100, 0.05)
for n, fx, c4, c6 in [("fixed", V1, 656_250, 1_562_500), ("A", V0, 525_000, 1_250_000), ("B", 0.7 * V1, 459_375, 1_093_750)]:
    chk(f"Supplier default @4.55 {n}", c4, fx * (PS - PF)); chk(f"Supplier default @6.00 {n}", c6, fx * (6.0 - PF))
for v, c in [(575_000, 108.7), (675_000, 92.6)]: chk(f"Fixed hedge ratio @{v}", c, V1 / v * 100, 0.05)
for v, c in [(575_000, 87.0), (675_000, 74.1)]: chk(f"Hybrid A hedge ratio @{v}", c, V0 / v * 100, 0.05)
for v, c in [(575_000, 76.1), (675_000, 64.8)]: chk(f"Hybrid B hedge ratio @{v}", c, 0.7 * V1 / v * 100, 0.05)
chk("Hybrid A at 675k @4.55", 2_546_250, strat("A", PS, V=675_000))
chk("90%-fixed variant at 550k @$3 resale", 1_931_250, strat("fixed", 3.0, V=550_000, fixed=0.9 * V1))
chk("CDD @98/80", 24, (98 + 80) / 2 - 65); chk("CDD @92/74 (agent-assumed normal)", 18, (92 + 74) / 2 - 65)
chk("CDD uplift %", 33.3, (24 / 18 - 1) * 100, 0.05)
chk("MWh equiv of 125k MMBtu @10.5 HR", 11_905, 125_000 / 10.5, 1); chk("MWh equiv @7.5 HR", 16_667, 125_000 / 7.5, 1)
chk("Budget $/MWh @8.4 HR", 29.40, P0 * 8.4, 0.005); chk("All-spot $/MWh @8.4 HR", 38.22, PS * 8.4, 0.005)
chk("All-spot overrun per MWh on 625k base @8.4", 14.70, 1_093_750 / (V1 / 8.4), 0.005)
chk("Hybrid A all-in incl. constraint", 2_356_250, strat("A", PS) + 37_500)
chk("Transport stress case", 150_000, 50_000 * 3.00)
w_ = max(len(c[0]) for c in checks)
for c in checks: print(f"{c[3]:4} | {c[0]:<{w_}} | claimed {c[1]:>14,} | recomputed {c[2]:>14,}")
print(f"\n{sum(c[3]=='PASS' for c in checks)} PASS / {sum(c[3]=='FAIL' for c in checks)} FAIL of {len(checks)} checks")
