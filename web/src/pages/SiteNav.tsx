// Shared top navigation: brand plus the five destinations, in the same glass style on every page except the landing
// hero (styled by the landing page itself) and the control center (its command bar carries the same links).
export type RouteId = "landing" | "chat" | "gas-ops" | "workforce" | "studio" | "how-it-works" | "resources" | "challenge" | "account";

export const ROUTES: { id: RouteId; hash: string; label: string; title: string }[] = [
  { id: "landing", hash: "#/", label: "Home", title: "Home" },
  { id: "chat", hash: "#/chat", label: "Expert Chat", title: "Expert Chat" },
  { id: "workforce", hash: "#/workforce", label: "AI Workforce", title: "AI Workforce" },
  { id: "gas-ops", hash: "#/gas-ops", label: "Control Center", title: "Gas Operations Control Center" },
  { id: "studio", hash: "#/studio", label: "Studio", title: "Technical Development Studio" },
  { id: "how-it-works", hash: "#/how-it-works", label: "How it works", title: "How it works" },
  { id: "resources", hash: "#/resources", label: "Resources", title: "Resources" },
  { id: "account", hash: "#/account", label: "Sign in", title: "Account" }, // optional; nothing public needs it
  { id: "challenge", hash: "#/challenge", label: "Power Challenge", title: "Power Challenge" }, // full-screen experience, not in the nav bar
];

export function routeFromHash(hash: string): RouteId {
  // Supabase email links (confirmation, password reset, errors) return as #access_token=… or #error=….
  if (/(^|[#&/])(access_token|error_code|error_description)=/.test(hash)) return "account";
  const h = hash.replace(/^#\/?/, "").split(/[?#]/)[0];
  return (ROUTES.find((r) => r.id !== "landing" && r.id === h || (r.id !== "landing" && h.startsWith(r.id + "/")))?.id) ?? "landing";
}

export default function SiteNav({ current }: { current: RouteId }) {
  return (
    <header className="site-nav">
      <a className="site-brand" href="#/" aria-label="EnergyIQ home"><span className="site-word">Energy<b>IQ</b></span></a>
      <nav aria-label="Main">
        <ul>
          {ROUTES.filter((r) => r.id !== "landing" && r.id !== "challenge").map((r) => (
            <li key={r.id}><a href={r.hash} aria-current={current === r.id ? "page" : undefined}>{r.label}</a></li>
          ))}
        </ul>
      </nav>
      <span className="site-badge" title="All operational quantities, prices and contracts in the simulation are hypothetical.">Simulation: hypothetical</span>
    </header>
  );
}
