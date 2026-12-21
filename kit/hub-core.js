/* Learning Hub – Shared SEND Executive Function, Sensory Profile & Sync Core (kit/hub-core.js)
   Pure logic shared by the browser hub (window.HubCore) and Node unit tests (module.exports):
   - Sensory Profile (voice rate, calm visuals, reading ruler, spacious text, sitting length)
   - Optional "Now & Next" Visual Schedule (TEACCH daily session plan, auto-tick on completion)
   - Portable Device Sync Code (checksum-verified offline transfer between Chromebook & tablet)
   - "This Week at the Kitchen Table" screen-free real-world coaching matched to Focus Areas */
(function (root) {
  'use strict';

  /* ---------- 1. Sensory Profile ---------- */
  var SENSORY_DEFAULTS = {
    voiceRate: 1.0,       // 0.85 (calm slow) or 1.0 (natural)
    calmVisuals: false,   // flat matte paper, reduced contrast edges, no flying stars
    readingRuler: false,  // subtle horizontal highlight band on reading passages
    spaciousText: false,  // extra letter/word/line spacing for visual-stress relief
    sittingLength: 10     // 5, 8, or 10 items per sitting
  };

  function normalizeSensory(raw) {
    var s = raw && typeof raw === 'object' ? raw : {};
    var rate = Number(s.voiceRate);
    rate = (rate > 0 && rate <= 0.92) ? 0.85 : 1.0;
    var len = Number(s.sittingLength);
    if (len !== 5 && len !== 8 && len !== 10) len = 10;
    return {
      voiceRate: rate,
      calmVisuals: !!s.calmVisuals,
      readingRuler: !!s.readingRuler,
      spaciousText: !!s.spaciousText,
      sittingLength: len
    };
  }

  function applySensoryToDom(sensory, doc) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d || !d.documentElement) return;
    var s = normalizeSensory(sensory);
    var el = d.documentElement;
    if (s.calmVisuals) el.setAttribute('data-calm', '1');
    else el.removeAttribute('data-calm');
    if (s.spaciousText) el.setAttribute('data-spacious', '1');
    else el.removeAttribute('data-spacious');
    if (s.readingRuler) el.setAttribute('data-ruler', '1');
    else el.removeAttribute('data-ruler');
  }

  /* ---------- 2. Guided Session Runner ("Now & Next", Weekly Schedule & Focus Lock) ---------- */
  function isoToday(now) {
    var d = now ? new Date(now) : new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  function cleanActivityKey(act) {
    return String(act || '').replace(/^\/+/, '').split(/[?#]/)[0];
  }

  // A chapter of an app (science/human-body/bones.html) counts as its app page for Today's Plan.
  function appOfActivity(activity) {
    var key = cleanActivityKey(activity);
    var games = root && root.Curriculum && root.Curriculum.GAMES;
    return games && games[key] && games[key].appOf ? games[key].appOf : key;
  }

  function hrefForActivity(activity) {
    var key = cleanActivityKey(activity);
    // A chapter of an app (science/human-body/bones.html) opens its page with the chapter in the address.
    var games = root && root.Curriculum && root.Curriculum.GAMES;
    if (games && games[key] && games[key].href) return games[key].href;
    if (key === 'story-time/story.html') return 'story-time/';
    if (key === 'library/reader.html') return 'library/';
    return key;
  }

  function inferActivityKind(kind, activity, gamesMap) {
    if (kind === 'ladder' || kind === 'deck' || kind === 'comprehension' || kind === 'standalone' || kind === 'program' || kind === 'reading') return kind;
    var key = cleanActivityKey(activity);
    if (gamesMap && gamesMap[key] && gamesMap[key].kind) return gamesMap[key].kind;
    if (root && root.Curriculum && root.Curriculum.GAMES && root.Curriculum.GAMES[key]) {
      return root.Curriculum.GAMES[key].kind || 'standalone';
    }
    if (key === 'library/reader.html' || key.indexOf('library/') === 0) return 'reading';
    if (key === 'story-time/story.html' || key.indexOf('reading/') === 0 || key.indexOf('school/') === 0) {
      return 'comprehension';
    }
    if (key.indexOf('science/') === 0 || key.indexOf('geography/') === 0) return 'deck';
    return 'ladder';
  }

  function estimateUnitMinutes(kind, activity, sittingLength) {
    var key = cleanActivityKey(activity);
    var k = inferActivityKind(kind, key);
    var len = Number(sittingLength);
    if (len !== 5 && len !== 8 && len !== 10) len = 10;
    if (k === 'reading' || key === 'library/reader.html') {
      return 5;
    }
    if (k === 'comprehension') {
      return key === 'story-time/story.html' ? 9 : 5;
    }
    if (k === 'deck') {
      if (len === 5) return 2;
      if (len === 8) return 2.5;
      return 3;
    }
    // ladder, program or standalone
    if (len === 5) return 2;
    if (len === 8) return 3;
    return 4;
  }

  function unitLabel(kind, activity, count) {
    var key = cleanActivityKey(activity);
    var k = inferActivityKind(kind, key);
    var n = Math.max(1, Number(count) || 1);
    if (key === 'library/reader.html' || k === 'reading') return n === 1 ? 'book' : 'books';
    if (key === 'story-time/story.html') return n === 1 ? 'story' : 'stories';
    if (k === 'comprehension') return n === 1 ? 'round' : 'rounds';
    if (k === 'deck') return n === 1 ? 'round' : 'rounds';
    return n === 1 ? 'sitting' : 'sittings';
  }

  function maxUnitsForActivity(activity) {
    return cleanActivityKey(activity) === 'story-time/story.html' ? 2 : 5;
  }

  function normalizeStep(st, gamesMap, sittingLength) {
    var key = cleanActivityKey(st.activity);
    var kind = inferActivityKind(st.kind, key, gamesMap);
    var cap = maxUnitsForActivity(key);
    var targetUnits = Math.max(1, Math.min(cap, Math.round(Number(st.targetUnits) || 1)));
    var doneUnitsRaw = st.doneUnits !== undefined && st.doneUnits !== null
      ? Number(st.doneUnits)
      : (st.done ? targetUnits : 0);
    var doneUnits = Math.max(0, Math.round(isNaN(doneUnitsRaw) ? 0 : doneUnitsRaw));
    var unitMins = estimateUnitMinutes(kind, key, sittingLength);
    var targetMinutes = Number(st.targetMinutes);
    if (!(targetMinutes > 0)) {
      targetMinutes = Math.round(unitMins * targetUnits * 10) / 10;
    }
    var href = String(st.href || hrefForActivity(key));
    if (key === 'story-time/story.html' && href === 'story-time/story.html') {
      href = 'story-time/';
    }
    if (key === 'library/reader.html' && href === 'library/reader.html') {
      href = 'library/';
    }
    var pickerHref = st.pickerHref
      ? String(st.pickerHref)
      : (key === 'story-time/story.html' ? 'story-time/' : (key === 'library/reader.html' ? 'library/' : ''));
    return {
      activity: key,
      href: href,
      pickerHref: pickerHref,
      title: String(st.title).slice(0, 60),
      emoji: String(st.emoji || '⭐').slice(0, 6),
      section: String(st.section || '').slice(0, 30),
      kind: kind,
      targetUnits: targetUnits,
      doneUnits: doneUnits,
      targetMinutes: targetMinutes,
      startedAt: st.startedAt ? String(st.startedAt) : null,
      starsEarned: Math.max(0, Math.round(Number(st.starsEarned) || 0)),
      done: !!st.done || doneUnits >= targetUnits
    };
  }

  function autoSizePlan(steps, targetMinutes, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var len = Number(o.sittingLength);
    if (len !== 5 && len !== 8 && len !== 10) len = 10;
    var goal = Math.max(5, Math.min(90, Number(targetMinutes) || 20));
    var list = (Array.isArray(steps) ? steps : []).slice(0, 6).map(function (st) {
      var norm = normalizeStep(Object.assign({}, st, { targetUnits: 1, targetMinutes: 0 }), null, len);
      norm.targetUnits = 1;
      norm.doneUnits = Math.min(norm.doneUnits, 1);
      return norm;
    });
    if (!list.length) return { steps: [], estimatedMinutes: 0 };

    function unitMins(st) {
      return estimateUnitMinutes(st.kind, st.activity, len);
    }
    function tier(st) {
      if (st.activity === 'story-time/story.html') return 2;
      if (st.kind === 'comprehension') return 1;
      return 0;
    }
    function totalMins() {
      var sum = 0;
      for (var i = 0; i < list.length; i++) sum += list[i].targetUnits * unitMins(list[i]);
      return sum;
    }

    var guard = 0;
    while (totalMins() < goal && guard < 40) {
      guard++;
      var curTotal = totalMins();
      var bestIdx = -1;
      var bestTier = 99;
      var bestAlloc = Infinity;
      for (var i = 0; i < list.length; i++) {
        var st = list[i];
        if (st.targetUnits >= maxUnitsForActivity(st.activity)) continue;
        var t = tier(st);
        var alloc = st.targetUnits * unitMins(st);
        if (t < bestTier || (t === bestTier && alloc < bestAlloc)) {
          bestTier = t;
          bestAlloc = alloc;
          bestIdx = i;
        }
      }
      if (bestIdx === -1) break;
      var add = unitMins(list[bestIdx]);
      var nextTotal = curTotal + add;
      if (nextTotal > goal && (nextTotal - goal) > (goal - curTotal)) {
        break;
      }
      list[bestIdx].targetUnits += 1;
    }

    var est = 0;
    list.forEach(function (st) {
      var mins = Math.round(st.targetUnits * unitMins(st) * 10) / 10;
      st.targetMinutes = mins;
      st.done = st.doneUnits >= st.targetUnits;
      est += mins;
    });
    return {
      steps: list,
      estimatedMinutes: Math.round(est)
    };
  }

  function normalizePlan(raw, now, validGames) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.steps) || !raw.steps.length) return null;
    var today = isoToday(now);
    // Keep persistent plans across days only if parent chose keepUntilDone; otherwise auto-clear next morning.
    if (!raw.keepUntilDone && raw.date && raw.date !== today) return null;
    var gamesMap = validGames !== undefined
      ? validGames
      : (root && root.Curriculum && root.Curriculum.GAMES ? root.Curriculum.GAMES : null);
    var steps = raw.steps
      .filter(function (st) {
        if (!st || !st.activity || !st.title) return false;
        if (gamesMap && typeof gamesMap === 'object') {
          var key = cleanActivityKey(st.activity);
          if (!Object.prototype.hasOwnProperty.call(gamesMap, key)) return false;
        }
        return true;
      })
      .slice(0, 6)
      .map(function (st) {
        return normalizeStep(st, gamesMap, 10);
      });
    if (!steps.length) return null;
    var sumStepStars = steps.reduce(function (acc, st) { return acc + (st.starsEarned || 0); }, 0);
    var planStars = Math.max(sumStepStars, Math.round(Number(raw.starsEarned) || 0));
    var sumMins = Math.round(steps.reduce(function (acc, st) { return acc + (Number(st.targetMinutes) || 0); }, 0));
    return {
      date: raw.date || today,
      keepUntilDone: !!raw.keepUntilDone,
      lockToPlan: !!raw.lockToPlan,
      strictOrder: raw.strictOrder !== undefined ? !!raw.strictOrder : true,
      source: raw.source === 'weekly' ? 'weekly' : 'manual',
      targetMinutes: Number(raw.targetMinutes) > 0 ? Math.round(Number(raw.targetMinutes)) : sumMins,
      starsEarned: planStars,
      steps: steps
    };
  }

  function createPlan(steps, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    return normalizePlan({
      date: o.date || isoToday(o.now),
      keepUntilDone: !!o.keepUntilDone,
      lockToPlan: !!o.lockToPlan,
      strictOrder: o.strictOrder !== undefined ? !!o.strictOrder : true,
      source: o.source === 'weekly' ? 'weekly' : 'manual',
      targetMinutes: o.targetMinutes,
      starsEarned: o.starsEarned || 0,
      steps: steps || []
    }, o.now);
  }

  function normalizeWeekly(raw, validGames) {
    if (!raw || typeof raw !== 'object') return null;
    var gamesMap = validGames !== undefined
      ? validGames
      : (root && root.Curriculum && root.Curriculum.GAMES ? root.Curriculum.GAMES : null);
    var daysRaw = Array.isArray(raw.days) ? raw.days : [1, 2, 3, 4, 5];
    var daySet = {};
    var days = [];
    daysRaw.forEach(function (d) {
      var n = Number(d);
      if (Number.isInteger(n) && n >= 0 && n <= 6 && !daySet[n]) {
        daySet[n] = 1;
        days.push(n);
      }
    });
    days.sort(function (a, b) { return a - b; });
    var steps = (Array.isArray(raw.steps) ? raw.steps : [])
      .filter(function (st) {
        if (!st || !st.activity || !st.title) return false;
        if (gamesMap && typeof gamesMap === 'object') {
          var key = cleanActivityKey(st.activity);
          if (!Object.prototype.hasOwnProperty.call(gamesMap, key)) return false;
        }
        return true;
      })
      .slice(0, 6)
      .map(function (st) {
        var norm = normalizeStep(Object.assign({}, st, { done: false, doneUnits: 0, startedAt: null, starsEarned: 0 }), gamesMap, 10);
        norm.done = false;
        norm.doneUnits = 0;
        norm.startedAt = null;
        norm.starsEarned = 0;
        return norm;
      });
    return {
      enabled: !!raw.enabled,
      days: days,
      targetMinutes: Math.max(5, Math.min(90, Math.round(Number(raw.targetMinutes) || 20))),
      lockToPlan: raw.lockToPlan !== undefined ? !!raw.lockToPlan : true,
      steps: steps,
      updatedAt: raw.updatedAt ? String(raw.updatedAt) : ''
    };
  }

  function resolveTodayPlan(todayPlan, weeklyPlan, clearedDate, now, validGames) {
    var existing = normalizePlan(todayPlan, now, validGames);
    if (existing) return existing;
    var weekly = normalizeWeekly(weeklyPlan, validGames);
    if (!weekly || !weekly.enabled || !weekly.steps.length) return null;
    var today = isoToday(now);
    if (String(clearedDate || '') === today) return null;
    var d = now ? new Date(now) : new Date();
    var weekday = d.getDay();
    if (weekly.days.indexOf(weekday) === -1) return null;
    var freshSteps = weekly.steps.map(function (st) {
      return Object.assign({}, st, {
        doneUnits: 0,
        done: false,
        startedAt: null,
        starsEarned: 0
      });
    });
    return normalizePlan({
      date: today,
      keepUntilDone: false,
      lockToPlan: !!weekly.lockToPlan,
      strictOrder: true,
      source: 'weekly',
      targetMinutes: weekly.targetMinutes,
      starsEarned: 0,
      steps: freshSteps
    }, now, validGames);
  }

  /* Mark one unit done on the active / matching step when a sitting finishes.
     Accepts opts = { now, starsEarned } (backward-compatible with (rawPlan, activity, now)).
     Returns { plan, changed, stepCompleted, allDone, completedStep, nextStep, planStars }. */
  function tickPlanStep(rawPlan, activity, optsOrNow) {
    var opts = (optsOrNow && typeof optsOrNow === 'object' && !(optsOrNow instanceof Date))
      ? optsOrNow
      : { now: optsOrNow };
    var plan = normalizePlan(rawPlan, opts.now);
    if (!plan) {
      return {
        plan: null,
        changed: false,
        stepCompleted: false,
        allDone: false,
        completedStep: null,
        nextStep: null,
        planStars: 0
      };
    }
    var key = cleanActivityKey(activity);
    var earned = Math.max(0, Math.round(Number(opts.starsEarned) || 0));
    var nowMs = opts.now ? new Date(opts.now).getTime() : Date.now();
    var targetIdx = -1;

    if (plan.lockToPlan) {
      // Strict order: only the first incomplete step can tick.
      for (var i = 0; i < plan.steps.length; i++) {
        if (!plan.steps[i].done) {
          if (cleanActivityKey(plan.steps[i].activity) === key || cleanActivityKey(plan.steps[i].activity) === appOfActivity(key)) targetIdx = i;
          break;
        }
      }
    } else {
      for (var j = 0; j < plan.steps.length; j++) {
        if (!plan.steps[j].done && (cleanActivityKey(plan.steps[j].activity) === key || cleanActivityKey(plan.steps[j].activity) === appOfActivity(key))) {
          targetIdx = j;
          break;
        }
      }
    }

    var changed = false;
    var stepCompleted = false;
    var completedStep = null;

    var nextSteps = plan.steps.map(function (st, idx) {
      if (idx !== targetIdx) return Object.assign({}, st);
      changed = true;
      var doneUnits = (st.doneUnits || 0) + 1;
      var stepStars = (st.starsEarned || 0) + earned;
      var softDone = false;
      if (doneUnits >= 1 && st.startedAt) {
        var startedMs = new Date(st.startedAt).getTime();
        if (!isNaN(startedMs) && nowMs >= startedMs) {
          var elapsedMins = (nowMs - startedMs) / 60000;
          var targetMins = Number(st.targetMinutes) || (estimateUnitMinutes(st.kind, st.activity, 10) * (st.targetUnits || 1));
          var threshold = Math.max(targetMins * 1.5, targetMins + 4);
          if (elapsedMins >= threshold) softDone = true;
        }
      }
      var isDone = doneUnits >= (st.targetUnits || 1) || softDone;
      var updatedStep = Object.assign({}, st, {
        doneUnits: doneUnits,
        starsEarned: stepStars,
        done: isDone
      });
      if (isDone) {
        stepCompleted = true;
        completedStep = updatedStep;
      }
      return updatedStep;
    });

    var planStars = (plan.starsEarned || 0) + (changed ? earned : 0);
    var updated = {
      date: plan.date,
      keepUntilDone: plan.keepUntilDone,
      lockToPlan: plan.lockToPlan,
      strictOrder: plan.strictOrder,
      source: plan.source,
      targetMinutes: plan.targetMinutes,
      starsEarned: planStars,
      steps: nextSteps
    };
    var allDone = nextSteps.every(function (st) { return st.done; });
    var nextStep = null;
    for (var k = 0; k < nextSteps.length; k++) {
      if (!nextSteps[k].done) {
        nextStep = Object.assign({ index: k }, nextSteps[k]);
        break;
      }
    }
    return {
      plan: updated,
      changed: changed,
      stepCompleted: stepCompleted,
      allDone: allDone,
      completedStep: completedStep,
      nextStep: nextStep,
      planStars: planStars
    };
  }

  function checkPlanAccess(rawPlan, currentPath, now) {
    var plan = normalizePlan(rawPlan, now);
    if (!plan || !plan.lockToPlan) return { locked: false };
    var stepIndex = -1;
    for (var i = 0; i < plan.steps.length; i++) {
      if (!plan.steps[i].done) { stepIndex = i; break; }
    }
    if (stepIndex === -1) return { locked: false };

    var path = cleanActivityKey(currentPath);
    if (!path || path === 'index.html' || path === 'parent-report.html' || path === 'my-stars.html') {
      return { locked: false };
    }
    var activeStep = plan.steps[stepIndex];
    var activeKey = cleanActivityKey(activeStep.activity);
    if (path === activeKey || appOfActivity(path) === activeKey) return { locked: false };
    if (activeKey === 'story-time/story.html' && (path === 'story-time/index.html' || path === 'story-time/' || path === 'story-time')) {
      return { locked: false };
    }
    if (activeKey === 'library/reader.html' && (path === 'library/index.html' || path === 'library/' || path === 'library')) {
      return { locked: false };
    }
    return {
      locked: true,
      activeStep: Object.assign({ index: stepIndex }, activeStep),
      stepIndex: stepIndex,
      totalSteps: plan.steps.length
    };
  }

  function planSummary(rawPlan, now) {
    var plan = normalizePlan(rawPlan, now);
    if (!plan) {
      return {
        active: false,
        plan: null,
        current: null,
        next: null,
        doneCount: 0,
        total: 0,
        allDone: false,
        lockToPlan: false,
        starsEarned: 0
      };
    }
    var doneCount = 0;
    var current = null;
    var next = null;
    plan.steps.forEach(function (st, idx) {
      if (st.done) { doneCount++; return; }
      if (!current) current = Object.assign({ index: idx }, st);
      else if (!next) next = Object.assign({ index: idx }, st);
    });
    return {
      active: true,
      plan: plan,
      current: current,
      next: next,
      doneCount: doneCount,
      total: plan.steps.length,
      allDone: doneCount === plan.steps.length,
      lockToPlan: !!plan.lockToPlan,
      starsEarned: plan.starsEarned || 0
    };
  }

  /* ---------- 3. Portable Device Sync Code (Offline, Checksum-Verified) ---------- */
  function fnv1a(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8);
  }

  function toBase64Utf8(str) {
    if (typeof Buffer !== 'undefined') return Buffer.from(str, 'utf8').toString('base64');
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function fromBase64Utf8(b64) {
    if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64').toString('utf8');
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function encodeSyncCode(store) {
    var allResults = Array.isArray(store && store.results) ? store.results.slice() : [];
    var settingsCopy = (store && store.settings && typeof store.settings === 'object')
      ? JSON.parse(JSON.stringify(store.settings)) : {};
    var keptResults = allResults;

    if (allResults.length > 250) {
      allResults.sort(function (a, b) {
        return String((a && a.finishedAt) || '').localeCompare(String((b && b.finishedAt) || ''));
      });
      var cut = allResults.length - 250;
      var dropped = allResults.slice(0, cut);
      keptResults = allResults.slice(cut);

      var bank = settingsCopy['stars:bank'];
      if (!bank || typeof bank !== 'object') bank = settingsCopy['stars:bank'] = {};
      dropped.forEach(function (r) {
        if (!r || !r.activity) return;
        var existing = bank[r.activity];
        if (existing && existing.until && String(r.finishedAt || '') <= String(existing.until)) return;
        var a = existing || (bank[r.activity] = { sum: 0, best: 0, times: 0, adds: false, title: '', until: '' });
        var score = Number(r.score) || 0;
        a.sum += score;
        a.best = Math.max(a.best, score);
        a.times += 1;
        if (r.adds) a.adds = true;
        if (r.title) a.title = r.title;
        if (String(r.finishedAt || '') > String(a.until || '')) a.until = String(r.finishedAt);
      });
    }

    var clean = {
      v: 1,
      exportedAt: new Date().toISOString().slice(0, 10),
      results: keptResults,
      settings: settingsCopy
    };
    var json = JSON.stringify(clean);
    var b64 = toBase64Utf8(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    var chk = fnv1a(b64);
    return 'LH1-' + chk + '-' + b64;
  }

  function decodeSyncCode(raw) {
    var text = String(raw || '').replace(/\s+/g, '');
    if (!text) return { ok: false, error: 'Paste a sync code first.' };
    var parts = text.match(/^LH1-([0-9a-f]{8})-([A-Za-z0-9_-]+)$/);
    if (!parts) return { ok: false, error: 'That does not look like a Learning Hub sync code (it should start with LH1-).' };
    var chk = parts[1];
    var b64 = parts[2];
    if (fnv1a(b64) !== chk) {
      return { ok: false, error: 'Part of the sync code was cut off or altered — please copy the whole code again.' };
    }
    try {
      var pad = b64.replace(/-/g, '+').replace(/_/g, '/');
      while (pad.length % 4) pad += '=';
      var parsed = JSON.parse(fromBase64Utf8(pad));
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.results) || !parsed.settings || typeof parsed.settings !== 'object') {
        return { ok: false, error: 'The sync code is missing progress data.' };
      }
      return {
        ok: true,
        data: { v: 1, results: parsed.results, settings: parsed.settings },
        exportedAt: parsed.exportedAt || '',
        sittingCount: parsed.results.length
      };
    } catch (e) {
      return { ok: false, error: 'Could not read that sync code. Please try copying it again.' };
    }
  }

  /* ---------- 4. "This Week at the Kitchen Table" Real-World Activities ---------- */
  var KITCHEN_RECIPES = [
    {
      match: /more|less|compar|same/i,
      title: 'Two-plate snack compare',
      minutes: '2 mins',
      text: 'Put a few grapes or crackers on two plates. Ask "Which plate has more?" then move one across so they are the same.'
    },
    {
      match: /add|bond|count on|putting together|missing number/i,
      title: 'Hidden spoon count-on',
      minutes: '2 mins',
      text: 'Put 4 spoons under a tea towel and 2 beside it. Say "Four in our head… five, six!" to practise counting on without starting from one.'
    },
    {
      match: /tak|subtract|less|cross/i,
      title: 'Snack take-away',
      minutes: '2 mins',
      text: 'Count 7 berries together. Eat 2 and ask "How many are left?" before checking together.'
    },
    {
      match: /place value|tens|hundred|bar model|partition/i,
      title: 'Bundles of ten',
      minutes: '3 mins',
      text: 'Group dried pasta or Lego bricks into neat tens with an elastic band or small pot, plus loose ones. Build numbers like 34 together.'
    },
    {
      match: /coin|money|change|pence|pound|shop/i,
      title: 'Kitchen table shop',
      minutes: '3 mins',
      text: 'Put price tags (5p, 10p, 20p, 50p) on two tins or apples. Let him pick the exact coins to pay—and swap roles so he is the shopkeeper.'
    },
    {
      match: /clock|time|o'clock|half past|quarter|minute|24-hour/i,
      title: 'Clock spotting before routines',
      minutes: '1 min',
      text: 'Point out the kitchen clock right before dinner or bath time: "Big hand on the 12, little hand on the 6 — six o\'clock!"'
    },
    {
      match: /where|preposition|in, on, under|place/i,
      title: 'Hide the teddy (Where words)',
      minutes: '2 mins',
      text: 'Place a favourite toy on, under, beside, or behind a cushion and take turns saying the full phrase ("under the blue cushion").'
    },
    {
      match: /describ|adjectiv|size|colour|feeling|noun/i,
      title: 'Two-word I-Spy',
      minutes: '2 mins',
      text: 'Play I-Spy using one describing word plus the thing: "I spy something soft and round" or "something tall and green."'
    },
    {
      match: /ask|why|who|what|question|reason/i,
      title: 'One-question dinner wonder',
      minutes: '2 mins',
      text: 'Pick one curious object on the table and take turns asking one "What", "Where", or "Why" question about it.'
    },
    {
      match: /planet|space|orbit|solar/i,
      title: 'Fruit Solar System',
      minutes: '3 mins',
      text: 'Line up a pea (Mercury), grape (Earth), orange (Jupiter) on the table to feel how different in size the planets really are.'
    },
    {
      match: /continent|country|flag|map|world/i,
      title: 'Food-label world hunt',
      minutes: '2 mins',
      text: 'Check 3 labels in the cupboard or fruit bowl (bananas, tea, pasta) and find which country or continent they travelled from.'
    },
    {
      match: /habitat|living|animal|plant|food chain|adapt/i,
      title: 'Window habitat check',
      minutes: '2 mins',
      text: 'Look outside for 60 seconds and spot one living thing, one shelter, and one food source in your local habitat.'
    },
    {
      match: /pattern|sequence|tally|chart|bar/i,
      title: 'Cutlery pattern line',
      minutes: '2 mins',
      text: 'Make a spoon–fork–spoon–fork (or big–big–small) line while setting the table and leave one gap for him to finish.'
    },
    {
      match: /read|story|infer|comprehension|detective/i,
      title: 'Two-line picture detective',
      minutes: '3 mins',
      text: 'Pause halfway through a favourite page and ask one concrete clue question: "How can we tell the character is surprised?"'
    }
  ];

  function kitchenTableIdeas(hubSummary) {
    var out = [];
    var seen = {};
    function tryAdd(keyText, sourceLabel) {
      if (out.length >= 3) return;
      for (var i = 0; i < KITCHEN_RECIPES.length; i++) {
        var r = KITCHEN_RECIPES[i];
        if (!seen[r.title] && r.match.test(String(keyText || ''))) {
          seen[r.title] = 1;
          out.push({
            title: r.title,
            minutes: r.minutes,
            text: r.text,
            linkedTo: sourceLabel || ''
          });
          return;
        }
      }
    }
    var focus = (hubSummary && hubSummary.focusAreas) || [];
    focus.forEach(function (f) {
      tryAdd((f.name || '') + ' ' + (f.gameTitle || '') + ' ' + (f.reason || ''), f.gameTitle ? (f.gameTitle + ' · ' + f.name) : f.name);
    });
    var games = (hubSummary && hubSummary.games) || {};
    Object.keys(games).forEach(function (act) {
      var g = games[act];
      if (g && g.started && g.currentStage) {
        tryAdd((g.currentStage.name || '') + ' ' + (g.title || ''), g.title + ' · ' + g.currentStage.name);
      }
    });
    // Calm evergreen fallback if brand new
    if (out.length < 2) {
      tryAdd('more less', 'Everyday Maths');
      tryAdd('describ', 'Everyday Language');
    }
    return out.slice(0, 3);
  }

  var api = {
    SENSORY_DEFAULTS: SENSORY_DEFAULTS,
    normalizeSensory: normalizeSensory,
    applySensoryToDom: applySensoryToDom,
    isoToday: isoToday,
    cleanActivityKey: cleanActivityKey,
    hrefForActivity: hrefForActivity,
    appOfActivity: appOfActivity,
    estimateUnitMinutes: estimateUnitMinutes,
    unitLabel: unitLabel,
    autoSizePlan: autoSizePlan,
    normalizePlan: normalizePlan,
    createPlan: createPlan,
    normalizeWeekly: normalizeWeekly,
    resolveTodayPlan: resolveTodayPlan,
    tickPlanStep: tickPlanStep,
    checkPlanAccess: checkPlanAccess,
    planSummary: planSummary,
    encodeSyncCode: encodeSyncCode,
    decodeSyncCode: decodeSyncCode,
    kitchenTableIdeas: kitchenTableIdeas
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.HubCore = api;
})(typeof window !== 'undefined' ? window : null);
