/* Learning Hub – shared kit used by every page.
   - Kit.loadList()     reads list.txt (the site's contents page)
   - Kit.saveResult()   saves how an activity went (kept in this browser only)
   - Kit.resultsFor()   reads saved results for one activity
   - Kit.starSummary()  adds up the stars (used by the home page and My Stars)
   - Kit.speak()        reads text out loud (optionally tells you when it has finished)
   - Kit.chime()        soft "well done" sound
   - Kit.setting()      remembers small choices (sounds on/off, read aloud) and
                        game levels (settings named "progress:<page>")
   - Grown-ups lock     any button marked data-grownups (the 👪 button) opens only with a
                        press-and-hold, so a child can't change stages with one tap
   - Kit.renderSection() draws a section page's tiles from list.txt
   - Kit.voice()        the one en-GB voice every game should use
   - Testing            Kit.setTesting(minutes) makes this device test without saving anything
   Everything is saved in this browser under one key, so every page on the
   site shares the same record. Nothing is sent anywhere.

   Keeping it small (28 Nov 2026): the record keeps the newest MAX_RESULTS sittings. Older ones are
   folded into a "bank" (settings['stars:bank']) so their stars are never lost, and only the newest
   KEEP_ITEMS sittings keep their question-by-question detail. kit/stars.js does exactly the same
   (it has to work on its own), so change both together. */
