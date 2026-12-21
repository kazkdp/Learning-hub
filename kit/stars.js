/* Learning Hub – stars.js: one balanced star system for every page and game.

   Add it to any page with one line (it works from any folder, and on other
   websites in practice mode):
     <script src="https://kazkdp.github.io/Learning-hub/kit/stars.js"></script>

   A game then only ever calls:
     Stars.win('Skill name', meta)       right on the first go -> effort points -> stars!
     Stars.miss('Skill name', meta)      not right first go -> no star (grown-ups see what is hard)
     Stars.win('Skill name', 'id', meta) the same for a question from a fixed list: pays once a day
     Stars.done(meta)                    end of a sitting or story -> completion bonus + "well done"
     Stars.save(data), Stars.load()      remember the game's level (kept in backups)
     Stars.total()                       the total stars, if a game wants to say it

   Universal Balanced Star Economy:
     Every clean answer earns effort points based on task complexity (100 pts = 1 ⭐):
       - Quick / Pre-KS / EYFS (e.g. 1+1, 2-choice tap):  35–40 pts (~3 clean wins = 1 ⭐)
       - Standard / Y1–Y2 (clocks, sentences, story Qs):  60–75 pts (~3 clean wins = 2 ⭐)
       - Thinking / Y3–Y4 (bar charts, patterns, proofs): 100–115 pts (1 ⭐ each)
       - Deep / Y5–Y9 (multi-step reasoning, algebra):    135–175 pts (1.5 ⭐ each)
     The hub ends at Year 9 (end of Key Stage 3).
     Partial effort stays safely banked in the calm golden charge bar across games and sittings
     so no hard work is ever lost. Finishing a full sitting or story adds a calm completion bonus,
     rewarding persistence even on tough tasks. Impulsive rapid taps earn 0 effort.

   This file does everything else: the bar across the top (Home, section,
   game name, star counter + calm charge bar), the flying star and chime, and
   saving into the hub's shared record (the same one kit.js uses). The star rules
   live here only (RULES / EFFORT_TIERS / BAND_EFFORT below), so changing them
   here rebalances every game across the entire hub.

   On the hub, stars are saved in this browser. Anywhere else (an AI's
   preview, a file opened on the computer, or a page marked
   <html data-stars="practice">) it runs in practice mode: everything works
   and shows, but nothing is saved. Nothing is ever sent anywhere. */
