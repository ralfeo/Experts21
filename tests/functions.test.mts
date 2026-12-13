// End-to-end tests of the Netlify Functions against a local mock of the Anthropic API.
// They run the real handlers (config, agent, step-stream, step-background, step-status)
// and assert on what the functions send to the API: the right model per agent, the agent's
// own definition, preloaded skills and knowledge in the system prompt, prompt caching,
// the calculate tool, refusal fallbacks, password protection and payload validation.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { startMockAnthropic } from "./mock-anthropic.mjs";
import { evaluate, runCalculations } from "../netlify/lib/calculator.ts";
import { buildSystemPrompt, getAgent, team } from "../netlify/lib/team.ts";
import { setJobStore, type JobRecord } from "../netlify/lib/jobs.ts";
import configFn from "../netlify/functions/config.mts";
import agentFn from "../netlify/functions/agent.mts";
import streamFn from "../netlify/functions/step-stream.mts";
import backgroundFn from "../netlify/functions/step-background.mts";
import statusFn from "../netlify/functions/step-status.mts";

let mock: Awaited<ReturnType<typeof startMockAnthropic>>;
const memory = new Map<string, JobRecord>();

before(async () => {
  mock = await startMockAnthropic();
  process.env.ANTHROPIC_BASE_URL = mock.url;
  process.env.ANTHROPIC_API_KEY = "test-key";
  delete process.env.APP_PASSWORD;
  delete process.env.EXECUTION_MODE;
  setJobStore({
    async get(id) { return memory.get(id) ?? null; },
    async set(rec) { memory.set(rec.id, structuredClone(rec)); },
    async delete(id) { memory.delete(id); },
  });
});
after(() => mock.server.close());

const post = (url: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`http://localhost${url}`, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });

async function streamStep(step: unknown, headers: Record<string, string> = {}) {
  const res = await streamFn(post("/api/step-stream", { step }, headers));
  if (res.status !== 200) return { status: res.status, events: [] as any[], body: await res.json() };
  const text = await res.text();
  return { status: 200, events: text.trim().split("\n").map((l) => JSON.parse(l)), body: null };
}

async function backgroundStep(step: unknown) {
  const jobId = crypto.randomUUID();
  await backgroundFn(post("/.netlify/functions/step-background", { jobId, step }));
  const res = await statusFn(new Request(`http://localhost/api/step-status?id=${jobId}&ack=1`));
  return { jobId, status: res.status, rec: (await res.json()) as JobRecord };
}

const lastRequest = () => mock.requests[mock.requests.length - 1];

describe("calculator tool", () => {
  test("evaluates energy arithmetic exactly", () => {
    assert.equal(evaluate("3100000 + 10*100000*0.18 + 21*100000*0.05"), 3385000);
    assert.equal(evaluate("1860000*3.30 + 1525000*4.60"), 13153000);
    assert.equal(evaluate("18% * 100000"), 18000);
    assert.equal(evaluate("2^3^2"), 512);
    assert.equal(evaluate("round(13153000/10540000 - 1, 4)"), 0.2479);
    assert.equal(evaluate("max(1, 7, 3) + -2"), 5);
    assert.throws(() => evaluate("process.exit()"));
    assert.throws(() => evaluate("1/0"));
    assert.match(runCalculations([{ label: "bad", expression: "2 +" }]), /ERROR/);
  });
});

describe("team data compiled from the repository", () => {
  test("21 public SMEs + 16 technical agents (server-side only), 31 skills and knowledge folders are bundled", () => {
    assert.equal(team.agents.length, 21, "team.agents holds public agents only");
    assert.ok(team.agents.every((a) => a.audience === "public"));
    assert.equal(team.technicalAgents.length, 16);
    assert.ok(team.technicalAgents.every((a) => a.audience === "technical" && a.group === "Technical development team"));
    assert.equal(Object.keys(team.skills).length, 31);
    assert.ok(team.agents.every((a) => a.group !== "Other experts" && a.group !== "Technical development team"), "every public agent has a public sidebar group");
    assert.ok(team.research.some((d) => d.path === "docs/research/florida-energy-market-research.md"));
    for (const a of [...team.agents, ...team.technicalAgents]) {
      assert.ok(a.knowledge.some((d) => d.path === `knowledge/${a.id}/README.md`), `${a.id} README`);
      const prompt = buildSystemPrompt(a);
      assert.ok(prompt.includes(a.body), `${a.id} body in prompt`);
      for (const s of a.skills) assert.ok(prompt.includes(`<skill name="${s}"`), `${a.id} skill ${s}`);
      for (const d of a.knowledge) assert.ok(prompt.includes(`<document path="${d.path}">`), `${a.id} doc ${d.path}`);
    }
    const marcus = getAgent("natural-gas-trader")!;
    assert.ok(marcus.knowledge.some((d) => d.path.endsWith("fictional-gas-procurement-test-report.md")));
  });
});

