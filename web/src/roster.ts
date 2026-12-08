import rosterData from "./generated/roster.json";
import type { ModelTier, RosterAgent } from "./types";

export const roster = rosterData as { builtFrom: Record<string, number>; groups: string[]; agents: RosterAgent[] };
export const agentById = (id: string) => roster.agents.find((a) => a.id === id);

export const MODEL_LABEL: Record<ModelTier, string> = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku" };

const COLORS: Record<string, string> = {
  purple: "#7c5cff", blue: "#2f7de1", cyan: "#0fa3b1", green: "#2e9e5b", yellow: "#c99a06", orange: "#e5751f",
  red: "#d6453d", pink: "#d4508f", gray: "#6b7a90", teal: "#119c8d", indigo: "#4f5bd5", brown: "#9a6b3f",
};
export const agentColor = (c: string) => COLORS[c] ?? COLORS.gray;
