/* Learning Hub – how pressing and answering feel (kit/feel.js, goes with kit/feel.css). 🔒 Kas, 23 Dec 2026.
   What it must feel like is in PAPER-LOOK.md section 7. My Body and Living Earth use it; so should every new app.

     Feel.press(), Feel.snap()    the small knock of a key going down; the click-clack of a piece going into its place.
                                  Silent when the 🔔 button is off.
     Feel.keys('.pp-key, .loose', { skip(key) })   every key that matches knocks as it is pressed
     Feel.clicks({ when(el, target) })             pieces moved with Paper.glide (kit/paper.js, loaded first) click in when they fit
     Feel.near('.ring, .slot', { of, size })       a function (x, y): the middle of the closest place within 18px of the finger, or undefined.
                                  Use it for wrong places too, so it gives nothing away. of: a part inside the place to aim at
     Feel.strip({ text: 'feedback' })              the strip along the bottom. Its HTML:
         <div id="strip" class="strip" hidden>
           <i class="strip-mark"><img src="../kit/art/turn/hand.webp" alt=""><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 17l7 7L26 9"/></svg></i>
           <p role="status"><b id="stripHead"></b><span id="feedback" class="strip-text"></span></p>
           <button class="pp-key" id="stripBtn">Next</button>
         </div>
       Whatever is written in the text element shows on it. It gives back:
         put(kind, words, next)   kind: 'yes' (green, a tick, Next) · 'miss' (yellow, the hand, Try again) · 'look' (yellow, no
                                  button) · 'clue' (plain card). next is called when he presses the button; without it, 'yes'
                                  and 'clue' have no button
         clear(), draw()          empty it; draw it again
       For an app that keeps the answer's state itself: kind(words) says which kind it is now, quiet() hides it for the
       moment, press() is called for its button, className is kept on it. */
(function (root) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const calm = () => document.body.dataset.calm === 'true' || document.documentElement.dataset.calm === '1' ||
    !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let audio;
  // A short knock: a burst of noise for the edge of it and a low tone for its weight.
  function knock(at, freq, vol) {
    const t = audio.currentTime + at, n = Math.floor(audio.sampleRate * 0.018), buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
    src.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq * 9; g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(audio.destination); src.start(t);
    const o = audio.createOscillator(), h = audio.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(freq * 1.5, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.03);
    h.gain.setValueAtTime(vol * 0.9, t); h.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(h); h.connect(audio.destination); o.start(t); o.stop(t + 0.08);
  }
  function play(...list) {
    if (root.Kit && Kit.setting && Kit.setting('sounds') === false) return;
    try {
      audio = audio || new (root.AudioContext || root.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      list.forEach((k) => knock(...k));
    } catch (e) { /* no sound: carry on */ }
  }
  const press = () => play([0, 190, 0.1]);
  const snap = () => play([0, 330, 0.09], [0.055, 210, 0.13]);   // it touches, then it is in

  function keys(selector, o) {
    document.addEventListener('pointerdown', (e) => {
      const key = e.target.closest && e.target.closest(selector);
      if (key && !key.disabled && !(o && o.skip && o.skip(key))) press();
    }, true);
    document.addEventListener('touchstart', () => {}, { passive: true });   // without this an iPad never shows a key going down
  }

  // When a piece belongs where it lands it is pushed in with a click. One that he dropped on the spot doesn't lift off again.
  function clicks(o) {
    const slide = root.Paper.glide;
    root.Paper.glide = async (el, target, opts = {}) => {
      if (!o.when(el, target)) return slide(el, target, opts);
      const a = el.getBoundingClientRect(), b = target.getBoundingClientRect(), k = opts.scale || 1;
      const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
      if (Math.hypot(dx, dy) < 10) el.style.transform = `translate(${dx}px,${dy}px) scale(${k})`;
      else await slide(el, target, opts);
      snap();
      const there = el.style.transform;
      if (calm() || !el.isConnected) return;
      await el.animate([{ transform: there }, { transform: there + ' scale(.9)', offset: 0.45 }, { transform: there }], 190).finished.catch(() => {});
    };
  }

  const near = (selector, o = {}) => (x, y) => {
    let found, best = Infinity;
    for (const node of document.querySelectorAll(selector)) {
      const r = ((o.of && node.querySelector(o.of)) || node).getBoundingClientRect(), hit = node.getBoundingClientRect();
      if (!r.width || x < hit.left - 18 || x > hit.right + 18 || y < hit.top - 18 || y > hit.bottom + 18) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, d = Math.hypot(x - cx, y - cy);
      if (d < best) { best = d; found = { x: cx, y: cy, w: o.size && !o.size(node) ? 0 : r.width, h: r.height }; }
    }
    return found;
  };

  function strip(o) {
    const box = $('strip'), head = $('stripHead'), text = $(o.text), btn = $('stripBtn');
    let mode = '', next = null, open = false;
    function draw() {
      const words = text.textContent.trim();
      if (!words && mode !== 'miss') mode = '';
      const kind = (o.kind ? o.kind(words, mode) : mode) || 'clue', miss = kind === 'miss';
      const show = !(o.quiet && o.quiet()) && (!!words || miss);
      box.className = 'strip ' + (o.className ? o.className + ' ' : '') + 'is-' + (kind === 'look' ? 'miss' : kind);
      if (kind !== 'yes') head.textContent = miss ? 'Have another look.' : '';
      else if (head.textContent === words || !o.kind) head.textContent = '';
      btn.hidden = !(miss || next || (o.kind && kind === 'yes'));
      btn.textContent = miss ? 'Try again' : 'Next';
      box.hidden = !show;
      if (show && !open && !calm() && box.animate)
        box.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
      open = show;
    }
    function put(kind, words, then = null) {
      mode = kind; next = then;
      if (words !== undefined) text.textContent = words;
      draw();
    }
    const clear = () => { head.textContent = ''; put('', ''); };
    new MutationObserver(draw).observe(text, { childList: true, characterData: true, subtree: true });
    btn.addEventListener('click', () => {
      if (o.press && o.press()) return;
      const go = next;
      clear();
      if (go) go();
    });
    return { put, clear, draw, head };
  }

  root.Feel = { press, snap, keys, clicks, near, strip, calm };
})(window);
