# Claude API: Messages, streaming, tool use, prompt caching, model IDs

- **Title:** Claude API facts for the EnergyIQ server functions (Messages API, streaming, tools, caching, models)
- **Date retrieved:** 2026-12-12
- **Status:** PUBLIC-VERIFIED
- **Sources (official, Anthropic platform docs):**
  - Models overview (content served from this URL; the old docs.anthropic.com path redirects here): https://platform.claude.com/docs/en/models/overview
  - Messages API: https://platform.claude.com/docs/en/api/messages
  - Streaming Messages: https://platform.claude.com/docs/en/build-with-claude/streaming
  - Tool use overview: https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview
  - Prompt caching: https://platform.claude.com/docs/en/build-with-claude/prompt-caching

## Executive summary
The three model IDs in use here are current and valid: `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`. Prompt caching can cut repeated system-prompt cost sharply, with cache reads at 5% of base input price for Opus 5.5 and Sonnet 5.5. Prices below are list prices per million tokens (MTok) from the docs. Verify before any budget use.

## Model IDs in use

| Tier (CLAUDE.md) | API ID | Base input / output per MTok | Context | Max output | Retirement (not sooner than) |
|---|---|---|---|---|---|
| opus | `claude-opus-5-5` | $4 / $20 | 1M | 128K | Sep 22, 2027 |
| sonnet | `claude-sonnet-5-5` | $2 / $10 | 1M | 128K | Sep 28, 2027 |
| haiku | `claude-haiku-5-5` | from $0.10 / from $0.50 | 1M | 128K | Oct 7, 2027 |

[VERIFIED] Models overview. Each ID is a pinned snapshot. Also listed: `claude-fable-5-2` and `claude-mythos-5-2` (limited availability). Models overview.

## Messages API
- Endpoint: `POST https://api.anthropic.com/v1/messages`. [VERIFIED] Messages API.
- Required body: `model`, `max_tokens`, `messages` (alternating `user` and `assistant`). [VERIFIED] Messages API.
- Optional: `system`, `tools`, `tool_choice`, `stream`, `stop_sequences`, `thinking`, `metadata`, `output_config`, `cache_control`. [VERIFIED] Messages API.
- Auth header `x-api-key`. [CONTEXT] standard API auth; the excerpt read was truncated before this header's table entry. Keep the key server-side only.
- **Version header conflict:** the Messages API page's example uses `anthropic-version: 2023-06-01` and lists the header as optional; the tool-use page's examples use `2026-10-21`. Verify the value to pin at the Messages API URL above before coding.
- Response: `content` (array of typed blocks such as `text` or `tool_use`), `stop_reason`, `usage` (token counts). [CONTEXT] Field names confirmed in tool-use examples; the full response schema was not read.

## Streaming
- Set `"stream": true` to receive server-sent events (SSE). [VERIFIED] Streaming page.
- Event sequence: `message_start`, `content_block_start`, repeated `content_block_delta`, `content_block_stop`, `message_delta`, `message_stop`. [CONTEXT] standard SSE event names; verify the full list at the Streaming URL.
- Deltas arrive for text, tool-use input and thinking. [VERIFIED] Streaming page.
- Netlify streamed functions allow 60 s and 20 MB (see netlify-platform.md). Plan long answers to fit, or split work across requests.

## Tool use
- Each tool has `name`, `description` and `input_schema` (JSON Schema). [VERIFIED] Tool use overview.
- Client tools run in your application. Claude returns `stop_reason: "tool_use"` with `tool_use` blocks. Your code runs the tool and returns a `tool_result` in a user message, with matching `tool_use_id`. [VERIFIED] Tool use overview.
- Server tools (for example `web_search`, `web_fetch`, `code_execution`) run on Anthropic's infrastructure. [VERIFIED] Tool use overview.
- `tool_choice` can be `auto` (default), `any`, `tool`, or `none`; `disable_parallel_tool_use` limits to one call per turn. [VERIFIED] Tool use overview.
- Strict schema conformance: `strict: true` on a custom tool. [VERIFIED] Tool use overview.
- Tool definitions add system-prompt tokens per request (for example 286 tokens for Haiku 5.5 with `auto`). [VERIFIED] Tool use overview pricing table.

## Prompt caching
- Add `"cache_control": {"type": "ephemeral"}` to a content block (for example the system prompt). The cache covers `tools`, `system`, then `messages` up to that block. [VERIFIED]
- TTL: 5 minutes by default, refreshed on each hit. 1-hour option: `"ttl": "1h"`. A 1-hour entry must come before a 5-minute entry. [VERIFIED]
- Minimum cacheable length: 512 tokens for Opus 5.5, Sonnet 5.5 and Haiku 5.5. Shorter prompts are not cached and return no error. [VERIFIED]
- Multipliers: 5-minute write 1.25x base; 1-hour write 2x; read 0.1x by default, 0.05x for Opus 5.5 and Sonnet 5.5. [VERIFIED]
- Hit rule: the prefix must be identical, byte for byte. Changing tools invalidates everything; changing `tool_choice` or images invalidates messages. Up to 4 breakpoints per request. [VERIFIED]
- Check `cache_creation_input_tokens` and `cache_read_input_tokens` in `usage` to confirm hits. [VERIFIED]

## Worked example (illustrative, [HYPOTHETICAL] token counts)
Assume a 20,000-token system prompt, sent 100 times within 5 minutes, on Sonnet 5.5 ($2 per MTok input). Base cost per call = 20,000 x $2 / 1,000,000 = $0.04.
- Without cache: 100 x $0.04 = $4.00
- With cache: 1 write at 1.25x + 99 reads at 0.05x (the Sonnet 5.5 read rate) = (1.25 + 99 x 0.05) x $0.04 = 6.20 x $0.04 = $0.248 (about $0.25)
- Modeled difference: $3.75 (about 94%) under these assumptions only. Actual savings depend on hit rate and token counts. (On a model with the default 0.1x read rate the cached cost would be $0.446.)
Verified by calculation-auditor (Quinn) in Python on 2026-12-12; the earlier draft used the 0.1x default by mistake.

## Assumptions & Limitations
- Prices are the docs' list prices on 2026-12-12; they change. Verify at https://platform.claude.com/docs/en/about-claude/pricing.
- Batch and long-context pricing are not covered here.
- The full Messages response schema, the complete SSE event list and the `anthropic-version` value were not fully read. Verify at the URLs above.
