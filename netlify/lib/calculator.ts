// A small, safe arithmetic evaluator for the agents' `calculate` tool.
// No eval(): a recursive-descent parser over numbers, + - * / % ^, parentheses
// and a few whitelisted functions. Deterministic math for every number the
// experts publish (an outstanding issue from the pre-build tests).

const FUNCS: Record<string, (...a: number[]) => number> = {
  sqrt: Math.sqrt, abs: Math.abs, round: (x, d = 0) => { const f = 10 ** d; return Math.round(x * f) / f; },
  floor: Math.floor, ceil: Math.ceil, min: Math.min, max: Math.max, ln: Math.log, log10: Math.log10, exp: Math.exp,
};

export function evaluate(expression: string): number {
  const src = expression.replace(/\$/g, ""); // allow $4.60 (thousands separators are NOT allowed: commas separate function arguments)
  if (src.length > 2000) throw new Error("Expression too long");
  let i = 0;
  const peek = () => src[i];
  const skip = () => { while (i < src.length && /\s/.test(src[i])) i++; };
  const expect = (c: string) => { skip(); if (src[i] !== c) throw new Error(`Expected '${c}' at position ${i}`); i++; };

  function primary(): number {
    skip();
    const c = peek();
    if (c === "(") { i++; const v = expr(); expect(")"); return v; }
    if (c === "-") { i++; return -factor(); }
    if (c === "+") { i++; return factor(); }
    const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?%?/i.exec(src.slice(i));
    if (num) {
      i += num[0].length;
      const v = parseFloat(num[0]);
      return num[0].endsWith("%") ? v / 100 : v;
    }
    const id = /^[a-z_][a-z0-9_]*/i.exec(src.slice(i));
    if (id) {
      i += id[0].length;
      const name = id[0].toLowerCase();
      if (name === "pi") return Math.PI;
      const fn = FUNCS[name];
      if (!fn) throw new Error(`Unknown name '${id[0]}'`);
      expect("(");
      const args: number[] = [];
      skip();
      if (peek() !== ")") { args.push(expr()); skip(); while (peek() === ",") { i++; args.push(expr()); skip(); } }
      expect(")");
      return fn(...args);
    }
    throw new Error(`Unexpected '${c ?? "end of input"}' at position ${i}`);
  }
  function factor(): number { // exponent is right-associative
    const base = primary();
    skip();
    if (peek() === "^" || src.startsWith("**", i)) { i += peek() === "^" ? 1 : 2; return base ** factor(); }
    return base;
  }
  function term(): number {
    let v = factor();
    for (;;) {
      skip();
      const c = peek();
      if (c === "*" && src[i + 1] !== "*") { i++; v *= factor(); }
      else if (c === "/") { i++; const d = factor(); if (d === 0) throw new Error("Division by zero"); v /= d; }
      else return v;
    }
  }
  function expr(): number {
    let v = term();
    for (;;) {
      skip();
      const c = peek();
      if (c === "+") { i++; v += term(); } else if (c === "-") { i++; v -= term(); } else return v;
    }
  }
  const v = expr();
  skip();
  if (i < src.length) throw new Error(`Unexpected '${src[i]}' at position ${i}`);
  if (!Number.isFinite(v)) throw new Error("Result is not a finite number");
  return v;
}

export interface CalcItem { label?: string; expression: string }

/** Runs a batch of labeled calculations; never throws (errors are reported per line). */
export function runCalculations(items: CalcItem[]): string {
  return items.slice(0, 60).map((it, n) => {
    const label = it.label?.trim() || `#${n + 1}`;
    try {
      const v = evaluate(String(it.expression));
      const shown = Math.abs(v) >= 1e15 || (Math.abs(v) < 1e-6 && v !== 0) ? v.toExponential(6) : Number(v.toFixed(6)).toLocaleString("en-US", { maximumFractionDigits: 6 });
      return `${label}: ${it.expression} = ${shown}`;
    } catch (e) {
      return `${label}: ${it.expression} -> ERROR: ${(e as Error).message}`;
    }
  }).join("\n");
}
