// GET /api/config: public app configuration (never returns secrets).
import type { Config } from "@netlify/functions";
import { MAX_TEAM_EXPERTS } from "../lib/engine.ts";
import { isAuthorized, json, passwordRequired } from "../lib/http.ts";
import { resolveModel, team } from "../lib/team.ts";

export default async (req: Request) => {
  return json({
    passwordRequired: passwordRequired(),
    publicDemo: !passwordRequired(),
    authorized: isAuthorized(req),
    apiKeyConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
    transport: process.env.EXECUTION_MODE === "stream" ? "stream" : "background",
    models: { opus: resolveModel("opus"), sonnet: resolveModel("sonnet"), haiku: resolveModel("haiku") },
    maxTeamExperts: MAX_TEAM_EXPERTS(),
    builtFrom: team.builtFrom,
  });
};

export const config: Config = { path: "/api/config" };
