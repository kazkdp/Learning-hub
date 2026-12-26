// Shared controls for the paper stage. A lesson supplies the order and the words.
LivingScene.controls = function(w, canvas, tray, ask, show) {
  const { S, cam, frame, ART, COLLAR, TAU, clamp, mix, part, pop, tween, wait, until, live,
    look, toPic, toWorld, sunAt, sunSize, note, rustle, crumb } = w;
  const pic = canvas.parentElement;
  /* ---------- things to pick up ---------- */
  let things = [];
  const small = () => innerWidth <= 760, tagSize = () => S.nameTag || (small() ? { w: 104, h: 50 } : { w: 132, h: 58 });
  function thing(name, w, h, inner, o) {
    const home = document.createElement('div'), el = document.createElement('button');
    home.className = 'scene-home' + (o.tag ? ' is-tag' : ''); home.style.cssText = `--w:${w}px;--h:${h}px`; tray.append(home);
    el.type = 'button'; el.className = 'scene-thing' + (o.tag ? ' is-tag' : ''); el.style.cssText = `width:${w}px;height:${h}px`; el.innerHTML = inner; el.setAttribute('aria-label', name); document.body.append(el);
    const t = { name, el, home, w, h, x: 0, y: 0, tx: 0, ty: 0, rot: 0, trot: 0, held: false, away: null, ...o };
    el.dataset.item = name;
    if (S.guided && !show.on) {
      const tag = document.createElement('span');
      home.classList.add('guided');
      tag.className = 'flip-tag tray-cue'; tag.innerHTML = '<b>'+(o.action || 'drag')+'</b><i></i>';
      el.append(tag);
    }
    const h0 = homeOf(t); t.x = t.tx = h0.x; t.y = t.ty = h0.y;
    let start = null;
    el.addEventListener('pointerdown', e => { if (t.locked || show.on) return; stopPreview(); el.setPointerCapture(e.pointerId); start = { x: e.clientX, y: e.clientY, dx: t.x - e.clientX, dy: t.y - e.clientY, far: false }; t.held = true; t.away = null; el.style.zIndex = 60; stir(); });
    el.addEventListener('pointermove', e => { if (!start) return; if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) start.far = true; t.tx = e.clientX + start.dx; t.ty = e.clientY + start.dy; stir(); });
    const end = e => { if (!start) return; const f = start.far; start = null; t.held = false; el.style.zIndex = ''; if (e.type === 'pointercancel') return; f ? t.drop?.(t) : t.tap?.(t); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', e => { if (e.detail === 0 && !t.locked && !show.on) t.tap?.(t); });     // the keyboard
    things.push(t); return t;
  }
  const homeOf = t => { const b = t.home.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };
  const clearTray = () => { things.forEach(t => t.el.remove()); things = []; tray.textContent = ''; };
  function moveThings(dt) {
    // These buttons float above their placeholders. Keep both in sync
    // across tablet rotations, before reading the centre of any item.
    for (const t of things) if(t.fitTray&&!t.rest){
      const size=t.fitTray();
      if(size<=0||size===t.w)continue;
      t.w=t.h=size;
      t.home.style.width=t.home.style.height=t.el.style.width=t.el.style.height=size+'px';
    }
    for (const t of things) {
      if (!t.held) { const p = t.away ? t.away() : t.rest ? t.rest() : homeOf(t); t.tx = p.x; t.ty = p.y; }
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
  let help, level = 0;
  let preview;
  function stopPreview() {
    if (!preview) return;
    preview.hand.remove(); preview.item.away = null; preview = null;
  }
  function guideTray() {
    const item = things.find(t=>!t.locked && !t.el.hidden);
    // Only in his first go: in a question the hand could point at a wrong answer, or give the right one away.
    if (S.outside || S.asking || !item || item.previewed || !item.el.querySelector('.tray-cue')) return;
    things.forEach(t=>t.previewed = true);
    const hand = new Image(); hand.src = '../kit/art/turn/hand.webp'; hand.alt = '';
    hand.className = 'scene-hand'; document.body.append(hand);
    const token = preview = {hand,item};
    tween(1.55,k=>{
      if (preview !== token) return;
      const a = homeOf(item), b = centre(pic);
      item.away = () => ({x:mix(a.x,b.x,k*.13), y:mix(a.y,b.y,k*.13)});
      hand.style.left = item.x-28+'px'; hand.style.top = item.y-8+'px';
    },t=>Math.sin(t*Math.PI)**2).then(()=>{ if (preview === token) stopPreview(); });
  }
  function ready(text, source, target, perform, prompted) {
    hint = text; level = 0; stir();
    help = { source, target, perform, prompted };
    if (S.guided) guideTray();
  }
  function quiet() {
    stopPreview();
    hint = null;
    document.querySelectorAll('.scene-glow').forEach(el => el.classList.remove('scene-glow'));
  }
  async function remind() {
    const { source, target, perform, prompted } = help;
    const from = source?.(), to = target?.() || from;
    stir(); prompted?.();
    if (++level === 1) {
      S.nudge = 1; say(hint);
      if (!w.still) from?.animate([{translate:'0 0'}, {translate:'0 -9px'}, {translate:'0 0'}], 750);
    } else if (level === 2) {
      from?.classList.add('scene-glow'); to?.classList.add('scene-glow');
    } else if (from && perform) {
      const token = help;
      quiet();
      // His unmarked turn can contain a choice too. Even a late reminder
      // must never steer the hand to one of the answers.
      if (S.outside && (S.asking || from.hasAttribute('data-item'))) { perform(); return; }
      const hand = new Image(); hand.src = '../kit/art/turn/hand.webp'; hand.alt = '';
      hand.className = 'scene-hand'; document.body.append(hand);
      const a = centre(from), b = centre(to);
      await tween(1.25, k => {
        hand.style.left = mix(a.x,b.x,k) - 28 + 'px';
        hand.style.top = mix(a.y,b.y,k) - 8 + 'px';
      });
      hand.remove();
      if (help === token) perform();
    }
  }

  const write = text => { ask.innerHTML = text.replace(/\*([^*]+)\*([.,?!]*)/g, '<span class="keyWord"><em>$1</em>$2</span>'); };
  const say = text => {
    if (!text) return Promise.resolve();
    text = text.replaceAll('*', '');
    if (Kit.setting('voice') === false) return wait(.5 + text.length * .045);
    return Kit.speakThen(text, 2500 + text.length * 100).then(live(w.run));
  };
  frame.can = () => things.find(t => t.name === 'watering can');
  frame.step = dt => {
    moveThings(dt);
    if (hint && !show.on && !document.hidden && !document.getElementById('adults').open && w.clock - idle > 10) remind();
    if (pulling) position(sunSpot, sunAt(S.sun));
    frame.layout?.();
  };
  const seedThing = o => { const k = clamp(cam.s, .9, 1.6), t = thing('seed', 56 * LivingScene.species[S.species].seed * k * 1.6, 56 * k * 1.6, `<img alt="" src="${ART[S.species + '-seed']}" style="transform:rotate(180deg)">`, { nudge: true, ...o }); return t; };
  const canThing = o => { const w = canSize(); return thing('watering can', w, w * .935, `<img alt="" src="${ART.can}">`, { nudge: true, ...o }); };

  async function plant(t) {                                         // the seed leaves the hand and goes down its hole
    hint = null; t.locked = true; const p = toWorld(t.x, t.y - 0), h = t.h / cam.s; t.el.remove(); things = things.filter(x => x !== t); t.home.style.visibility = 'hidden';
    clearTray();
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
    canvas.tabIndex = 0; canvas.setAttribute('aria-label', 'Sun');
    canvas.onkeydown = e => {
      if (pulling && ['Enter',' ','ArrowRight'].includes(e.key)) {
        e.preventDefault(); pulling.tap();
      }
    };
    const [g0, g1] = DAYS[day]; let best = 0, told = false, tok = w.run;
    return new Promise(done => {
      const move = p => {
        p = clamp(p, .02, 1); S.sunTo = p; best = Math.max(best, p); stir();
        S.Gto = Math.max(S.Gto, mix(g0, g1, best)); if (S.root < 1) S.root = Math.max(S.root, mix(.5, 1, (day - 1 + best) / 2.4));
        if (day === 1) { S.hook = Math.min(S.hook, 1 - part(best, .02, .36)); S.split = Math.max(S.split, mix(.6, 1.5, part(best, .2, .4))); if (best > .38 && !S.fallen) { S.fallen = 1; const q = w.plant.tip(); S.top = q.y - 34; rustle(1300, .15, .08); tween(.8, k => { S.fall = Math.max(.001, k); }, t => t).then(() => rustle(700, .12, .06)); } S.open = Math.max(S.open, part(best, .36, .92)); }
        if (news && best > news.at && !told) { told = true; write(news.html); say(news.text); note(587, 0, .4, .05); }
        if (p > .93 && pulling) { quiet(); canvas.tabIndex = -1; pulling = null; S.trail = 0; hint = null; canvas.style.cursor = ''; tween(.9, k => { S.sunTo = mix(p, 1, k); }).then(async () => { S.Gto = Math.max(S.Gto, g1); if (day === 1) { S.hook = 0; S.open = 1; } await until(() => !Kit.isSpeaking(), 2500); await wait(.5); done(); }); }
      };
      pulling = { move, drag: false, tap: () => { if (pulling.drag) return; pulling.drag = true; const from = S.sunTo; tween(4.4 * (1 - from), k => pulling && move(mix(from, 1, k)), t => t); } };
      tween(.5, k => { S.trail = k; }); say(line).then(() => { if (pulling) ready(line, () => sunSpot, null, () => pulling?.tap()); });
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
      const s = SLOTS[n], t = part(S.threads, 0, 1), side = tagSize().fit || Math.abs(slotX(s) - s.px) < 9 ? 0 : Math.sign(s.x), x = mix(s.px, slotX(s) - side * tagSize().w / 2 / cam.s, t), y = mix(s.py, s.y, t);
      for (const [c, w, d] of [['rgba(40,30,8,.32)', 4, 3], ['#fff8e4', 3, 0]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s.px, s.py + d); ctx.quadraticCurveTo((s.px + x) / 2, (s.py + y) / 2 + 12 + d, x, y + d); ctx.stroke(); }
      ctx.fillStyle = '#d9822b'; ctx.beginPath(); ctx.arc(s.px, s.py, 6.5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff8e4'; ctx.lineWidth = 2.5; ctx.stroke();
    }
  }
  const slotX = s => Math.sign(s.x) * Math.min(Math.abs(s.x), w.width / 2 / cam.s - tagSize().w / 2 / cam.s - 10 / cam.s);

  function clear() {
    pic.onkeydown = null;
    pic.onpointerdown = pic.onpointermove = pic.onpointerup = pic.onpointercancel = null;
    canvas.onclick = null; quiet(); help = null; frame.layout = null; canvas.tabIndex = -1;
    document.querySelectorAll('.scene-hand,.flying-print').forEach(el => el.remove());
    pulling = hold = hint = null; SLOTS = {}; canvas.style.cursor = ''; clearTray();
  }
  const sunSpot = document.createElement('i');
  sunSpot.className = 'sun-spot'; pic.append(sunSpot);
  const centre = el => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width/2, y: r.top + r.height/2 };
  };
  const position = (el, p) => { el.style.left = p.x+'px'; el.style.top = p.y+'px'; };
  function target(name, at) {
    const el = document.createElement('button');
    el.className = 'scene-target'; el.setAttribute('aria-label', name);
    pic.append(el); position(el, at());
    frame.layout = () => position(el, at());
    return el;
  }
  async function carry(t, place, line, onHelp) {
    const at = () => centre(place);
    await new Promise(resolve => {
      let picked = false;
      const go = shown => {
        if (t.locked) return;
        quiet(); t.locked = true; t.away = at; t.el.classList.remove('scene-picked');
        if (shown) onHelp?.(true);
        resolve();
      };
      t.tap = () => { picked = true; t.el.classList.add('scene-picked'); };
      t.drop = () => {
        const b = pic.getBoundingClientRect();
        if (t.tx > b.left && t.tx < b.right && t.ty > b.top && t.ty < b.bottom) go();
      };
      place.onclick = canvas.onclick = () => { if (picked) go(); };
      ready(line, () => t.el, () => place, () => go(true), () => onHelp?.(false));
    }).then(live(w.run));
    canvas.onclick = null;
    await wait(.12); await settle(t, 12);
    place.remove(); frame.layout = null;
  }
  async function water(line, onHelp) {
    const can = canThing({});
    const aim = target('Water the seed', canAim);
    can.el.dataset.tool = 'water';
    await carry(can, aim, line, onHelp);
    can.pouring = true; can.away = () => inPage(canAim());
    await until(() => S.wet >= 1);
    can.pouring = false; can.away = null; await wait(.65);
    can.away = () => ({ x: innerWidth + 200, y: can.y });
    await wait(.45); clearTray();
  }
  return { centre, target, carry, water, quiet, thing, seedThing, canThing, canAim, clear, clearTray, settle, inPage, plant, wake,
    sunrise, pull, nightfall, write, say, stir, ready, tagSize, slotX,
    threads(slots) { SLOTS = slots; }, get things() { return things; }, get pulling() { return pulling; } };
};

// The board contract used by Reception. Keep one stage through the whole unmarked go.
LivingScene.create = function({ stage, strip, guard, ollie, helper }) {
  const room = document.getElementById('room'), tray = document.getElementById('actions');
  const pic = document.createElement('div'), canvas = document.createElement('canvas');
  pic.className = 'paper-scene'; pic.append(canvas);
  const w = LivingScene.world(canvas);
  const c = LivingScene.controls(w, canvas, tray, document.getElementById('line'), ollie);
  const { S, tween, wait, live, mix, clamp, part, frame } = w;
  const { centre, thing, ready, quiet, write, say } = c;
  const add = (host, name, tag = 'div') => {
    const el = document.createElement(tag); el.className = name; host.append(el); return el;
  };
  let album, active = false, reading;
  function stopReading() {
    clearTimeout(reading?.timer);
    reading = null;
  }
  function hear() {
    if (!reading) return false;
    clearTimeout(reading.timer);
    c.stir(); say(reading.word); return true;
  }
  function reset() {
    stopReading(); c.clear(); strip.clear(); Kit.stopSpeaking();
    album?.remove(); album = null;
    pic.querySelectorAll(':scope > :not(canvas,.sun-spot)').forEach(el => el.remove());
    room.classList.remove('is-ollie');
  }
  // The front page shows the lesson he is about to do, printed by the same code.
  let front;
  async function cover(host, lesson) {
    front?.remove();
    const print = front = add(host, 'scene-cover', 'canvas');
    await w.ready();
    if (lesson.outside) await w.outdoors(lesson.outside);
    if (print !== front) return;
    const scale = Math.min(2, devicePixelRatio || 1);
    print.width = host.clientWidth * scale; print.height = host.clientHeight * scale;
    w.print(print, lesson.cover(w));
  }
  function stop() {
    front?.remove(); front = null;
    if (!active) return;
    active = false; ollie.stop(); w.stop(); reset(); helper(null);
    pic.remove(); room.classList.remove('in-scene');
  }
  async function start(species = 'sunflower', outside) {
    reset(); active = true;
    room.dataset.screen = 'board'; room.classList.add('in-scene');
    stage.append(pic); write('');
    if (outside) await w.outdoors(outside).then(live(w.run));
    await w.start();
    S.species = species;
  }
  function show(lesson, { demo = lesson.show, again, yours }) {
    stop(); helper(null);
    let prepared;
    active = true;
    ollie.run({
      again, parts: demo.parts || 3,
      set() {
        prepared = start(undefined,lesson.outside).then(() => {
          room.classList.add('is-ollie');
          return demo.set(api);
        });
      },
      async act(s) { await prepared; await demo.act(api, s); },
      async yours() {
        await start(undefined,lesson.outside);
        helper(() => show(lesson, { again: true, yours }));
        S.guided = !!lesson.guided; S.asking = false;
        await lesson.turn(api);
        yours();
      }
    });
  }

  function photo(host, shot, label) {
    const print = add(host, 'scene-print', 'canvas');
    print.width = print.height = 288;
    print.setAttribute('aria-label', label);
    w.print(print, shot);
    return print;
  }
  function page(host, count) {
    const sheet = add(host, 'paper-album');
    for (let i = 0; i < count; i++) {
      const slot = add(sheet, 'photo-slot', 'button');
      slot.setAttribute('aria-label', 'Photo ' + (i+1)); slot.disabled = true;
    }
    return sheet;
  }
  async function camera(shots) {
    album ||= page(document.getElementById('side'), 4);
    quiet(); w.rustle(2200, .14); w.note(530, .08, .07, .04);
    const shot = w.photo(), dest = album.children[shots.length];
    shots.push(shot);
    const print = photo(document.body, shot, 'Photo ' + shots.length);
    print.classList.add('flying-print');
    const a = centre(pic), b = centre(dest), size = dest.clientWidth;
    await tween(1.05, k => {
      const scale = mix(.22,1,k) + Math.sin(k*Math.PI)*.98;
      print.style.width = size*scale + 'px';
      print.style.left = mix(a.x,b.x,k)+'px';
      print.style.top = mix(a.y,b.y,k) - Math.sin(k*Math.PI)*90+'px';
      print.style.rotate = (-9 * Math.sin(k*Math.PI))+'deg';
    });
    print.classList.remove('flying-print'); print.removeAttribute('style'); dest.append(print);
    w.rustle(550,.2); await wait(.32);
  }

  // Tap a piece then a place, or drag. Merely picking it up has no score.
  function match(items, spots, fits, line, result = {}) {
    let picked, busy = false;
    const remaining = () => items.filter(t => !t.locked);
    const free = () => spots.filter(el => !el.disabled);
    const aim = t => free().find(el => fits(t,el));
    function select(t) {
      picked = t;
      for (const item of items) item.el.classList.toggle('scene-picked', item === t);
    }
    return new Promise(done => {
      function arm() {
        const t = remaining().find(aim);
        ready(line, () => t.el, () => aim(t), () => place(t,aim(t),true), result.noteHelp);
      }
      async function place(t, el, shown = false) {
        if (!t || !el || busy || t.locked || el.disabled || (!shown && result.allow && !result.allow(t))) return;
        busy = true; quiet(); select(null); strip.clear();
        const right = fits(t,el);
        t.locked = true; t.away = () => centre(el);
        await wait(.12); await c.settle(t, 6);
        if (!right) {
          result.wrong?.(t,el); t.away = null;
          await wait(.65);
          t.locked = result.single && !aim(t);
          if (t.locked) { t.el.disabled = true; t.el.classList.add('scene-used'); }
          busy = false; arm();
          const next = remaining().find(aim);
          if (result.misses >= 2) { aim(next)?.classList.add('scene-glow'); next.el.classList.add('scene-glow'); }
          if (result.misses >= 4) place(next,aim(next),true);
          return;
        }
        Feel.snap(); if (!result.reuse) { el.disabled = true; el.classList.add('filled'); }
        if (shown) result.assist?.();
        await result.land?.(t,el);
        if (t.el.isConnected) { t.el.hidden = true; t.home.hidden = true; }
        if (!remaining().length || result.single) { quiet(); c.clearTray(); done(); return; }
        busy = false; arm();
      }
      for (const t of items) {
        t.tap = () => { if (!busy) { select(t); if (t.tag) say(t.name); } };
        t.drop = () => {
          const el = free().find(el => {
            const r = el.getBoundingClientRect();
            return Math.abs(t.tx-r.left-r.width/2)<r.width/2+16 && Math.abs(t.ty-r.top-r.height/2)<r.height/2+16;
          });
          place(t,el);
        };
      }
      spots.forEach(el => el.onclick = () => place(picked,el));
      arm();
    }).then(live(w.run));
  }

  function photoThing(name, shot, size) {
    const t = thing(name, size, size, '', {});
    photo(t.el, shot, name); t.el.dataset.photo = name;
    return t;
  }
  async function order(shots, names, shuffled, line, result = {}, missing, fixed) {
    const desk = add(pic, 'sorting-paper');
    const old = album, origins = old && Array.from(old.children,centre);
    album = page(desk, missing == null ? names.length : fixed?.count || names.length-1); old?.remove();
    const slots = [...album.children];
    slots.forEach((el,i) => {
      el.dataset.index = i;
      el.disabled = missing != null ? missing !== i : !!fixed?.includes(i);
      if (el.disabled) photo(el,shots[i],names[i]);
    });
    const fit = () => Math.min(134, (tray.clientWidth-60)/2, (tray.clientHeight-(S.guided?90:48))/(shuffled.length>2?2:1));
    const pieces = shuffled.map(name => photoThing(name, shots[names.indexOf(name)],fit()));
    for (const t of pieces) {
      t.fitTray=fit;
      const a = origins?.[names.indexOf(t.name)] || centre(t.home);
      t.x = a.x; t.y = a.y; t.locked = true;
    }
    await tween(.75,k => { desk.style.translate = '0 '+ (100-k*100)+'%'; });
    for (const t of pieces) t.locked = false;
    await match(pieces, slots, (t,el) => names[el.dataset.index] === t.name, line, {
      ...result, single:missing != null, get misses() { return result.misses; },
      land(t,el) { el.append(t.el.querySelector('canvas')); }
    });
    await wait(.5);
    return desk;
  }
  // The finger moves a paper tag that says what to do. A tap on it or on the goal
  // glides there. The range input is only for the keyboard and screen readers.
  async function book(desk, draw, { ask, line, goal }) {
    const cover = add(desk,'flip-book'), leaf = add(cover,'flip-page','canvas');
    leaf.width = 900; leaf.height = 510;
    const track = add(cover,'flip-track'), end = photo(track,goal,'');
    const tag = add(track,'flip-tag'), slider = add(track,'flip-thumb','input');
    end.className = 'flip-goal';
    tag.innerHTML = '<img alt="" src="'+w.ART[S.species+'-seed']+'"><b>drag</b><i></i>';
    slider.type = 'range'; slider.min = 0; slider.max = 1000; slider.step = 25; slider.value = 0;
    let at = 0;
    slider.setAttribute('aria-label',ask.replaceAll('*',''));
    const turn = f => {
      at = f; slider.value = f*1000; track.style.setProperty('--at',f);
      w.print(leaf, draw(f));
    };
    turn(0); slider.disabled = true;
    const pages = [...album.children];
    await tween(.72, k => {
      pages.forEach(el => { el.style.translate = ((1.5-pages.indexOf(el))*k*109)+'% 0'; });
      album.style.scale = 1-k*.22;
    });
    await tween(.72, k => { cover.style.scale = .26+.74*k; });
    album.remove(); write(ask); say(ask);
    // The paper hand slides the tag a little way and back, so he sees what it does.
    await wait(.5);
    const hand = add(document.body,'scene-hand','img');
    hand.src = '../kit/art/turn/hand.webp'; hand.alt = '';
    await tween(2.6, k => {
      turn(.3*Math.sin(k*Math.PI));
      const p = centre(tag);
      hand.style.left = p.x-28+'px'; hand.style.top = p.y-8+'px';
    }, t => t);
    hand.remove(); turn(0); slider.disabled = false; track.classList.add('is-ready');
    await new Promise(done => {
      let hold, glide = 0;
      const used = () => { c.stir(); track.classList.remove('is-ready'); glide++; };
      async function finish(seconds) {
        used();
        const from = at, mine = glide;
        await tween(seconds, k => { if (mine === glide) turn(mix(from,1,k)); });
        if (mine === glide) done();
      }
      track.onpointerdown = e => {
        if (slider.disabled) return;
        used(); track.setPointerCapture(e.pointerId);
        hold = { x:e.clientX, at, far:false };
      };
      track.onpointermove = e => {
        if (!hold) return;
        const r = track.getBoundingClientRect(), way = r.width-tag.offsetWidth;
        if (Math.abs(e.clientX-hold.x) > 6) hold.far = true;
        if (hold.far) { c.stir(); turn(clamp(hold.at+(e.clientX-hold.x)/way)); }
      };
      track.onpointerup = track.onpointercancel = e => {
        if (!hold) return;
        const tapped = !hold.far && e.type === 'pointerup';
        hold = null;
        if (tapped) finish(4*(1-at)+.1);
        else if (at > .9) finish(.3);
      };
      slider.oninput = () => { used(); turn(+slider.value/1000); };
      slider.onchange = () => { if (at >= .985) done(); };
      ready(ask, () => tag, () => end, () => finish(4));
    }).then(live(w.run));
    quiet(); write(line); say(line);
    // The child can still scrub back and forth until pressing Next.
    await next(line);
  }
  // A question may have several placements. Only the whole answer counts.
  async function question(q, { free, done, again }) {
    stop(); await start(q.species,q.outside);
    S.guided = !!q.guided; S.asking = true;
    guard.startItem();
    let shown = !!q.progress?.assisted, recorded = false;
    const slot = t => q.order.indexOf(t.name);
    function noteHelp() {
      guard.noteHint(); q.prompted = true; q.save?.();
    }
    const result = {
      allow:t => guard.checkTap(slot(t)).allow,
      get misses() { return q.misses || 0; },
      noteHelp,
      assist() { shown = true; q.progress = { ...q.progress, assisted:true }; noteHelp(); },
      wrong(t,el) {
        if (reading) clearTimeout(reading.timer);
        q.misses = (q.misses || 0) + 1;
        guard.recordMiss(slot(t)); noteHelp();
        const clue = q.clue ? q.clue(t.name,el) : typeof q.tip === 'string' ? q.tip : q.tip[t.name];
        strip.put(q.misses >= 4 ? 'look' : 'miss',clue,() => strip.clear()); say(clue);
      }
    };
    helper(again ? () => { if (!recorded) { noteHelp(); again(); } } : null);
    write(q.ask); say(q.ask);
    if (q.read) {
      if (!q.card) add(document.getElementById('line'),'read-word','span').textContent=q.read;
      reading={word:q.read,timer:setTimeout(hear,4000)};
    }
    await q.play(api,q,result);
    stopReading();
    quiet(); strip.clear(); helper(null);
    const clean = !shown && !q.misses, info = guard.finishItem(clean);
    if (free) return done();
    recorded = true;
    q.record(clean,{ ...info, support:shown ? 'assisted' : q.prompted || q.misses ? 'prompted' : 'none' });
    const run = w.run;
    let leaving = false;
    function next() {
      if (leaving || run !== w.run) return;
      leaving = true; done();
    }
    strip.put(shown ? 'clue' : 'yes',q.yes,next);
    await Promise.all([say(q.yes), wait(5)]);
    await w.until(() => !document.hidden && !document.getElementById('adults').open);
    next();
  }

  function choose(items, q, result) {
    const answer = items.find(t => t.name === q.choices[0]);
    let busy = false;
    return new Promise(done => {
      const arm = () => ready(q.ask, () => answer.el, null, () => take(answer,true), result.noteHelp);
      async function take(t,shown = false) {
        if (busy || t.locked || (!shown && !result.allow(t))) return;
        quiet(); strip.clear();
        if (t !== answer && !q.accept?.(t.name) && !(S.outside && t.name === answer.name)) {
          t.locked = true; t.el.disabled = true; t.el.classList.add('scene-used');
          result.wrong(t); arm();
          if (result.misses >= 2) answer.el.classList.add('scene-glow');
          return;
        }
        busy = true; t.locked = true; Feel.snap();
        if (shown) result.assist();
        t.el.classList.add('chosen');
        await wait(.45); done(t);
      }
      items.forEach(t => {
        t.tap = () => take(t);
        t.drop = () => {
          const r = pic.getBoundingClientRect();
          if (t.tx >= r.left && t.tx <= r.right && t.ty >= r.top && t.ty <= r.bottom) take(t);
        };
      });
      arm();
    }).then(live(w.run));
  }
  async function next(line) {
    await new Promise(done => strip.put('clue',line.replaceAll('*',''),done)).then(live(w.run));
    strip.clear();
  }
  const api = { hear, next, cover, question, choose, w, c, pic, tray, add, camera, order, book, match, photoThing, photo, show, stop,
    get world() { return w; }, get ollie() { return ollie.on; },
    set speed(value) { ollie.speed = w.speed = value; } };
  return api;
};

// Deal every go in a step before repeating. Keep the deal in Reception's pending
// record, including the positions, so refreshing cannot change the question.
LivingScene.pick = function(lesson,plan,state,first) {
  const pool = lesson.questions.filter(q => plan.review ? q.day : !q.day && q.step === plan.step+1);
  const count = q => state.counts[q.id] || 0;
  const last = state.history.at(-1);
  const available = pool.filter(q => pool.length === 1 || q.id !== last?.id);
  const min = Math.min(...available.map(count));
  const least = available.filter(q => count(q) === min);
  const q = first ? pool[0] : least[Math.floor(Math.random()*least.length)];
  const order = [...q.choices];
  for (let i=order.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [order[i],order[j]] = [order[j],order[i]];
  }
  if (q.sequence && q.gap == null && q.sequence.every((v,i) => v === order[i])) order.push(order.shift());
  if (!q.sequence && order.length > 1 && last?.place === order.indexOf(q.choices[0])) order.push(order.shift());
  return { id:q.id,...q.variant?.(count(q)),order,place:order.indexOf(q.choices[0]) };
};

LivingScene.labels = async function({w,c,pic,add,match},q,result,tags) {
    const { S,frame,toPic } = w;
    const z = c.tagSize(), places = [];
    const words = q.order.map(name => c.thing(name,z.w,z.h,name,{tag:true}));
    if(z.fit) for(const t of words)t.el.classList.add('long-word');
    const threads = {};
    for (const [id,t] of Object.entries(tags)) {
      const label = q.order.includes(id);
      const el = add(pic,label ? 'label-slot' : 'seed-spot','button');
      el.dataset.part = id; el.setAttribute('aria-label',label?'Empty tag':'Seed');
      if (label) {
        threads[id] = t;
        if(z.fit)el.classList.add("long-word");
        el.style.width = z.w+'px'; el.style.height = z.h+'px';
      }
      places.push(el);
    }
    c.threads(threads);
    frame.layout = () => {
      for (const el of places) {
        const s = tags[el.dataset.part];
        const p = threads[el.dataset.part] ? toPic(c.slotX(s),s.y) : toPic(s.px,s.py);
        el.style.left = p.x+'px'; el.style.top = p.y+'px';
      }
    };
    await w.tween(.65,k => { S.threads = k; });
    await match(words,places,(t,el) => t.name === el.dataset.part,q.ask,{
      ...result, single:q.single, get misses() { return result.misses; },
      land(t,el) { el.textContent = t.name; S.react[t.name] = 1; }
    });
  };
