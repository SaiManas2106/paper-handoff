# Paper Handoff

[![Checks](https://github.com/SaiManas2106/paper-handoff/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/SaiManas2106/paper-handoff/actions/workflows/checks.yml) &nbsp; **[Try the live demo](https://paper-handoff.vercel.app/)** · [Sample role cards (PDF)](docs/room-change.pdf) · [Mobile screenshot](docs/mobile.png)

**Fictional drill demo** · React · TypeScript · Vite

The Front Desk leaves a room-change note on paper. The Events Team waits for a Teams message. Both teams have a plan, but the message never arrives.

Paper Handoff compares what one team will send with what the other expects during an IT outage. Once both entries agree on an available route, the reviewer can print two role cards from a single checked record.

## Room change walkthrough

**[Watch the 20-second recording in 1080p](https://paper-handoff.vercel.app/room-change.mp4)** · [View a still screenshot](docs/review.png)

[![Room change demo. The receiver switches from Teams to Paper, chooses the wrong desk, then matches the sender at Front Desk. Chrome previews both role cards on one sheet.](docs/room-change.gif)](https://paper-handoff.vercel.app/room-change.mp4)

## Try it in 20 seconds

Open [Paper Handoff](https://paper-handoff.vercel.app/), select **Reset demo** and leave the sender’s entry unchanged.

| Time | What to do | What to say |
| --- | --- | --- |
| 0–4 s | Show **Room change**. | “The Front Desk uses paper. The Events Team expects Teams, which is down.” |
| 4–10 s | Under **Receiver**, choose **Paper**, then **Events Desk**. | “Now they agree on paper, but they’re using different desks.” |
| 10–14 s | Set the receiver’s destination to **Front Desk**. | “Both teams now agree on where to leave the note.” |
| 14–20 s | Select **Print role cards**. | “The sender and receiver each get a card with the same route, ID and revision.” |

The preview should show **PH-01 · Rev 4** twice. Use portrait A4 or US Letter. Turn off browser headers and footers for a clean **Save as PDF** copy.

## What the reviewer can catch

| Example | Sender’s plan | Receiver’s expectation | Initial result |
| --- | --- | --- | --- |
| Room change | Paper at Front Desk | Teams in Library events | Different channels, Teams unavailable |
| Equipment request | Paper at Events Desk | Paper at Events Desk | Entries match in this scenario |
| Schedule confirmation | Teams in Library events | Teams in Library events | Same route, channel unavailable |

Changing a channel clears only that side’s destination. Missing fields keep the handoff incomplete. Two paper entries must specify the same desk. The reviewer can edit either side and switch between handoffs without losing the other entries.

A backup-plan tool such as [Kontinuitetskollen](https://caspianalmerud.se/verktyg/kontinuitetskollen) helps describe how a process will continue through a disruption. Paper Handoff checks where two plans meet. Even complete plans can disagree about a drop-off point.

## How printing works

- The [comparison function](src/handoffs.ts) checks both entries. Only a match returns a record containing a single agreed route.
- The [card component](src/PrintCards.tsx) uses that record twice. Both cards share the action, sender, receiver, channel, destination, ID and revision. Each role gets its own instruction.
- [Print styles](src/print.css) hide the editor and all other handoffs. An unresolved selection produces no cards, even with the browser’s print shortcut.

**Prepare online, use the cards offline.** The app stores edits in memory and bundles its fonts and artwork. There are no accounts, analytics, backend services or real organizational records. The browser handles PDF export.

Each edit increments that handoff’s revision. Resetting or refreshing restarts the counters, so revisions can repeat. Compare the ID, revision and route manually before distributing the cards. A match confirms agreement within this fictional scenario. A drill is still needed to test the plan.

## Run locally

Use Node.js 22.12 or later on the 22.x line, or Node.js 24 LTS, with npm.

```sh
git clone https://github.com/SaiManas2106/paper-handoff.git
cd paper-handoff
npm ci
npm run dev
```

Open the URL Vite prints in the terminal. Stop the server with Ctrl+C.

### Verify the app

```sh
npm test
npm run build
npm run test:browser
npm run preview
```

| Command | What it checks |
| --- | --- |
| `npm test` | Vitest covers disagreement in both directions, desk mismatches, missing or incompatible fields, shared unavailable routes, matches and independent revisions. |
| `npm run build` | TypeScript checks the app, then Vite creates the static site in `dist/`. |
| `npm run test:browser` | Playwright starts a temporary preview of the build in installed Google Chrome. It checks keyboard navigation, reset, independent edits, mobile layouts and print restrictions. |
| `npm run preview` | Serves the build locally, normally at [127.0.0.1:4173](http://127.0.0.1:4173/). |

[GitHub Actions](.github/workflows/checks.yml) runs the unit tests, production build and browser checks on pushes to `main` and on pull requests.

The browser suite captures screenshots and produces A4 and Letter PDFs in `test-results/`. Both layouts were visually checked for two matching cards on one page. The suite intercepts the print request and checks Chrome’s print rendering.

The [walkthrough](#room-change-walkthrough) was recorded separately on the live site. It shows Chrome’s native **Save as PDF** preview on A4, followed by a close-up of the two cards from that preview. Physical printers, other browsers and real mobile hardware remain unverified.

## Deploy on Vercel

1. Import a fork or your own copy of this repository as a new Vercel project. Keep the repository root as the project root.
2. Select **Vite** and Node.js **22.x** or **24.x**. The [project configuration](vercel.json) specifies `npm ci`, `npm run build` and the `dist` output directory.
3. Choose **Deploy**. No environment variables or server functions are required. Open the public URL and repeat the [20-second demo](#try-it-in-20-seconds).

[Guide to deploying Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)

## Inspiration

[Karlskrona Municipality’s report on the Consilium exercise](https://www.karlskrona.se/nyheter-karlskrona-kommun/stor-kris%C3%B6vning-satte-kommunens-samarbete-p%C3%A5-prov/) identified a need for clearer coordination and more ways to work when digital systems are unavailable. The library scenario and handoff mismatch are fictional. The municipality did not report this specific mismatch, request the tool or endorse the project.
