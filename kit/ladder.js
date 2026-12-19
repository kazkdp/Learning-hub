/* Learning Hub – the ladder v3 (kit/ladder.js)
   One adaptive mastery engine shared by every progressive game (DESIGN-RULES §3), plus an optional
   standalone spaced-repetition deck (Ladder.createDeck) for topic explorers (Planets, Countries, Flags).

   Evidence-based autism & SEND learning science built in:
   - Gradual start & prompt fading inside each stage (80% mastery bar, stricter for 2-choice games).
   - Fast placement via ⬆️ challenges (up to 2 stages ahead) with automatic step-back safety nets.
   - Multi-day fluency gates (fluent: true) so abstract kinds open only after cross-day consolidation.
   - True Spaced Repetition (Leitner memory boxes: 1d -> 3d -> 7d -> 21d -> 60d) per stage.
   - Weak-Branch / Focus-Area remediation: if one branch (e.g. "where" or "quarter to") is tricky,
     the child is never trapped on a wall forever — it is flagged as a Focus Area, prioritised in
     reviews with Behavioural Momentum (high-p easy wins mixed in), and gently strengthened until
     he clears its cross-day mastery boundary (4 of 5 clean across 2+ days).
   - Impulsive / rapid-tap protection: attempts flagged meta.impulsive never trigger jumps, pass
     stages, or corrupt mastery accuracy.
   - 100% backward-compatible with v2 saved progress and existing game calls.

   Works in both browser (window.Ladder) and Node unit tests (module.exports). */
