// Resources: the repository, platform documentation, regulatory sources cited in docs/research, and the docs folder.
import "./pages.css";

const REPO = "https://github.com/ralfeo/Experts21";
const DEV = `${REPO}/tree/claude/youthful-darwin-omz4l6`;
interface Item { label: string; href: string; note: string }
const GROUPS: { title: string; items: Item[] }[] = [
  { title: "Source code", items: [
    { label: "EnergyIQ repository (GitHub)", href: REPO, note: "Agents, skills, knowledge folders, web app, simulation engine and tests." },
    { label: "Development branch", href: DEV, note: "Work in progress awaiting the product owner's approval. Nothing is merged to production without it." },
  ] },
  { title: "Platform documentation", items: [
    { label: "Netlify docs", href: "https://docs.netlify.com/", note: "Hosting, functions, headers and branch deploys." },
    { label: "Claude API docs", href: "https://platform.claude.com/docs/en/api/messages", note: "Messages API used (server-side) by the AI agents." },
    { label: "MapLibre GL JS docs", href: "https://maplibre.org/maplibre-gl-js/docs/", note: "The map engine (BSD-3 license)." },
    { label: "deck.gl docs", href: "https://deck.gl/docs", note: "WebGL layers for the animated flow (MIT license)." },
  ] },
  { title: "Gas scheduling and regulation (cited in docs/research)", items: [
    { label: "NAESB (North American Energy Standards Board)", href: "https://www.naesb.org/", note: "Wholesale gas business standards, including nomination cycles. Confirm the current standard version." },
    { label: "FERC news release: Order No. 809 (April 16, 2015)", href: "https://ferc.gov/news-events/news/ferc-approves-final-rule-improve-gas-electric-coordination", note: "Timely nomination deadline of 1:00 p.m. CCT and three intraday cycles." },
    { label: "Federal Register 2015-09275 (Order No. 809)", href: "https://www.govinfo.gov/content/pkg/FR-2015-04-24/pdf/2015-09275.pdf", note: "The final rule text." },
    { label: "FERC Reliability Spotlight", href: "https://ferc.gov/ReliabilitySpotlight", note: "Gas-electric coordination work following Winter Storm Elliott." },
    { label: "FERC-NERC Winter Storm Elliott final report", href: "https://www.ferc.gov/news-events/news/ferc-nerc-release-final-report-lessons-winter-storm-elliott", note: "Lessons on gas fuel-supply issues." },
    { label: "EIA: Florida electricity profile", href: "https://www.eia.gov/electricity/state/florida/", note: "Florida generation fuel mix, the setting for the scenario." },
  ] },
  { title: "Project documents (docs folder)", items: [
    { label: "docs/digital-twin", href: `${DEV}/docs/digital-twin`, note: "Plan, architecture, simulation model, user journey, checklists and decisions." },
    { label: "docs/research", href: `${DEV}/docs/research`, note: "Public-source industry and platform research with citations." },
    { label: "docs/testing", href: `${DEV}/docs/testing`, note: "Test plans and results." },
    { label: "docs/deployment-netlify.md", href: `${DEV}/docs/deployment-netlify.md`, note: "How the app is deployed (variable names only, no secrets)." },
  ] },
];

export default function Resources() {
  return (
    <article className="pg" aria-labelledby="res-h">
      <h1 id="res-h">Resources</h1>
      <p className="pg-lead">Public sources and project documents behind EnergyIQ. External links open in a new tab. Data in the simulation is hypothetical; the sources below are public.</p>
      {GROUPS.map((g, i) => (
        <section key={g.title} aria-labelledby={`res-g${i}`}>
          <h2 id={`res-g${i}`}>{g.title}</h2>
          <ul className="pg-cards">
            {g.items.map((it) => (
              <li key={it.href}>
                <a href={it.href} target="_blank" rel="noopener noreferrer">{it.label}<span className="pg-sr"> (opens in a new tab)</span><span className="arrow" aria-hidden="true"> ↗</span></a>
                <p>{it.note}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="pg-note">Always re-check regulatory and market sources before relying on them. EnergyIQ is decision support, not legal, regulatory or trading advice.</p>
    </article>
  );
}
