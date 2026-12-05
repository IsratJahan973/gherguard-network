# GherGuard Network

GherGuard Network is Team UnderLine’s Aethermind 2026 Round 1 frontend prototype for Bagda shrimp aquaculture in Bangladesh. The pilot proposal focuses on Khulna, Bagerhat, and Satkhira.

**Team UnderLine** · Israt Jahan, Hafsa Rezwona, Lamisa Anjum

Farmers record pond observations and operational activities in different places. When a health concern appears, connected farms need a way to see why a documented link deserves follow-up. GherGuard’s Waterway-Aware Exposure Graph (WAEG) brings together waterway, post-larvae batch, equipment, and operational records. Select a farm in the diagram or list, then expand its evidence to see the recorded direction, evidence strength, dates, and biosecurity barriers.

## Explore the Round 1 workflow

Choose **Start Guided Demo** on the homepage to follow the bundled case `INC-01` through the report, sample photo check, pond readings, farm connections, evidence, alert, and review. The first step shows the original sample report. The final step saves a decision for the guided case, separate from decisions in the ordinary workspace. Restart returns to the first step and keeps decisions already recorded in the tab.

1. **Report.** Choose **Report a Pond Concern**. Select a demo farm and pond, enter the time in Dhaka time, and describe the observation. Preview a local JPEG, PNG, or WebP photo up to 10 MB, or use the bundled illustration. Open **Demo settings** to select a scenario.
2. **Screen.** **AI Shrimp Health Check** offers a local preview and a separate library of prerecorded scenarios. It includes Healthy, Black Gill, WSSV, BG+WSSV, a referral, and a rejection. A local photo is never analyzed by these scenarios.
3. **Context.** Pond Water Check shows temperature, salinity, dissolved oxygen, and the change from the previous reading when available. **GherGuard Recommendations** explains what can be checked from the recorded evidence. No expert-approved range is configured.
4. **Connect.** Open **Farm Connections** and compare **Recent relationship** and **Older relationship** for the same evidence. Open Farm Records to inspect the source and any documented safeguards.
5. **Respond.** Open the alert and its case in Expert Review. Use the checklist, record a note, and mark the case reviewed or request follow-up. The alert and the case display the same current decision. New decision entries are available in the tab’s review history.

The sample incident can also be opened directly at `/?incident=INC-01`. Existing graph, passport, pond, screening, alert, and verification routes support direct navigation.

## Run and verify locally

Use Node.js 24 and npm. The lockfile pins the build dependencies.

```sh
npm ci
npm run dev
npm test
npm run typecheck
npm run build
npm run preview
```

`npm test` checks fixture references, the prerecorded screening scenarios, recorded direction, recent and older relevance, pond reading cutoffs, local photo validation, and recommendation rules. `npm run build` type-checks and produces the static site in `dist/`. `npm run preview` serves the production build locally.

## Frontend stack and disclosures

| Tool or library | Role |
| --- | --- |
| React and React DOM | UI and rendering |
| TypeScript | Typed component and fixture contracts |
| Vite and the Vite React plugin | Local development and static production build |
| React Router | Client-side navigation and incident links |
| Lucide React | Interface icons |
| Fontsource Variable Manrope | Locally bundled typeface |
| CSS, SVG, and browser APIs | Responsive styling, schematic graph, local image preview, and session state |
| Node.js test runner | Fixture and workflow-data checks |

**AI development tools.** OpenAI Codex assisted with frontend development, proposal alignment, and verification. OpenAI image generation created the illustrative pilot landscape on the homepage.

**Runtime APIs.** The Round 1 prototype uses no external runtime API integration or backend service. The browser loads bundled assets and runs the demonstration locally.

**Synthetic data.** All bundled farms, observations, sample images, screening outputs, confidence labels, relationships, alerts, and expert decisions are demonstration records. Photo bytes stay in the local preview and are released when replaced, removed, or when the page closes. The browser tab’s session can retain demo report text, preview filenames, review checklists, and decision history. Visitor-created reports require the originating tab session. Simulated visual screening requires separate laboratory testing for diagnosis.

**Graph relevance.** The two presets move the assessment clock seven illustrative days apart. The UI computes elapsed display time from record timestamps. Relationship weights, confidence, and priority are explicit fixtures. Review priority guides follow-up. It does not indicate confirmed infection or infection probability. The farm diagram uses schematic positions.

## Cloudflare Pages

Keep the existing [GherGuard Pages project](https://gherguard-network.pages.dev/) connected to the [GitHub repository](https://github.com/IsratJahan973/gherguard-network). Publish reviewed changes through the project’s approved production branch. See the [final integration and deployment notes](docs/final-submission.md) for the verified local build, production checks, and blocked live features.

| Setting | Value |
| --- | --- |
| Root directory | Repository root |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js version | `24` via `.node-version` |
| Environment variables and bindings | None required for this static prototype |

Cloudflare Pages can serve the application’s client routes through its default single-page application fallback. After a deployment is approved, verify the homepage and reload a direct route such as `/screening?incident=INC-01`.

## Future phase

Render is the planned backend host after the official final-round development window opens. The repository contains no trained checkpoint, model service, or production storage integration. The project must connect and verify those dependencies before accepting real photographs or reporting live predictions.
