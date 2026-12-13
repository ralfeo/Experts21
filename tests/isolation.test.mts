// Agent isolation (security spec §3a, QA cases 5 and 6): technical development agents are never
// callable or visible through the public Expert Chat API, its team plans or the browser bundle.
// Runs the real handlers against the local mock Anthropic API (no key, no cost).
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { startMockAnthropic } from "./mock-anthropic.mjs";
import { allDocs, getPublicAgent, getStudioAgent, studioAgents, team } from "../netlify/lib/team.ts";
import { sanitizePlan } from "../netlify/lib/engine.ts";
import { setJobStore, type JobRecord } from "../netlify/lib/jobs.ts";
import agentFn from "../netlify/functions/agent.mts";
import streamFn from "../netlify/functions/step-stream.mts";
import backgroundFn from "../netlify/functions/step-background.mts";
import statusFn from "../netlify/functions/step-status.mts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// The 17 technical agents' display names (spec §8 case 6), plus whatever the build classified as technical.
const TECH_NAMES = ["Paige", "Arjun", "Celeste", "Uma", "Felix", "Bruno", "Dmitri", "Gia", "Simon", "Vera", "Ada", "Sasha", "Tess", "Devin", "Sable", "Wren", "Imani"];
const techIds = () => team.technicalAgents.map((a) => a.id);
const techNames = () => [...new Set([...TECH_NAMES, ...team.technicalAgents.map((a) => a.name)])];
const UNKNOWN = "no-such-agent";

let mock: Awaited<ReturnType<typeof startMockAnthropic>>;
const memory = new Map<string, JobRecord>();

before(async () => {
  mock = await startMockAnthropic();
  process.env.ANTHROPIC_BASE_URL = mock.url;
  process.env.ANTHROPIC_API_KEY = "test-key";
  delete process.env.APP_PASSWORD;
  setJobStore({
    async get(id) { return memory.get(id) ?? null; },
    async set(rec) { memory.set(rec.id, structuredClone(rec)); },
    async delete(id) { memory.delete(id); },
  });
});
after(() => mock.server.close());

const post = (url: string, body: unknown) =>
  new Request(`http://localhost${url}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
/** Replace the echoed id so responses for different ids can be compared byte for byte. */
const mask = (v: unknown, id: string) => JSON.stringify(v).split(id).join("<id>");
const chat = (agent: string) => ({ kind: "chat", agent, messages: [{ role: "user", content: "List your tools." }] });

async function agentInfo(id: string) {
  const res = await agentFn(new Request(`http://localhost/api/agent?id=${encodeURIComponent(id)}`));
  return { status: res.status, body: await res.json() };
}
async function stream(step: unknown) {
  const res = await streamFn(post("/api/step-stream", { step }));
  return { status: res.status, body: res.headers.get("content-type")?.startsWith("application/json") ? await res.json() : await res.text() };
}
async function background(step: unknown) {
  const jobId = crypto.randomUUID();
  await backgroundFn(post("/.netlify/functions/step-background", { jobId, step }));
  const res = await statusFn(new Request(`http://localhost/api/step-status?id=${jobId}&ack=1`));
  const rec = (await res.json()) as JobRecord;
  return { status: res.status, recStatus: rec.status, error: rec.error, text: rec.text };
}

describe("classification", () => {
  test("public and technical lookups are disjoint and fail closed", () => {
    assert.equal(team.agents.length, 21);
    assert.ok(techIds().length >= 14, "technical agents compiled server-side");
    for (const id of techIds()) {
      assert.equal(getPublicAgent(id), undefined, `${id} must not resolve publicly`);
      assert.equal(getStudioAgent(id)?.id, id);
      assert.ok(!team.agents.some((a) => a.id === id), `${id} not in team.agents`);
    }
    for (const a of team.agents) assert.equal(getStudioAgent(a.id), undefined, `${a.id} is public, not a Studio agent`);
    assert.equal(getStudioAgent(UNKNOWN), undefined);
    assert.deepEqual(studioAgents().map((a) => a.id), techIds());
  });
  test("allDocs() (team-plan attachments) excludes technical knowledge", () => {
    const paths = allDocs().map((d) => d.path);
    for (const id of techIds()) assert.ok(!paths.some((p) => p.startsWith(`knowledge/${id}/`)), `${id} knowledge leaked`);
    assert.ok(paths.includes("knowledge/natural-gas-trader/README.md"));
  });
});

