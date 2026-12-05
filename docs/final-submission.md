# Final submission engineering notes

## Implemented and demonstrated

GherGuard is a static React and TypeScript application bundled with Vite. Seven client-side routes share incident state. Water readings, graph relationships, six screening scenarios, and initial review states are bundled fixtures. Farm connections identify documented paths to investigate. They cannot establish disease transmission. No expert-approved water thresholds are configured.

The report and dedicated screening pages share a local photo preview. They validate JPEG, PNG, and WebP images up to 10 MB and check whether the browser can decode the file. Photo bytes are neither sent to a server nor saved after the preview is cleared. Bundled screening results are explicitly prerecorded and independent of the selected photo. Actual health classification, numerical model confidence, and model version require a connected model.

Reports, screening scenarios, pond context, connections, evidence, alerts, and review decisions link through the same demo incident ID. The browser’s session stores demo reports, filenames, review notes, checklists, and decision history. Closing the session can remove visitor-created records. The guided alert and review share their own decision in the same tab so the bundled walkthrough can coexist with edits to the ordinary report.

## Live integration dependencies

The competition’s frontend-only period runs until December 11, 2026 at 12:00 PM Bangladesh time. The repository contains no trained checkpoint, model card or preprocessing configuration, inference endpoint, backend service, database schema, authenticated upload handler, secrets, or storage binding. A runnable integration needs all of the following after that window opens.

1. The approved trained model or trusted hosted inference endpoint, its version, class labels, preprocessing instructions, input constraints, and documented behavior for uncertain or unsuitable images.
2. A server-side inference service. Render remains the planned host. The two frontend workflows should call the same authenticated endpoint when it exists. Its request should carry the validated image, farm and pond IDs, and the report ID when editing an existing report. Its response should distinguish assessed, uncertain, unsuitable, and unavailable outcomes. Return only model-supplied prediction fields and confidence, plus the model version. No confidence score is a laboratory diagnosis.
3. An authenticated report API and durable database that can associate a photo reference, report, farm, pond, result, model version, and submission time. Agree access control and retention before retaining real farmer submissions.
4. A private object store with server-only credentials. If Cloudflare R2 is selected, create a private bucket and grant scoped read and write access to the backend service. Authenticate image reads. Keep model, database, and storage secrets on the server.

The current static build requires **no environment variables or Cloudflare bindings**. Future secret and configuration names depend on the approved inference host, database, authentication provider, and storage choice. No live service is configured by this submission.

## Cloudflare Pages handoff

Preserve the existing [GherGuard Pages URL](https://gherguard-network.pages.dev/). Repository build settings use Node.js 24, the repository root, `npm run build`, and `dist`. The current public root and `/screening?incident=INC-01` returned HTTP 200 during review. This verifies the public routes, not the Cloudflare dashboard settings or the revision deployed there.

1. Run `npm ci`, `npm test`, `npm run typecheck`, and `npm run build` with Node.js 24.
2. After production release approval, verify the existing Pages project’s build settings and let it publish the reviewed revision from the approved production branch. Keep the existing project and subdomain.
3. Verify the root and reload an incident deep link. Walk through the guided demo and check that the alert reflects the review decision in the same tab.

During the academic demonstration, describe the AI screen as a workflow with prerecorded samples, the data as synthetic, and persistent reporting, private image storage, live inference, and validated water thresholds as outstanding dependencies.
