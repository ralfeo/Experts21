// Path allow-list / deny-list, normalization, content scan and limits for Studio proposals
// (security spec section 4). Deny-by-default: a path must match an allow rule AND no deny rule.
import { createHash } from "node:crypto";
import { posix } from "node:path";

export const LIMITS = { maxFiles: 10, maxFileBytes: 200 * 1024, maxTotalBytes: 500 * 1024, maxDeletes: 3, maxPathLen: 200, maxSummary: 2000 };

export type PathCheck = { ok: true; path: string } | { ok: false; reason: string };

/** Format rules: ASCII [A-Za-z0-9._/-], <=200 chars, no leading /, no . or .. segments, no //, no \ or NUL. */
export function normalizePath(raw: unknown): PathCheck {
  if (typeof raw !== "string" || raw.length === 0) return { ok: false, reason: "path_not_string" };
  if (raw.length > LIMITS.maxPathLen) return { ok: false, reason: "path_too_long" };
  if (!/^[A-Za-z0-9._/-]+$/.test(raw)) return { ok: false, reason: "path_bad_characters" };
  if (raw.startsWith("/")) return { ok: false, reason: "path_absolute" };
  for (const seg of raw.split("/")) {
    if (seg === "" || seg === "." || seg === "..") return { ok: false, reason: "path_traversal" };
    if (seg.endsWith(".")) return { ok: false, reason: "path_bad_segment" };
  }
  return { ok: true, path: raw };
}

// Matched against the lower-cased path (case-insensitive).
const DENY: RegExp[] = [
  /^netlify\.toml$/, /^netlify\//, /(^|\/)package[^/]*\.json$/, /(^|\/)_headers$/, /(^|\/)_redirects$/,
  /^\.github\//, /(^|\/)\.env/, /^scripts\//, /^claude\.md$/, /^\.claude\/settings/,
  /(^|\/)[^/]*\.config\.[^/]*$/, /(^|\/)tsconfig[^/]*$/, /(^|\/)index\.html$/, /(^|\/)\.npmrc$/, /(^|\/)\.nvmrc$/,
  /(^|\/)\.git[^/]*(\/|$)/, /^tests\//, /^dist\//, /(^|\/)node_modules\//, /\.pem$/, /\.key$/,
];

