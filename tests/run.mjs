import { readFileSync } from "fs";

const BASE = "http://localhost:3000";
const cases = JSON.parse(readFileSync(new URL("./cases.json", import.meta.url), "utf8"));

function escRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findIn(text, phrases) {
  let best = null;
  for (const p of phrases) {
    const m = new RegExp(escRe(p), "i").exec(text);
    if (m && (!best || m.index < best[1] || (m.index === best[1] && m[0].length > best[0].length)))
      best = [m[0], m.index];
  }
  return best;
}

function validateCase(workType, message, result) {
  const errors = [];
  const warnings = [];

  // 1. Every confirmed/unclear finding must have a valid quote at matching offsets.
  for (const f of result.findings) {
    if (f.status === "confirmed" || f.status === "unclear") {
      const q = f.source_quote;
      const s = f.source_start ?? 0;
      const e = f.source_end ?? 0;
      if (!q || q.length === 0) {
        errors.push(`${f.id} [${f.status}]: missing source_quote`);
      } else if (s < 0 || e > message.length || e <= s || message.slice(s, e) !== q) {
        errors.push(`${f.id} [${f.status}]: quote "${q}" at [${s},${e}] does not match message`);
      }
    }
    if (f.status === "missing") {
      if (f.source_quote !== null || f.source_start !== null || f.source_end !== null) {
        errors.push(`${f.id} [missing]: has non-null quote/offsets`);
      }
    }
  }

  // 2. Score sanity: resolved <= total.
  if (result.score.resolved > result.score.total) {
    errors.push(`score: resolved ${result.score.resolved} > total ${result.score.total}`);
  }

  // 3. Every risk/question references a real finding id.
  const findingIds = new Set(result.findings.map((f) => f.id));
  for (const r of result.risks || []) {
    if (!findingIds.has(r.findingId)) errors.push(`risk ${r.findingId}: not a real finding id`);
  }
  for (const q of result.questions || []) {
    if (!findingIds.has(q.findingId)) errors.push(`question ${q.findingId}: not a real finding id`);
  }

  // 4. No question asks what the message already answers (heuristic: question text shouldn't contain confirmed quotes).
  for (const f of result.findings) {
    if (f.status === "confirmed" && f.source_quote) {
      const q = result.questions.find((x) => x.findingId === f.id);
      if (q && q.text.toLowerCase().includes(f.source_quote.toLowerCase().slice(0, 20))) {
        warnings.push(`${f.id}: question may re-ask what message already answers`);
      }
    }
  }

  return { errors, warnings };
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function run() {
  let passed = 0, failed = 0;
  const totalErrors = [], totalWarnings = [];

  console.log(`\n=== Elucid Analysis Test Suite (${cases.length} cases) ===\n`);

  for (const c of cases) {
    await sleep(350);
    try {
      const res = await fetch(`${BASE}/api/analyse`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workType: c.workType, message: c.message }),
      });
      if (!res.ok) {
        console.log(`[FAIL] ${c.id} (${c.label}): HTTP ${res.status}`);
        failed++;
        continue;
      }
      const result = await res.json();
      const { errors, warnings } = validateCase(c.workType, c.message, result);

      const confirmed = result.findings.filter((f) => f.status === "confirmed").length;
      const unclear = result.findings.filter((f) => f.status === "unclear").length;
      const missing = result.findings.filter((f) => f.status === "missing").length;

      const status = errors.length ? "FAIL" : "PASS";
      if (status === "PASS") passed++; else failed++;

      console.log(`[${status}] ${c.id} (${c.label}): ${confirmed}C/${unclear}U/${missing}M score=${result.score.resolved}/${result.score.total}`);
      if (errors.length) {
        errors.forEach((e) => console.log(`      ERROR: ${e}`));
        totalErrors.push(...errors.map((e) => `${c.id}: ${e}`));
      }
      if (warnings.length) {
        warnings.forEach((w) => console.log(`      WARN: ${w}`));
        totalWarnings.push(...warnings.map((w) => `${c.id}: ${w}`));
      }
    } catch (err) {
      console.log(`[FAIL] ${c.id} (${c.label}): ${err.message}`);
      failed++;
    }
  }

  console.log(`\n=== Summary: ${passed}/${cases.length} passed, ${failed} failed ===`);
  if (totalErrors.length) {
    console.log(`\n--- Errors (${totalErrors.length}) ---`);
    totalErrors.forEach((e) => console.log(`  ${e}`));
  }
  if (totalWarnings.length) {
    console.log(`\n--- Warnings (${totalWarnings.length}) ---`);
    totalWarnings.forEach((w) => console.log(`  ${w}`));
  }
  process.exit(failed > 0 ? 1 : 0);
}

run();