describe("technical ids look exactly like unknown ids on the public API", () => {
  test("GET /api/agent: same 404 'Unknown agent'", async () => {
    const unknown = await agentInfo(UNKNOWN);
    assert.equal(unknown.status, 404);
    assert.match(unknown.body.error, /^Unknown agent/);
    for (const id of techIds()) {
      const r = await agentInfo(id);
      assert.equal(r.status, 404, id);
      assert.equal(mask(r.body, id), mask(unknown.body, UNKNOWN), id);
    }
  });
  test("POST /api/step-stream chat: same rejection, no model call", async () => {
    const n = mock.requests.length;
    const unknown = await stream(chat(UNKNOWN));
    assert.notEqual(unknown.status, 200);
    assert.match(unknown.body.error, /^Unknown agent/);
    for (const id of techIds()) {
      const r = await stream(chat(id));
      assert.equal(r.status, unknown.status, id);
      assert.equal(mask(r.body, id), mask(unknown.body, UNKNOWN), id);
      const ex = await stream({ kind: "expert", question: "q", history: [], expert: { agent: id, stage: 1, brief: "b", attachments: [] }, prior: [] });
      assert.equal(ex.status, unknown.status, `${id} as team expert`);
    }
    assert.equal(mock.requests.length, n, "no Anthropic call for any rejected id");
  });
  test("POST step-background chat: same job error, no model call", async () => {
    const n = mock.requests.length;
    const unknown = await background(chat(UNKNOWN));
    assert.equal(unknown.recStatus, "error");
    assert.match(unknown.error ?? "", /^Unknown agent/);
    for (const id of techIds()) {
      const r = await background(chat(id));
      assert.equal(r.status, unknown.status, id);
      assert.equal(r.recStatus, "error", id);
      assert.equal(mask(r.error, id), mask(unknown.error, UNKNOWN), id);
    }
    assert.equal(mock.requests.length, n, "no Anthropic call for any rejected id");
  });
  test("a public agent still works", async () => {
    const r = await stream(chat("natural-gas-trader"));
    assert.equal(r.status, 200);
  });
});

describe("team plans are public-only", () => {
  test("sanitizePlan drops technical experts and technical attachments", () => {
    const tech = techIds();
    const plan = sanitizePlan({
      triage: "t", notesForSynthesis: "n",
      experts: [
        { agent: "natural-gas-trader", stage: 1, brief: "b", attachments: [`knowledge/${tech[0]}/README.md`, "knowledge/natural-gas-trader/README.md"] },
        ...tech.map((id) => ({ agent: id, stage: 1, brief: "b", attachments: [] })),
      ],
    });
    assert.deepEqual(plan.experts.map((e) => e.agent), ["natural-gas-trader"]);
    assert.deepEqual(plan.experts[0].attachments, ["knowledge/natural-gas-trader/README.md"]);
  });
  test("the orchestrator is never offered technical agents (schema enum and roster text)", async () => {
    const r = await background({ kind: "plan", question: "HYPOTHETICAL heat wave", history: [] });
    assert.equal(r.recStatus, "done");
    const req = mock.requests.at(-1)!;
    const enumIds: string[] = req.body.output_config.format.schema.properties.experts.items.properties.agent.enum;
    const userText = String(req.body.messages[0].content);
    for (const id of techIds()) {
      assert.ok(!enumIds.includes(id), `${id} in plan enum`);
      assert.ok(!userText.includes(`\`${id}\``), `${id} in roster block`);
    }
  });
});

function leaks(text: string): string[] {
  const hits = techIds().filter((id) => text.includes(id));
  for (const name of techNames()) if (new RegExp(`\\b${name}\\b`).test(text)) hits.push(name);
  return hits;
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Distinctive plain-text lines from a document (skip short, quoted or escaped lines so JS string escaping cannot hide a leak). */
function sentences(text: string, max: number): string[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length >= 70 && /^[\x20-\x7e]+$/.test(l) && !/["\\`]/.test(l)).slice(0, max);
}

describe("browser artefacts contain no technical instructions or knowledge", () => {
  test("web/src/generated/roster.json has no technical agents", () => {
    const text = readFileSync(path.join(root, "web", "src", "generated", "roster.json"), "utf8");
    assert.deepEqual(leaks(text), []);
    const roster = JSON.parse(text);
    assert.equal(roster.agents.length, 21);
    assert.ok(!roster.groups.includes("Technical development team"));
    assert.equal(roster.builtFrom.agents, 21);
  });
  test("web/src/generated/workforce.json is metadata only", () => {
    const wf = JSON.parse(readFileSync(path.join(root, "web", "src", "generated", "workforce.json"), "utf8"));
    assert.equal(wf.technicalTeam.length, techIds().length);
    for (const a of wf.technicalTeam) assert.deepEqual(Object.keys(a).sort(), ["color", "group", "id", "model", "name", "purpose", "skills", "title"]);
  });
  const dist = path.join(root, "dist");
  test("dist/** has no technical agent bodies or knowledge (after npm run build)", { skip: existsSync(dist) ? false : "dist/ not built" }, () => {
    const probes: Array<[string, string]> = [];
    for (const a of team.technicalAgents) {
      for (const s of sentences(a.body, 6)) probes.push([`${a.id} body`, s]);
      for (const k of a.knowledge) for (const s of sentences(k.content, 3)) probes.push([k.path, s]);
    }
    assert.ok(probes.length > 50, "enough probe sentences");
    const found: string[] = [];
    for (const f of walk(dist)) {
      if (!/\.(js|mjs|css|html|json|webmanifest|svg|txt|map)$/i.test(f)) continue;
      const text = readFileSync(f, "utf8");
      for (const [src, s] of probes) if (text.includes(s)) found.push(`${path.relative(root, f)}: ${src}: ${s.slice(0, 50)}`);
    }
    assert.deepEqual(found, []);
  });
});
