// Power Challenge copy: four scenes, three answers each (best 25, partly right 10, wrong 0).
export type Kind = "best" | "partial" | "wrong";
export const POINTS: Record<Kind, number> = { best: 25, partial: 10, wrong: 0 };
export interface Answer { kind: Kind; text: string; why: string }
export interface SceneDef { id: "heat" | "fuel" | "disruption" | "cost"; title: string; question: string; answers: Answer[]; explain: string; agent: "meteorologist" | "pipeline-transportation-specialist" | "gas-scheduler" | "financial-analyst" }

export const SCENES: SceneDef[] = [
  { id: "heat", title: "Heat and demand", agent: "meteorologist",
    question: "It's 98°F in Florida and thousands of people turn up their air conditioning. What happens to electricity demand?",
    answers: [
      { kind: "partial", text: "Demand rises, but solar and wind cover most of the extra load.", why: "Demand does rise, but renewables alone rarely cover a hot evening peak." },
      { kind: "best", text: "Demand rises sharply, so plants generate more, and many burn more natural gas.", why: "Hotter weather means more cooling, more generation and more fuel." },
      { kind: "wrong", text: "Not much changes: power plants run at the same level all day.", why: "Plants ramp up and down with demand all day." },
    ],
    explain: "Air conditioning is a large share of summer load, so a heat wave sends plants to higher output. Many Florida plants burn natural gas, so a hot day becomes a big gas order." },
  { id: "fuel", title: "Fuel to power", agent: "pipeline-transportation-specialist",
    question: "A power plant needs fuel to make electricity. How does natural gas reach it?",
    answers: [
      { kind: "wrong", text: "It is stored on site for months and rarely resupplied.", why: "Gas plants depend on continuous pipeline deliveries, not months of on-site storage." },
      { kind: "partial", text: "Trucks or tankers deliver it every day, in smaller loads.", why: "LNG and trucks exist, but not at power-plant scale." },
      { kind: "best", text: "Through interstate pipelines, with deliveries scheduled a day ahead.", why: "Pipelines are how gas moves at power-plant scale." },
    ],
    explain: "Gas travels by pipeline from supply fields to the plant, scheduled a day ahead. Trucks and LNG are real but small next to a plant's appetite." },
  { id: "disruption", title: "Disruption", agent: "gas-scheduler",
    question: "A pipeline constraint cuts your scheduled gas from 100,000 to 65,000 MMBtu per day. You're responsible for keeping fuel flowing. What do you do?",
    answers: [
      { kind: "best", text: "Buy 35,000 MMBtu/d of replacement gas from a supplier shipping on an alternative route with room.", why: "Replacement gas plus a route that has room." },
      { kind: "wrong", text: "Buy the cheapest gas available, regardless of which route it takes.", why: "Cheap gas that cannot reach the plant does not help." },
      { kind: "partial", text: "Cut electricity output to match the gas you have, and wait for the constraint to clear.", why: "It limits the shortfall but gives up output and relies on the constraint clearing." },
    ],
    explain: "MMBtu is a standard unit of gas energy, and deliverability means gas that can actually reach the plant. The planned delivery dropped by 35%, so schedulers need replacement gas on a route with room." },
  { id: "cost", title: "Cost vs reliability", agent: "financial-analyst",
    question: "Replacement gas costs more. How do you balance reliable delivery and cost?",
    answers: [
      { kind: "partial", text: "Buy only part of the replacement gas to limit cost, and accept a shortfall.", why: "It limits cost, but leaves part of the plant's fuel need unmet." },
      { kind: "best", text: "Pay the extra cost for gas that can be delivered, document why, and manage the risk.", why: "Deliverable fuel first, with the reasoning on record." },
      { kind: "wrong", text: "Switch to the cheapest fuel available and accept lower reliability.", why: "Lowest price first can leave the plant short of deliverable fuel." },
    ],
    explain: "Paying a modeled extra cost for deliverable gas can be a reasonable call under these assumptions. Reliability is never guaranteed, and this is a hypothetical illustration." },
];

export const RATINGS: { min: number; label: string }[] = [
  { min: 85, label: "Strong Operator" }, { min: 50, label: "Rising Operator" }, { min: 0, label: "Every expert started here" },
];
export const ratingFor = (score: number) => RATINGS.find((r) => score >= r.min)!.label;
