// Shared controls for the paper stage. A lesson supplies the order and the words.
LivingScene.controls = function(w, canvas, tray, ask, show) {
  const { S, cam, frame, ART, COLLAR, TAU, clamp, mix, part, pop, tween, wait, until, live,
    look, toPic, toWorld, sunAt, sunSize, note, rustle, crumb } = w;
  const pic = canvas.parentElement;
  /* ---------- things to pick up ---------- */
  let things = [];
  const small = () => innerWidth <= 760, tagSize = () => small() ? { w: 104, h: 50 } : { w: 132, h: 58 };
  function thing(name, w, h, inner, o) {
    const home = document.createElement('div'), el = document.createElement('button');
    home.className = 'scene-home' + (o.tag ? ' is-tag' : ''); home.style.cssText = `--w:${w}px;--h:${h}px`; tray.append(home);
    el.type = 'button'; el.className = 'scene-thing' + (o.tag ? ' is-tag' : ''); el.style.cssText = `width:${w}px;height:${h}px`; el.innerHTML = inner; el.setAttribute('aria-label', name); document.body.append(el);
    const t = { name, el, home, w, h, x: 0, y: 0, tx: 0, ty: 0, rot: 0, trot: 0, held: false, away: null, ...o };
    const h0 = homeOf(t); t.x = t.tx = h0.x; t.y = t.ty = h0.y;
    let start = null;
    el.addEventListener('pointerdown', e => { if (t.locked || show.on) return; el.setPointerCapture(e.pointerId); start = { x: e.clientX, y: e.clientY, dx: t.x - e.clientX, dy: t.y - e.clientY, far: false }; t.held = true; t.away = null; el.style.zIndex = 60; stir(); });
    el.addEventListener('pointermove', e => { if (!start) return; if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) start.far = true; t.tx = e.clientX + start.dx; t.ty = e.clientY + start.dy; stir(); });
    const end = e => { if (!start) return; const f = start.far; start = null; t.held = false; el.style.zIndex = ''; if (e.type === 'pointercancel') return; f ? t.drop?.(t) : t.tap?.(t); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', e => { if (e.detail === 0 && !t.locked && !show.on) t.tap?.(t); });     // the keyboard
    things.push(t); return t;
  }
  const homeOf = t => { const b = t.home.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };
  const clearTray = () => { things.forEach(t => t.el.remove()); things = []; tray.textContent = ''; };
  function moveThings(dt) {
    for (const t of things) {
      if (!t.held) { const p = t.away ? t.away() : homeOf(t); t.tx = p.x; t.ty = p.y; }
      const k = 1 - Math.exp(-dt * (t.held ? 26 : 9)); t.x = mix(t.x, t.tx, k); t.y = mix(t.y, t.ty, k); t.rot = mix(t.rot, t.trot, 1 - Math.exp(-dt * 9));
      const wig = S.nudge && t.nudge ? Math.sin(w.clock * 9) * S.nudge : 0;
      t.el.style.transform = `translate(${(t.x - t.w / 2).toFixed(1)}px,${(t.y - t.h / 2 - Math.abs(wig) * 8).toFixed(1)}px) rotate(${(t.rot + wig * 5).toFixed(1)}deg)`;
    }
  }
  const settle = (t, near = 5, max = 1500) => until(() => Math.hypot(t.x - t.tx, t.y - t.ty) < near, max);
  const canSize = () => small() ? 124 : 176;
  const canAim = () => { const p = toPic(0, -20), w = canSize(); return { x: p.x + w * .46, y: Math.max(w * .55, p.y - w * .95) }; };
  const inPage = p => { const b = canvas.getBoundingClientRect(); return { x: p.x + b.left, y: p.y + b.top }; };
  /* ---------- a quiet reminder when nothing happens ---------- */
  let idle = 0, hint = null;
  const stir = () => { idle = w.clock; };
  const ready = text => { hint = text; stir(); };

  const write = text => { ask.innerHTML = text; };
  const say = text => {
    if (!text) return Promise.resolve();
    if (Kit.setting('voice') === false) return wait(.5 + text.length * .045);
    return Kit.speakThen(text, 2500 + text.length * 100).then(live(w.run));
  };
  frame.can = () => things.find(t => t.name === 'watering can');
  frame.step = dt => {
    moveThings(dt);
    if (hint && !show.on && w.clock - idle > 9) { stir(); S.nudge = 1; say(hint); }
  };
  const seedThing = o => { const k = clamp(cam.s, .9, 1.6), t = thing('seed', 56 * LivingScene.species[S.species].seed * k * 1.6, 56 * k * 1.6, `<img alt="" src="${ART[S.species + '-seed']}" style="transform:rotate(180deg)">`, { nudge: true, ...o }); return t; };
  const canThing = o => { const w = canSize(); return thing('watering can', w, w * .935, `<img alt="" src="${ART.can}">`, { nudge: true, ...o }); };

  async function plant(t) {                                         // the seed leaves the hand and goes down its hole
    hint = null; t.locked = true; const p = toWorld(t.x, t.y - 0), h = t.h / cam.s; t.el.remove(); things = things.filter(x => x !== t); t.home.style.visibility = 'hidden';
    const from = { x: p.x, y: p.y + h / 2, h }; S.seed = { ...from };
    await tween(.55, k => { S.seed.x = mix(from.x, 0, k); S.seed.y = mix(from.y, -26, k) - Math.sin(k * Math.PI) * 26; S.seed.h = mix(from.h, 56, k); });
    look(62, 250, 300);
    await tween(.62, k => { S.seed.y = mix(-26, COLLAR, k); S.seed.rot = Math.sin(k * 9) * .09 * (1 - k); }, t2 => t2 * t2);
    S.seed = null; S.planted = 1; tray.textContent = ''; note(130, 0, .18, .16); rustle(420, .16, .1);
    for (let i = 0; i < 6; i++) crumb((Math.random() - .5) * 30, COLLAR - 4, (Math.random() - .5) * 90, -90, COLLAR);
    await wait(.35); rustle(600, .8, .05);
    await tween(1, (k, p2) => { S.fill = k; if (Math.random() < .7) crumb((Math.random() - .5) * 44, -46 - Math.random() * 20, 0, 40, mix(COLLAR, -4, p2)); });
    await wait(.3);
  }
  async function wake() {                                           // the seed drinks, swells and opens; the root comes out of its point
    look(96, 210, 250); await tween(1.1, k => { S.swell = k; }); note(260, 0, .12, .1, 'triangle'); rustle(1500, .12, .08);
    await tween(.8, k => { S.split = k * .6; }, pop);
  }
  /* ---------- the Sun: the plant grows exactly as far as he pulls it ---------- */
  const DAYS = { 1: [0, .16], 2: [.16, .64], 3: [.64, .985] };
  let pulling = null;
  async function sunrise(day) {
    S.follow = true; if (!S.day) S.top = -90; S.sun = S.sunTo = -.22; S.day = day;
    await tween(1.3, k => { S.night = Math.min(S.night, 1 - k); S.sunTo = mix(-.22, .02, k); }); S.night = 0;
  }
  function pull(day, line, news) {
    const [g0, g1] = DAYS[day]; let best = 0, told = false, tok = w.run;
    return new Promise(done => {
      const move = p => {
        p = clamp(p, .02, 1); S.sunTo = p; best = Math.max(best, p); stir();
        S.Gto = Math.max(S.Gto, mix(g0, g1, best)); if (S.root < 1) S.root = Math.max(S.root, mix(.5, 1, (day - 1 + best) / 2.4));
        if (day === 1) { S.hook = Math.min(S.hook, 1 - part(best, .02, .36)); S.split = Math.max(S.split, mix(.6, 1.5, part(best, .2, .4))); if (best > .38 && !S.fallen) { S.fallen = 1; const q = w.plant.tip(); S.top = q.y - 34; rustle(1300, .15, .08); tween(.8, k => { S.fall = Math.max(.001, k); }, t => t).then(() => rustle(700, .12, .06)); } S.open = Math.max(S.open, part(best, .36, .92)); }
        if (news && best > news.at && !told) { told = true; hint = null; write(news.html); say(news.text); note(587, 0, .4, .05); }
        if (p > .93 && pulling) { pulling = null; S.trail = 0; hint = null; canvas.style.cursor = ''; tween(.9, k => { S.sunTo = mix(p, 1, k); }).then(async () => { S.Gto = Math.max(S.Gto, g1); if (day === 1) { S.hook = 0; S.open = 1; } await until(() => !Kit.isSpeaking(), 2500); await wait(.5); done(); }); }
      };
      pulling = { move, drag: false, tap: () => { const from = S.sunTo; tween(4.4 * (1 - from), k => pulling && move(mix(from, 1, k)), t => t); } };
      tween(.5, k => { S.trail = k; }); say(line).then(() => { if (pulling) ready(line); });
    }).then(live(tok));
  }
  async function nightfall() {
    S.moon = 0;
    await tween(.9, k => { S.night = k; S.sunTo = 1 + .28 * k; }); await tween(1.7, k => { S.moon = k; });
  }
  let hold = null;
  const hitSun = e => { const b = canvas.getBoundingClientRect(), p = sunAt(S.sun); return Math.hypot(e.clientX - b.left - p.x, e.clientY - b.top - p.y) < Math.max(62, sunSize() * 1.7); };
  canvas.addEventListener('pointerdown', e => { if (!pulling || show.on || !hitSun(e)) return; canvas.setPointerCapture(e.pointerId); hold = { x: e.clientX, from: S.sun, far: false }; stir(); });
  canvas.addEventListener('pointermove', e => { if (hold && pulling) { if (Math.abs(e.clientX - hold.x) > 9) hold.far = true; if (hold.far) pulling.move(hold.from + (e.clientX - hold.x) / (w.width * .74)); } canvas.style.cursor = pulling && !show.on ? hold ? 'grabbing' : hitSun(e) ? 'grab' : '' : ''; });
  canvas.addEventListener('pointerup', () => { if (hold && !hold.far && pulling) pulling.tap(); hold = null; }); canvas.addEventListener('pointercancel', () => { hold = null; });

  let SLOTS = {};
  frame.threads = function(ctx) {
    if (S.threads <= 0) return;
    for (const n in SLOTS) {
      const s = SLOTS[n], t = part(S.threads, 0, 1), x = mix(s.px, slotX(s) - Math.sign(s.x) * tagSize().w / 2 / cam.s, t), y = mix(s.py, s.y, t);
      for (const [c, w, d] of [['rgba(40,30,8,.32)', 4, 3], ['#fff8e4', 3, 0]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s.px, s.py + d); ctx.quadraticCurveTo((s.px + x) / 2, (s.py + y) / 2 + 12 + d, x, y + d); ctx.stroke(); }
      ctx.fillStyle = '#d9822b'; ctx.beginPath(); ctx.arc(s.px, s.py, 6.5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff8e4'; ctx.lineWidth = 2.5; ctx.stroke();
    }
  }
  const slotX = s => Math.sign(s.x) * Math.min(Math.abs(s.x), w.width / 2 / cam.s - tagSize().w / 2 / cam.s - 10 / cam.s);

  function clear() {
    pulling = hold = hint = null; SLOTS = {}; canvas.style.cursor = ''; clearTray();
  }
  return { thing, seedThing, canThing, canAim, clear, clearTray, settle, inPage, plant, wake,
    sunrise, pull, nightfall, write, say, stir, ready, tagSize, slotX,
    threads(slots) { SLOTS = slots; }, get things() { return things; }, get pulling() { return pulling; } };
};
