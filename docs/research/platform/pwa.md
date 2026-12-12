# Progressive Web App (PWA): installability, manifest, service worker, native wrapper

- **Title:** PWA installability on Android (Chrome) and iPhone (Safari), manifest, service worker, offline fallback, Capacitor
- **Date retrieved:** 2026-12-12
- **Status:** PUBLIC-VERIFIED
- **Sources (official):**
  - MDN, Making PWAs installable: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
  - web.dev, Install criteria: https://web.dev/articles/install-criteria
  - MDN, Web app manifest: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest
  - MDN, Using service workers: https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers
  - WebKit, Web Push for Web Apps on iOS and iPadOS (iOS 16.4): https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
  - Capacitor docs: https://capacitorjs.com/docs

## Executive summary
A PWA is the cheapest route to a home-screen app. It needs HTTPS, a manifest and icons. A service worker is optional for installability but needed for offline use. iPhone users install by hand from the Share menu, so the app must offer its own "how to install" hint.

## Installability criteria

| Requirement | Android (Chrome) | iPhone (Safari) | Status |
|---|---|---|---|
| Served over HTTPS (localhost allowed in dev) | Required | Required | [VERIFIED] MDN |
| Web app manifest linked with `<link rel="manifest">` | Required | Used for standalone mode | [VERIFIED] MDN |
| Manifest `name` or `short_name` | Required | Used | [VERIFIED] MDN, web.dev |
| Icons incl. 192px and 512px | Required | Home-screen icon | [VERIFIED] MDN, web.dev |
| `start_url` | Required | Used | [VERIFIED] MDN, web.dev |
| `display` = fullscreen, standalone, minimal-ui or window-controls-overlay | Required | Must be standalone or fullscreen to open as a web app | [VERIFIED] web.dev; iOS detail [VERIFIED] WebKit |
| `prefer_related_applications` absent or false | Required | n/a | [VERIFIED] MDN |
| Service worker | Not required for installability | Not required | [VERIFIED] MDN |
| Engagement (one tap plus 30 s on page) before Chrome fires `beforeinstallprompt` | Required for the prompt only | No install prompt | [VERIFIED] web.dev (Chrome); iOS no-prompt [CONTEXT] |

## Install flow by platform
- **Android (Chrome):** Many browsers fire `beforeinstallprompt` once criteria are met. The app may show its own Install button and call the prompt. [VERIFIED] web.dev.
- **iPhone (Safari):** The user taps Share, then "Add to Home Screen". The article reviewed describes no install prompt. [VERIFIED] MDN (iOS 16.4+ install from Share menu) and [VERIFIED] WebKit blog. Design implication: show a [CONTEXT] instruction card on iOS.
- **iOS 16.3 and earlier:** only Safari could install PWAs. [VERIFIED] MDN.
- **iOS 16.4+:** Web Push works for Home Screen web apps, after a user gesture, and the manifest `id` is supported. [VERIFIED] WebKit blog.

## Manifest fields (minimum useful set)
```json
{
  "name": "EnergyIQ Control Center",
  "short_name": "EnergyIQ",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0b1d33",
  "theme_color": "#0f766e",
  "icons": [
    {"src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
    {"src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png"}
  ]
}
```
[VERIFIED] field names and sizes: MDN, web.dev. Colors are illustrative [HYPOTHETICAL]. `id` is recommended but optional [VERIFIED] MDN. Changing `id` creates a new app identity on iOS [CONTEXT], so set it once.

## Service worker and offline fallback
- Service workers run only in secure contexts (HTTPS or localhost). [VERIFIED] MDN.
- Registration: feature-detect, then `navigator.serviceWorker.register("/sw.js", {scope: "/"})`. [VERIFIED] MDN.
- Lifecycle: `install` (fill a versioned cache with `event.waitUntil`), then `activate` (delete old caches). A new version waits until old pages close unless `skipWaiting()` is called. [VERIFIED] MDN.
- Offline fallback pattern: cache-first with network fallback. On a network error, return a cached fallback page (for example `/offline.html`). If that is missing, return a 408 response. [VERIFIED] MDN pattern.
- Caution [CONTEXT]: do not cache live operational data (alerts, prices) for offline use. Show "last updated" stamps instead.

## When a native wrapper is needed
- Capacitor wraps the same web build into iOS and Android projects (`npx cap add ios|android`, `npx cap sync`), and supports App Store and Google Play distribution. [VERIFIED] Capacitor docs.
- Use a PWA first. Consider Capacitor only if the business needs store listings, push on iOS beyond the PWA path, or native plugins (for example background geolocation). [CONTEXT]
- Store submission has its own review and fees [CONTEXT]: verify at the Apple and Google developer programs before any budget decision.

## Assumptions & Limitations
- Criteria reflect the pages retrieved on 2026-12-12. Browser rules change; re-check at the MDN and web.dev URLs above.
- The Apple developer documentation URL returned 404 when fetched. iOS statements rely on the WebKit blog and MDN. Verify at https://developer.apple.com/documentation (Safari web app pages).
- Chrome's service-worker-specific install requirements were not stated on the web.dev page read. Verify at https://web.dev/articles/install-criteria.
- Not verified: Capacitor version numbers and plugin list. Verify at https://capacitorjs.com/docs.
- No pricing data. Store fees: verify at the platform developer program sites.
