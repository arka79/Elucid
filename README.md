# Elucid — frontend (Code United India · Team Bruteforce)

Evidence-backed briefs for freelancers. Paste a vague client message →
Confirmed / Unclear / Missing findings (every quote exact from the message),
ranked risks + questions, an editable brief, and a scope-drift check.

## Run
```
python3 -m http.server 8791   # then open http://localhost:8791
```
No build step, no dependencies. Static HTML/CSS/JS.

## Structure
- `index.html` — shell
- `js/rulebooks.js` — work-type packs (video/graphic/web/other): required decisions, vague terms, risk reasons, question templates
- `js/engine.js` — deterministic mock of the backend contract:
  `analyse(workType, message) -> {findings, score, risks, questions, conflicts}`
  `scopeCheck(confirmed, newMessage) -> {outOfScope, withinScope}`
  Swap for `POST /api/analyse` + `POST /api/scope-check` (Gemini + Zod) when the backend lands — findings/score shapes already match the handoff data model.
- `js/app.js` — all views: work-type → message → workspace (Findings/Risks/Questions/Brief/Scope check) + client-confirm view (`?view=client`, demo data via localStorage)
- `styles.css` — design system matching the supplied mockups (navy/serif on warm off-white)
- `assets/` — logo + favicon (from supplied logo.png)

## Rules honoured
Evidence before assumptions: confirmed/unclear findings always carry an exact
substring quote with offsets; missing items never invent a quote. Brief edits
are freelancer notes, never "client approval". Brief is labelled a draft,
not a legal contract. Demo engine is clearly a stand-in for the real API.

Tools: built with AI assistance (Freecode). Design mockups supplied by team.
