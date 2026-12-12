// Runs at the end of `npm run build`. Netlify merges dist/_headers with the [[headers]] in netlify.toml.
// Non-production contexts (branch deploys, deploy previews, local builds) get "X-Robots-Tag: noindex, nofollow".
// Production gets no _headers file from this script, so the production site stays indexable as before.
// CONTEXT is set by Netlify during builds (production | deploy-preview | branch-deploy | dev). Unset locally = non-production.
// Note: Netlify header rules do not apply to Function responses; functions must set their own X-Robots-Tag.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, process.env.HEADERS_DIST || "dist");
const file = resolve(dist, "_headers");
const context = process.env.CONTEXT || "";
const RULE = "/*\n  X-Robots-Tag: noindex, nofollow\n";

if (context === "production") {
  console.log("write-headers: CONTEXT=production, no noindex rule written.");
} else {
  mkdirSync(dist, { recursive: true });
  const existing = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (/X-Robots-Tag\s*:/i.test(existing)) {
    console.log("write-headers: dist/_headers already has X-Robots-Tag, left unchanged.");
  } else {
    const sep = existing && !existing.endsWith("\n") ? "\n\n" : existing ? "\n" : "";
    writeFileSync(file, existing + sep + RULE);
    console.log(`write-headers: CONTEXT=${context || "(unset)"}, wrote noindex rule to dist/_headers.`);
  }
}
