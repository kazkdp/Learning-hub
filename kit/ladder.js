/* Learning Hub – the ladder v4 (kit/ladder.js)
   Clean 5-rule adaptive mastery engine shared by every progressive game (RULES.md §4),
   plus an optional standalone spaced-repetition deck (Ladder.createDeck) for Knowledge Decks.

   The 5 Rules:
   1. Steps inside a stage:
      - First 2 clean independent items at a step, or 4 of last 5 -> step up.
      - 2 misses in a row -> step down 1 micro-step (stronger visual scaffolding).
      - 3 misses in a row -> replay Watch-me demo once per sitting + 1 Behavioural Momentum easy win.
   2. Stage mastery gate:
      - At top step: first 5 clean independent items, or 8 of last 10 (or stage.gateNeed) with final clean -> stage passed.
   3. One-stage-ahead quiet placement peeks:
      - After first peekAfter (default 2) clean independent items on Stage N, serve peekNeed (default 3)
        gentle peeks from Stage N+1 only (never into fluent/noJump stages).
      - Missed peek costs nothing, returns immediately to Stage N, and pauses peeks for the rest of the sitting.
      - All peekNeed clean independent peeks -> slide smoothly into Stage N+1 at chalStep(N+1).
   4. Settled-placement Baseline:
      - New saves start with placing: true and baseline: null (never lock on Question 1).
      - Lock baseline once placement settles: missed peek, 2 misses on current stage, or first full
        sitting finished with no active peek / ongoing climb.
   5. Stairs vs. Side-by-Side + Spaced Review + Same-Branch FIRe-lite + 3-Level Prompt Support:
      - Side-by-Side (sidetrackable: true): after >= 7 sticky items (< 65%), move on & loop Focus Area
        every 3 items until 4 of 5 clean independent across 2+ days.
      - Stairs (sidetrackable: false, default): NEVER push forward; hold, drop to step 0 scaffolding,
        weave easy wins, and raise stuckAlert after >= 8 items (< 65%) until recovery >= 75% or pass.
      - Same-branch FIRe-lite (encompasses): passing or cleanly reviewing Stage B pushes listed earlier
        non-focus stages' Leitner due dates forward by 14 days.
      - 3-level prompt support (none | prompted | assisted): prompted wins count calmly without
        advancing mastery or peeks, and track m.prompted for Parent Report.

   100% backward-compatible with v2/v3 saved progress and all existing game APIs.
   Works in both browser (window.Ladder) and Node unit tests (module.exports). */
