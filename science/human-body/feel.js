/* My Body – how pressing and answering feel (Kas, 23 Dec 2026).
   BodyFeel.press / snap: the small sound under a key as it goes down, and of a piece clicking into its place.
   BodyFeel.strip(S): the strip along the bottom that says how an answer went. It holds #tip, so whatever the app writes
   there shows on it: green with a tick and Next when it is right, yellow with the hand and Try again after a miss, and
   plain sand card for a clue. It never covers an answer (its place is kept free) and never blocks one: he can press
   another answer while it is up. */
(function (root) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  let ac;
  // A short knock: a tiny burst of noise for the edge of it and a low tone for its weight.
  function knock(at, freq, vol) {
    const t = ac.currentTime + at, n = Math.floor(ac.sampleRate * 0.018), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq * 9; g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t);
    const o = ac.createOscillator(), h = ac.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(freq * 1.5, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.03);
    h.gain.setValueAtTime(vol * 0.9, t); h.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(h); h.connect(ac.destination); o.start(t); o.stop(t + 0.08);
  }
  function play(list) {
    if (root.Kit?.setting?.('sounds') === false) return;
    try {
      ac = ac || new (root.AudioContext || root.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      list.forEach((k) => knock(...k));
    } catch (e) { /* no sound: carry on */ }
  }
  const press = () => play([[0, 190, 0.1]]);
  const snap = () => play([[0, 330, 0.09], [0.055, 210, 0.13]]);   // click-clack: it touches, then it is in

  const KEYS = '.answer-card, .big-btn, #turnBtn, .scene-btn, .carry-on, #hearQuestion, .th-word, .turn-again';
  document.addEventListener('pointerdown', (e) => {
    const k = e.target.closest?.(KEYS);
    if (k && !k.disabled && !k.classList.contains('is-greyed')) press();
  }, true);
  document.addEventListener('touchstart', () => {}, { passive: true });   // without this an iPad never shows a key going down

  function strip(S) {
    const box = $('strip'), head = $('stripHead'), text = $('tip'), btn = $('stripBtn');
    let mode = 'clue', open = false;
    function draw() {
      const words = text.textContent.trim(), yes = S.solved && !!words, miss = !S.solved && mode === 'miss';
      const show = !S.item?.busy && (yes || miss || (!S.solved && !!words));
      box.className = 'strip play-only ' + (yes ? 'is-yes' : miss ? 'is-miss' : 'is-clue');
      if (yes) { if (head.textContent === words) head.textContent = ''; }
      else head.textContent = miss ? 'Have another look.' : '';
      btn.textContent = yes ? 'Next' : 'Try again';
      btn.hidden = !(yes || miss);
      if (show && !open && !root.matchMedia?.('(prefers-reduced-motion: reduce)').matches && document.body.dataset.calm !== 'true')
        box.animate?.([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
      box.hidden = !show; open = show;
    }
    new MutationObserver(draw).observe(text, { childList: true, characterData: true, subtree: true });
    btn.addEventListener('click', () => {
      if (S.solved) { const go = S.go; S.go = null; if (go) go(); return; }
      mode = 'clue'; text.textContent = ''; draw();
    });
    return {
      miss() { mode = 'miss'; head.textContent = ''; text.textContent = ''; draw(); },
      right(words) { mode = 'clue'; head.textContent = words || ''; draw(); },
      clear() { mode = 'clue'; head.textContent = ''; text.textContent = ''; draw(); },
    };
  }
  root.BodyFeel = { press, snap, strip };
})(window);
