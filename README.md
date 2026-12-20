<div align="center">

# Elucid

**Evidence-backed project briefs for freelancers.**

Paste a vague client message and get every requirement quoted and sorted into
**Confirmed**, **Unclear** and **Missing** — plus ranked risks, the questions to
ask, an editable draft brief, and a scope-drift check.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-087ea4?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![CSS](https://img.shields.io/badge/styles-plain%20CSS-ff6842)](app/globals.css)
[![No accounts](https://img.shields.io/badge/accounts-none-0b5a4c)](#privacy)

</div>

---

## Why Elucid

Freelancers lose time and money to messages like *"Need a cool, snappy video for
our new product, ASAP. Make it feel premium. Thanks!"* — then discover the
deadline, length, platform and revision count were never agreed.

Elucid reads the message against a work-type rulebook and shows exactly what
the client **did** say (with the exact quote), what they **were vague** about,
and what they **never mentioned**. Nothing is inferred without evidence, and
nothing is sent to a client until the freelancer confirms it.

## What it does

- **Work-type rulebooks** — `video`, `graphic`, `web` and `other` each carry their own decisions, keywords, vague terms and risk reasons.
- **Evidence-backed findings** — every Confirmed or Unclear finding stores an exact substring quote with `source_start` / `source_end` offsets; Missing findings never invent a quote.
- **Triage at a glance** — decisions-resolved score, open-item counts, and conflicts where the message contradicts itself.
- **Ranked risks and questions** — ordered by priority, with one-click copy for the question to send the client.
- **Editable draft brief** — toggle findings in or out, add notes and scope additions, and copy the brief as text. Always labelled a draft, never a contract or "client approval".
- **Scope-drift check** — paste the client's later message to see which new asks fall outside what was confirmed, and add selected items to the brief.
- **No-login client confirmation** — share a `?view=client` link; the client answers a short question list in the browser, with answers kept in that browser in the demo.
- **Worked example** — the cover annotates a real sample message with Unclear / Confirmed / Missing chips so the idea lands in seconds.
- **Local-first demo** — deterministic engine, no accounts, no database, no network calls at runtime.

## Screenshots

![Elucid cover screen with an annotated worked example](docs/screenshots/01-cover.png)

| Choose work type | Findings workspace |
| --- | --- |
| ![Work type selection](docs/screenshots/02-work-type.png) | ![Findings with exact quotes and statuses](docs/screenshots/04-findings.png) |

| Questions | Scope check |
| --- | --- |
| ![Ranked client questions](docs/screenshots/05-questions.png) | ![New requests flagged outside confirmed scope](docs/screenshots/07-scope-check.png) |

| Draft brief | Client confirmation |
| --- | --- |
| ![Editable draft brief](docs/screenshots/06-brief.png) | ![No-login client confirmation form](docs/screenshots/08-client-confirm.png) |

## How it works

```mermaid
flowchart LR
    A[Cover] --> B[Choose work type]
    B --> C[Paste client message]
    C --> D["POST /api/analyse"]
    D --> E["lib/engine.ts<br/>rulebook analysis"]
    E --> F[Workspace]
    F --> F1[Findings]
    F --> F2[Risks]
    F --> F3[Questions]
    F --> F4[Draft brief]
    F --> G["POST /api/scope-check"]
    G --> F5[Scope check]
    F4 --> H["/?view=client<br/>Client confirm"]
```

1. Pick a craft (Video Editor, Graphic Designer, Web Developer, Other) and paste the client's message.
2. The engine matches the message against the selected rulebook, producing findings with exact quotes and offsets, risks, questions and conflicts.
3. Work through Findings, Risks, Questions, Brief and Scope check.
4. Share the client confirmation link — no account needed.

## Quick start

**Prerequisites:** Node.js 20.9+ and npm.

```bash
npm install
npm run dev          # http://localhost:3000
```

Client confirmation view: `http://localhost:3000/?view=client`

Production build and other scripts:

```bash
npm run build && npm start   # production server
npm run typecheck            # tsc --noEmit
```

No environment variables are required.

## API reference

Both routes are thin, validated wrappers around `lib/engine.ts`. Response shapes
are defined in [`lib/types.ts`](lib/types.ts) and are intended to stay stable
when the demo engine is replaced by a real model backend.

### `POST /api/analyse`

```json
{
  "workType": "video",
  "message": "Hi! Need a cool, snappy video for our new product, ASAP. Make it feel premium. Thanks!"
}
```

Returns `200`:

```json
{
  "workType": "video",
  "findings": [
    {
      "id": "req_001",
      "category": "deliverable",
      "requirement": "Deliverable",
      "status": "confirmed",
      "source_quote": "video",
      "source_start": 24,
      "source_end": 29,
      "reason": "Client stated this explicitly.",
      "priority": "high",
      "provenance": "client_wording",
      "decisionId": "v_deliverable"
    }
  ],
  "score": { "resolved": 1, "total": 12 },
  "risks": [{ "findingId": "req_002", "label": "Length", "priority": "high", "reason": "Length changes editing, cost and where the video can run.", "question": "How long should the video be — e.g. 15, 30 or 60 seconds?" }],
  "questions": [{ "findingId": "req_002", "label": "Length", "priority": "high", "text": "How long should the video be — e.g. 15, 30 or 60 seconds?" }],
  "conflicts": [{ "title": "Possible contradiction", "detail": "\"ASAP\" and \"premium\" can pull in different directions. Check with the client." }]
}
```

Validation: `workType` must be one of `video`, `graphic`, `web`, `other`;
`message` must be a non-empty string of at most 5000 characters. Invalid input
returns `400` with `{ "error": "…" }`.

### `POST /api/scope-check`

```json
{
  "confirmedFindings": [
    {
      "id": "req_001",
      "category": "deliverable",
      "requirement": "Deliverable",
      "status": "confirmed",
      "source_quote": "video",
      "source_start": 24,
      "source_end": 29,
      "reason": "Client stated this explicitly.",
      "priority": "high",
      "provenance": "client_wording",
      "decisionId": "v_deliverable"
    }
  ],
  "newMessage": "Can you also add a 15 second Instagram cut and subtitles?"
}
```

Returns `200`:

```json
{
  "outOfScope": [
    {
      "quote": "add a 15 second Instagram cut and subtitles",
      "source_start": 13,
      "source_end": 56,
      "reason": "Not in the confirmed scope. Only Deliverable is confirmed."
    }
  ],
  "withinScope": []
}
```

Validation: `confirmedFindings` must be an array and `newMessage` a non-empty
string of at most 5000 characters; otherwise `400`.

## Project structure

```text
app/
  page.tsx                 App shell + server-side ?view=client / ?d= handling
  layout.tsx               EB Garamond + Figtree via next/font, metadata
  icon.svg                 Aperture mark favicon (app/favicon.ico fallback)
  globals.css              Design tokens and component styles
  cover.css                Cover screen and worked-example card
  loading.css              Intro/loading screen and paper-lift transition
  api/
    analyse/route.ts       POST /api/analyse (validated)
    scope-check/route.ts   POST /api/scope-check (validated)
components/
  ElucidApp.tsx            Client flow state, localStorage session, copy actions
  Brand.tsx                Aperture mark + wordmark lockup
  Stepper.tsx              Top bar / progress steps
  Highlight.tsx            Exact-quote highlighting in the message
  icons.tsx                Single custom 24px icon set
  ui/FluidInkBackground.tsx  Cursor-reactive WebGL fluid ink background
  views/
    CoverScreen.tsx        Hero + annotated worked example
    StepWorkType.tsx       Craft picker
    StepMessage.tsx        Client message input + examples
    LoadingScreen.tsx      Analysis transition
    Workspace.tsx          Tab shell + header actions
    ClientConfirm.tsx      No-login client question form
    tabs/                  Findings, Risks, Questions, Brief, Scope check
lib/
  types.ts                 Shared request/result types
  rulebooks.ts             Work-type decision packs and vague-term definitions
  engine.ts                Deterministic demo engine: analyse() and scopeCheck()
public/                    Custom cursor assets
docs/screenshots/          README screenshots of the running app
```

## Product principles

- **Evidence before assumptions.** Confirmed and Unclear findings always carry an exact quote from the message with character offsets. Missing findings carry no quote.
- **Edits are notes, not approval.** Ticking a finding or editing the brief records the freelancer's working notes; it never claims the client approved anything.
- **A brief is a draft.** The brief is labelled a draft and is not a legal contract.
- **Uncertainty is surfaced.** Risk and question lists are suggestions to check, not verdicts — the UI says so throughout.
- **No hidden magic.** The demo engine is deterministic and clearly presented as a stand-in; every result can be traced back to a rulebook entry and a quote.

## Design notes

The interface is an editorial "paper" system built with plain CSS — no Tailwind,
no component library.

- **Palette:** warm cream paper, ink text, lavender primary actions, with semantic
  yellow/coral/mint accents.
- **Type:** EB Garamond for display and editorial voices, Figtree for UI.
- **Background:** a pastel fluid-ink field rendered in a small raw WebGL1
  fragment shader ([`FluidInkBackground.tsx`](components/ui/FluidInkBackground.tsx))
  that reacts to pointer movement and clicks behind the app, with a flat cream
  fallback when WebGL or motion is unavailable.
- **Details:** hard offset shadows, custom PNG cursor, paper grain, reduced-motion
  and print stylesheets, and responsive layouts down to mobile.

## Demo engine & production path

`lib/engine.ts` is a deterministic rulebook matcher — no LLM, no external API
keys, no network. It uses the `RULEBOOKS` in `lib/rulebooks.ts` to detect
keywords, vague terms and missing decisions, then derives risks, questions and
conflicts. To productionise it, replace the `analyse` / `scopeCheck` calls in
`app/api/analyse/route.ts` and `app/api/scope-check/route.ts` with a model
backend (e.g. Gemini + Zod) while keeping the request/response shapes in
`lib/types.ts` unchanged.

## Privacy

- No accounts, analytics, cookies or server-side database; everything is stored
  in the browser.
- Session data lives under `localStorage` keys `elucid.session`,
  `elucid.workType` and `elucid.clientAnswers`. Clear site data to reset.
- `/?view=client` without a payload falls back to the last analysis saved on the
  same device. It also accepts an optional `?d=` base64-encoded `ClientData`
  JSON payload (demo mechanism).
- Client answers stay in the client's browser under `elucid.clientAnswers` in
  the demo — nothing is sent back to the freelancer.

## Known limitations

- The demo engine only knows what is in the rulebooks: keyword/vague-term
  matching, not language understanding. Findings outside the packs are limited
  to sentence-level classification in the `other` work type.
- Client confirmation is a browser-local demo (see Privacy); there is no shared
  backend yet.
- No brief PDF export or account sync.

## Team & credits

Built for **Code United India** hackathon by **Team Bruteforce**.

- Frontend: Next.js 16 (App Router), React 19, TypeScript, hand-written CSS.
- Design mockups supplied by the team.
- Built with AI assistance (Freecode).
