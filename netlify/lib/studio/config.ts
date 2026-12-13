// Studio configuration from environment variables. Fail closed:
//   STUDIO_ENABLED !== "true"                       -> 404 (the Studio does not exist)
//   missing/malformed variable, context not allowed -> 503 "Studio unavailable" (never names the variable)
// The values of secrets never leave this module except through `secretValues()` (content scan only).
// Authentication is Supabase (email + password, role super_admin in public.profiles). The former
// CONSOLE_PASSWORD_HASH password gate is retired and is no longer read: it cannot bypass Supabase.
import { loadSupabaseConfig, type SupabaseConfig } from "../supabase-auth.ts";


export interface StudioConfig {
  supabase: SupabaseConfig;
  sessionSecret: string;
  githubToken: string;
  repo: string;
  branch: string;
  commitsEnabled: boolean;
  caps: { tokens: number; chats: number; proposals: number; approvals: number };
  /** Current secret values, for the proposal content scan. Never log or return these. */
  secretValues: () => string[];
}

export type ConfigCheck =
  | { ok: true; cfg: StudioConfig }
  | { ok: false; status: 404 | 503; code: string };

export const DEFAULT_BRANCH = "claude/youthful-darwin-omz4l6";
const posInt = (v: string | undefined, fallback: number) => {
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export function loadStudioConfig(deployContext: string | undefined, env: NodeJS.ProcessEnv = process.env): ConfigCheck {
  if (env.STUDIO_ENABLED !== "true") return { ok: false, status: 404, code: "disabled" };
  const bad = (code: string): ConfigCheck => ({ ok: false, status: 503, code });

  const allowed = (env.STUDIO_ALLOWED_CONTEXTS ?? "branch-deploy,dev").split(",").map((s) => s.trim()).filter(Boolean);
  // Production is refused unless the site owner opts in with STUDIO_ALLOW_PRODUCTION_CONTEXT=true AND lists
  // "production" in STUDIO_ALLOWED_CONTEXTS. Use this only on a separate site whose production branch is the
  // development branch (energyiq-gasops); never on energyiq1. Commits still go only to STUDIO_TARGET_BRANCH, and main is refused.
  const prodOptIn = env.STUDIO_ALLOW_PRODUCTION_CONTEXT === "true";
  if (!deployContext || (deployContext === "production" && !prodOptIn) || !allowed.includes(deployContext)) return bad("context");

  const supabase = loadSupabaseConfig(env);
  if (!supabase) return bad("supabase");
  const sessionSecret = env.SESSION_SECRET ?? "";
  if (!/^[A-Za-z0-9_-]{43,}$/.test(sessionSecret)) return bad("session_secret");
  const githubToken = env.GITHUB_TOKEN ?? "";
  if (!githubToken || /\s/.test(githubToken)) return bad("github_token");
  const repo = env.GITHUB_REPO ?? "";
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return bad("github_repo");

  const branch = env.STUDIO_TARGET_BRANCH?.trim() || DEFAULT_BRANCH;
  if (!/^[A-Za-z0-9._/-]{1,100}$/.test(branch) || branch.includes("..") || branch.startsWith("/") || branch.endsWith("/") || branch.includes("//")) return bad("branch");
  if (branch === "main" && env.STUDIO_ALLOW_MAIN !== "true") return bad("branch_main");

  const cfg: StudioConfig = {
    supabase, sessionSecret, githubToken, repo, branch,
    commitsEnabled: env.STUDIO_COMMITS_ENABLED !== "false" && env.STUDIO_COMMITS_ENABLED !== "0",
    caps: {
      tokens: posInt(env.STUDIO_DAILY_TOKEN_CAP, 3_000_000),
      chats: posInt(env.STUDIO_DAILY_CHAT_CAP, 100),
      proposals: posInt(env.STUDIO_DAILY_PROPOSAL_CAP, 20),
      approvals: posInt(env.STUDIO_DAILY_APPROVAL_CAP, 20),
    },
    secretValues: () => [sessionSecret, githubToken, env.CONSOLE_PASSWORD_HASH ?? "", env.ANTHROPIC_API_KEY ?? "", env.APP_PASSWORD ?? ""].filter((s) => s.length >= 8),
  };
  return { ok: true, cfg };
}
