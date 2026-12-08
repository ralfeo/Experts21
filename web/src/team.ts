// Client-side sequencing of an "Ask the Whole Team" engagement. Each step runs server-side
// with the agent's own definition, skills and knowledge:
//   1. Olivia (orchestrator) triages and picks experts + briefs + stages
//   2. experts run stage by stage (parallel within a stage; later stages see earlier outputs)
//   3. Quinn (calculation-auditor) verifies every number
//   4. Olivia writes the consolidated, decision-ready answer
import { agentById } from "./roster";
import { runStep } from "./api";
import type { AppConfig, ChatTurn, ExpertResult, ExpertRun, StepResult, TeamRun } from "./types";

export interface TeamCallbacks {
  update: (fn: (run: TeamRun) => TeamRun) => void;
  onFinalProgress: (text: string, activity: string[]) => void;
}

const patchExpert = (run: TeamRun, agent: string, patch: Partial<ExpertRun>): TeamRun => ({
  ...run, experts: run.experts.map((e) => (e.agent === agent ? { ...e, ...patch } : e)),
});

export async function runTeam(transport: AppConfig["transport"], question: string, history: ChatTurn[], cb: TeamCallbacks, signal: AbortSignal): Promise<StepResult> {
  // 1. Plan
  const planned = await runStep(transport, { kind: "plan", question, history }, (p) => cb.update((r) => ({ ...r, planActivity: p.activity })), signal);
  const plan = planned.plan!;
  cb.update((r) => ({
    ...r, phase: "experts", triage: plan.triage, plan,
    experts: plan.experts.map((e) => ({ agent: e.agent, stage: e.stage, brief: e.brief, status: "queued", text: "", activity: [] })),
  }));

  // 2. Experts, stage by stage
  const results: ExpertResult[] = [];
  const stages = [...new Set(plan.experts.map((e) => e.stage))].sort((a, b) => a - b);
  for (const stage of stages) {
    const prior = [...results];
    const batch = plan.experts.filter((e) => e.stage === stage);
    const outs = await Promise.all(batch.map(async (expert): Promise<ExpertResult> => {
      const meta = agentById(expert.agent)!;
      cb.update((r) => patchExpert(r, expert.agent, { status: "running" }));
      try {
        const res = await runStep(transport, { kind: "expert", question, history, expert, prior }, (p) => cb.update((r) => patchExpert(r, expert.agent, { text: p.text, activity: p.activity })), signal);
        cb.update((r) => patchExpert(r, expert.agent, { status: "done", text: res.text, model: res.model }));
        return { agent: expert.agent, name: meta.name, title: meta.title, brief: expert.brief, text: res.text, ok: true };
      } catch (err) {
        if (signal.aborted) throw err;
        const message = (err as Error).message;
        cb.update((r) => patchExpert(r, expert.agent, { status: "error", error: message }));
        return { agent: expert.agent, name: meta.name, title: meta.title, brief: expert.brief, text: message, ok: false };
      }
    }));
    results.push(...outs);
  }

  // 3. Verification by the calculation-auditor (mandatory when any expert answered)
  let audit: string | null = null;
  if (results.some((r) => r.ok)) {
    cb.update((r) => ({ ...r, phase: "audit", audit: { agent: "calculation-auditor", stage: 99, brief: "Verify every number before publication.", status: "running", text: "", activity: [] } }));
    try {
      const res = await runStep(transport, { kind: "audit", question, results }, (p) => cb.update((r) => ({ ...r, audit: { ...r.audit!, text: p.text, activity: p.activity } })), signal);
      audit = res.text;
      cb.update((r) => ({ ...r, audit: { ...r.audit!, status: "done", text: res.text, model: res.model } }));
    } catch (err) {
      if (signal.aborted) throw err;
      cb.update((r) => ({ ...r, audit: { ...r.audit!, status: "error", error: (err as Error).message } }));
    }
  }

  // 4. Consolidated answer from the orchestrator
  cb.update((r) => ({ ...r, phase: "synthesis" }));
  const final = await runStep(transport, { kind: "synthesize", question, history, plan, results, audit }, (p) => cb.onFinalProgress(p.text, p.activity), signal);
  cb.update((r) => ({ ...r, phase: "done" }));
  return final;
}
