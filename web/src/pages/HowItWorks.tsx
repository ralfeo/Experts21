// How it works: the gas day, simulation versus live data, how the AI agents work and how Studio approval works.
import "./pages.css";

export default function HowItWorks() {
  return (
    <article className="pg" aria-labelledby="hiw-h">
      <h1 id="hiw-h">How EnergyIQ works</h1>
      <p className="pg-lead">EnergyIQ is decision support for electric utility energy marketing and trading. Everything you see in the control center is a <b>hypothetical simulation</b>. It is not connected to any utility, pipeline, market or trading system, and it never executes trades, nominations or purchases.</p>
      <nav className="pg-toc" aria-label="On this page">
        <a href="#hiw-gasday" onClick={jump}>The gas day</a><a href="#hiw-sim" onClick={jump}>Simulation vs live data</a>
        <a href="#hiw-agents" onClick={jump}>The AI agents</a><a href="#hiw-studio" onClick={jump}>Studio approval</a><a href="#hiw-install" onClick={jump}>Install the app</a>
      </nav>

      <section id="hiw-gasday" aria-labelledby="hiw-gasday-h">
        <h2 id="hiw-gasday-h">The gas day</h2>
        <p>Pipelines schedule gas by the <b>gas day</b>, which runs from 9:00 a.m. to 9:00 a.m. Central Clock Time. A power plant that needs gas on day D must buy it, arrange transport and have the pipeline confirm it before the gas day starts. The control center walks through that journey in 13 steps on a simulated clock (D-1 to D+1).</p>
        <ol className="pg-steps">
          <li><b>Requirement.</b> The fuel burn for the plant is set from the weather and load outlook.</li>
          <li><b>Trade.</b> The trader buys gas at a supply point. Buying gas does not move it.</li>
          <li><b>Nominate.</b> The scheduler asks the pipeline to carry the gas along a route, within the utility's firm rights.</li>
          <li><b>Confirm.</b> The pipeline schedules the nomination, in whole or in part, in a scheduling cycle.</li>
          <li><b>Flow.</b> The map shows scheduled flow. If a segment is restricted, firm service is cut back and a shortfall appears.</li>
          <li><b>Recover.</b> The scheduler finds a feasible alternative route, the trader buys replacement gas and the day closes with a revised cost.</li>
        </ol>
        <p className="pg-note">[VERIFIED] FERC Order No. 809 moved the timely nomination deadline to 1:00 p.m. CCT and created three intraday cycles (FERC news release, April 16, 2015). Confirm current NAESB standards before relying on cycle times. The prototype uses a simplified timeline.</p>
      </section>

      <section id="hiw-sim" aria-labelledby="hiw-sim-h">
        <h2 id="hiw-sim-h">Simulation versus live data</h2>
        <table className="pg-table">
          <caption className="pg-sr">Simulation versus live data</caption>
          <thead><tr><th scope="col">What you see</th><th scope="col">What it is</th></tr></thead>
          <tbody>
            <tr><th scope="row">Pipeline names, capacities, rights, suppliers and prices</th><td><b>Hypothetical.</b> Illustrative values for teaching. They are not a real pipeline's tariff or a real contract.</td></tr>
            <tr><th scope="row">Quantities, costs and premium (for example $350,000 planned and $376,250 revised)</th><td><b>Computed by tested code</b>, a deterministic engine. AI never does the arithmetic. They are modeled outcomes under stated assumptions, never guaranteed.</td></tr>
            <tr><th scope="row">Base map (state outlines)</th><td><b>Public.</b> US Census boundaries from the us-atlas dataset. Pipeline geometry drawn on it is approximate.</td></tr>
            <tr><th scope="row">Animated particles</th><td>They show <b>scheduled flow</b>, not tracked molecules. Animation speed is not physical transport time.</td></tr>
            <tr><th scope="row">Live market or pipeline feeds</th><td><b>None.</b> The prototype uses no live prices, nominations or SCADA data.</td></tr>
          </tbody>
        </table>
      </section>

      <section id="hiw-agents" aria-labelledby="hiw-agents-h">
        <h2 id="hiw-agents-h">How the AI agents work</h2>
        <ul>
          <li><b>Specialists.</b> EnergyIQ has 21 synthetic energy experts, such as a natural gas trader, a gas scheduler and a pipeline specialist. Each has written instructions, skills and a knowledge folder of public documents.</li>
          <li><b>Grounded in the simulation.</b> In the control center, the Ask panel sends the current simulation state (as text) with your question, so the answer refers to what is on the screen.</li>
          <li><b>Numbers come from the engine.</b> The agents explain results. A separate calculation auditor re-computes figures in the team workflow.</li>
          <li><b>Server-side only.</b> The Anthropic API key lives only in server environment variables. The browser never sees it.</li>
          <li><b>Human decisions.</b> Agents support people. They do not replace professional judgment and they cannot trade or nominate.</li>
        </ul>
      </section>

      <section id="hiw-studio" aria-labelledby="hiw-studio-h">
        <h2 id="hiw-studio-h">How Studio approval works</h2>
        <p>The Technical Development Studio is an <b>administrator-only</b> tool on approved development deployments. It is never enabled in production.</p>
        <ol className="pg-steps">
          <li>An administrator signs in. The server checks the session on every request.</li>
          <li>A technical agent <b>proposes</b> a change to documents or code. Agents have no tool that can commit or approve.</li>
          <li>The server scans the proposal (for secrets and protected files) and shows a <b>diff</b>.</li>
          <li>A human <b>approves</b> after reviewing the diff, and re-enters the password to confirm.</li>
          <li>Only then does the server commit to the <b>development branch</b>. It checks that nothing changed in the meantime and never forces a push.</li>
          <li>Merging to production (<code>main</code>) needs the product owner's separate approval after a deploy preview review.</li>
        </ol>
      </section>

      <section id="hiw-install" aria-labelledby="hiw-install-h">
        <h2 id="hiw-install-h">Install the app</h2>
        <p><b>Android (Chrome):</b> open the browser menu and choose Install app. <b>iPhone (Safari):</b> tap Share, then Add to Home Screen. The installed app opens the control center. Only the app shell is stored for offline use; chat answers and server data are never cached, so the AI agents need a connection.</p>
      </section>
      <p className="pg-links"><a className="pg-btn primary" href="#/gas-ops">Open the control center</a><a className="pg-btn" href="#/resources">Resources</a></p>
    </article>
  );
}

function jump(e: React.MouseEvent<HTMLAnchorElement>) {
  e.preventDefault();
  const el = document.getElementById(e.currentTarget.getAttribute("href")!.slice(1));
  el?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  el?.querySelector("h2")?.setAttribute("tabindex", "-1");
  (el?.querySelector("h2") as HTMLElement | null)?.focus({ preventScroll: true });
}