(function () {
  'use strict';

  /* ---------- The universal balanced star rules for the whole site ---------- */
  var RULES = {
    starsPerWin: 1,         // baseline 1 star per 100 effort points
    starCost: 100,          // effort points needed for 1 whole ⭐ (unused pts bank cleanly)
    maxPerMinute: 30,       // more than this in one minute is a bug, not a child: not counted
    sittingGapMinutes: 30,  // after a break this long, a new line starts in the history
    maxVisualStars: 3       // cap simultaneous flying ⭐ so celebrations stay calm
    // A question with an id – Stars.win('Skill', 'id') – pays at most once a day.
  };

  var EFFORT_TIERS = {
    quick: 35,     // Pre-KS / EYFS single tap -> ~3 wins = 1 ⭐
    standard: 65,  // Y1–Y2 structured step -> ~3 wins = 2 ⭐
    thinking: 100, // Y3–Y4 multi-step problem -> 1 ⭐ each
    deep: 150,     // Y5–Y9 complex reasoning -> 1.5 ⭐ each
    mastery: 200   // the hardest single tasks -> 2 ⭐ each (kept for games that pass effort: 'mastery')
  };

  var BAND_EFFORT = {
    'pre-ks': 35,
    'eyfs': 40,
    'y1': 60,
    'y2': 75,
    'y3': 100,
    'y4': 115,
    'y5': 135,
    'y6': 150,
    'y7': 155,
    'y8': 165,
    'y9': 175
  };

  function clampNum(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  /* Pure calculation: how many effort points a single clean answer is worth.
     100 pts = 1 ⭐. Accepts explicit meta.effort (tier name or number), or
     auto-infers from meta.band (UK curriculum band) + mode/hints. */
  function effortFor(meta) {
    var m = meta && typeof meta === 'object' ? meta : {};
    var sup = m.support ? String(m.support).toLowerCase() : '';
    if (m.impulsive || sup === 'assisted') return 0;

    var base = EFFORT_TIERS.standard; // fair default (65 pts) for untagged games
    if (typeof m.effort === 'number' && isFinite(m.effort)) {
      base = clampNum(Math.round(m.effort), 10, 300);
    } else if (typeof m.effort === 'string' && EFFORT_TIERS[m.effort.toLowerCase()] != null) {
      base = EFFORT_TIERS[m.effort.toLowerCase()];
    } else if (m.band && BAND_EFFORT[String(m.band).toLowerCase()] != null) {
      base = BAND_EFFORT[String(m.band).toLowerCase()];
    }

    var mult = 1;
    var mode = m.mode ? String(m.mode).toLowerCase() : '';
    if (mode === 'warm' || mode === 'review' || mode === 'momentum' || mode === 'practice') mult *= 0.85;
    else if (mode === 'challenge' || mode === 'twist') mult *= 1.25;

    var prompted = sup === 'prompted';
    if ((m.hints && Number(m.hints) > 0) || prompted) mult *= 0.75;

    return clampNum(Math.round(base * mult), 20, 300);
  }

  /* Pure calculation: add effort points to banked charge (0..99) -> whole stars + new charge. */
  function applyEffort(currentCharge, addedEffort) {
    var bank = clampNum(Math.round(Number(currentCharge) || 0), 0, RULES.starCost - 1);
    var add = Math.max(0, Math.round(Number(addedEffort) || 0));
    var totalPts = bank + add;
    var stars = Math.floor(totalPts / RULES.starCost);
    var charge = totalPts % RULES.starCost;
    return { stars: stars, charge: charge, added: add };
  }

  /* Pure calculation: completion bonus when finishing a sitting or story.
     Rewards persistence & sticking with a full task, scaled to task weight.
     Never penalises a child whose Sensory Profile sets sittingLength to 5 or 8:
     finishing 100% of their configured sitting earns the full completion bonus. */
  function sittingBonus(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    if (o.bonus === false) return 0;
    var tried = Math.max(0, Math.round(Number(o.tried) || 0));
    var avgEffort = Number(o.avgEffort) || EFFORT_TIERS.standard;
    var kind = o.kind ? String(o.kind).toLowerCase() : 'sitting';

    if (kind === 'story') {
      if (tried < 1) return 0;
      return tried >= 6 ? 150 : 100;
    }

    var rawTarget = o.targetSitting != null ? o.targetSitting
      : (o.sittingLength != null ? o.sittingLength
      : (o.sensory && o.sensory.sittingLength != null ? o.sensory.sittingLength
      : (o.settings && o.settings.sensory && o.settings.sensory.sittingLength != null ? o.settings.sensory.sittingLength : 10)));
    var targetSitting = Number(rawTarget);
    if (!isFinite(targetSitting) || targetSitting <= 0) targetSitting = 10;
    targetSitting = clampNum(Math.round(targetSitting), 4, 20);

    if (tried < 4) return 0;

    var fullThreshold = Math.min(8, targetSitting);
    if (o.fullSitting === true || tried >= fullThreshold) {
      if (avgEffort >= 135) return 150;
      if (avgEffort >= 55) return 100;
      return 50;
    }
    return avgEffort >= 55 ? 50 : 35;
  }

  // Node/CommonJS export for deterministic unit testing without a DOM.
  if (typeof window === 'undefined') {
    if (typeof module !== 'undefined' && module.exports) {
      module.exports = {
        RULES: RULES,
        EFFORT_TIERS: EFFORT_TIERS,
        BAND_EFFORT: BAND_EFFORT,
        effortFor: effortFor,
        applyEffort: applyEffort,
        sittingBonus: sittingBonus
      };
    }
    return;
  }

  // Loaded twice in a browser? Keep the first one.
  if (window.Stars && window.Stars.__hub) return;

  var HUB = 'https://kazkdp.github.io/Learning-hub/';
  var STORE_KEY = 'learninghub:v1';   // shared with kit.js, same format
  var MAX_RESULTS = 1500;             // same as kit.js: older sittings go into the bank (their stars are kept)
  var KEEP_ITEMS = 600;               // same as kit.js: only the newest sittings keep question-by-question detail
  var TEST_KEY = 'learninghub:testing';   // same as kit.js: when "testing on this device" ends
  var MAX_ITEMS = 300;                // questions kept per sitting
  var BAR_HEIGHT = 56;

  /* ---------- Where am I? ---------- */
  function findScript() {
    var s = document.currentScript;
    if (s && /stars\.js/i.test(s.src || '')) return s;
    var all = document.getElementsByTagName('script');
    for (var i = all.length - 1; i >= 0; i--) {
      if (/\/kit\/stars\.js([?#]|$)/i.test(all[i].src || '')) return all[i];
    }
    return null;
  }
  var me = findScript();
  var root = HUB;   // the hub's top folder, worked out from where this file came from
  try { if (me && me.src) root = new URL('../', me.src).href; } catch (e) { root = HUB; }

  var here = String(location.href).split('#')[0].split('?')[0];
  var onHub = /^https?:/i.test(here) && here.indexOf(root) === 0;
  var practice = !onHub || document.documentElement.getAttribute('data-stars') === 'practice';

  // The page's name in the saved record, e.g. "maths/flags.html" – the same as its line in list.txt.
  var baseActivity = 'practice';
  if (onHub) {
    baseActivity = here.slice(root.length);
    try { baseActivity = decodeURI(baseActivity); } catch (e) {}
    if (!baseActivity || /\/$/.test(baseActivity)) baseActivity += 'index.html';
    else if (!/\.[a-z0-9]+$/i.test(baseActivity)) baseActivity += '.html';
  }
  // Apps with chapters (e.g. science/human-body.html?ch=outside, with <html data-chapter-param="ch">) keep
  // each chapter as its own activity, "science/human-body/outside.html", with its own ladder, record and report.
  // kit/kit.js activity() does the same, and kit/curriculum.js registers each chapter (with an href back).
  var pageActivity = baseActivity;
  try {
    var chParam = onHub ? document.documentElement.getAttribute('data-chapter-param') : '';
    var chVal = chParam ? (new URLSearchParams(location.search).get(chParam) || '').toLowerCase().replace(/[^a-z0-9-]/g, '') : '';
    if (chVal && /\.html$/.test(baseActivity)) baseActivity = baseActivity.replace(/\.html$/, '') + '/' + chVal + '.html';
  } catch (e) {}
  // Multi-item player pages (e.g. story-time/story.html?s=room-on-the-broom) keep their ?s= key so
  // each book tile in list.txt shows its own stars, while analytics rolls up cleanly under baseActivity.
  var activity = baseActivity;
  try {
    var qParam = document.documentElement.getAttribute('data-stars-query') || (baseActivity === 'story-time/story.html' ? 's' : '');
    if (onHub && qParam) {
      var qVal = (new URLSearchParams(location.search).get(qParam) || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
      if (qVal) activity = baseActivity + '?' + qParam + '=' + qVal;
    }
  } catch (e) {}
  var progressKey = 'progress:' + baseActivity;
  var folder = (/^([^\/]+)\//.exec(baseActivity) || [])[1] || '';

  /* ---------- The saved record (delegated to window.Store on hub pages; lightweight fallback standalone) ---------- */
  function hubStore() {
    return (!practice && window.Store && typeof window.Store.transact === 'function') ? window.Store : null;
  }
  var testing = false;
  if (onHub && !practice) {
    var stBoot = hubStore();
    if (stBoot) testing = stBoot.isTesting();
    else { try { testing = (Number(window.localStorage.getItem(TEST_KEY)) || 0) > Date.now(); } catch (e) {} }
  }
  var storageOk = !practice && !testing;
  var memory = null;   // used in standalone practice/testing mode, or if the browser won't let us save
  if (testing && !hubStore()) {
    try { memory = tidy(JSON.parse(window.localStorage.getItem(STORE_KEY))); } catch (e) { memory = null; }
  }

  function emptyStore() { return { v: 1, results: [], settings: {} }; }
  function tidy(d) {
    if (!d || typeof d !== 'object') return emptyStore();
    if (!Array.isArray(d.results)) d.results = [];
    if (!d.settings || typeof d.settings !== 'object') d.settings = {};
    return d;
  }
  function readStore() {
    var st = hubStore();
    if (st) return st.read();
    if (storageOk) {
      var raw = null;
      try { raw = window.localStorage.getItem(STORE_KEY); } catch (e) { storageOk = false; }
      if (storageOk) {
        try { return tidy(JSON.parse(raw)); } catch (e2) { return emptyStore(); }
      }
    }
    return memory || (memory = emptyStore());
  }
  function writeStore(d) {
    var st = hubStore();
    if (st) return st.write(d);
    compact(d);
    if (storageOk) {
      try { window.localStorage.setItem(STORE_KEY, JSON.stringify(d)); return true; } catch (e) {
        try { window.localStorage.setItem(STORE_KEY, JSON.stringify(compact(d, true))); return true; } catch (e2) { storageOk = false; }
      }
    }
    memory = d;
    return false;
  }

  /* Lightweight standalone fallback compaction/bank (used only when kit/store.js is absent, e.g. external previews). */
  function bankOne(bank, r) {
    if (!r || !r.activity) return;
    var a = bank[r.activity] || (bank[r.activity] = { sum: 0, best: 0, times: 0, adds: false, title: '', until: '' });
    var score = Number(r.score) || 0;
    a.sum += score;
    a.best = Math.max(a.best, score);
    a.times += 1;
    if (r.adds) a.adds = true;
    if (r.title) a.title = r.title;
    if (String(r.finishedAt || '') > String(a.until || '')) a.until = String(r.finishedAt);
  }
  function banked(bank, r) {
    var b = bank && r && bank[r.activity];
    return !!(b && b.until && String(r.finishedAt || '') <= String(b.until));
  }
  function compact(d, hard) {
    var extra = d.results.length - MAX_RESULTS;
    if (extra > 0) {
      var bank = d.settings['stars:bank'];
      if (!bank || typeof bank !== 'object') bank = d.settings['stars:bank'] = {};
      d.results.sort(function (a, b) { return String((a && a.finishedAt) || '').localeCompare(String((b && b.finishedAt) || '')); });
      d.results.slice(0, extra).forEach(function (r) { bankOne(bank, r); });
      d.results = d.results.slice(extra);
    }
    var keep = hard ? 100 : KEEP_ITEMS;
    for (var i = 0; i < d.results.length - keep; i++) {
      if (d.results[i] && d.results[i].items) delete d.results[i].items;
    }
    return d;
  }

  function starTotal(d) {
    var st = hubStore();
    if (st) return st.starSummary(d.results, d).total;
    var acts = {}, bank = d.settings['stars:bank'] || {};
    Object.keys(bank).forEach(function (k) {
      var b = bank[k] || {};
      acts[k] = { best: Number(b.best) || 0, sum: Number(b.sum) || 0, adds: !!b.adds };
    });
    d.results.forEach(function (r) {
      if (!r || !r.activity || banked(bank, r)) return;
      var a = acts[r.activity] || (acts[r.activity] = { best: 0, sum: 0, adds: false });
      var score = Number(r.score) || 0;
      a.best = Math.max(a.best, score);
      a.sum += score;
      if (r.adds) a.adds = true;
    });
    var total = 0;
    Object.keys(acts).forEach(function (k) { total += acts[k].adds ? acts[k].sum : acts[k].best; });
    return total;
  }
  function total() { return starTotal(readStore()); }
  function currentCharge(d) {
    var store = d || readStore();
    return clampNum(Math.round(Number(store.settings['stars:effort']) || 0), 0, RULES.starCost - 1);
  }

  /* ---------- The page's name and section (from list.txt) ---------- */
  function words(name) {
    return String(name || '').replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim()
      .replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
  }
  var info = {
    ready: false,
    title: '',
    section: practice ? 'Practice' : (words(folder) || 'Games'),
    sectionLink: folder ? folder + '/' : '',
    sectionEmoji: ''
  };
  function pageTitle() {
    var t = String(document.title || '').replace(/\s*[–—|-]\s*(Learning Hub|Story Time)\s*$/i, '').trim();
    return info.title || t || words(baseActivity.split('/').pop()) || 'Game';
  }

  function parseList(text) {
    var sections = [], items = [];
    String(text || '').split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim(), p;
      if (!line || line.charAt(0) === '#') return;
      if (line.charAt(0) === '@') {
        p = line.slice(1).split('|').map(function (x) { return x.trim(); });
        if (p[0]) sections.push({ name: p[0], emoji: p[1] || '', link: p[3] || '' });
        return;
      }
      p = line.split('|').map(function (x) { return x.trim(); });
      if (p.length >= 4 && p[0] && p[2] && p[3]) items.push({ section: p[0], title: p[2], page: p[3] });
    });
    return { sections: sections, items: items };
  }

  function loadInfo() {
    if (practice || !window.fetch) return;
    fetch(root + 'list.txt', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (text) {
        var list = parseList(text), item = null, sec = null, i;
        for (i = 0; i < list.items.length && !item; i++) {
          if (list.items[i].page === activity) item = list.items[i];
        }
        for (i = 0; i < list.items.length && !item; i++) {
          if (list.items[i].page.split(/[?#]/)[0] === baseActivity) item = list.items[i];
        }
        for (i = 0; i < list.items.length && !item; i++) {
          if (list.items[i].page.split(/[?#]/)[0] === pageActivity) item = list.items[i];
        }
        if (item) { info.title = item.title; info.section = item.section; }
        for (i = 0; i < list.sections.length && !sec; i++) {
          var s = list.sections[i];
          if (item ? s.name === item.section : (folder && s.link === folder + '/')) sec = s;
        }
        if (sec) { info.section = sec.name; info.sectionLink = sec.link; info.sectionEmoji = sec.emoji; }
        info.ready = true;
        if (session && session.tried) commit();   // put the right names on this sitting's line
        drawBar();
      })
      .catch(function () { info.ready = true; drawBar(); });
  }

  /* ---------- Sittings: one line in the history per sitting ---------- */
  var session = null;
  var recentWins = [];
  var lastAwardInfo = { accepted: false, effort: 0, stars: 0, charge: 0 };

  function sittingFor(now) {
    if (!session || now - session.lastAt > RULES.sittingGapMinutes * 60000) {
      session = {
        id: now.toString(36) + Math.random().toString(36).slice(2, 7),
        startedAt: new Date(now).toISOString(),
        stars: 0, tried: 0, cleanTried: 0, effortSum: 0, effortCount: 0,
        items: [], lastAt: now
      };
    }
    session.lastAt = now;
    return session;
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  // Counts every question tried in this game; backups keep the copy with the bigger number.
  function bumpRounds(d) {
    var p = d.settings[progressKey];
    if (!p || typeof p !== 'object') p = d.settings[progressKey] = { by: 'stars.js', rounds: 0 };
    p.rounds = (Number(p.rounds) || 0) + 1;
  }

  function upsertSitting(d) {
    var s = session;
    if (!s) return;
    var result = {
      finishedAt: new Date().toISOString(),
      activity: activity, section: info.section, title: pageTitle(),
      kind: 'game', adds: true, by: 'stars.js',
      session: s.id, startedAt: s.startedAt,
      score: s.stars, total: s.tried, rounds: s.tried,
      items: s.items.slice()
    };
    var p = d.settings[progressKey];
    if (p && p.level != null) result.level = p.level;
    var at = -1;
    for (var i = d.results.length - 1; i >= 0; i--) {
      var r = d.results[i];
      if (r && r.activity === activity && r.session === s.id) { at = i; break; }
    }
    if (at >= 0) d.results[at] = result; else d.results.push(result);
  }

  // Saves this sitting's line (replacing the earlier copy), after any other change.
  function commit(change) {
    var st = hubStore();
    if (st) {
      return st.transact(function (d) {
        if (change) change(d);
        upsertSitting(d);
      });
    }
    var d = readStore();
    if (change) change(d);
    upsertSitting(d);
    writeStore(d);
    return d;
  }

  function cleanMeta(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var out = {};
    if (raw.stageId) out.stageId = String(raw.stageId).slice(0, 40);
    if (raw.step != null && isFinite(Number(raw.step))) out.step = Number(raw.step);
    if (raw.band) out.band = String(raw.band).slice(0, 20);
    if (raw.skillTag) {
      var stg = String(raw.skillTag).trim().toLowerCase().slice(0, 24);
      if (stg) out.skillTag = stg;
    }
    if (raw.mode) out.mode = String(raw.mode).slice(0, 24);
    if (raw.branch) out.branch = String(raw.branch).slice(0, 40);
    if (raw.effort != null) {
      if (typeof raw.effort === 'number' && isFinite(raw.effort)) out.effort = clampNum(Math.round(raw.effort), 10, 300);
      else if (typeof raw.effort === 'string' && EFFORT_TIERS[raw.effort.toLowerCase()] != null) out.effort = raw.effort.toLowerCase();
    }
    if (raw.ms != null && isFinite(Number(raw.ms)) && Number(raw.ms) > 0 && Number(raw.ms) < 30000) out.ms = Math.round(Number(raw.ms));
    if (raw.hints != null && Number(raw.hints) > 0) out.hints = Math.min(20, Math.round(Number(raw.hints)));
    if (raw.errorType) out.errorType = String(raw.errorType).slice(0, 60);
    if (raw.prompt) out.prompt = String(raw.prompt).slice(0, 120);
    if (raw.support) {
      var sup = String(raw.support).toLowerCase();
      if (sup === 'none' || sup === 'prompted' || sup === 'assisted') out.support = sup;
    }
    if (raw.impulsive) out.impulsive = true;
    return Object.keys(out).length ? out : null;
  }

  function weekMondayIso() {
    var d = new Date();
    var u = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = u.getUTCDay() || 7;
    u.setUTCDate(u.getUTCDate() - day + 1);
    return u.toISOString().slice(0, 10);
  }

  // Permanent compact rollup per activity (uses baseActivity so multi-story players roll up together).
  function updateAnalytics(d, item) {
    var rootMap = d.settings['analytics:v1'];
    if (!rootMap || typeof rootMap !== 'object') rootMap = d.settings['analytics:v1'] = {};
    var a = rootMap[baseActivity];
    if (!a || typeof a !== 'object') a = rootMap[baseActivity] = { days: [], weekly: {}, skills: {}, bands: {}, errors: [] };
    if (!Array.isArray(a.days)) a.days = [];
    if (!a.weekly || typeof a.weekly !== 'object') a.weekly = {};
    if (!a.skills || typeof a.skills !== 'object') a.skills = {};
    if (!a.bands || typeof a.bands !== 'object') a.bands = {};
    if (!Array.isArray(a.errors)) a.errors = [];

    var day = today();
    if (a.days[a.days.length - 1] !== day) {
      a.days.push(day);
      while (a.days.length > 365) a.days.shift();
    }

    var wk = weekMondayIso();
    var w = a.weekly[wk] || (a.weekly[wk] = { t: 0, f: 0, imp: 0 });
    var sk = a.skills[item.type] || (a.skills[item.type] = { t: 0, f: 0, recent: [], hints: 0, imp: 0, msSum: 0, msCount: 0 });
    if (!Array.isArray(sk.recent)) sk.recent = [];

    var isSupported = item.support === 'prompted' || item.support === 'assisted';
    if (item.impulsive) {
      w.imp = (w.imp || 0) + 1;
      sk.imp = (sk.imp || 0) + 1;
    } else if (isSupported) {
      w.prompted = (w.prompted || 0) + 1;
      sk.prompted = (sk.prompted || 0) + 1;
    } else {
      w.t = (w.t || 0) + 1;
      sk.t = (sk.t || 0) + 1;
      if (item.firstTry) {
        w.f = (w.f || 0) + 1;
        sk.f = (sk.f || 0) + 1;
      }
      sk.recent.push(item.firstTry ? 1 : 0);
      while (sk.recent.length > 20) sk.recent.shift();
      if (item.hints) sk.hints = (sk.hints || 0) + item.hints;
      if (item.ms) { sk.msSum = (sk.msSum || 0) + item.ms; sk.msCount = (sk.msCount || 0) + 1; }
    }

    var bandKey = item.band ? String(item.band).trim().toLowerCase() : '';
    if (bandKey && BAND_EFFORT[bandKey] != null) {
      var b = a.bands[bandKey] || (a.bands[bandKey] = { t: 0, f: 0, recent: [], imp: 0, prompted: 0 });
      if (!Array.isArray(b.recent)) b.recent = [];
      if (item.impulsive) {
        b.imp = (b.imp || 0) + 1;
      } else if (isSupported) {
        b.prompted = (b.prompted || 0) + 1;
      } else {
        b.t = (b.t || 0) + 1;
        if (item.firstTry) b.f = (b.f || 0) + 1;
        b.recent.push(item.firstTry ? 1 : 0);
        while (b.recent.length > 20) b.recent.shift();
      }
    }

    if (!item.firstTry && !item.impulsive && !isSupported && (item.errorType || item.prompt)) {
      a.errors.push({
        at: new Date().toISOString(),
        skill: item.type,
        stageId: item.stageId || '',
        errorType: item.errorType || '',
        prompt: item.prompt || ''
      });
      while (a.errors.length > 25) a.errors.shift();
    }

    // Auto-capture each non-ladder activity's starting point (ladder games own their settled baseline)
    var base = d.settings['baseline:v1'];
    if (!base || typeof base !== 'object') base = d.settings['baseline:v1'] = { startedAt: day, label: 'Initial starting point', games: {} };
    if (!base.games || typeof base.games !== 'object') base.games = {};
    if (!base.startedAt) base.startedAt = day;
    if (!base.games[baseActivity]) {
      var pNow = d.settings[progressKey];
      var pd = (pNow && pNow.data && typeof pNow.data === 'object') ? pNow.data : pNow;
      var curGame = (window.Curriculum && typeof window.Curriculum.game === 'function') ? window.Curriculum.game(baseActivity) : null;
      var isLadder = !!(curGame && curGame.kind === 'ladder');
      if (!(pd && pd.placing === true) && !isLadder) {
        var startStage = pd && Number(pd.level) > 0 ? Number(pd.level) : 1;
        var startSid = pd && pd.sid ? String(pd.sid) : (item.stageId || '');
        base.games[baseActivity] = {
          at: day,
          stage: startStage,
          sid: startSid,
          band: item.band || '',
          masteredCount: 0,
          knownCards: 0,
          accuracyPct: null,
          independence: 'emerging'
        };
      }
    }

    var wks = Object.keys(a.weekly).sort();
    while (wks.length > 16) { delete a.weekly[wks.shift()]; }
  }

  function record(firstTry, skill, id, meta) {
    if (id && typeof id === 'object' && meta === undefined) { meta = id; id = ''; }
    var s = sittingFor(Date.now());
    var name = String(skill == null ? '' : skill).replace(/\s+/g, ' ').trim().slice(0, 60) || 'Other';
    var q = id == null ? '' : String(id).trim().slice(0, 80);
    var item = { type: name, firstTry: firstTry };
    if (q) item.id = q;
    var cm = cleanMeta(meta);
    if (cm) Object.assign(item, cm);
    s.tried++;
    if (!item.impulsive) {
      s.cleanTried++;
      s.effortSum += effortFor(item);
      s.effortCount++;
    }
    s.items.push(item);
    if (s.items.length > MAX_ITEMS) s.items.shift();
    return { s: s, q: q, item: item };
  }

  function claimDailyKey(d, key) {
    var day = today();
    var book = d.settings['stars:paid'];
    if (!book || typeof book !== 'object' || book.day !== day || !book.keys) {
      book = d.settings['stars:paid'] = { day: day, keys: {} };
    }
    if (book.keys[key]) return false;
    book.keys[key] = 1;
    return true;
  }

  /* ---------- Guided Session Runner helpers (Now & Next + Focus Lock) ---------- */
  function cleanAct(path) {
    if (window.HubCore && typeof window.HubCore.cleanActivityKey === 'function') {
      return window.HubCore.cleanActivityKey(path);
    }
    return String(path || '').replace(/^\/+/, '').split(/[?#]/)[0];
  }

  function stepHref(st) {
    if (!st) return 'index.html';
    if (st.href) {
      if (cleanAct(st.activity) === 'story-time/story.html' && cleanAct(st.href) === 'story-time/story.html') {
        return 'story-time/';
      }
      return st.href;
    }
    if (window.HubCore && typeof window.HubCore.hrefForActivity === 'function') {
      return window.HubCore.hrefForActivity(st.activity);
    }
    return cleanAct(st.activity) === 'story-time/story.html' ? 'story-time/' : st.activity;
  }

  function resolvePlanInStore(d) {
    if (!d || !d.settings) return { plan: null, materialised: false };
    var rawToday = d.settings['plan:today'];
    if (window.HubCore && typeof window.HubCore.resolveTodayPlan === 'function') {
      var resolved = window.HubCore.resolveTodayPlan(
        rawToday,
        d.settings['plan:weekly'],
        d.settings['plan:clearedDate']
      );
      var wasMaterialised = !!(resolved && resolved.source === 'weekly' && (!rawToday || rawToday.date !== resolved.date));
      if (wasMaterialised) d.settings['plan:today'] = resolved;
      return { plan: resolved, materialised: wasMaterialised };
    }
    if (rawToday && Array.isArray(rawToday.steps) && rawToday.steps.length &&
        (rawToday.keepUntilDone || !rawToday.date || rawToday.date === today())) {
      return { plan: rawToday, materialised: false };
    }
    return { plan: null, materialised: false };
  }

  function stampPlanStepStart(d) {
    try {
      var res = resolvePlanInStore(d);
      var plan = res.plan;
      if (!plan || !Array.isArray(plan.steps)) return;
      var curKey = cleanAct(baseActivity || activity);
      var changed = false;
      for (var i = 0; i < plan.steps.length; i++) {
        var st = plan.steps[i];
        if (!st || st.done) continue;
        if (cleanAct(st.activity) === curKey) {
          if (!st.startedAt) {
            st.startedAt = new Date().toISOString();
            changed = true;
          }
          break;
        }
        if (plan.lockToPlan) break;
      }
      if (changed) d.settings['plan:today'] = plan;
    } catch (e) {}
  }

  /* ---------- What games call ---------- */
  function win(skill, id, meta) {
    var now = Date.now();
    recentWins = recentWins.filter(function (t) { return now - t < 60000; });
    var r = record(true, skill, id, meta);
    var eligible = !r.item.impulsive && recentWins.length < RULES.maxPerMinute;
    var again = false;
    var awardedStars = 0;
    var earnedEffort = 0;
    var newCharge = 0;

    var d = commit(function (d) {
      bumpRounds(d);
      updateAnalytics(d, r.item);
      stampPlanStepStart(d);
      newCharge = currentCharge(d);
      if (eligible && r.q) {
        if (!claimDailyKey(d, activity + '|' + r.q)) {
          eligible = false;
          again = true;
        }
      }
      if (eligible) {
        earnedEffort = effortFor(r.item);
        var res = applyEffort(newCharge, earnedEffort);
        awardedStars = res.stars;
        newCharge = res.charge;
        d.settings['stars:effort'] = newCharge;
        if (awardedStars > 0) r.s.stars += awardedStars;
      }
    });

    lastAwardInfo = {
      accepted: eligible,
      effort: earnedEffort,
      stars: awardedStars,
      charge: newCharge
    };

    if (eligible) {
      recentWins.push(now);
      if (awardedStars > 0) {
        showWin(starTotal(d), d.settings.sounds !== false, awardedStars, newCharge);
      } else {
        showCharge(newCharge);
      }
    } else if (r.item.impulsive) {
      message('Slow down — take your time to look! 👀');
    } else if (again) {
      message('You already won a star for this one today 👍');
    } else if (window.console) {
      console.warn('stars.js: more than ' + RULES.maxPerMinute + ' wins in a minute, so this one was not counted.');
    }
    return awardedStars > 0;
  }

  function miss(skill, id, meta) {
    var r = record(false, skill, id, meta);
    commit(function (d) {
      bumpRounds(d);
      updateAnalytics(d, r.item);
      stampPlanStepStart(d);
    });
    return false;
  }

  function done(meta) {
    var m = meta && typeof meta === 'object' ? meta : {};
    var s = session;
    if (!s && m.kind !== 'story') return 0;
    var tried = m.tried != null ? Number(m.tried) : (s ? s.cleanTried : 0);
    var avgEffort = s && s.effortCount ? (s.effortSum / s.effortCount) : effortFor(m);
    var dPre = readStore();
    var sensoryLen = Number(dPre.settings && dPre.settings.sensory && dPre.settings.sensory.sittingLength);
    var configuredSitting = (sensoryLen === 5 || sensoryLen === 8 || sensoryLen === 10) ? sensoryLen : 10;
    var targetSitting = m.targetSitting != null ? Number(m.targetSitting) : configuredSitting;
    var bonusPts = sittingBonus({
      kind: m.kind || 'sitting',
      tried: tried,
      avgEffort: avgEffort,
      targetSitting: targetSitting,
      fullSitting: m.fullSitting,
      bonus: m.bonus
    });

    var bonusStars = 0;
    var newCharge = 0;
    var totalNow = 0;
    var soundOn = true;

    if (bonusPts > 0) {
      if (!s) s = sittingFor(Date.now());
      var d = commit(function (d) {
        newCharge = currentCharge(d);
        var canPay = true;
        if (m.storyId) canPay = claimDailyKey(d, 'done|' + activity + '|' + String(m.storyId));
        if (canPay) {
          var res = applyEffort(newCharge, bonusPts);
          bonusStars = res.stars;
          newCharge = res.charge;
          d.settings['stars:effort'] = newCharge;
          if (bonusStars > 0) s.stars += bonusStars;
        }
      });
      totalNow = starTotal(d);
      soundOn = d.settings.sounds !== false;
    } else {
      var d0 = readStore();
      totalNow = starTotal(d0);
      newCharge = currentCharge(d0);
      soundOn = d0.settings.sounds !== false;
    }

    var sittingStars = s ? s.stars : bonusStars;

    // Auto-tick matching Guided Session Runner ("Now & Next") step when a sitting finishes
    var planResult = null;
    var planStepCurrent = null;
    try {
      var cleanCurAct = cleanAct(baseActivity || activity);
      var applyPlanTick = function (pd) {
        var resolved = resolvePlanInStore(pd);
        var plan = resolved.plan;
        if (!plan) return;
        if (window.HubCore && typeof window.HubCore.tickPlanStep === 'function') {
          var res = window.HubCore.tickPlanStep(plan, cleanCurAct, { starsEarned: sittingStars });
          planResult = res;
          if (res.changed || resolved.materialised) {
            pd.settings['plan:today'] = res.plan;
          }
          if (res.changed && !res.stepCompleted && res.plan && Array.isArray(res.plan.steps)) {
            for (var si = 0; si < res.plan.steps.length; si++) {
              var sst = res.plan.steps[si];
              if (sst && !sst.done && cleanAct(sst.activity) === cleanCurAct) {
                planStepCurrent = sst;
                break;
              }
            }
          }
        } else if (Array.isArray(plan.steps) && plan.steps.length) {
          var ticked = false;
          var doneStep = null;
          for (var pi = 0; pi < plan.steps.length; pi++) {
            var pst = plan.steps[pi];
            if (pst && !pst.done && cleanAct(pst.activity) === cleanCurAct) {
              pst.done = true;
              pst.doneUnits = Math.max(1, Number(pst.targetUnits) || 1);
              ticked = true;
              doneStep = pst;
              break;
            }
          }
          if (ticked) {
            var allFinished = plan.steps.every(function (st) { return !!(st && st.done); });
            var nextS = null;
            for (var ni = 0; ni < plan.steps.length; ni++) {
              if (plan.steps[ni] && !plan.steps[ni].done) { nextS = plan.steps[ni]; break; }
            }
            planResult = {
              plan: plan,
              changed: true,
              stepCompleted: true,
              allDone: allFinished,
              completedStep: doneStep,
              nextStep: nextS,
              planStars: Number(plan.starsEarned) || sittingStars
            };
          }
        }
      };

      var stObj = hubStore();
      if (stObj) {
        stObj.transact(applyPlanTick);
      } else {
        var pd = readStore();
        applyPlanTick(pd);
        if (planResult && planResult.changed) writeStore(pd);
      }
    } catch (e) {}

    if (!m.keepSession) session = null;

    if (bonusStars > 0) {
      showWin(totalNow, soundOn, bonusStars, newCharge);
    } else {
      setCount(totalNow);
      setChargeUI(newCharge);
      if (sittingStars && soundOn && !m.quiet) chime(true);
    }

    var isLockedPlan = !!(planResult && planResult.plan && planResult.plan.lockToPlan);
    if (isLockedPlan && planResult.stepCompleted) {
      var doneCount = planResult.plan.steps.filter(function (st) { return st && st.done; }).length;
      var totalSteps = planResult.plan.steps.length;
      if (planResult.allDone) {
        showPlanOverlay({
          mode: 'allDone',
          totalSteps: totalSteps,
          planStars: planResult.planStars || sittingStars
        });
      } else if (planResult.nextStep) {
        showPlanOverlay({
          mode: 'handoff',
          doneCount: doneCount,
          totalSteps: totalSteps,
          completedStep: planResult.completedStep,
          nextStep: planResult.nextStep
        });
      }
    } else if (!m.quiet) {
      if (isLockedPlan && planResult.changed && !planResult.stepCompleted && planStepCurrent) {
        message('✓ ' + planStepCurrent.doneUnits + ' of ' + planStepCurrent.targetUnits + ' done for ' + planStepCurrent.title + ' — tap Keep going for the next one!', 4800);
      } else if (planResult && planResult.stepCompleted && planResult.allDone) {
        message('🌟 Today\'s Now & Next plan is all done! ' + totalNow + ' stars altogether!', 4800);
      } else if (planResult && planResult.stepCompleted) {
        message('✓ Step done on your Now & Next plan! ' + totalNow + ' stars altogether!', 4500);
      } else if (planResult && planResult.changed && planStepCurrent) {
        message('✓ ' + planStepCurrent.doneUnits + ' of ' + planStepCurrent.targetUnits + ' done for ' + planStepCurrent.title + '!', 4500);
      } else if (m.kind === 'story' && bonusStars > 0) {
        message('🌟 Story finished! +' + bonusStars + (bonusStars === 1 ? ' bonus star' : ' bonus stars') + '. ' + totalNow + ' altogether!', 4200);
      } else if (sittingStars > 0) {
        message('🎉 Well done! ' + sittingStars + (sittingStars === 1 ? ' star' : ' stars') + ' this time. ' + totalNow + ' altogether!', 4500);
      } else {
        message('Well done for practising! 💪', 4200);
      }
    }
    return bonusStars;
  }

  function save(data) {
    var copy = data === undefined ? null : JSON.parse(JSON.stringify(data));
    function applySave(d) {
      var old = d.settings[progressKey];
      var p = {
        by: 'stars.js',
        rounds: old && typeof old === 'object' ? Number(old.rounds) || 0 : 0,
        savedAt: new Date().toISOString(),
        data: copy
      };
      if (copy && typeof copy === 'object') {
        if (copy.level != null && copy.level !== '' && isFinite(Number(copy.level))) p.level = Number(copy.level);
        if (typeof copy.label === 'string' && copy.label.trim()) p.label = copy.label.trim().slice(0, 60);
        if (copy.expert) p.expert = true;
      }
      d.settings[progressKey] = p;
    }
    var st = hubStore();
    if (st) {
      st.transact(applySave);
    } else {
      var d = readStore();
      applySave(d);
      writeStore(d);
    }
    return true;
  }

  function load() {
    var p = readStore().settings[progressKey];
    if (!p || typeof p !== 'object' || p.by !== 'stars.js' || p.data == null) return null;
    return JSON.parse(JSON.stringify(p.data));
  }

  /* ---------- The bar, the calm star-charge bar, flying stars and messages ---------- */
  var ui = { bar: null, starBtn: null, count: null, chargeTrack: null, chargeFill: null,
    section: null, title: null, fx: null, live: null,
    topbar: null, shown: 0, target: 0, toast: null, toastTimer: 0 };
  var lastPoint = null;   // where the last tap was, so the star flies from there
  document.addEventListener('pointerdown', function (e) {
    lastPoint = { x: e.clientX, y: e.clientY, t: Date.now() };
  }, true);

  var FONT = '"Quicksand",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var BAR_CSS =
    ':host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}' +
    '.bar,.row{display:flex;align-items:center;gap:8px;font:700 16px/1.2 ' + FONT + ';color:#1f2937}' +
    '.bar{position:fixed;top:0;left:0;right:0;height:' + BAR_HEIGHT + 'px;padding:0 12px;background:#fff;' +
      'border-bottom:2px solid #edf2f7;box-shadow:0 6px 20px rgba(31,41,55,.08)}' +
    '.row{display:inline-flex}' +
    '.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:none;height:42px;' +
      'padding:0 14px;border-radius:14px;border:2px solid transparent;font:inherit;text-decoration:none;' +
      'white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.btn:focus-visible{outline:4px solid #4c8bf5;outline-offset:2px}' +
    '.home{background:#eaf4ed;color:#1b4332;border-color:#c7e6d2}.home:hover{background:#dcefe3}' +
    '.section{background:#f4f7fa;color:#586776;border-color:#dbe4ea}.section:hover{background:#e9eff4;color:#1f2937}' +
    '.title{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' +
      'color:#2d6a4f;font-size:19px;padding-left:4px}' +
    '.chip{flex:none;font-size:13px;color:#586776;background:#f4f7fa;border:1px dashed #b8c6d2;' +
      'border-radius:999px;padding:4px 10px;white-space:nowrap}' +
    '.chip.testing{color:#7c2d12;background:#ffedd5;border:2px dashed #fb923c}' +
    '.stars{position:relative;overflow:hidden;background:#fff6d6;color:#6b4a00;border-color:#ffd666;font-size:18px}' +
    '.stars:hover{background:#ffefb3}' +
    '.count{font-variant-numeric:tabular-nums}' +
    '.charge{position:absolute;left:6px;right:6px;bottom:3px;height:4px;border-radius:999px;background:rgba(178,107,0,.16);overflow:hidden;opacity:0;transition:opacity .25s ease}' +
    '.charge.on{opacity:1}' +
    '.charge-fill{display:block;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#f59e0b,#eab308);transition:width .4s ease}' +
    '.pop{animation:pop .5s ease}@keyframes pop{0%{transform:scale(1)}35%{transform:scale(1.26)}100%{transform:scale(1)}}' +
    '.glow{animation:glow .45s ease}@keyframes glow{0%{box-shadow:0 0 0 0 rgba(245,158,11,.45)}50%{box-shadow:0 0 0 6px rgba(245,158,11,.25)}100%{box-shadow:0 0 0 0 rgba(245,158,11,0)}}' +
    '@media (max-width:600px){.bar{gap:6px;padding:0 8px}.label{display:none}.btn{padding:0 11px}.title{font-size:17px}}' +
    '@media (prefers-reduced-motion:reduce){.pop,.glow{animation:none}.charge,.charge-fill{transition:none}}';
  var FX_CSS =
    ':host{all:initial}*{box-sizing:border-box}' +
    '.fly{position:fixed;font-size:34px;line-height:1;pointer-events:none;will-change:transform,opacity;' +
      'filter:drop-shadow(0 2px 6px rgba(178,107,0,.4))}' +
    '.spark{position:fixed;font-size:20px;line-height:1;pointer-events:none;will-change:transform,opacity;' +
      'filter:drop-shadow(0 1px 4px rgba(245,158,11,.45))}' +
    '.toast{position:fixed;left:50%;transform:translate(-50%,-10px);opacity:0;transition:opacity .25s ease,transform .25s ease;' +
      'max-width:min(92vw,520px);background:#fff6d6;color:#6b4a00;border:2px solid #ffd666;border-radius:16px;' +
      'padding:10px 18px;font:700 17px/1.35 ' + FONT + ';text-align:center;box-shadow:0 8px 24px rgba(31,41,55,.14)}' +
    '.toast.show{opacity:1;transform:translate(-50%,0)}' +
    '.plan-veil{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;' +
      'background:rgba(247,244,238,.94);backdrop-filter:blur(4px);pointer-events:auto;font-family:' + FONT + ';color:#1d352b}' +
    '.plan-card{width:100%;max-width:460px;background:#ffffff;border:2px solid #d9e4dc;border-radius:24px;' +
      'padding:28px 24px;text-align:center;box-shadow:0 18px 42px rgba(29,53,43,.12)}' +
    '.plan-card.is-all-done{border-color:#e8c768;background:#fffdf6}' +
    '.plan-kicker{display:inline-block;margin:0 0 10px;padding:5px 12px;border-radius:999px;background:#eaf4ed;' +
      'color:#1b4332;font:700 14px/1.2 ' + FONT + ';letter-spacing:.02em}' +
    '.plan-card.is-all-done .plan-kicker{background:#fff3c4;color:#6b4a00}' +
    '.plan-title{margin:0 0 10px;font:700 26px/1.25 ' + FONT + ';color:#1d352b}' +
    '.plan-body{margin:0 0 22px;font:600 17px/1.45 ' + FONT + ';color:#475c53}' +
    '.plan-next-pill{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin:0 0 22px;' +
      'padding:10px 18px;border-radius:16px;background:#f2f8f4;border:2px solid #cde5d5;font:700 18px/1.3 ' + FONT + ';color:#1b4332}' +
    '.plan-actions{display:flex;flex-direction:column;gap:12px;align-items:center}' +
    '.plan-primary{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:58px;' +
      'padding:14px 22px;border-radius:16px;background:#2e6f56;color:#ffffff;text-decoration:none;border:2px solid #245a45;' +
      'font:700 19px/1.2 ' + FONT + ';cursor:pointer;box-shadow:0 6px 16px rgba(46,111,86,.22)}' +
    '.plan-primary:hover{background:#245a45}' +
    '.plan-primary:focus-visible,.plan-secondary:focus-visible{outline:4px solid #4c8bf5;outline-offset:3px}' +
    '.plan-secondary{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:8px 16px;' +
      'border-radius:12px;color:#475c53;text-decoration:none;font:700 15px/1.2 ' + FONT + ';background:transparent}' +
    '.plan-secondary:hover{background:#edf3ef;color:#1d352b}' +
    '.sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}' +
    '@media (max-width:480px){.plan-card{padding:24px 18px}.plan-title{font-size:22px}.plan-primary{font-size:17px}}' +
    '@media (prefers-reduced-motion:reduce){.toast{transition:none}}';

  function make(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function setLink(a, path) {
    a.href = /^https?:/i.test(path) ? path : root + path;
    if (practice) { a.target = '_blank'; a.rel = 'noopener'; }
  }
  function reducedMotion() {
    try {
      if (document.documentElement && document.documentElement.getAttribute('data-calm') === '1') return true;
      var s = readStore().settings && readStore().settings.sensory;
      if (s && s.calmVisuals) return true;
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) { return false; }
  }

  function addFont() {
    if (document.querySelector('link[href*="family=Quicksand"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Quicksand:wght@600;700&display=swap';
    (document.head || document.documentElement).appendChild(l);
  }

  // The bar sits outside <body> (or inside an existing hub topbar / [data-stars-slot]).
  function buildUI() {
    if (ui.fx || !document.body || !Element.prototype.attachShadow) return;
    var html = document.documentElement;
    addFont();

    var fxHost = document.createElement('lh-stars-fx');
    fxHost.setAttribute('style', 'all:initial;position:fixed;top:0;left:0;right:0;bottom:0;pointer-events:none;z-index:2147483001;');
    ui.fx = fxHost.attachShadow({ mode: 'open' });
    ui.fx.appendChild(make('style', null, FX_CSS));
    ui.live = make('div', 'sr');
    ui.live.setAttribute('aria-live', 'polite');
    ui.fx.appendChild(ui.live);

    var host = document.createElement('lh-stars');
    var slot = document.querySelector('[data-stars-slot]');
    var homeBtn = document.querySelector('.topbar .btn-home');
    ui.topbar = slot ? (slot.closest('header') || slot) : (homeBtn ? homeBtn.closest('.topbar') : null);
    var shadow;
    if (slot || ui.topbar) {
      // A hub page that already has its own top bar: just add the star button to it.
      host.setAttribute('style', 'all:initial;display:inline-flex;align-items:center;flex:none;');
      shadow = host.attachShadow({ mode: 'open' });
      ui.bar = make('div', 'row');
    } else {
      host.setAttribute('style', 'all:initial;position:fixed;top:0;left:0;width:0;height:0;z-index:2147483000;');
      shadow = host.attachShadow({ mode: 'open' });
      ui.bar = make('div', 'bar');
      var home = make('a', 'btn home');
      home.innerHTML = '<span aria-hidden="true">🏠</span><span class="label">Home</span>';
      home.setAttribute('aria-label', 'Home');
      setLink(home, 'index.html');
      ui.bar.appendChild(home);
      ui.section = make('a', 'btn section');
      ui.section.hidden = true;
      ui.bar.appendChild(ui.section);
      ui.title = make('span', 'title');
      ui.bar.appendChild(ui.title);
    }
    shadow.appendChild(make('style', null, BAR_CSS));
    if (practice || testing) {
      var chip = make('span', 'chip' + (testing ? ' testing' : ''));
      chip.innerHTML = (testing ? '🧪 Testing' : 'Practice') + '<span class="label"> – stars not saved</span>';
      chip.title = testing ? 'Testing is on for this device (My Stars › For grown-ups)' : 'Stars are only saved on the Learning Hub';
      ui.bar.appendChild(chip);
    }
    ui.starBtn = make('a', 'btn stars');
    ui.starBtn.innerHTML = '<span aria-hidden="true">⭐</span><span class="count">0</span>' +
      '<span class="charge" aria-hidden="true"><span class="charge-fill"></span></span>';
    ui.count = ui.starBtn.querySelector('.count');
    ui.chargeTrack = ui.starBtn.querySelector('.charge');
    ui.chargeFill = ui.starBtn.querySelector('.charge-fill');
    setLink(ui.starBtn, 'my-stars.html');
    ui.bar.appendChild(ui.starBtn);
    shadow.appendChild(ui.bar);

    if (slot) { slot.textContent = ''; slot.appendChild(host); }
    else if (ui.topbar) { ui.topbar.appendChild(host); watchBarHeight(ui.topbar); }
    else { html.insertBefore(host, document.body); padBody(); }
    html.insertBefore(fxHost, document.body);
    var d0 = readStore();
    setCount(starTotal(d0));
    setChargeUI(currentCharge(d0));
    drawBar();
    checkFocusLock();
  }

  function clearPlanOverlay() {
    if (ui.planOverlay && ui.planOverlay.parentNode) {
      ui.planOverlay.parentNode.removeChild(ui.planOverlay);
    }
    ui.planOverlay = null;
  }

  function showPlanOverlay(spec) {
    if (!ui.fx) return;
    clearPlanOverlay();
    var veil = make('div', 'plan-veil');
    veil.setAttribute('role', 'dialog');
    veil.setAttribute('aria-modal', 'true');
    veil.setAttribute('data-plan-overlay', spec.mode || 'guided');
    var card = make('div', 'plan-card' + (spec.mode === 'allDone' ? ' is-all-done' : ''));
    var actions = make('div', 'plan-actions');

    if (spec.mode === 'allDone') {
      var n = Math.max(1, Number(spec.totalSteps) || 1);
      var stCount = Math.max(0, Number(spec.planStars) || 0);
      card.appendChild(make('div', 'plan-kicker', 'Today\'s Plan Complete'));
      card.appendChild(make('h2', 'plan-title', '🎉 All done for today!'));
      card.appendChild(make('p', 'plan-body',
        'Well done! You finished all ' + n + (n === 1 ? ' activity' : ' activities') +
        ' and earned ⭐ ' + stCount + (stCount === 1 ? ' star' : ' stars') + '. Free Choice is now open!'));
      var homePrimary = make('a', 'plan-primary', 'Back to Home (Free Choice) →');
      setLink(homePrimary, 'index.html');
      actions.appendChild(homePrimary);
      say('All done for today! You finished all ' + n + ' activities and earned ' + stCount + ' stars.');
    } else if (spec.mode === 'handoff') {
      var doneN = Math.max(1, Number(spec.doneCount) || 1);
      var totN = Math.max(doneN, Number(spec.totalSteps) || doneN);
      var doneTitle = (spec.completedStep && spec.completedStep.title) ? spec.completedStep.title : 'Step';
      var next = spec.nextStep || {};
      var nextTitle = next.title || 'Next activity';
      var nextEmoji = next.emoji || '⭐';
      card.appendChild(make('div', 'plan-kicker', 'Step ' + doneN + ' of ' + totN + ' finished'));
      card.appendChild(make('h2', 'plan-title', '✓ ' + doneTitle + ' done!'));
      card.appendChild(make('div', 'plan-next-pill', 'Next up: ' + nextEmoji + ' ' + nextTitle));
      var nextBtn = make('a', 'plan-primary', 'Start ' + nextTitle + ' →');
      setLink(nextBtn, stepHref(next));
      actions.appendChild(nextBtn);
      var backLink = make('a', 'plan-secondary', '🏠 Today\'s Plan');
      setLink(backLink, 'index.html');
      actions.appendChild(backLink);
      say(doneTitle + ' done! Next up: ' + nextTitle + '.');
    } else if (spec.mode === 'locked') {
      var step = spec.activeStep || {};
      var sIdx = (Number(spec.stepIndex) || 0) + 1;
      var sTot = Math.max(sIdx, Number(spec.totalSteps) || sIdx);
      var aTitle = step.title || 'Next step';
      var aEmoji = step.emoji || '⭐';
      card.appendChild(make('div', 'plan-kicker', 'Today\'s Plan is on'));
      card.appendChild(make('h2', 'plan-title', 'Next up (Step ' + sIdx + ' of ' + sTot + ')'));
      card.appendChild(make('div', 'plan-next-pill', aEmoji + ' ' + aTitle));
      card.appendChild(make('p', 'plan-body', 'Let\'s finish this step first, then Free Choice opens up.'));
      var goBtn = make('a', 'plan-primary', 'Go to ' + aTitle + ' →');
      setLink(goBtn, stepHref(step));
      actions.appendChild(goBtn);
      var planHome = make('a', 'plan-secondary', '🏠 Today\'s Plan');
      setLink(planHome, 'index.html');
      actions.appendChild(planHome);
      say('Today\'s Plan is on. Next up: ' + aTitle + '.');
    }

    card.appendChild(actions);
    veil.appendChild(card);
    ui.fx.appendChild(veil);
    ui.planOverlay = veil;
  }

  function checkFocusLock() {
    if (!onHub || practice) return;
    if (!window.HubCore || typeof window.HubCore.checkPlanAccess !== 'function') return;
    try {
      var activePlan = null;
      var stObj = hubStore();
      if (stObj) {
        stObj.transact(function (d) {
          var resolved = resolvePlanInStore(d);
          activePlan = resolved.plan;
        });
      } else {
        var d0 = readStore();
        var resolved0 = resolvePlanInStore(d0);
        activePlan = resolved0.plan;
        if (resolved0.materialised) writeStore(d0);
      }
      var access = window.HubCore.checkPlanAccess(activePlan, baseActivity);
      if (access && access.locked) {
        showPlanOverlay({
          mode: 'locked',
          activeStep: access.activeStep,
          stepIndex: access.stepIndex,
          totalSteps: access.totalSteps
        });
      } else if (ui.planOverlay && ui.planOverlay.getAttribute('data-plan-overlay') === 'locked') {
        clearPlanOverlay();
      }
    } catch (e) {}
  }

  /* A game's own top bar (kit/topbar.css): keep --bar-h at the bar's bottom edge, so full-screen games and
     cards can sit just below it however tall it is (one line, or two on a narrow phone). */
  function watchBarHeight(bar) {
    function set() {
      try {
        var h = Math.max(0, Math.round(bar.getBoundingClientRect().bottom));
        document.documentElement.style.setProperty('--bar-h', h + 'px');
      } catch (e) {}
    }
    set();
    if (window.ResizeObserver) { try { new ResizeObserver(set).observe(bar); } catch (e) {} }
    window.addEventListener('resize', set);
  }

  function padBody() {
    var b = document.body, cur = 0;
    try { cur = parseFloat(window.getComputedStyle(b).paddingTop) || 0; } catch (e) {}
    b.style.setProperty('padding-top', (cur + BAR_HEIGHT) + 'px', 'important');
    document.documentElement.style.setProperty('--hub-bar', BAR_HEIGHT + 'px');
    document.documentElement.style.setProperty('scroll-padding-top', BAR_HEIGHT + 'px');
  }

  function drawBar() {
    if (!ui.bar) return;
    if (ui.title) ui.title.textContent = pageTitle();
    if (!ui.section) return;
    if (practice || !info.ready || !info.sectionLink) { ui.section.hidden = true; return; }
    ui.section.textContent = '';
    if (info.sectionEmoji) ui.section.appendChild(make('span', null, info.sectionEmoji)).setAttribute('aria-hidden', 'true');
    ui.section.appendChild(make('span', info.sectionEmoji ? 'label' : null, info.section));
    ui.section.setAttribute('aria-label', info.section);
    setLink(ui.section, info.sectionLink);
    ui.section.hidden = false;
  }

  function showCount() {
    if (!ui.count) return;
    ui.count.textContent = ui.shown;
    ui.starBtn.setAttribute('aria-label', ui.shown + (ui.shown === 1 ? ' star' : ' stars') + ' – open My Stars');
  }
  function setCount(t) { ui.shown = ui.target = t; showCount(); }

  function setChargeUI(charge) {
    if (!ui.chargeTrack || !ui.chargeFill) return;
    var pct = clampNum(Math.round((Number(charge) || 0) * 100 / RULES.starCost), 0, 100);
    ui.chargeTrack.classList.toggle('on', pct > 0);
    ui.chargeFill.style.width = pct + '%';
  }

  function say(text) {
    if (!ui.live) return;
    ui.live.textContent = '';
    setTimeout(function () { ui.live.textContent = text; }, 30);
  }

  function starTargetPoint() {
    if (!ui.starBtn) return { x: window.innerWidth - 48, y: 28 };
    var r = ui.starBtn.getBoundingClientRect();
    return r.width && r.bottom > 0 && r.top < window.innerHeight
      ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth - 48, y: 28 };
  }

  function tapOriginPoint() {
    return lastPoint && Date.now() - lastPoint.t < 4000 ? lastPoint : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }

  function landed(step, finalCharge) {
    ui.shown = Math.min(ui.shown + (step || 1), ui.target);
    showCount();
    if (finalCharge != null) setChargeUI(finalCharge);
    if (!ui.starBtn) return;
    ui.starBtn.classList.remove('pop');
    void ui.starBtn.offsetWidth;
    ui.starBtn.classList.add('pop');
  }

  /* Calm visual feedback for partial effort (golden charge bar fills gently, no full chime). */
  function showCharge(newCharge) {
    if (!ui.starBtn) return;
    if (reducedMotion() || !Element.prototype.animate) {
      setChargeUI(newCharge);
      return;
    }
    var to = starTargetPoint();
    var from = tapOriginPoint();
    var sp = make('span', 'spark', '✨');
    sp.style.left = from.x + 'px';
    sp.style.top = from.y + 'px';
    ui.fx.appendChild(sp);
    var finished = false;
    function end() {
      if (finished) return;
      finished = true;
      if (sp.parentNode) sp.parentNode.removeChild(sp);
      setChargeUI(newCharge);
      if (ui.starBtn) {
        ui.starBtn.classList.remove('glow');
        void ui.starBtn.offsetWidth;
        ui.starBtn.classList.add('glow');
      }
    }
    try {
      var anim = sp.animate([
        { transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 },
        { transform: 'translate(-50%,-50%) translate(0,-24px) scale(1.1)', opacity: .9, offset: 0.25 },
        { transform: 'translate(-50%,-50%) translate(' + (to.x - from.x) + 'px,' + (to.y - from.y) + 'px) scale(.6)', opacity: 0.85 }
      ], { duration: 680, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
      anim.onfinish = end;
    } catch (e) { end(); }
    setTimeout(end, 1100);
  }

  function showWin(t, sound, count, finalCharge) {
    var n = Math.max(1, Math.round(Number(count) || 1));
    if (sound) chime(n > 1);
    ui.target = t;
    say((n === 1 ? 'Star won! ' : n + ' stars won! ') + 'You have ' + t + (t === 1 ? ' star.' : ' stars.'));
    if (!ui.count) { ui.shown = t; return; }
    if (reducedMotion() || !Element.prototype.animate) { landed(n, finalCharge); return; }

    var to = starTargetPoint();
    var from = tapOriginPoint();
    var visual = Math.min(n, RULES.maxVisualStars);
    var perVisual = Math.floor(n / visual);
    var rem = n % visual;

    for (var k = 0; k < visual; k++) {
      (function (idx, inc) {
        setTimeout(function () {
          var star = make('span', 'fly', '⭐');
          star.style.left = (from.x + (idx - (visual - 1) / 2) * 18) + 'px';
          star.style.top = from.y + 'px';
          ui.fx.appendChild(star);
          var finished = false;
          function end() {
            if (finished) return;
            finished = true;
            if (star.parentNode) star.parentNode.removeChild(star);
            landed(inc, idx === visual - 1 ? finalCharge : null);
          }
          try {
            var anim = star.animate([
              { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
              { transform: 'translate(-50%,-50%) translate(0,-46px) scale(1.7)', opacity: 1, offset: 0.28 },
              { transform: 'translate(-50%,-50%) translate(' + (to.x - from.x) + 'px,' + (to.y - from.y) + 'px) scale(.65)', opacity: 0.95 }
            ], { duration: 950, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
            anim.onfinish = end;
          } catch (e) { end(); }
          setTimeout(end, 1600);
        }, idx * 160);
      })(k, perVisual + (k === visual - 1 ? rem : 0));
    }
  }

  function message(text, ms) {
    say(text);
    if (!ui.fx) return;
    if (ui.toast && ui.toast.parentNode) ui.toast.parentNode.removeChild(ui.toast);
    clearTimeout(ui.toastTimer);
    var t = make('div', 'toast', text);
    var top = BAR_HEIGHT + 10;
    if (ui.topbar) top = Math.max(10, ui.topbar.getBoundingClientRect().bottom + 10);
    t.style.top = top + 'px';
    ui.fx.appendChild(t);
    ui.toast = t;
    requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('show'); }); });
    ui.toastTimer = setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 400);
    }, ms || 2800);
  }

  /* ---------- Soft chime (same as kit.js; follows the hub's sounds on/off setting) ---------- */
  var audio = null;
  function tone(ctx, freq, start, length) {
    var osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(0.09, ctx.currentTime + start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + length + 0.05);
  }
  function chime(big) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      tone(audio, 659.25, 0, 0.35);
      tone(audio, 880, 0.12, 0.45);
      if (big) tone(audio, 1046.5, 0.26, 0.6);
    } catch (e) {}
  }

  /* ---------- Start ---------- */
  // A mistake in here must never stop a game working.
  var warned = false;
  function safe(fn, fallback) {
    return function () {
      try { return fn.apply(null, arguments); }
      catch (e) {
        if (!warned && window.console) { warned = true; console.error('stars.js:', e); }
        return fallback;
      }
    };
  }

  window.Stars = {
    __hub: true,
    version: 2,
    practice: practice,
    testing: testing,
    RULES: RULES,
    EFFORT_TIERS: EFFORT_TIERS,
    BAND_EFFORT: BAND_EFFORT,
    effortFor: safe(effortFor, 65),
    applyEffort: safe(applyEffort, { stars: 0, charge: 0, added: 0 }),
    sittingBonus: safe(sittingBonus, 0),
    charge: safe(function () { return currentCharge(); }, 0),
    lastAward: safe(function () { return Object.assign({}, lastAwardInfo); }, { accepted: false, effort: 0, stars: 0, charge: 0 }),
    win: safe(win, false),
    miss: safe(miss, false),
    done: safe(done, 0),
    save: safe(save, false),
    load: safe(load, null),
    total: safe(total, 0)
  };

  function start() { safe(buildUI)(); safe(loadInfo)(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  // Coming back to the page with the Back button: show the latest total, charge, and Focus Lock state.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) safe(function () {
      var d = readStore();
      setCount(starTotal(d));
      setChargeUI(currentCharge(d));
      checkFocusLock();
    })();
  });
})();
