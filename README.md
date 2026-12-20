# Elucid — frontend (Code United India · Team Bruteforce)

Evidence-backed briefs for freelancers. Paste a vague client message →
Confirmed / Unclear / Missing findings (every quote exact from the message),
ranked risks + questions, an editable brief, and a scope-drift check.

## Run
```
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Next.js 16 (App Router) · React 19 · TypeScript · plain CSS (`app/globals.css`).

## Structure
- `lib/types.ts` — shared request/result types (Finding, AnalyseResult, ScopeResult…)
- `lib/rulebooks.ts` — work-type packs (video/graphic/web/other): required decisions, vague terms, risk reasons, question templates
- `lib/engine.ts` — deterministic mock of the backend: `analyse(workType, message)` and `scopeCheck(confirmed, newMessage)`
- `app/api/analyse/route.ts`, `app/api/scope-check/route.ts` — POST routes with input validation; swap the engine call for Gemini + Zod when the backend lands (response shapes already match)
- `components/ElucidApp.tsx` — flow state: work-type → message → workspace (Findings / Risks / Questions / Brief / Scope check)
- `components/views/ClientConfirm.tsx` — no-login client confirmation (`/?view=client`; demo data from `?d=` base64 or last local session)
- `app/globals.css` — design system matching the supplied mockups; `public/` — logo + favicon

## Rules honoured
Evidence before assumptions: confirmed/unclear findings always carry an exact
substring quote with offsets; missing items never invent a quote. Brief edits
are freelancer notes, never "client approval". Brief is labelled a draft,
not a legal contract. Demo engine is clearly a stand-in for the real API.

Tools: built with AI assistance (Freecode). Design mockups supplied by team.
