// Elucid mock engine: mimics POST /api/analyse and POST /api/scope-check.
// Hard rule: a finding's quote is always an exact substring of the client's
// message (original case), with offsets from where it was actually found.
window.ELUCID_ENGINE = (function () {
  var SCOPE_KEYWORDS = ["instagram", "tiktok cut", "youtube cut", "subtitles", "captions", "logo animation", "animation", "intro", "outro", "voiceover", "translation", "extra page", "landing page", "blog", "booking", "payment", "shop", "seo", "extra revision", "rush", "print", "merchandise", "logo"];

  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  // First case-insensitive match of any phrase, in original text.
  function findIn(text, phrases) {
    var best = null;
    phrases.forEach(function (p) {
      var m = new RegExp(escRe(p), "i").exec(text);
      if (m && (!best || m.index < best.index || (m.index === best.index && m[0].length > best[0].length)))
        best = [m[0], m.index];
    });
    return best; // [quote, start] or null
  }

  var seq = 0;
  function nextId() { seq++; return "req_" + ("00" + seq).slice(-3); }

  function analyse(workType, message) {
    var pack = window.ELUCID_RULEBOOKS[workType] || window.ELUCID_RULEBOOKS.other;
    var text = message || "";
    seq = 0;
    var findings = [];

    if (workType === "other" || !pack.decisions.length) {
      // Classify-only: each substantive sentence becomes a confirmed finding.
      text.split(/[.!?]+/).forEach(function (raw) {
        var s = raw.trim();
        if (s.length <= 12) return;
        var at = text.indexOf(s);
        findings.push({ id: nextId(), category: "deliverable", requirement: s.slice(0, 60), status: "confirmed",
          source_quote: s, source_start: at, source_end: at + s.length,
          reason: "Client stated this explicitly.", priority: "medium", provenance: "client_wording", decisionId: null });
      });
      findings.forEach(function (f) { f.priority = "medium"; });
    } else {
      var confirmedSpans = [];
      pack.decisions.forEach(function (d) {
        var hit = findIn(text, d.keywords);
        if (hit) {
          confirmedSpans.push([hit[1], hit[1] + hit[0].length]);
          findings.push({ id: nextId(), category: d.category, requirement: d.label, status: "confirmed",
            source_quote: hit[0], source_start: hit[1], source_end: hit[1] + hit[0].length,
            reason: "Client stated this explicitly.", priority: d.priority, provenance: "client_wording", decisionId: d.id });
          return;
        }
        var vhit = findIn(text, d.vague || []);
        if (vhit) {
          findings.push({ id: nextId(), category: d.category, requirement: d.label, status: "unclear",
            source_quote: vhit[0], source_start: vhit[1], source_end: vhit[1] + vhit[0].length,
            reason: "The wording '" + vhit[0] + "' could mean different things — worth clarifying.",
            priority: d.priority, provenance: "client_wording", decisionId: d.id });
          return;
        }
        findings.push({ id: nextId(), category: d.category, requirement: d.label, status: "missing",
          source_quote: null, source_start: null, source_end: null,
          reason: "Not mentioned in the client's message.", priority: d.priority, provenance: "client_wording", decisionId: d.id });
      });

      // A pack's vague terms are findings of their own, unless the term is
      // already inside a confirmed quote for the same decision.
      (pack.vagueTerms || []).forEach(function (v) {
        var m = new RegExp("\\b" + escRe(v.term) + "\\b", "i").exec(text);
        if (!m) return;
        var inside = confirmedSpans.some(function (sp) { return m.index >= sp[0] && m.index + m[0].length <= sp[1]; });
        if (inside) return;
        // Skip if this exact span already became an unclear decision finding.
        if (findings.some(function (f) { return f.source_start === m.index; })) return;
        findings.push({ id: nextId(), category: "constraint", requirement: "'" + v.term + "'", status: "unclear",
          source_quote: m[0], source_start: m.index, source_end: m.index + m[0].length,
          reason: "The wording '" + m[0] + "' could mean different things: " + v.meaning + ".",
          priority: "low", provenance: "client_wording", decisionId: null, _vague: v });
      });
    }

    var resolved = findings.filter(function (f) { return f.status === "confirmed" && (workType === "other" || f.decisionId); }).length;
    var total = workType === "other" ? findings.length : pack.decisions.length;

    var rank = { high: 0, medium: 1, low: 2 };
    var open = findings.filter(function (f) { return f.status !== "confirmed"; })
      .sort(function (a, b) { return rank[a.priority] - rank[b.priority]; });

    function decisionOf(f) {
      return pack.decisions.filter(function (d) { return d.id === f.decisionId; })[0] || null;
    }
    function questionFor(f) {
      var d = decisionOf(f);
      if (f._vague) return f._vague.question.replace("{term}", f._vague.term);
      if (d) return d.question;
      var v = (pack.vagueTerms || []).filter(function (x) { return ("'" + x.term + "'") === f.requirement; })[0];
      return v ? v.question.replace("{term}", v.term) : "Can you clarify '" + f.requirement + "'?";
    }

    var risks = open.map(function (f) {
      var d = decisionOf(f);
      return { findingId: f.id, decisionId: f.decisionId, label: f.requirement, priority: f.priority,
        reason: d ? d.riskReason : f.reason, question: questionFor(f) };
    });
    var questions = open.map(function (f) {
      return { findingId: f.id, decisionId: f.decisionId, label: f.requirement, priority: f.priority, text: questionFor(f) };
    });

    // Conflicts: suggest a tension, never an impossibility.
    var conflicts = [];
    var rushHit = findIn(text, ["asap", "urgent", "today", "this weekend"]);
    var premiumHit = findIn(text, ["premium", "high-end", "high quality", "cinematic", "high-quality"]);
    if (rushHit && premiumHit) {
      conflicts.push({ title: "Possible contradiction",
        detail: '"' + rushHit[0] + '" and "' + premiumHit[0] + '" can pull in different directions. Check with the client.',
        quoteA: rushHit[0], quoteB: premiumHit[0] });
    }
    var laterHit = findIn(text, ["next month", "content next week", "after launch", "content later"]);
    var nearHit = findIn(text, ["this week", "friday", "tomorrow", "asap", "today"]);
    if (laterHit && nearHit) {
      conflicts.push({ title: "Possible timeline clash",
        detail: '"' + laterHit[0] + '" may not be ready in time for "' + nearHit[0] + '". Check with the client.',
        quoteA: laterHit[0], quoteB: nearHit[0] });
    }

    findings.forEach(function (f) { delete f._vague; });
    return { findings: findings, score: { resolved: resolved, total: total }, risks: risks, questions: questions, conflicts: conflicts };
  }

  function scopeCheck(confirmedFindings, newMessage) {
    var text = newMessage || "";
    var confirmedText = (confirmedFindings || []).map(function (f) {
      return ((f.requirement || "") + " " + (f.source_quote || "")).toLowerCase();
    }).join(" ");
    var clauses = text.split(/[?.,;]+|\band also\b|\balso\b/i)
      .map(function (c) { return c.trim(); }).filter(Boolean);

    var outOfScope = [], withinScope = [], seen = {};
    clauses.forEach(function (clause) {
      var lower = clause.toLowerCase();
      var hasKw = SCOPE_KEYWORDS.some(function (k) { return lower.indexOf(k) !== -1; });
      if (!hasKw) return;
      var at = text.indexOf(clause);
      var entry = { quote: clause, source_start: at, source_end: at + clause.length };
      // Word overlap with confirmed scope means it's already agreed.
      var words = lower.split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2; });
      var covered = words.some(function (w) { return confirmedText.indexOf(w) !== -1; });
      if (seen[clause]) { return; }
      seen[clause] = true;
      if (covered) {
        withinScope.push(entry);
      } else {
        var first = (confirmedFindings || []).filter(function (f) { return f.status === "confirmed"; })[0];
        entry.reason = first
          ? "Not in the confirmed scope. Only " + first.requirement + " is confirmed."
          : "New deliverable, not mentioned before.";
        outOfScope.push(entry);
      }
    });
    return { outOfScope: outOfScope, withinScope: withinScope };
  }

  return {
    analyse: analyse,
    scopeCheck: scopeCheck,
    examples: {
      video: "Hi! Need a cool, snappy video for our new product, ASAP. Make it feel premium. Thanks!",
      graphic: "Hi! We need a premium logo and a few social posts for our cafe. Make it modern and minimal, ASAP. Thanks!",
      web: "Hi, we need a modern, fast website for our studio. Keep it clean and simple, ready soon. Thanks!",
      other: "Hi! Can you help with this? We need it done soon, make it look professional. Thanks!"
    }
  };
})();
