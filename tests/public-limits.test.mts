// Public-demo usage limits: per-IP, site-wide and team caps, input validation, and privacy of the counters.
// Uses an in-memory store and the mock Anthropic API (no key, no cost).
import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { startMockAnthropic } from "./mock-anthropic.mjs";
import { setJobStore, type JobRecord } from "../netlify/lib/jobs.ts";
import { clientKey, LIMIT_MESSAGE, setPublicStore } from "../netlify/lib/public-limits.ts";
import { MemoryStudioStore } from "../netlify/lib/studio/store.ts";
import streamFn from "../netlify/functions/step-stream.mts";
import backgroundFn from "../netlify/functions/step-background.mts";
import statusFn from "../netlify/functions/step-status.mts";
import configFn from "../netlify/functions/config.mts";

let mock: Awaited<ReturnType<typeof startMockAnthropic>>;
let store: MemoryStudioStore;
const jobs = new Map<string, JobRecord>();
const LIMIT_VARS = ["PUBLIC_STEPS_PER_IP_HOUR", "PUBLIC_DAILY_STEP_CAP", "PUBLIC_TEAM_RUNS_PER_IP_DAY", "PUBLIC_DAILY_TEAM_CAP"];

before(async () => {
  mock = await startMockAnthropic();
  process.env.ANTHROPIC_BASE_URL = mock.url;
  process.env.ANTHROPIC_API_KEY = "test-key";
  delete process.env.APP_PASSWORD;
  setJobStore({
    async get(id) { return jobs.get(id) ?? null; },
    async set(rec) { jobs.set(rec.id, structuredClone(rec)); },
    async delete(id) { jobs.delete(id); },
  });
});
after(() => { mock.server.close(); setPublicStore(null); for (const v of LIMIT_VARS) delete process.env[v]; });
beforeEach(() => {
  store = new MemoryStudioStore();
  setPublicStore(store);
  for (const v of LIMIT_VARS) delete process.env[v];
});

const post = (body: unknown) =>
  new Request("http://localhost/api/step-stream", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const chat = (content = "Compare fixed vs spot.", agent = "natural-gas-trader") => ({ step: { kind: "chat", agent, messages: [{ role: "user", content }] } });
const plan = { step: { kind: "plan", question: "HYPOTHETICAL: July fuel cost?", history: [] } };
const ctx = (ip: string) => ({ ip }) as any;

describe("public usage limits", () => {
  test("per-IP hourly step limit returns 429 with the message and Retry-After; other IPs are unaffected", async () => {
    process.env.PUBLIC_STEPS_PER_IP_HOUR = "2";
    assert.equal((await streamFn(post(chat()), ctx("203.0.113.5"))).status, 200);
    assert.equal((await streamFn(post(chat()), ctx("203.0.113.5"))).status, 200);
    const res = await streamFn(post(chat()), ctx("203.0.113.5"));
    assert.equal(res.status, 429);
    assert.deepEqual(await res.json(), { error: "rate_limited", message: LIMIT_MESSAGE });
    const retry = Number(res.headers.get("retry-after"));
    assert.ok(retry >= 1 && retry <= 3600, `Retry-After ${retry}`);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal((await streamFn(post(chat()), ctx("203.0.113.6"))).status, 200);
  });

  test("site-wide daily step cap applies across IPs", async () => {
    process.env.PUBLIC_DAILY_STEP_CAP = "2";
    assert.equal((await streamFn(post(chat()), ctx("198.51.100.1"))).status, 200);
    assert.equal((await streamFn(post(chat()), ctx("198.51.100.2"))).status, 200);
    assert.equal((await streamFn(post(chat()), ctx("198.51.100.3"))).status, 429);
  });

  test("team runs (orchestrator plan step) are limited per IP and site-wide", async () => {
    process.env.PUBLIC_TEAM_RUNS_PER_IP_DAY = "1";
    assert.equal((await streamFn(post(plan), ctx("192.0.2.1"))).status, 200);
    assert.equal((await streamFn(post(plan), ctx("192.0.2.1"))).status, 429, "second team run from the same IP");
    assert.equal((await streamFn(post(chat()), ctx("192.0.2.1"))).status, 200, "single-agent chat still allowed");
    process.env.PUBLIC_DAILY_TEAM_CAP = "1";
    assert.equal((await streamFn(post(plan), ctx("192.0.2.2"))).status, 429, "site-wide team cap already used by the first run");
  });

  test("background transport reports the limit as the job error (Netlify has already answered 202)", async () => {
    process.env.PUBLIC_STEPS_PER_IP_HOUR = "1";
    const run = async () => {
      const jobId = crypto.randomUUID();
      await backgroundFn(new Request("http://localhost/.netlify/functions/step-background", { method: "POST", body: JSON.stringify({ jobId, ...chat() }) }), ctx("192.0.2.9"));
      return (await (await statusFn(new Request(`http://localhost/api/step-status?id=${jobId}&ack=1`))).json()) as JobRecord;
    };
    assert.equal((await run()).status, "done");
    const second = await run();
    assert.equal(second.status, "error");
    assert.equal(second.error, LIMIT_MESSAGE);
  });

  test("oversized messages, long conversations and unknown/technical agents are rejected before any quota is used", async () => {
    const big = await streamFn(post(chat("x".repeat(4001))), ctx("192.0.2.20"));
    assert.equal(big.status, 400);
    assert.match((await big.json()).error, /too long/);
    assert.equal((await streamFn(post(chat("x".repeat(4000))), ctx("192.0.2.20"))).status, 200);
    const turns = Array.from({ length: 21 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: "hi" }));
    assert.equal((await streamFn(post({ step: { kind: "chat", agent: "power-trader", messages: turns } }), ctx("192.0.2.20"))).status, 400);
    const tech = await streamFn(post(chat("hi", "security-engineer")), ctx("192.0.2.20"));
    const none = await streamFn(post(chat("hi", "no-such-agent")), ctx("192.0.2.20"));
    assert.equal(tech.status, none.status, "technical and nonexistent agents are indistinguishable");
    assert.equal((await tech.json()).error.replace("security-engineer", "X"), (await none.json()).error.replace("no-such-agent", "X"));
    const used = await store.get<{ n: number }>(`steps/all/${Math.floor(Date.now() / 86_400_000) * 86_400_000}`);
    assert.equal(used?.data.n, 1, "only the one valid request was charged");
  });

  test("counters never contain the raw IP", async () => {
    await streamFn(post(chat()), ctx("203.0.113.77"));
    assert.ok(store.data.size > 0);
    for (const [k, v] of store.data) assert.ok(!k.includes("203.0.113.77") && !v.json.includes("203.0.113.77"), k);
    assert.ok([...store.data.keys()].some((k) => k.includes(clientKey("203.0.113.77"))));
  });

  test("config exposes publicDemo and no new secrets", async () => {
    const body = await (await configFn(new Request("http://localhost/api/config"))).json();
    assert.equal(body.publicDemo, true);
    assert.ok(!JSON.stringify(body).includes("test-key"));
  });
});
