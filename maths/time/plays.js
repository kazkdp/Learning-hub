/* Time Studio – the ways to play (plays.js). Each puzzle from content.js names a kind; the kind draws it and runs it.
     TPlays.start(q, ctx)  →  { help(level), solve(), demo(d) }
   ctx, from game.js:
     scene, answers      where to draw (both emptied for each puzzle)
     tap(slot)           true if the tap counts (the tap guard); false = ignore it
     seq()               a right step inside a longer puzzle (so quick, correct tapping is not taken for guessing)
     miss(slot), win()   call miss on a wrong go, win once it is solved
     later(fn, ms)       a timer that stops when the puzzle goes · tick(), soft() sounds · busy(on) no idle hint while something runs
   help(2) makes the right thing glow; solve() does it for him; demo(d) is the pretend finger playing it (d = { go, press, say, wait, bead }, say(words, true) = exactly as they are;
   bead() after each part, and beads = how many parts it has (1 if it doesn't say)). */
(function () {
  'use strict';

  const A = window.TArt, C = window.TContent;
  const el = (cls, html, tag) => { const e = document.createElement(tag || 'div'); e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const btn = (cls, html, label) => { const b = el(cls + (/^opt/.test(cls) ? ' pp-card' : /^tool/.test(cls) ? ' pp-key' + (/ go/.test(cls) ? ' is-lead' : '') : ''), html, 'button'); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; };
  const glow = (e, on) => { if (e) e.classList.toggle('glow', on !== false); };
  const plain = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ?: ?/g, ':').trim();
  const paint = (root) => { A.paintSkies(root); root.querySelectorAll('[data-hands]').forEach((f) => A.setHands(f.firstElementChild, Number(f.dataset.hands))); };
  function wobble(e) { e.classList.remove('wob'); void e.offsetWidth; e.classList.add('wob'); }
  const ease = (k) => (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  // A smooth change over ms, stopped when the puzzle goes
  function glide(ctx, ms, step, done) {
    if (ctx.still) { step(1); if (done) done(); return; }
    const t0 = performance.now();
    (function f() {
      if (!ctx.live()) return;
      const k = Math.min(1, (performance.now() - t0) / ms);
      step(ease(k));
      if (k < 1) requestAnimationFrame(f); else if (done) done();
    })();
  }

  /* ---------- the answer cards: pick, long, gap ---------- */
  function choices(q, ctx, onRight) {
    const list = q.opts.map((o, i) => {
      const b = btn('opt ' + (q.round ? 'round ' : '') + (q.wide ? 'wide ' : ''), o.html, plain(o.html) || (o.ok || !q.round ? '' : '') || 'Choice ' + (i + 1));
      b.addEventListener('click', () => choose(i));
      ctx.answers.appendChild(b);
      return b;
    });
    ctx.answers.dataset.n = list.length;
    paint(ctx.answers);
    const ok = q.opts.findIndex((o) => o.ok);
    let over = false;
    function choose(i) {
      if (over || list[i].classList.contains('gone') || !ctx.tap(i)) return;
      if (i === ok) { right(); return; }
      wobble(list[i]); list[i].classList.add('gone'); list[i].setAttribute('aria-disabled', 'true');
      ctx.miss(i);
    }
    function right() {
      over = true;
      list.forEach((b, i) => { b.classList.toggle('right', i === ok); b.classList.toggle('rest', i !== ok); glow(b, false); });
      if (onRight) onRight(list, () => ctx.win()); else ctx.win();
    }
    return {
      help() { glow(list[ok]); }, solve: right,
      async demo(d) { await d.go(list[ok]); await d.press(); right(); }
    };
  }

  const LINE = '<i class="post l"></i><i class="post r"></i><svg class="string" viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q50 40 100 4" fill="none" stroke="#6E4F38" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>';

  const PLAYS = {
    pick(q, ctx) {
      // Only words or times to choose from: they hang on the washing line, so there is still a picture
      if (!q.look && !/<svg/.test(q.opts.map((o) => o.html).join(''))) { ctx.answers.classList.add('line'); ctx.answers.innerHTML = A.garden() + LINE; }
      if (q.look) {
        const box = el('look ' + (q.lookWide ? 'lw ' : '') + (q.stack ? 'stack ' : ''), q.look);
        ctx.scene.appendChild(box); paint(box);
        if (ctx.demo && q.intro === 'curl') {
          // The first look at a clock with hands: the number line 1–12 hops up into a circle
          const svg = box.querySelector('.clock');
          box.classList.add('curling'); A.curl(svg, 0);
          ctx.intro = (d) => d.say('Here are the hours, 1 to 12. They make a clock.').then(() => new Promise((res) => glide(Object.assign({}, ctx, { still: false }), 5200, (k) => A.curl(svg, k), () => { box.classList.remove('curling'); res(); })));
        }
      }
      const c = choices(q, ctx);
      const base = c.demo;
      c.demo = async (d) => { if (ctx.intro) await ctx.intro(d); const l = ctx.scene.querySelector('.look'); if (l) { await d.go(l); } await d.say(q.tip); await base(d); };
      return c;
    },

    /* Quick or long: after the answer, a paper strip grows under each picture, so he sees how long each one is */
    long(q, ctx) {
      ctx.scene.classList.add('slim');
      const c = choices(q, ctx, (list, done) => {
        list.forEach((b, i) => {
          const s = el('strip', `<i class="u-${q.opts[i].u}"></i><span>${{ s: 'seconds', m: 'minutes', h: 'hours' }[q.opts[i].u]}</span>`);
          b.appendChild(s);
          const bar = s.firstElementChild;
          glide(ctx, 900, (k) => { bar.style.width = (q.opts[i].size * k) + '%'; });
        });
        ctx.later(done, 700);
      });
      const base = c.demo;
      c.demo = async (d) => { await d.say(q.tip); await base(d); };
      return c;
    },

    /* Move the sun across the sky */
    sun(q, ctx) {
      const LO = 6, HI = 25.5, box = el('skybox', A.sky({ t: 12, cls: 'full' }) + '<span class="now"></span>'), svg = box.firstElementChild, now = box.querySelector('.now');
      ctx.scene.appendChild(box);
      const track = el('row'), less = btn('tool rnd', '‹', 'Earlier'), more = btn('tool rnd', '›', 'Later'), done = btn('tool go', '✓ Done');
      track.append(less, done, more); ctx.answers.appendChild(track);
      const part = (t) => C.PARTS.find((x) => t >= x.from && t < x.to) || C.PARTS[3];
      let t = q.part.id === 'afternoon' ? 7.5 : 13.5, over = false, drag = null;
      const show = (v) => { t = Math.max(LO, Math.min(HI, v)); A.setSky(svg, t); const n = part(t).name; if (now.textContent !== n) { if (now.textContent) ctx.tick(); now.textContent = n; } };
      show(t);
      const at = (e) => { const r = box.getBoundingClientRect(); return (e.clientX - r.left) / r.width * (HI - LO); };
      box.addEventListener('pointerdown', (e) => { if (over || ctx.demo || !ctx.awake()) return; drag = { x: at(e), t }; try { box.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
      box.addEventListener('pointermove', (e) => { if (drag && !over) { show(drag.t + at(e) - drag.x); ctx.touch(); } });
      ['pointerup', 'pointercancel'].forEach((n) => box.addEventListener(n, () => { drag = null; }));
      const nudge = (by) => { if (over || !ctx.awake()) return; ctx.touch(); const a = t; glide(ctx, 350, (k) => show(a + by * k)); };
      less.addEventListener('click', () => nudge(-2)); more.addEventListener('click', () => nudge(2));
      const mid = { morning: 8.6, afternoon: 14.6, evening: 18.7, night: 23 }[q.part.id];
      const finish = () => { over = true; now.classList.add('ok'); ctx.win(); };
      done.addEventListener('click', () => { if (over || !ctx.tap('done')) return; if (part(t) === q.part) finish(); else { wobble(box); ctx.miss('done'); } });
      const move = (ms) => new Promise((res) => { const a = t; glide(ctx, ms, (k) => show(a + (mid - a) * k), res); });
      return {
        help() { glow(mid > t ? more : less); }, solve() { move(1200).then(finish); },
        async demo(d) {
          await d.say(q.tip); await d.go(box); d.hold(true);
          const a = t, r = () => box.getBoundingClientRect();
          await Promise.all([move(1800), d.go(() => { const b = r(); return { left: b.left + b.width * (.5 + (mid - a) / (HI - LO) * .8), top: b.top + b.height / 2, width: 0, height: 0 }; }, 1800)]);
          d.hold(false); await d.wait(500); await d.go(done); await d.press(); finish();
        }
      };
    },

    /* Peg the cards on the washing line, first to last */
    peg(q, ctx) {
      const n = q.cards.length, line = washing(q.cards.map(() => null), q.ends); ctx.scene.appendChild(line);
      const order = shuffleApart(q.cards.map((x, i) => i)); let at = 0, over = false;
      const slots = [...line.querySelectorAll('.slot')];
      const cards = order.map((i) => {
        const b = btn('opt pegcard', q.cards[i].html, q.cards[i].say || plain(q.cards[i].html));
        b.addEventListener('click', () => choose(i, b)); ctx.answers.appendChild(b); return { i, b };
      });
      ctx.answers.dataset.n = n; mark();
      function mark() { slots.forEach((s, k) => s.classList.toggle('next', k === at)); }
      function put(i, b) {
        const from = b.getBoundingClientRect(), c = el('hung', q.cards[i].html);
        slots[at].appendChild(c); slots[at].classList.add('full'); b.classList.add('used'); b.disabled = true; at++; mark(); ctx.tick();
        if (!ctx.still && c.animate) { const to = c.getBoundingClientRect(); c.animate([{ transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top - to.top}px) rotate(0deg)` }, { transform: 'translate(0,0) rotate(-3deg)', offset: .75 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.7,.3,1)' }); }
        if (at === n) { over = true; line.classList.add('done'); ctx.later(() => ctx.win(), 560); }
      }
      function choose(i, b) { if (over || !ctx.tap(i)) return; if (i === at) { ctx.seq(); cards.forEach((c) => glow(c.b, false)); put(i, b); } else { wobble(b); ctx.miss(i); } }
      const cur = () => cards.find((c) => c.i === at);
      return {
        beads: n, help() { glow(cur().b); },
        solve() { const go = () => { if (at < n) { put(at, cur().b); ctx.later(go, 650); } }; go(); },
        async demo(d) { await d.say(q.tip); while (at < n) { const c = cur(); await d.go(c.b); await d.press(); put(c.i, c.b); if (q.cards[c.i].say) await d.say(q.cards[c.i].say + '.', true); await d.wait(350); d.bead(); } }
      };
    },

    /* Tap the right card on a line that is already there */
    line(q, ctx) {
      const line = washing(q.cards.map((x) => x.html), null, q.week); ctx.scene.appendChild(line); ctx.scene.classList.add('tall');
      const slots = [...line.querySelectorAll('.slot')]; let over = false;
      slots.forEach((s, i) => {
        s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-label', q.cards[i].say || plain(q.cards[i].html)); s.classList.add('tapme');
        if (i === q.mark) { s.classList.add('from'); if (q.markText) s.appendChild(el('here', q.markText)); }
        const go = () => { if (over || s.classList.contains('gone') || !ctx.tap(i)) return; if (i === q.ok) right(); else { wobble(s); if (i !== q.from) s.classList.add('gone'); ctx.miss(i); } };
        s.addEventListener('click', go); s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } });
      });
      function right() { over = true; slots.forEach((s) => glow(s, false)); slots[q.ok].classList.add('right'); ctx.win(); }
      return {
        help(n) { if (n >= 3) glow(slots[q.ok]); else slots[q.from].classList.add('from'); if (n === 2) glow(slots[q.ok]); }, solve: right,
        async demo(d) { await d.go(slots[q.from]); await d.press(); await d.say(q.tip); await d.go(slots[q.ok]); await d.press(); right(); }
      };
    },

    /* One peg is empty */
    gap(q, ctx) {
      const line = washing(q.cards.map((x, i) => (i === q.gap ? null : x.html))); ctx.scene.appendChild(line);
      const s = line.querySelectorAll('.slot')[q.gap]; s.classList.add('next');
      const c = choices(q, ctx, (list, done) => { const h = el('hung', q.opts.find((o) => o.ok).html); s.appendChild(h); s.classList.add('full'); s.classList.remove('next'); ctx.later(done, 300); });
      const base = c.demo;
      c.demo = async (d) => { await d.go(s); await d.press(); await d.say(q.tip); await base(d); };
      return c;
    },

    /* Feel the time: the disc shrinks, a paper cover slides over it */
    feel(q, ctx) {
      const box = el('feelbox', A.disc({ of: 1, left: 1 }) + '<div class="cover" aria-hidden="true"><span>?</span></div><p class="feelsay"></p>');
      ctx.scene.appendChild(box);
      const svg = box.firstElementChild, cover = box.querySelector('.cover'), saying = box.querySelector('.feelsay'), b = btn('tool go bigger', 'Go'); ctx.answers.appendChild(b);
      const ms = q.secs * 1000; let t0 = 0, state = 'wait', soft = q.cover;
      const setB = (t, on) => { b.textContent = t; b.disabled = !on; };
      function run() {
        state = 'run'; t0 = performance.now(); ctx.busy(true); saying.textContent = ''; cover.classList.remove('on', 'peek'); setB('Now!', true); ctx.tick();
        (function f() {
          if (!ctx.live() || state !== 'run') return;
          const k = (performance.now() - t0) / ms;
          A.setDisc(svg, Math.max(0, 1 - k), 1);
          if (soft && k > 1 - soft) cover.classList.add('on');
          if (k > (soft ? 1.7 : 1.9)) { stop(true); return; }
          requestAnimationFrame(f);
        })();
      }
      function stop(late) {
        const k = (performance.now() - t0) / ms; state = 'shown'; ctx.busy(false); cover.classList.remove('on'); setB('Go', false);
        const lo = soft ? .62 : .94, hi = soft ? 1.5 : 1.75;
        if (!late && k >= lo && k <= hi) { A.setDisc(svg, 0, 1); saying.textContent = `${q.secs} seconds`; state = 'done'; b.hidden = true; ctx.win(); return; }
        saying.textContent = k < lo ? 'A bit early. This much was left.' : 'It finished a little while ago.';
        ctx.miss('now');
        soft = Math.max(0, soft - .28);       // each new go shows him more of it
        ctx.later(() => { if (state === 'shown') { A.setDisc(svg, 1, 1); state = 'wait'; setB('Go', true); } }, 2300);
      }
      b.addEventListener('click', () => { if (state === 'wait') { if (ctx.awake()) { ctx.touch(); run(); } } else if (state === 'run' && ctx.tap('now')) stop(false); });
      return {
        help() { glow(b); soft = 0; },
        solve() { state = 'done'; A.setDisc(svg, 0, 1); cover.classList.remove('on'); saying.textContent = `${q.secs} seconds`; b.hidden = true; ctx.win(); },
        async demo(d) {
          await d.go(b); await d.press(); run(); d.say(soft ? 'The red gets smaller. Now it hides. I keep counting in my head.' : 'The red gets smaller and smaller.');
          await d.wait(Math.max(300, ms - 150)); await d.press(); stop(false); if (state !== 'done') this.solve();
        }
      };
    },

    /* Turn the red to so many minutes */
    setdisc(q, ctx) {
      const box = el('discbox', A.disc({ of: 60, left: 0, numbers: true, all: true })); ctx.scene.appendChild(box);
      const svg = box.firstElementChild, row = el('row'), less = btn('tool rnd', '−', '5 minutes less'), more = btn('tool rnd', '+', '5 minutes more'), done = btn('tool go', '✓ Done');
      row.append(less, done, more); ctx.answers.appendChild(row);
      let v = 0, over = false, drag = false;
      const show = (n) => { n = Math.max(0, Math.min(60, n)); if (n !== v) ctx.tick(); v = n; A.setDisc(svg, v, 60); };
      const at = (e) => { const r = svg.getBoundingClientRect(), a = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) / Math.PI / 2; let n = Math.round((a < 0 ? a + 1 : a) * 12) * 5; if (n === 0 && v > 30) n = 60; if (n >= 55 && v < 15) n = 0; if (n <= 5 && v > 45) n = 60; return n; };
      box.addEventListener('pointerdown', (e) => { if (over || ctx.demo || !ctx.awake()) return; drag = true; const n = at(e); if (Math.abs(n - v) <= 30) show(n); else show(n); try { box.setPointerCapture(e.pointerId); } catch (x) {} ctx.touch(); e.preventDefault(); });
      box.addEventListener('pointermove', (e) => { if (drag && !over) { show(at(e)); ctx.touch(); } });
      ['pointerup', 'pointercancel'].forEach((n) => box.addEventListener(n, () => { drag = false; }));
      const nudge = (by) => { if (!over && ctx.awake()) { ctx.touch(); show(v + by); } };
      less.addEventListener('click', () => nudge(-5)); more.addEventListener('click', () => nudge(5));
      const finish = () => { over = true; box.classList.add('ok'); ctx.win(); };
      done.addEventListener('click', () => { if (over || !ctx.tap('done')) return; if (v === q.mins) finish(); else { wobble(box); ctx.miss('done'); } });
      const run = (ms) => new Promise((res) => { const go = () => { if (!ctx.live()) return; if (v === q.mins) { res(); return; } show(v + Math.sign(q.mins - v) * 5); ctx.later(go, ms); }; go(); });
      return { help() { glow(v < q.mins ? more : less); }, solve() { run(160).then(finish); }, async demo(d) { await d.say(q.tip); await d.go(more); d.hold(true); await run(260); d.hold(false); await d.go(done); await d.press(); finish(); } };
    },

    /* The paper flip clock: arrows over and under each number */
    flip(q, ctx) {
      const cols = q.parts, box = el('flipbox', (q.bar ? '<div class="barhold"></div>' : '') + `<div class="flip">${['h', 'm'].map((k) => `<div class="col ${k}">${cols.includes(k) ? '<button type="button" class="arr up pp-key" aria-label="' + (k === 'h' ? 'Hour' : 'Minutes') + ' up">▲</button>' : ''}<div class="flap"><b></b></div>${cols.includes(k) ? '<button type="button" class="arr dn pp-key" aria-label="' + (k === 'h' ? 'Hour' : 'Minutes') + ' down">▼</button>' : ''}</div>`).join('<i>:</i>')}</div>`);
      ctx.scene.appendChild(box); ctx.scene.classList.add('tall');
      const done = btn('tool go', '✓ Done'); ctx.answers.appendChild(done);
      const by = q.by || 5, H24 = q.h24, span = H24 ? 24 : 12, th = Math.floor(C.day(q.t) / 60) % span, tm = q.t % 60;
      let h = Math.floor(C.day(q.from) / 60) % span, m = q.from % 60, over = false;
      const flap = { h: box.querySelector('.h .flap'), m: box.querySelector('.m .flap') }, hold = box.querySelector('.barhold');
      const txt = () => ({ h: H24 ? C.two(h) : String(h || 12), m: C.two(m) });
      function show(k, up) {
        const v = txt();
        ['h', 'm'].forEach((x) => { const b = flap[x].firstElementChild; if (b.textContent !== v[x]) { b.textContent = v[x]; if (k && !ctx.still && b.animate) b.animate([{ transform: `translateY(${up ? 46 : -46}%) scaleY(.4)`, opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 190, easing: 'ease-out' }); } });
        if (hold) hold.innerHTML = `<div class="hourbar"><div class="hb-run"><i style="width:${m / 60 * 100}%"></i></div>${[0, 15, 30, 45, 60].map((x) => `<span style="left:${x / 60 * 100}%">${x === 60 ? 'next hour' : C.two(x)}</span>`).join('')}</div>`;
      }
      show();
      function turn(k, up) { if (k === 'h') h = (h + (up ? 1 : span - 1)) % span; else m = (m + (up ? by : 60 - by)) % 60; ctx.tick(); show(k, up); }
      ['h', 'm'].forEach((k) => ['up', 'dn'].forEach((w) => { const b = box.querySelector(`.${k} .${w}`); if (b) b.addEventListener('click', () => { if (over || !ctx.awake()) return; ctx.touch(); glow(b, false); turn(k, w === 'up'); }); }));
      const need = () => (h !== th ? 'h' : m !== tm ? 'm' : '');
      const up = (k) => (k === 'h' ? (th - h + span) % span <= span / 2 : cols.includes('h') ? (tm - m + 60) % 60 <= 30 : tm > m);
      const arrow = () => { const k = need(); return k ? box.querySelector(`.${k} .${up(k) ? 'up' : 'dn'}`) : done; };
      const finish = () => { over = true; box.classList.add('ok'); ctx.win(); };
      done.addEventListener('click', () => { if (over || !ctx.tap('done')) return; if (!need()) finish(); else { wobble(box.querySelector('.flip')); ctx.miss('done'); } });
      return {
        help() { box.querySelectorAll('.glow').forEach((x) => glow(x, false)); glow(arrow()); },
        solve() { const go = () => { const k = need(); if (!k) { finish(); return; } turn(k, up(k)); ctx.later(go, 260); }; go(); },
        async demo(d) { await d.say(q.tip); let last = null; while (need()) { const k = need(), a = arrow(); if (a !== last) { await d.go(a); last = a; } await d.press(); turn(k, up(k)); await d.wait(k === 'm' ? 180 : 420); } await d.go(done); await d.press(); finish(); }
      };
    },

    /* Stop the clock: it goes round slowly; tap Stop at the right time */
    stop(q, ctx) {
      const steps = 4 + C.rand(3), a = q.t - steps * q.by, day = q.by === 60;
      const box = el('stopbox', (day ? `<span class="win big">${A.sky({ t: a / 60 })}</span>` : '') + `<div class="big"></div>`); ctx.scene.appendChild(box);
      const big = box.querySelector('.big:last-child'), svg = box.querySelector('.sky'), b = btn('tool go bigger', 'Start'); ctx.answers.appendChild(b);
      let i = 0, state = 'wait', timer = 0, pace = day ? 1500 : 1300;
      const show = () => { big.innerHTML = C.dig(a + i * q.by, { cls: 'xl' }); if (svg) A.setSky(svg, (a + i * q.by) / 60); };
      show();
      function beat() { if (state !== 'run') return; if (i >= steps + 2) { missed(); return; } i++; ctx.tick(); show(); const n = ++timer; ctx.later(() => { if (n === timer) beat(); }, pace); }
      function run() { state = 'run'; i = 0; show(); b.textContent = 'Stop'; b.classList.add('stopit'); ctx.busy(true); const n = ++timer; ctx.later(() => { if (n === timer) beat(); }, pace); }
      function missed() { state = 'shown'; timer++; ctx.busy(false); wobble(big); ctx.miss('stop'); pace += 350; b.disabled = true; b.classList.remove('stopit'); b.textContent = 'Start'; ctx.later(() => { if (state === 'shown') { state = 'wait'; i = 0; show(); b.disabled = false; } }, 1800); }
      function finish() { state = 'done'; timer++; ctx.busy(false); b.hidden = true; box.classList.add('ok'); ctx.win(); }
      b.addEventListener('click', () => { if (state === 'wait') { if (ctx.awake()) { ctx.touch(); run(); } } else if (state === 'run' && ctx.tap('stop')) { if (i === steps) finish(); else missed(); } });
      return {
        help() { glow(b); pace = 2400; }, solve() { i = steps; show(); finish(); },
        async demo(d) { await d.go(b); await d.press(); pace = 1100; run(); d.say(q.tip); await d.until(() => i === steps); await d.press(); if (state !== 'done') { i = steps; show(); finish(); } }
      };
    },

    /* A plan or a timetable: tap the right row */
    table(q, ctx) {
      const box = el('tbl live ' + (q.head ? 'times' : 'plan'), (q.head ? `<div class="tr th">${q.head.map((x) => `<span>${x}</span>`).join('')}</div>` : '')); ctx.scene.classList.add('tall');
      let over = false; const ok = q.rows.findIndex((x) => x.ok);
      const rows = q.rows.map((x, i) => { const b = btn('tr', x.cells.map((y) => `<span>${y}</span>`).join(''), x.cells.map(plain).join(', ')); b.addEventListener('click', () => { if (over || b.classList.contains('gone') || !ctx.tap(i)) return; if (i === ok) right(); else { wobble(b); b.classList.add('gone'); ctx.miss(i); } }); box.appendChild(b); return b; });
      const wrap = el('tblwrap'); if (q.vehicle) wrap.appendChild(el('veh', A.icon(q.vehicle))); wrap.appendChild(box); ctx.scene.appendChild(wrap);
      function right() { over = true; rows.forEach((b) => glow(b, false)); rows[ok].classList.add('right'); ctx.win(); }
      return { help() { glow(rows[ok]); }, solve: right, async demo(d) { await d.go(rows[0]); await d.say(q.tip); for (let i = 1; i <= ok; i++) { await d.go(rows[i], 420); await d.wait(220); } await d.press(); right(); } };
    },

    /* Matching pairs */
    pairs(q, ctx) {
      const cards = []; const make = (html, id, side, say) => ({ html, id, side, say });
      const L = C.shuffle(q.pairs.map((p, i) => make(p[0], i, 0, p[2]))), R = C.shuffle(q.pairs.map((p, i) => make(p[1], i, 1, p[2])));
      const box = el('pairs'); ctx.scene.appendChild(box); ctx.scene.classList.add('tall');
      let sel = null, left = q.pairs.length, over = false;
      [L, R].forEach((side) => { const row = el('prow'); side.forEach((x) => { const b = btn('opt pcard', x.html, plain(x.html) || 'Clock'); x.b = b; b.addEventListener('click', () => choose(x)); row.appendChild(b); cards.push(x); }); box.appendChild(row); });
      paint(box);
      function choose(x) {
        if (over || x.b.disabled || !ctx.awake()) return;
        if (sel === x) { x.b.classList.remove('sel'); sel = null; ctx.touch(); return; }
        if (!sel || sel.side === x.side) { if (sel) sel.b.classList.remove('sel'); sel = x; x.b.classList.add('sel'); ctx.tick(); ctx.touch(); return; }
        if (!ctx.tap(x.id + '-' + x.side)) return;
        if (sel.id === x.id) { ctx.seq(); join(sel, x); sel = null; } else { wobble(x.b); wobble(sel.b); sel.b.classList.remove('sel'); sel = null; ctx.miss(null); }
      }
      function join(a, b) {
        [a, b].forEach((x) => { x.b.classList.remove('sel', 'glow'); x.b.classList.add('joined', 'j' + a.id); x.b.disabled = true; }); ctx.tick(); left--;
        if (!left) { over = true; ctx.later(() => ctx.win(), 350); }
      }
      const pair = () => { const a = cards.find((x) => !x.b.disabled && x.side === 0); return a ? [a, cards.find((x) => x.id === a.id && x.side === 1)] : null; };
      return {
        beads: q.pairs.length, help() { const p = pair(); if (p) p.forEach((x) => glow(x.b)); }, solve() { const go = () => { const p = pair(); if (p) { join(p[0], p[1]); ctx.later(go, 450); } }; go(); },
        async demo(d) { await d.say('I tap a card. Then I tap the one that goes with it.'); let p; while ((p = pair())) { await d.go(p[0].b); await d.press(); p[0].b.classList.add('sel'); await d.go(p[1].b); await d.press(); join(p[0], p[1]); if (p[0].say) await d.say(p[0].say + '.', true); d.bead(); } }
      };
    },

    /* Hop along the time line. free: he decides when he has gone far enough */
    hops(q, ctx) {
      const dir = q.back ? -1 : 1, total = Math.abs(q.b - q.a), land = ctx.scene.appendChild(el('garden path', A.garden())), W = Math.max(330, Math.min(980, ctx.scene.clientWidth - 40)), Y = 160, pad = 56;
      const unit = total <= 60 && Math.min(...q.hops) < 30 ? 10 : 30, extra = q.free ? (unit === 10 ? 20 : 60) : 0;
      let lo = Math.min(q.a, q.b), hi = Math.max(q.a, q.b); if (q.back) lo -= extra; else hi += extra;
      const u0 = Math.floor(lo / unit) * unit, u1 = Math.ceil(hi / unit) * unit; lo = Math.min(lo, u0); hi = Math.max(hi, u1);
      const x = (t) => pad + (t - lo) / (hi - lo) * (W - pad * 2), n = (hi - lo) / unit, room = (W - pad * 2) / n;
      let s = `<rect x="10" y="${Y}" width="${W - 20}" height="46" rx="8" fill="#EBDCC6" stroke="#FBF6EA" stroke-width="2" filter="url(#pq)"/>`;
      for (let t = lo; t <= hi; t += unit) { const big = t % 60 === 0, lab = room > 58 || big && room * (60 / unit) > 54; s += `<path d="M${x(t)} ${Y}v${big ? 15 : 9}" stroke="#2B3550" stroke-width="${big ? 3 : 2}" stroke-linecap="round"/>` + (lab ? `<text x="${x(t)}" y="${Y + 34}" text-anchor="middle" font-size="${big ? 21 : 17}" font-weight="600" fill="${big ? '#1B2028' : '#5A5160'}">${C.T(t)}</text>` : ''); }
      const flag = (t, l, c) => `<g transform="translate(${x(t)} ${Y})"><path d="M0 0V-34" stroke="#8A5E42" stroke-width="3" stroke-linecap="round"/><g filter="url(#pp)"><path d="M1 -34h${l.length * 11 + 22}l-7 11l7 11h-${l.length * 11 + 22}z" fill="${c}"/></g><text x="8" y="-17" font-size="17" font-weight="600" fill="#fff">${l}</text></g>`;
      const box = el('hopbox', `<svg class="hopsvg" viewBox="0 0 ${W} 262" width="${W}" height="262">${s}${q.free ? '' : flag(q.b, C.T(q.b), '#6B4F73')}<g data-k="arcs"></g></svg><div class="mover">${A.icon('frog')}</div><div class="goal">${A.icon(q.pic)}</div><p class="gone-by"></p>`);
      land.appendChild(box); ctx.scene.classList.add('tall');
      const arcs = box.querySelector('[data-k="arcs"]'), mover = box.querySelector('.mover'), goal = box.querySelector('.goal'), by = box.querySelector('.gone-by'), svg = box.querySelector('svg');
      let t = q.a, over = false, ask = null; const row = el('row');
      const bs = q.hops.map((h) => { const b = btn('tool hop', (q.back ? '← ' : '') + C.dur(h) + (q.back ? '' : ' →')); b.addEventListener('click', () => { if (over || !ctx.awake()) return; if (!hop(h)) { if (ctx.tap('hop' + h)) { wobble(b); ctx.miss('hop' + h); } } else { ctx.touch(); } }); row.appendChild(b); return b; });
      const undo = q.free ? btn('tool rnd', '↺', 'Start again') : null, done = q.free ? btn('tool go', '✓ Done') : null;
      if (q.free) { row.append(undo, done); undo.addEventListener('click', () => { if (over || !ctx.awake()) return; t = q.a; arcs.innerHTML = ''; place(); }); done.addEventListener('click', () => { if (over || !ctx.tap('done')) return; if (t === q.b) finish(); else { wobble(box); ctx.miss('done'); } }); }
      ctx.answers.appendChild(row);
      function place() { const k = svg.getBoundingClientRect().width / W || 1; mover.style.left = (x(t) * k) + 'px'; mover.style.top = (Y * k) + 'px'; goal.style.left = (q.free && !q.back ? x(q.a) : x(q.back ? q.a : q.b)) * k + 'px'; goal.style.top = (Y * k) + 'px'; const g = Math.abs(t - q.a); by.innerHTML = g && (q.free || over && !ask) ? `<b>${C.dur(g)}</b>` : ''; }
      function hop(h) {
        const to = t + dir * h; if (q.free ? to < lo || to > hi : (q.b - to) * dir < 0) return false;
        const a = x(t), b = x(to), m = (a + b) / 2, hgt = Math.min(62, 26 + Math.abs(b - a) * .28);
        arcs.insertAdjacentHTML('beforeend', `<path d="M${a} ${Y}Q${m} ${Y - hgt * 2} ${b} ${Y}" fill="none" stroke="#A24A36" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/><text x="${m}" y="${Y - hgt - 9}" text-anchor="middle" font-size="18" font-weight="600" fill="#7A2C1B" stroke="#F4F1E4" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${b - a > 0 && b - a < 84 || a - b > 0 && a - b < 84 ? h : C.dur(h)}</text>`);
        t = to; place(); ctx.tick(); if (!q.free && t === q.b) reached(); return true;
      }
      function finish() { over = true; box.classList.add('ok'); ctx.later(() => ctx.win(), 500); }
      // At the flag: now he counts his hops and says how long it was
      function reached() {
        over = true; row.remove(); box.classList.add('there');
        ctx.later(() => { ask = choices(q.then, ctx, () => { ask = null; place(); box.classList.add('ok'); ctx.win(); }); }, 450);
      }
      place();
      const nextHop = () => { const rest = Math.abs(q.b - t); return q.hops.slice().sort((a, b) => b - a).find((h) => h <= rest); };
      const btnFor = () => (t !== q.b && (q.b - t) * dir > 0 && nextHop() ? bs[q.hops.indexOf(nextHop())] : t === q.b ? done : undo);
      return {
        beads: (() => { let k = 0, rest = total; while (rest > 0) { const h = q.hops.slice().sort((a, b) => b - a).find((v) => v <= rest); if (!h) break; rest -= h; k++; } return k; })(),
        resize: place, help(n) { if (ask) { ask.help(n); return; } bs.concat(undo || [], done || []).forEach((b) => glow(b, false)); glow(btnFor()); },
        solve() { if ((q.b - t) * dir < 0) { t = q.a; arcs.innerHTML = ''; } const go = () => { if (ask) { ask.solve(); return; } if (over) { ctx.later(go, 200); return; } if (t === q.b) { finish(); return; } hop(nextHop()); ctx.later(go, 650); }; go(); },
        async demo(d) { await d.say(q.tip); while (t !== q.b) { const h = nextHop(), b = bs[q.hops.indexOf(h)]; await d.go(b); await d.press(); hop(h); await d.wait(650); d.bead(); } if (done) { await d.go(done); await d.press(); finish(); } else { await d.until(() => ask); await d.say('I count the hops.'); await ask.demo(d); } await d.wait(600); }
      };
    },

    /* Turn the hands of the clock */
    hands(q, ctx) {
      const box = el('handbox', A.clock({ one: q.one, ring: q.ring }) + (q.show ? C.dig(q.t, { cls: 'xl' }) : '')); ctx.scene.appendChild(box); ctx.scene.classList.add('tall');
      const svg = box.firstElementChild, row = el('row'), done = btn('tool go', '✓ Done'), goal = q.t % 720; let v = q.from % 720, over = false, drag = null;
      const show = (n, quiet) => { n = ((n % 720) + 720) % 720; if (n !== v && !quiet) ctx.tick(); v = n; A.setHands(svg, v); };
      show(v, true);
      const mk = (cls, name, by) => { const g = el('duo ' + cls, `<span>${name}</span>`), a = btn('tool rnd', '‹', name + ' back'), b = btn('tool rnd', '›', name + ' on'); g.prepend(a); g.append(b); a.addEventListener('click', () => nudge(-by)); b.addEventListener('click', () => nudge(by)); row.appendChild(g); return [a, b]; };
      const nudge = (by) => { if (!over && ctx.awake()) { ctx.touch(); show(v + by); } };
      const hb = mk('dh', 'Hour', 60), mb = q.by < 60 ? mk('dm', 'Minutes', q.by) : null; row.appendChild(done); ctx.answers.appendChild(row);
      const ang = (e) => { const r = svg.getBoundingClientRect(); const a = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) / Math.PI / 2; return a < 0 ? a + 1 : a; };
      const far = (a, b) => { const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d); };
      function move(e) {
        const a = ang(e);
        if (drag === 'h') { const m = v % 60, h = ((Math.round(a * 12 - m / 60) % 12) + 12) % 12; show(h * 60 + m); }
        else { const m = Math.round(a * 60 / q.by) * q.by % 60, old = v % 60; let h = Math.floor(v / 60); if (old >= 45 && m <= 15) h++; if (old <= 15 && m >= 45) h--; show(h * 60 + m); }
      }
      svg.addEventListener('pointerdown', (e) => { if (over || ctx.demo || !ctx.awake()) return; const a = ang(e); drag = q.by === 60 || far(a, v / 720) <= far(a, (v % 60) / 60) ? 'h' : 'm'; try { svg.setPointerCapture(e.pointerId); } catch (x) {} ctx.touch(); e.preventDefault(); });
      svg.addEventListener('pointermove', (e) => { if (drag && !over) { move(e); ctx.touch(); } });
      ['pointerup', 'pointercancel'].forEach((n) => svg.addEventListener(n, () => { drag = null; }));
      const finish = () => { over = true; box.classList.add('ok'); ctx.win(); };
      done.addEventListener('click', () => { if (over || !ctx.tap('done')) return; if (v === goal) finish(); else { wobble(svg); ctx.miss('done'); } });
      const next = () => { if (v === goal) return [done, 0]; const dm = goal % 60 - v % 60; if (dm && mb) return [mb[dm > 0 ? 1 : 0], Math.sign(dm) * q.by]; const dh = ((goal - v) / 60 % 12 + 12) % 12; return dh <= 6 ? [hb[1], 60] : [hb[0], -60]; };
      return {
        help() { row.querySelectorAll('.glow').forEach((b) => glow(b, false)); glow(next()[0]); }, solve() { const go = () => { const s = next(); if (!s[1]) { finish(); return; } show(v + s[1]); ctx.later(go, 260); }; go(); },
        async demo(d) { await d.say(q.tip); let last = null, s; while ((s = next())[1]) { if (s[0] !== last) { await d.go(s[0]); last = s[0]; } await d.press(); show(v + s[1]); await d.wait(300); } await d.go(done); await d.press(); finish(); }
      };
    }
  };

  /* ---------- the washing line ---------- */
  function washing(cards, ends, week) {
    const n = cards.length, w = el('garden wash' + (week ? ' week' : ''));
    w.style.setProperty('--n', n);
    w.innerHTML = A.garden() + '<i class="post l"></i><i class="post r"></i><svg class="string" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2Q50 22 100 2" fill="none" stroke="#6E4F38" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>' +
      cards.map((c, i) => { const u = (i + .5) / n, sag = 4 * u * (1 - u); return `<div class="slot ${c ? 'full' : ''}" style="--sag:${sag.toFixed(3)}"><i class="peg"></i>${c ? `<div class="hung">${c}</div>` : ''}${ends && (i === 0 || i === n - 1) ? `<span class="end">${ends[i ? 1 : 0]}</span>` : ''}</div>`; }).join('');
    return w;
  }
  // A shuffled order that is never already right
  function shuffleApart(a) { let s; do { s = C.shuffle(a); } while (s.every((v, i) => v === i)); return s; }

  window.TPlays = { start: (q, ctx) => PLAYS[q.kind](q, ctx), KINDS: Object.keys(PLAYS), paint };
})();
