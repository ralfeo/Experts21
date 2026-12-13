// Minimal GitHub Git Data API client for the Studio. The token is sent only in the Authorization
// header of requests to api.github.com and is never logged; GitHub response bodies are never
// surfaced in errors. `fetch` is injectable so tests run against a fake.
import type { StudioConfig } from "./config.ts";
import { LIMITS } from "./paths.ts";

export class GithubError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string) {
    super(`GitHub request failed (${code})`);
    this.status = status;
    this.code = code;
  }
}

export interface TreeEntry { path: string; mode: "100644"; type: "blob"; sha: string | null }
export interface GithubApi {
  getHead(branch: string): Promise<{ commitSha: string; treeSha: string }>;
  /** Text file at `ref` (branch or commit). null when it does not exist. Enforces the read limits. */
  readFile(path: string, ref: string): Promise<{ sha: string; size: number; text: string } | null>;
  /** Blob SHA of a path at `ref`, or null when it does not exist. No size limit. */
  getBlobSha(path: string, ref: string): Promise<string | null>;
  createBlob(text: string): Promise<string>;
  createTree(baseTree: string, entries: TreeEntry[]): Promise<string>;
  createCommit(message: string, tree: string, parent: string): Promise<string>;
  /** PATCH ref with force:false. "conflict" for 409/422 (never retried with force). */
  updateRef(branch: string, sha: string): Promise<"ok" | "conflict">;
}

type Fetch = typeof fetch;
let fetchOverride: Fetch | null = null;
/** Tests inject a fake GitHub by replacing fetch. */
export function setGithubFetch(f: Fetch | null) { fetchOverride = f; }

const seg = (p: string) => p.split("/").map(encodeURIComponent).join("/");

export function createGithub(cfg: Pick<StudioConfig, "githubToken" | "repo">): GithubApi {
  const base = `https://api.github.com/repos/${cfg.repo}`;
  async function call(method: string, path: string, body?: unknown): Promise<{ status: number; json: any }> {
    const f = fetchOverride ?? fetch;
    const res = await f(base + path, {
      method,
      headers: {
        authorization: `Bearer ${cfg.githubToken}`,
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        "user-agent": "energyiq-studio",
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20_000),
    });
    let json: any = null;
    try { json = await res.json(); } catch { /* empty body */ }
    return { status: res.status, json };
  }
  const must = (r: { status: number; json: any }, code: string) => {
    if (r.status < 200 || r.status >= 300) throw new GithubError(r.status, code);
    return r.json;
  };

  async function contents(path: string, ref: string) {
    const r = await call("GET", `/contents/${seg(path)}?ref=${encodeURIComponent(ref)}`);
    if (r.status === 404) return null;
    const j = must(r, "contents");
    if (Array.isArray(j) || j?.type !== "file") throw new GithubError(422, "not_a_file");
    return j as { sha: string; size: number; content?: string; encoding?: string };
  }

  return {
    async getHead(branch) {
      const ref = must(await call("GET", `/git/ref/heads/${seg(branch)}`), "get_ref");
      const commitSha = ref?.object?.sha as string;
      const commit = must(await call("GET", `/git/commits/${commitSha}`), "get_commit");
      return { commitSha, treeSha: commit?.tree?.sha as string };
    },
    async readFile(path, ref) {
      const c = await contents(path, ref);
      if (!c) return null;
      if (c.size > LIMITS.maxFileBytes) throw new GithubError(413, "file_too_large");
      if (c.encoding !== "base64" || typeof c.content !== "string") throw new GithubError(422, "unreadable");
      const buf = Buffer.from(c.content, "base64");
      if (buf.includes(0)) throw new GithubError(415, "binary_file");
      let text: string;
      try { text = new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch { throw new GithubError(415, "binary_file"); }
      return { sha: c.sha, size: c.size, text };
    },
    async getBlobSha(path, ref) {
      const c = await contents(path, ref);
      return c ? c.sha : null;
    },
    async createBlob(text) {
      return must(await call("POST", "/git/blobs", { content: text, encoding: "utf-8" }), "create_blob").sha as string;
    },
    async createTree(baseTree, entries) {
      return must(await call("POST", "/git/trees", { base_tree: baseTree, tree: entries }), "create_tree").sha as string;
    },
    async createCommit(message, tree, parent) {
      return must(await call("POST", "/git/commits", { message, tree, parents: [parent] }), "create_commit").sha as string;
    },
    async updateRef(branch, sha) {
      const r = await call("PATCH", `/git/refs/heads/${seg(branch)}`, { sha, force: false });
      if (r.status === 409 || r.status === 422) return "conflict";
      must(r, "update_ref");
      return "ok";
    },
  };
}
