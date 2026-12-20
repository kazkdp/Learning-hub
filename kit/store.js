/* Learning Hub – store.js: sole synchronous owner of the shared localStorage record ("learninghub:v1").
   UMD module: exposes window.Store in the browser and module.exports in Node.

   Responsibilities:
   - Atomic read / write / transact for "learninghub:v1"
   - Result compaction (MAX_RESULTS = 1500, KEEP_ITEMS = 600) and stars:bank folding
   - Single starSummary() calculation shared by Kit, Stars, My Stars, and Parent Report
   - In-memory testing-mode overlay ("learninghub:testing") so adult tests never pollute the child's record
   - removeResult() with analytics:v1 rebuild so deleted test sittings leave zero ghost stats
   - exportData() and importData() with safe multi-device merge & legacy override normalization
   - Silent navigator.storage.persist() request on browser boot to protect Chromebook localStorage */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Store = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STORE_KEY = 'learninghub:v1';
  var TEST_KEY = 'learninghub:testing';
  var MAX_RESULTS = 1500;
  var KEEP_ITEMS = 600;

  function emptyStore() {
    return { v: 1, results: [], settings: {} };
  }

  function clone(d) {
    return JSON.parse(JSON.stringify(d));
  }

  function tidy(data) {
    if (!data || typeof data !== 'object') return emptyStore();
    if (!Array.isArray(data.results)) data.results = [];
    if (!data.settings || typeof data.settings !== 'object') data.settings = {};
    if (data.v == null) data.v = 1;
    return data;
  }

  function byTime(a, b) {
    return String((a && a.finishedAt) || '').localeCompare(String((b && b.finishedAt) || ''));
  }

  function baseActivityOf(act) {
    return String(act || '').replace(/^\/+/, '').split(/[?#]/)[0];
  }

  function isoDay(ts) {
    if (typeof ts === 'string' && /^\d{4}-\d{2}-\d{2}/.test(ts)) return ts.slice(0, 10);
    var d = ts ? new Date(ts) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  function weekMondayIso(ts) {
    var dayStr = isoDay(ts);
    var parts = dayStr.split('-');
    var u = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
    if (isNaN(u.getTime())) {
      var now = new Date();
      u = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    }
    var dow = u.getUTCDay() || 7;
    u.setUTCDate(u.getUTCDate() - dow + 1);
    return u.toISOString().slice(0, 10);
  }

  /* ---------- The bank: stars from sittings too old to keep in full ---------- */
  function bankOf(data) {
    var b = data.settings['stars:bank'];
    if (!b || typeof b !== 'object') b = data.settings['stars:bank'] = {};
    return b;
  }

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

  function compact(data, hard) {
    tidy(data);
    var extra = data.results.length - MAX_RESULTS;
    if (extra > 0) {
      var bank = bankOf(data);
      data.results.sort(byTime);
      data.results.slice(0, extra).forEach(function (r) { bankOne(bank, r); });
      data.results = data.results.slice(extra);
    }
    var keep = hard ? 100 : KEEP_ITEMS;
    for (var i = 0; i < data.results.length - keep; i++) {
      if (data.results[i] && data.results[i].items) delete data.results[i].items;
    }
    return data;
  }

  var VALID_BANDS = {
    'pre-ks': 1, eyfs: 1, y1: 1, y2: 1, y3: 1, y4: 1,
    y5: 1, y6: 1, entry: 1, ks3: 1, 'gcse-f': 1, 'gcse-h': 1
  };

  /* ---------- Analytics rebuild (cleans ghost stats when a test sitting is deleted) ---------- */
  function rebuildActivityAnalytics(resultsForAct) {
    var a = { days: [], weekly: {}, skills: {}, bands: {}, errors: [] };
    var daySet = {};
    var sorted = resultsForAct.slice().sort(byTime);
    sorted.forEach(function (r) {
      if (!r || !Array.isArray(r.items) || !r.items.length) return;
      var ts = r.finishedAt || r.startedAt || '';
      var day = isoDay(ts);
      if (!daySet[day]) {
        daySet[day] = true;
        a.days.push(day);
      }
      var wk = weekMondayIso(ts);
      var w = a.weekly[wk] || (a.weekly[wk] = { t: 0, f: 0, imp: 0, prompted: 0 });
      r.items.forEach(function (item) {
        if (!item || typeof item !== 'object') return;
        var type = String(item.type || 'Other').trim() || 'Other';
        var sk = a.skills[type] || (a.skills[type] = { t: 0, f: 0, recent: [], hints: 0, imp: 0, prompted: 0, msSum: 0, msCount: 0 });
        var isSupported = item.support === 'prompted' || item.support === 'assisted';
        if (item.impulsive) {
          w.imp = (w.imp || 0) + 1;
          sk.imp = (sk.imp || 0) + 1;
        } else if (isSupported) {
          w.prompted = (w.prompted || 0) + 1;
          sk.prompted = (sk.prompted || 0) + 1;
          if (item.hints) sk.hints = (sk.hints || 0) + Number(item.hints);
          if (item.ms) {
            sk.msSum = (sk.msSum || 0) + Number(item.ms);
            sk.msCount = (sk.msCount || 0) + 1;
          }
        } else {
          w.t = (w.t || 0) + 1;
          sk.t = (sk.t || 0) + 1;
          if (item.firstTry) {
            w.f = (w.f || 0) + 1;
            sk.f = (sk.f || 0) + 1;
          }
          sk.recent.push(item.firstTry ? 1 : 0);
          while (sk.recent.length > 20) sk.recent.shift();
          if (item.hints) sk.hints = (sk.hints || 0) + Number(item.hints);
          if (item.ms) {
            sk.msSum = (sk.msSum || 0) + Number(item.ms);
            sk.msCount = (sk.msCount || 0) + 1;
          }
        }
        var bandKey = item.band ? String(item.band).trim().toLowerCase() : '';
        if (bandKey && VALID_BANDS[bandKey]) {
          var b = a.bands[bandKey] || (a.bands[bandKey] = { t: 0, f: 0, recent: [], imp: 0, prompted: 0 });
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
            at: ts || new Date().toISOString(),
            skill: type,
            stageId: item.stageId || '',
            errorType: item.errorType || '',
            prompt: item.prompt || ''
          });
          while (a.errors.length > 25) a.errors.shift();
        }
      });
    });
    a.days.sort();
    while (a.days.length > 365) a.days.shift();
    var wks = Object.keys(a.weekly).sort();
    while (wks.length > 16) delete a.weekly[wks.shift()];
    return a;
  }

  /* Rebuild analytics:v1 from remaining results[].
     - If targetBaseActivity is passed, only that base activity is rebuilt.
     - For any activity that has raw items in results[], analytics:v1[act] is cleanly rebuilt from them.
     - For an activity with 0 remaining results AND no stars:bank entry, analytics:v1[act] is deleted.
     - For an activity whose remaining results have NO raw items (compacted past KEEP_ITEMS) or banked history,
       existing analytics:v1[act] is preserved so historical summaries are never wiped. */
  function rebuildAnalytics(data, targetBaseActivity) {
    tidy(data);
    var an = data.settings['analytics:v1'];
    if (!an || typeof an !== 'object') an = data.settings['analytics:v1'] = {};
    var bank = (data.settings['stars:bank'] && typeof data.settings['stars:bank'] === 'object')
      ? data.settings['stars:bank'] : {};

    var targets = {};
    if (targetBaseActivity) {
      targets[baseActivityOf(targetBaseActivity)] = true;
    } else {
      Object.keys(an).forEach(function (k) { targets[baseActivityOf(k)] = true; });
      data.results.forEach(function (r) { if (r && r.activity) targets[baseActivityOf(r.activity)] = true; });
    }

    var bankedBases = {};
    Object.keys(bank).forEach(function (k) {
      if (bank[k] && (Number(bank[k].times) || 0) > 0) bankedBases[baseActivityOf(k)] = true;
    });

    Object.keys(targets).forEach(function (baseAct) {
      if (!baseAct) return;
      var rem = data.results.filter(function (r) { return r && r.activity && baseActivityOf(r.activity) === baseAct; });
      var withItems = rem.filter(function (r) { return Array.isArray(r.items) && r.items.length > 0; });
      var hasBanked = !!bankedBases[baseAct];

      if (withItems.length > 0) {
        an[baseAct] = rebuildActivityAnalytics(withItems);
      } else if (rem.length === 0 && !hasBanked) {
        delete an[baseAct];
      }
      // Else: remaining sittings have no raw items (compacted/legacy) or banked history exists -> preserve an[baseAct].
    });

    return data;
  }

  /* ---------- Memory storage fallback (Node tests or restricted browsers) ---------- */
  function makeMemoryStorage() {
    var map = Object.create(null);
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null; },
      setItem: function (k, v) { map[k] = String(v); },
      removeItem: function (k) { delete map[k]; }
    };
  }

  function defaultStorage() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    } catch (e) {}
    return makeMemoryStorage();
  }

  /* ---------- Store instance factory ---------- */
  function create(storageOverride) {
    var storage = storageOverride || defaultStorage();
    var overlay = null;

    function testingUntil() {
      try {
        var t = Number(storage.getItem(TEST_KEY)) || 0;
        return t > Date.now() ? t : 0;
      } catch (e) {
        return 0;
      }
    }

    function isTesting() {
      return !!testingUntil();
    }

    function setTesting(minutes) {
      try {
        if (minutes > 0) storage.setItem(TEST_KEY, String(Date.now() + minutes * 60000));
        else storage.removeItem(TEST_KEY);
      } catch (e) {}
      overlay = null;
      return testingUntil();
    }

    function read() {
      if (isTesting() && overlay) return clone(overlay);
      try {
        return tidy(JSON.parse(storage.getItem(STORE_KEY)));
      } catch (e) {
        return emptyStore();
      }
    }

    function write(data) {
      compact(data);
      if (isTesting()) {
        overlay = clone(data);
        return true;
      }
      try {
        storage.setItem(STORE_KEY, JSON.stringify(data));
        return true;
      } catch (e) {
        try {
          storage.setItem(STORE_KEY, JSON.stringify(compact(data, true)));
          return true;
        } catch (e2) {
          overlay = clone(data);
          return false;
        }
      }
    }

    function transact(mutatorFn) {
      var data = read();
      var ret = typeof mutatorFn === 'function' ? mutatorFn(data) : undefined;
      write(data);
      return ret !== undefined ? ret : data;
    }

    function starSummary(results, dataOpt) {
      var st = dataOpt ? tidy(dataOpt) : read();
      var acts = {};
      var bank = st.settings['stars:bank'] || {};
      Object.keys(bank).forEach(function (k) {
        var b = bank[k] || {};
        acts[k] = {
          stars: 0,
          best: Number(b.best) || 0,
          sum: Number(b.sum) || 0,
          total: 0,
          times: Number(b.times) || 0,
          last: '',
          title: b.title || '',
          adds: !!b.adds
        };
      });
      var list = Array.isArray(results) ? results : st.results;
      list.forEach(function (r) {
        if (!r || !r.activity || banked(bank, r)) return;
        var a = acts[r.activity] || (acts[r.activity] = {
          stars: 0, best: 0, sum: 0, total: 0, times: 0, last: '', title: '', adds: false
        });
        var score = Number(r.score) || 0;
        a.best = Math.max(a.best, score);
        a.sum += score;
        a.total = r.total || a.total;
        a.times += 1;
        a.last = r.finishedAt || a.last;
        a.title = r.title || a.title;
        if (r.adds) a.adds = true;
      });
      var total = 0;
      Object.keys(acts).forEach(function (k) {
        var a = acts[k];
        a.stars = a.adds ? a.sum : a.best;
        total += a.stars;
      });
      return { total: total, acts: acts };
    }

    function saveResult(result) {
      var entry = Object.assign({ finishedAt: new Date().toISOString() }, result);
      var data = read();
      var at = -1;
      if (entry.session) {
        for (var i = data.results.length - 1; i >= 0; i--) {
          var r = data.results[i];
          if (r && r.activity === entry.activity && r.session === entry.session) { at = i; break; }
        }
      }
      if (at >= 0) data.results[at] = entry;
      else data.results.push(entry);
      return write(data);
    }

    function removeResult(activity, session, finishedAt) {
      var data = read();
      var before = data.results.length;
      data.results = data.results.filter(function (r) {
        if (!r || r.activity !== activity) return true;
        return session ? r.session !== session : r.finishedAt !== finishedAt;
      });
      if (data.results.length === before) return false;
      rebuildAnalytics(data, baseActivityOf(activity));
      write(data);
      return true;
    }

    function resultsFor(activity) {
      return read().results.filter(function (r) { return r && r.activity === activity; });
    }

    function allResults() {
      return read().results.slice();
    }

    function setting(name, value) {
      var data = read();
      if (arguments.length > 1) {
        if (value === undefined) delete data.settings[name];
        else data.settings[name] = value;
        write(data);
        return value;
      }
      return data.settings[name];
    }

    function exportData() {
      return {
        app: 'learning-hub',
        version: 1,
        exportedAt: new Date().toISOString(),
        data: read()
      };
    }

    function importData(backup) {
      var src = (backup && backup.data && Array.isArray(backup.data.results)) ? backup.data
        : (backup && Array.isArray(backup.results) ? backup : null);
      var incoming = src ? src.results : null;
      if (!incoming) return -1;

      var data = read();
      function keyOf(r) {
        return r.session ? r.activity + '|session|' + r.session : r.activity + '|' + r.finishedAt;
      }
      var seen = {};
      data.results.forEach(function (r, i) { if (r) seen[keyOf(r)] = i; });
      var added = 0;
      var touchedWithItems = {};
      incoming.forEach(function (r) {
        if (!r || !r.activity) return;
        var key = keyOf(r);
        if (Object.prototype.hasOwnProperty.call(seen, key)) {
          var mine = data.results[seen[key]];
          if (r.session && String(r.finishedAt || '') > String((mine && mine.finishedAt) || '')) {
            data.results[seen[key]] = clone(r);
            if (Array.isArray(r.items) && r.items.length > 0) {
              touchedWithItems[baseActivityOf(r.activity)] = true;
            }
          }
          return;
        }
        seen[key] = data.results.length;
        data.results.push(clone(r));
        added++;
        if (Array.isArray(r.items) && r.items.length > 0) {
          touchedWithItems[baseActivityOf(r.activity)] = true;
        }
      });

      var theirSettings = (src && src.settings && typeof src.settings === 'object') ? src.settings : {};

      // stars:bank — keep whichever bank reaches further forward in time per activity
      var theirBank = theirSettings['stars:bank'];
      if (theirBank && typeof theirBank === 'object') {
        var myBank = bankOf(data);
        Object.keys(theirBank).forEach(function (k) {
          var t = theirBank[k], m = myBank[k];
          if (t && typeof t === 'object' && String(t.until || '') > String((m && m.until) || '')) {
            myBank[k] = clone(t);
          }
        });
      }

      // progress:* — keep whichever has more rounds
      Object.keys(theirSettings).forEach(function (k) {
        if (k.indexOf('progress:') !== 0) return;
        var theirs = theirSettings[k], mine = data.settings[k];
        if (theirs && typeof theirs === 'object' && (!mine || (Number(theirs.rounds) || 0) > (Number(mine.rounds) || 0))) {
          data.settings[k] = clone(theirs);
        }
      });

      // analytics:v1 — keep whichever activity has more total evidence
      var theirAn = theirSettings['analytics:v1'];
      if (theirAn && typeof theirAn === 'object') {
        var myAn = data.settings['analytics:v1'];
        if (!myAn || typeof myAn !== 'object') myAn = data.settings['analytics:v1'] = {};
        Object.keys(theirAn).forEach(function (act) {
          var t = theirAn[act], m = myAn[act];
          if (!t || typeof t !== 'object') return;
          var tCount = Object.keys(t.skills || {}).reduce(function (s, k) { return s + (Number(t.skills[k].t) || 0); }, 0);
          var mCount = m ? Object.keys(m.skills || {}).reduce(function (s, k) { return s + (Number(m.skills[k].t) || 0); }, 0) : -1;
          if (!m || tCount > mCount) myAn[act] = clone(t);
        });
      }

      // stars:effort — keep larger partial charge (0..99)
      if (theirSettings['stars:effort'] != null) {
        var mineEff = Number(data.settings['stars:effort']) || 0;
        var theirEff = Number(theirSettings['stars:effort']) || 0;
        if (theirEff > mineEff && theirEff < 100) data.settings['stars:effort'] = theirEff;
      }

      // baseline:v1 — keep earliest automatic baseline, but prefer newer manual term baselines
      var theirBase = theirSettings['baseline:v1'];
      if (theirBase && typeof theirBase === 'object') {
        var myBase = data.settings['baseline:v1'];
        if (!myBase || typeof myBase !== 'object') {
          data.settings['baseline:v1'] = clone(theirBase);
        } else {
          if (!myBase.games || typeof myBase.games !== 'object') myBase.games = {};
          var myHasManual = Object.keys(myBase.games).some(function (k) {
            return myBase.games[k] && myBase.games[k].manual === true;
          });
          var theirHasManual = Object.keys(theirBase.games || {}).some(function (k) {
            return theirBase.games[k] && theirBase.games[k].manual === true;
          });
          var adoptedNewerManual = false;
          var newestManualAt = '';
          Object.keys(theirBase.games || {}).forEach(function (act) {
            var tb = theirBase.games[act], mb = myBase.games[act];
            if (!tb || typeof tb !== 'object') return;
            var tbAt = String(tb.at || '');
            var mbAt = String((mb && mb.at) || '');
            if (tb.manual === true) {
              if (!mb || !mb.manual || tbAt > mbAt) {
                myBase.games[act] = clone(tb);
                adoptedNewerManual = true;
                if (tbAt > newestManualAt) newestManualAt = tbAt;
              }
            } else if (!mb || (!mb.manual && tbAt && (!mbAt || tbAt < mbAt))) {
              myBase.games[act] = clone(tb);
            }
          });
          if (adoptedNewerManual) {
            var nextStart = String(theirBase.startedAt || newestManualAt || '');
            if (nextStart && (!myBase.startedAt || nextStart > String(myBase.startedAt))) {
              myBase.startedAt = nextStart;
            }
            if (theirBase.label) myBase.label = theirBase.label;
          } else if (!myHasManual && !theirHasManual && theirBase.startedAt && (!myBase.startedAt || String(theirBase.startedAt) < String(myBase.startedAt))) {
            myBase.startedAt = theirBase.startedAt;
          }
        }
      }

      // sensory — merge incoming Child Sensory Profile
      if (theirSettings.sensory && typeof theirSettings.sensory === 'object') {
        data.settings.sensory = Object.assign({}, data.settings.sensory || {}, clone(theirSettings.sensory));
      }

      // plan:today — prefer newer date; on same date keep more progress (done steps, doneUnits, stars, step count)
      if (theirSettings['plan:today'] && typeof theirSettings['plan:today'] === 'object' && Array.isArray(theirSettings['plan:today'].steps)) {
        var tp = theirSettings['plan:today'];
        var mp = data.settings['plan:today'];
        var takePlan = !mp || !Array.isArray(mp.steps) || !mp.steps.length;
        if (!takePlan) {
          var td = String(tp.date || ''), md = String(mp.date || '');
          if (td > md) takePlan = true;
          else if (td === md) {
            var tDone = tp.steps.filter(function (s) { return s && s.done; }).length;
            var mDone = mp.steps.filter(function (s) { return s && s.done; }).length;
            var tUnits = tp.steps.reduce(function (a, s) { return a + (s ? (Number(s.doneUnits) || (s.done ? 1 : 0)) : 0); }, 0);
            var mUnits = mp.steps.reduce(function (a, s) { return a + (s ? (Number(s.doneUnits) || (s.done ? 1 : 0)) : 0); }, 0);
            if (tDone > mDone || (tDone === mDone && tUnits > mUnits) || (tDone === mDone && tUnits === mUnits && tp.steps.length > mp.steps.length)) {
              takePlan = true;
            }
          }
        }
        if (takePlan) data.settings['plan:today'] = clone(tp);
      }

      // plan:weekly — prefer newer updatedAt
      if (theirSettings['plan:weekly'] && typeof theirSettings['plan:weekly'] === 'object') {
        var tw = theirSettings['plan:weekly'];
        var mw = data.settings['plan:weekly'];
        if (!mw || typeof mw !== 'object' || String(tw.updatedAt || '') > String(mw.updatedAt || '')) {
          data.settings['plan:weekly'] = clone(tw);
        }
      }

      // plan:clearedDate — prefer newer ISO date
      if (typeof theirSettings['plan:clearedDate'] === 'string' && theirSettings['plan:clearedDate']) {
        var tc = String(theirSettings['plan:clearedDate']);
        var mc = String(data.settings['plan:clearedDate'] || '');
        if (tc > mc) data.settings['plan:clearedDate'] = tc;
      }

      // chapters:overrides — merge parent visibility overrides (normalizing legacy 'completed' -> 'retired')
      if (theirSettings['chapters:overrides'] && typeof theirSettings['chapters:overrides'] === 'object') {
        var myOv = (data.settings['chapters:overrides'] && typeof data.settings['chapters:overrides'] === 'object')
          ? data.settings['chapters:overrides'] : {};
        var theirOv = theirSettings['chapters:overrides'];
        Object.keys(theirOv).forEach(function (act) {
          var v = theirOv[act] === 'completed' ? 'retired' : theirOv[act];
          if (v === 'active' || v === 'retired' || v === 'locked') myOv[act] = v;
          else if (v === 'auto' && !myOv[act]) myOv[act] = 'auto';
        });
        data.settings['chapters:overrides'] = myOv;
      }

      var bankNow = bankOf(data);
      data.results = data.results.filter(function (r) { return !banked(bankNow, r); });
      data.results.sort(byTime);
      Object.keys(touchedWithItems).forEach(function (baseAct) {
        rebuildAnalytics(data, baseAct);
      });
      write(data);
      return added;
    }

    return {
      STORE_KEY: STORE_KEY,
      TEST_KEY: TEST_KEY,
      MAX_RESULTS: MAX_RESULTS,
      KEEP_ITEMS: KEEP_ITEMS,
      emptyStore: emptyStore,
      tidy: tidy,
      compact: compact,
      banked: banked,
      rebuildAnalytics: rebuildAnalytics,
      testingUntil: testingUntil,
      isTesting: isTesting,
      setTesting: setTesting,
      read: read,
      write: write,
      transact: transact,
      starSummary: starSummary,
      saveResult: saveResult,
      removeResult: removeResult,
      resultsFor: resultsFor,
      allResults: allResults,
      setting: setting,
      exportData: exportData,
      importData: importData,
      create: create,
      makeMemoryStorage: makeMemoryStorage
    };
  }

  // Silent storage protection on browser boot so Chromium protects Chromebook localStorage from low-disk eviction.
  try {
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined' &&
        navigator.storage && typeof navigator.storage.persist === 'function') {
      var p = navigator.storage.persist();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    }
  } catch (e) {}

  return create();
});
