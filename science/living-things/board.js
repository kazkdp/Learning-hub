// The lesson board. Every lesson looks and works the same way:
//   the picture | what to do now (the key word on yellow paper)
//               | the tray: things he uses wait here, never in the picture
//               | Ollie: "Show me again"
// Ollie shows it first behind his curtain (kit/turn.js), then it is the child's turn.
// A lesson is data; lessons/seed.js is the example to copy. A question has:
//   ask, tip, yes      lines of 12 words or fewer; the *key word* stands between stars. tip may be { thing: line }
//   scene              what is in the picture (the lesson's own scene() turns it into pieces)
//   tray, put          things in the tray, and where each one goes: { seed: 'bed' }. '*' is any free place.
//                      A thing that isn't in put is the wrong answer.
//   spots              the places: { at: [x, y, w, h], shape: 'ring' | 'part' | 'slot' | 'tag', pin, art, n }
//   tap, right         instead of a tray: places in the picture to tap
//   win(b)             what the right answer causes
// All places use the picture's 900 × 600 points, measured to the middle.
const Board = (() => {
  const { wait, motion, box, url } = Garden;
  const $ = id => document.getElementById(id);
  const plain = line => line.replaceAll('*', '');
  const voiceOn = () => Kit.setting('voice') !== false;

  // What LessonPlayer.pick needs to deal the questions out evenly.
  function normal(q) {
    const choices = q.tap ? [q.right, ...Object.keys(q.tap).filter(id => id !== q.right)] :
      [...Object.keys(q.put), ...q.tray.filter(id => !(id in q.put))];
    const cards = !q.tap && q.tray.length > 1;
    return { needs: [], view: 'board', ...q, choices, cards, place: q.right || Object.values(q.put)[0] };
  }

  function create({ world, strip, guard, player, colours }) {
    const tray = $('actions'), foot = $('again'), room = $('room');
    const ollie = Turn.show(colours);
    const live = () => !document.hidden && !$('adults').open;
    let serial = 0, timer, lesson, spots = {}, items = {};

    function stop() {
      serial++;
      clearTimeout(timer);
      ollie.stop();
      player.stop();
      clearSpots();
      document.querySelectorAll('.held').forEach(el => el.remove());
      room.classList.remove('is-ollie');
    }
    async function rest(ms) {
      await wait(ms);
      while (!live()) await wait(200);
    }
    function write(line) {
      $('line').innerHTML = line.replace(/\*(.+?)\*/g, '<em>$1</em>');
    }
    async function say(line) {
      write(line);
      const time = 900 + line.split(' ').length * 300;
      await Promise.all([rest(time), voiceOn() ? Kit.speakThen(plain(line), 12000) : null]);
    }

    /* ---------- the picture ---------- */
    // Only what is different changes, so his plant stays where it is from one question to the next.
    async function draw(scene) {
      const want = lesson.scene(scene), sign = p => [p.art || p.id, ...p.at].join();
      const old = [...world.pieces.children].filter(el => !want.some(p => p.id === el.dataset.piece && sign(p) === el.dataset.sign));
      await Promise.all(old.map(el => motion(el, [{ opacity: 1 }, { opacity: 0 }], 300).then(() => el.remove())));
      const fresh = want.filter(p => !world.get(p.id)).map(p => {
        const el = world.piece(p.id, p.at, p.art);
        el.dataset.sign = sign(p);
        return el;
      });
      want.forEach(p => world.pieces.append(world.get(p.id)));
      await Promise.all(fresh.map(el => el.decode().catch(() => {})));
      await Promise.all(fresh.map(el => motion(el, [{ opacity: 0 }, { opacity: 1 }], 300)));
    }
    async function grow(id, at, { from = 'bottom', ms = 1500, art } = {}) {
      const el = world.piece(id, at, art);
      el.dataset.sign = [art || id, ...at].join();
      el.style.transformOrigin = from;
      await el.decode().catch(() => {});
      await motion(el, [{ scale: '.2 0' }, { scale: '1 1' }], ms);
    }
    async function pour([x, y]) {
      const at = [x + 105, y - 150, 215];
      const can = world.piece('can', at, 'pour');
      await motion(can, [{ opacity: 0, rotate: '-14deg' }, { opacity: 1, rotate: '0deg' }], 350);
      await wait(900);
      return () => motion(can, [{ opacity: 1 }, { opacity: 0 }], 350).then(() => can.remove());
    }
    async function days(n = 2) {
      for (let i = 0; i < n; i++) {
        world.piece('sun', [60, 80, 96]);
        await Promise.all([world.move('sun', [840, 80, 96], 1500)]);
        world.remove('sun');
        await motion(world.frame, [{ filter: 'brightness(1)' }, { filter: 'brightness(.6)' }, { filter: 'brightness(1)' }], 750);
      }
    }

    /* ---------- places in the picture ---------- */
    const tagSize = () => world.frame.clientWidth < 500 ? 46 : 36;
    function tagAt(word, spot, state = '') {
      // Every tag is as wide as the longest word here, so its length gives nothing away.
      const size = tagSize(), width = Paper.widest(lesson.words, size);
      return Paper.label({ word, pin: spot.pin, at: spot.at, size, width, state, id: word });
    }
    function clearSpots() {
      world.targets.replaceChildren();
      world.labels.replaceChildren();
      spots = {};
    }
    // more: keep the places that are already there
    function setSpots(list = {}, more = false) {
      if (!more) clearSpots();
      for (const [id, s] of Object.entries(list)) {
        const spot = spots[id] = { ...s, id };
        const b = document.createElement('button');
        const size = tagSize();
        b.className = 'place is-' + (spot.shape || 'ring');
        b.dataset.choice = spot.id;
        b.setAttribute('aria-label', spot.shape === 'tag' ? 'An empty name tag' : 'Put it here');
        box(b, spot.shape === 'tag' ? [...spot.at, Paper.widest(lesson.words, size), size * 2.1] : spot.at);
        if (spot.shape === 'part') {
          const im = new Image();
          im.src = url(spot.art);
          im.alt = '';
          b.append(im);
        }
        if (spot.n) b.textContent = spot.n;
        world.targets.append(b);
        spot.el = b;
        if (spot.shape === 'tag') world.labels.insertAdjacentHTML('beforeend', tagAt(spot.id, spot, 'is-empty'));
      }
    }
    const label = id => world.labels.querySelector('[data-id="' + id + '"]');

    /* ---------- the tray ---------- */
    function face(id, kind) {
      if (kind === 'tag') {
        const s = document.createElement('span');
        s.className = 'pp-name';
        s.textContent = id;
        return s;
      }
      const cards = lesson.cards?.[id];
      if (cards) {
        const s = document.createElement('span');
        s.className = 'mini';
        for (const [art, x, y, w, h = w] of cards) {
          const im = new Image();
          im.src = url(art);
          Object.assign(im.style, { left: x - w / 2 + '%', top: y - h / 2 + '%', width: w + '%', height: h + '%' });
          s.append(im);
        }
        return s;
      }
      const im = new Image();
      im.src = url(id);
      im.alt = '';
      im.draggable = false;
      return im;
    }
    function setTray(list, kind) {
      items = {};
      tray.replaceChildren();
      tray.className = list ? '' : 'is-off';
      for (const id of list || []) {
        const b = document.createElement('button');
        b.className = 'thing' + (kind === 'tag' ? ' is-word' : lesson.cards?.[id] ? ' is-card' : lesson.pale?.includes(id) ? ' is-pale' : '');
        b.dataset.thing = id;
        b.setAttribute('aria-label', id);
        b.append(face(id, kind));
        tray.append(b);
        items[id] = b;
        motion(b, [{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], 400);
      }
    }
    // The piece in his hand: a copy that follows the finger while its own place in the tray is empty.
    function lift(id) {
      const from = items[id], art = from.firstChild, r = art.getBoundingClientRect();
      const el = art.cloneNode(true);
      el.classList.add('held');
      Object.assign(el.style, { fontSize: getComputedStyle(art).fontSize, left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height + 'px' });
      document.body.append(el);
      from.classList.add('is-out');
      return {
        el,
        to: (x, y, k = 1.08) => {
          el.style.transform = `translate(${x - r.x - r.width / 2}px,${y - r.y - r.height / 2}px) scale(${k})`;
        },
        fit: spot => {
          const t = spot.el.getBoundingClientRect();
          return Math.min(1.2, Math.max(t.width / r.width, t.height / r.height) * .9);
        },
        async back() {
          const now = el.style.transform || 'none';
          await motion(el, [{ transform: now }, { transform: 'none' }], 450);
          el.remove();
          from.classList.remove('is-out');
        },
        done: () => el.remove()
      };
    }
    // The thing is in its place: the lesson says what that causes. Without that it simply lies there.
    async function land(id, spot, kind) {
      Feel.snap();
      spot.full = id;
      if (kind === 'tag') {
        label(spot.id).outerHTML = tagAt(id, spot, 'is-right');
        return;
      }
      if (lesson.drop?.[id]) return lesson.drop[id](api, spot);
      if (spot.shape === 'slot') {
        spot.el.replaceChildren(face(id));
        spot.el.classList.add('is-full');
      } else {
        world.piece(id, spot.at, spot.art || id).dataset.sign = [spot.art || id, ...spot.at].join();
      }
    }

    /* ---------- Ollie's turn ---------- */
    // hands: say(line) · put(thing, place, kind) · point(place or piece) · bead() · wait(ms)
    function hands(s) {
      return {
        say: line => { write(line); return s.tell(plain(line)); },
        bead: s.bead,
        wait: s.wait,
        point: el => s.go(el, { low: .5 }),
        rest: () => s.go(tray, { low: .8 }),     // the hand waits by the tray, so it hides nothing
        async put(id, place, kind) {
          await s.go(items[id], { low: .6 });
          s.hold(true);
          const held = lift(id), spot = spots[place];
          await s.go(spot.el, { ms: 1300, low: .55, move: (x, y) => held.to(x, y - held.el.offsetHeight * .1, 1) });
          s.hold(false);
          held.done();
          await land(id, spot, kind);
          await s.wait(150);
        }
      };
    }
    function show(l, { again, yours }) {
      stop();
      lesson = l;
      ollie.run({
        again,
        parts: l.show.parts,
        async set() {
          room.dataset.screen = 'board';
          room.classList.add('is-ollie');
          foot.replaceChildren();
          write('');
          setTray([]);
          clearSpots();
          world.pieces.replaceChildren();
          await l.show.set(api);
        },
        act: s => l.show.act(hands(s), api),
        yours() {
          room.classList.remove('is-ollie');
          clearSpots();
          setTray([]);
          write('');
          yours();
        }
      });
    }

    /* ---------- his turn ---------- */
    // free: his first go, after Ollie. It is the same thing, it can't go wrong and it isn't marked.
    async function question(q, { done, again, free }) {
      clearTimeout(timer);
      const token = ++serial, active = () => token === serial;
      const kind = q.kind, need = { ...q.put };
      let busy = true, held = '', called = false, quiet = 0, misses = q.misses || 0, prompted = !!q.prompted;
      strip.clear();
      write('');
      clearSpots();
      setTray(q.tap ? null : []);
      foot.replaceChildren();
      room.dataset.screen = 'board';
      if (world.view !== lesson.view) await world.look(lesson.view, lesson.painting);
      if (q.scene) await draw(q.scene);
      if (!active()) return;
      setSpots(q.tap || q.spots);
      if (q.tap) {
        // The answer is in the picture: the paper hand points there.
        const hand = new Image();
        hand.src = url('hand');
        hand.alt = '';
        tray.append(hand);
        Object.values(spots).forEach(s => s.el.classList.add('is-tap'));
      }
      else setTray(q.order || q.tray, kind);
      if (again) {
        const b = ollie.againButton(foot, () => {
          if (busy) return;
          guard.noteHint();
          q.prompted = true;
          q.save?.();
          again();
        });
        b.hidden = false;
        const words = document.createElement('label');
        words.textContent = 'Show me again';
        words.onclick = () => b.click();
        foot.append(words);
      }

      const left = () => Object.keys(need).filter(id => !Object.values(spots).some(s => s.full === id));
      const open = () => Object.values(spots).filter(s => !s.full);
      const fits = (id, spot) => id in need && (need[id] === '*' || need[id] === spot.id);
      const goal = id => q.tap ? spots[q.right] : spots[need[id]] || open()[0];
      const slot = id => (q.tap ? Object.keys(q.tap) : q.order || q.tray).indexOf(id);

      function select(id, quietly) {
        held = id;
        Object.entries(items).forEach(([k, b]) => b.classList.toggle('is-held', k === id && !quietly));
        world.targets.classList.toggle('is-waiting', !!id);
      }
      function arm() {
        clearTimeout(timer);
        quiet = 0;
        timer = setTimeout(help, 12000);
      }
      function hint() {
        const id = q.tap ? q.right : left()[0];
        items[id]?.classList.add('is-hint');
        const spot = goal(id);
        spot.el.classList.add('is-hint');
        label(spot.id)?.classList.add('is-hint');
        return true;
      }
      const unhint = () => document.querySelectorAll('#desk .is-hint').forEach(el => el.classList.remove('is-hint'));
      // Quiet for 12 seconds: the question again and everything he can use stirs. Then the answer lights up. Then it is shown.
      async function help() {
        if (!active() || busy) return;
        if (!live()) return arm();
        quiet++;
        timer = setTimeout(help, 12000);
        guard.noteHint();
        prompted = q.prompted = true;
        q.save?.();
        if (!called) {
          called = true;
          say(q.ask);
          const all = q.tap ? open().map(s => s.el) : Object.values(items);
          if (!Paper.calm()) all.forEach(b => motion(b, [{ scale: '1' }, { scale: '1.08' }, { scale: '1' }], 800));
        } else if (!document.querySelector('#desk .is-hint')) {
          hint();
          say(q.ask);
        } else if (!free) showIt();
      }

      async function wrong(id, tapped) {
        misses = q.misses = misses + 1;
        guard.recordMiss(slot(id));
        guard.noteHint();
        q.save?.();
        const tip = typeof q.tip === 'string' ? q.tip : q.tip[id] || q.tip.all;
        const b = q.tap ? spots[id].el : items[id];
        // Something that never fits here is put away. Something for another place he can try again.
        if (q.tap ? tapped : !(id in need)) {
          b.disabled = true;
          b.classList.add('is-used');
        }
        if (misses >= 2) hint();
        strip.put(misses >= 4 ? 'look' : 'miss', plain(tip), () => {});
        if (voiceOn()) Kit.speak(plain(tip));
        if (misses < 4) {
          busy = false;
          return arm();
        }
        await rest(2600);
        if (active()) showIt();
      }
      async function put(id, spot, piece) {
        busy = true;
        clearTimeout(timer);
        select('');
        // Only wrong places count towards "slow down": three words hung up quickly and well are not guessing.
        if (!free && !fits(id, spot) && !guard.checkTap(slot(id)).allow) {
          await piece.back();
          busy = false;
          return arm();
        }
        if (!piece.near) await Paper.glide(piece.el, spot.el, { ms: 600, scale: piece.fit(spot) });
        if (!active()) return;
        if (!fits(id, spot)) {
          await piece.back();
          return wrong(id);
        }
        await place(id, spot, piece);
        if (!active()) return;
        if (!left().length) return finish(false);
        busy = false;
        only();
        arm();
      }
      async function place(id, spot, piece) {
        strip.clear();
        unhint();
        piece?.done();
        const b = items[id];
        b.classList.add('is-out');
        b.disabled = true;
        spot.el.disabled = true;
        spot.el.classList.add('is-done');
        await land(id, spot, kind);
      }
      // After four misses, or a long quiet time, the paper hand does it with him watching.
      async function showIt() {
        busy = true;
        clearTimeout(timer);
        strip.clear();
        const hand = new Image();
        hand.src = url('hand');
        hand.className = 'held is-hand';
        document.body.append(hand);
        const over = el => {
          const r = el.getBoundingClientRect();
          return { transform: `translate(${r.x + r.width / 2 - 34}px,${r.y + r.height * .55}px)` };
        };
        for (const id of q.tap ? [q.right] : left()) {
          const spot = goal(id);
          if (q.tap) {
            hand.style.transform = over(spot.el).transform;
            await motion(hand, [{ opacity: 0 }, { opacity: 1 }, { opacity: 1, scale: '.9' }], 900);
          } else {
            const a = over(items[id]), z = over(spot.el);
            hand.style.transform = a.transform;
            await motion(hand, [{ opacity: 0 }, { opacity: 1 }], 400);
            const piece = lift(id);
            hand.style.transform = z.transform;
            await Promise.all([motion(hand, [a, z], 1000), Paper.glide(piece.el, spot.el, { ms: 1000, scale: piece.fit(spot) })]);
            if (!active()) break;
            await place(id, spot, piece);
          }
          if (!active()) break;
        }
        hand.remove();
        if (active()) finish(true);
      }

      async function finish(shown) {
        busy = true;
        clearTimeout(timer);
        strip.clear();
        unhint();
        foot.querySelectorAll('button,label').forEach(b => b.disabled = true);
        const stats = guard.finishItem(!shown && !misses);
        if (q.tap) {
          Feel.snap();
          spots[q.right].el.classList.add('is-right');
          Object.values(spots).forEach(s => s.el.disabled = true);
        }
        await q.win?.(api);
        if (!active()) return;
        if (free) return done();
        q.record(!misses && !shown, {
          ...stats,
          support: shown ? 'assisted' : prompted || misses ? 'prompted' : 'none'
        });
        const line = plain(shown ? q.yes.replace(/^Yes! /, '') : q.yes);
        const next = () => { if (active()) done(); };
        strip.put(shown ? 'clue' : 'yes', line, next);
        const speech = voiceOn() ? Kit.speakThen(line, 12000) : wait(0);
        timer = setTimeout(async () => {
          await speech;
          await rest(0);
          next();
        }, 5000);
      }

      const can = () => active() && !busy && live();
      const one = () => open().length === 1 ? open()[0] : null;
      // The last thing in the tray is already picked up, so one tap on its place is enough.
      function only() {
        const ready = Object.entries(items).filter(([, b]) => !b.disabled);
        if (ready.length === 1 && !one()) select(ready[0][0], true);
      }
      for (const [id, b] of Object.entries(items)) {
        b.onclick = () => {
          if (!can()) return;
          arm();
          if (kind === 'tag' && voiceOn()) Kit.speak(id);
          if (one()) put(id, one(), lift(id));
          else select(id);
        };
        b.onpointerdown = e => drag(e, id);
      }
      for (const spot of Object.values(spots)) spot.el.onclick = () => {
        if (!can()) return;
        arm();
        if (q.tap) {
          if (!guard.checkTap(slot(spot.id)).allow) return;
          clearTimeout(timer);
          busy = true;
          return spot.id === q.right ? finish(false) : wrong(spot.id, true);
        }
        if (held) put(held, spot, lift(held));
      };
      function drag(e, id) {
        if (e.button || !can()) return;
        const b = items[id], near = Feel.near('.place:not(:disabled)');
        let piece, over;
        b.setPointerCapture(e.pointerId);
        arm();
        b.onpointermove = ev => {
          if (!piece && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 8) return;
          if (!can()) return;
          piece ||= lift(id);
          arm();
          over = near(ev.clientX, ev.clientY);
          piece.to(over?.x ?? ev.clientX, over?.y ?? ev.clientY);
        };
        b.onpointerup = b.onpointercancel = ev => {
          b.onpointermove = b.onpointerup = b.onpointercancel = null;
          if (!piece) return;
          const swallow = c => c.stopImmediatePropagation();
          b.addEventListener('click', swallow, { once: true, capture: true });
          setTimeout(() => b.removeEventListener('click', swallow, true), 200);
          const f = world.frame.getBoundingClientRect();
          const inside = ev.clientX > f.left && ev.clientX < f.right && ev.clientY > f.top && ev.clientY < f.bottom;
          let spot = over && open().find(s => s.el === document.elementFromPoint(over.x, over.y)?.closest('.place'));
          piece.near = !!spot;
          // One place to put it: anywhere in the picture will do.
          if (!spot && inside) spot = one();
          if (spot && ev.type === 'pointerup' && can()) put(id, spot, piece);
          else piece.back();
        };
      }

      busy = false;
      only();
      if (misses >= 2) hint();
      guard.startItem();
      arm();
      say(q.ask);
    }

    const api = {
      world, draw, grow, pour, days, say, setSpots, setTray, clearSpots, rest, stop, show, question,
      get lesson() { return lesson; },
      set lesson(l) { lesson = l; },
      get ollie() { return ollie.on; }
    };
    return api;
  }
  return { create, normal, plain };
})();
