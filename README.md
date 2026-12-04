# GherGuard Network

GherGuard Network is an Aethermind 2026 Round 1 prototype for shrimp aquaculture biosecurity in Bangladesh. The Waterway-Aware Exposure Graph (WAEG) shows how synthetic farms are connected through documented waterways, post-larvae batches, shared equipment, and operational records. Select a farm or filter the graph to see the records behind its links.

**Team UnderLine** · Israt Jahan, Hafsa Rezwona, Lamisa Anjum

## Run locally

Use Node.js 24 and npm. The lockfile pins the dependency versions used for the build.

```sh
npm ci
npm run dev
```

Use `npm run build` to type-check and produce the static site in `dist/`. Use `npm run preview` to serve that production build locally.

## Round 1 demonstration

- **Exposure graph** shows the relationship type, related farm, source record, and recorded time for each visible link.
- **Farm biosecurity passports** use the same farm and relationship records as the graph.
- **Pond monitoring** shows each farm’s synthetic water readings and history.
- **Health screening** displays preset simulated AI outputs for two sample observations.
- **Monitoring alerts** link to the synthetic relationship or pond reading behind each alert.
- **Expert verification** lets a visitor mark a sample review as reviewed. The demonstration status is held in memory and resets on reload.

The graph is a schematic of fictional records. Farm data, readings, screening outputs, reviews, and alerts are synthetic. The graph links represent documented relationships in the demonstration dataset. Timestamps are shown in Bangladesh time.

The approved pitch deck is needed to validate detailed workflows and terminology. This implementation uses the product capabilities in the initial brief.

## Frontend architecture

React and TypeScript use Vite for a static build, React Router for browser navigation and shareable farm and sample selections, and CSS for the responsive layout. The graph renders its links with SVG and uses native buttons for farm selection. The prototype keeps all shared demonstration records in `src/demoData.ts` and uses the same identifiers across views.

A hosted map would imply geographic precision beyond the supplied records. The schematic uses local assets and shows the documented connections. Simulated review status records the visitor’s action during the session.

## Cloudflare Pages

Connect Cloudflare Pages to the [GitHub repository](https://github.com/IsratJahan973/gherguard-network) and choose the desired production branch. For the public Round 1 site, use these build settings.

| Setting | Value |
| --- | --- |
| Root directory | Repository root |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js version | `24` via `.node-version` |

Cloudflare Pages serves the application’s client routes through its default SPA fallback. Confirm that direct links such as `/passports?farm=north-gate` load after deployment. The frontend runs without application environment variables.

## Future phase

Render is the planned backend host after the official final-round development window opens. Backend technology, persistence, and API contracts will be selected during that phase. Round 1 remains a standalone static prototype under the restrictions through December 11, 2026 at 12:00 PM Bangladesh time.
