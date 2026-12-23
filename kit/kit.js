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

   Persistence is owned by kit/store.js (window.Store), loaded before kit.js on every hub page.
   Kit delegates read/write/compaction/banking/backup/testing to window.Store with a minimal
   fallback for isolated previews. */
(function () {
  'use strict';

  var STORE_KEY = 'learninghub:v1';
  var TEST_KEY = 'learninghub:testing';

  function emptyStore() { return { v: 1, results: [], settings: {} }; }
  function clone(d) { return JSON.parse(JSON.stringify(d)); }
  function store() { return (typeof window !== 'undefined' && window.Store) ? window.Store : null; }

  /* ---------- Testing on this device (delegated to window.Store) ---------- */
  function testingUntil() {
    var s = store();
    if (s) return s.testingUntil();
    try { var t = Number(window.localStorage.getItem(TEST_KEY)) || 0; return t > Date.now() ? t : 0; } catch (e) { return 0; }
  }
  var testing = !!testingUntil();
  var overlay = null;
  function setTesting(minutes) {
    var s = store();
    if (s) {
      s.setTesting(minutes);
    } else {
      try {
        if (minutes > 0) window.localStorage.setItem(TEST_KEY, String(Date.now() + minutes * 60000));
        else window.localStorage.removeItem(TEST_KEY);
      } catch (e) {}
      overlay = null;
    }
    testing = !!testingUntil();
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
    var s = store();
    if (s) return s.read();
    if (testing && overlay) return clone(overlay);
    try {
      return tidy(JSON.parse(window.localStorage.getItem(STORE_KEY)));
    } catch (e) {
      return emptyStore();
    }
  }

  function writeStore(data) {
    var s = store();
    if (s) return s.write(data);
    if (testing) { overlay = clone(data); return true; }
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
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

  /* An app with chapters (<html data-chapter-param="ch">, page?ch=bones) names each chapter as its own
     activity: "science/human-body.html" -> "science/human-body/bones.html", matching kit/stars.js. */
  function chapterActivity(rel) {
    try {
      var name = document.documentElement.getAttribute('data-chapter-param');
      if (!name || !/\.html$/.test(rel)) return rel;
      var v = (new URLSearchParams(location.search).get(name) || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
      return v ? rel.replace(/\.html$/, '') + '/' + v + '.html' : rel;
    } catch (e) { return rel; }
  }
  /* Relative hub activity path (e.g. "maths/addition.html"), matching kit/stars.js. */
  function activity() { return chapterActivity(pageActivity()); }
  function pageActivity() {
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

  /* ---------- Results, Stars, Backup & Settings (delegated to window.Store) ---------- */
  function saveResult(result) {
    var s = store();
    if (s) return s.saveResult(result);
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

  function removeResult(activity, session, finishedAt) {
    var s = store();
    if (s) return s.removeResult(activity, session, finishedAt);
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
    var s = store();
    if (s) return s.resultsFor(activity);
    return readStore().results.filter(function (r) { return r && r.activity === activity; });
  }

  function allResults() {
    var s = store();
    if (s) return s.allResults();
    return readStore().results.slice();
  }

  function starSummary(results) {
    var s = store();
    if (s) return s.starSummary(results);
    var acts = {};
    (results || allResults()).forEach(function (r) {
      if (!r || !r.activity) return;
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

  function exportData() {
    var s = store();
    if (s) return s.exportData();
    return { app: 'learning-hub', version: 1, exportedAt: new Date().toISOString(), data: readStore() };
  }

  function importData(backup) {
    var s = store();
    if (s) return s.importData(backup);
    var src = (backup && backup.data && Array.isArray(backup.data.results)) ? backup.data
      : (backup && Array.isArray(backup.results) ? backup : null);
    if (!src) return -1;
    var data = readStore(), added = 0;
    src.results.forEach(function (r) { if (r && r.activity) { data.results.push(r); added++; } });
    writeStore(data);
    return added;
  }

  function setting(name, value) {
    var s = store();
    if (s) return arguments.length > 1 ? s.setting(name, value) : s.setting(name);
    var data = readStore();
    if (arguments.length > 1) {
      data.settings[name] = value;
      writeStore(data);
      return value;
    }
    return data.settings[name];
  }

  // Until 23 Dec 2026, Place Value and Habitats switched the voice off for the whole hub just by looking at the setting
  // (a second argument to setting() saves it). Once on each device: the voice comes back, unless sounds are off too.
  try {
    if (setting('voiceFix') !== 1) {
      if (setting('readAloud') === false && setting('sounds') !== false) setting('readAloud', undefined);
      setting('voiceFix', 1);
    }
  } catch (e) {}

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

  // One download, given up on after 20 s and tried once more, so one lost request never leaves a page silent.
  function fetchAudio(address, kind, again) {
    var stopper = typeof AbortController === 'function' ? new AbortController() : null;
    var t = stopper ? setTimeout(function () { stopper.abort(); }, 20000) : 0;
    return fetch(address, stopper ? { signal: stopper.signal } : undefined).then(function (r) {
      if (!r.ok) throw new Error('voice-http-' + r.status);
      return r[kind]();
    }).then(function (v) { clearTimeout(t); return v; }, function (e) {
      clearTimeout(t);
      if (again) throw e;
      return new Promise(function (r) { setTimeout(r, 400); }).then(function () { return fetchAudio(address, kind, true); });
    });
  }

  function prefetchRawPack(packUrl) {
    if (spriteRawCache[packUrl]) return spriteRawCache[packUrl];
    if (typeof fetch !== 'function') return Promise.reject(new Error('no-fetch'));
    spriteRawCache[packUrl] = fetchAudio(packUrl, 'arrayBuffer');
    spriteRawCache[packUrl].catch(function () { delete spriteRawCache[packUrl]; });
    return spriteRawCache[packUrl];
  }

  // Packs fetched ahead of time come one after another, so they never slow down the one a line is waiting for.
  var warmQueue = [], warming = false;
  function warm(packUrl, first) {
    if (first) warmQueue.unshift(packUrl); else warmQueue.push(packUrl);
    if (!warming) { warming = true; setTimeout(warmNext, 0); }
  }
  function warmNext() {
    var next = warmQueue.shift();
    if (!next) { warming = false; return; }
    prefetchRawPack(next).then(warmNext, warmNext);
  }

  function getVoiceCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx || audioCtx.state === 'closed') audioCtx = new AC();
    return audioCtx;
  }
  // The sound can be asleep (before the first tap), interrupted (a phone call, another app) or stuck after the
  // device slept, and resume() may then never answer. Gives a running context, a new one if it must, or null.
  function dropCtx(ctx) {
    if (audioCtx === ctx) audioCtx = null;
    try { var c = ctx.close(); if (c && c.catch) c.catch(function () {}); } catch (e) {}
  }
  function wake(ctx) {
    if (!ctx || ctx.state === 'running') return Promise.resolve(ctx);
    var asked;
    try { asked = Promise.resolve(ctx.resume()).catch(function () {}); } catch (e) { asked = Promise.resolve(); }
    return Promise.race([asked, new Promise(function (r) { setTimeout(r, 700); })]).then(function () { return ctx.state === 'running' ? ctx : null; });
  }
  function runningCtx() {
    var ctx = getVoiceCtx();
    return wake(ctx).then(function (ok) {
      if (ok || !ctx) return ok;
      if (audioCtx === ctx) dropCtx(ctx);
      return wake(getVoiceCtx());
    });
  }
  // Every tap, and coming back to the page, wakes the sound if it has gone to sleep.
  if (typeof document !== 'undefined' && document.addEventListener) {
    var wakeOnTap = function () { try { var c = getVoiceCtx(); if (c && c.state !== 'running') wake(c); } catch (e) {} };
    ['pointerup', 'touchend', 'keydown'].forEach(function (n) { document.addEventListener(n, wakeOnTap, true); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && audioCtx) wake(audioCtx); });
    window.addEventListener('pageshow', function (e) { if (e.persisted && audioCtx) wake(audioCtx); });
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
    var p = fetchAudio(base + '/manifest.json?v=3', 'json')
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
          // Warm-fetch the pack bytes gently in background so first click plays with ~0ms lag.
          // An app with many packs (Calculator has 40, 14 MB) fetches only the first; the rest come when a line needs them.
          (m.packs.length > 5 ? m.packs.slice(0, 1) : m.packs).forEach(function (file, i) {
            if (file) warm(base + '/' + file + '?v=3', i === 0);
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
    // Apps whose every line is recorded in Ollie's own voice say so with <html data-voice="ollie">; the others keep the older voice.
    var packDir = document.documentElement.getAttribute('data-voice') === 'ollie' ? '/audio/ollie' : '/audio';
    loadVoicePack((kitBaseUrl || url('kit')) + packDir);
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

    // Asked before the list of recordings has arrived: wait for it rather than start in the device's voice.
    if (!entry && opts.preferAudio !== false && !opts.listed && pendingVoicePacks.length) {
      audioPlaying = true;
      var dropped = false;
      var drop = function () { dropped = true; audioPlaying = false; if (onend) onend(); };
      currentFinish = drop;
      readyVoicePacks(6000).then(function () {
        if (dropped || token !== speakToken) return;
        currentFinish = null; audioPlaying = false;
        var o2 = {}; Object.keys(opts).forEach(function (k) { o2[k] = opts[k]; }); o2.listed = true;
        playVoice(text, o2);
      });
      return true;
    }

    if (entry && entry.type === 'sprite' && getVoiceCtx()) {
      audioPlaying = true;
      var settled = false, begun = false, checks = [];
      var finish = function () {
        if (settled) return;
        settled = true;
        checks.forEach(clearTimeout);
        if (currentFinish === finish) currentFinish = null;
        audioPlaying = false;
        if (onend) onend();
      };
      currentFinish = finish;
      var live = function () { return token === speakToken && !settled; };
      var robot = function () {
        if (!live()) return;
        settled = true;
        checks.forEach(clearTimeout);
        audioPlaying = false;
        if (currentFinish === finish) currentFinish = null;
        speakViaSynth(text, opts, token);
      };
      var play = function (ctx, buf, retried) {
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
          if (live()) finish();
        };
        src.start(now, start, dur);
        begun = true;
        if (onstart && !retried) onstart();
        // The clock of a stuck context stands still: nothing is heard. Say the line again on a new one.
        checks.push(setTimeout(function () {
          if (!live() || ctx.currentTime > now) return;
          src.onended = null;
          try { src.stop(); } catch (e) {}
          if (currentSource === src) currentSource = null;
          dropCtx(ctx);
          if (retried) { robot(); return; }
          wake(getVoiceCtx()).then(function (c2) { if (live()) { if (c2) play(c2, buf, true); else robot(); } }, robot);
        }, 900));
        checks.push(setTimeout(function () { if (live()) finish(); }, playDur * 1000 + 3500));
      };
      // A recording that hasn't come after 9 s: the device's voice says this line.
      checks.push(setTimeout(function () { if (!begun) robot(); }, 9000));
      loadSpriteBuffer(entry.url).then(function (buf) {
        if (!live()) return;
        return runningCtx().then(function (ctx) {
          if (!live()) return;
          if (ctx) play(ctx, buf); else robot();
        });
      }).catch(robot);
      return true;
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

  /* Kit.speakThen(text, ms, opts): says it and resolves when it has been said. A line still on its way over a slow
     connection is waited for (up to 12 s), so a demo never runs on in silence; once it can be heard, it gets at most ms. */
  function speakThen(text, ms, opts) {
    return new Promise(function (done) {
      var t = setTimeout(done, 12000), o2 = {};
      Object.keys(opts || {}).forEach(function (k) { o2[k] = opts[k]; });
      o2.onstart = function () { clearTimeout(t); t = setTimeout(done, ms); };
      o2.onend = function () { clearTimeout(t); done(); };
      playVoice(text, o2);
    });
  }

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
    function stop() {
      clearTimeout(timer);
      if (holding) { holding.classList.remove('kit-holding'); holding.classList.remove('is-holding'); }
      holding = null;
    }
    function start(el) {
      stop(); style();
      holding = el; el.classList.add('kit-holding'); el.classList.add('is-holding');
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
  function syncBodyCalm(on) {
    if (typeof document === 'undefined' || !document.body) return;
    if (on) document.body.setAttribute('data-calm', 'true');
    else document.body.removeAttribute('data-calm');
  }
  function applySensory() {
    var s = sensory();
    if (typeof document === 'undefined' || !document.documentElement) return s;
    var el = document.documentElement;
    if (s.calmVisuals) el.setAttribute('data-calm', '1'); else el.removeAttribute('data-calm');
    if (s.spaciousText) el.setAttribute('data-spacious', '1'); else el.removeAttribute('data-spacious');
    if (s.readingRuler) el.setAttribute('data-ruler', '1'); else el.removeAttribute('data-ruler');
    syncBodyCalm(s.calmVisuals);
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
  if (typeof document !== 'undefined' && !document.body) {
    document.addEventListener('DOMContentLoaded', applySensory);
  }

  /* ---------- Guided Session Runner ("Now & Next", Weekly Schedule & Focus Lock) ---------- */
  function isoDay() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function filterValidPlanSteps(plan) {
    if (!plan || !Array.isArray(plan.steps)) return null;
    var games = window.Curriculum && window.Curriculum.GAMES ? window.Curriculum.GAMES : null;
    var steps = plan.steps.filter(function (st) {
      if (!st || !st.activity || !st.title) return false;
      if (!games) return true;
      var key = String(st.activity).replace(/^\/+/, '').split(/[?#]/)[0];
      return Object.prototype.hasOwnProperty.call(games, key);
    });
    if (!steps.length) return null;
    return Object.assign({}, plan, { steps: steps });
  }
  function planHref(st) {
    if (!st) return 'index.html';
    if (st.href) {
      var cleanA = String(st.activity || '').replace(/^\/+/, '').split(/[?#]/)[0];
      var cleanH = String(st.href || '').replace(/^\/+/, '').split(/[?#]/)[0];
      if (cleanA === 'story-time/story.html' && cleanH === 'story-time/story.html') return 'story-time/';
      return st.href;
    }
    if (window.HubCore && HubCore.hrefForActivity) return HubCore.hrefForActivity(st.activity);
    return st.activity;
  }
  function planOrdinal(idx) {
    var labels = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
    return labels[idx] || ((idx + 1) + 'th');
  }
  function planUnitBadge(st) {
    var target = Number(st && st.targetUnits) || 1;
    if (target <= 1) return '';
    var done = Math.min(target, Math.max(0, Number(st && st.doneUnits) || 0));
    var word = (window.HubCore && HubCore.unitLabel)
      ? HubCore.unitLabel(st.kind, st.activity, target)
      : 'sittings';
    if (done > 0 && !st.done) return done + ' of ' + target + ' ' + word + ' done';
    return target + ' ' + word;
  }
  function getWeeklyPlan() {
    var raw = setting('plan:weekly');
    var games = window.Curriculum && window.Curriculum.GAMES ? window.Curriculum.GAMES : null;
    if (window.HubCore && HubCore.normalizeWeekly) return HubCore.normalizeWeekly(raw, games);
    return raw && typeof raw === 'object' ? raw : null;
  }
  function setWeeklyPlan(weekly) {
    if (!weekly || typeof weekly !== 'object') {
      setting('plan:weekly', null);
      return null;
    }
    var games = window.Curriculum && window.Curriculum.GAMES ? window.Curriculum.GAMES : null;
    var payload = Object.assign({}, weekly, { updatedAt: new Date().toISOString() });
    var norm = (window.HubCore && HubCore.normalizeWeekly)
      ? HubCore.normalizeWeekly(payload, games)
      : payload;
    setting('plan:weekly', norm);
    return norm;
  }
  function getPlan() {
    var rawToday = setting('plan:today');
    var rawWeekly = setting('plan:weekly');
    var clearedDate = setting('plan:clearedDate');
    var games = window.Curriculum && window.Curriculum.GAMES ? window.Curriculum.GAMES : null;
    if (window.HubCore && HubCore.resolveTodayPlan) {
      var resolved = HubCore.resolveTodayPlan(rawToday, rawWeekly, clearedDate, undefined, games);
      if (resolved && resolved.source === 'weekly' && (!rawToday || rawToday.date !== resolved.date)) {
        setting('plan:today', resolved);
      }
      return resolved;
    }
    if (window.HubCore && HubCore.normalizePlan) return HubCore.normalizePlan(rawToday, undefined, games);
    if (!rawToday || typeof rawToday !== 'object' || !Array.isArray(rawToday.steps) || !rawToday.steps.length) return null;
    if (!rawToday.keepUntilDone && rawToday.date && rawToday.date !== isoDay()) return null;
    return filterValidPlanSteps(rawToday);
  }
  function setPlan(steps, opts) {
    opts = opts || {};
    var p = window.HubCore && HubCore.createPlan
      ? HubCore.createPlan(steps, opts)
      : (Array.isArray(steps) && steps.length ? { date: opts.date || isoDay(), keepUntilDone: !!opts.keepUntilDone, lockToPlan: !!opts.lockToPlan, steps: steps.slice(0, 6) } : null);
    setting('plan:today', p);
    if (p) setting('plan:clearedDate', null);
    return p;
  }
  function clearTodayPlan() {
    setting('plan:today', null);
    setting('plan:clearedDate', isoDay());
  }
  function clearPlan() { clearTodayPlan(); }
  function tickPlan(activity, opts) {
    var cur = getPlan();
    if (!cur) return { changed: false, stepCompleted: false, allDone: false, plan: null };
    if (window.HubCore && HubCore.tickPlanStep) {
      var res = HubCore.tickPlanStep(cur, activity, opts);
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
    return { changed: changed, stepCompleted: changed, allDone: cur.steps.every(function (st) { return !!st.done; }), plan: cur };
  }

  var SECTION_TINTS = {
    'Maths': 'blue',
    'Story Time': 'gold',
    'Reading': 'teal',
    'Science': 'sage',
    'Geography': 'sage',
    'Writing': 'clay',
    'School Work': 'clay'
  };

  function isUiKitMode() {
    return typeof document !== 'undefined' && !!document.body && document.body.hasAttribute('data-mode');
  }

  function setFreeChoiceHidden(hide) {
    if (typeof document === 'undefined') return;
    ['#sections', '.hello', '.hub-head', '#shelvesRoot'].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el) el.hidden = !!hide;
    });
  }

  function renderNowNext(hostId) {
    var host = typeof hostId === 'string' ? document.getElementById(hostId) : hostId;
    if (!host) return;
    var plan = filterValidPlanSteps(getPlan());
    if (!plan || !plan.steps || !plan.steps.length) {
      setFreeChoiceHidden(false);
      host.innerHTML = '';
      host.hidden = true;
      return;
    }
    var doneCount = plan.steps.filter(function (st) { return !!st.done; }).length;
    var allDone = doneCount === plan.steps.length;
    var lockedRunway = !!plan.lockToPlan && !allDone;
    setFreeChoiceHidden(lockedRunway);

    var firstTodo = -1;
    for (var i = 0; i < plan.steps.length; i++) {
      if (!plan.steps[i].done) { firstTodo = i; break; }
    }
    host.hidden = false;
    var starsNote = plan.starsEarned > 0
      ? ' and earned ⭐ ' + plan.starsEarned + (plan.starsEarned === 1 ? ' star' : ' stars')
      : '';

    if (isUiKitMode()) {
      if (allDone) {
        host.innerHTML = '<section class="lh-card lh-tint--sage nn-shell" aria-label="Now and Next plan">' +
          '<div class="nn-done-banner">' +
            '<div class="nn-done-text"><span class="lh-eyebrow">Today\'s plan</span><p class="nn-done-copy"><strong>🎉 All done for today!</strong> You finished all ' + plan.steps.length + ' steps' + starsNote + '. Pick anything you like next.</p></div>' +
            '<button type="button" class="lh-btn lh-btn--secondary" id="nnClearDone">Free choice</button>' +
          '</div></section>';
        var doneBtn = document.getElementById('nnClearDone');
        if (doneBtn) doneBtn.addEventListener('click', function () { clearTodayPlan(); renderNowNext(host); });
        return;
      }
      var kitCards = plan.steps.map(function (st, idx) {
        var isDone = !!st.done;
        var isNow = idx === firstTodo;
        var isWaiting = lockedRunway && !isDone && !isNow;
        var ord = planOrdinal(idx);
        var tint = isDone ? ' lh-tint--sage' : (isNow ? ' lh-tint--blue' : '');
        var chipCls = isDone ? 'lh-chip lh-chip--sage' : (isNow ? 'lh-chip lh-chip--sky' : 'lh-chip lh-chip--neutral');
        var kicker = isDone ? '✓ Done' : (isNow ? (lockedRunway ? ord + ' · Now' : 'Now') : (idx === firstTodo + 1 ? (lockedRunway ? ord + ' · Next' : 'Next') : (lockedRunway ? ord : 'Then')));
        var unitText = planUnitBadge(st);
        var inner = '<span class="nn-step-emoji" aria-hidden="true">' + esc(st.emoji || '⭐') + '</span>' +
          '<span class="nn-step-body">' +
            '<span class="' + chipCls + '">' + esc(kicker) + '</span>' +
            '<span class="nn-step-name">' + esc(st.title) + '</span>' +
            (unitText ? '<span class="nn-step-units">' + esc(unitText) + '</span>' : '') +
          '</span>';
        if (isWaiting || (lockedRunway && isDone)) {
          return '<div class="lh-card nn-step' + tint + (isDone ? ' is-done' : ' is-waiting') + '" aria-disabled="true">' + inner + '</div>';
        }
        return '<a class="lh-card lh-card--link nn-step' + tint + (isDone ? ' is-done' : (isNow ? ' is-now' : '')) + '" href="' + esc(url(planHref(st))) + '">' + inner + '</a>';
      }).join('');
      host.innerHTML = '<section class="lh-card nn-shell' + (lockedRunway ? ' nn-runway' : '') + '" aria-label="Today\'s Plan">' +
        '<div class="nn-head">' +
          '<div><div class="lh-eyebrow">' + (lockedRunway ? 'Today\'s plan' : 'Visual schedule') + '</div><h2 class="lh-title nn-title">' + (lockedRunway ? 'Your plan for today' : 'Now &amp; Next') + '</h2></div>' +
          '<span class="lh-muted nn-meta">' + doneCount + ' of ' + plan.steps.length + ' finished' + (lockedRunway ? '' : ' · or pick anything below') + '</span>' +
        '</div>' +
        '<div class="nn-steps">' + kitCards + '</div>' +
        '</section>';
      return;
    }

    if (allDone) {
      host.innerHTML = '<section class="now-next" aria-label="Now and Next plan">' +
        '<div class="nn-done-banner">' +
        '<div class="nn-done-text"><strong>🎉 All done for today!</strong> You finished all ' + plan.steps.length + ' steps' + starsNote + '. Pick anything you like next.</div>' +
        '<button type="button" class="btn-secondary" id="nnClearDone">Free choice</button>' +
        '</div></section>';
      var btn = document.getElementById('nnClearDone');
      if (btn) btn.addEventListener('click', function () { clearTodayPlan(); renderNowNext(host); });
      return;
    }
    var cards = plan.steps.map(function (st, idx) {
      var isDone = !!st.done;
      var isNow = idx === firstTodo;
      var isWaiting = lockedRunway && !isDone && !isNow;
      var ord = planOrdinal(idx);
      var cls = isDone ? 'nn-step is-done' : (isNow ? 'nn-step is-now' : (isWaiting ? 'nn-step is-waiting' : 'nn-step'));
      var kicker = isDone ? '✓ Done' : (isNow ? (lockedRunway ? ord + ' · Now' : 'Now') : (idx === firstTodo + 1 ? (lockedRunway ? ord + ' · Next' : 'Next') : (lockedRunway ? ord : 'Then')));
      var unitText = planUnitBadge(st);
      var inner = '<span class="nn-step-emoji" aria-hidden="true">' + esc(st.emoji || '⭐') + '</span>' +
        '<span class="nn-step-body">' +
          '<span class="nn-step-kicker">' + esc(kicker) + '</span>' +
          '<span class="nn-step-name">' + esc(st.title) + '</span>' +
          (unitText ? '<span class="nn-step-units">' + esc(unitText) + '</span>' : '') +
        '</span>';
      if (isWaiting || (lockedRunway && isDone)) {
        return '<div class="' + cls + '" aria-disabled="true">' + inner + '</div>';
      }
      return '<a class="' + cls + '" href="' + esc(url(planHref(st))) + '">' + inner + '</a>';
    }).join('');
    host.innerHTML = '<section class="now-next' + (lockedRunway ? ' nn-runway' : '') + '" aria-label="Today\'s Plan">' +
      '<div class="nn-head">' +
        '<h2 class="nn-title">' + (lockedRunway ? 'Today\'s Plan' : 'Now &amp; Next') + '</h2>' +
        '<span class="nn-meta">' + doneCount + ' of ' + plan.steps.length + ' done' + (lockedRunway ? '' : ' · or pick anything below') + '</span>' +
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

  /* ---------- Progressive Chapter Visibility (Curriculum.chapterVisibility is single source of truth) ---------- */
  function localChapterStatus(page, store) {
    var clean = String(page || '').split(/[?#]/)[0];
    if (window.Curriculum && typeof Curriculum.chapterVisibility === 'function') {
      return Curriculum.chapterVisibility(clean, store);
    }
    var st = (store && store.settings) || {};
    var rawOv = (st['chapters:overrides'] && st['chapters:overrides'][clean]) || 'auto';
    var ov = rawOv === 'completed' ? 'retired' : rawOv;
    var status = (ov === 'active' || ov === 'retired' || ov === 'locked') ? ov : 'active';
    return { activity: clean, status: status, autoStatus: 'active', override: ov, readyToRetire: false, retireReason: '' };
  }

  /* ---------- Section pages ----------
     Every section page (maths/, reading/ …) is the same: its tiles come from list.txt.
     Both parent-retired chapters and locked prerequisite chapters stay completely hidden
     from the child's view (no child-facing Completed shelf; preserved in Parent Report). */
  function renderSection(o) {
    var box = document.getElementById(o.box || 'games');
    if (!box) return;
    var uiKit = isUiKitMode();
    var tint = o.tint || SECTION_TINTS[o.section] || 'blue';
    var activeFilter = 'all';

    function syncStarPills(total) {
      var els = document.querySelectorAll('[data-hub-stars]');
      for (var i = 0; i < els.length; i++) {
        els[i].textContent = '⭐ ' + total + (total === 1 ? ' star' : ' stars');
      }
    }

    function draw(list) {
      var store = readStore();
      var summary = starSummary();
      var acts = summary.acts;
      syncStarPills(summary.total);

      // Focus Lock guard for section pages (allows story-time/index.html when Story Time is active)
      var plan = getPlan();
      if (plan && plan.lockToPlan && window.HubCore && typeof HubCore.checkPlanAccess === 'function') {
        var access = HubCore.checkPlanAccess(plan, activity());
        if (access && access.locked && access.activeStep) {
          var st = access.activeStep;
          var goHref = url(planHref(st));
          var homeHref = url('index.html');
          box.innerHTML =
            '<div class="' + (uiKit ? 'lh-card ' : '') + 'sec-plan-lock" role="region" aria-label="Today\'s Plan">' +
              '<div class="sec-plan-lock__kicker">Today\'s Plan is on</div>' +
              '<h2 class="sec-plan-lock__title">Next up (Step ' + (access.stepIndex + 1) + ' of ' + access.totalSteps + '): ' + esc(st.emoji || '⭐') + ' ' + esc(st.title) + '</h2>' +
              '<p class="sec-plan-lock__body">Let\'s finish this step first, then Free Choice opens up.</p>' +
              '<div class="sec-plan-lock__actions">' +
                '<a class="' + (uiKit ? 'lh-btn lh-btn--primary ' : '') + 'sec-plan-lock__primary" href="' + esc(goHref) + '">Go to ' + esc(st.title) + ' →</a>' +
                '<a class="' + (uiKit ? 'lh-btn lh-btn--ghost ' : '') + 'sec-plan-lock__secondary" href="' + esc(homeHref) + '">🏠 Today\'s Plan</a>' +
              '</div>' +
            '</div>';
          return;
        }
      }

      function metaFor(page) {
        var a = acts[page];
        var progress = setting('progress:' + page);
        if (uiKit) {
          var parts = [];
          if (progress && (progress.label || progress.level)) {
            parts.push('<span class="sec-tile-stage lh-muted">' + esc(progress.label || 'Stage ' + progress.level) + '</span>');
          }
          if (a && a.stars > 0) {
            parts.push('<span class="lh-chip lh-chip--amber">⭐ ' + a.stars + (a.stars === 1 ? ' star' : ' stars') + '</span>');
          }
          return parts.length ? '<div class="sec-tile-meta">' + parts.join('') + '</div>' : '';
        }
        if (!a && !progress) return '<span class="tile-badge is-new">New</span>';
        var stars = a ? a.stars : 0;
        return (progress && (progress.label || progress.level) ? '<span class="tile-level">' + esc(progress.label || 'Level ' + progress.level) + '</span>' : '') +
          '<span class="tile-badge">⭐ ' + stars + (stars === 1 ? ' star' : ' stars') + '</span>';
      }

      function tileHtml(it, wide, idx, grpIdx) {
        if (uiKit && o.artCards) {
          var cardTint = (o.cardTints && o.cardTints[it.page]) || tint;
          var desc = o.descriptions && o.descriptions[it.page] ? '<span class="lh-art-card__desc">' + esc(o.descriptions[it.page]) + '</span>' : '';
          var artPath = o.cardArt && o.cardArt[it.page];
          var fallbackSvg = (o.cardFallbackSvg && o.cardFallbackSvg[it.page]) || '';
          var imgHtml = artPath
            ? '<img class="lh-art-panel__img" src="' + esc(url(artPath)) + '" alt="" referrerpolicy="no-referrer" decoding="async" onload="this.parentNode.classList.add(\'has-art\')" onerror="this.remove()">'
            : '';
          var panelHtml = '<span class="lh-art-panel" aria-hidden="true">' + fallbackSvg + imgHtml + '</span>';
          var isLead = (grpIdx === 0 && idx === 0);
          var ctaLabel = isLead ? (o.leadCta || 'Start →') : (o.cardCta || 'Play →');
          var ctaClass = isLead ? 'lh-btn lh-btn--card-primary' : 'lh-btn lh-btn--card';
          var a = acts[it.page];
          var progress = setting('progress:' + it.page);
          var rightMeta = '';
          if (a && a.stars > 0) {
            rightMeta = '<span class="lh-chip lh-chip--amber">⭐ ' + a.stars + (a.stars === 1 ? ' star' : ' stars') + '</span>';
          } else if (progress && (progress.label || progress.level)) {
            rightMeta = '<span class="lh-art-card__meta">' + esc(progress.label || 'Stage ' + progress.level) + '</span>';
          }
          var bodyHtml =
            '<span class="lh-art-card__body">' +
              '<span class="lh-art-card__copy">' +
                '<span class="lh-art-card__title">' + esc(it.title) + '</span>' +
                desc +
              '</span>' +
              '<span class="lh-art-card__foot">' +
                '<span class="' + ctaClass + '">' + ctaLabel + '</span>' +
                rightMeta +
              '</span>' +
            '</span>';
          if (wide) {
            return '<a class="lh-card lh-card--link lh-art-card lh-art-card--side lh-tint--' + esc(cardTint) + '" href="' + esc(url(it.page)) + '">' +
              bodyHtml + panelHtml +
            '</a>';
          }
          return '<a class="lh-card lh-card--link lh-art-card lh-art-card--top lh-tint--' + esc(cardTint) + '" href="' + esc(url(it.page)) + '">' +
            panelHtml + bodyHtml +
          '</a>';
        }
        if (uiKit) {
          var descPlain = o.descriptions && o.descriptions[it.page] ? '<span class="sec-tile-desc lh-muted">' + esc(o.descriptions[it.page]) + '</span>' : '';
          return '<a class="lh-card lh-card--link lh-tint--' + esc(tint) + ' sec-tile' + (wide ? ' sec-tile--wide' : '') + '" href="' + esc(url(it.page)) + '">' +
            '<div class="sec-tile-media">' + picture(it.picture, o.emoji || '⭐') + '</div>' +
            '<div class="sec-tile-body">' +
              '<span class="sec-tile-title">' + esc(it.title) + '</span>' +
              descPlain +
              metaFor(it.page) +
            '</div>' +
          '</a>';
        }
        return '<a class="tile" href="' + esc(url(it.page)) + '">' +
          picture(it.picture, o.emoji || '⭐') +
          '<span class="tile-title">' + esc(it.title) + '</span>' +
          metaFor(it.page) +
          '</a>';
      }

      var items = list.items.filter(function (it) { return it.section === o.section; });
      var active = [];
      items.forEach(function (it) {
        var vis = localChapterStatus(it.page, store);
        if (vis.status !== 'locked' && vis.status !== 'retired') active.push(it);
      });

      if (!active.length) {
        box.innerHTML = uiKit
          ? '<p class="lh-card lh-muted sec-empty">' + esc(o.empty || 'Nothing here yet.') + '</p>'
          : '<p class="message-box">' + esc(o.empty || 'Nothing here yet.') + '</p>';
      } else if (uiKit && Array.isArray(o.groups) && o.groups.length) {
        var used = {};
        var sectionsHtml = o.groups.map(function (grp, grpIdx) {
          var grpItems = active.filter(function (it) {
            if (used[it.page]) return false;
            var hit = typeof grp.match === 'function'
              ? grp.match(it)
              : (Array.isArray(grp.match) && grp.match.indexOf(it.page) >= 0);
            if (hit) used[it.page] = 1;
            return hit;
          });
          if (!grpItems.length) return '';
          var colsClass = grpItems.length <= 3 ? 'sec-grid--cols-' + grpItems.length : 'sec-grid--cols-4';
          var useWide = grp.layout ? (grp.layout === 'side') : (grpItems.length <= 3);
          return '<section class="sec-group">' +
            '<div class="lh-eyebrow sec-group-label">' + esc(grp.eyebrow) + '</div>' +
            '<div class="sec-grid ' + colsClass + '">' +
              grpItems.map(function (it, idx) { return tileHtml(it, useWide, idx, grpIdx); }).join('') +
            '</div></section>';
        }).join('');
        var leftovers = active.filter(function (it) { return !used[it.page]; });
        if (leftovers.length) {
          sectionsHtml += '<section class="sec-group"><div class="sec-grid">' +
            leftovers.map(function (it, idx) { return tileHtml(it, leftovers.length <= 3, idx, 99); }).join('') +
            '</div></section>';
        }
        box.innerHTML = sectionsHtml;
      } else if (uiKit && o.filterTabs && active.length >= 8) {
        var watchedCount = active.filter(function (it) { return !!acts[it.page]; }).length;
        var unwatchedCount = active.length - watchedCount;
        var filtered = active.filter(function (it) {
          if (activeFilter === 'watched') return !!acts[it.page];
          if (activeFilter === 'todo') return !acts[it.page];
          return true;
        });
        var tabsHtml = '<div class="sec-filter-row">' +
          '<div class="lh-tabs" role="tablist" aria-label="Filter items">' +
            '<button type="button" class="lh-tab' + (activeFilter === 'all' ? ' is-active' : '') + '" data-sec-filter="all" aria-pressed="' + (activeFilter === 'all') + '">All (' + active.length + ')</button>' +
            '<button type="button" class="lh-tab' + (activeFilter === 'todo' ? ' is-active' : '') + '" data-sec-filter="todo" aria-pressed="' + (activeFilter === 'todo') + '">To watch (' + unwatchedCount + ')</button>' +
            '<button type="button" class="lh-tab' + (activeFilter === 'watched' ? ' is-active' : '') + '" data-sec-filter="watched" aria-pressed="' + (activeFilter === 'watched') + '">Watched (' + watchedCount + ')</button>' +
          '</div></div>';
        var gridHtml = filtered.length
          ? '<div class="sec-grid sec-grid--dense">' + filtered.map(function (it) { return tileHtml(it, false); }).join('') + '</div>'
          : '<p class="lh-card lh-muted sec-empty">No stories in this tab yet.</p>';
        box.innerHTML = tabsHtml + gridHtml;
      } else if (uiKit) {
        var isWide = active.length <= 3;
        var colsCls = isWide ? ('sec-grid--wide sec-grid--cols-' + active.length) : 'sec-grid--cols-4';
        box.innerHTML = '<div class="sec-grid ' + colsCls + '">' +
          active.map(function (it) { return tileHtml(it, isWide); }).join('') +
          '</div>';
      } else {
        box.innerHTML = active.map(function (it) { return tileHtml(it, false); }).join('');
      }

      var oldShelf = document.getElementById('completed-shelf');
      if (oldShelf && oldShelf.parentNode) oldShelf.parentNode.removeChild(oldShelf);
    }

    var cachedList = null;
    if (uiKit) {
      box.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-sec-filter]');
        if (!btn || !cachedList) return;
        activeFilter = btn.getAttribute('data-sec-filter') || 'all';
        draw(cachedList);
      });
    }

    loadList().then(function (list) {
      cachedList = list;
      draw(list);
    }).catch(function () {
      box.innerHTML = uiKit
        ? '<p class="lh-card lh-muted sec-empty">' + esc(o.failed || 'Sorry, this page did not load. Try refreshing the page.') + '</p>'
        : '<p class="message-box">' + esc(o.failed || 'Sorry, this page did not load. Try refreshing the page.') + '</p>';
    });

    window.addEventListener('pageshow', function () {
      if (cachedList) draw(cachedList);
    });
  }

  /* While testing, hub pages with the kit's top bar say so. (Games show it in the stars bar.) */
  function showTesting() {
    if (!testing || document.querySelector('.kit-testing')) return;
    var bar = document.querySelector('.lh-topbar__group:last-child') ||
      document.querySelector('.lh-topbar__inner') ||
      document.querySelector('.topbar');
    if (!bar) return;
    var chip = document.createElement('span');
    chip.className = isUiKitMode() ? 'lh-chip lh-chip--amber kit-testing' : 'kit-testing';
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
      "That's ten sums! Well done.",
      "That's ten space cards! Well done.",
      "That's ten places! Well done.",
      'Shall we keep going?', 'Great work today!',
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
    speakThen: speakThen,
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
    clearTodayPlan: clearTodayPlan,
    getWeeklyPlan: getWeeklyPlan,
    setWeeklyPlan: setWeeklyPlan,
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
