// Power Challenge copy: four scenes, three answers each (best 25, partly right 10, wrong 0).
// Written for readers with no energy background: everyday words, short lines, jargon explained on the spot. Teaches by story, not by test.
// Figures quoted in the text (100,000 / 65,000 / 35,000) match the engine output pinned in tests/challenge.test.mts.
export type Kind = "best" | "partial" | "wrong";
export const POINTS: Record<Kind, number> = { best: 25, partial: 10, wrong: 0 };
export interface Answer { kind: Kind; text: string; why: string }
export interface SceneDef { id: "heat" | "fuel" | "disruption" | "cost"; title: string; question: string; answers: Answer[]; explain: string; agent: "meteorologist" | "pipeline-transportation-specialist" | "gas-scheduler" | "financial-analyst" }

export const SCENES: SceneDef[] = [
  { id: "heat", title: "Heat and demand", agent: "meteorologist",
    question: "It's 98°F in Florida and everyone cranks up the air conditioning. What happens at the power plants?",
    answers: [
      { kind: "partial", text: "Solar and wind easily cover the extra demand.", why: "They help, but a hot evening is too big for them alone." },
      { kind: "best", text: "They make much more electricity, and many burn more natural gas to do it.", why: "More cooling means more power, which means more fuel." },
      { kind: "wrong", text: "Nothing. Plants run at the same level all day.", why: "Plants speed up and slow down with demand, all day long." },
    ],
    explain: "Think of a car climbing a hill: it burns more fuel. On a hot day, air conditioning is the hill. Many Florida plants run on natural gas, so a heat wave turns into a big gas order." },
  { id: "fuel", title: "Fuel to power", agent: "pipeline-transportation-specialist",
    question: "A power plant needs fuel to make electricity. How does the natural gas get there?",
    answers: [
      { kind: "wrong", text: "It's stockpiled at the plant for months.", why: "Plants can't store that much. Fuel has to keep arriving." },
      { kind: "partial", text: "Trucks bring it every day.", why: "Trucks and ships exist, but they're far too small for a big plant." },
      { kind: "best", text: "Through long underground pipelines, booked a day ahead.", why: "Pipelines carry gas at this scale." },
    ],
    explain: "Gas flows from the gas fields through pipelines straight to the plant. The plan is set a day ahead, like booking a seat. Trucks and ships are too small for the job." },
  { id: "disruption", title: "Disruption", agent: "gas-scheduler",
    question: "A pipeline problem cuts your gas from 100,000 to 65,000 units a day. The plant is now 35,000 short. What do you do?",
    answers: [
      { kind: "best", text: "Buy 35,000 units from a seller whose pipeline route has room.", why: "Replacement gas, plus a road that can carry it." },
      { kind: "wrong", text: "Buy the cheapest gas you can find, whatever the route.", why: "Cheap gas stuck behind the same bottleneck never arrives." },
      { kind: "partial", text: "Make less electricity and wait for the pipe to reopen.", why: "You lose power output and are just hoping it clears." },
    ],
    explain: "Picture a traffic jam. A cheap shipment stuck in it is useless, so you need more gas on a different road with room. The unit, called MMBtu, is a standard measure of gas energy, like gallons for fuel. Your supply dropped 35%." },
  { id: "cost", title: "Cost vs reliability", agent: "financial-analyst",
    question: "The backup gas costs extra. How do you balance cost and keeping the lights on?",
    answers: [
      { kind: "partial", text: "Buy only some of it to save money, and risk running short.", why: "You save a little, but part of the plant's fuel is still missing." },
      { kind: "best", text: "Pay the extra for gas that actually arrives, and write down why.", why: "Reliable fuel first, with your reasoning on record." },
      { kind: "wrong", text: "Switch to the cheapest fuel, even if it's less dependable.", why: "Saving a little can cost far more if the plant runs short." },
    ],
    explain: "A small extra cost is often cheaper than a shortage. The modeled extra cost is on screen. Nothing here is guaranteed, and this is a made-up example for learning." },
];

export const RATINGS: { min: number; label: string }[] = [
  { min: 85, label: "Strong Operator" }, { min: 50, label: "Rising Operator" }, { min: 0, label: "Every expert started here" },
];
export const ratingFor = (score: number) => RATINGS.find((r) => score >= r.min)!.label;
