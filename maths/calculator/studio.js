/* Calculator Studio – the room everything happens in (maths/calculator/studio.js): the one calculator, the dots, the paper
   picture, the sounds and the voice, and which of the four calculators he has picked. home.js (the front page and the free
   calculator) and game.js (the lessons) both use it. */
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

  /* the calculator he picked is the same in every chapter */
  const SKIN = 'calculator:skin';
  const skinNow = () => (Keypad.SKINS[setting(SKIN)] ? setting(SKIN) : 'school');
  const hooks = { accept: () => true, change: () => {}, equals: () => {}, blocked: () => {}, keysLive: () => true };
  const pad = Keypad.create($('calc'), {
    skin: skinNow(), keyboard: true, sound: click, keysLive: () => !document.querySelector('.overlay.show, .grownups-dock.open') && hooks.keysLive(),
    accept: (k) => hooks.accept(k), onChange: (v, ev) => hooks.change(v, ev), onEquals: (ev, v) => hooks.equals(ev, v),
    onBlocked: (k, why) => { if (why !== 'locked') blip(200, 0.14, 0.05); hooks.blocked(k, why); }
  });
  const dots = Dots.create($('dots'), { calm: calm, onCount: (i) => blip(420 + i * 45, 0.10) });
  const scene = Scenes.create($('scene'), { calm: calm, pads: (el, o) => Keypad.create(el, o) });

  /* Four real calculators to choose from: on the front page, on a chapter's start card and behind "Change calculator". */
  const pickers = [];
  function picker(box, onPick) {
    box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Pick your calculator'); box.classList.add('choices');
    box.innerHTML = Object.keys(Keypad.SKINS).map((k) => '<button type="button" class="choice" data-skin="' + k + '"><span class="choice-pic" aria-hidden="true"><span class="choice-pad"></span></span><span class="pp-name">' + Keypad.SKINS[k].name + '</span></button>').join('');
    box.querySelectorAll('.choice').forEach((b) => {
      const p = Keypad.create(b.querySelector('.choice-pad'), { skin: b.dataset.skin });
      p.load(['1', '2', '+', '5', '=']);
      b.querySelectorAll('.kp button').forEach((x) => { const s = document.createElement('span'); s.className = x.className; s.innerHTML = x.innerHTML; x.replaceWith(s); });   // a picture of keys, not keys
      b.addEventListener('click', () => { setting(SKIN, b.dataset.skin); blip(520, 0.1); mark(); pad.skin(b.dataset.skin); if (onPick) onPick(b.dataset.skin); });
    });
    pickers.push(box); mark();
  }
  function mark() { const now = skinNow(); pickers.forEach((box) => box.querySelectorAll('.choice').forEach((b) => { const on = b.dataset.skin === now; b.classList.toggle('is-picked', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); })); }
  picker($('changeBox'), () => setTimeout(closeChange, calm() ? 150 : 450));
  function closeChange() { $('changeCard').classList.remove('show'); $('changeBtn').focus({ preventScroll: true }); }
  $('changeBtn').addEventListener('click', () => { if (document.body.classList.contains('turn-on')) return; $('changeCard').classList.add('show'); say('Pick your calculator.'); });
  $('changeDone').addEventListener('click', closeChange);

  window.Studio = { $: $, chapter: CHAPTER, setting: setting, soundsOn: soundsOn, voiceOn: voiceOn, calm: calm, blip: blip, say: say, pad: pad, dots: dots, scene: scene, hooks: hooks, picker: picker, skinNow: skinNow };
})();