describe("config and agent info", () => {
  test("config reports models, transport and no secrets", async () => {
    const body = await (await configFn(new Request("http://localhost/api/config"))).json();
    assert.deepEqual(body.models, { opus: "claude-opus-5-5", sonnet: "claude-sonnet-5-5", haiku: "claude-haiku-5-5" });
    assert.equal(body.transport, "background");
    assert.equal(body.apiKeyConfigured, true);
    assert.equal(body.passwordRequired, false);
    assert.ok(!JSON.stringify(body).includes("test-key"));
  });
  test("agent info returns the definition, skills and knowledge", async () => {
    const body = await (await agentFn(new Request("http://localhost/api/agent?id=natural-gas-trader"))).json();
    assert.equal(body.name, "Marcus");
    assert.match(body.definition, /^---\nname: natural-gas-trader/);
    assert.ok(body.skills.find((s: any) => s.name === "procurement-strategy-comparison").body.length > 100);
    assert.equal((await agentFn(new Request("http://localhost/api/agent?id=nobody"))).status, 404);
  });
});

describe("individual agent chat (stream transport)", () => {
  test("Marcus answers with his own definition, skills and knowledge on Sonnet", async () => {
    const { status, events } = await streamStep({ kind: "chat", agent: "natural-gas-trader", messages: [{ role: "user", content: "Compare fixed vs spot." }] });
    assert.equal(status, 200);
    const done = events.find((e) => e.type === "done");
    assert.ok(done, JSON.stringify(events));
    assert.match(done.text, /Hello, I am Marcus \(Senior Natural Gas Trader\)\. Mode: Direct chat\./);
    assert.match(done.text, /Knowledge loaded: true/);
    assert.ok(events.some((e) => e.type === "text"), "text was streamed");
    const req = lastRequest();
    assert.equal(req.body.model, "claude-sonnet-5-5");
    assert.equal(req.body.fallbacks, "default");
    assert.match(String(req.headers["anthropic-beta"]), /server-side-fallback-2026-07-01/);
    assert.equal(req.body.system[0].cache_control.type, "ephemeral");
    assert.ok(req.body.system[0].text.includes("fictional-gas-procurement-test-report.md"));
    assert.equal(req.body.tools[0].name, "calculate");
    assert.equal(req.body.tools[0].eager_input_streaming, true);
    assert.equal(req.body.output_config.effort, "medium");
    assert.equal(req.body.thinking, undefined);
  });
  test("multi-turn history is sent; Haiku agents get no fallback parameter", async () => {
    const { events } = await streamStep({ kind: "chat", agent: "research-librarian", messages: [
      { role: "user", content: "Hi" }, { role: "assistant", content: "Hello" }, { role: "user", content: "Sources?" }] });
    assert.match(events.at(-1).text, /Libby.*Turns seen: 3/s);
    assert.equal(lastRequest().body.model, "claude-haiku-5-5");
    assert.equal(lastRequest().body.fallbacks, undefined);
  });
  test("Opus agents use the Opus model", async () => {
    await streamStep({ kind: "chat", agent: "financial-analyst", messages: [{ role: "user", content: "Budget?" }] });
    assert.equal(lastRequest().body.model, "claude-opus-5-5");
  });
  test("invalid payloads are rejected", async () => {
    assert.equal((await streamStep({ kind: "chat", agent: "nobody", messages: [{ role: "user", content: "x" }] })).status, 400);
    assert.equal((await streamStep({ kind: "rm -rf" })).status, 400);
    assert.equal((await streamStep({ kind: "chat", agent: "power-trader", messages: [{ role: "assistant", content: "x" }] })).status, 400);
  });
  test("a bad API key surfaces as a clear error event", async () => {
    process.env.ANTHROPIC_API_KEY = "wrong";
    const { events } = await streamStep({ kind: "chat", agent: "power-trader", messages: [{ role: "user", content: "x" }] });
    process.env.ANTHROPIC_API_KEY = "test-key";
    assert.equal(events.at(-1).type, "error");
    assert.match(events.at(-1).message, /rejected the API key/);
  });
});

