#!/usr/bin/env node
// Compiles the EnergyIQ expert team (the Claude Code subagents, skills and
// knowledge folders in this repository) into data files for the web app.
//
//   .claude/agents/*.md            -> agent definitions (frontmatter + body)
//   .claude/skills/*/SKILL.md      -> skills preloaded by each agent
//   knowledge/<agent>/**/*.md|txt  -> each agent's knowledge folder
//   docs/research/**/*.md          -> shared research base
//
// Outputs (generated on every build, not committed):
//   netlify/lib/generated/team-data.ts  full data, server-side only
//   web/src/generated/roster.json       public metadata for the browser
//
// The repository files stay the single source of truth: edit an agent, skill
// or knowledge document and the next deploy picks it up.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rel = (p) => path.relative(root, p).split(path.sep).join("/");

function splitFrontmatter(text, file) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`No YAML frontmatter in ${file}`);
  return { meta: parseYaml(m[1]) ?? {}, body: m[2].trim() };
}

function listFiles(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full, exts));
    else if (exts.some((e) => entry.name.toLowerCase().endsWith(e))) out.push(full);
  }
  return out.sort((a, b) => {
    // README first, then alphabetical
    const ra = path.basename(a).toLowerCase() === "readme.md" ? 0 : 1;
    const rb = path.basename(b).toLowerCase() === "readme.md" ? 0 : 1;
    return ra - rb || a.localeCompare(b);
  });
}

const doc = (file) => ({ path: rel(file), content: fs.readFileSync(file, "utf8").trim() });

// ---- skills ---------------------------------------------------------------
const skillsDir = path.join(root, ".claude", "skills");
const skills = {};
for (const name of fs.readdirSync(skillsDir).sort()) {
  const file = path.join(skillsDir, name, "SKILL.md");
  if (!fs.existsSync(file)) continue;
  const { meta, body } = splitFrontmatter(fs.readFileSync(file, "utf8"), file);
  skills[meta.name ?? name] = { name: meta.name ?? name, description: String(meta.description ?? ""), path: rel(file), body };
}

// ---- shared research ----------------------------------------------------
const research = listFiles(path.join(root, "docs", "research"), [".md", ".txt"]).map(doc);

// ---- agents ---------------------------------------------------------------
const GROUPS = [
  ["Leadership & coordination", ["orchestrator", "emt-director", "meta-agent"]],
  ["Trading & scheduling", ["natural-gas-trader", "gas-scheduler", "pipeline-transportation-specialist", "power-trader", "contracts-procurement-specialist"]],
  ["Weather, demand & markets", ["meteorologist", "load-forecasting-analyst", "energy-market-analyst", "generation-dispatch-analyst"]],
  ["Risk, finance & compliance", ["commodity-risk-analyst", "financial-analyst", "regulatory-compliance-specialist", "supply-reliability-specialist"]],
  ["Business, insight & quality", ["bi-data-analytics-specialist", "business-strategy-revenue-analyst", "market-strategy-analyst", "calculation-auditor", "research-librarian"]],
  ["Technical development team", ["product-manager", "software-architect", "creative-director", "ux-ui-designer", "ui-designer-apple-liquid-glass", "ux-designer-apple-hig", "frontend-engineer", "backend-engineer", "data-engineer", "gis-engineer", "network-simulation-engineer", "visualization-engineer", "ai-integration-engineer", "security-engineer", "qa-engineer", "devops-engineer", "supabase-auth-engineer"]],
];
const groupOf = (id) => GROUPS.find(([, ids]) => ids.includes(id))?.[0] ?? "Other experts";
const order = GROUPS.flatMap(([, ids]) => ids);

// One-line purposes from the team table in CLAUDE.md (| `id` | Name | Title | Model | Purpose |).
const purposes = {};
const claudeMd = path.join(root, "CLAUDE.md");
if (fs.existsSync(claudeMd)) {
  for (const m of fs.readFileSync(claudeMd, "utf8").matchAll(/^\|\s*`([a-z0-9-]+)`\s*\|[^|]*\|[^|]*\|[^|]*\|\s*(.+?)\s*\|\s*$/gm)) purposes[m[1]] = m[2];
}

const agentsDir = path.join(root, ".claude", "agents");
const agents = [];
for (const fileName of fs.readdirSync(agentsDir).filter((f) => f.endsWith(".md"))) {
  const file = path.join(agentsDir, fileName);
  const raw = fs.readFileSync(file, "utf8");
  const { meta, body } = splitFrontmatter(raw, file);
  const id = String(meta.name);
  const ident = body.match(/You are \*\*([^*]+)\*\*, (.+?) on the EnergyIQ expert team/);
  const description = String(meta.description ?? "");
  const missing = (meta.skills ?? []).filter((s) => !skills[s]);
  if (missing.length) throw new Error(`${id}: unknown skills ${missing.join(", ")}`);
  if (!["opus", "sonnet", "haiku"].includes(meta.model)) throw new Error(`${id}: unexpected model ${meta.model}`);
  const knowledge = listFiles(path.join(root, "knowledge", id), [".md", ".txt"]).map(doc);
  // A one-line purpose: CLAUDE.md's team table, else the description minus its title sentence.
  const purpose = purposes[id] ?? description.replace(/^[^.]*\.\s*/, "").split(/\.\s/)[0].replace(/\.$/, "") + ".";
  agents.push({
    id,
    name: ident?.[1] ?? id,
    title: ident?.[2] ?? id,
    model: meta.model,
    color: String(meta.color ?? "gray"),
    group: groupOf(id),
    description,
    purpose,
    tools: String(meta.tools ?? "").split(",").map((t) => t.trim()).filter(Boolean),
    skills: meta.skills ?? [],
    definitionPath: rel(file),
    definition: raw.trim(),
    body,
    knowledge,
  });
}
agents.sort((a, b) => (order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99) || a.id.localeCompare(b.id));