(function () {
  'use strict';

  var STORE_KEY = 'learninghub:v1';
  var TEST_KEY = 'learninghub:testing';   // when testing ends (a time); kept out of the record and backups
  var MAX_RESULTS = 1500;
  var KEEP_ITEMS = 600;

  function emptyStore() { return { v: 1, results: [], settings: {} }; }
  function clone(d) { return JSON.parse(JSON.stringify(d)); }

  /* ---------- Testing on this device ----------
     While testing is on, every change stays in memory and disappears when the page closes,
     so a grown-up can try games on the child's device without adding stars or moving levels. */
  function testingUntil() {
    try { var t = Number(window.localStorage.getItem(TEST_KEY)) || 0; return t > Date.now() ? t : 0; } catch (e) { return 0; }
  }
  var testing = !!testingUntil();
  var overlay = null;
  function setTesting(minutes) {
    try {
      if (minutes > 0) window.localStorage.setItem(TEST_KEY, String(Date.now() + minutes * 60000));
      else window.localStorage.removeItem(TEST_KEY);
    } catch (e) {}
    testing = !!testingUntil();
    overlay = null;
    var chip = document.querySelector('.kit-testing');
    if (testing) showTesting(); else if (chip) chip.remove();
    return testingUntil();
  }

  function tidy(data) {
    if (!data || typeof data !== 'object') return emptyStore();
    if (!Array.isArray(data.results)) data.results = [];
    if (!data.settings || typeof data.settings !== 'object') data.settings = {};
    return data;
  }

  function readStore() {
    if (testing && overlay) return clone(overlay);
    try {
      return tidy(JSON.parse(window.localStorage.getItem(STORE_KEY)));
    } catch (e) {
      return emptyStore();
    }
  }

  /* ---------- The bank: stars from sittings too old to keep in full ----------
     settings['stars:bank'][activity] = { sum, best, times, adds, title, until }. "until" is the finish time of
     the newest sitting in the bank: any sitting that old or older counts through the bank only, so a backup
     loaded from another device can never count the same stars twice. */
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
  function byTime(a, b) { return String((a && a.finishedAt) || '').localeCompare(String((b && b.finishedAt) || '')); }
  function compact(data, hard) {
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

  function writeStore(data) {
    compact(data);
    if (testing) { overlay = clone(data); return true; }
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      // Browser storage full: drop more of the old question-by-question detail and try once more.
      try { window.localStorage.setItem(STORE_KEY, JSON.stringify(compact(data, true))); return true; } catch (e2) { return false; }
    }
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* Where the site's top folder is, relative to this page ("." or ".."). */
  var root = document.documentElement.getAttribute('data-root') || '.';
  function url(path) {
    path = String(path || '').replace(/^\/+/, '');
    return root === '.' ? path : root.replace(/\/+$/, '') + '/' + path;
  }
  /* Resolve kit/ folder directly from this script's URL so shared assets (e.g. kit/audio)
     always load from the hub root even on older pages that omit data-root="..". */
  var kitBaseUrl = '';
  var hubRootUrl = '';
  try {
    var curScript = document.currentScript && document.currentScript.src;
    if (!curScript && typeof document !== 'undefined') {
      var allScripts = document.getElementsByTagName('script');
      for (var si = allScripts.length - 1; si >= 0; si--) {
        if (/\/kit\/kit\.js(?:[?#]|$)/i.test(allScripts[si].src || '')) { curScript = allScripts[si].src; break; }
      }
    }
    if (curScript) {
      var kitMatch = String(curScript).match(/^(.*)\/kit\.js(?:[?#].*)?$/);
      if (kitMatch) {
        kitBaseUrl = kitMatch[1];
        hubRootUrl = new URL('../', kitBaseUrl + '/').href;
      }
    }
  } catch (e) {}

  /* Relative hub activity path (e.g. "maths/addition.html"), matching kit/stars.js. */
  function activity() {
    if (typeof location === 'undefined') return '';
    var here = String(location.href || '').split('#')[0].split('?')[0];
    if (hubRootUrl && here.indexOf(hubRootUrl) === 0) {
      var rel = here.slice(hubRootUrl.length);
      try { rel = decodeURI(rel); } catch (e) {}
      if (!rel || /\/$/.test(rel)) rel += 'index.html';
      else if (!/\.[a-z0-9]+$/i.test(rel)) rel += '.html';
      return rel.replace(/^\/+/, '');
    }
    var p = String(location.pathname || '').replace(/^\/+/, '');
    p = p.replace(/^Learning-hub\//i, '');
    if (!p || /\/$/.test(p)) p += 'index.html';
    else if (!/\.[a-z0-9]+$/i.test(p)) p += '.html';
    return p;
  }

  /* ---------- Contents list (list.txt) ----------
     "@ Section | picture | short text | link"   describes a section tile
     "Section | Group | Title | Page | Picture"  is one activity
     Lines starting with # are notes and are ignored. */
  function parseList(text) {
    var sections = [];
    var items = [];
    String(text || '').split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim();
      if (!line || line.charAt(0) === '#') return;
      if (line.charAt(0) === '@') {
        var s = line.slice(1).split('|').map(function (x) { return x.trim(); });
        if (s[0]) sections.push({ name: s[0], emoji: s[1] || '⭐', text: s[2] || '', link: s[3] || '' });
        return;
      }
      var p = line.split('|').map(function (x) { return x.trim(); });
      if (p.length < 4 || !p[0] || !p[2] || !p[3]) return;
      items.push({ section: p[0], group: p[1] || '', title: p[2], page: p[3], picture: p[4] || '⭐' });
    });
    return { sections: sections, items: items };
  }

  /* A tile picture can be an emoji or an image (a web link or a file on the site). */
  function isImage(value) {
    return /^(https?:)?\/\//i.test(value) || /\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(value);
  }
  function picture(value, fallback) {
    value = String(value || '').trim();
    fallback = fallback || '⭐';
    if (isImage(value)) {
      var src = /^(https?:)?\/\//i.test(value) ? value : url(value);
      return '<img class="tile-img" src="' + esc(src) + '" alt="" loading="lazy" ' +
        'data-fallback="' + esc(fallback) + '" onerror="Kit.pictureFailed(this)">';
    }
    return '<span class="tile-emoji" aria-hidden="true">' + esc(value || fallback) + '</span>';
  }
  /* If an image can't load, show the emoji instead of a broken picture. */
  function pictureFailed(img) {
    var span = document.createElement('span');
    span.className = 'tile-emoji';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = img.getAttribute('data-fallback') || '⭐';
    if (img.parentNode) img.parentNode.replaceChild(span, img);
  }

  function loadList() {
    return fetch(url('list.txt'), { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('list.txt missing'); return r.text(); })
      .then(parseList);
  }

  /* ---------- Results ---------- */
  /* A result with a "session" id replaces the earlier result from the same
     session. Games save after every round this way, so stopping half-way
     keeps the stars already earned, and each sitting is one line in the history. */
  function saveResult(result) {
    var data = readStore();
    result = Object.assign({ finishedAt: new Date().toISOString() }, result);
    var at = -1;
    if (result.session) {
      for (var i = data.results.length - 1; i >= 0; i--) {
        var r = data.results[i];
        if (r && r.activity === result.activity && r.session === result.session) { at = i; break; }
      }
    }
    if (at >= 0) data.results[at] = result; else data.results.push(result);
    return writeStore(data);
  }

  /* Takes one sitting (and its stars) out of the record: for a grown-up removing a test that
     slipped through. The game's stage stays where it is. Returns true if it was found. */
  function removeResult(activity, session, finishedAt) {
    var data = readStore(), before = data.results.length;
    data.results = data.results.filter(function (r) {
      if (!r || r.activity !== activity) return true;
      return session ? r.session !== session : r.finishedAt !== finishedAt;
    });
    if (data.results.length === before) return false;
    writeStore(data);
    return true;
  }

  function resultsFor(activity) {
    return readStore().results.filter(function (r) { return r && r.activity === activity; });
  }

  function allResults() { return readStore().results.slice(); }

  /* ---------- Stars ----------
     Most activities (like a story) count their best go only, so watching the
     same story again can't add stars. Results marked "adds: true" come from
     games that make a brand-new round every time, so every go counts. */
  function starSummary(results) {
    var acts = {};
    // Stars from old sittings folded into the bank count first (they are never lost).
    var bank = readStore().settings['stars:bank'] || {};
    Object.keys(bank).forEach(function (k) {
      var b = bank[k] || {};
      acts[k] = { stars: 0, best: Number(b.best) || 0, sum: Number(b.sum) || 0, total: 0, times: Number(b.times) || 0,
        last: '', title: b.title || '', adds: !!b.adds };
    });
    (results || allResults()).forEach(function (r) {
      if (!r || !r.activity || banked(bank, r)) return;
      var a = acts[r.activity] || (acts[r.activity] = { stars: 0, best: 0, sum: 0, total: 0, times: 0, last: '', title: '', adds: false });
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

  /* ---------- Backup ---------- */
  function exportData() {
    return { app: 'learning-hub', version: 1, exportedAt: new Date().toISOString(), data: readStore() };
  }

  /* Adds results from a backup to the ones already here (nothing is deleted).
     Game levels ("progress:" settings) come back too, if the backup is further on.
     Returns how many results were added, or -1 if the file isn't a backup. */
  function importData(backup) {
    var src = (backup && backup.data && Array.isArray(backup.data.results)) ? backup.data
      : (backup && Array.isArray(backup.results) ? backup : null);
    var incoming = src ? src.results : null;
    if (!incoming) return -1;
    var data = readStore();
    function keyOf(r) { return r.session ? r.activity + '|session|' + r.session : r.activity + '|' + r.finishedAt; }
    var seen = {};
    data.results.forEach(function (r, i) { if (r) seen[keyOf(r)] = i; });
    var added = 0;
    incoming.forEach(function (r) {
      if (!r || !r.activity) return;
      var key = keyOf(r);
      if (Object.prototype.hasOwnProperty.call(seen, key)) {
        // The same game sitting saved twice (e.g. a backup made half-way): keep the later one.
        var mine = data.results[seen[key]];
        if (r.session && String(r.finishedAt || '') > String((mine && mine.finishedAt) || '')) data.results[seen[key]] = r;
        return;
      }
      seen[key] = data.results.length;
      data.results.push(r);
      added++;
    });
    var theirSettings = (src && src.settings && typeof src.settings === 'object') ? src.settings : {};
    // The bank: for each activity keep whichever bank reaches further forward in time.
    var theirBank = theirSettings['stars:bank'];
    if (theirBank && typeof theirBank === 'object') {
      var myBank = bankOf(data);
      Object.keys(theirBank).forEach(function (k) {
        var t = theirBank[k], m = myBank[k];
        if (t && typeof t === 'object' && String(t.until || '') > String((m && m.until) || '')) myBank[k] = clone(t);
      });
    }
    Object.keys(theirSettings).forEach(function (k) {
      if (k.indexOf('progress:') !== 0) return;
      var theirs = theirSettings[k], mine = data.settings[k];
      if (theirs && typeof theirs === 'object' && (!mine || (Number(theirs.rounds) || 0) > (Number(mine.rounds) || 0))) {
        data.settings[k] = theirs;
      }
    });
    // Merge permanent analytics rollups (keep whichever activity has more total evidence)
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
    if (theirSettings['stars:effort'] != null) {
      var mineEff = Number(data.settings['stars:effort']) || 0;
      var theirEff = Number(theirSettings['stars:effort']) || 0;
      if (theirEff > mineEff && theirEff < 100) data.settings['stars:effort'] = theirEff;
    }
    var theirBase = theirSettings['baseline:v1'];
    if (theirBase && typeof theirBase === 'object') {
      var myBase = data.settings['baseline:v1'];
      if (!myBase || typeof myBase !== 'object') {
        data.settings['baseline:v1'] = clone(theirBase);
      } else {
        if (theirBase.startedAt && (!myBase.startedAt || String(theirBase.startedAt) < String(myBase.startedAt))) {
          myBase.startedAt = theirBase.startedAt;
        }
        if (!myBase.games || typeof myBase.games !== 'object') myBase.games = {};
        Object.keys(theirBase.games || {}).forEach(function (act) {
          var tb = theirBase.games[act], mb = myBase.games[act];
          if (tb && (!mb || (tb.at && (!mb.at || String(tb.at) < String(mb.at))))) {
            myBase.games[act] = clone(tb);
          }
        });
      }
    }
    // Merge Child Sensory Profile (adopt incoming profile when present)
    if (theirSettings.sensory && typeof theirSettings.sensory === 'object') {
      data.settings.sensory = Object.assign({}, data.settings.sensory || {}, clone(theirSettings.sensory));
    }
    // Merge Now & Next daily plan (prefer newer date; on same date keep whichever has more progress/steps)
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
          if (tDone > mDone || (tDone === mDone && tp.steps.length > mp.steps.length)) takePlan = true;
        }
      }
      if (takePlan) data.settings['plan:today'] = clone(tp);
    }
    // Merge parent chapter visibility overrides (active / completed / locked)
    if (theirSettings['chapters:overrides'] && typeof theirSettings['chapters:overrides'] === 'object') {
      var myOv = (data.settings['chapters:overrides'] && typeof data.settings['chapters:overrides'] === 'object')
        ? data.settings['chapters:overrides'] : {};
      var theirOv = theirSettings['chapters:overrides'];
      Object.keys(theirOv).forEach(function (act) {
        var v = theirOv[act];
        if (v === 'active' || v === 'completed' || v === 'locked') myOv[act] = v;
        else if (v === 'auto' && !myOv[act]) myOv[act] = 'auto';
      });
      data.settings['chapters:overrides'] = myOv;
    }
    var bankNow = bankOf(data);
    data.results = data.results.filter(function (r) { return !banked(bankNow, r); });
    data.results.sort(byTime);
    writeStore(data);
    return added;
  }

  /* ---------- Settings ---------- */
  function setting(name, value) {
    var data = readStore();
    if (arguments.length > 1) {
      data.settings[name] = value;
      writeStore(data);
      return value;
    }
    return data.settings[name];
  }

  /* ---------- Read aloud (Pre-baked Warm British MP3 sprite packs + en-GB Speech fallback) ---------- */
  var chosenVoice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    var voices = window.speechSynthesis.getVoices() || [];
    chosenVoice =
      voices.find(function (v) { return /en[-_]GB/i.test(v.lang) && /google uk english female|libby|sonia|serena|kate|martha|hazel|female/i.test(v.name); }) ||
      voices.find(function (v) { return /en[-_]GB/i.test(v.lang) && /google uk english|daniel|arthur|oliver|natural/i.test(v.name); }) ||
      voices.find(function (v) { return /en[-_]GB/i.test(v.lang); }) ||
      voices.find(function (v) { return /^en/i.test(v.lang); }) ||
      null;
  }
  if ('speechSynthesis' in window) {
    pickVoice();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', pickVoice);
    }
  }

  function normSpeechKey(text) {
    return String(text || '')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F\u200D]/gu, '')
      .replace(/[’‘]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/…/g, '...')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  var voiceEntries = {};       // normKey -> { type:'sprite', url, start, dur } | { type:'clip', url }
  var voicePacksLoaded = {};   // baseDir -> Promise
  var pendingVoicePacks = [];
  var spriteRawCache = {};     // packUrl -> Promise<ArrayBuffer>
  var spriteBufCache = {};     // packUrl -> Promise<AudioBuffer>

  function prefetchRawPack(packUrl) {
    if (spriteRawCache[packUrl]) return spriteRawCache[packUrl];
    if (typeof fetch !== 'function') return Promise.reject(new Error('no-fetch'));
    spriteRawCache[packUrl] = fetch(packUrl).then(function (r) {
      if (!r.ok) throw new Error('pack-http-' + r.status);
      return r.arrayBuffer();
    });
    spriteRawCache[packUrl].catch(function () { delete spriteRawCache[packUrl]; });
    return spriteRawCache[packUrl];
  }

  function getVoiceCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = audioCtx || new AC();
    return audioCtx;
  }

  function loadSpriteBuffer(packUrl) {
    if (spriteBufCache[packUrl]) return spriteBufCache[packUrl];
    var ctx = getVoiceCtx();
    if (!ctx) return Promise.reject(new Error('no-audio-ctx'));
    spriteBufCache[packUrl] = prefetchRawPack(packUrl).then(function (arr) {
      return ctx.decodeAudioData(arr.slice(0));
    });
    spriteBufCache[packUrl].catch(function () { delete spriteBufCache[packUrl]; });
    return spriteBufCache[packUrl];
  }

  function loadVoicePack(dirUrl) {
    var base = String(dirUrl || '').replace(/\/+$/, '');
    if (!base) return Promise.resolve(0);
    if (voicePacksLoaded[base]) return voicePacksLoaded[base];
    if (typeof fetch !== 'function') return Promise.resolve(0);
    var p = fetch(base + '/manifest.json?v=3')
      .then(function (r) { if (!r.ok) throw new Error('manifest'); return r.json(); })
      .then(function (m) {
        var count = 0;
        if (m && m.v === 2 && Array.isArray(m.packs) && m.sprites) {
          Object.keys(m.sprites).forEach(function (k) {
            var sp = m.sprites[k];
            if (Array.isArray(sp) && sp.length >= 3 && m.packs[sp[0]]) {
              voiceEntries[k] = {
                type: 'sprite',
                url: base + '/' + m.packs[sp[0]] + '?v=3',
                start: Number(sp[1]) || 0,
                dur: Number(sp[2]) || 0
              };
              count++;
            }
          });
          // Warm-fetch the pack bytes gently in background so first click plays with ~0ms lag
          m.packs.forEach(function (file) {
            if (file) prefetchRawPack(base + '/' + file + '?v=3').catch(function () {});
          });
        } else if (m && m.clips) {
          Object.keys(m.clips).forEach(function (k) {
            if (m.clips[k]) {
              voiceEntries[k] = { type: 'clip', url: base + '/' + m.clips[k] };
              count++;
            }
          });
        }
        return count;
      })
      .catch(function () { return 0; });
    voicePacksLoaded[base] = p;
    pendingVoicePacks.push(p);
    p.then(function () {
      var idx = pendingVoicePacks.indexOf(p);
      if (idx >= 0) pendingVoicePacks.splice(idx, 1);
    });
    return p;
  }

  function readyVoicePacks(timeoutMs) {
    if (!pendingVoicePacks.length) return Promise.resolve();
    var all = Promise.all(pendingVoicePacks.slice());
    var ms = typeof timeoutMs === 'number' ? timeoutMs : 350;
    return Promise.race([all, new Promise(function (r) { setTimeout(r, ms); })]);
  }

  var NUM_WORDS = [
    'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'
  ];

  function lookupVoiceEntry(text) {
    var k = normSpeechKey(text);
    if (!k) return null;
    if (voiceEntries[k]) return voiceEntries[k];
    if (k.slice(-1) === '!' && voiceEntries[k.slice(0, -1) + '.']) return voiceEntries[k.slice(0, -1) + '.'];
    if (k.slice(-1) === '.' && voiceEntries[k.slice(0, -1) + '!']) return voiceEntries[k.slice(0, -1) + '!'];
    var bare = k.replace(/[.!?]+$/, '');
    if (bare && voiceEntries[bare]) return voiceEntries[bare];
    if (bare && voiceEntries[bare + '.']) return voiceEntries[bare + '.'];
    if (/^\d{1,2}$/.test(bare)) {
      var n = parseInt(bare, 10);
      if (n >= 0 && n < NUM_WORDS.length && voiceEntries[NUM_WORDS[n]]) return voiceEntries[NUM_WORDS[n]];
    }
    return null;
  }

  function lookupVoiceClip(text) {
    var e = lookupVoiceEntry(text);
    return e ? e.url : null;
  }

  function hasVoiceClip(text) { return !!lookupVoiceEntry(text); }

  if (typeof document !== 'undefined' && typeof fetch === 'function') {
    loadVoicePack(kitBaseUrl ? (kitBaseUrl + '/audio') : url('kit/audio'));
  }

  var lastUtterance = null;   // kept so Chrome doesn't drop it before it finishes
  var currentAudio = null;
  var currentSource = null;
  var currentFinish = null;
  var audioPlaying = false;
  var speakToken = 0;

  function stopSpeaking() {
    speakToken++;
    audioPlaying = false;
    var pendingFinish = currentFinish;
    currentFinish = null;
    if (currentSource) {
      try {
        currentSource.onended = null;
        currentSource.stop();
      } catch (e) {}
      currentSource = null;
    }
    if (currentAudio) {
      try {
        currentAudio.onplay = currentAudio.onended = currentAudio.onerror = null;
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (e) {}
      currentAudio = null;
    }
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
    if (pendingFinish) {
      try { pendingFinish(); } catch (e) {}
    }
  }

  function isSpeaking() {
    if (audioPlaying) return true;
    try { return 'speechSynthesis' in window && window.speechSynthesis.speaking; } catch (e) { return false; }
  }

  function speakViaSynth(text, opts, token) {
    var onstart = opts && typeof opts.onstart === 'function' ? opts.onstart : null;
    var onend = opts && typeof opts.onend === 'function' ? opts.onend : null;
    if (!('speechSynthesis' in window) || !text) {
      if (onend) onend();
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      if (chosenVoice) u.voice = chosenVoice;
      u.lang = (chosenVoice && chosenVoice.lang) || 'en-GB';
      var baseRate = (opts && opts.rate) || 0.9;
      var sRate = sensory().voiceRate;
      u.rate = Math.max(0.65, Math.min(1.25, baseRate * sRate));
      u.pitch = (opts && opts.pitch) || 1;
      var finished = false;
      var finish = function () {
        if (finished) return;
        finished = true;
        if (currentFinish === finish) currentFinish = null;
        if (lastUtterance === u) lastUtterance = null;
        if (onend) onend();
      };
      currentFinish = finish;
      u.onstart = function () {
        if (token === speakToken && onstart) onstart();
      };
      u.onend = u.onerror = finish;
      lastUtterance = u;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) {
      if (onend) onend();
      return false;
    }
  }

  /* Kit.speak(text) / Kit.playVoice(text, opts) plays a pre-baked warm British clip
     (v2 Audio Sprite via Web Audio or v1 MP3 clip), falling back smoothly to en-GB Web Speech.
     Calls opts.onend once when playback finishes or is stopped. */
  function playVoice(text, opts) {
    opts = opts || {};
    var onstart = typeof opts.onstart === 'function' ? opts.onstart : null;
    var onend = typeof opts.onend === 'function' ? opts.onend : null;
    if (!text) { if (onend) onend(); return false; }
    stopSpeaking();
    var token = speakToken;
    var entry = opts.preferAudio === false ? null : lookupVoiceEntry(text);

    if (entry && entry.type === 'sprite') {
      var ctx = getVoiceCtx();
      if (ctx) {
        audioPlaying = true;
        var settled = false;
        var finish = function () {
          if (settled) return;
          settled = true;
          if (currentFinish === finish) currentFinish = null;
          audioPlaying = false;
          if (onend) onend();
        };
        currentFinish = finish;
        var resumeP = ctx.state === 'suspended' ? ctx.resume().catch(function () {}) : Promise.resolve();
        Promise.all([resumeP, loadSpriteBuffer(entry.url)]).then(function (res) {
          if (token !== speakToken || settled) return;
          var buf = res[1];
          if (!buf || ctx.state === 'suspended') {
            audioPlaying = false;
            if (currentFinish === finish) currentFinish = null;
            speakViaSynth(text, opts, token);
            return;
          }
          var start = Math.max(0, Math.min(entry.start, Math.max(0, buf.duration - 0.05)));
          var dur = Math.max(0.05, Math.min(entry.dur, buf.duration - start));
          var src = ctx.createBufferSource();
          var rate = sensory().voiceRate || 1.0;
          src.playbackRate.value = rate;
          var gain = ctx.createGain();
          var now = ctx.currentTime;
          var playDur = dur / rate;
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(1.0, now + 0.008);
          if (playDur > 0.03) {
            gain.gain.setValueAtTime(1.0, now + playDur - 0.012);
            gain.gain.linearRampToValueAtTime(0.001, now + playDur);
          }
          src.buffer = buf;
          src.connect(gain);
          gain.connect(ctx.destination);
          currentSource = src;
          src.onended = function () {
            if (currentSource === src) currentSource = null;
            finish();
          };
          src.start(now, start, dur);
          if (onstart) onstart();
        }).catch(function () {
          if (token !== speakToken || settled) return;
          audioPlaying = false;
          if (currentFinish === finish) currentFinish = null;
          speakViaSynth(text, opts, token);
        });
        return true;
      }
    }

    if (entry && entry.type === 'clip' && typeof Audio === 'function') {
      try {
        var a = new Audio(entry.url);
        a.preload = 'auto';
        a.playbackRate = sensory().voiceRate || 1.0;
        currentAudio = a;
        audioPlaying = true;
        var clipSettled = false;
        var clipFinish = function () {
          if (clipSettled) return;
          clipSettled = true;
          if (currentFinish === clipFinish) currentFinish = null;
          if (currentAudio === a) { currentAudio = null; audioPlaying = false; }
          if (onend) onend();
        };
        currentFinish = clipFinish;
        var fallback = function () {
          if (clipSettled) return;
          if (currentAudio === a) { currentAudio = null; audioPlaying = false; }
          if (currentFinish === clipFinish) currentFinish = null;
          if (token !== speakToken) { clipFinish(); return; }
          clipSettled = true;
          speakViaSynth(text, opts, token);
        };
        a.onplay = function () {
          if (token === speakToken && onstart) onstart();
        };
        a.onended = clipFinish;
        a.onerror = fallback;
        var p = a.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function (err) {
            if (err && err.name === 'NotAllowedError') clipFinish();
            else fallback();
          });
        }
        return true;
      } catch (e) {
        return speakViaSynth(text, opts, token);
      }
    }

    return speakViaSynth(text, opts, token);
  }

  function speak(text, opts) { return playVoice(text, opts); }

  /* ---------- Soft sounds ---------- */
  var audioCtx = null;
  function tone(freq, start, length, ctx) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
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
  function soundsOn() { return setting('sounds') !== false; }
  function chime(big) {
    if (!soundsOn()) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      tone(659.25, 0, 0.35, audioCtx);
      tone(880, 0.12, 0.45, audioCtx);
      if (big) tone(1046.5, 0.26, 0.6, audioCtx);
    } catch (e) {}
  }

  /* ---------- The grown-ups lock (Kas, 22 Nov 2026) ----------
     A child changed Addition's stage with one tap on 👪. Every 👪 button now needs a press-and-hold of about
     a second (touch, mouse, or holding Enter/Space); a quick tap just says "Grown-ups: press and hold".
     Games only mark the button: <button data-grownups …>. Nothing else in the game changes. */
  var HOLD_MS = 900;
  (function grownupsLock() {
    if (typeof document === 'undefined') return;
    var timer = 0, holding = null, opening = null, opened = null, openedAt = 0, tip = null, tipTimer = 0;
    function find(e) { var t = e.target; return t && t.closest ? t.closest('[data-grownups]') : null; }
    function style() {
      if (document.getElementById('kit-grownups-style')) return;
      var st = document.createElement('style');
      st.id = 'kit-grownups-style';
      st.textContent = '@keyframes kitHold{from{outline-offset:12px;outline-color:rgba(245,158,11,.15)}to{outline-offset:2px;outline-color:#f59e0b}}' +
        '[data-grownups].kit-holding{outline:3px solid #f59e0b;animation:kitHold ' + HOLD_MS + 'ms linear forwards}' +
        '.kit-gu-tip{position:fixed;z-index:2147483000;background:#1f2937;color:#fff;font:600 14px/1.3 system-ui,sans-serif;padding:8px 12px;border-radius:10px;' +
        'box-shadow:0 6px 18px rgba(0,0,0,.3);pointer-events:none;opacity:0;transition:opacity .2s}.kit-gu-tip.show{opacity:1}';
      document.head.appendChild(st);
    }
    function hint(el) {
      style();
      if (!tip) { tip = document.createElement('div'); tip.className = 'kit-gu-tip'; tip.setAttribute('role', 'status'); tip.textContent = 'Grown-ups: press and hold'; document.body.appendChild(tip); }
      var r = el.getBoundingClientRect();
      tip.style.left = Math.max(8, Math.min(window.innerWidth - 220, r.left)) + 'px';
      tip.style.top = (r.bottom + 8 > window.innerHeight - 40 ? r.top - 44 : r.bottom + 8) + 'px';
      tip.classList.add('show');
      clearTimeout(tipTimer);
      tipTimer = setTimeout(function () { tip.classList.remove('show'); }, 1800);
    }
    function stop() { clearTimeout(timer); if (holding) holding.classList.remove('kit-holding'); holding = null; }
    function start(el) {
      stop(); style();
      holding = el; el.classList.add('kit-holding');
      timer = setTimeout(function () {
        stop();
        opening = el;
        try { el.click(); } finally { opening = null; opened = el; openedAt = Date.now(); }
      }, HOLD_MS);
    }
    document.addEventListener('pointerdown', function (e) { var el = find(e); if (el && e.button === 0) start(el); }, true);
    ['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, stop, true); });
    document.addEventListener('keydown', function (e) {
      var el = find(e);
      if (!el || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      if (!e.repeat) start(el);
    }, true);
    document.addEventListener('keyup', function (e) { if (find(e)) { e.preventDefault(); stop(); } }, true);
    // Any click that isn't the hold finishing is stopped before the game sees it.
    document.addEventListener('click', function (e) {
      var el = find(e);
      if (!el || el === opening) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (el === opened && Date.now() - openedAt < 1500) { opened = null; return; }   // the finger lifting after a hold
      hint(el);
    }, true);
  })();

  /* ---------- Sensory Profile (applied hub-wide from 👪 panel) ---------- */
  function sensory() {
    var raw = setting('sensory');
    if (window.HubCore && HubCore.normalizeSensory) return HubCore.normalizeSensory(raw);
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
  function applySensory() {
    var s = sensory();
    if (typeof document === 'undefined' || !document.documentElement) return s;
    var el = document.documentElement;
    if (s.calmVisuals) el.setAttribute('data-calm', '1'); else el.removeAttribute('data-calm');
    if (s.spaciousText) el.setAttribute('data-spacious', '1'); else el.removeAttribute('data-spacious');
    if (s.readingRuler) el.setAttribute('data-ruler', '1'); else el.removeAttribute('data-ruler');
    return s;
  }
  function setSensory(patch) {
    var cur = sensory();
    var next = Object.assign({}, cur, patch || {});
    setting('sensory', next);
    return applySensory();
  }
  function sittingLength() { return sensory().sittingLength || 10; }
  applySensory();

  /* ---------- Optional "Now & Next" Visual Schedule ---------- */
  function isoDay() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function getPlan() {
    var raw = setting('plan:today');
    if (window.HubCore && HubCore.normalizePlan) return HubCore.normalizePlan(raw);
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.steps) || !raw.steps.length) return null;
    if (!raw.keepUntilDone && raw.date && raw.date !== isoDay()) return null;
    return raw;
  }
  function setPlan(steps, opts) {
    opts = opts || {};
    var p = window.HubCore && HubCore.createPlan
      ? HubCore.createPlan(steps, opts)
      : (Array.isArray(steps) && steps.length ? { date: opts.date || isoDay(), keepUntilDone: !!opts.keepUntilDone, steps: steps.slice(0, 4) } : null);
    setting('plan:today', p);
    return p;
  }
  function clearPlan() { setting('plan:today', null); }
  function tickPlan(activity) {
    var cur = getPlan();
    if (!cur) return { changed: false, allDone: false, plan: null };
    if (window.HubCore && HubCore.tickPlanStep) {
      var res = HubCore.tickPlanStep(cur, activity);
      if (res.changed) setting('plan:today', res.plan);
      return res;
    }
    var key = String(activity || '').replace(/^\/+/, '').split(/[?#]/)[0];
    var changed = false;
    cur.steps.forEach(function (st) {
      if (!changed && !st.done && String(st.activity || '').replace(/^\/+/, '').split(/[?#]/)[0] === key) {
        st.done = true;
        changed = true;
      }
    });
    if (changed) setting('plan:today', cur);
    return { changed: changed, allDone: cur.steps.every(function (st) { return !!st.done; }), plan: cur };
  }

  function renderNowNext(hostId) {
    var host = typeof hostId === 'string' ? document.getElementById(hostId) : hostId;
    if (!host) return;
    var plan = getPlan();
    if (!plan || !plan.steps || !plan.steps.length) {
      host.innerHTML = '';
      host.hidden = true;
      return;
    }
    var doneCount = plan.steps.filter(function (st) { return !!st.done; }).length;
    var allDone = doneCount === plan.steps.length;
    var firstTodo = -1;
    for (var i = 0; i < plan.steps.length; i++) {
      if (!plan.steps[i].done) { firstTodo = i; break; }
    }
    host.hidden = false;
    if (allDone) {
      host.innerHTML = '<section class="now-next" aria-label="Now and Next plan">' +
        '<div class="nn-done-banner">' +
        '<div class="nn-done-text"><strong>All done for today!</strong> You finished all ' + plan.steps.length + ' steps. Pick anything you like next.</div>' +
        '<button type="button" class="btn-secondary" id="nnClearDone">Free choice</button>' +
        '</div></section>';
      var btn = document.getElementById('nnClearDone');
      if (btn) btn.addEventListener('click', function () { clearPlan(); renderNowNext(host); });
      return;
    }
    var cards = plan.steps.map(function (st, idx) {
      var cls = st.done ? 'nn-step is-done' : (idx === firstTodo ? 'nn-step is-now' : 'nn-step');
      var kicker = st.done ? '✓ Done' : (idx === firstTodo ? 'Now' : (idx === firstTodo + 1 ? 'Next' : 'Then'));
      return '<a class="' + cls + '" href="' + esc(url(st.href || st.activity)) + '">' +
        '<span class="nn-step-emoji" aria-hidden="true">' + esc(st.emoji || '⭐') + '</span>' +
        '<span class="nn-step-body">' +
          '<span class="nn-step-kicker">' + kicker + '</span>' +
          '<span class="nn-step-name">' + esc(st.title) + '</span>' +
        '</span></a>';
    }).join('');
    host.innerHTML = '<section class="now-next" aria-label="Now and Next plan">' +
      '<div class="nn-head">' +
        '<h2 class="nn-title">Now &amp; Next</h2>' +
        '<span class="nn-meta">' + doneCount + ' of ' + plan.steps.length + ' done · or pick anything below</span>' +
      '</div>' +
      '<div class="nn-steps">' + cards + '</div>' +
      '</section>';
  }

  /* ---------- Portable Device Sync Codes ---------- */
  function encodeSyncCode() {
    if (window.HubCore && HubCore.encodeSyncCode) return HubCore.encodeSyncCode(readStore());
    return '';
  }
  function decodeSyncCode(raw) {
    if (window.HubCore && HubCore.decodeSyncCode) return HubCore.decodeSyncCode(raw);
    return { ok: false, error: 'Sync helper not loaded.' };
  }
  function applySyncCode(raw, mode) {
    var dec = decodeSyncCode(raw);
    if (!dec.ok) return dec;
    if (mode === 'replace') {
      writeStore(dec.data);
      applySensory();
      return { ok: true, mode: 'replace', count: dec.data.results.length };
    }
    var added = importData({ data: dec.data });
    if (added < 0) return { ok: false, error: 'Could not merge that sync code.' };
    applySensory();
    return { ok: true, mode: 'merge', added: added, count: dec.data.results.length };
  }

  /* ---------- Progressive Chapter Visibility (Active vs. Completed Shelf) ---------- */
  function unwrapProgress(raw) {
    if (!raw || typeof raw !== 'object') return null;
    return (raw.data && typeof raw.data === 'object') ? Object.assign({}, raw, raw.data) : raw;
  }
  function localChapterStatus(page, store) {
    var clean = String(page || '').split(/[?#]/)[0];
    if (window.Curriculum && typeof Curriculum.chapterVisibility === 'function') {
      return Curriculum.chapterVisibility(clean, store);
    }
    var st = (store && store.settings) || {};
    var ov = (st['chapters:overrides'] && st['chapters:overrides'][clean]) || 'auto';
    var prog = unwrapProgress(st['progress:' + clean]);
    var auto = 'active';
    if (prog && prog.expert) auto = 'completed';
    if (clean === 'maths/more-or-less.html') {
      var addProg = unwrapProgress(st['progress:maths/addition.html']);
      if (addProg && (addProg.expert || (Number(addProg.level) || 0) >= 8)) auto = 'completed';
    }
    if (clean === 'maths/place-value.html' && !(prog && (Number(prog.level) > 0 || Number(prog.rounds) > 0))) {
      var addP = unwrapProgress(st['progress:maths/addition.html']);
      if (!addP || (!addP.expert && (Number(addP.level) || 0) < 6)) auto = 'locked';
    }
    var status = (ov === 'active' || ov === 'completed' || ov === 'locked') ? ov : auto;
    return { activity: clean, status: status, autoStatus: auto, override: ov };
  }

  /* ---------- Section pages ----------
     Every section page (maths/, reading/ …) is the same: its tiles come from list.txt.
     Mastered or superseded chapters tuck quietly into a collapsible Completed shelf below;
     upcoming locked chapters stay hidden until unlocked automatically or by a grown-up. */
  function renderSection(o) {
    var box = document.getElementById(o.box || 'games');
    if (!box) return;
    var store = readStore();
    var acts = starSummary().acts;
    function badgeFor(page, isCompleted) {
      var a = acts[page];
      var progress = setting('progress:' + page);
      if (isCompleted) {
        var cStars = a ? a.stars : 0;
        return '<span class="tile-level">Completed · tap to revisit</span>' +
          (cStars ? '<span class="tile-badge">⭐ ' + cStars + (cStars === 1 ? ' star' : ' stars') + '</span>' : '');
      }
      if (!a && !progress) return '<span class="tile-badge is-new">New</span>';
      var stars = a ? a.stars : 0;
      return (progress && (progress.label || progress.level) ? '<span class="tile-level">' + esc(progress.label || 'Level ' + progress.level) + '</span>' : '') +
        '<span class="tile-badge">⭐ ' + stars + (stars === 1 ? ' star' : ' stars') + '</span>';
    }
    function tileHtml(it, isCompleted) {
      return '<a class="tile" href="' + esc(url(it.page)) + '">' +
        picture(it.picture, o.emoji || '⭐') +
        '<span class="tile-title">' + esc(it.title) + '</span>' +
        badgeFor(it.page, isCompleted) +
        '</a>';
    }
    loadList().then(function (list) {
      var items = list.items.filter(function (it) { return it.section === o.section; });
      var active = [], completed = [];
      items.forEach(function (it) {
        var vis = localChapterStatus(it.page, store);
        if (vis.status === 'completed') completed.push(it);
        else if (vis.status !== 'locked') active.push(it);
      });
      box.innerHTML = active.map(function (it) { return tileHtml(it, false); }).join('') ||
        (completed.length ? '<p class="message-box">You have completed everything in this section! Open Completed below to play any game again.</p>'
          : '<p class="message-box">' + esc(o.empty || 'Nothing here yet.') + '</p>');

      // Remove any previous Completed shelf before inserting fresh one
      var oldShelf = document.getElementById('completed-shelf');
      if (oldShelf && oldShelf.parentNode) oldShelf.parentNode.removeChild(oldShelf);
      if (completed.length && box.parentNode) {
        var shelf = document.createElement('section');
        shelf.id = 'completed-shelf';
        shelf.className = 'completed-shelf';
        shelf.setAttribute('aria-label', 'Completed games');
        shelf.innerHTML =
          '<button type="button" class="completed-toggle" aria-expanded="false" aria-controls="completed-grid">' +
            '<span aria-hidden="true">✓</span> Completed · ' + completed.length +
          '</button>' +
          '<div class="completed-grid" id="completed-grid" hidden>' +
            completed.map(function (it) { return tileHtml(it, true); }).join('') +
          '</div>';
        box.parentNode.insertBefore(shelf, box.nextSibling);
        var toggle = shelf.querySelector('.completed-toggle');
        var grid = shelf.querySelector('.completed-grid');
        toggle.addEventListener('click', function () {
          var open = toggle.getAttribute('aria-expanded') === 'true';
          toggle.setAttribute('aria-expanded', String(!open));
          grid.hidden = open;
        });
      }
    }).catch(function () {
      box.innerHTML = '<p class="message-box">' + esc(o.failed || 'Sorry, this page did not load. Try refreshing the page.') + '</p>';
    });
  }

  /* While testing, hub pages with the kit's top bar say so. (Games show it in the stars bar.) */
  function showTesting() {
    if (!testing || document.querySelector('.kit-testing')) return;
    var bar = document.querySelector('.topbar');
    if (!bar) return;
    var chip = document.createElement('span');
    chip.className = 'kit-testing';
    chip.textContent = '🧪 Testing – stars not saved';
    bar.appendChild(chip);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showTesting);
  else showTesting();

  /* Shared Hub Phrase Bank: every phrase below is pre-baked in kit/audio/ (warm British Kore voice). */
  var PHRASES = {
    start: [
      "Let's begin!", "Ready? Let's start!", "Let's play!",
      'Watch me do the first one.', "Let's watch how to do it.",
      "Watch me, then it's your turn.", "That's how you do it. Now it's your turn!",
      "Now it's your turn!", 'Your turn!', 'New kind of puzzle!', 'Next stage!',
      'Here is a challenge!', 'A challenge! Give it a go.',
      "Let's try the next one.", 'Next question.', 'Have a look first.',
      'Listen carefully.', 'Where shall we explore?'
    ],
    praise: [
      'Brilliant!', 'Spot on!', 'Great!', 'You got it!', 'Super!', 'Well done!',
      "Yes, that's right!", 'Yes, that is right!', 'Yes! First try!',
      'Nice work!', 'Good thinking!', 'Lovely!', 'Fantastic!', 'You did it!',
      'Great spotting!', 'Great listening!', 'Great reading!', 'Great counting!'
    ],
    retry: [
      'Try again.', 'Look closely.', 'Have another look.',
      'Not that one. Try another.', 'Not that one. Here is a clue.',
      'Almost! Have another try.', 'Take your time.', 'Have a think.',
      "Let's look together.", "Let's try that one together.",
      "That's okay. Try another one.", 'Close! Have one more look.',
      'Here is a little clue.', 'Tap the glowing one to keep going.'
    ],
    calm: [
      "Slow down — let's look together.",
      'Take a slow breath and look closely.',
      'Take a slow breath and look at the map.',
      'Pause a moment, then choose.',
      'No rush — look carefully first.',
      "Let's slow down a little."
    ],
    finish: [
      'All done! Well done!', 'All ten done! Well done!',
      'All ten done! Brilliant describing!',
      'Well done for finishing that challenge!',
      "That's ten questions! Well done.",
      "That's ten questions! Have a rest, or keep going.",
      "That's ten sums! Well done.",
      "That's ten sentences! Have a rest, or keep going.",
      "That's ten space cards! Well done.",
      "That's ten places! Well done.",
      'Have a rest, or keep going.', 'Great work today!',
      'You earned a star!', 'You finished the whole set! Well done!'
    ],
    stem: [
      'Which one is right?', 'Tap the right answer.', 'Find the mistake and tap it.',
      'How many?', 'Which has more?', 'Which has less?', 'Are they the same?',
      'What comes next?', 'Which planet is this?', 'What is this in space?',
      'Which continent is highlighted on the map?',
      'Which country is marked on the map?',
      'Which country does this flag belong to?'
    ],
    number: [
      'Zero', 'One', 'Two', 'Three', 'Four', 'Five',
      'Six', 'Seven', 'Eight', 'Nine', 'Ten',
      'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen',
      'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'
    ]
  };
  var lastPhraseByGroup = {};
  function pickPhrase(group, subset) {
    var list = Array.isArray(subset) && subset.length ? subset : PHRASES[group];
    if (!list || !list.length) return '';
    if (list.length === 1) return list[0];
    var prev = lastPhraseByGroup[group];
    var pick = list[Math.floor(Math.random() * list.length)];
    for (var i = 0; i < 4 && pick === prev; i++) {
      pick = list[Math.floor(Math.random() * list.length)];
    }
    lastPhraseByGroup[group] = pick;
    return pick;
  }
  function sayPhrase(group, opts) {
    var text = pickPhrase(group, opts && opts.subset);
    if (text) playVoice(text, opts);
    return text;
  }

  window.Kit = {
    esc: esc,
    url: url,
    root: root,
    activity: activity,
    parseList: parseList,
    loadList: loadList,
    picture: picture,
    pictureFailed: pictureFailed,
    saveResult: saveResult,
    resultsFor: resultsFor,
    allResults: allResults,
    rawStore: function () { return clone(readStore()); },
    load: function () { return clone(readStore()); },
    starSummary: starSummary,
    exportData: exportData,
    importData: importData,
    setting: setting,
    normSpeechKey: normSpeechKey,
    loadVoicePack: loadVoicePack,
    readyVoicePacks: readyVoicePacks,
    lookupVoiceClip: lookupVoiceClip,
    hasVoiceClip: hasVoiceClip,
    PHRASES: PHRASES,
    pickPhrase: pickPhrase,
    sayPhrase: sayPhrase,
    playVoice: playVoice,
    speak: speak,
    stopSpeaking: stopSpeaking,
    isSpeaking: isSpeaking,
    chime: chime,
    soundsOn: soundsOn,
    voice: function () { return chosenVoice; },
    renderSection: renderSection,
    sensory: sensory,
    setSensory: setSensory,
    applySensory: applySensory,
    sittingLength: sittingLength,
    getPlan: getPlan,
    setPlan: setPlan,
    clearPlan: clearPlan,
    tickPlan: tickPlan,
    renderNowNext: renderNowNext,
    encodeSyncCode: encodeSyncCode,
    decodeSyncCode: decodeSyncCode,
    applySyncCode: applySyncCode,
    removeResult: removeResult,
    testingUntil: testingUntil,
    setTesting: setTesting,
    grownupsHoldMs: HOLD_MS
  };
})();
