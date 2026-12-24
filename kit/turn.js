/* Learning Hub – whose turn is it? (kit/turn.js, look in kit/turn.css, art in kit/art/turn/)
   Kas, 22 Dec 2026: a child couldn't tell that "Watch me" was still playing and it wasn't his turn.
   One rule in every game: WHOEVER HAS THE PAPER HAND HAS THE TURN.
     1. The curtains close over the game, Ollie walks on with the hand, and they open on a small stage.
     2. He does the puzzle with the hand, talking about himself ("I press three"), never telling or asking the child.
        Beads fill, one for each part, and the last thing in the row is the hand: how long is left.
        A tap is never ignored in silence: he stops, looks, says "Watch me, then it's your turn", and carries on.
     3. The curtains close: the show is over. The hand glides to the middle and waits on a green pad.
        It is the only thing on the screen; pressing it opens the curtains on the child's own puzzle.
   A game on the coach turns it on with Coach.create({ turn: { curtain: '#3E6BC4', top: '#F8EBCF' } }); see kit/coach.js.
   A game with its own code (no coach) uses Turn.show(), at the end of this file: maths/place-value.html is the example.
   Load after kit/kit.js and before kit/coach.js, with kit/turn.css.

   const t = Turn.create({ curtain, top, say, soundsOn });
   await t.close()          curtains in, Ollie on (the game can now set the demo's puzzle up behind them)
   t.beads(4); t.open()     four parts; the curtains open to the sides
   t.place(x, y) · t.move(x, y) · t.press()     the hand, in screen points (what getBoundingClientRect gives)
   t.bead()                 one more part done
   await t.ready()          waits while Ollie is answering an early tap
   await t.handOver()       curtains in, the hand is offered; resolves when the child takes it
   await t.leave()          curtains right open, and everything is taken away
   t.stop()                 taken away at once */