describe("whole-team coordination through the orchestrator (background transport)", () => {
  test("plan -> experts by stage -> auditor with calculate tool -> consolidated answer", async () => {
    const question = "HYPOTHETICAL heat wave: what is our July fuel cost?";
    // 1. Olivia plans (structured output); unknown agents are dropped, attachments validated
    const p = await backgroundStep({ kind: "plan", question, history: [] });
    assert.equal(p.rec.status, "done", JSON.stringify(p.rec));
    const planReq = mock.requests.at(-1)!;
    assert.equal(planReq.body.model, "claude-opus-5-5");
    assert.equal(planReq.body.output_config.format.type, "json_schema");
    assert.ok(planReq.body.system[0].text.includes("You are **Olivia**"));
    const plan = p.rec.plan!;
    assert.deepEqual(plan.experts.map((e) => e.agent), ["meteorologist", "natural-gas-trader", "financial-analyst"]);
    assert.deepEqual(plan.experts[1].attachments, ["knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md"]);
    assert.equal(memory.has(p.jobId), false, "finished job deleted after ack");

    // 2. Experts, each with its own definition and model; stage 2 sees stage 1
    const results: any[] = [];
    for (const stage of [1, 2]) {
      const prior = [...results];
      for (const expert of plan.experts.filter((e) => e.stage === stage)) {
        const r = await backgroundStep({ kind: "expert", question, history: [], expert, prior });
        assert.equal(r.rec.status, "done");
        const a = getAgent(expert.agent)!;
        assert.match(r.rec.text, new RegExp(`I am ${a.name} .*Mode: Team mode\\.`));
        const req = mock.requests.at(-1)!;
        assert.equal(req.body.model, { opus: "claude-opus-5-5", sonnet: "claude-sonnet-5-5", haiku: "claude-haiku-5-5" }[a.model]);
        const userText = req.body.messages[0].content as string;
        assert.ok(userText.includes(expert.brief));
        if (stage === 2) assert.ok(userText.includes('<expert_input agent="meteorologist"'));
        if (expert.agent === "natural-gas-trader") assert.ok(userText.includes('<document path="knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md">'));
        results.push({ agent: a.id, name: a.name, title: a.title, brief: expert.brief, text: r.rec.text, ok: true });
      }
    }

    // 3. Quinn verifies with the calculate tool (two API calls: tool_use, then final)
    const before = mock.requests.length;
    const audit = await backgroundStep({ kind: "audit", question, results });
    assert.equal(audit.rec.status, "done", JSON.stringify(audit.rec));
    assert.equal(mock.requests.length - before, 2, "tool loop made a second call");
    assert.equal(mock.requests.at(-1)!.body.model, "claude-haiku-5-5");
    const toolResult = mock.requests.at(-1)!.body.messages.at(-1).content[0];
    assert.equal(toolResult.type, "tool_result");
    assert.match(toolResult.content, /Total requirement: .* = 3,385,000/);
    assert.match(toolResult.content, /Projected cost: .* = 13,153,000/);
    assert.match(audit.rec.text, /Overall: PASS/);

    // 4. Olivia consolidates with the expert inputs and the audit
    const s = await backgroundStep({ kind: "synthesize", question, history: [], plan, results, audit: audit.rec.text });
    assert.equal(s.rec.status, "done");
    assert.match(s.rec.text, /I am Olivia .*Mode: Team mode: consolidation/);
    const synthUser = mock.requests.at(-1)!.body.messages[0].content as string;
    for (const r of results) assert.ok(synthUser.includes(`<expert_input agent="${r.agent}"`));
    assert.ok(synthUser.includes("Calculation-auditor verification (Quinn)"));
  });
});

describe("password protection (APP_PASSWORD)", () => {
  test("requests without the right password are refused", async () => {
    process.env.APP_PASSWORD = "s3cret";
    try {
      const cfg = await (await configFn(new Request("http://localhost/api/config"))).json();
      assert.equal(cfg.passwordRequired, true);
      assert.equal(cfg.authorized, false);
      const ok = await (await configFn(new Request("http://localhost/api/config", { headers: { "x-energyiq-password": "s3cret" } }))).json();
      assert.equal(ok.authorized, true);
      assert.equal((await streamStep({ kind: "chat", agent: "power-trader", messages: [{ role: "user", content: "x" }] })).status, 401);
      assert.equal((await streamStep({ kind: "chat", agent: "power-trader", messages: [{ role: "user", content: "x" }] }, { "x-energyiq-password": "wrong" })).status, 401);
      assert.equal((await streamStep({ kind: "chat", agent: "power-trader", messages: [{ role: "user", content: "x" }] }, { "x-energyiq-password": "s3cret" })).status, 200);
      assert.equal((await agentFn(new Request("http://localhost/api/agent?id=power-trader"))).status, 401);
      const jobId = crypto.randomUUID();
      const n = mock.requests.length;
      await backgroundFn(post("/.netlify/functions/step-background", { jobId, step: { kind: "plan", question: "x", history: [] } }));
      assert.equal(memory.has(jobId), false, "no job created");
      assert.equal(mock.requests.length, n, "no API call made");
      assert.equal((await statusFn(new Request(`http://localhost/api/step-status?id=${jobId}`))).status, 401);
    } finally {
      delete process.env.APP_PASSWORD;
    }
  });
});
