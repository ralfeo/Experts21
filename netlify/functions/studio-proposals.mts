// Change proposals (session required; every POST also needs the CSRF headers).
//   GET  /api/studio/proposals                  -> { proposals: [summary] }
//   GET  /api/studio/proposals/:id              -> { proposal } with unified diffs and per-file SHA-256 (no file bodies)
//   POST /api/studio/proposals/:id/approve      { password, contentHash, confirmHighImpact? } -> 200 { status:"committed", commitSha }
//        401 wrong password | 403 commits disabled | 404 | 409 already processed / stale / hash mismatch
//        422 revalidation failed | 429 locked out or daily cap | 502 GitHub failure
//   POST /api/studio/proposals/:id/reject       -> 200 { status:"rejected" }
// Proposals are created only by agents through the propose_change chat tool; there is no create endpoint.
import type { Config } from "@netlify/functions";
import { BadBody, guard, readBody, studioJson, shielded } from "../lib/studio/guard.ts";
import { approveProposal, getProposal, listProposals, rejectProposal } from "../lib/studio/proposals.ts";

export default shielded(async (req: Request, context: unknown) => {
  const g = await guard(req, context, { methods: ["GET", "POST"], session: "required" });
  if (g instanceof Response) return g;
  const parts = new URL(req.url).pathname.replace(/^\/api\/studio\/proposals\/?/, "").split("/").filter(Boolean);
  const [id, action] = parts;
  const out = (r: { status: number; body: unknown }) => studioJson(r.body, r.status);

  if (req.method === "GET") {
    if (parts.length === 0) return out(await listProposals(g));
    if (parts.length === 1) return out(await getProposal(g, id));
    return studioJson({ error: "Not found" }, 404);
  }
  if (parts.length !== 2 || (action !== "approve" && action !== "reject")) return studioJson({ error: "Not found" }, 404);
  if (action === "reject") return out(await rejectProposal(g, id));
  let body: Record<string, unknown>;
  try { body = await readBody(req, 10_000); } catch (e) { return studioJson({ error: e instanceof BadBody ? e.message : "Bad request" }, 400); }
  return out(await approveProposal(g, id, { password: body.password, contentHash: body.contentHash, confirmHighImpact: body.confirmHighImpact }));
});

export const config: Config = { path: ["/api/studio/proposals", "/api/studio/proposals/*"] };
