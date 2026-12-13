// Small line-based unified diff (no dependency). Common prefix/suffix are trimmed, the middle is
// aligned with an LCS table; very large middles fall back to one replace block.
type Op = { t: " " | "-" | "+"; line: string };

const splitLines = (s: string): string[] => {
  if (s === "") return [];
  const lines = s.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
};

function editScript(a: string[], b: string[]): Op[] {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length, endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA--; endB--; }
  const ops: Op[] = [];
  for (let i = 0; i < start; i++) ops.push({ t: " ", line: a[i] });
  const am = a.slice(start, endA), bm = b.slice(start, endB);
  const n = am.length, m = bm.length;
  if (n * m > 4_000_000) {
    for (const l of am) ops.push({ t: "-", line: l });
    for (const l of bm) ops.push({ t: "+", line: l });
  } else if (n === 0 || m === 0) {
    for (const l of am) ops.push({ t: "-", line: l });
    for (const l of bm) ops.push({ t: "+", line: l });
  } else {
    const w = m + 1;
    const dp = new Uint32Array((n + 1) * w); // dp[i*w+j] = LCS length of am[i:], bm[j:]
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i * w + j] = am[i] === bm[j] ? dp[(i + 1) * w + j + 1] + 1 : Math.max(dp[(i + 1) * w + j], dp[i * w + j + 1]);
      }
    }
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (am[i] === bm[j]) { ops.push({ t: " ", line: am[i] }); i++; j++; }
      else if (dp[(i + 1) * w + j] >= dp[i * w + j + 1]) ops.push({ t: "-", line: am[i++] });
      else ops.push({ t: "+", line: bm[j++] });
    }
    while (i < n) ops.push({ t: "-", line: am[i++] });
    while (j < m) ops.push({ t: "+", line: bm[j++] });
  }
  for (let i = endA; i < a.length; i++) ops.push({ t: " ", line: a[i] });
  return ops;
}

/** Unified diff of two texts. `oldText` null = file created, `newText` null = file deleted. */
export function unifiedDiff(path: string, oldText: string | null, newText: string | null, context = 3): string {
  const a = splitLines(oldText ?? ""), b = splitLines(newText ?? "");
  const header = [`--- ${oldText === null ? "/dev/null" : "a/" + path}`, `+++ ${newText === null ? "/dev/null" : "b/" + path}`];
  const ops = editScript(a, b);
  const changed: number[] = [];
  ops.forEach((o, k) => { if (o.t !== " ") changed.push(k); });
  if (!changed.length) return header.join("\n") + "\n";

  // Line numbers (1-based) of each op in the old and new file.
  const oldNo: number[] = [], newNo: number[] = [];
  let o = 1, n = 1;
  for (const op of ops) { oldNo.push(o); newNo.push(n); if (op.t !== "+") o++; if (op.t !== "-") n++; }

  const out = [...header];
  let k = 0;
  while (k < changed.length) {
    let first = changed[k], last = changed[k];
    while (k + 1 < changed.length && changed[k + 1] - last <= 2 * context + 1) { k++; last = changed[k]; }
    k++;
    const from = Math.max(0, first - context), to = Math.min(ops.length - 1, last + context);
    const slice = ops.slice(from, to + 1);
    const oldCount = slice.filter((x) => x.t !== "+").length;
    const newCount = slice.filter((x) => x.t !== "-").length;
    const oldStart = oldCount === 0 ? oldNo[from] - 1 : oldNo[from];
    const newStart = newCount === 0 ? newNo[from] - 1 : newNo[from];
    out.push(`@@ -${oldStart},${oldCount} +${newStart},${newCount} @@`);
    for (const x of slice) out.push(x.t + x.line);
  }
  return out.join("\n") + "\n";
}
