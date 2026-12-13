// AI Workforce (#/workforce): all 38 AI employees, public. Business experts come from roster.json; technical agents come
// from workforce.json, which holds metadata only (no instructions, knowledge or Studio data). Chat with technical agents
// stays admin-only in the Studio.
import type { CSSProperties } from "react";
import { roster } from "../roster";
import workforceData from "../generated/workforce.json";
import { AgentAvatar, AVATARS, type AgentKey } from "../gasops/Avatars";
import "./pages.css";
import "./workforce.css";

interface Person { id: string; name: string; title: string; model: string; color: string; purpose: string; skills: string[] }
const technical = (workforceData as { technicalTeam: Person[] }).technicalTeam;
const experts = roster.agents as unknown as Person[];

const DOC = "https://github.com/ralfeo/Experts21/blob/claude/youthful-darwin-omz4l6/docs/digital-twin/12-sprint-2-contributions.md";
const COLORS: Record<string, string> = { blue: "#60a5fa", cyan: "#22d3ee", green: "#4ade80", orange: "#fb923c", pink: "#f472b6", purple: "#a78bfa", red: "#f87171", teal: "#2dd4bf", yellow: "#fbbf24" };

// Short summaries from docs/digital-twin/12-sprint-2-contributions.md (hard-coded: cheaper than parsing at build time).
const CONTRIBUTIONS: Record<string, string> = {
  "product-manager": "Compliance checklist and the Sprint 2 contributions report; requirements traceability.",
  "software-architect": "Architecture and design reviews across app, simulation, map and AI layers.",
  "creative-director": "Visual and motion spec: motion language, label priorities, orb states, honest-visual rules.",
  "ux-ui-designer": "Control-center UX spec: layout, docks, alerts, phone sheet and accessibility criteria.",
  "ui-designer-apple-liquid-glass": "Visual review of glass materials, type, spacing and design tokens.",
  "ux-designer-apple-hig": "Flow, navigation, How it works, Resources, mobile and PWA install review.",
  "frontend-engineer": "Map-first control center, hash routes, How it works and Resources pages, manifest, service worker, offline page.",
  "backend-engineer": "Studio server: scrypt login, signed sessions, CSRF, lockout, path allow-list, audited commits that refuse main.",
  "data-engineer": "Public-data model and provenance rules that keep public data apart from hypothetical data.",
  "gis-engineer": "MapLibre and deck.gl control map with an SVG fallback and no tile service.",
  "network-simulation-engineer": "Deterministic simulation: segment conditions, alerts, scenario registry and new tests.",
  "visualization-engineer": "Animated avatars, IQ orb states, motion tokens, animated landing page and page transitions.",
  "ai-integration-engineer": "Public/technical agent isolation with tests, plus the Studio admin UI and IQ companion ask panel.",
  "security-engineer": "Studio security spec: gate, sessions, CSRF, threat model and public/technical isolation.",
  "qa-engineer": "Independent review of the wave 4 build and tests.",
  "supabase-auth-engineer": "Supabase email/password accounts, profiles and roles with Row Level Security; Studio limited to super_admin.",
  "devops-engineer": "CSP, HSTS and COOP headers, noindex on non-production deploys, branch-deploy and env-var guide.",
};

const STEPS = [
  ["Specs", "Product, UX, creative, security and research agents write specs first."],
  ["Build waves", "The orchestrator runs independent agents in parallel waves and dependent ones in sequence; every hand-off is routed through it."],
  ["QA and design review", "QA, visual and UX agents review the build independently."],
  ["Security review", "Isolation and access rules are tested before anything is exposed."],
  ["Owner approval", "Only the product owner approves a merge to production."],
];

const COMMON = new Set(["knowledge-base-review", "facts-vs-assumptions-citation", "executive-communication"]);
const monogram = (n: string) => n.trim().slice(0, 2).toUpperCase();
const hasAvatar = (id: string): id is AgentKey => id in AVATARS;

function Card({ p, tech }: { p: Person; tech: boolean }) {
  const c = hasAvatar(p.id) ? AVATARS[p.id].color : COLORS[p.color] ?? "#22d3ee";
  return (
    <li className="wf-card" style={{ "--wf-c": c } as CSSProperties}>
      <div className="wf-head">
        {hasAvatar(p.id) ? <AgentAvatar agent={p.id} size={44} /> : <span className="wf-mono" aria-hidden="true">{monogram(p.name)}</span>}
        <div>
          <h3>{p.name}</h3>
          <p className="wf-title">{p.title}</p>
        </div>
        <span className="wf-badge" title="Model tier">{p.model}</span>
      </div>
      <p className="wf-purpose">{p.purpose}</p>
      {tech && CONTRIBUTIONS[p.id] && <p className="wf-contrib"><b>Contributions:</b> {CONTRIBUTIONS[p.id]}</p>}
      <ul className="wf-skills" aria-label={`${p.name} skills`}>{p.skills.filter((s) => !COMMON.has(s)).slice(0, 3).map((s) => <li key={s}>{s}</li>)}</ul>
      {!tech && <a className="wf-chat" href="#/chat">Chat<span className="pg-sr"> with {p.name}</span></a>}
    </li>
  );
}

export default function Workforce() {
  return (
    <article className="pg wf">
      <h1>AI Workforce</h1>
      <p className="pg-lead">{experts.length + technical.length} AI employees: {experts.length} energy experts and {technical.length} technical and design agents. They are illustrative AI agents, not real people.</p>

      <h2>Energy experts (talk to them in Expert Chat)</h2>
      <ul className="wf-grid">{experts.map((p) => <Card key={p.id} p={p} tech={false} />)}</ul>

      <h2>Technical team (built this application)</h2>
      <ul className="wf-grid">{technical.map((p) => <Card key={p.id} p={p} tech />)}</ul>

      <h2>How the team built EnergyIQ</h2>
      <ol className="wf-steps">{STEPS.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ol>
      <p><a href={DOC} target="_blank" rel="noreferrer">Who did what, in which wave, and the hand-offs (GitHub)<span aria-hidden="true"> ↗</span></a></p>

      <p className="pg-note">The Agent Studio is the private admin console where technical agents propose code. Nothing ships without approval: proposals go to a development branch and only the product owner approves a merge to production. This page shows public metadata only; technical agent instructions and knowledge are not published.</p>
    </article>
  );
}
