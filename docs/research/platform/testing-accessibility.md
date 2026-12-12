# Testing and accessibility: Playwright, axe-core, WCAG 2.2 criteria for maps and animation

- **Title:** Browser test tooling and WCAG 2.2 criteria for an animated control-center map
- **Date retrieved:** 2026-12-12
- **Status:** PUBLIC-VERIFIED
- **Sources (official):**
  - Playwright emulation: https://playwright.dev/docs/emulation
  - axe-core (Deque, GitHub): https://github.com/dequelabs/axe-core
  - WCAG 2.2 (W3C Recommendation, 12 Dec 2024): https://www.w3.org/TR/WCAG22/
  - Understanding 2.2.2 Pause, Stop, Hide: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
  - Understanding 2.3.3 Animation from Interactions: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html

## Executive summary
The control center must be usable by people with motion sensitivity and by keyboard or screen-reader users. Playwright can test mobile layouts and reduced motion in automated tests; axe-core can flag many accessibility failures automatically. Automation finds only part of the problem, so a manual check is still needed. The animation must have a visible Pause control, and reduced-motion users must see a static view.

## Playwright

| Capability | How | Status |
|---|---|---|
| Device presets (viewport, user agent, touch) | Spread `devices['iPhone 13']` into `use` or `browser.newContext()` | [VERIFIED] |
| Reduced motion | `reducedMotion: 'reduce'` or `'no-preference'` in `use`, `test.use()` or `newContext()`; or `page.emulateMedia()` per page | [VERIFIED] |
| Color scheme | `colorScheme` set to light, dark or no-preference | [VERIFIED] |
| Touch and mobile behavior | `isMobile`, `hasTouch` | [VERIFIED] |
| Android device preset | Not confirmed on the emulation page | Verify at https://playwright.dev/docs/emulation |

Example (TypeScript, illustrative [HYPOTHETICAL] values):
```ts
test.use({ ...devices['iPhone 13'], reducedMotion: 'reduce' });
```
- Presets set a platform user agent. Set `userAgent: undefined` to use the host's. [VERIFIED]
- The existing `tests/gasops-smoke.cjs` pattern can run against `vite preview`. [CONTEXT] per sprint brief.

## axe-core
- License: Mozilla Public License 2.0 (MPL-2.0). [VERIFIED] GitHub repository. [CONTEXT] MPL-2.0 is file-level copyleft and permits commercial use; get legal review if axe-core source is modified.
- Install as a dev dependency (`axe-core`). Run `axe.run()`, which returns a promise; fail the test when `results.violations` is non-empty. [VERIFIED]
- Automated checks catch only a subset of issues. Keyboard order, meaningful names and motion behavior need manual testing. [CONTEXT]
- Canvas-drawn maps (WebGL) are invisible to axe. Provide a text or list alternative for every map state. [CONTEXT]

## WCAG 2.2 criteria most relevant here

| SC | Name | Level | Application to the map and animation | Status |
|---|---|---|---|---|
| 2.2.2 | Pause, Stop, Hide | A | Auto-playing flow animation running more than 5 seconds, alongside other content, needs a Pause/Stop/Hide control. Auto-updating alerts need pause or a way to set update frequency. Exception: animation essential to the information. | [VERIFIED] Understanding page |
| 2.3.3 | Animation from Interactions | AAA | Motion triggered by a click (for example panel transitions, path pulses) must be turnable off unless essential. | [VERIFIED] Understanding page; **level is AAA, not AA** |
| 1.4.3 | Contrast (Minimum) | AA | Dark navy with teal and glass panels: text must meet the contrast ratio (4.5:1 normal, 3:1 large text). | [CONTEXT] ratio not re-verified on the W3C page this session; verify at https://www.w3.org/TR/WCAG22/#contrast-minimum |
| 2.1.1 | Keyboard | A | Every map action and panel toggle must work from the keyboard. | [CONTEXT] title not fetched; verify at https://www.w3.org/TR/WCAG22/#keyboard |
| 4.1.3 | Status Messages | AA | Constraint alerts and "last updated" changes must announce to screen readers without moving focus (live regions). | [VERIFIED] title only from W3C; level [CONTEXT] |

- WCAG 2.2 became a W3C Recommendation on 12 December 2024. [VERIFIED]
- The brief names 2.3.3 as part of "WCAG 2.2 AA". It is AAA. The team should either target AA plus the 2.2.2 control, or record 2.3.3 as an aspirational goal. This is a decision for the product owner.

## Reduced motion (design rule)
- Honor the user's reduce-motion setting: when `prefers-reduced-motion: reduce` applies, show the static map with flow shown as arrows or text. [VERIFIED] Understanding 2.3.3 recommends using the reduce-motion feature in the user agent or OS.
- Playwright tests should run once with `reducedMotion: 'reduce'` and once with `'no-preference'`. [CONTEXT]

## Test plan checklist

| Check | Tool | Pass criterion |
|---|---|---|
| Mobile layout at phone viewport | Playwright device preset | No overlap; panels reachable |
| Reduced motion | Playwright `reducedMotion: 'reduce'` | Animation stopped or static |
| Pause control | Playwright click | Animation halts; state announced |
| Automated WCAG scan | axe-core via `axe.run()` | Zero serious or critical violations [CONTEXT] threshold |
| Keyboard path | Playwright keyboard | All controls reachable and operable |
| Status announcements | Manual with screen reader | Alerts announced once |

## Assumptions & Limitations
- Playwright, axe and WCAG pages were read on 2026-12-12. Re-check the URLs before releases.
- The "zero serious or critical" threshold is a team choice [CONTEXT], not a standard.
- Screen-reader behavior varies by browser and assistive technology; test with real users where possible.
- WebGL canvas content is not checked by axe; see maplibre-deckgl.md for the WebGL fallback.
