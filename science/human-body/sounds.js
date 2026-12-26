/* My Body – real, soft sounds (sounds.js), made here so there is nothing to load.
     BodySounds.play('bell' | 'drum' | 'clap' | 'water' | 'heartbeat' | 'stamp' | 'bird' | 'phone', loud)   loud: 0 to 1, for a sound heard through covered ears
     BodySounds.level('water', 0 to 1)   a tap that is being turned: louder the further he turns it; 0, or two seconds alone, stops it
   Every sound starts softly and is over in under two seconds. Silent when the 🔔 button is off. A go that uses a sound also
   shows it (HOW-LESSONS-RUN.md), so nothing here is ever the only sign. */
(function (root) {
  'use strict';
  let ctx = null, out = null, noise = null, loud = 1;
  const off = () => root.Kit && Kit.setting && Kit.setting('sounds') === false;
  function ready() {
    if (off()) return false;
    try {
      if (!ctx) {
        ctx = new (root.AudioContext || root.webkitAudioContext)();
        const soft = ctx.createDynamicsCompressor(); soft.threshold.value = -24; soft.ratio.value = 8;   // nothing ever jumps out
        out = ctx.createGain(); out.gain.value = 0.5; out.connect(soft); soft.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    } catch (e) { return false; }
  }
  // up to vol in `rise` seconds, then away in `len`
  function shape(t, rise, len, vol) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * loud, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + rise + len);
    g.connect(out); return g;
  }
  function tone(at, f, to, rise, len, vol) {
    const t = ctx.currentTime + at, o = ctx.createOscillator();
    o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + rise + len * 0.5);
    o.connect(shape(t, rise, len, vol)); o.start(t); o.stop(t + rise + len + 0.05);
  }
  function hiss(at, kind, f, q, rise, len, vol) {
    const t = ctx.currentTime + at, s = ctx.createBufferSource(), b = ctx.createBiquadFilter();
    s.buffer = noise; b.type = kind; b.frequency.value = f; b.Q.value = q;
    s.connect(b); b.connect(shape(t, rise, len, vol)); s.start(t, Math.random()); s.stop(t + rise + len + 0.05);
  }
  const SOUNDS = {
    // a small brass hand bell: its true partials are not in step, which is what makes it a bell
    bell() { [[1, 0.2, 1.7], [2, 0.12, 1.3], [2.42, 0.09, 1], [3.01, 0.06, 0.8], [4.1, 0.03, 0.5]].forEach(([k, v, l]) => { tone(0, 720 * k, 0, 0.025, l, v); }); },
    drum() { tone(0, 150, 82, 0.012, 0.6, 0.55); hiss(0, 'lowpass', 700, 0.7, 0.008, 0.09, 0.2); },
    // two hands never land all at once
    clap() { [0, 0.012, 0.026].forEach((t, i) => hiss(t, 'bandpass', 1250, 1.1, 0.006, i === 2 ? 0.14 : 0.03, 0.4)); },
    water() { hiss(0, 'bandpass', 1500, 0.6, 0.25, 1.3, 0.16); for (let i = 0; i < 9; i++) { const f = 500 + Math.random() * 700; tone(0.1 + i * 0.15 + Math.random() * 0.06, f, f * 1.7, 0.012, 0.08, 0.05); } },
    // one beat, lub-dub, as it sounds through a stethoscope
    heartbeat() { tone(0, 78, 46, 0.03, 0.17, 0.6); tone(0.24, 96, 58, 0.025, 0.12, 0.42); },
    stamp() { tone(0, 120, 60, 0.01, 0.2, 0.42); hiss(0, 'lowpass', 420, 0.7, 0.008, 0.1, 0.22); },
    // three little calls, each one sliding up and down
    bird() { [0, 0.34, 0.6].forEach((t, i) => { tone(t, 1900 + i * 160, 2700, 0.03, 0.13, 0.14); tone(t + 0.13, 2600, 1900, 0.02, 0.12, 0.1); }); },
    // an old telephone's two small bells, far away in a bag
    phone() { for (let i = 0; i < 12; i++) { tone((i > 5 ? 0.3 : 0) + i * 0.075, i % 2 ? 1060 : 940, 0, 0.012, 0.16, 0.09 * Math.min(1, 0.4 + i * 0.2)); } },
  };
  function play(name, v) { loud = v == null ? 1 : v; if (SOUNDS[name] && ready()) try { SOUNDS[name](); } catch (e) { /* no sound: carry on */ } }

  let run = null;
  function level(name, v) {
    if (name !== 'water' || (!run && v <= 0.02) || !ready()) return;
    if (!run) {
      const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = 1500; b.Q.value = 0.6; g.gain.value = 0.0001;
      s.connect(b); b.connect(g); g.connect(out); s.start(); run = { s, b, g };
    }
    clearTimeout(run.end);
    run.b.frequency.setTargetAtTime(1000 + 900 * v, ctx.currentTime, 0.1);
    run.g.gain.setTargetAtTime(0.0001 + 0.17 * v, ctx.currentTime, 0.12);
    const stop = () => { const r = run; run = null; if (!r) return; r.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12); r.s.stop(ctx.currentTime + 0.7); };
    if (v <= 0.02) stop(); else run.end = setTimeout(stop, 1200);
  }
  root.BodySounds = { play, level, NAMES: Object.keys(SOUNDS) };
})(window);
