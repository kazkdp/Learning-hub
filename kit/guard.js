/* Learning Hub – Autism-First Attention & Anti-Impulsive Guard (kit/guard.js)
   Research-backed behavioural safeguard shared across games:
   1. Stimulus-onset settling window ("Look first"): ignores accidental leftover taps in the first ~500ms.
   2. Post-miss breathing room: ignores frantic follow-up taps for ~700ms after a miss.
   3. Rapid-tap / "machine-gun" detector: spots 3+ taps on different choices within ~1.4s OR
      repeated ultra-fast (<550ms) responses. Never punishes (no buzzer/red X); pauses input calmly,
      tags the trial impulsive:true so lucky rapid taps cannot jump stages or corrupt skill reports,
      and offers a gentle sensory reset ("Take a breath — let's look together").
   4. Position-stereotypy detector: detects 3+ consecutive misses on the exact same slot position
      (e.g. always tapping the left button) and signals the game to add an errorless visual scaffold.
   5. Calm response latency tracker: measures intentional thinking time (ignoring >30s walk-away pauses).

   Works in both browser (window.Guard) and Node unit tests (module.exports). */
(function (root) {
  'use strict';

  var DEFAULTS = {
    settleMs: 480,           // ignore accidental taps right after a new item renders
    missLockMs: 700,         // post-miss breathing room (DESIGN-RULES §5)
    rapidCount: 3,           // 3+ rapid choice taps within rapidWindowMs -> calm reset
    rapidWindowMs: 1400,     // window for burst tapping
    fastAnswerMs: 620,       // answers faster than this on 3 consecutive items suggest rushing
    fastStreakLimit: 3,      // consecutive ultra-fast items before flagging rushing
    calmPauseMs: 1500,       // gentle sensory pause when rapid-tapping is spotted
    positionBiasNeed: 3,     // 3 consecutive misses in the same slot -> errorless scaffold cue
    maxLatencyMs: 30000      // pauses longer than 30s (walked away) are excluded from fluency ms
  };

  function create(opts) {
    opts = opts || {};
    var R = Object.assign({}, DEFAULTS, opts.rules || {});
    var nowFn = opts.now || function () { return Date.now(); };

    var st = {
      readyAt: 0,            // timestamp when current item became interactive
      lockUntil: 0,          // ignore taps until this time (miss lock or calm pause)
      recentTaps: [],        // { t, slot } for burst detection within current item
      itemImpulsive: false,  // current item had rapid/impulsive tapping
      itemMisses: 0,         // misses on current item
      itemHints: 0,          // hints shown on current item
      fastStreak: 0,         // consecutive items answered faster than fastAnswerMs
      lastMissSlot: null,    // slot index/key of previous miss
      sameSlotMisses: 0,     // consecutive misses on identical slot
      positionBias: false,   // true when same-slot tapping habit is active
      firstIntentMs: null,   // latency from readyAt to first intentional choice
      totalImpulsiveEvents: 0
    };

    function startItem() {
      var t = nowFn();
      st.readyAt = t;
      st.lockUntil = Math.max(st.lockUntil, t + R.settleMs);
      st.recentTaps = [];
      st.itemImpulsive = false;
      st.itemMisses = 0;
      st.itemHints = 0;
      st.firstIntentMs = null;
      return { readyAt: st.readyAt, positionBias: st.positionBias };
    }

    function noteHint() {
      st.itemHints++;
    }

    /* Evaluate a tap on a choice button BEFORE the game scores it.
       Returns:
         { allow: true, ms }                              -> normal intentional tap
         { allow: false, reason: 'settle' | 'lock' }      -> silently ignore (too early or cooling down)
         { allow: false, reason: 'rapid', pauseMs, message } -> rapid tapping detected: calm sensory reset! */
    function checkTap(slotKey) {
      var t = nowFn();
      var slot = slotKey == null ? '' : String(slotKey);

      // Keep rolling tap history within rapidWindowMs (even during locks, so mashing is spotted!)
      st.recentTaps.push({ t: t, slot: slot });
      st.recentTaps = st.recentTaps.filter(function (x) { return t - x.t <= R.rapidWindowMs; });

      // Count distinct slots tapped (or 4+ total frantic taps) in the burst window
      var distinct = {};
      st.recentTaps.forEach(function (x) { distinct[x.slot || '_'] = 1; });
      var distinctCount = Object.keys(distinct).length;

      if (st.recentTaps.length >= R.rapidCount && (distinctCount >= 2 || st.recentTaps.length >= R.rapidCount + 1)) {
        st.itemImpulsive = true;
        st.totalImpulsiveEvents++;
        st.lockUntil = t + R.calmPauseMs;
        st.recentTaps = [];
        var cue = {
          allow: false,
          ok: false,
          reason: 'rapid',
          impulsive: true,
          pauseMs: R.calmPauseMs,
          message: 'Slow down — let’s look together.'
        };
        if (typeof opts.onCalmReset === 'function') opts.onCalmReset(cue);
        return cue;
      }

      if (t < st.lockUntil) {
        var isSettle = st.readyAt > 0 && t - st.readyAt < R.settleMs;
        return { allow: false, ok: false, reason: isSettle ? 'settle' : 'lock' };
      }

      var rawMs = st.readyAt ? Math.max(0, t - st.readyAt) : 0;
      if (st.firstIntentMs == null && rawMs > 0 && rawMs <= R.maxLatencyMs) {
        st.firstIntentMs = rawMs;
      }

      return { allow: true, ok: true, ms: st.firstIntentMs };
    }

    /* Call when the child makes a miss on an intentional tap. */
    function recordMiss(slotKey) {
      var t = nowFn();
      st.itemMisses++;
      st.lockUntil = Math.max(st.lockUntil, t + R.missLockMs);
      var slot = slotKey == null ? null : String(slotKey);
      if (slot !== null && slot === st.lastMissSlot) {
        st.sameSlotMisses++;
      } else {
        st.lastMissSlot = slot;
        st.sameSlotMisses = slot !== null ? 1 : 0;
      }
      if (st.sameSlotMisses >= R.positionBiasNeed) {
        st.positionBias = true;
        if (typeof opts.onPositionBias === 'function') opts.onPositionBias({ slot: slot, count: st.sameSlotMisses });
      }
      return {
        lockMs: R.missLockMs,
        slot: slot,
        positionBias: st.positionBias,
        sameSlotMisses: st.sameSlotMisses,
        impulsive: st.itemImpulsive
      };
    }

    /* Call when the child finishes/solves the item; returns clean telemetry meta for Ladder & Stars. */
    function finishItem(cleanFirstTry) {
      var ms = st.firstIntentMs;
      if (ms != null && ms > 0 && ms < R.fastAnswerMs) {
        st.fastStreak++;
      } else {
        st.fastStreak = 0;
      }
      var rushed = st.itemImpulsive || st.fastStreak >= R.fastStreakLimit;
      if (rushed && !st.itemImpulsive) {
        st.totalImpulsiveEvents++;
      }
      if (cleanFirstTry && !rushed) {
        st.sameSlotMisses = 0;
        st.lastMissSlot = null;
        st.positionBias = false;
      }
      return {
        impulsive: rushed,
        fastStreak: st.fastStreak,
        positionBias: st.positionBias,
        ms: ms,
        hints: st.itemHints,
        misses: st.itemMisses
      };
    }

    return {
      RULES: R,
      state: st,
      startItem: startItem,
      noteHint: noteHint,
      checkTap: checkTap,
      recordMiss: recordMiss,
      finishItem: finishItem,
      showCalmBanner: showCalmBanner
    };
  }

  /* Gentle built-in visual banner for games that want zero-boilerplate calm reset UI. */
  function showCalmBanner(message, pauseMs) {
    if (typeof document === 'undefined' || !document.body) return;
    var id = 'lh-guard-calm';
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.style.cssText =
        'position:fixed;left:50%;top:72px;transform:translate(-50%,-8px);opacity:0;' +
        'z-index:2147482900;background:#eef4ff;color:#1e3a6e;border:2px solid #a9c1ee;' +
        'border-radius:16px;padding:10px 20px;font:700 17px/1.35 "Quicksand",system-ui,sans-serif;' +
        'box-shadow:0 8px 24px rgba(31,41,55,.14);pointer-events:none;' +
        'transition:opacity .22s ease,transform .22s ease;max-width:min(92vw,440px);text-align:center;';
      document.body.appendChild(el);
    }
    el.textContent = message || 'Slow down — let’s look together.';
    el.style.opacity = '1';
    el.style.transform = 'translate(-50%,0)';
    clearTimeout(el._timer);
    el._timer = setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translate(-50%,-8px)';
    }, Math.max(1200, pauseMs || DEFAULTS.calmPauseMs));
  }

  var api = { version: 1, DEFAULTS: DEFAULTS, create: create, showCalmBanner: showCalmBanner };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.Guard = api;
})(typeof window !== 'undefined' ? window : null);