(function (root) {
  'use strict';

  var RULES = {
    sitting: 10,                    // items in a sitting, then the end card
    upFirst: 2,                     // the first 2 at a step right first time -> the next step straight away
    upWindow: 5, upNeed: 4,         // otherwise 4 of the last 5 at a step -> the next step
    downMisses: 2,                  // 2 misses in a row -> one step easier
    fastTop: 5,                     // next stage: the first 5 at the top step all right first time...
    gateTop: 10, gateTopNeed: 8,    // ...or 8 of the last 10 there and the last one right (about 80%)
    replayAfterMisses: 3,           // 3 misses in a row -> the demo again (once a sitting)
    reviewEvery: 4,                 // after every 4 items, one from an earlier stage
    focusReviewEvery: 3,            // when an active Focus Area exists, weave reviews in slightly more often
    warmups: 2,                     // each visit starts with 2 easier ones
    chalAfter: 2,                   // the first 2 at a step right first time -> ⬆️ challenges from further up
    chalNeed: 3,                    // 3 challenges in a row right first time -> he moves up there
    chalStages: 2,                  // at most 2 stages at once
    chalRest: 8,                    // after a missed challenge, no new one for 8 items
    backMiss: 3, backSafe: 5,       // after a jump: 3 misses before 5 right -> back to the first stage he skipped
    skipOk: 3, skipBackMiss: 3,     // skipped stages come back as reviews: 3 right -> confirmed;
                                    // 3 missed (and more missed than right) -> back to that stage
    fluentReviews: 10, fluentNeed: 8,   // a harder kind opens once 8 of his last 10 reviews were right...
    fluentDays: 3,                  // ...and he has played the stage before it on at least 3 different days
    waitReviewEvery: 2,             // while a harder kind waits, every 2nd item is a review (sideways, not up)
    srsDays: [1, 3, 7, 21, 60],     // Leitner spaced-repetition intervals by memory box (1..5)
    focusClearWindow: 5,            // Focus Area clears once 4 of last 5 clean...
    focusClearNeed: 4,              // ...across at least 2 different days (maintenance & generalisation)
    focusClearDays: 2,
    sidetrackAfter: 18,             // if stuck on a non-fluent stage >= 18 items with low recent accuracy,
    sidetrackMaxPct: 65,            // flag it as a Focus Area & let him explore the next stage while keeping
    autoSidetrack: true,            // this branch prioritised in reviews (prevents frustration dead-ends!)
    momentumAfterMisses: 2          // Behavioural Momentum: after 2 misses, offer 1 high-confidence win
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

  function create(o) {
    var R = Object.assign({}, RULES, o.rules || {});
    if ((!o.rules || o.rules.sitting == null) && typeof window !== 'undefined' && window.Kit && typeof window.Kit.sittingLength === 'function') {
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

    function fresh() {
      return {
        v: 3, stage: 1, step: 0, stepHist: [], stageHist: [], topHist: [], topCount: 0, missRun: 0, replay: false,
        seen: [], expert: false, sinceReview: 0, solved: 0, skills: {}, last10: [], chal: null, chalRest: 0,
        jump: null, skipped: [], skipMiss: {}, skipGood: {}, jumps: [], revHist: [], stageDays: [], wait: false,
        // v3 fields (spaced repetition, weak-branch focus areas, impulsive tracking, behavioural momentum, baseline)
        mem: {}, focus: {}, branches: {}, impulsiveCount: 0, stageTried: 0, baseline: null
      };
    }

    var st = fresh();
    var visitWarm = 0, sitting = 0, replayed = false, expertNext = false, pendingReview = 0, needMomentum = false;
    var msg = { note: '', say: '', moved: '', impulsive: false };

    function ensureBaseline() {
      if (st.baseline && typeof st.baseline === 'object' && st.baseline.at) return st.baseline;
      st.baseline = {
        at: today(),
        stage: st.stage,
        sid: id(st.stage),
        step: st.step,
        expert: !!st.expert
      };
      return st.baseline;
    }

    function ensureMem(stageId) {
      if (!stageId) return null;
      var m = st.mem[stageId];
      if (!m || typeof m !== 'object') {
        m = st.mem[stageId] = { box: 0, due: '', recent: [], days: [], t: 0, f: 0, slips: 0, impulsive: 0, firstAt: '', passedAt: '', masteredAt: '' };
      }
      if (!Array.isArray(m.recent)) m.recent = [];
      if (!Array.isArray(m.days)) m.days = [];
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
        // Only clear branch focus if no other stage on this branch is active focus
        var stillActive = Object.keys(st.focus).some(function (k) {
          var kn = num(k);
          return kn && branchOf(kn) === bKey && st.focus[k] && st.focus[k].active;
        });
        st.branches[bKey].focus = stillActive;
      }
      save();
      return true;
    }

    /* ---------- saved progress (by stage id, v2 & v3 compatible) ---------- */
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
      ['missRun', 'sinceReview', 'solved', 'topCount', 'chalRest', 'impulsiveCount', 'stageTried'].forEach(function (k) {
        st[k] = Math.max(0, Math.round(numv(s[k], 0)));
      });
      st.expert = !!s.expert; st.wait = !!s.wait;
      st.seen = (Array.isArray(s.seen) ? s.seen : []).map(n).filter(ok).filter(function (x, i, a) { return a.indexOf(x) === i; });
      st.skills = {};
      if (s.skills && typeof s.skills === 'object') Object.keys(s.skills).forEach(function (k) {
        var v = s.skills[k];
        if (num(k) && v && typeof v === 'object') st.skills[k] = { t: Math.max(0, numv(v.t, 0)), f: Math.max(0, numv(v.f, 0)) };
      });
      if (s.chal) { var to = n(s.chal.to); if (ok(to) && to > st.stage) st.chal = { to: to, ok: Math.max(0, numv(s.chal.ok, 0)), demo: !!s.chal.demo }; }
      if (s.jump) {
        var jf = n(s.jump.from), jt = n(s.jump.to);
        if (ok(jf) && jt === st.stage) st.jump = { from: jf, fromStep: Math.max(0, numv(s.jump.fromStep, 0)), to: jt, miss: numv(s.jump.miss, 0), right: numv(s.jump.right, 0) };
      }
      st.skipped = (Array.isArray(s.skipped) ? s.skipped : []).map(n).filter(function (k) { return ok(k) && k < st.stage; })
        .filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
      ['skipMiss', 'skipGood'].forEach(function (k) {
        st[k] = {};
        if (s[k] && typeof s[k] === 'object') Object.keys(s[k]).forEach(function (x) { var m = n(x); if (m) st[k][m] = numv(s[k][x], 0); });
      });
      st.jumps = (Array.isArray(s.jumps) ? s.jumps : []).slice(-10).map(function (j) {
        return { from: n(j.from), fromStep: j.fromStep, to: n(j.to), d: String(j.d || today()), back: j.back ? n(j.back) : 0 };
      }).filter(function (j) { return j.from && j.to; });
      st.stageDays = (Array.isArray(s.stageDays) ? s.stageDays : []).map(String).slice(-30);

      // Load v3 spaced-repetition memory, focus areas & branches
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
              firstAt: String(v.firstAt || ''),
              passedAt: String(v.passedAt || ''),
              masteredAt: String(v.masteredAt || '')
            };
          }
        });
      } else {
        // Seed memory boxes smoothly from v2 progress so upgrading preserves everything
        for (var i = 1; i < st.stage; i++) {
          if (!has(st.skipped, i)) {
            var sid = id(i), sk = st.skills[sid];
            st.mem[sid] = {
              box: 2, due: addDays(today(), 3), recent: [], days: [],
              t: sk ? sk.t : 0, f: sk ? sk.f : 0, slips: 0, impulsive: 0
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
        st.baseline = {
          at: String(s.baseline.at).slice(0, 10),
          stage: Math.max(1, Math.min(N, Math.round(numv(s.baseline.stage, 1)))),
          sid: String(s.baseline.sid || id(Math.max(1, Math.min(N, Math.round(numv(s.baseline.stage, 1)))))),
          step: Math.max(0, Math.round(numv(s.baseline.step, 0))),
          expert: !!s.baseline.expert
        };
      }

      if (st.expert && st.stage < N) st.expert = false;
      if (o.keep && o.keep.load) o.keep.load(s);
    }

    function save() {
      var ids = function (a) { return a.map(id).filter(Boolean); };
      var byId = function (obj) { var out = {}; Object.keys(obj || {}).forEach(function (k) { var i = id(Number(k)); if (i) out[i] = obj[k]; }); return out; };
      var data = Object.assign({}, o.keep && o.keep.save ? o.keep.save() : {}, {
        v: 3, level: st.stage, sid: id(st.stage), label: label(),
        step: st.step, stepHist: st.stepHist, stageHist: st.stageHist, topHist: st.topHist, topCount: st.topCount, missRun: st.missRun,
        seen: ids(st.seen), expert: st.expert, sinceReview: st.sinceReview, solved: st.solved,
        chal: st.chal ? { to: id(st.chal.to), ok: st.chal.ok, demo: st.chal.demo } : null, chalRest: st.chalRest,
        jump: st.jump ? { from: id(st.jump.from), fromStep: st.jump.fromStep, to: id(st.jump.to), miss: st.jump.miss, right: st.jump.right } : null,
        skipped: ids(st.skipped), skipMiss: byId(st.skipMiss), skipGood: byId(st.skipGood),
        jumps: st.jumps.map(function (j) { return { from: id(j.from), fromStep: j.fromStep, to: id(j.to), d: j.d, back: j.back ? id(j.back) : 0 }; }),
        skills: st.skills, last10: st.last10, revHist: st.revHist, stageDays: st.stageDays, wait: st.wait,
        mem: st.mem, focus: st.focus, branches: st.branches, impulsiveCount: st.impulsiveCount, stageTried: st.stageTried,
        baseline: st.baseline
      });
      try { storage.save(data); } catch (e) {}
      if (o.onChange) o.onChange();
    }

    function label() { return 'Stage ' + st.stage + ' of ' + N + ': ' + S(st.stage).name; }

    /* ---------- picking the smartest review (Focus -> Skipped -> Overdue SRS -> Weakest earlier) ---------- */
    function pickReviewStage() {
      var maxReview = st.expert ? N : st.stage - 1;
      if (maxReview < 1) return 0;

      // 1. Active Focus Areas get top priority (strengthens weak branches gently!)
      var focusList = activeFocusStages().filter(function (k) { return k <= maxReview; });
      if (focusList.length) {
        // Pick the focus stage with the lowest recent accuracy (or fewest recent clears)
        focusList.sort(function (a, b) {
          var ma = ensureMem(id(a)), mb = ensureMem(id(b));
          var pa = ma.recent.length ? sum(ma.recent) / ma.recent.length : 0;
          var pb = mb.recent.length ? sum(mb.recent) / mb.recent.length : 0;
          return pa - pb || a - b;
        });
        return focusList[0];
      }

      // 2. Stages jumped over still awaiting verification
      var sk = st.skipped.filter(function (k) { return k < st.stage; });
      if (sk.length) return sk[pick(sk.length)];

      // 3. Overdue Spaced-Repetition stages (due <= today, lowest box & oldest due first)
      var dNow = today();
      var overdue = [];
      for (var k = 1; k <= maxReview; k++) {
        var m = ensureMem(id(k));
        if (!m.due || m.due <= dNow) overdue.push({ n: k, box: m.box || 0, due: m.due || '' });
      }
      if (overdue.length) {
        overdue.sort(function (a, b) {
          return a.box - b.box || a.due.localeCompare(b.due);
        });
        // Pick among the top 2 most overdue so reviews still feel varied
        var topPool = overdue.slice(0, Math.min(2, overdue.length));
        return topPool[pick(topPool.length)].n;
      }

      // 4. Otherwise pick lowest-box earlier stage (with gentle variety)
      var allEarlier = [];
      for (var j = 1; j <= maxReview; j++) {
        var mj = ensureMem(id(j));
        allEarlier.push({ n: j, box: mj.box || 0 });
      }
      allEarlier.sort(function (a, b) { return a.box - b.box; });
      var pool = allEarlier.slice(0, Math.min(3, allEarlier.length));
      return pool[pick(pool.length)].n;
    }

    /* Pick a calm, high-confidence ("high-p") stage for Behavioural Momentum after a struggle */
    function pickMomentumStage() {
      var candidates = [];
      for (var k = 1; k < st.stage; k++) {
        var sid = id(k);
        var f = st.focus[sid];
        if (f && f.active) continue;
        if (!has(st.seen, k) || has(st.skipped, k)) continue;
        var m = ensureMem(sid);
        var recOk = !m.recent.length || sum(m.recent) / m.recent.length >= 0.75;
        if (m.box >= 2 && recOk) candidates.push(k);
      }
      if (!candidates.length) return 0;
      return candidates[pick(candidates.length)];
    }

    /* ---------- what comes next ---------- */
    var reviewStep = function (n) {
      var sid = id(n);
      if (st.focus[sid] && st.focus[sid].active) return chalStep(n); // slightly supported step for focus branch!
      return has(st.skipped, n) ? chalStep(n) : topStep(n);
    };

    function next() {
      if (sitting >= R.sitting) return { card: 'end' };
      if (!has(st.seen, st.stage)) return { card: 'new', stage: st.stage };
      if (st.replay) { st.replay = false; return { card: 'again', stage: st.stage }; }
      if (expertNext) { expertNext = false; return { card: 'expert' }; }
      if (pendingReview) { var pr = pendingReview; pendingReview = 0; return { stage: pr, step: reviewStep(pr), review: true, focus: !!(st.focus[id(pr)] && st.focus[id(pr)].active) }; }

      // Warm-ups at the start of each visit: easier than where he is (high-p behavioural momentum!)
      if (visitWarm < R.warmups && st.solved > 0 && (st.stage > 1 || st.step > 0)) {
        visitWarm++;
        if (st.step > 0) return { stage: st.stage, step: st.step - 1, warm: true };
        var mom = pickMomentumStage();
        if (mom) return { stage: mom, step: topStep(mom), warm: true };
        var w = st.stage - 1; while (w > 1 && !has(st.seen, w)) w--;
        return { stage: w, step: topStep(w), warm: true };
      }
      visitWarm = R.warmups;

      // Behavioural Momentum: after a tough struggle, slip in one confident win to prevent frustration spirals
      if (needMomentum) {
        needMomentum = false;
        var ms = pickMomentumStage();
        if (ms) return { stage: ms, step: topStep(ms), warm: true, momentum: true };
      }

      // ⬆️ challenges from further up (a new kind gets its card and demo first)
      if (st.chal) {
        var to = st.chal.to;
        if (!has(st.seen, to) && !st.chal.demo) { st.chal.demo = true; save(); return { card: 'challenge', stage: to }; }
        return { stage: to, step: chalStep(to), challenge: true };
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
      if (plan && (plan.card === 'new' || plan.card === 'review') && !has(st.seen, plan.stage)) { st.seen.push(plan.stage); save(); }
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

      // Update sub-skill branch stats
      var bKey = branchOf(stageNum);
      var b = ensureBranch(bKey);
      if (b) {
        b.t++;
        if (clean) b.f++;
        push(b.recent, clean ? 1 : 0, 12);
      }

      // Update Spaced Repetition box on reviews (and seed box 1 on first clean practice)
      if (isReview) {
        if (clean) {
          m.box = Math.min(R.srsDays.length, Math.max(1, (m.box || 1)) + 1);
          m.due = addDays(dNow, R.srsDays[m.box - 1]);
          m.slips = Math.max(0, (m.slips || 0) - 1);
          if (m.box >= 3 && m.days.length >= 2 && !m.masteredAt) m.masteredAt = dNow;
        } else {
          m.box = 1;
          m.due = dNow;
          m.slips = (m.slips || 0) + 1;
          // If a previously passed stage slips repeatedly in reviews, gently elevate it to a Focus Area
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

      // Track Focus Area clearing boundary (4 of last 5 clean across >= 2 different days)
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
          // Refresh branch focus flag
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

      // Anti-impulsive protection: rapid/random tapping never jumps stages or corrupts mastery!
      if (meta.impulsive) {
        st.impulsiveCount = (st.impulsiveCount || 0) + 1;
        updateMemory(plan.stage, false, !!plan.review, true);
        sitting++;
        msg = { note: 'Slow down — let’s look closely together.', say: 'Slow down. Let’s look closely together.', moved: '', impulsive: true, focusCleared: false };
        save();
        return msg;
      }

      ensureBaseline();
      var sk = st.skills[id(plan.stage)] || (st.skills[id(plan.stage)] = { t: 0, f: 0 });
      sk.t++; if (clean) sk.f++;
      push(st.last10, clean ? 1 : 0, 10);
      st.solved++; sitting++;
      if (st.stageDays[st.stageDays.length - 1] !== dNow) push(st.stageDays, dNow, 30);
      if (plan.review) push(st.revHist, clean ? 1 : 0, R.fluentReviews);

      updateMemory(plan.stage, clean, !!plan.review, false);

      if (plan.challenge) challengeResult(clean);
      else if (plan.review && has(st.skipped, plan.stage)) skippedResult(plan.stage, clean);
      else if (!plan.warm && !plan.review) levelResult(clean);
      else st.missRun = clean ? 0 : st.missRun + 1;

      // Behavioural Momentum trigger: if a tough focus review or normal item caused consecutive misses, slip in an easy win
      if (!clean && (plan.focus || st.missRun >= R.momentumAfterMisses)) {
        needMomentum = true;
      }

      if (st.wait && fluentReady()) nextStage();
      save();
      return { note: msg.note, say: msg.say, moved: msg.moved, impulsive: false, focusCleared: !!msg.focusCleared };
    }

    function resetStage(step) {
      st.step = step; st.stepHist = []; st.stageHist = []; st.topHist = []; st.topCount = 0;
      st.missRun = 0; st.sinceReview = 0; st.stageDays = []; st.wait = false; st.stageTried = 0;
    }
    function setStep(s) {
      st.step = Math.max(0, Math.min(topStep(st.stage), s)); st.stepHist = [];
      if (st.step < topStep(st.stage)) { st.topHist = []; st.topCount = 0; }
    }

    function levelResult(clean) {
      var r = clean ? 1 : 0;
      st.missRun = clean ? 0 : st.missRun + 1;
      st.stageTried = (st.stageTried || 0) + 1;
      if (st.chalRest > 0) st.chalRest--;

      // Just jumped? Too many misses before settling in -> back to the first stage he skipped
      if (st.jump && st.jump.to === st.stage) {
        if (clean) st.jump.right++; else st.jump.miss++;
        if (st.jump.miss >= R.backMiss && st.jump.right < R.backSafe) { stepBack(); return; }
        if (st.jump.right >= R.backSafe) st.jump = null;
      }

      var firstRun = st.step < topStep(st.stage) ? st.stepHist : st.topHist;
      if (clean && firstRun.length + 1 === R.chalAfter && sum(firstRun) + 1 === R.chalAfter) offerChallenge();
      if (st.missRun >= R.replayAfterMisses) { st.missRun = 0; if (!replayed) { st.replay = true; replayed = true; } }
      push(st.stageHist, r, 10);
      st.sinceReview++;

      var top = topStep(st.stage);
      if (st.step < top) {
        st.stepHist.push(r);
        var h = st.stepHist, last = h.slice(-R.upWindow);
        if ((h.length === R.upFirst && sum(h) === R.upFirst) || (last.length >= R.upWindow && sum(last) >= R.upNeed)) setStep(st.step + 1);
        else if (st.step > 0 && h.length >= R.downMisses && h.slice(-R.downMisses).every(function (x) { return x === 0; })) setStep(st.step - 1);
      } else {
        push(st.topHist, r, R.gateTop);
        var t = st.topHist;
        st.topCount++;
        var fast = st.topCount === R.fastTop && t.length === R.fastTop && sum(t) === R.fastTop;
        var steady = t.length >= R.gateTop && sum(t) >= need(st.stage) && clean;
        if ((fast || steady) && !st.wait) {
          if (st.stage < N && S(st.stage + 1).fluent && !fluentReady()) st.wait = true;
          else nextStage();
        } else if (t.length >= R.downMisses && t.slice(-R.downMisses).every(function (x) { return x === 0; }) && top > 0) {
          setStep(top - 1);
        }
      }

      // Non-blocking weak-branch relief ("Don't get trapped on one tricky branch forever, don't drop it either!"):
      // If he has tried >= sidetrackAfter items on a non-fluent stage without clearing it (and recent accuracy < 65%),
      // and the next stage is a regular (non-fluent) stage, flag this stage as a Focus Area and let him explore onward
      // while keeping this exact branch prioritised in reviews until he clears its boundary!
      if (R.autoSidetrack && st.stage < N && !S(st.stage).fluent && !S(st.stage + 1).fluent &&
          st.stageTried >= R.sidetrackAfter && st.stageHist.length >= 10) {
        var recentStagePct = Math.round(100 * sum(st.stageHist) / st.stageHist.length);
        if (recentStagePct < R.sidetrackMaxPct) {
          sidetrackCurrent('Tricky branch — kept in priority practice while exploring ahead');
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
      st.jump = null; st.chal = null;
      msg = { note: 'Let’s try a fresh kind too — we’ll keep practising that one gently!', say: '', moved: 'sidetrack', impulsive: false };
      return true;
    }

    // Fluent enough for a harder kind: top of this stage secure, 8 of last 10 reviews right,
    // played on >= 3 different days, AND no active Focus Areas still un-cleared!
    function fluentReady() {
      var rev = st.revHist.slice(-R.fluentReviews), t = st.topHist.slice(-R.gateTop);
      var topOk = st.step === topStep(st.stage) && t.length >= R.fastTop && sum(t) * R.gateTop >= t.length * need(st.stage);
      var focusClear = activeFocusStages().length === 0;
      return topOk && focusClear && rev.length >= R.fluentReviews && sum(rev) >= R.fluentNeed && st.stageDays.length >= R.fluentDays;
    }

    function nextStage() {
      st.wait = false;
      var dNow = today();
      // Record spaced-repetition box and pass date on the completed stage
      var m = ensureMem(id(st.stage));
      if (m) {
        m.box = Math.max(2, m.box || 2);
        m.due = addDays(dNow, R.srsDays[m.box - 1]);
        if (!m.passedAt) m.passedAt = dNow;
        if (m.box >= 3 && m.days.length >= 2 && !m.masteredAt) m.masteredAt = dNow;
      }
      if (st.stage >= N) {
        if (!st.expert) { st.expert = true; expertNext = true; }
        st.stageHist = []; st.topHist = []; st.topCount = 0;
        return;
      }
      st.stage++; resetStage(0); st.jump = null; st.chal = null;
      msg.moved = 'up';
    }

    /* ---------- finding his level: challenges, jumps and the safety nets ---------- */
    function challengeTarget() {
      var to = st.stage;
      for (var k = 1; k <= R.chalStages && st.stage + k <= N; k++) { if (hard(st.stage + k)) break; to = st.stage + k; }
      return to > st.stage ? to : 0;
    }
    function offerChallenge() {
      if (st.chal || st.chalRest > 0 || st.jump || st.wait) return;
      var to = challengeTarget();
      if (to) st.chal = { to: to, ok: 0, demo: false };
    }
    function challengeResult(clean) {
      if (!st.chal) return;
      if (!clean) { st.chal = null; st.chalRest = R.chalRest; return; }
      st.chal.ok++;
      if (st.chal.ok >= R.chalNeed) doJump(st.chal.to);
    }
    function doJump(to) {
      var from = st.stage, fromStep = st.step;
      for (var k = from; k < to; k++) if (!has(st.skipped, k)) st.skipped.push(k);
      st.skipped.sort(function (a, b) { return a - b; });
      push(st.jumps, { from: from, fromStep: fromStep, to: to, d: today(), back: 0 }, 10);
      st.jump = { from: from, fromStep: fromStep, to: to, miss: 0, right: 0 };
      st.stage = to; resetStage(chalStep(to));
      if (!has(st.seen, to)) st.seen.push(to);
      st.chal = null;
      msg = { note: '⬆️ Moving up to Stage ' + to + ': ' + S(to).name + '!', say: 'Brilliant! You’re moving up to stage ' + to + '.', moved: 'jump', impulsive: false };
    }
    function stepBack() {
      var j = st.jump; st.jump = null;
      var back = Math.min.apply(null, st.skipped.filter(function (k) { return k >= j.from && k < j.to; }).concat([j.from]));
      st.skipped = st.skipped.filter(function (k) { return k < back; });
      st.stage = back; resetStage(Math.min(chalStep(back), back === j.from ? j.fromStep : chalStep(back)));
      st.chalRest = R.chalRest * 2;
      var last = st.jumps[st.jumps.length - 1]; if (last) last.back = back;
      msg = { note: 'Let’s practise this kind a bit more first.', say: '', moved: 'back', impulsive: false };
    }
    function skippedResult(stage, clean) {
      st.missRun = clean ? 0 : st.missRun + 1;
      if (clean) {
        st.skipGood[stage] = (st.skipGood[stage] || 0) + 1;
        if (st.skipGood[stage] >= R.skipOk) {
          st.skipped = st.skipped.filter(function (k) { return k !== stage; });
          delete st.skipGood[stage]; delete st.skipMiss[stage];
          var m = ensureMem(id(stage));
          if (m) {
            var dNow = today();
            m.box = Math.max(2, m.box || 2);
            m.due = addDays(dNow, R.srsDays[m.box - 1]);
            if (!m.passedAt) m.passedAt = dNow;
          }
        }
        return;
      }
      st.skipMiss[stage] = (st.skipMiss[stage] || 0) + 1;
      if (st.skipMiss[stage] >= R.skipBackMiss && st.skipMiss[stage] > (st.skipGood[stage] || 0)) {
        st.skipped = st.skipped.filter(function (k) { return k < stage; }); delete st.skipMiss[stage]; delete st.skipGood[stage];
        st.jump = null; st.chal = null; st.chalRest = R.chalRest * 2;
        st.stage = stage; resetStage(chalStep(stage));
        var last = st.jumps[st.jumps.length - 1]; if (last) last.back = stage;
        msg = { note: 'Let’s practise this kind a bit more first.', say: '', moved: 'back', impulsive: false };
      }
    }

    /* ---------- grown-ups ---------- */
    function canUndo() { var j = st.jumps[st.jumps.length - 1]; return !!(j && !j.back && j.to === st.stage); }
    function undoJump() {
      var last = st.jumps[st.jumps.length - 1];
      if (!canUndo()) return;
      st.jump = null; st.chal = null; st.chalRest = R.chalRest * 2;
      st.skipped = st.skipped.filter(function (k) { return k < last.from; });
      last.back = last.from;
      st.stage = last.from; resetStage(Math.min(topStep(last.from), last.fromStep != null ? last.fromStep : chalStep(last.from)));
      save();
    }
    function moveTo(n) {
      n = typeof n === 'string' && !/^\d+$/.test(n) ? num(n) : Math.round(Number(n));
      if (!(n >= 1)) return;
      st.stage = Math.min(N, n); resetStage(0); st.replay = false; visitWarm = R.warmups; pendingReview = 0; needMomentum = false;
      st.chal = null; st.jump = null; st.chalRest = 0; st.skipped = st.skipped.filter(function (k) { return k < st.stage; });
      save();
    }
    function restart() {
      st.seen = []; st.expert = false; st.skipped = []; st.skipMiss = {}; st.skipGood = {}; st.jumps = []; st.revHist = [];
      st.mem = {}; st.focus = {}; st.branches = {}; st.impulsiveCount = 0;
      sitting = 0; replayed = false; expertNext = false; needMomentum = false;
      moveTo(1);
    }
    function easier() { setStep(st.step - 1); save(); }
    function harder() { setStep(st.step + 1); save(); }

    function panel() {
      var s = st.stage, G = S(s), L = G.steps[st.step] || {};
      var curBand = (root && root.Curriculum && G.band) ? (' [' + root.Curriculum.bandInfo(G.band).name + ']') : '';
      var where = 'Stage ' + s + ' of ' + N + ': ' + G.name + curBand + ' — step ' + (st.step + 1) + ' of ' + G.steps.length + (L.note ? ': ' + L.note : '') + '.';
      if (st.last10.length) where += ' Right first time: ' + sum(st.last10) + ' of his last ' + st.last10.length + ' ' + W.items + '.';
      var focusNums = activeFocusStages();
      if (focusNums.length) {
        where += ' Priority focus ' + (focusNums.length === 1 ? 'area' : 'areas') + ' being practised gently in the background: ' +
          focusNums.map(function (fn) { return S(fn).name; }).join(', ') + '.';
      }
      if (st.impulsiveCount > 0) {
        where += ' Fast/rushed taps spotted: ' + st.impulsiveCount + ' (not counted toward moving on).';
      }

      var rule = 'Next step: the first ' + R.upFirst + ' at a step right first time, or ' + R.upNeed + ' of the last ' + R.upWindow + '. ' +
        R.downMisses + ' misses in a row: one step easier. Next stage, from the last step: the first ' + R.fastTop + ' there all right first time, or ' +
        need(s) + ' of the last ' + R.gateTop + ' right first time' + (need(s) === 8 ? ' (about 80%)' : '') + ' and the last one right.';
      rule += st.step === topStep(s) ? ' So far at the last step: ' + sum(st.topHist) + ' of his last ' + st.topHist.length + '.'
        : ' So far at this step: ' + sum(st.stepHist) + ' of ' + st.stepHist.length + '.';
      if (s < N && S(s + 1).fluent) {
        var rev = st.revHist.slice(-R.fluentReviews);
        rule += ' Next comes ' + S(s + 1).name + ', a harder kind. It opens by itself once he is fluent: this stage passed, ' + R.fluentNeed + ' of his last ' +
          R.fluentReviews + ' “remember this one?” ' + W.items + ' right (now ' + sum(rev) + ' of ' + rev.length + '), this stage played on at least ' +
          R.fluentDays + ' different days (now ' + st.stageDays.length + ')' +
          (focusNums.length ? ', and active focus areas cleared' : '') + '.' +
          (st.wait ? ' He has passed this stage; until then he keeps practising it, with more reviews mixed in.' : '');
      }
      if (st.expert) rule += ' He has finished all ' + N + ' stages (' + W.expert + ') – it keeps going with spaced reviews.';

      var chal = 'Challenges: after the first ' + R.chalAfter + ' right at a step, ' + R.chalNeed + ' ⬆️ challenge ' + W.items + ' from up to ' + R.chalStages +
        ' stages ahead (never into a harder kind); all ' + R.chalNeed + ' right first time → he moves up there. A missed challenge costs nothing.';
      if (st.chal) chal += ' A challenge from stage ' + st.chal.to + ' is on (' + st.chal.ok + ' of ' + R.chalNeed + ' right).';
      if (st.jumps.length) chal += ' Jumps: ' + st.jumps.map(function (j) {
        return 'stage ' + j.from + ' → ' + j.to + ' (' + j.d.slice(8) + '/' + j.d.slice(5, 7) + ')' + (j.back ? ', went back to stage ' + j.back : '');
      }).join('; ') + '.';
      if (st.skipped.length) chal += ' Stages he jumped over (or that are new since he passed them), still being checked: ' +
        st.skipped.map(function (k) { return k + '. ' + S(k).name; }).join(', ') + '.';

      return {
        where: where, rule: rule, chal: chal, canUndo: canUndo(),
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
          return { name: G2.name, f: k ? k.f : 0, t: k ? k.t : 0, box: m ? m.box : 0, focus: !!(st.focus[G2.id] && st.focus[G2.id].active) };
        })
      };
    }

    function report() {
      return {
        stage: st.stage, totalStages: N, step: st.step, expert: st.expert,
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
      newSitting: function () { sitting = 0; replayed = false; },
      sitting: function () { return sitting; },
      fluentReady: fluentReady, save: save, load: load
    };
  }

  /* ---------- Standalone Knowledge Deck (optional for non-ladder games like Planets, Countries, Flags) ----------
     Uses the exact same Leitner spaced repetition (1d -> 3d -> 7d -> 21d -> 60d), Behavioural Momentum,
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
      if (!c) c = st.cards[itemId] = { box: 0, due: '', t: 0, f: 0, recent: [], days: [], firstAt: '', knownAt: '', masteredAt: '' };
      return c;
    }

    function next() {
      if (sitting >= R.sitting) return { card: 'end' };
      var dNow = today();
      var pool = ITEMS.filter(function (it) { return it.id !== st.lastId; });
      if (!pool.length) pool = ITEMS.slice();

      // Behavioural momentum: if last item was missed, give a confident known card if available
      if (needEasy) {
        needEasy = false;
        var easy = pool.filter(function (it) { var c = st.cards[it.id]; return c && c.box >= 2; });
        if (easy.length) {
          var chosenEasy = easy[Math.floor(rand() * easy.length)];
          st.lastId = chosenEasy.id;
          return { item: chosenEasy, momentum: true };
        }
      }

      // 1. Due cards (box >= 1 and due <= today), lowest box first
      var due = pool.filter(function (it) { var c = st.cards[it.id]; return c && c.box >= 1 && (!c.due || c.due <= dNow); });
      if (due.length) {
        due.sort(function (a, b) { return (st.cards[a.id].box || 0) - (st.cards[b.id].box || 0); });
        var chosenDue = due[Math.floor(rand() * Math.min(2, due.length))];
        st.lastId = chosenDue.id;
        return { item: chosenDue, review: true };
      }

      // 2. Introduce unseen items in gentle small batches (introBatch at a time)
      var unseen = pool.filter(function (it) { return !st.cards[it.id] || st.cards[it.id].t === 0; });
      if (unseen.length) {
        var batch = unseen.slice(0, R.introBatch);
        var chosenNew = batch[Math.floor(rand() * batch.length)];
        st.lastId = chosenNew.id;
        return { item: chosenNew, fresh: true };
      }

      // 3. Otherwise pick lowest-box card for steady maintenance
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

  var api = { version: 3, create: create, createDeck: createDeck, RULES: RULES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.Ladder = api;
})(typeof window !== 'undefined' ? window : null);
