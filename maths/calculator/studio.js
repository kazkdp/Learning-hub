/* Calculator Studio – the room everything happens in (maths/calculator/studio.js): the one calculator, the dots, the paper
   picture, the sounds and the voice. home.js (the front page) and game.js
   (the lessons) both use it. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const CHAPTER = (new URLSearchParams(location.search).get('ch') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const setting = (k, v) => { try { return window.Kit ? (v === undefined ? Kit.setting(k) : Kit.setting(k, v)) : undefined; } catch (e) { return undefined; } };
  const soundsOn = () => setting('sounds') !== false, voiceOn = () => setting('readAloud') !== false;
  const calm = () => document.documentElement.getAttribute('data-calm') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* soft clicks (the hub plays the star's chime) */
  let ac = null;
  function blip(freq, len, vol, type) {
    if (!soundsOn()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len + 0.02);
    } catch (e) { /* no sound: carry on */ }
  }
  const click = (k) => { const d = /^[0-9]$/.test(k); blip(d ? 440 + Number(k) * 18 : 330, 0.09, 0.045, 'triangle'); };

  /* the voice: Ollie's recorded lines (audio/), said in short (words.js); the promise ends when he has finished */
  if (window.Kit && Kit.loadVoicePack) Kit.loadVoicePack(Kit.url('maths/calculator/audio'));
  function say(text) {
    const words = CalcWords.spoken(text);
    if (!words || !voiceOn() || !window.Kit || !Kit.speak) return Promise.resolve();
    return new Promise((res) => { setTimeout(res, 1400 + words.length * 95); Kit.speak(words, { rate: 0.95, pitch: 1.05, onend: res }); });
  }

  /* one calculator everywhere, the green one (🔒 Kas, 22 Dec 2026: no choosing) */
  const SKIN = 'green';
  const hooks = { accept: () => true, change: () => {}, equals: () => {}, blocked: () => {}, keysLive: () => true };
  const pad = Keypad.create($('calc'), {
    skin: SKIN, keyboard: true, sound: click, keysLive: () => !document.querySelector('.overlay.show, .grownups-dock.open') && hooks.keysLive(),
    accept: (k) => hooks.accept(k), onChange: (v, ev) => hooks.change(v, ev), onEquals: (ev, v) => hooks.equals(ev, v),
    onBlocked: (k, why) => { if (why !== 'locked') blip(200, 0.14, 0.05); hooks.blocked(k, why); }
  });
  const dots = Dots.create($('dots'), { calm: calm, onCount: (i) => blip(420 + i * 45, 0.10) });
  const scene = Scenes.create($('scene'), { calm: calm, pads: (el, o) => Keypad.create(el, o) });

  /* a picture of the calculator, for the front page and the start card: nothing on it can be pressed */
  function picture(box) {
    box.innerHTML = '<span class="calc-pic"><span></span></span>';
    Keypad.create(box.firstChild.firstChild, { skin: SKIN }).load(['1', '2', '+', '5', '=']);
    box.querySelectorAll('.kp button').forEach((x) => { const s = document.createElement('span'); s.className = x.className; s.innerHTML = x.innerHTML; x.replaceWith(s); });
  }

  window.Studio = { $: $, chapter: CHAPTER, setting: setting, soundsOn: soundsOn, voiceOn: voiceOn, calm: calm, blip: blip, say: say, pad: pad, dots: dots, scene: scene, hooks: hooks, picture: picture };
})();