(function (root) {
  'use strict';

  var RULES = {
    sitting: 10,                    // items in a sitting, then the end card
    upFirst: 2,                     // Rule 1: first 2 clean independent items at a step -> step up
    upWindow: 5, upNeed: 4,         // Rule 1: or 4 of last 5 clean independent -> step up
    downMisses: 2,                  // Rule 1: 2 misses in a row -> one step easier
    replayAfterMisses: 3,           // Rule 1: 3 misses in a row -> Watch-me demo once/sitting + 1 easy win
    fastTop: 5,                     // Rule 2: top step first 5 clean independent -> stage passed
    gateTop: 10, gateTopNeed: 8,    // Rule 2: or 8 of last 10 (or stage.gateNeed) with final clean -> stage passed
    peekAfter: 2,                   // Rule 3: first 2 clean independent items of Stage N -> peek Stage N+1
    peekNeed: 3,                    // Rule 3: 3 clean independent peeks -> slide smoothly into Stage N+1
    chalAfter: 2,                   // alias kept for games inspecting RULES.chalAfter
    chalNeed: 3,                    // alias kept for games inspecting RULES.chalNeed
    reviewEvery: 4,                 // Rule 5: spaced review cadence
    focusReviewEvery: 3,            // Rule 5: active Focus Area review cadence
    warmups: 2,                     // each visit starts with 2 easier items (high-p momentum)
    fluentReviews: 10, fluentNeed: 8, // fluent stage opens once 8 of last 10 reviews clean...
    fluentDays: 3,                  // ...and current stage played on >= 3 different days (0 focus areas)
    waitReviewEvery: 2,             // while a fluent stage waits, every 2nd item is a review
    srsDays: [1, 3, 7, 21, 60],     // Leitner spaced-repetition intervals by memory box (1..5)
    encompassDays: 14,              // Rule 5: same-branch FIRe-lite refresh interval (days)
    focusClearWindow: 5,            // Focus Area clears once 4 of last 5 clean independent...
    focusClearNeed: 4,              // ...across at least 2 different days
    focusClearDays: 2,
    sidetrackAfter: 7,              // Rule 5: Side-by-Side (sidetrackable: true) sticky threshold
    sidetrackMaxPct: 65,
    stuckAfter: 8,                  // Rule 5: Stair (sidetrackable: false) coaching alert threshold
    stuckMaxPct: 65,
    stuckRecoverPct: 75,
    momentumAfterMisses: 3          // Rule 1: 3 misses in a row -> demo + 1 Behavioural Momentum win
  };

  var has = function (a, x) { return a.indexOf(x) >= 0; };
  var sum = function (a) { var t = 0; for (var i = 0; i < a.length; i++) t += a[i]; return t; };
  var numv = function (v, d) { v = Number(v); return isFinite(v) ? v : d; };
  var bits = function (a, n) { return Array.isArray(a) ? a.filter(function (x) { return x === 0 || x === 1; }).slice(-n) : []; };
  var push = function (a, x, n) { a.push(x); while (a.length > n) a.shift(); };

  function todayLocal() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function addDays(iso, days) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return iso || todayLocal();
    var d = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + (Number(days) || 0)));
    return d.toISOString().slice(0, 10);
  }

  function detectActivity(explicit) {
    if (explicit) return String(explicit).split(/[?#]/)[0];
    if (typeof window !== 'undefined' && window.Kit && typeof window.Kit.activity === 'function') {
      return String(window.Kit.activity() || '').split(/[?#]/)[0];
    }
    if (typeof location !== 'undefined' && location.pathname) {
      var p = String(location.pathname).replace(/^\/+/, '').replace(/^Learning-hub\//i, '');
      if (!p || /\/$/.test(p)) p += 'index.html';
      else if (!/\.[a-z0-9]+$/i.test(p)) p += '.html';
      return p;
    }
    return '';
  }

  function create(o) {
    o = o || {};
    var custom = o.rules || {};
    var R = Object.assign({}, RULES, custom);
    // Honour game-passed chalAfter / chalNeed aliases seamlessly
    if (custom.peekAfter == null && custom.chalAfter != null) R.peekAfter = custom.chalAfter;
    if (custom.peekNeed == null && custom.chalNeed != null) R.peekNeed = custom.chalNeed;
    R.chalAfter = R.peekAfter;
    R.chalNeed = R.peekNeed;

    if (custom.sitting == null && typeof window !== 'undefined' && window.Kit && typeof window.Kit.sittingLength === 'function') {
      var prefLen = Number(window.Kit.sittingLength());
      if (prefLen === 5 || prefLen === 8 || prefLen === 10) R.sitting = prefLen;
    }

    var LIST = o.stages, N = LIST.length;
    var W = Object.assign({ item: 'item', items: 'items', expert: 'Expert' }, o.words || {});
    var today = o.today || todayLocal;
    var rand = o.random || Math.random;
    var storage = o.storage || {
      load: function () { return root && root.Stars ? root.Stars.load() : null; },
      save: function (d) { if (root && root.Stars) root.Stars.save(d); }
    };
    var actPath = detectActivity(o.activity);

    var S = function (n) { return LIST[n - 1]; };
    var id = function (n) { return LIST[n - 1] ? LIST[n - 1].id : ''; };
    var num = function (x) { for (var i = 0; i < N; i++) if (LIST[i].id === x) return i + 1; return 0; };
    var ok = function (n) { return n >= 1 && n <= N && Math.round(n) === n; };
    var topStep = function (n) { return S(n).steps.length - 1; };
    var chalStep = function (n) { return Math.max(0, topStep(n) - 1); };
    var hard = function (n) { var s = S(n); return !!(s && (s.noJump || s.fluent)); };
    var need = function (n) { var s = S(n); return s && s.gateNeed ? s.gateNeed : R.gateTopNeed; };
    var pick = function (n) { return Math.floor(rand() * n); };
    var branchOf = function (n) { var s = S(n); return (s && (s.branch || s.skill || s.id)) || ''; };

    function curMeta(n) {
      var s = S(n);
      if (!s) return null;
      var C = o.curriculum || (root && root.Curriculum);
      if (!C || typeof C.stageMeta !== 'function') return null;
      var act = actPath || detectActivity('');
      return act ? C.stageMeta(act, s.id) : null;
    }

    function isSidetrackable(n) {
      var s = S(n);
      if (s && typeof s.sidetrackable === 'boolean') return s.sidetrackable;
      var cm = curMeta(n);
      return !!(cm && cm.sidetrackable === true);
    }

    function encompassesOf(n) {
      var s = S(n);
      if (s && Array.isArray(s.encompasses)) return s.encompasses;
      var cm = curMeta(n);
      return (cm && Array.isArray(cm.encompasses)) ? cm.encompasses : [];
    }

    function fresh() {
      return {
        v: 4, stage: 1, step: 0, stepHist: [], stageHist: [], topHist: [], topCount: 0, missRun: 0, replay: false,
        seen: [], expert: false, expertAt: '', checkedAt: '', sinceReview: 0, solved: 0, skills: {}, last10: [], chal: null,
        revHist: [], stageDays: [], wait: false,
        mem: {}, focus: {}, branches: {}, impulsiveCount: 0, stageTried: 0, stageMisses: 0,
        placing: true, baseline: null, stuckAlert: null
      };
    }

    var st = fresh();
    var visitWarm = 0, sitting = 0, replayed = false, peekPaused = false;
    var expertNext = false, pendingReview = 0, needMomentum = false;
    var msg = { note: '', say: '', moved: '', impulsive: false, focusCleared: false };

    function settleBaseline() {
      if (!st.placing && st.baseline && st.baseline.at) return st.baseline;
      st.placing = false;
      if (!st.baseline || !st.baseline.at) {
        st.baseline = {
          at: today(),
          stage: st.stage,
          sid: id(st.stage),
          step: st.step,
          expert: !!st.expert
        };
      }
      return st.baseline;
    }

    function ensureMem(stageId) {
      if (!stageId) return null;
      var m = st.mem[stageId];
      if (!m || typeof m !== 'object') {
        m = st.mem[stageId] = {
          box: 0, due: '', recent: [], days: [], t: 0, f: 0, slips: 0,
          impulsive: 0, prompted: 0, firstAt: '', passedAt: '', masteredAt: '', placedAt: ''
        };
      }
      if (!Array.isArray(m.recent)) m.recent = [];
      if (!Array.isArray(m.days)) m.days = [];
      if (m.prompted == null) m.prompted = 0;
      return m;
    }

    function ensureBranch(bKey) {
      if (!bKey) return null;
      var b = st.branches[bKey];
      if (!b || typeof b !== 'object') b = st.branches[bKey] = { t: 0, f: 0, recent: [], focus: false };
      if (!Array.isArray(b.recent)) b.recent = [];
      return b;
    }

    function activeFocusStages() {
      var out = [];
      Object.keys(st.focus).forEach(function (sid) {
        var f = st.focus[sid];
        var n = num(sid);
        if (f && f.active && ok(n) && n !== st.stage) out.push(n);
      });
      return out.sort(function (a, b) { return a - b; });
    }

    function applyEncompasses(stageNum, dNow) {
      var list = encompassesOf(stageNum);
      if (!list || !list.length) return;
      var refreshedDue = addDays(dNow, R.encompassDays);
      for (var i = 0; i < list.length; i++) {
        var targetId = String(list[i] || '');
        var targetNum = num(targetId);
        if (!ok(targetNum) || targetNum >= stageNum) continue;
        // Active Focus Areas are NEVER pushed out by FIRe-lite
        if (st.focus[targetId] && st.focus[targetId].active) continue;
        var tm = ensureMem(targetId);
        if (!tm) continue;
        if (!tm.due || tm.due < refreshedDue) tm.due = refreshedDue;
        if (!tm.box || tm.box < 2) tm.box = 2;
      }
    }

    function flagFocus(stageOrId, reason) {
      var n = typeof stageOrId === 'string' && !/^\d+$/.test(stageOrId) ? num(stageOrId) : Math.round(Number(stageOrId));
      if (!ok(n)) return false;
      var sid = id(n);
      var cur = st.focus[sid];
      st.focus[sid] = {
        active: true,
        reason: String(reason || (cur && cur.reason) || 'Needs steady extra practice'),
        since: (cur && cur.since) || today(),
        clearRun: [],
        clearDays: []
      };
      var b = ensureBranch(branchOf(n));
      if (b) b.focus = true;
      var m = ensureMem(sid);
      if (m) { m.box = 1; m.due = today(); }
      save();
      return true;
    }

    function clearFocus(stageOrId) {
      var n = typeof stageOrId === 'string' && !/^\d+$/.test(stageOrId) ? num(stageOrId) : Math.round(Number(stageOrId));
      if (!ok(n)) return false;
      var sid = id(n);
      if (st.focus[sid]) {
        st.focus[sid].active = false;
        st.focus[sid].clearedAt = today();
      }
      var bKey = branchOf(n);
      if (st.branches[bKey]) {
        var stillActive = Object.keys(st.focus).some(function (k) {
          var kn = num(k);
          return kn && branchOf(kn) === bKey && st.focus[k] && st.focus[k].active;
        });
        st.branches[bKey].focus = stillActive;
      }
      save();
      return true;
    }

    /* ---------- saved progress (by stage id, v2 / v3 / v4 compatible) ---------- */
    function load() {
      var s = null;
      try { s = storage.load(); } catch (e) { s = null; }
      if (!s || typeof s !== 'object') return;
      if (!(Number(s.v) >= 2)) { try { s = o.legacy ? o.legacy(s) : null; } catch (e) { s = null; } }
      if (!s || typeof s !== 'object' || !(Number(s.v) >= 2)) return;
      var n = function (x) { return num(String(x)); };
      st.stage = n(s.sid) || Math.min(N, Math.max(1, Math.round(numv(s.level, 1))));
      st.step = Math.min(topStep(st.stage), Math.max(0, Math.round(numv(s.step, 0))));
      st.stepHist = bits(s.stepHist, 60); st.stageHist = bits(s.stageHist, 10); st.topHist = bits(s.topHist, R.gateTop);
      st.last10 = bits(s.last10, 10); st.revHist = bits(s.revHist, R.fluentReviews);
      ['missRun', 'sinceReview', 'solved', 'topCount', 'impulsiveCount', 'stageTried', 'stageMisses'].forEach(function (k) {
        st[k] = Math.max(0, Math.round(numv(s[k], 0)));
      });
      st.expert = !!s.expert; st.wait = !!s.wait;
      // "Knows it" (RULES.md §11): the day he first finished the top stage, then the later day he got it right again.
      // An older save that is already expert starts counting from today, so it still needs a later check.
      st.expertAt = st.expert ? String(s.expertAt || today()).slice(0, 10) : '';
      st.checkedAt = st.expert && s.checkedAt ? String(s.checkedAt).slice(0, 10) : '';
      st.seen = (Array.isArray(s.seen) ? s.seen : []).map(n).filter(ok).filter(function (x, i, a) { return a.indexOf(x) === i; });
      st.skills = {};
      if (s.skills && typeof s.skills === 'object') Object.keys(s.skills).forEach(function (k) {
        var v = s.skills[k];
        if (num(k) && v && typeof v === 'object') st.skills[k] = { t: Math.max(0, numv(v.t, 0)), f: Math.max(0, numv(v.f, 0)) };
      });
      // Only restore 1-stage-ahead peeks (retire any legacy 2-stage challenges or jumps)
      if (s.chal) {
        var to = n(s.chal.to);
        if (ok(to) && to === st.stage + 1 && !hard(to)) {
          st.chal = { to: to, ok: Math.max(0, numv(s.chal.ok, 0)), demo: !!s.chal.demo };
        }
      }
      st.stageDays = (Array.isArray(s.stageDays) ? s.stageDays : []).map(String).slice(-30);

      // Load spaced-repetition memory, focus areas & branches
      var legacySkipped = (Array.isArray(s.skipped) ? s.skipped : []).map(n).filter(ok);
      st.mem = {};
      if (s.mem && typeof s.mem === 'object') {
        Object.keys(s.mem).forEach(function (k) {
          var v = s.mem[k];
          if (num(k) && v && typeof v === 'object') {
            st.mem[k] = {
              box: Math.max(0, Math.min(5, Math.round(numv(v.box, 0)))),
              due: String(v.due || ''),
              recent: bits(v.recent, 10),
              days: (Array.isArray(v.days) ? v.days : []).map(String).slice(-30),
              t: Math.max(0, numv(v.t, 0)),
              f: Math.max(0, numv(v.f, 0)),
              slips: Math.max(0, numv(v.slips, 0)),
              impulsive: Math.max(0, numv(v.impulsive, 0)),
              prompted: Math.max(0, numv(v.prompted, 0)),
              firstAt: String(v.firstAt || ''),
              passedAt: String(v.passedAt || ''),
              masteredAt: String(v.masteredAt || ''),
              placedAt: String(v.placedAt || '')
            };
          }
        });
      } else {
        for (var i = 1; i < st.stage; i++) {
          if (!has(legacySkipped, i)) {
            var sid = id(i), sk = st.skills[sid];
            st.mem[sid] = {
              box: 2, due: addDays(today(), 3), recent: [], days: [],
              t: sk ? sk.t : 0, f: sk ? sk.f : 0, slips: 0, impulsive: 0, prompted: 0,
              firstAt: '', passedAt: '', masteredAt: '', placedAt: ''
            };
          }
        }
      }

      st.focus = {};
      if (s.focus && typeof s.focus === 'object') {
        Object.keys(s.focus).forEach(function (k) {
          var v = s.focus[k];
          if (num(k) && v && typeof v === 'object') {
            st.focus[k] = {
              active: !!v.active,
              reason: String(v.reason || ''),
              since: String(v.since || today()),
              clearedAt: v.clearedAt ? String(v.clearedAt) : '',
              clearRun: bits(v.clearRun, 10),
              clearDays: (Array.isArray(v.clearDays) ? v.clearDays : []).map(String).slice(-10)
            };
          }
        });
      }

      st.branches = {};
      if (s.branches && typeof s.branches === 'object') {
        Object.keys(s.branches).forEach(function (k) {
          var v = s.branches[k];
          if (v && typeof v === 'object') {
            st.branches[k] = {
              t: Math.max(0, numv(v.t, 0)),
              f: Math.max(0, numv(v.f, 0)),
              recent: bits(v.recent, 12),
              focus: !!v.focus
            };
          }
        });
      }

      if (s.baseline && typeof s.baseline === 'object' && s.baseline.at) {
        var bStage = Math.max(1, Math.min(N, Math.round(numv(s.baseline.stage, 1))));
        st.baseline = {
          at: String(s.baseline.at).slice(0, 10),
          stage: bStage,
          sid: String(s.baseline.sid || id(bStage)),
          step: Math.max(0, Math.round(numv(s.baseline.step, 0))),
          expert: !!s.baseline.expert
        };
      }

      if (typeof s.placing === 'boolean') {
        st.placing = s.placing;
      } else {
        // Legacy v2/v3 saves that already have progress are already settled
        st.placing = !(st.baseline || st.solved > 0 || st.stage > 1 || st.expert);
      }

      if (s.stuckAlert && typeof s.stuckAlert === 'object' && s.stuckAlert.sid && num(s.stuckAlert.sid) === st.stage) {
        st.stuckAlert = {
          sid: String(s.stuckAlert.sid),
          stage: st.stage,
          name: String(s.stuckAlert.name || S(st.stage).name),
          since: String(s.stuckAlert.since || today()).slice(0, 10),
          reason: String(s.stuckAlert.reason || '')
        };
      }

      if (st.expert && st.stage < N) { st.expert = false; st.expertAt = ''; st.checkedAt = ''; }
      if (o.keep && o.keep.load) o.keep.load(s);
    }

    function save() {
      var ids = function (a) { return a.map(id).filter(Boolean); };
      var data = Object.assign({}, o.keep && o.keep.save ? o.keep.save() : {}, {
        v: 4, level: st.stage, sid: id(st.stage), label: label(),
        step: st.step, stepHist: st.stepHist, stageHist: st.stageHist, topHist: st.topHist, topCount: st.topCount, missRun: st.missRun,
        seen: ids(st.seen), expert: st.expert, expertAt: st.expertAt, checkedAt: st.checkedAt, sinceReview: st.sinceReview, solved: st.solved,
        chal: st.chal ? { to: id(st.chal.to), ok: st.chal.ok, demo: st.chal.demo } : null,
        skills: st.skills, last10: st.last10, revHist: st.revHist, stageDays: st.stageDays, wait: st.wait,
        mem: st.mem, focus: st.focus, branches: st.branches, impulsiveCount: st.impulsiveCount,
        stageTried: st.stageTried, stageMisses: st.stageMisses,
        placing: !!st.placing, baseline: st.baseline, stuckAlert: st.stuckAlert
      });
      try { storage.save(data); } catch (e) {}
      if (o.onChange) o.onChange();
    }

    function label() { return 'Stage ' + st.stage + ' of ' + N + ': ' + S(st.stage).name; }

    /* ---------- picking the smartest review (Focus -> Overdue SRS -> Lowest box earlier) ---------- */
    function pickReviewStage() {
      var maxReview = st.expert ? N : st.stage - 1;
      if (maxReview < 1) return 0;

      // 1. Active Focus Areas get top priority
      var focusList = activeFocusStages().filter(function (k) { return k <= maxReview; });
      if (focusList.length) {
        focusList.sort(function (a, b) {
          var ma = ensureMem(id(a)), mb = ensureMem(id(b));
          var pa = ma.recent.length ? sum(ma.recent) / ma.recent.length : 0;
          var pb = mb.recent.length ? sum(mb.recent) / mb.recent.length : 0;
          return pa - pb || a - b;
        });
        return focusList[0];
      }

      // 2. Overdue Spaced-Repetition stages (due <= today, lowest box & oldest due first)
      var dNow = today();
      var overdue = [];
      for (var k = 1; k <= maxReview; k++) {
        var m = ensureMem(id(k));
        if (!m.due || m.due <= dNow) overdue.push({ n: k, box: m.box || 0, due: m.due || '' });
      }
      if (overdue.length) {
        overdue.sort(function (a, b) { return a.box - b.box || a.due.localeCompare(b.due); });
        var topPool = overdue.slice(0, Math.min(2, overdue.length));
        return topPool[pick(topPool.length)].n;
      }

      // 3. Lowest-box earlier stage for calm maintenance
      var allEarlier = [];
      for (var j = 1; j <= maxReview; j++) {
        var mj = ensureMem(id(j));
        allEarlier.push({ n: j, box: mj.box || 0 });
      }
      allEarlier.sort(function (a, b) { return a.box - b.box; });
      var pool = allEarlier.slice(0, Math.min(3, allEarlier.length));
      return pool[pick(pool.length)].n;
    }

    /* Pick a calm, high-confidence ("high-p") earlier stage for Behavioural Momentum */
    function pickMomentumStage() {
      var candidates = [];
      for (var k = 1; k < st.stage; k++) {
        var sid = id(k);
        var f = st.focus[sid];
        if (f && f.active) continue;
        if (!has(st.seen, k)) continue;
        var m = ensureMem(sid);
        var recOk = !m.recent.length || sum(m.recent) / m.recent.length >= 0.75;
        if (m.box >= 2 && recOk) candidates.push(k);
      }
      if (!candidates.length) return 0;
      return candidates[pick(candidates.length)];
    }

    var reviewStep = function (n) {
      var sid = id(n);
      if (st.focus[sid] && st.focus[sid].active) return chalStep(n);
      return topStep(n);
    };

    /* ---------- what comes next ---------- */
    function next() {
      if (sitting >= R.sitting) return { card: 'end' };
      if (!has(st.seen, st.stage)) return { card: 'new', stage: st.stage };
      if (st.replay) { st.replay = false; return { card: 'again', stage: st.stage }; }
      if (expertNext) { expertNext = false; return { card: 'expert' }; }
      if (pendingReview) {
        var pr = pendingReview; pendingReview = 0;
        return { stage: pr, step: reviewStep(pr), review: true, focus: !!(st.focus[id(pr)] && st.focus[id(pr)].active) };
      }

      // Warm-ups at the start of each visit (only once placement has settled)
      if (!st.placing && visitWarm < R.warmups && st.solved > 0 && (st.stage > 1 || st.step > 0)) {
        visitWarm++;
        if (st.step > 0) return { stage: st.stage, step: st.step - 1, warm: true };
        var mom = pickMomentumStage();
        if (mom) return { stage: mom, step: topStep(mom), warm: true };
        var w = st.stage - 1; while (w > 1 && !has(st.seen, w)) w--;
        return { stage: w, step: topStep(w), warm: true };
      }
      visitWarm = R.warmups;

      // Behavioural Momentum: after 3 misses in a row, missed focus review, or stuck on Stair
      if (needMomentum) {
        needMomentum = false;
        var ms = pickMomentumStage();
        if (ms) return { stage: ms, step: topStep(ms), warm: true, momentum: true };
      }

      // Rule 3: One-stage-ahead quiet placement peeks (Stage N+1 only)
      if (st.chal) {
        var to = st.chal.to;
        if (!has(st.seen, to) && !st.chal.demo) { st.chal.demo = true; save(); return { card: 'challenge', stage: to }; }
        return { stage: to, step: chalStep(to), challenge: true, peek: true };
      }

      // Spaced-repetition & Focus-Area reviews
      var hasFocus = activeFocusStages().length > 0;
      var revGap = st.wait ? R.waitReviewEvery : (hasFocus ? R.focusReviewEvery : R.reviewEvery);
      if ((st.stage > 1 || st.expert) && st.sinceReview >= revGap) {
        st.sinceReview = 0;
        var r = pickReviewStage();
        if (r) {
          if (!has(st.seen, r)) { pendingReview = r; return { card: 'review', stage: r }; }
          return { stage: r, step: reviewStep(r), review: true, focus: !!(st.focus[id(r)] && st.focus[id(r)].active) };
        }
      }

      return { stage: st.stage, step: st.step };
    }

    function shown(plan) {
      if (plan && (plan.card === 'new' || plan.card === 'review') && !has(st.seen, plan.stage)) {
        st.seen.push(plan.stage);
        save();
      }
    }

    /* ---------- after each item ---------- */
    function updateMemory(stageNum, clean, isReview, isImpulsive) {
      var sid = id(stageNum);
      var m = ensureMem(sid);
      if (!m) return;
      var dNow = today();
      if (isImpulsive) {
        m.impulsive = (m.impulsive || 0) + 1;
        return;
      }
      m.t++;
      if (clean) m.f++;
      if (!m.firstAt) m.firstAt = dNow;
      push(m.recent, clean ? 1 : 0, 10);
      if (m.days[m.days.length - 1] !== dNow) push(m.days, dNow, 30);

      var bKey = branchOf(stageNum);
      var b = ensureBranch(bKey);
      if (b) {
        b.t++;
        if (clean) b.f++;
        push(b.recent, clean ? 1 : 0, 12);
      }

      if (isReview) {
        if (clean) {
          m.box = Math.min(R.srsDays.length, Math.max(1, (m.box || 1)) + 1);
          m.due = addDays(dNow, R.srsDays[m.box - 1]);
          m.slips = Math.max(0, (m.slips || 0) - 1);
          if (m.box >= 3 && m.days.length >= 2 && !m.masteredAt) m.masteredAt = dNow;
          // Rule 5: Same-branch FIRe-lite refresh on clean review
          applyEncompasses(stageNum, dNow);
        } else {
          m.box = 1;
          m.due = dNow;
          m.slips = (m.slips || 0) + 1;
          var recPct = m.recent.length >= 4 ? (100 * sum(m.recent) / m.recent.length) : 100;
          if ((m.slips >= 2 || recPct < 65) && !(st.focus[sid] && st.focus[sid].active)) {
            st.focus[sid] = {
              active: true,
              reason: 'Slipped in review — strengthening gently',
              since: dNow,
              clearRun: [],
              clearDays: []
            };
            if (b) b.focus = true;
          }
        }
      } else if (clean && !m.box) {
        m.box = 1;
        m.due = addDays(dNow, R.srsDays[0]);
      }

      // Track Focus Area clearing boundary (4 of last 5 clean independent across >= 2 different days)
      var f = st.focus[sid];
      if (f && f.active) {
        push(f.clearRun, clean ? 1 : 0, R.focusClearWindow);
        if (clean && f.clearDays[f.clearDays.length - 1] !== dNow) push(f.clearDays, dNow, 10);
        if (f.clearRun.length >= R.focusClearWindow && sum(f.clearRun) >= R.focusClearNeed && f.clearDays.length >= R.focusClearDays) {
          f.active = false;
          f.clearedAt = dNow;
          m.box = Math.max(2, m.box || 2);
          m.due = addDays(dNow, R.srsDays[m.box - 1]);
          m.slips = 0;
          if (b) {
            b.focus = Object.keys(st.focus).some(function (k) {
              var kn = num(k);
              return kn && branchOf(kn) === bKey && st.focus[k] && st.focus[k].active;
            });
          }
          msg.note = '🌟 Focus area mastered: ' + S(stageNum).name + '!';
          msg.focusCleared = true;
        }
      }
    }

    function result(plan, clean, meta) {
      meta = meta || {};
      msg = { note: '', say: '', moved: '', impulsive: false, focusCleared: false };
      var dNow = today();

      // Anti-impulsive protection: rapid/random tapping never advances or corrupts mastery
      if (meta.impulsive) {
        st.impulsiveCount = (st.impulsiveCount || 0) + 1;
        updateMemory(plan.stage, false, !!plan.review, true);
        sitting++;
        msg = { note: 'Slow down — let’s look closely together.', say: 'Slow down. Let’s look closely together.', moved: '', impulsive: true, focusCleared: false };
        save();
        return msg;
      }

      // Rule 5: Optional 3-level prompt support (none | prompted | assisted)
      var support = (meta.support === 'prompted' || meta.support === 'assisted') ? meta.support : 'none';
      var independent = !!(clean && support === 'none');

      if (clean && !independent) {
        // Prompted/assisted win: record calm support, do NOT count as a miss, do NOT advance mastery or peeks
        var pm = ensureMem(id(plan.stage));
        if (pm) {
          pm.prompted = (pm.prompted || 0) + 1;
          if (!pm.firstAt) pm.firstAt = dNow;
          if (pm.days[pm.days.length - 1] !== dNow) push(pm.days, dNow, 30);
        }
        // Needing a clue during a placement peek means he isn't ready to slide up yet (zero penalty)
        if (plan.peek || plan.challenge) {
          st.chal = null;
          peekPaused = true;
          if (st.placing) settleBaseline();
        }
        st.solved++;
        sitting++;
        if (st.placing && sitting >= R.sitting && !st.chal) settleBaseline();
        save();
        return { note: '', say: '', moved: '', impulsive: false, focusCleared: false, prompted: true };
      }

      var sk = st.skills[id(plan.stage)] || (st.skills[id(plan.stage)] = { t: 0, f: 0 });
      sk.t++; if (independent) sk.f++;
      push(st.last10, independent ? 1 : 0, 10);
      st.solved++; sitting++;
      if (st.stageDays[st.stageDays.length - 1] !== dNow) push(st.stageDays, dNow, 30);
      if (plan.review) push(st.revHist, independent ? 1 : 0, R.fluentReviews);

      updateMemory(plan.stage, independent, !!plan.review, false);

      // The later check: right first time, without help, on the top stage, on a day after he became expert
      if (st.expert && independent && plan.stage === N && st.expertAt && dNow > st.expertAt && !st.checkedAt) st.checkedAt = dNow;

      if (plan.challenge || plan.peek) {
        peekResult(independent);
      } else if (!plan.warm && !plan.review) {
        levelResult(independent);
      } else if (!independent && plan.focus) {
        needMomentum = true;
      }

      if (st.wait && fluentReady()) nextStage();

      // Rule 4: Settle baseline at end of a sitting only when placement hit friction or a ceiling
      if (st.placing && sitting >= R.sitting && !st.chal &&
          (st.stageMisses > 0 || peekPaused || !peekTarget() || st.last10.indexOf(0) >= 0)) {
        settleBaseline();
      }

      save();
      return { note: msg.note, say: msg.say, moved: msg.moved, impulsive: false, focusCleared: !!msg.focusCleared };
    }

    function resetStage(step) {
      st.step = step; st.stepHist = []; st.stageHist = []; st.topHist = []; st.topCount = 0;
      st.missRun = 0; st.sinceReview = 0; st.stageDays = []; st.wait = false;
      st.stageTried = 0; st.stageMisses = 0;
    }

    function setStep(s) {
      st.step = Math.max(0, Math.min(topStep(st.stage), s)); st.stepHist = [];
      if (st.step < topStep(st.stage)) { st.topHist = []; st.topCount = 0; }
    }

    function levelResult(clean) {
      var r = clean ? 1 : 0;
      st.missRun = clean ? 0 : st.missRun + 1;
      st.stageTried = (st.stageTried || 0) + 1;
      if (!clean) st.stageMisses = (st.stageMisses || 0) + 1;

      // Rule 4: 2 misses on current stage settles placement baseline
      if (st.placing && st.stageMisses >= 2) settleBaseline();

      // Rule 3: Check if first peekAfter clean independent items on current stage triggers Stage N+1 peek
      var firstRun = st.step < topStep(st.stage) ? st.stepHist : st.topHist;
      if (clean && firstRun.length + 1 === R.peekAfter && sum(firstRun) + 1 === R.peekAfter) {
        offerPeek();
      }

      // Rule 1: 3 misses in a row -> replay Watch-me demo once/sitting + 1 Behavioural Momentum easy win
      if (st.missRun >= R.replayAfterMisses) {
        st.missRun = 0;
        if (!replayed) { st.replay = true; replayed = true; }
        needMomentum = true;
      }

      push(st.stageHist, r, 10);
      st.sinceReview++;

      var top = topStep(st.stage);
      if (st.step < top) {
        st.stepHist.push(r);
        var h = st.stepHist, last = h.slice(-R.upWindow);
        if ((h.length === R.upFirst && sum(h) === R.upFirst) || (last.length >= R.upWindow && sum(last) >= R.upNeed)) {
          setStep(st.step + 1);
        } else if (st.step > 0 && h.length >= R.downMisses && h.slice(-R.downMisses).every(function (x) { return x === 0; })) {
          setStep(st.step - 1);
        }
      } else {
        push(st.topHist, r, R.gateTop);
        var t = st.topHist;
        st.topCount++;
        var fast = st.topCount === R.fastTop && t.length === R.fastTop && sum(t) === R.fastTop;
        var steady = t.length >= R.gateTop && sum(t) >= need(st.stage) && clean;
        if ((fast || steady) && !st.wait) {
          if (st.stage < N && S(st.stage + 1).fluent && !fluentReady()) {
            st.wait = true;
            if (st.placing) settleBaseline();
          } else {
            nextStage();
            return;
          }
        } else if (t.length >= R.downMisses && t.slice(-R.downMisses).every(function (x) { return x === 0; }) && top > 0) {
          setStep(top - 1);
        }
      }

      // Rule 5: Stairs (sidetrackable: false) vs. Side-by-Side (sidetrackable: true)
      var recentStagePct = st.stageHist.length ? Math.round(100 * sum(st.stageHist) / st.stageHist.length) : 100;

      // Clear Stair stuckAlert automatically once recent accuracy recovers >= 75%
      if (st.stuckAlert && st.stuckAlert.sid === id(st.stage) && st.stageHist.length >= 4 && recentStagePct >= R.stuckRecoverPct) {
        st.stuckAlert = null;
      }

      if (isSidetrackable(st.stage)) {
        // Side-by-Side: move on smoothly after >= 7 sticky items (< 65%) and keep Focus Area in review loop
        if (st.stage < N && !S(st.stage).fluent && !S(st.stage + 1).fluent &&
            st.stageTried >= R.sidetrackAfter && st.stageHist.length >= R.sidetrackAfter && recentStagePct < R.sidetrackMaxPct) {
          sidetrackCurrent('Tricky branch — kept in priority practice while exploring ahead');
        }
      } else {
        // Stair: NEVER push forward. Hold on Stage N, scaffold down to step 0, weave easy wins, raise stuckAlert.
        if (st.stageTried >= R.stuckAfter && st.stageHist.length >= R.stuckAfter && recentStagePct < R.stuckMaxPct) {
          if (st.step > 0) setStep(0);
          var sid = id(st.stage);
          st.stuckAlert = {
            sid: sid,
            stage: st.stage,
            name: S(st.stage).name,
            since: (st.stuckAlert && st.stuckAlert.sid === sid && st.stuckAlert.since) || today(),
            reason: 'Holding with full visual support (' + recentStagePct + '% recent across ' + st.stageTried + ' items)'
          };
          if (!clean) needMomentum = true;
        }
      }
    }

    function sidetrackCurrent(reason) {
      if (st.stage >= N) return false;
      var sid = id(st.stage);
      var dNow = today();
      st.focus[sid] = {
        active: true,
        reason: reason || 'Kept in priority practice while exploring ahead',
        since: dNow,
        clearRun: [],
        clearDays: []
      };
      var b = ensureBranch(branchOf(st.stage));
      if (b) b.focus = true;
      var m = ensureMem(sid);
      if (m) { m.box = 1; m.due = dNow; }
      st.stage++;
      resetStage(0);
      st.chal = null;
      st.stuckAlert = null;
      msg = { note: 'Let’s try a fresh kind too — we’ll keep practising that one gently!', say: '', moved: 'sidetrack', impulsive: false };
      return true;
    }

    function fluentReady() {
      var rev = st.revHist.slice(-R.fluentReviews), t = st.topHist.slice(-R.gateTop);
      var topOk = st.step === topStep(st.stage) && t.length >= R.fastTop && sum(t) * R.gateTop >= t.length * need(st.stage);
      var focusClear = activeFocusStages().length === 0;
      return topOk && focusClear && rev.length >= R.fluentReviews && sum(rev) >= R.fluentNeed && st.stageDays.length >= R.fluentDays;
    }

    function nextStage() {
      st.wait = false;
      st.stuckAlert = null;
      var dNow = today();
      var doneStage = st.stage;
      var m = ensureMem(id(doneStage));
      if (m) {
        m.box = Math.max(2, m.box || 2);
        m.due = addDays(dNow, R.srsDays[m.box - 1]);
        if (!st.placing && !m.passedAt) m.passedAt = dNow;
        if (st.placing && !m.placedAt) m.placedAt = dNow;
        if (m.box >= 3 && m.days.length >= 2 && !m.masteredAt) m.masteredAt = dNow;
      }
      applyEncompasses(doneStage, dNow);

      if (st.stage >= N) {
        if (!st.expert) { st.expert = true; st.expertAt = dNow; st.checkedAt = ''; expertNext = true; }
        st.stageHist = []; st.topHist = []; st.topCount = 0;
        if (st.placing) settleBaseline();
        return;
      }
      st.stage++;
      resetStage(0);
      st.chal = null;
      msg.moved = 'up';
    }

    /* ---------- Rule 3: One-stage-ahead quiet placement peeks ---------- */
    function peekTarget() {
      var to = st.stage + 1;
      if (to > N || hard(to)) return 0;
      return to;
    }

    function offerPeek() {
      if (st.chal || peekPaused || st.wait) return;
      var to = peekTarget();
      if (to) st.chal = { to: to, ok: 0, demo: false };
    }

    function peekResult(clean) {
      if (!st.chal) return false;
      if (!clean) {
        // Missed peek: costs nothing, immediately return to Stage N, pause peeks for rest of sitting, settle baseline
        st.chal = null;
        peekPaused = true;
        if (st.placing) settleBaseline();
        return false;
      }
      st.chal.ok++;
      if (st.chal.ok >= R.peekNeed) {
        slideToStage(st.chal.to);
        return true;
      }
      return false;
    }

    function slideToStage(to) {
      var from = st.stage;
      var dNow = today();
      // Mark Stage N cleanly in spaced memory (placedAt during placement, passedAt afterwards)
      var m = ensureMem(id(from));
      if (m) {
        m.box = Math.max(2, m.box || 2);
        m.due = addDays(dNow, R.srsDays[m.box - 1]);
        if (st.placing) { if (!m.placedAt) m.placedAt = dNow; }
        else { if (!m.passedAt) m.passedAt = dNow; }
      }
      applyEncompasses(from, dNow);

      st.stage = to;
      resetStage(chalStep(to));
      if (!has(st.seen, to)) st.seen.push(to);
      st.chal = null;
      st.stuckAlert = null;
      msg = { note: '⬆️ Moving up to Stage ' + to + ': ' + S(to).name + '!', say: 'Brilliant! You’re moving up to stage ' + to + '.', moved: 'up', impulsive: false };
    }

    /* ---------- grown-ups ---------- */
    function canUndo() { return false; }
    function undoJump() { /* 2-stage jumps retired in Ladder v4 */ }

    function applyMove(n, keepPlacing) {
      n = typeof n === 'string' && !/^\d+$/.test(n) ? num(n) : Math.round(Number(n));
      if (!(n >= 1)) return;
      st.stage = Math.min(N, n);
      resetStage(0);
      st.replay = false;
      visitWarm = R.warmups;
      pendingReview = 0;
      needMomentum = false;
      peekPaused = false;
      st.chal = null;
      st.stuckAlert = null;
      if (!keepPlacing && st.placing) settleBaseline();
      save();
    }

    function moveTo(n) { applyMove(n, false); }

    function restart() {
      st.seen = []; st.expert = false; st.expertAt = ''; st.checkedAt = ''; st.revHist = [];
      st.mem = {}; st.focus = {}; st.branches = {}; st.impulsiveCount = 0;
      st.placing = true; st.baseline = null; st.stuckAlert = null;
      sitting = 0; replayed = false; peekPaused = false; expertNext = false; needMomentum = false;
      applyMove(1, true);
    }

    function easier() { setStep(st.step - 1); save(); }
    function harder() { setStep(st.step + 1); save(); }

    function panel() {
      var s = st.stage, G = S(s), L = G.steps[st.step] || {};
      var curBand = (root && root.Curriculum && G.band) ? (' [' + root.Curriculum.bandInfo(G.band).name + ']') : '';
      var where = 'Stage ' + s + ' of ' + N + ': ' + G.name + curBand + ' — step ' + (st.step + 1) + ' of ' + G.steps.length + (L.note ? ': ' + L.note : '') + '.';
      if (st.placing) where += ' Finding starting level.';
      if (st.last10.length) where += ' Right first time: ' + sum(st.last10) + ' of his last ' + st.last10.length + ' ' + W.items + '.';
      if (st.stuckAlert && st.stuckAlert.sid === id(s)) {
        where += ' Coaching note: holding here with full visual support until secure.';
      }
      var focusNums = activeFocusStages();
      if (focusNums.length) {
        where += ' Priority focus ' + (focusNums.length === 1 ? 'area' : 'areas') + ' being practised gently in the background: ' +
          focusNums.map(function (fn) { return S(fn).name; }).join(', ') + '.';
      }
      if (st.impulsiveCount > 0) {
        where += ' Fast/rushed taps spotted: ' + st.impulsiveCount + ' (not counted toward moving on).';
      }

      var rule = 'Next step: the first ' + R.upFirst + ' independent ' + W.items + ' right first time, or ' + R.upNeed + ' of the last ' + R.upWindow + '. ' +
        R.downMisses + ' misses in a row: one step easier. Next stage, from the last step: the first ' + R.fastTop + ' right first time, or ' +
        need(s) + ' of the last ' + R.gateTop + ' with the last one right.';
      rule += st.step === topStep(s) ? ' So far at the last step: ' + sum(st.topHist) + ' of his last ' + st.topHist.length + '.'
        : ' So far at this step: ' + sum(st.stepHist) + ' of ' + st.stepHist.length + '.';
      if (s < N && S(s + 1).fluent) {
        var rev = st.revHist.slice(-R.fluentReviews);
        rule += ' Next comes ' + S(s + 1).name + ', a harder kind. It opens once he is fluent: this stage passed, ' + R.fluentNeed + ' of his last ' +
          R.fluentReviews + ' reviews right (now ' + sum(rev) + ' of ' + rev.length + '), played on at least ' +
          R.fluentDays + ' different days (now ' + st.stageDays.length + ')' +
          (focusNums.length ? ', and active focus areas cleared' : '') + '.' +
          (st.wait ? ' He has passed this stage; until then he keeps practising it, with more reviews mixed in.' : '');
      }
      if (st.expert) rule += ' He has finished all ' + N + ' stages (' + W.expert + ') – it keeps going with spaced reviews.';

      var chal = 'Gentle step-ahead peeks: after the first ' + R.peekAfter + ' clean independent ' + W.items +
        ', he tries ' + R.peekNeed + ' quiet peeks from the next stage (never skipping stages). A missed peek costs nothing and returns straight back.';
      if (st.chal) chal += ' Peeking at stage ' + st.chal.to + ' (' + st.chal.ok + ' of ' + R.peekNeed + ' right).';

      return {
        where: where, rule: rule, chal: chal, canUndo: false,
        placing: !!st.placing,
        stuckAlert: st.stuckAlert ? Object.assign({}, st.stuckAlert) : null,
        focusAreas: focusNums.map(function (fn) {
          var sid = id(fn);
          return { n: fn, id: sid, name: S(fn).name, reason: (st.focus[sid] && st.focus[sid].reason) || '' };
        }),
        impulsiveCount: st.impulsiveCount || 0,
        stages: LIST.map(function (G2, i) {
          var sid = G2.id;
          return { n: i + 1, id: sid, name: G2.name, current: i + 1 === s, focus: !!(st.focus[sid] && st.focus[sid].active) };
        }),
        skills: LIST.map(function (G2) {
          var k = st.skills[G2.id], m = st.mem[G2.id];
          return { name: G2.name, f: k ? k.f : 0, t: k ? k.t : 0, box: m ? m.box : 0, prompted: m ? (m.prompted || 0) : 0, focus: !!(st.focus[G2.id] && st.focus[G2.id].active) };
        })
      };
    }

    function report() {
      return {
        stage: st.stage, totalStages: N, step: st.step, expert: st.expert,
        placing: !!st.placing,
        baseline: st.baseline ? Object.assign({}, st.baseline) : null,
        stuckAlert: st.stuckAlert ? Object.assign({}, st.stuckAlert) : null,
        impulsiveCount: st.impulsiveCount || 0,
        focusAreas: activeFocusStages().map(function (fn) { return { n: fn, id: id(fn), name: S(fn).name, meta: st.focus[id(fn)] }; }),
        mem: st.mem, branches: st.branches
      };
    }

    load();
    return {
      RULES: R, stages: LIST, top: N, state: st,
      S: S, id: id, num: num, topStep: topStep, chalStep: chalStep,
      get stage() { return st.stage; }, get step() { return st.step; },
      next: next, shown: shown, result: result, label: label, panel: panel, report: report,
      moveTo: moveTo, restart: restart, easier: easier, harder: harder, undoJump: undoJump, canUndo: canUndo,
      flagFocus: flagFocus, clearFocus: clearFocus, sidetrackCurrent: sidetrackCurrent,
      newSitting: function () { sitting = 0; replayed = false; peekPaused = false; },
      sitting: function () { return sitting; },
      fluentReady: fluentReady, save: save, load: load
    };
  }

  /* ---------- Standalone Knowledge Deck (optional for non-ladder games like Planets, Countries, Habitats) ----------
     Uses Leitner spaced repetition (1d -> 3d -> 7d -> 21d -> 60d), Behavioural Momentum,
     and impulsive-tap protection without forcing linear stages! */
  function createDeck(o) {
    o = o || {};
    var ITEMS = Array.isArray(o.items) ? o.items : [];
    var R = Object.assign({ sitting: 10, srsDays: [1, 3, 7, 21, 60], introBatch: 3 }, o.rules || {});
    var today = o.today || todayLocal;
    var rand = o.random || Math.random;
    var storage = o.storage || {
      load: function () { return root && root.Stars ? root.Stars.load() : null; },
      save: function (d) { if (root && root.Stars) root.Stars.save(d); }
    };

    var st = { v: 1, kind: 'deck', cards: {}, lastId: '', impulsiveCount: 0, solved: 0, baseline: null };
    var sitting = 0, needEasy = false;

    function load() {
      var s = null;
      try { s = storage.load(); } catch (e) { s = null; }
      if (!s || typeof s !== 'object' || s.kind !== 'deck') return;
      st.cards = (s.cards && typeof s.cards === 'object') ? s.cards : {};
      st.impulsiveCount = Math.max(0, numv(s.impulsiveCount, 0));
      st.solved = Math.max(0, numv(s.solved, 0));
      if (s.baseline && typeof s.baseline === 'object' && s.baseline.at) {
        st.baseline = {
          at: String(s.baseline.at).slice(0, 10),
          known: Math.max(0, numv(s.baseline.known, 0)),
          mastered: Math.max(0, numv(s.baseline.mastered, 0))
        };
      }
    }

    function save() {
      var known = 0;
      ITEMS.forEach(function (it) { var c = st.cards[it.id]; if (c && c.box >= 2) known++; });
      var data = Object.assign({}, st, {
        level: known,
        label: known + ' of ' + ITEMS.length + ' known'
      });
      try { storage.save(data); } catch (e) {}
    }

    function cardOf(itemId) {
      var c = st.cards[itemId];
      if (!c) c = st.cards[itemId] = { box: 0, due: '', t: 0, f: 0, recent: [], days: [], prompted: 0, firstAt: '', knownAt: '', masteredAt: '' };
      return c;
    }

    function next() {
      if (sitting >= R.sitting) return { card: 'end' };
      var dNow = today();
      var pool = ITEMS.filter(function (it) { return it.id !== st.lastId; });
      if (!pool.length) pool = ITEMS.slice();

      if (needEasy) {
        needEasy = false;
        var easy = pool.filter(function (it) { var c = st.cards[it.id]; return c && c.box >= 2; });
        if (easy.length) {
          var chosenEasy = easy[Math.floor(rand() * easy.length)];
          st.lastId = chosenEasy.id;
          return { item: chosenEasy, momentum: true };
        }
      }

      var due = pool.filter(function (it) { var c = st.cards[it.id]; return c && c.box >= 1 && (!c.due || c.due <= dNow); });
      if (due.length) {
        due.sort(function (a, b) { return (st.cards[a.id].box || 0) - (st.cards[b.id].box || 0); });
        var chosenDue = due[Math.floor(rand() * Math.min(2, due.length))];
        st.lastId = chosenDue.id;
        return { item: chosenDue, review: true };
      }

      var unseen = pool.filter(function (it) { return !st.cards[it.id] || st.cards[it.id].t === 0; });
      if (unseen.length) {
        var batch = unseen.slice(0, R.introBatch);
        var chosenNew = batch[Math.floor(rand() * batch.length)];
        st.lastId = chosenNew.id;
        return { item: chosenNew, fresh: true };
      }

      pool.sort(function (a, b) { return (cardOf(a.id).box || 0) - (cardOf(b.id).box || 0); });
      var chosen = pool[Math.floor(rand() * Math.min(3, pool.length))];
      st.lastId = chosen.id;
      return { item: chosen, review: true };
    }

    function result(plan, clean, meta) {
      meta = meta || {};
      if (meta.impulsive) {
        st.impulsiveCount++;
        sitting++;
        save();
        return { impulsive: true, note: 'Slow down — let’s look together.' };
      }
      var it = plan && plan.item;
      if (!it) return { impulsive: false, note: '' };
      var c = cardOf(it.id);
      var dNow = today();
      if (!st.baseline) {
        var known0 = 0, mastered0 = 0;
        ITEMS.forEach(function (x) {
          var cx = st.cards[x.id];
          if (cx && cx.box >= 2) known0++;
          if (cx && cx.box >= 3) mastered0++;
        });
        st.baseline = { at: dNow, known: known0, mastered: mastered0 };
      }
      var support = (meta.support === 'prompted' || meta.support === 'assisted') ? meta.support : 'none';
      if (clean && support !== 'none') {
        c.prompted = (c.prompted || 0) + 1;
        if (!c.firstAt) c.firstAt = dNow;
        if (c.days[c.days.length - 1] !== dNow) push(c.days, dNow, 20);
        st.solved++; sitting++;
        save();
        return { impulsive: false, prompted: true, box: c.box, note: '' };
      }
      c.t++;
      if (clean) c.f++;
      if (!c.firstAt) c.firstAt = dNow;
      push(c.recent, clean ? 1 : 0, 8);
      if (c.days[c.days.length - 1] !== dNow) push(c.days, dNow, 20);
      if (clean) {
        c.box = Math.min(R.srsDays.length, (c.box || 0) + 1);
        c.due = addDays(dNow, R.srsDays[c.box - 1]);
        if (c.box >= 2 && !c.knownAt) c.knownAt = dNow;
        if (c.box >= 3 && !c.masteredAt) c.masteredAt = dNow;
      } else {
        c.box = 1;
        c.due = dNow;
        needEasy = true;
      }
      st.solved++; sitting++;
      save();
      return { impulsive: false, box: c.box, note: '' };
    }

    function summary() {
      var mastered = 0, known = 0, tricky = [];
      ITEMS.forEach(function (it) {
        var c = st.cards[it.id];
        if (!c || !c.t) return;
        if (c.box >= 3) mastered++;
        if (c.box >= 2) known++;
        var recPct = c.recent.length ? Math.round(100 * sum(c.recent) / c.recent.length) : 100;
        if (c.t >= 2 && recPct < 65) tricky.push({ id: it.id, name: it.name || it.id, recPct: recPct, tried: c.t });
      });
      return { total: ITEMS.length, known: known, mastered: mastered, tricky: tricky, impulsiveCount: st.impulsiveCount };
    }

    load();
    return {
      RULES: R, items: ITEMS, state: st,
      next: next, result: result, summary: summary,
      newSitting: function () { sitting = 0; },
      sitting: function () { return sitting; },
      save: save, load: load
    };
  }

  var api = { version: 4, create: create, createDeck: createDeck, RULES: RULES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.Ladder = api;
})(typeof window !== 'undefined' ? window : null);
