# Performance budget

ScamShield LK targets usable pages on entry-level mobile devices over a slow 4G connection. Measure the production build with Lighthouse's mobile preset and throttling, after deployment to the intended host. Use the same Lighthouse and Chrome versions for each route; record both versions, date, URL, and report link with each run.

## Budgets

| Measure | Target |
|---|---:|
| Lighthouse Performance | 75 or higher |
| Lighthouse Accessibility | 90 or higher |
| Lighthouse Best Practices | 90 or higher |
| Lighthouse SEO | 90 or higher |
| Largest Contentful Paint | 2.5 seconds or less |
| Cumulative Layout Shift | 0.1 or less |
| Total Blocking Time (lab proxy for interaction delay) | 200 ms or less |

## Baseline

No Lighthouse run is recorded yet. This checkout has no Lighthouse CLI or locally discoverable Chrome/Chromium executable, and `SITE_URL` is not configured for a deployed host. Do not treat a missing result as a passing score. Run the audit after deployment and add the actual scores and report links below.

| Route | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | Report |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `/` | Pending | Pending | Pending | Pending | Pending | Pending | Pending | — |
| `/detector` | Pending | Pending | Pending | Pending | Pending | Pending | Pending | — |
| `/assistant` | Pending | Pending | Pending | Pending | Pending | Pending | Pending | — |
| `/academy` | Pending | Pending | Pending | Pending | Pending | Pending | Pending | — |
| `/radar` | Pending | Pending | Pending | Pending | Pending | Pending | Pending | — |
| `/sign-in` | Pending | Pending | Pending | Pending | Pending | Pending | Pending | — |
