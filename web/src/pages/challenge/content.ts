// Power Challenge copy: four scenes, three answers each (best 25, partly right 10, wrong 0).
export type Kind = "best" | "partial" | "wrong";
export const POINTS: Record<Kind, number> = { best: 25, partial: 10, wrong: 0 };
export interface Answer { kind: Kind; text: string; why: string }
export interface SceneDef { id: "heat" | "fuel" | "disruption" | "cost"; title: string; question: string; answers: Answer[]; explain: string; agent: "meteorologist" | "pipeline-transportation-specialist" | "gas-scheduler" | "financial-analyst" }

export const SCENES: SceneDef[] = [
  { id: "heat", title: "Heat and demand", agent: "meteorologist",
    question: "It's 98°F in Florida and thousands of people turn up their air conditioning. What happens to electricity demand?",
    answers: [
      { kind: "partial", text: "Demand rises, but solar and wind cover most of it.", why: "Demand does rise, but renewables alone rarely cover a hot evening peak." },
      { kind: "best", text: "Demand rises sharply, so power plants must generate more, and many of them burn more natural gas.", why: "Hotter weather means more cooling, more generation and more fuel." },
      { kind: "wrong", text: "Not much changes: power plants run at the same level all day.", why: "Plants ramp up and down with demand all day." },
    ],
    explain: "Weather drives electricity use, and electricity use drives fuel demand. Air conditioning is a large share of summer load, so a heat wave sends plants to higher output. Many Florida plants burn natural gas, so a hot day becomes a big gas order." },
  { id: "fuel", title: "Fuel to power", agent: "pipeline-transportation-specialist",
    question: "A power plant needs fuel to make electricity. How does natural gas reach it?",
    answers: [
      { kind: "best", text: "Through a network of interstate pipelines, scheduled a day ahead.", why: "Pipelines are how gas moves at power-plant scale." },
      { kind: "partial", text: "Trucks or tankers deliver it every day.", why: "LNG and trucks exist, but not at power-plant scale." },
      { kind: "wrong", text: "It is stored on site for months.", why: "Gas plants depend on continuous pipeline deliveries, not months of on-site storage." },
    ],
    explain: "Gas travels by pipeline from supply fields to the plant, and the amount is scheduled with the pipeline a day ahead. Trucks and LNG ships are real, but they are small next to a plant's appetite. Natural gas is also just one of several fuels used to generate electricity, alongside nuclear, solar, coal and others." },
  { id: "disruption", title: "Disruption", agent: "gas-scheduler",
    question: "A pipeline constraint cuts your scheduled gas from 100,000 to 65,000 MMBtu per day. You're responsible for keeping fuel flowing. What do you do?",
    answers: [
      { kind: "wrong", text: "Buy the cheapest gas available, regardless of route.", why: "Cheap gas that cannot reach the plant does not help." },
      { kind: "best", text: "Buy 35,000 MMBtu/d of replacement gas from a supplier that can ship on an alternative route with available capacity.", why: "Replacement gas plus a route that has room." },
      { kind: "partial", text: "Cut electricity output and hope demand drops.", why: "It reduces the problem but gives up output and hopes for luck." },
    ],
    explain: "MMBtu is a standard unit of gas energy. The planned delivery dropped by 35%. Schedulers look for replacement gas and an alternative pipeline route that still has room. Buying gas doesn't help if it can't be delivered." },
  { id: "cost", title: "Cost vs reliability", agent: "financial-analyst",
    question: "Replacement gas costs more. How do you balance reliable delivery and cost?",
    answers: [
      { kind: "partial", text: "Buy only part of the replacement gas to limit the cost and accept some shortfall.", why: "It limits cost, but leaves part of the plant's fuel need unmet." },
      { kind: "wrong", text: "Hold the budget: never pay more than the original plan, even if gas can't be delivered.", why: "A fixed budget does not move any gas." },
      { kind: "best", text: "Pay the premium for gas that can actually be delivered, document why, and manage the risk.", why: "Deliverable fuel first, with the reasoning on record." },
    ],
    explain: "The cheapest fuel isn't the only consideration: it must also be available and deliverable. Paying a modeled premium can be the right call, and writing down why gives reviewers a clear record. This is a hypothetical illustration, not a guarantee of any outcome." },
];

export const RATINGS: { min: number; label: string }[] = [
  { min: 85, label: "Grid Guardian" }, { min: 50, label: "Rising Operator" }, { min: 0, label: "Every expert started here" },
];
export const ratingFor = (score: number) => RATINGS.find((r) => score >= r.min)!.label;