// Allow rules are case-sensitive on the real path.
const ALLOW: RegExp[] = [
  /^docs\/.+\.md$/,
  /^knowledge\/.+\.(md|txt)$/,
  /^web\/src\/.+\.(ts|tsx|css|json|svg)$/,
  /^web\/public\/.+\.(svg|json|webmanifest)$/,
];
const DENY_AFTER_ALLOW: RegExp[] = [/^web\/src\/generated\//];
const HIGH_IMPACT: RegExp[] = [/^\.claude\/agents\/[^/]+\.md$/, /^\.claude\/skills\/[^/]+\/SKILL\.md$/];

export interface PathClass { allowed: boolean; highImpact: boolean; reason?: string }

export function classifyPath(path: string): PathClass {
  const lower = path.toLowerCase();
  if (DENY.some((r) => r.test(lower))) return { allowed: false, highImpact: false, reason: "path_denied" };
  if (HIGH_IMPACT.some((r) => r.test(path))) return { allowed: true, highImpact: true };
  if (DENY_AFTER_ALLOW.some((r) => r.test(lower))) return { allowed: false, highImpact: false, reason: "path_denied" };
  if (ALLOW.some((r) => r.test(path))) return { allowed: true, highImpact: false };
  return { allowed: false, highImpact: false, reason: "path_not_allowed" };
}

/** Paths the read_repo_file tool must never return. */
export function isReadDenied(path: string): boolean {
  const lower = path.toLowerCase();
  return /(^|\/)\.env/.test(lower) || /\.(pem|key)$/.test(lower) || /(^|\/)\.git(\/|$)/.test(lower) || /(^|\/)node_modules\//.test(lower);
}

const SECRET_PATTERNS = ["sk-ant-", "ghp_", "github_pat_", "AKIA", "-----BEGIN"];
const SRC_FORBIDDEN: Array<[RegExp, string]> = [
  [/node:/, "node:"], [/child_process/, "child_process"], [/process\.env/, "process.env"],
  [/\beval\b/, "eval"], [/new\s+Function\b/, "new Function"], [/\?raw\b/, "?raw"],
];
const IMPORT_SPEC = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)(["'])([^"'\n]+)\1/g;

const isWellFormed = (s: string) => (typeof (s as { isWellFormed?: () => boolean }).isWellFormed === "function" ? (s as unknown as { isWellFormed(): boolean }).isWellFormed() : !/[\uD800-\uDFFF]/.test(s.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "")));

/**
 * Content scan. Returns a reason code (never the offending text) or null when clean.
 * `secrets` are current secret values: any run of 8+ of their characters in the content is a hit.
 */
export function scanContent(path: string, content: string, secrets: string[] = []): string | null {
  if (content.includes("\0")) return "content_nul";
  if (!isWellFormed(content)) return "content_not_utf8";
  for (const p of SECRET_PATTERNS) if (content.includes(p)) return "content_secret_pattern";
  for (const s of secrets) {
    if (s.length < 8) continue;
    for (let i = 0; i + 8 <= s.length; i++) if (content.includes(s.slice(i, i + 8))) return "content_secret_value";
  }
  if (path.startsWith("web/src/")) {
    for (const [re, code] of SRC_FORBIDDEN) if (re.test(content)) return `content_forbidden_${code.replace(/\W+/g, "_")}`;
    const dir = posix.dirname(path);
    for (const m of content.matchAll(IMPORT_SPEC)) {
      const spec = m[2];
      if (spec.startsWith("/") || spec.includes("://") || spec.startsWith("file:")) return "content_import_outside";
      if (spec.startsWith(".")) {
        const resolved = posix.normalize(posix.join(dir, spec));
        if (!resolved.startsWith("web/src/")) return "content_import_outside";
      }
    }
  }
  return null;
}

export type Op = "create" | "update" | "delete";
export interface ValidFile { path: string; op: Op; content: string | null; bytes: number; sha256: string; highImpact: boolean }
export type Validation =
  | { ok: true; summary: string; files: ValidFile[] }
  | { ok: false; errors: Array<{ path?: string; code: string }> };

export const sha256 = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

/** Validates an untrusted proposal (from the model, or re-validated at approval time). */
export function validateProposal(input: unknown, secrets: string[]): Validation {
  const errors: Array<{ path?: string; code: string }> = [];
  const o = (input ?? {}) as { summary?: unknown; files?: unknown };
  if (typeof o.summary !== "string" || !o.summary.trim()) errors.push({ code: "summary_missing" });
  else if (o.summary.length > LIMITS.maxSummary) errors.push({ code: "summary_too_long" });
  if (!Array.isArray(o.files) || o.files.length === 0) return { ok: false, errors: [...errors, { code: "files_missing" }] };
  if (o.files.length > LIMITS.maxFiles) return { ok: false, errors: [...errors, { code: "too_many_files" }] };

  const files: ValidFile[] = [];
  const seen = new Set<string>();
  let total = 0, deletes = 0;
  for (const f of o.files as Array<Record<string, unknown>>) {
    const pc = normalizePath(f?.path);
    if (!pc.ok) { errors.push({ code: pc.reason }); continue; }
    const path = pc.path;
    if (seen.has(path.toLowerCase())) { errors.push({ path, code: "duplicate_path" }); continue; }
    seen.add(path.toLowerCase());
    const cls = classifyPath(path);
    if (!cls.allowed) { errors.push({ path, code: cls.reason ?? "path_denied" }); continue; }
    const op = f.op;
    if (op !== "create" && op !== "update" && op !== "delete") { errors.push({ path, code: "bad_op" }); continue; }
    if (op === "delete") {
      deletes++;
      files.push({ path, op, content: null, bytes: 0, sha256: sha256(""), highImpact: cls.highImpact });
      continue;
    }
    if (typeof f.content !== "string") { errors.push({ path, code: "content_missing" }); continue; }
    const bytes = Buffer.byteLength(f.content, "utf8");
    if (bytes > LIMITS.maxFileBytes) { errors.push({ path, code: "file_too_large" }); continue; }
    total += bytes;
    const scan = scanContent(path, f.content, secrets);
    if (scan) { errors.push({ path, code: scan }); continue; }
    files.push({ path, op, content: f.content, bytes, sha256: sha256(f.content), highImpact: cls.highImpact });
  }
  if (deletes > LIMITS.maxDeletes) errors.push({ code: "too_many_deletes" });
  if (total > LIMITS.maxTotalBytes) errors.push({ code: "total_too_large" });
  if (errors.length) return { ok: false, errors };
  return { ok: true, summary: (o.summary as string).trim(), files };
}