if (!agents.find((a) => a.id === "orchestrator")) throw new Error("orchestrator agent missing");
if (!agents.find((a) => a.id === "calculation-auditor")) throw new Error("calculation-auditor agent missing");

// ---- audience (security spec §3a fix 1) -----------------------------------
// Explicit allow-list of the 21 public SME agents (CLAUDE.md "The team" table).
// Every other agent is technical: fail closed. Technical agents are served only
// through the authenticated Technical Development Studio, never the public API.
const PUBLIC_AGENTS = new Set([
  "orchestrator", "meta-agent", "emt-director", "natural-gas-trader", "power-trader", "gas-scheduler",
  "energy-market-analyst", "meteorologist", "load-forecasting-analyst", "commodity-risk-analyst",
  "financial-analyst", "regulatory-compliance-specialist", "contracts-procurement-specialist",
  "supply-reliability-specialist", "generation-dispatch-analyst", "bi-data-analytics-specialist",
  "business-strategy-revenue-analyst", "market-strategy-analyst", "calculation-auditor",
  "research-librarian", "pipeline-transportation-specialist",
]);
const TECHNICAL_GROUP = "Technical development team";
for (const a of agents) a.audience = PUBLIC_AGENTS.has(a.id) ? "public" : "technical";
const unclassified = agents.filter((a) => a.audience !== "public" && a.audience !== "technical").map((a) => a.id);
if (unclassified.length) throw new Error(`Unclassified agent audience: ${unclassified.join(", ")}`);
const missingPublic = [...PUBLIC_AGENTS].filter((id) => !agents.some((a) => a.id === id));
if (missingPublic.length) throw new Error(`Public allow-list names agents that do not exist: ${missingPublic.join(", ")}`);
// A technical agent placed in a public sidebar group, or a public agent in the technical group, is a
// mislabel: fail the build. A technical agent missing from GROUPS stays technical (warn only).
const publicGroups = new Set(GROUPS.map(([g]) => g).filter((g) => g !== TECHNICAL_GROUP));
const misgrouped = agents
  .filter((a) => (a.audience === "public" && !publicGroups.has(a.group)) || (a.audience === "technical" && publicGroups.has(a.group)))
  .map((a) => `${a.id} (${a.audience} in "${a.group}")`);
if (misgrouped.length) throw new Error(`Audience and sidebar group disagree: ${misgrouped.join(", ")}`);
for (const a of agents.filter((x) => x.audience === "technical" && x.group !== TECHNICAL_GROUP)) {
  console.warn(`build-team-data: ${a.id} is technical (not on the public allow-list) but not in GROUPS; add it to "${TECHNICAL_GROUP}".`);
  a.group = TECHNICAL_GROUP;
}
const publicAgents = agents.filter((a) => a.audience === "public");
const technicalAgents = agents.filter((a) => a.audience === "technical");

// builtFrom is shown in the public app, so it counts public agents and their knowledge only.
const builtFrom = { agents: publicAgents.length, skills: Object.keys(skills).length, knowledgeDocs: publicAgents.reduce((n, a) => n + a.knowledge.length, 0), researchDocs: research.length };
// Server-only data: `agents` holds public agents only; technical agents live under `technicalAgents`.
const full = { builtFrom, agents: publicAgents, technicalAgents, skills, research };

// Server bundle: a TS module so esbuild (Netlify), tsc and Node all load it the same way.
const ts = `// GENERATED by scripts/build-team-data.mjs. Do not edit; edit .claude/ and knowledge/ instead.\n` +
  `import type { CompiledTeam } from "../team.ts";\n` +
  `const data: CompiledTeam = JSON.parse(${JSON.stringify(JSON.stringify(full))});\n` +
  `export default data;\n`;
// The generated/ folders are git-ignored, so create them on a fresh checkout (e.g. a Netlify build).
fs.mkdirSync(path.join(root, "netlify", "lib", "generated"), { recursive: true });
fs.mkdirSync(path.join(root, "web", "src", "generated"), { recursive: true });
fs.writeFileSync(path.join(root, "netlify", "lib", "generated", "team-data.ts"), ts);

// Browser roster: public agents' metadata only (full definitions are served by /api/agent behind
// the password). Technical agents and their group never reach the browser bundle (spec §3a fix 2).
const roster = {
  builtFrom,
  groups: GROUPS.map(([g]) => g).filter((g) => publicAgents.some((a) => a.group === g)),
  agents: publicAgents.map(({ id, name, title, model, color, group, description, purpose, skills: s, knowledge, definitionPath }) => ({
    id, name, title, model, color, group, description, purpose, skills: s, definitionPath, knowledgeDocs: knowledge.map((k) => k.path),
  })),
};
fs.writeFileSync(path.join(root, "web", "src", "generated", "roster.json"), JSON.stringify(roster, null, 2) + "\n");

// Public AI Workforce page: technical agents' METADATA only (id, name, title, model, group, color, purpose,
// skill names). Never instruction bodies, knowledge content, tools or file paths. Kept apart from roster.json.
const workforce = {
  technicalTeam: technicalAgents.map(({ id, name, title, model, color, group, purpose, skills: s }) => ({ id, name, title, model, color, group, purpose, skills: s })),
};
fs.writeFileSync(path.join(root, "web", "src", "generated", "workforce.json"), JSON.stringify(workforce, null, 2) + "\n");

console.log(`EnergyIQ team data built: ${builtFrom.agents} public agents (+${technicalAgents.length} technical, server-side only), ${builtFrom.skills} skills, ${builtFrom.knowledgeDocs} knowledge docs, ${builtFrom.researchDocs} research docs.`);
