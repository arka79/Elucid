/* Elucid frontend — plain browser JS. Depends on window.ELUCID_RULEBOOKS + window.ELUCID_ENGINE. */
(function () {
  'use strict';
  var RB = function () { return window.ELUCID_RULEBOOKS || {}; };
  var ENG = function () { return window.ELUCID_ENGINE || {}; };
  function lsGet(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function lsRaw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  var saved = lsGet('elucid.session') || {};
  var wtSaved = lsRaw('elucid.workType');
  var S = {
    step: 1, workType: wtSaved || saved.workType || 'video',
    message: saved.message || '', result: saved.result || null,
    activeTab: 'findings', selectedFindingId: null,
    questionEdits: saved.questionEdits || {}, briefOverrides: {},
    notes: saved.notes || '', scopeResult: null, scopeMessage: '', scopeAdded: [],
    copiedId: null, clientAnswers: lsGet('elucid.clientAnswers') || {},
    showExample: false, analysing: false, riskFlashId: null, clientDone: false
  };
  if (S.result && S.message) S.step = 3; else if (S.message) S.step = 2;

  function persist() {
    lsSet('elucid.session', { message: S.message, workType: S.workType, result: S.result, notes: S.notes, questionEdits: S.questionEdits });
    try { localStorage.setItem('elucid.workType', S.workType); } catch (e) {}
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function copyText(t) {
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () {}, fallback);
    } else fallback();
  }
  function toast(msg) {
    var d = document.createElement('div'); d.className = 'toast'; d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2600);
  }
  // --- inline SVG icons (stroke navy) ---
  var PATHS = {
    clapper: '<path d="M3 9h18v11H3zM3 9l2-5h16l-2 5M7 4l3 5M12 4l3 5M17 4l2 5"/>',
    pen: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19l-4 1zM14.5 6.5l3 3"/>',
    code: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6M13 4l-2 16"/>',
    dots: '<circle cx="5" cy="12" r="1" fill="#1e3a5f"/><circle cx="12" cy="12" r="1" fill="#1e3a5f"/><circle cx="19" cy="12" r="1" fill="#1e3a5f"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5A2.5 2.5 0 1112 12.5V14"/><circle cx="12" cy="17" r="0.6" fill="#1e3a5f"/>',
    pencil: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19l-4 1z"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/>',
    download: '<path d="M12 3v12M6 10l6 6 6-6M4 21h16"/>',
    arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    pin: '<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="0.6" fill="#1e3a5f"/>',
    warn: '<path d="M12 4L2 21h20zM12 10v5"/><circle cx="12" cy="18" r="0.6" fill="#1e3a5f"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    quote: '<path d="M5 7h6v6H7c0 3 1 4 3 5M14 7h6v6h-4c0 3 1 4 3 5" fill="#1e3a5f" stroke="none"/>',
    clip: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4a3 3 0 016 0M9 11h6M9 15h4"/>'
  };
  var WTICON = { video: 'clapper', graphic: 'pen', web: 'code', other: 'dots' };
  function icon(name, size) {
    size = size || 22;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="#1e3a5f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (PATHS[name] || '') + '</svg>';
  }
  function pill(p) {
    var label = p === 'high' ? 'High priority' : p === 'medium' ? 'Medium priority' : 'Low priority';
    return '<span class="pill ' + esc(p || 'low') + '">' + label + '</span>';
  }
  function foot() { return '<p class="foot-note">Elucid can be wrong. Check every finding against the message.</p>'; }

  // --- highlighted message ---
  function highlighted(msg, findings) {
    findings = (findings || []).filter(function (f) { return f.source_quote; });
    var marks = [], lastEnd = -1;
    findings.slice().sort(function (a, b) { return (a.source_start || 0) - (b.source_start || 0); }).forEach(function (f) {
      var s = f.source_start, e = f.source_end;
      if (typeof s !== 'number' || msg.slice(s, e) !== f.source_quote) { var i = msg.indexOf(f.source_quote); if (i < 0) return; s = i; e = i + f.source_quote.length; }
      if (s < lastEnd) return; // skip overlaps
      lastEnd = e;
      marks.push({ s: s, e: e, id: f.id });
    });
    var out = '', pos = 0;
    marks.forEach(function (m) {
      out += esc(msg.slice(pos, m.s));
      out += '<mark class="hl' + (S.selectedFindingId === m.id ? ' active' : '') + '" data-fid="' + esc(m.id) + '">' + esc(msg.slice(m.s, m.e)) + '</mark>';
      pos = m.e;
    });
    out += esc(msg.slice(pos));
    return out;
  }

  // --- header ---
  function header() {
    var labels = ['Work type', 'Message', 'Analysis'], dots = '';
    labels.forEach(function (l, i) {
      var n = i + 1, done = n < S.step, cur = n === S.step;
      dots += '<button class="step-dot' + (done ? ' done' : cur ? ' current' : '') + '" data-goto="' + n + '"' + (done ? '' : ' disabled') + '>' + (done ? '✓' : '') + '</button>'
        + '<span class="step-label' + (cur ? ' active' : '') + '">' + l + '</span>';
    });
    return '<header class="topbar"><img src="assets/logo.png" class="brand" alt="Elucid" height="36">'
      + '<nav class="stepper"><span>Step ' + S.step + ' of 3</span>' + dots + '</nav></header>';
  }

  // --- views ---
  function view1() {
    var cards = '';
    Object.keys(RB()).forEach(function (k) {
      var r = RB()[k], sel = S.workType === k;
      cards += '<button class="wt-card' + (sel ? ' selected' : '') + '" data-wt="' + esc(k) + '">'
        + '<span class="wt-icon">' + icon(WTICON[k] || 'dots', 30) + '</span>'
        + '<strong>' + esc(r.label) + '</strong><span>' + esc(r.tagline) + '</span>'
        + (sel ? '<span class="selected-badge">✓ Selected</span>' : '') + '</button>';
    });
    var ex = (ENG().examples || {})[S.workType] || '';
    var bar = '<div class="example-bar"><button class="btn-secondary" id="btn-example">Try an example message</button>';
    if (S.showExample && ex) bar += '<button class="example-chip" id="chip-example">“' + esc(ex) + '”</button>';
    bar += '</div>';
    return '<h1 class="screen-title">What kind of work do you do?</h1>'
      + '<p class="screen-sub">Elucid tunes its questions to your craft. You can change this anytime.</p>'
      + '<div class="wt-grid">' + cards + '</div>' + bar
      + '<div class="actions-row"><button class="btn-primary" id="btn-continue">Continue ' + icon('arrow', 16) + '</button>'
      + '<span>' + icon('pin', 16) + ' Remembered for next time</span></div>'
      + '<p class="fine-print">Elucid can be wrong. Don\'t paste sensitive data.</p>' + foot();
  }

  function view2() {
    var label = (RB()[S.workType] || {}).label || S.workType;
    var ex = (ENG().examples || {})[S.workType] || '';
    var blank = !S.message.trim();
    return '<h1 class="screen-title">Paste the client\'s message</h1>'
      + '<p class="screen-sub">Elucid will separate what the client said from what is unclear or missing.</p>'
      + '<div class="worktype-pill">Work type: ' + esc(label) + ' · <button class="btn-link" id="btn-change-wt">Change</button></div>'
      + '<textarea class="msg-input" id="msg-input" maxlength="5000" placeholder="' + esc(ex) + '">' + esc(S.message) + '</textarea>'
      + '<div class="char-count" id="char-count">' + S.message.length.toLocaleString() + ' / 5,000 characters</div>'
      + '<p class="fine-print">Your original message is never changed.</p>'
      + '<div class="actions-row"><button class="btn-primary" id="btn-analyse"' + (blank ? ' disabled' : '') + '>Analyse message ' + icon('arrow', 16) + '</button>'
      + '<button class="btn-link" id="btn-clear-msg">Clear</button></div>'
      + '<div class="warn-list"><p>' + icon('shield', 18) + ' Don\'t paste sensitive data.</p>'
      + '<p>' + icon('info', 18) + ' Elucid can be wrong. Check every finding against the message.</p></div>' + foot();
  }

  function scoreCard() {
    var sc = (S.result && S.result.score) || { resolved: 0, total: 0 };
    var pct = sc.total ? Math.round(100 * sc.resolved / sc.total) : 0;
    return '<div class="score-card"><p>' + sc.resolved + ' of ' + sc.total + ' decisions resolved</p>'
      + '<div class="score-bar"><div class="score-fill ' + (pct < 100 ? 'amber' : '') + '" style="width:' + pct + '%"></div></div></div>';
  }

  function findingCard(f) {
    var sel = S.selectedFindingId === f.id;
    return '<article class="finding-card ' + esc(f.status) + (sel ? ' selected' : '') + '" data-fid="' + esc(f.id) + '">'
      + '<div><strong>' + esc(f.requirement) + '</strong> ' + pill(f.priority)
      + '<button class="icon-btn" data-pencil="' + esc(f.id) + '" title="Edit question">' + icon('pencil', 16) + '</button></div>'
      + '<p>' + esc(f.reason || '') + '</p>'
      + (f.source_quote ? '<p class="quote-text">“' + esc(f.source_quote) + '”</p>' : '<p class="quote-text">No evidence in message.</p>')
      + '</article>';
  }

  function tabFindings() {
    if (!S.result) return '<p class="empty-state">No analysis yet.</p>';
    var groups = [
      ['confirmed', 'Confirmed', icon('check', 18)],
      ['unclear', 'Unclear', icon('question', 18)],
      ['missing', 'Missing', '<span class="group-icon">○</span>']
    ];
    var out = '';
    groups.forEach(function (g) {
      var list = S.result.findings.filter(function (f) { return f.status === g[0]; });
      out += '<h3 class="group-title"><span class="group-icon">' + g[2] + '</span> ' + g[1] + ' (' + list.length + ')</h3>';
      out += '<div class="findings-grid">' + (list.length ? list.map(findingCard).join('') : '<p class="empty-state">Nothing here.</p>') + '</div>';
    });
    return out;
  }

  function tabRisks() {
    if (!S.result) return '<p class="empty-state">No analysis yet.</p>';
    var out = '<p class="screen-sub">' + S.result.risks.length + ' open decisions, ranked by risk.</p>';
    (S.result.conflicts || []).forEach(function (c) {
      out += '<div class="banner-warn">' + icon('warn', 18) + ' <strong>' + esc(c.title) + '</strong> ' + esc(c.detail) + '</div>';
    });
    if (!S.result.risks.length) out += '<p class="empty-state">Everything needed is confirmed. Nothing open.</p>';
    S.result.risks.forEach(function (r, i) {
      out += '<div class="risk-row' + (S.riskFlashId === r.findingId ? ' flash' : '') + '" data-qid="' + esc(r.findingId) + '">'
        + '<span class="q-num">#' + (i + 1) + '</span><strong>' + esc(r.label) + '</strong> ' + pill(r.priority)
        + '<p>' + esc(r.reason) + '</p><p>' + esc(r.question) + '</p>'
        + '<button class="btn-link" data-risk-q="' + esc(r.findingId) + '">Add to questions</button></div>';
    });
    return out;
  }

  function qText(q) { return S.questionEdits[q.findingId] != null ? S.questionEdits[q.findingId] : q.text; }
  function tabQuestions() {
    if (!S.result) return '<p class="empty-state">No analysis yet.</p>';
    var out = '<p class="screen-sub">' + S.result.questions.length + ' questions, ranked by risk</p>'
      + '<div class="actions-row"><button class="btn-secondary" id="btn-copy-all">' + icon('copy', 16) + ' Copy all</button>'
      + '<span class="fine-print">Drafts. Edit before sending.</span></div>';
    S.result.questions.forEach(function (q, i) {
      var copied = S.copiedId === q.findingId;
      out += '<div class="q-row" data-qrow="' + esc(q.findingId) + '">'
        + '<span class="q-num ' + esc(q.priority) + '">#' + (i + 1) + '</span>'
        + '<span class="q-label">' + esc(q.label) + '</span> ' + pill(q.priority)
        + '<input class="q-input" data-qinput="' + esc(q.findingId) + '" value="' + esc(qText(q)) + '">'
        + '<button class="icon-btn" data-qfocus="' + esc(q.findingId) + '" title="Edit">' + icon('pencil', 16) + '</button>'
        + '<button class="btn-link" data-qcopy="' + esc(q.findingId) + '">' + (copied ? '✓ Copied' : 'Copy') + '</button></div>';
    });
    return out;
  }

  function briefItems() {
    var fs = S.result ? S.result.findings : [];
    return fs.map(function (f) {
      return { id: f.id, label: f.requirement, status: f.status, quote: f.source_quote };
    }).concat(S.scopeAdded.map(function (a, i) { return { id: 'scope-' + i, label: a.label, status: 'added', quote: a.label }; }));
  }
  function briefChecked(it) {
    var ov = S.briefOverrides[it.id];
    if (ov === 'on') return true;
    if (ov === 'off') return false;
    return it.status === 'confirmed';
  }
  function briefText() {
    var items = briefItems(), words = [], conf = [], tbc = [];
    (S.result ? S.result.findings : []).forEach(function (f) {
      if ((f.status === 'confirmed' || f.status === 'unclear') && f.source_quote && words.indexOf(f.source_quote) < 0) words.push(f.source_quote);
    });
    items.forEach(function (it) { (briefChecked(it) ? conf : tbc).push(it.label); });
    var qs = S.result ? S.result.questions.map(function (q, i) { return (i + 1) + '. ' + qText(q); }).join('\n') : '';
    return 'Client\'s words\n' + words.map(function (w) { return '“' + w + '”'; }).join('\n')
      + '\n\nConfirmed by client\n' + conf.join('\n')
      + '\n\nTo be confirmed\n' + tbc.join('\n')
      + '\n\nYour notes\n' + (S.notes || '')
      + '\n\nQuestions\n' + qs;
  }
  function tabBrief() {
    var words = [];
    (S.result ? S.result.findings : []).forEach(function (f) {
      if ((f.status === 'confirmed' || f.status === 'unclear') && f.source_quote && words.indexOf(f.source_quote) < 0) words.push(f.source_quote);
    });
    var out = '<div class="banner-warn">' + icon('warn', 18) + ' Draft brief. Not a legal contract.</div>'
      + '<div class="actions-row"><button class="btn-primary" id="btn-copy-brief">' + icon('copy', 16) + ' Copy brief</button>'
      + '<button class="btn-secondary" id="btn-print-brief">' + icon('download', 16) + ' Export PDF</button>'
      + '<button class="btn-link" id="btn-share-link">Share confirmation link (demo)</button></div>'
      + '<section class="brief-card"><h3><span class="brief-icon">' + icon('quote', 18) + '</span> Client\'s words</h3>'
      + (words.length ? words.map(function (w) { return '<p class="quote-text">“' + esc(w) + '”</p>'; }).join('') : '<p class="empty-state">No quotes yet.</p>') + '</section>'
      + '<section class="brief-card"><h3><span class="brief-icon">' + icon('clip', 18) + '</span> Confirmed by client</h3>';
    briefItems().forEach(function (it) {
      var checked = briefChecked(it);
      out += '<label class="check-row"><input type="checkbox" data-briefcheck="' + esc(it.id) + '"' + (checked ? ' checked' : '') + '> '
        + esc(it.label) + (checked ? '' : ' <span class="pill low">To be confirmed</span>') + '</label>';
    });
    out += '<p class="fine-print">Ticking a box is your note, not client approval.</p></section>'
      + '<section class="brief-card"><h3>Your notes</h3>'
      + '<textarea class="notes-input" id="notes-input" placeholder="Add your own notes. These are not client approval.">' + esc(S.notes) + '</textarea></section>';
    return out;
  }

  function tabScope() {
    var out = '<h2 class="screen-title">Scope change</h2><p class="screen-sub">Paste the client\'s later message</p>'
      + '<textarea class="msg-input" id="scope-input" maxlength="5000" placeholder="Paste a later message from the client…">' + esc(S.scopeMessage) + '</textarea>'
      + '<div class="char-count" id="scope-count">' + S.scopeMessage.length.toLocaleString() + ' / 5,000 characters</div>'
      + '<div class="actions-row"><button class="btn-link" id="btn-scope-example">Use example</button>'
      + '<button class="btn-primary" id="btn-scope-check">Check scope change ' + icon('arrow', 16) + '</button>'
      + '<button class="btn-link" id="btn-scope-clear">Clear</button></div>';
    if (S.scopeResult) {
      var oos = S.scopeResult.outOfScope || [];
      out += '<h3>' + (oos.length ? oos.length + ' new requests outside the confirmed scope' : 'No new requests outside the confirmed scope') + '</h3>';
      oos.forEach(function (o) {
        var added = S.scopeAdded.some(function (a) { return a.label === o.quote; });
        out += '<div class="scope-row"><span class="scope-badge">⚠ Scope change</span>'
          + '<p>Evidence: “' + esc(o.quote) + '”</p><p>' + esc(o.reason) + '</p>'
          + '<div class="actions-row"><button class="btn-secondary" data-scopecopy="' + esc(o.quote) + '">Copy question</button>'
          + '<button class="btn-link" data-scopeadd="' + esc(o.quote) + '"' + (added ? ' disabled' : '') + '>' + (added ? 'Added ✓' : 'Add to brief as To be confirmed') + '</button></div></div>';
      });
      (S.scopeResult.withinScope || []).forEach(function (q) {
        out += '<p class="scope-row">✓ Within confirmed scope: “' + esc(q) + '”</p>';
      });
    }
    out += '<div class="banner-warn">' + icon('info', 18) + ' Flags are suggestions, not verdicts. Not a legal contract.</div>';
    return out;
  }

  function view3() {
    if (S.analysing) {
      return '<h1 class="screen-title">Analysis workspace</h1><div class="empty-state"><span class="spinner"></span> Analysing your message…</div>' + foot();
    }
    var tabs = [['findings', 'Findings'], ['risks', 'Risks'], ['questions', 'Questions'], ['brief', 'Brief'], ['scope', 'Scope check']];
    var tabBtn = '', primary = '';
    tabs.forEach(function (t) {
      tabBtn += '<button class="tab' + (S.activeTab === t[0] ? ' active' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>';
    });
    if (S.activeTab === 'brief') primary = '<button class="btn-primary" id="btn-primary-act">Copy brief ' + icon('arrow', 16) + '</button>';
    else if (S.activeTab !== 'scope') primary = '<button class="btn-primary" id="btn-primary-act">Create brief ' + icon('arrow', 16) + '</button>';
    var body = { findings: tabFindings, risks: tabRisks, questions: tabQuestions, brief: tabBrief, scope: tabScope }[S.activeTab]();
    return '<h1 class="screen-title">Analysis workspace</h1>'
      + '<div class="workspace"><aside class="side">'
      + '<section class="msg-card"><h3>Client message</h3><div class="highlighted-text" id="hl-text">'
      + highlighted(S.message, S.result ? S.result.findings : []) + '</div>'
      + '<p class="fine-print">Original message, never changed.</p></section>'
      + scoreCard() + '</aside>'
      + '<main class="main-col"><div class="tabs">' + tabBtn + '</div>'
      + '<div class="actions-row">' + primary + '</div>' + body + '</main></div>' + foot();
  }

  // --- client view ---
  function kindFor(label) {
    var l = (label || '').toLowerCase();
    if (l.indexOf('deadline') >= 0 || l.indexOf('date') >= 0) return { kind: 'date' };
    if (l.indexOf('platform') >= 0) return { kind: 'choice', choices: ['YouTube', 'Instagram', 'TikTok', 'Website', 'Other'] };
    if (l.indexOf('footage') >= 0) return { kind: 'choice', choices: ['I will supply', 'Freelancer sources'] };
    return { kind: 'text' };
  }
  function clientData() {
    var params = new URLSearchParams(location.search);
    var d = params.get('d');
    if (d) {
      try {
        var obj = JSON.parse(decodeURIComponent(escape(atob(d))));
        if (obj && obj.message) return obj;
      } catch (e) {}
    }
    if (S.result) {
      return {
        message: S.message, workType: S.workType,
        questions: S.result.questions.map(function (q) {
          var k = kindFor(q.label); k.label = q.label; k.text = q.text; return k;
        }),
        findings: S.result.findings, score: S.result.score
      };
    }
    return null;
  }
  function viewClient() {
    var data = clientData();
    var head = '<header class="topbar"><img src="assets/logo.png" class="brand" alt="Elucid" height="36"><span>Shared by your freelancer</span></header>';
    if (!data) {
      return head + '<div class="empty-state">Ask your freelancer to share a fresh link.</div>' + foot();
    }
    var score = data.score || (S.result && S.result.score) || { resolved: 0, total: 0 };
    var pct = score.total ? Math.round(100 * score.resolved / score.total) : 0;
    var out = head + '<h1 class="screen-title">Confirm your project details</h1>'
      + '<p class="screen-sub">Answer a few questions so your freelancer can start. No account needed.</p>'
      + '<div class="workspace"><section class="msg-card"><h3>Your original message</h3>'
      + '<div class="highlighted-text">' + highlighted(data.message || '', data.findings || (S.result ? S.result.findings : [])) + '</div></section>'
      + '<main class="main-col"><div class="score-card"><p>' + score.resolved + ' of ' + score.total + ' decisions resolved</p>'
      + '<div class="score-bar"><div class="score-fill amber" style="width:' + pct + '%"></div></div></div>';
    (data.questions || []).forEach(function (q, i) {
      var key = 'q' + i, val = S.clientAnswers[key] || '';
      var kind = q.kind || kindFor(q.label).kind, choices = q.choices || kindFor(q.label).choices || [];
      out += '<div class="confirm-row"><span class="q-num">#' + (i + 1) + '</span>'
        + '<span class="q-label">' + esc(q.label) + '</span><p>' + esc(q.text) + '</p>';
      if (kind === 'date') {
        out += icon('calendar', 18) + '<input type="date" class="q-input" data-cans="' + key + '" value="' + esc(val) + '">';
      } else if (kind === 'choice') {
        choices.forEach(function (c) {
          out += '<button class="chip' + (val === c ? ' on' : '') + '" data-chip="' + key + '" data-val="' + esc(c) + '">' + esc(c) + '</button>';
        });
      } else {
        out += '<textarea class="q-input" data-cans="' + key + '" rows="2" placeholder="Your answer…">' + esc(val) + '</textarea>';
      }
      out += '</div>';
    });
    out += '<div class="actions-row"><button class="btn-primary" id="btn-client-confirm">Confirm details ' + icon('arrow', 16) + '</button>'
      + '<button class="btn-secondary" id="btn-client-later">Save and finish later</button></div>';
    if (S.clientDone) {
      var lines = (data.questions || []).map(function (q, i) {
        return '<p>' + esc(q.label) + ': ' + esc(S.clientAnswers['q' + i] || '—') + '</p>';
      }).join('');
      out += '<div class="banner-warn">✓ Thanks — your answers are saved.' + lines
        + '<p class="fine-print">(demo — stored on this device; shown to freelancer as client-confirmed)</p></div>';
    }
    out += '</main></div>' + foot();
    return out;
  }

  // --- events (bound after each render; inputs save without re-render) ---
  function on(id, ev, fn) { var el = document.getElementById(id); if (el) el.addEventListener(ev, fn); }
  function bind() {
    document.querySelectorAll('[data-goto]').forEach(function (el) {
      el.addEventListener('click', function () { var n = +el.getAttribute('data-goto'); if (n < S.step) { S.step = n; render(); } });
    });
    document.querySelectorAll('[data-wt]').forEach(function (el) {
      el.addEventListener('click', function () { S.workType = el.getAttribute('data-wt'); persist(); render(); });
    });
    document.querySelectorAll('[data-tab]').forEach(function (el) {
      el.addEventListener('click', function () { S.activeTab = el.getAttribute('data-tab'); render(); });
    });
    document.querySelectorAll('[data-fid]').forEach(function (el) {
      // finding cards toggle; marks just select (only inside findings grid)
      if (el.classList.contains('finding-card')) el.addEventListener('click', function (ev) {
        if (ev.target.closest('[data-pencil]')) return;
        var id = el.getAttribute('data-fid');
        S.selectedFindingId = S.selectedFindingId === id ? null : id; render();
        scrollMark(id);
      });
    });
    document.querySelectorAll('mark.hl').forEach(function (el) {
      el.addEventListener('click', function () {
        S.selectedFindingId = el.getAttribute('data-fid');
        document.querySelectorAll('mark.hl').forEach(function (m) { m.classList.toggle('active', m.getAttribute('data-fid') === S.selectedFindingId); });
      });
    });
    function scrollMark(id) {
      var m = document.querySelector('mark.hl[data-fid="' + id + '"]');
      if (m) m.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    document.querySelectorAll('[data-pencil]').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.stopPropagation(); S.activeTab = 'questions'; render();
        var inp = document.querySelector('[data-qinput="' + el.getAttribute('data-pencil') + '"]');
        if (inp) { inp.focus(); inp.select(); }
      });
    });
    document.querySelectorAll('[data-risk-q]').forEach(function (el) {
      el.addEventListener('click', function () {
        S.riskFlashId = el.getAttribute('data-risk-q'); S.activeTab = 'questions'; render();
        var row = document.querySelector('[data-qrow="' + S.riskFlashId + '"]');
        if (row) row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
    document.querySelectorAll('[data-qfocus]').forEach(function (el) {
      el.addEventListener('click', function () {
        var inp = document.querySelector('[data-qinput="' + el.getAttribute('data-qfocus') + '"]');
        if (inp) { inp.focus(); inp.select(); }
      });
    });
    document.querySelectorAll('[data-qcopy]').forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-qcopy');
        var q = S.result.questions.filter(function (x) { return x.findingId === id; })[0];
        if (q) { copyText(qText(q)); S.copiedId = id; render(); setTimeout(function () { S.copiedId = null; }, 1800); }
      });
    });
    document.querySelectorAll('[data-qinput]').forEach(function (el) {
      el.addEventListener('input', function () { S.questionEdits[el.getAttribute('data-qinput')] = el.value; persist(); });
    });
    document.querySelectorAll('[data-cans]').forEach(function (el) {
      el.addEventListener('input', function () { S.clientAnswers[el.getAttribute('data-cans')] = el.value; lsSet('elucid.clientAnswers', S.clientAnswers); });
    });
    document.querySelectorAll('[data-chip]').forEach(function (el) {
      el.addEventListener('click', function () {
        S.clientAnswers[el.getAttribute('data-chip')] = el.getAttribute('data-val');
        lsSet('elucid.clientAnswers', S.clientAnswers); render();
      });
    });
    document.querySelectorAll('[data-briefcheck]').forEach(function (el) {
      el.addEventListener('change', function () {
        S.briefOverrides[el.getAttribute('data-briefcheck')] = el.checked ? 'on' : 'off';
      });
    });
    document.querySelectorAll('[data-scopecopy]').forEach(function (el) {
      el.addEventListener('click', function () {
        var q = el.getAttribute('data-scopecopy');
        copyText('Hi, just to confirm — is "' + q + '" part of this project, or an addition?');
        toast('Question copied');
      });
    });
    document.querySelectorAll('[data-scopeadd]').forEach(function (el) {
      el.addEventListener('click', function () {
        var q = el.getAttribute('data-scopeadd');
        if (!S.scopeAdded.some(function (a) { return a.label === q; })) S.scopeAdded.push({ label: q });
        render(); toast('Added to brief');
      });
    });
    on('btn-example', 'click', function () { S.showExample = !S.showExample; render(); });
    on('chip-example', 'click', function () {
      S.message = (ENG().examples || {})[S.workType] || ''; S.step = 2; persist(); render();
    });
    on('btn-continue', 'click', function () { S.step = 2; render(); });
    on('btn-change-wt', 'click', function () { S.step = 1; render(); });
    on('btn-clear-msg', 'click', function () { S.message = ''; persist(); render(); });
    var msgIn = document.getElementById('msg-input');
    if (msgIn) msgIn.addEventListener('input', function () {
      S.message = msgIn.value; persist();
      var c = document.getElementById('char-count'); if (c) c.textContent = msgIn.value.length.toLocaleString() + ' / 5,000 characters';
      var b = document.getElementById('btn-analyse'); if (b) b.disabled = !msgIn.value.trim();
    });
    on('btn-analyse', 'click', function () {
      if (!S.message.trim()) return;
      S.step = 3; S.analysing = true; S.activeTab = 'findings'; S.selectedFindingId = null; render();
      setTimeout(function () {
        S.result = ENG().analyse ? ENG().analyse(S.workType, S.message) : { findings: [], score: { resolved: 0, total: 0 }, risks: [], questions: [], conflicts: [] };
        S.analysing = false; persist(); render();
      }, 700);
    });
    on('btn-copy-all', 'click', function () {
      copyText(S.result.questions.map(function (q, i) { return (i + 1) + '. ' + qText(q); }).join('\n'));
      toast('Questions copied');
    });
    on('btn-primary-act', 'click', function () {
      if (S.activeTab === 'brief') { copyText(briefText()); toast('Brief copied'); }
      else { S.activeTab = 'brief'; render(); }
    });
    on('btn-copy-brief', 'click', function () { copyText(briefText()); toast('Brief copied'); });
    on('btn-print-brief', 'click', function () { window.print(); });
    on('btn-share-link', 'click', function () {
      copyText(location.pathname + '?view=client'); toast('Confirmation link copied');
    });
    var notes = document.getElementById('notes-input');
    if (notes) notes.addEventListener('input', function () { S.notes = notes.value; persist(); });
    var scopeIn = document.getElementById('scope-input');
    if (scopeIn) scopeIn.addEventListener('input', function () {
      S.scopeMessage = scopeIn.value;
      var c = document.getElementById('scope-count'); if (c) c.textContent = scopeIn.value.length.toLocaleString() + ' / 5,000 characters';
    });
    on('btn-scope-example', 'click', function () {
      S.scopeMessage = 'Thanks! Can you also add a 15 second Instagram cut and subtitles? And a quick logo animation at the end.';
      render();
    });
    on('btn-scope-clear', 'click', function () { S.scopeMessage = ''; S.scopeResult = null; render(); });
    on('btn-scope-check', 'click', function () {
      if (!S.scopeMessage.trim() || !ENG().scopeCheck) return;
      var confirmed = S.result ? S.result.findings.filter(function (f) { return f.status === 'confirmed'; }) : [];
      S.scopeResult = ENG().scopeCheck(confirmed, S.scopeMessage); render();
    });
    on('btn-client-confirm', 'click', function () {
      lsSet('elucid.clientAnswers', S.clientAnswers); S.clientDone = true; render(); toast('Details confirmed');
    });
    on('btn-client-later', 'click', function () {
      lsSet('elucid.clientAnswers', S.clientAnswers); toast('Saved on this device.');
    });
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    var params = new URLSearchParams(location.search);
    if (params.get('view') === 'client') { app.innerHTML = viewClient(); bind(); return; }
    app.innerHTML = header() + '<main class="wrap">' + (S.step === 1 ? view1() : S.step === 2 ? view2() : view3()) + '</main>';
    bind();
  }
  document.addEventListener('DOMContentLoaded', render);
})();
