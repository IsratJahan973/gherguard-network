# GherGuard Network

GherGuard Network is Team UnderLine’s Aethermind 2026 Round 1 frontend prototype for Bagda shrimp aquaculture in Bangladesh. The pilot proposal focuses on Khulna, Bagerhat, and Satkhira.

**Team UnderLine** · Israt Jahan, Hafsa Rezwona, Lamisa Anjum

Farmers record pond observations and operational activities in different places. When a health concern appears, connected farms need a way to see why a documented link deserves follow-up. GherGuard’s Waterway-Aware Exposure Graph (WAEG) brings together waterway, post-larvae batch, equipment, and operational records. Select a farm in the diagram or list, then expand its evidence to see the recorded direction, evidence strength, dates, and biosecurity barriers.

## Explore the Round 1 workflow

1. **Report.** Open Connected Farms and choose **Report a Pond Concern**. Select a demo farm and pond, enter the time in Dhaka time, and add a description. Preview a local photo or use the bundled sample. Open **Demo settings** to choose a photo-check scenario.
2. **Screen.** Shrimp Photo Check includes Healthy, Black Gill, WSSV, and BG+WSSV results. The unclear-photo examples show when to choose another image or request expert review. The selected demo scenario supplies the output.
3. **Context.** Pond Water Check shows temperature, salinity, dissolved oxygen, and changes between available demo readings. The incident view includes farm activity and biosecurity records.
4. **Connect.** Open Connected Farms and choose a farm or connection. Compare **Recent relationship** and **Older relationship** for the same evidence. Open Farm Records to inspect the source.
5. **Respond.** Open an alert’s evidence or its case in Expert Review. Record a simulated review or request follow-up. The review status also appears on the alert.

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

`npm test` checks fixture references, the classification and referral paths, recorded direction, recent and older relevance, and pond reading cutoffs. `npm run build` type-checks and produces the static site in `dist/`. `npm run preview` serves the production build locally.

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

**AI development tools.** OpenAI Codex assisted with frontend development, proposal alignment, and verification. OpenAI image generation created the illustrative pilot landscape on Connected Farms.

**Runtime APIs.** The Round 1 prototype uses no external runtime API integration or backend service. The browser loads bundled assets and runs the demonstration locally.

**Synthetic data.** All farms, pond observations, sample images, screening outputs, confidence values, relationships, alerts, and expert decisions are demonstration records. The specimen image is an illustration. A visitor’s selected image stays local to the browser and the preset scenario supplies the result. Simulated visual screening requires separate laboratory testing for diagnosis. Demo report text, image file names, and review decisions are retained in the browser tab’s session when available. Image contents stay in the local preview and are discarded when it is closed. Shareable sample links use bundled incidents. Visitor-created reports require the originating tab session.

**Graph relevance.** The two presets move the assessment clock seven illustrative days apart. The UI computes elapsed display time from record timestamps. Relationship weights, confidence, and priority are explicit fixtures. Review priority guides follow-up. It does not indicate confirmed infection or infection probability. The farm diagram uses schematic positions.

## Cloudflare Pages

Connect Cloudflare Pages to the [GitHub repository](https://github.com/IsratJahan973/gherguard-network) and select `main` for production when the change is approved.

| Setting | Value |
| --- | --- |
| Root directory | Repository root |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js version | `24` via `.node-version` |

Cloudflare Pages can serve the application’s client routes through its default single-page application fallback. On the eventual deployment, verify that direct links such as `/screening?incident=INC-01` load and reload.

## Future phase

Render is the planned backend host after the official final-round development window opens. Backend technology, persistence, and API contracts will be selected during that phase.
