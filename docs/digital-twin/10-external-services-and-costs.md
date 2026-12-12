# 10. External Service Requirements and Costs (estimates)

All prices are **estimates to verify before purchase**. Model prices are from Anthropic's current model reference (Dec 2026); hosting and map prices change often.

## Required
| Service | Purpose | Plan | Est. monthly cost |
|---|---|---|---|
| Netlify | Hosting, Functions, Background Functions, Blobs, branch deploys | Current free plan (already in use) | $0 at classroom scale; upgrade only if usage limits are reached (check netlify.com/pricing: plans and limits changed recently) |
| Anthropic Claude API | Expert chat, team runs, "Ask an expert" | Pay as you go | See usage table |
| GitHub | Repository | Free | $0 |

## Claude API usage estimate
Model prices per million tokens (input / output): Opus 5.5 $4 / $20; Sonnet 5.5 $2 / $10 (cache reads $0.10); Haiku 5.5 $0.10 / $0.50. The app caches each agent's ~20,000-token system prompt (a live run showed ~19,900 cached tokens).

| Interaction | Typical tokens | Est. cost |
|---|---|---|
| Single expert answer (Sonnet), cached prompt | ~20k cached in + ~1–3k out | ~$0.02–$0.04 |
| Single expert answer, first call (cache write) | ~20k in + ~2k out | ~$0.07–$0.09 |
| "Ask an expert" with sim context (Sonnet) | ~22k in + ~1k out | ~$0.02–$0.08 |
| Whole-team run (Opus plan + 3–5 experts + audit + Opus synthesis) | ~150–250k in, 15–30k out | ~$0.50–$1.50 |

| Usage profile | Assumption | Est. monthly API cost |
|---|---|---|
| Class demo | 30 students × 20 expert questions + 2 team runs | ~$30–$80 |
| Pilot | 10 users × 10 questions/day × 22 days | ~$60–$180 |
Set a monthly spend limit in the Anthropic Console.

## Optional (only with approval)
| Service | Purpose | Est. cost |
|---|---|---|
| Base-map tiles: self-hosted PMTiles on Netlify | GIS base map, no third party | $0 (static files; bandwidth within plan) |
| MapTiler / Stadia / similar free tier | Hosted vector tiles | $0 within free tier; paid tiers usage-based |
| Mapbox | Alternative map stack | ~50k map loads/month free (third-party figure; verify), then usage-based |
| ArcGIS Location Platform | Enterprise GIS | Free tier then usage-based (verify) |
| Rive | Avatar and IQ orb authoring | Free tier; paid editor plans if needed (verify) |
| Authentication (Netlify Identity / Auth0 / Clerk free tiers) | Roles for Phase 5 | $0 at classroom scale (verify limits) |
| EIA API | Live public energy data | Free with an API key (server-side) |
| NOAA / NWS API | Live weather | Free (requires a User-Agent; no key) |

**Not required:** GIS Cloud, any paid GIS plugin, any real utility or pipeline data feed.