(function () {
  'use strict';
  var BASE = (function () { var s = document.currentScript; return s && s.src ? s.src.replace(/turn\.js.*$/, '') + 'art/turn/' : '../kit/art/turn/'; })();
  var TIP = { x: 0.405, y: 0.03 };                 // the fingertip, as a share of the hand's picture
  var img = function (n, c) { return '<img class="' + (c || '') + '" src="' + BASE + n + '.webp" alt="" draggable="false">'; };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var still = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  ['curtain', 'valance', 'hand', 'owl-body', 'owl-head', 'owl-wing', 'owl-lids'].forEach(function (n) { new Image().src = BASE + n + '.webp'; });

  function create(o) {
    o = o || {};
    var root = null, $ = {}, phase = 'off', gate = Promise.resolve(), answering = false, blink = 0, run = 0;
    var hx = 0, hy = 0, angle = 0, size = 1, held = true;
    var speed = function () { return Math.max(1, Number(o.speed ? o.speed() : 1) || 1); };
    var pause = function (ms) { return sleep(ms / speed()); };

    /* ---------- soft sounds: card sliding, and two notes when the hand arrives ---------- */
    var ctx = null;
    function audio() {
      if (o.soundsOn && !o.soundsOn()) return null;
      try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { ctx = null; }
      return ctx;
    }
    function swish() {
      var c = audio(); if (!c) return;
      var n = Math.floor(c.sampleRate * 0.9), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
      s.buffer = b; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1500, t + 0.45); f.frequency.linearRampToValueAtTime(600, t + 0.9);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.035, t + 0.3); g.gain.linearRampToValueAtTime(0.0001, t + 0.88);
      s.connect(f); f.connect(g); g.connect(c.destination); s.start();
    }
    function chime() {
      var c = audio(); if (!c) return;
      [[523.25, 0], [783.99, 0.17]].forEach(function (p) {
        var v = c.createOscillator(), g = c.createGain(), t = c.currentTime + p[1];
        v.type = 'sine'; v.frequency.value = p[0]; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.1, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
        v.connect(g); g.connect(c.destination); v.start(t); v.stop(t + 0.75);
      });
    }

    /* ---------- the stage ---------- */
    function sizes() {
      if (!root) return;
      var w = root.clientWidth, h = root.clientHeight, small = w < 620;
      var side = small ? 24 : Math.round(Math.min(150, w * 0.1)), owl = Math.round(small ? Math.min(96, w * 0.25) : Math.min(158, h * 0.27, w * 0.14));
      var S = document.documentElement.style, top = Math.round(Math.max(26, Math.min(50, h * 0.075)));
      S.setProperty('--turn-side', (small ? 26 : side) + 'px'); S.setProperty('--turn-top-h', top + 'px');
      root.style.setProperty('--open', (side / (w * 0.506)).toFixed(4));
      root.style.setProperty('--owl', owl + 'px'); root.style.setProperty('--owl-x', (small ? 0 : Math.round(Math.max(2, side * 0.56 - owl / 2))) + 'px');
      root.style.setProperty('--hand-w', Math.round(Math.max(62, Math.min(104, h * 0.155, w * 0.19))) + 'px');
      root.style.setProperty('--pad', Math.round(Math.min(300, h * 0.5, w * 0.62)) + 'px');
      fold();
    }
    function fold() {
      var v = phase === 'show' ? root.style.getPropertyValue('--open') : phase === 'leave' || phase === 'new' ? 0 : 1;
      $.l.style.setProperty('--fold', v); $.r.style.setProperty('--fold', v);
    }
    function mount() {
      if (root) stop();
      root = document.createElement('div');
      root.className = 'turn';
      if (o.curtain) root.style.setProperty('--turn-curtain', o.curtain);
      if (o.top) root.style.setProperty('--turn-top', o.top);
      root.innerHTML = '<div class="turn-light"></div><div class="turn-curtain is-l"><i></i></div><div class="turn-curtain is-r"><i></i></div><div class="turn-top"><i></i></div>' +
        '<button type="button" class="turn-pad" aria-label="Your turn" tabindex="-1"><em>Your turn</em></button>' +
        '<svg class="turn-rod" aria-hidden="true"><path class="shade"/><path class="wood"/><path class="shine"/></svg>' +
        '<div class="turn-owl" aria-hidden="true">' + img('owl-body') + img('owl-wing', 'o-wing') + img('owl-head', 'o-head') + img('owl-lids', 'o-lids') + '</div>' +
        '<div class="turn-beads" aria-hidden="true"></div><div class="turn-ring"></div><div class="turn-hand" aria-hidden="true">' + img('hand') + '</div>';
      document.body.appendChild(root);
      var q = function (s) { return root.querySelector(s); };
      $ = { l: q('.is-l'), r: q('.is-r'), pad: q('.turn-pad'), rod: q('.turn-rod'), owl: q('.turn-owl'), beads: q('.turn-beads'), ring: q('.turn-ring'), hand: q('.turn-hand') };
      phase = 'new'; held = true; size = 1; answering = false; gate = Promise.resolve();
      root.addEventListener('pointerdown', early);
      window.addEventListener('resize', onResize);
      sizes();
      home(true);
      blink = setInterval(function () { if (!$.owl) return; $.owl.classList.add('is-blink'); setTimeout(function () { if ($.owl) $.owl.classList.remove('is-blink'); }, 150); }, 3700);
      void root.offsetWidth;
    }
    function onResize() { sizes(); if (phase === 'offer') { var p = padSpot(); set(p.x, p.y, 0, p.k); } else if (phase !== 'show') home(true); }

    /* ---------- the hand (kept in the stage's own points) ---------- */
    function box() { return root.getBoundingClientRect(); }
    function owlBox() { var w = $.owl.offsetWidth; return { x: $.owl.offsetLeft, y: $.owl.offsetTop, w: w }; }
    function set(x, y, a, k) {
      hx = x; hy = y; angle = a; size = k == null ? size : k;
      var w = $.hand.offsetWidth, h = w * 1.5;
      $.hand.style.transform = 'translate(' + (x - w * TIP.x).toFixed(1) + 'px,' + (y - h * TIP.y).toFixed(1) + 'px) rotate(' + a.toFixed(2) + 'deg) scale(' + size.toFixed(3) + ')';
      rod(w, h);
    }
    // The stick runs from the hand's cuff to Ollie's wing, and his wing and head follow it.
    function rod(w, h) {
      if (!held) return;
      var ob = owlBox(), r = angle * Math.PI / 180, dx = w * 0.13, dy = h * 0.93;
      var cx = hx + dx * Math.cos(r) - dy * Math.sin(r), cy = hy + dx * Math.sin(r) + dy * Math.cos(r);
      var sx = ob.x + ob.w * 0.758, sy = ob.y + ob.w * 0.417, reach = ob.w * 0.36;
      var to = Math.atan2(cx - sx, cy - sy) * 180 / Math.PI, wing = Math.max(12, Math.min(118, to));      // 0 = hanging down
      var t = wing * Math.PI / 180, wx = sx + Math.sin(t) * reach, wy = sy + Math.cos(t) * reach;
      $.owl.style.setProperty('--wing', (14 - wing).toFixed(1) + 'deg');
      $.owl.style.setProperty('--nod', Math.max(-7, Math.min(9, (hy - sy) / 40)).toFixed(1) + 'deg');
      var bend = Math.hypot(cx - wx, cy - wy) * 0.12;
      var d = 'M' + wx.toFixed(1) + ' ' + wy.toFixed(1) + ' Q' + (cx - Math.sin(r) * bend).toFixed(1) + ' ' + (cy + Math.cos(r) * bend).toFixed(1) + ' ' + cx.toFixed(1) + ' ' + cy.toFixed(1);
      $.rod.querySelectorAll('path').forEach(function (p) { p.setAttribute('d', d); });
    }
    // It leans towards what it points at, so the stick lies behind it and the thing pointed at stays in view.
    function lean(x, y) {
      var ob = owlBox(), a = Math.atan2(x - (ob.x + ob.w * 0.9), (ob.y + ob.w * 0.5) - y) * 180 / Math.PI;
      return Math.max(-4, Math.min(44, a));
    }
    function homeSpot() { var ob = owlBox(), h = $.hand.offsetWidth * 1.5; var x = ob.x + ob.w * 1.2, y = ob.y + ob.w * 0.42 - h * 0.62; return { x: x, y: y, a: lean(x, y) }; }
    function home(now) { var p = homeSpot(); if (now) { set(p.x, p.y, p.a, 1); return Promise.resolve(); } return glide(p.x, p.y, p.a, 1, 800); }
    function glide(x, y, a, k, ms, arc) {
      var mine = run, x0 = hx, y0 = hy, a0 = angle, k0 = size, t0 = performance.now();
      ms = still() ? 1 : ms / speed();
      return new Promise(function (done) {
        (function step(now) {
          if (mine !== run || !root) return;
          var p = Math.max(0, Math.min(1, (now - t0) / ms)), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          set(x0 + (x - x0) * e, y0 + (y - y0) * e - Math.sin(p * Math.PI) * (arc || 0), a0 + (a - a0) * e, k0 + (k - k0) * e);
          if (p < 1) requestAnimationFrame(step); else done();
        })(t0);
      });
    }
    function place(x, y) { if (!root) return; var b = box(); set(x - b.left, y - b.top, lean(x - b.left, y - b.top), 1); }
    function press() {
      if (!root) return Promise.resolve();
      $.hand.classList.add('is-press');
      $.ring.style.transform = 'translate(' + hx + 'px,' + hy + 'px)';
      $.ring.classList.remove('is-on'); void $.ring.offsetWidth; $.ring.classList.add('is-on');
      return pause(180).then(function () { if ($.hand) $.hand.classList.remove('is-press'); });
    }
    function hold(on) { if (root) $.hand.classList.toggle('is-press', !!on); }

    /* ---------- a tap while it isn't his turn: always answered ---------- */
    function early(e) {
      if (phase !== 'show' || answering) return;
      e.preventDefault();
      answering = true;
      var mine = run;
      gate = (o.quiet ? o.quiet() : Promise.resolve()).then(function () {
        if (mine !== run || !root) return;
        $.owl.style.setProperty('--nod', '-9deg');
        return o.say ? o.say('Watch me, then it’s your turn.') : pause(1500);
      }).then(function () { return pause(250); }).then(function () { answering = false; });
    }

    /* ---------- the show, in order ---------- */
    function close() {
      run++; mount(); phase = 'closed'; root.classList.add('is-in'); fold(); swish();
      return pause(still() ? 60 : 1150).then(function () { document.body.classList.add('turn-on'); window.dispatchEvent(new Event('resize')); });
    }
    function beads(n) { if (root) $.beads.innerHTML = new Array(n + 1).join('<b></b>') + '<span>' + img('hand') + '</span>'; }
    function bead() { var b = root && $.beads.querySelector('b:not(.is-on)'); if (b) b.classList.add('is-on'); }
    function open() { if (!root) return Promise.resolve(); phase = 'show'; root.classList.add('is-show'); fold(); swish(); return pause(1100); }
    function padSpot() { var h = $.hand.offsetWidth * 1.5, p = $.pad.offsetWidth, k = p * 0.68 / h; return { x: root.clientWidth / 2 - $.hand.offsetWidth * k * (0.5 - TIP.x), y: root.clientHeight / 2 - p * 0.41, k: k }; }
    function handOver() {
      var mine = run, eager = false;
      return home().then(function () { return pause(250); }).then(function () {
        if (mine !== run) return new Promise(function () {});
        phase = 'closed'; root.classList.remove('is-show'); fold(); swish();
        return pause(1000);
      }).then(function () {
        if (mine !== run) return new Promise(function () {});
        held = false; $.rod.style.opacity = 0; $.owl.style.setProperty('--wing', '0deg'); $.owl.style.setProperty('--nod', '0deg');
        phase = 'offer'; root.classList.add('is-offer');
        /* a tap on the pad while the hand is still on its way counts: it is taken as the hand lands */
        $.pad.onclick = function () { if (phase === 'offer' && mine === run) eager = true; };
        var p = padSpot();
        return glide(p.x, p.y, 0, p.k, 1100, 40);
      }).then(function () {
        if (mine !== run) return new Promise(function () {});
        if (eager) { phase = 'taken'; $.pad.onclick = null; $.hand.classList.add('is-press'); chime(); return; }
        chime(); $.hand.classList.add('is-offer'); $.pad.tabIndex = 0; $.pad.focus({ preventScroll: true, focusVisible: false });
        if (o.say) o.say('Now it’s your turn!');
        return new Promise(function (taken) {
          var again = setInterval(function () { if (mine !== run || phase !== 'offer') { clearInterval(again); return; } if (o.say) o.say('Your turn!'); }, 12000);
          $.pad.onclick = function () { if (phase !== 'offer' || mine !== run) return; clearInterval(again); phase = 'taken'; $.hand.classList.remove('is-offer'); $.hand.classList.add('is-press'); chime(); taken(); };
        });
      }).then(function () { return pause(260); }).then(function () {
        if (mine !== run) return new Promise(function () {});
        document.body.classList.remove('turn-on'); window.dispatchEvent(new Event('resize'));
      });
    }
    function leave() {
      if (!root) return Promise.resolve();
      var mine = run;
      phase = 'leave'; root.classList.add('is-leaving'); root.classList.remove('is-offer', 'is-in'); $.hand.style.opacity = 0; $.hand.style.transition = 'opacity .3s'; fold(); swish();
      return pause(1100).then(function () { if (mine === run) stop(); });
    }
    function stop() {
      run++; clearInterval(blink); window.removeEventListener('resize', onResize);
      if (root && root.parentNode) root.parentNode.removeChild(root);
      root = null; $ = {}; phase = 'off'; answering = false; gate = Promise.resolve();
      if (document.body.classList.contains('turn-on')) { document.body.classList.remove('turn-on'); window.dispatchEvent(new Event('resize')); }
    }
    // "Show me again": Ollie in the top left corner, the same place in every app (kit/turn.css; RULES.md §5).
    // parent: the play screen. It only decides when he is there: he goes away with it.
    function againButton(parent, onTap) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'turn-again'; b.setAttribute('aria-label', 'Show me again'); b.hidden = true;
      b.innerHTML = img('owl-body') + img('owl-wing') + img('owl-head');
      b.addEventListener('click', onTap);
      parent.appendChild(b);
      // He hangs from the top bar. On a page that scrolls he goes up with it, so he never covers what comes up from below.
      var bar = document.querySelector('.topbar');
      if (bar) {
        var hang = function () { b.style.setProperty('--again-top', Math.round(bar.getBoundingClientRect().bottom) + 'px'); };
        hang();
        window.addEventListener('scroll', hang, { passive: true });
        window.addEventListener('resize', hang);
        if (window.ResizeObserver) new ResizeObserver(hang).observe(bar);
      }
      return b;
    }
    return {
      close: close, open: open, beads: beads, bead: bead, handOver: handOver, leave: leave, stop: stop, press: press, hold: hold, againButton: againButton,
      place: place, set: function (x, y) { place(x, y); }, home: home, ready: function () { return gate; },
      get point() { var b = root ? box() : { left: 0, top: 0 }; return { x: hx + b.left, y: hy + b.top }; }, get phase() { return phase; }
    };
  }

  /* ---------- a whole demo for a game that isn't on the coach ----------
     const show = Turn.show({ curtain, top });
     show.run({
       again,                    he has seen it before ("Let's watch how to do it.")
       parts: 3,                 beads: one for each part
       set() {},                 puts Ollie's example up, behind the closed curtains
       async act(s) {            what he does: await s.tell('I count the tens.'); await s.tap(el, { say: 'Ten.' }); s.bead();
       },
       yours() {}                puts the child's own puzzle up, once he has taken the hand
     });
     s.go(el, { ms, move })      the hand glides to an element (move(x, y) follows it, for something it carries)
     s.tap(el, { say, quick })   …and presses it          s.wait(ms) · s.hold(on) · s.bead()
     show.stop()                 ends it at once (a stopped demo simply never goes on)       show.on   is it his turn?
     The game's main box gets the class "turn-room", so it makes room for the stage. */
  function show(o) {
    o = o || {};
    var token = 0, on = false, api = { speed: 1 };
    var speed = function () { return Math.max(1, Number(api.speed) || 1); };
    var K = function () { return window.Kit || {}; };
    var soundsOn = function () { return !K().setting || Kit.setting('sounds') !== false; };
    var voiceOn = function () { return !!K().speak && (!K().setting || Kit.setting('voice') !== false); };
    function speak(text) {
      var guess = (700 + String(text).length * 62) / speed();
      if (!voiceOn()) return sleep(guess);
      if (speed() > 1) { Kit.speak(text); return sleep(guess); }
      var t0 = Date.now();
      return Kit.speakThen(String(text), guess * 1.7 + 1500, { rate: 0.95, pitch: 1.05 }).then(function () { return sleep(Date.now() - t0 < 120 ? guess : 120); });
    }
    function quiet(max) {
      var t0 = Date.now();
      return new Promise(function (r) { (function look() { if (!(K().isSpeaking && Kit.isSpeaking()) || Date.now() - t0 > max) r(); else setTimeout(look, 60); })(); });
    }
    var turn = create({ curtain: o.curtain, top: o.top, soundsOn: soundsOn, speed: speed, say: speak, quiet: function () { return quiet(2600); } });
    var never = function () { return new Promise(function () {}); };

    function hands(tok) {
      var live = function (v) { return tok === token ? v : never(); };
      var s = {
        wait: function (ms) { return sleep(ms / speed()).then(function () { return live(); }).then(function () { return turn.ready(); }).then(live); },
        tell: function (text) { return s.wait(0).then(function () { return quiet(2000); }).then(live).then(function () { return speak(text); }).then(function () { return s.wait(180); }); },
        hold: function (v) { turn.hold(v); },
        bead: function () { if (tok === token) turn.bead(); },
        // el: an element, or a function that finds it (when the game draws itself again)
        go: function (el, g) {
          g = g || {};
          var find = typeof el === 'function' ? el : function () { return el; };
          return s.wait(0).then(function () {
            var e = find(); if (!e) return;
            var r = e.getBoundingClientRect(), low = window.innerHeight - 92;
            if (r.top >= 104 && r.bottom <= low) return;
            e.scrollIntoView({ block: 'center', behavior: still() || speed() > 1 ? 'auto' : 'smooth' });
            return s.wait(480);
          }).then(function () {
            var p0 = turn.point, t0 = performance.now(), ms = still() ? 1 : (g.ms || 650) / speed();
            return new Promise(function (done) {
              (function step(now) {
                if (tok !== token) return;
                var e = find(); if (!e) { done(); return; }
                var r = e.getBoundingClientRect(), k = Math.max(0, Math.min(1, (now - t0) / ms)), z = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
                var x = p0.x + (r.left + r.width / 2 - p0.x) * z, y = p0.y + (r.top + r.height * (g.low == null ? 0.7 : g.low) - p0.y) * z;
                turn.place(x, y);
                if (g.move) g.move(x, y);
                if (k < 1) requestAnimationFrame(step); else done();
              })(t0);
            });
          }).then(live);
        },
        tap: function (el, g) {
          g = g || {};
          return s.go(el, { ms: g.ms || (g.quick ? 380 : 650), low: g.low }).then(function () { return turn.press(); }).then(live).then(function () {
            if (g.then) g.then();
            return g.say ? s.tell(g.say) : s.wait(g.quick ? 80 : 160);
          });
        }
      };
      return s;
    }
    api.run = function (d) {
      api.stop();
      var tok = token, s = hands(tok);
      on = true;
      return turn.close().then(function () { return s.wait(0); }).then(function () {
        if (d.set) d.set();
        turn.beads(d.parts || 1);
        return turn.open();
      }).then(function () { return s.tell(d.again ? 'Let’s watch how to do it.' : 'Watch me do the first one.'); })
        .then(function () { return d.act(s); })
        .then(function () { return s.wait(400); })
        .then(function () { return turn.handOver(); })
        .then(function () {
          if (tok !== token) return never();
          on = false;
          if (d.yours) d.yours();
          turn.leave();
        });
    };
    api.stop = function () { token++; on = false; turn.stop(); };
    api.againButton = turn.againButton;
    Object.defineProperty(api, 'on', { get: function () { return on; } });
    return api;
  }

  window.Turn = { create: create, show: show };
})();
