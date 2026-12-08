// A local stand-in for the Anthropic Messages API (streaming SSE) used by the tests.
// It answers in character from the agent name it finds in the system prompt, returns a
// JSON team plan when a json_schema output format is requested, and exercises the
// calculate tool loop for the calculation-auditor. It records every request so tests can
// assert what the functions actually sent (model, system prompt contents, tools, betas).
import http from "node:http";

export function startMockAnthropic(port = 0) {
  const requests = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const json = JSON.parse(body || "{}");
      requests.push({ url: req.url, headers: req.headers, body: json });
      const key = req.headers["x-api-key"] ?? String(req.headers.authorization ?? "").replace(/^Bearer /, "");
      if (key !== "test-key") {
        res.writeHead(401, { "content-type": "application/json" });
        res.end(JSON.stringify({ type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } }));
        return;
      }
      const system = (json.system ?? []).map((b) => b.text).join("\n");
      const who = /You are \*\*([^*]+)\*\*, (.+?) on the EnergyIQ/.exec(system);
      const name = who?.[1] ?? "Unknown";
      const msgs = json.messages ?? [];
      const last = msgs[msgs.length - 1];
      const hasToolResult = Array.isArray(last?.content) && last.content.some((b) => b.type === "tool_result");
      const firstUser = typeof msgs[0]?.content === "string" ? msgs[0].content : "";

      let blocks; let stop = "end_turn";
      if (json.output_config?.format?.type === "json_schema") {
        const plan = {
          triage: "Heat-wave fuel cost question: weather and load drive volume, then procurement, risk and finance.",
          experts: [
            { agent: "meteorologist", stage: 1, brief: "Quantify the heat wave in CDD.", attachments: [] },
            { agent: "natural-gas-trader", stage: 2, brief: "Compare procurement options for the open position.", attachments: ["knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md"] },
            { agent: "financial-analyst", stage: 2, brief: "Cost, variance and exposure.", attachments: [] },
            { agent: "not-a-real-agent", stage: 1, brief: "should be dropped", attachments: [] },
          ],
          notesForSynthesis: "Cover cost, variance, exposure, recommendation.",
        };
        blocks = [{ type: "text", text: JSON.stringify(plan) }];
      } else if (json.tools?.length && name === "Quinn" && !hasToolResult) {
        blocks = [
          { type: "text", text: "Recomputing from the original inputs." },
          { type: "tool_use", id: "toolu_mock_1", name: "calculate", input: { calculations: [{ label: "Total requirement", expression: "3100000 + 10*100000*0.18 + 21*100000*0.05" }, { label: "Projected cost", expression: "1860000*3.30 + 1525000*4.60" }] } },
        ];
        stop = "tool_use";
      } else if (hasToolResult) {
        const result = last.content.find((b) => b.type === "tool_result").content;
        blocks = [{ type: "text", text: `| Item | Recomputed | Verdict |\n|---|---|---|\n| calc | ${String(result).split("\n").join(" ; ")} | PASS |\n\nOverall: PASS` }];
      } else {
        const mode = /^\[([^\]]+)\]/.exec(firstUser)?.[1] ?? "none";
        const knowledge = system.includes("# Knowledge base (Step 0 materials)") && system.includes("docs/research/florida-energy-market-research.md");
        const skills = (system.match(/<skill name="/g) ?? []).length;
        blocks = [{ type: "text", text: `Hello, I am ${name} (${who?.[2] ?? "?"}). Mode: ${mode}. Skills loaded: ${skills}. Knowledge loaded: ${knowledge}. Turns seen: ${msgs.length}.\n\n| Item | Value |\n|---|---|\n| Requirement | 3,385,000 MMBtu |` }];
      }

      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
      const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify({ type: event, ...data })}\n\n`);
      send("message_start", { message: { id: "msg_mock", type: "message", role: "assistant", model: json.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 100, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } });
      blocks.forEach((b, i) => {
        if (b.type === "text") {
          send("content_block_start", { index: i, content_block: { type: "text", text: "" } });
          for (const chunk of b.text.match(/[\s\S]{1,40}/g)) send("content_block_delta", { index: i, delta: { type: "text_delta", text: chunk } });
        } else {
          send("content_block_start", { index: i, content_block: { type: "tool_use", id: b.id, name: b.name, input: {} } });
          send("content_block_delta", { index: i, delta: { type: "input_json_delta", partial_json: JSON.stringify(b.input) } });
        }
        send("content_block_stop", { index: i });
      });
      send("message_delta", { delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 42 } });
      send("message_stop", {});
      res.end();
    });
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve({ server, requests, url: `http://127.0.0.1:${server.address().port}` })));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  const port = Number(process.env.MOCK_PORT ?? 4010);
  startMockAnthropic(port).then(({ url }) => console.log(`Mock Anthropic API listening on ${url}`));
}
