// Board.stepped(cards) lifts indexed pages. Board.crowd({from,to,places,answer}) links a group to its effect.
// Year 4 additions below: Board.groupSigns, regroup, legs and key (one or two forks).
// gust, see-inside (seeInside) and pull use the standard handle rail and paper hand.
// pictureSigns(items, names) supplies spoken signs for travel, diets, anatomy and movement.
// plantSigns(items, pair) uses the standard spoken sorting bins with pictorial plant signs.
// hatch: pull along a paper seam to open the two sides and reveal the young animal.
// chain: linked order cards and removable links. popup: folding scenery. signs: illustrated sorting bins.
// Board.places assigns a spoken name and a picture to each sorting place.
const Lessons = { questions: {} };
// The lesson board. Every lesson looks and works the same way:
//   the picture | what to do now (the key word on yellow paper)
//               | the tray: things he uses wait here, never in the picture
// Ollie waits in the top left corner for "Show me again", as in every app (kit/turn.js).
// Ollie shows it first behind his curtain (kit/turn.js), then it is the child's turn.
// A lesson is data; lessons/seed.js is the example to copy. A question has:
//   ask, tip, yes      lines of 12 words or fewer; the *key word* stands between stars. tip may be { thing: line }
//   scene              what is in the picture (the lesson's own scene() turns it into pieces)
//   tray, put          things in the tray, and where each one goes: { seed: 'bed' }. '*' is any free place.
//                      A thing that isn't in put is the wrong answer.
//   spots              the places: { at: [x, y, w, h], shape: 'ring' | 'part' | 'slot' | 'tag', pin, art, n }
//   tap, right         instead of a tray: places in the picture to tap
//   win(b)             what the right answer causes
//   view, painting     override the lesson camera or turn to a new painting. A pair makes two windows.
//   words, known, later  new tags, earlier tags, and one new tag per step. arrive[step] shows it.
//   open               named Moves handles. required:false allows harmless exploration. ollie.open uses the same rail.
//   peep               [x,y,r] on a tag question. Lift to show the answer or give the clue.
//   refuse             care: {head, origin, angle} turns a separate head away at the feeding spot.
//   sign, icon         spoken sorting place name and its picture (or array of pictures).
//   holds              number of pieces side by side in a place. One result for the whole sort.
//   before, land       prepare a scene and animate the effect of each successful placement.
// All places use the picture's 900 × 600 points, measured to the middle.
const Board = (() => {
  const { wait, motion, box, url } = Garden;
  const $ = id => document.getElementById(id);
  const plain = line => line.replaceAll('*', '');
  const voiceOn = () => Kit.setting('voice') !== false;

  // What LessonPlayer.pick needs to deal the questions out evenly.
  function normal(q) {
    if (q.open && !q.tap) return { choices: Object.keys(q.open), place: Object.keys(q.open)[0], ...q };
    const choices = q.tap ? [q.right, ...Object.keys(q.tap).filter(id => id !== q.right)] :
      [...Object.keys(q.put), ...q.tray.filter(id => !(id in q.put))];
    const cards = !q.tap && q.tray.length > 1;
    return { view: 'board', ...q, choices, cards, place: q.right || Object.values(q.put)[0] };
  }

  function create({ world, strip, guard, player, ollie, helper }) {
    const tray = $('actions'), room = $('room');
    const live = () => !document.hidden && !$('adults').open;
    let controls = {}, task;
    let serial = 0, timer, lesson, spots = {}, items = {};

    function stop() {
      serial++;
      clearTimeout(timer);
      ollie.stop();
      Nature.stop(world);
      world.frame.classList.remove('dusk','halfLight');
      world.land.style.filter='';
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
      // The full stop stays on the same line as its key word.
      $('line').innerHTML = line.replace(/\*(.+?)\*([.,?!:]*)/g, '<span class="keyWord"><em>$1</em>$2</span>');
    }
    async function say(line) {
      write(line);
      const time = 900 + line.split(' ').length * 300;
      await Promise.all([rest(time), voiceOn() ? Kit.speakThen(plain(line), 12000) : null]);
    }

    /* ---------- the picture ---------- */
    // Only what is different changes, so his plant stays where it is from one question to the next.
    async function draw(scene) {
      const want = lesson.scene(scene), sign = p => [p.art || p.id, ...p.at, ...(p.style ? [JSON.stringify(p.style)] : [])].join();
      const old = [...world.pieces.children].filter(el => !want.some(p => p.id === el.dataset.piece && sign(p) === el.dataset.sign));
      await Promise.all(old.map(el => motion(el, [{ opacity: 1 }, { opacity: 0 }], 300).then(() => el.remove())));
      const fresh = want.filter(p => !world.get(p.id)).map(p => {
        const el = world.piece(p.id, p.at, p.art);
        el.dataset.sign = sign(p);
        Object.assign(el.style, p.style);
        if (lesson.sways?.includes(p.id)) el.classList.add('sways');
        return el;
      });
      want.forEach(p => world.pieces.append(world.get(p.id)));
      await Promise.all(fresh.map(el => el.decode().catch(() => {})));
      await Promise.all(fresh.filter(el=>el.style.opacity!=='0').map(el => motion(el, [{ opacity: 0 }, { opacity: el.style.opacity || 1 }], 300)));
    }
    function add(id, at, art) {
      const el = world.piece(id, at, art);
      el.dataset.sign = [art || id, ...at].join();
      return el;
    }
    async function grow(id, at, { from = 'bottom', ms, art } = {}) {
      const el = add(id, at, art);
      await el.decode().catch(() => {});
      await Nature.grow(world, el, from, ms);
      if (lesson.sways?.includes(id)) el.classList.add('sways');
    }

    /* ---------- places in the picture ---------- */
    const vocabulary = () => [...lesson.words, ...(lesson.known || []), ...Object.values(lesson.later || {}).flat()];
    const tagSize = () => Math.min(world.frame.clientWidth < 500 ? 46 : 36, 366 / Paper.widest(vocabulary(), 1));
    function tagAt(word, spot, state = '') {
      // Every tag is as wide as the longest word here, so its length gives nothing away.
      const size = tagSize(), width = Paper.widest(vocabulary(), size);
      return Paper.label({ word, pin: spot.pin, at: spot.at, size, width, state, id: word });
    }
    function clearSpots() {
      world.labels.style.translate='';
      controls = {};
      world.targets.replaceChildren();
      world.labels.replaceChildren();
      spots = {};
    }
    // more: keep the places that are already there
    function setSpots(list = {}, more = false) {
      if (!more) clearSpots();
      for (const [id, s] of Object.entries(list)) {
        const spot = spots[id] = { ...s, id };
        if (spot.shape === 'tag') {
          const margin = Paper.widest(vocabulary(), tagSize()) / 2 + 8;
          spot.at = [Math.max(margin, Math.min(900-margin, spot.at[0])), spot.at[1]];
        }
        const b = document.createElement('button');
        const size = tagSize();
        b.className = 'place is-' + (spot.shape || 'ring');
        b.dataset.choice = spot.id;
        if (spot.sign) {
          const sign = document.createElement('span');
          sign.className = 'sortSign';
          sign.textContent = spot.sign;
          for (const art of [spot.icon].flat().filter(Boolean)) {
            const icon = new Image();
            icon.alt = '';
            icon.src = url(art);
            if(spot.sign==='wind')icon.style.transform='skewX(-30deg)';
            sign.prepend(icon);
          }
          b.append(sign);
          b.setAttribute('title',spot.sign);
        }
        b.setAttribute('aria-label', spot.sign || (spot.shape === 'tag' ? 'An empty name tag' : 'Put it here'));
        box(b, spot.shape === 'tag' ? [...spot.at, Paper.widest(vocabulary(), size), size * 2.1] : spot.at);
        if (spot.shape === 'part') {
          const im = new Image();
          im.src = url(spot.art);
          im.alt = '';
          Object.assign(im.style,spot.style); b.append(im);
        }
        if (spot.n) b.textContent = spot.n;
        world.targets.append(b);
        spot.el = b;
        if (spot.shape === 'tag') world.labels.insertAdjacentHTML('beforeend', tagAt(spot.id, spot, 'is-empty'));
      }
    }
    // A name that hangs there already
    function hang(list) {
      setSpots(list, true);
      for (const word of Object.keys(list)) {
        const spot = spots[word];
        spot.full = word;
        spot.el.disabled = true;
        label(word).outerHTML = tagAt(word, spot, 'is-right');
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
        if (lesson.known) s.classList.add('paperCard');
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
      if (!task && lesson.demoDrop?.[id]) return lesson.demoDrop[id](api,spot);
      if (task?.land) return task.land(api, id, spot);
      if (lesson.drop?.[id]) return lesson.drop[id](api, spot);
      if (spot.shape === 'slot') {
        spot.el.replaceChildren(face(id));
        spot.el.classList.add('is-full');
      } else {
        const rect = seat(spot);
        const el = add(id, rect, spot.art || id);
        Object.assign(el.style,spot.style);
        if (lesson.known && kind !== 'build') await motion(el,[{scale:'1.12',rotate:'-4deg'},{scale:'.95',rotate:'2deg'},{scale:'1',rotate:'0deg'}],480);
      }
    }

    function seat(spot) {
      if (!spot.holds) return spot.at;
      const [x,y,w,h=w] = spot.at, width = w/spot.holds;
      return [x-w/2 + width*(spot.filled.length-.5), y, width*.92, h*.8];
    }
    // All thumb tabs use the same rail for the demo, tap, drag and assisted turn.
    function handles(list, changed, can) {
      for (const [id, def] of Object.entries(list)) {
        // A turned flap or swung twig must be reset when the question comes back.
        for(const key of def.layers || [id]){
          const el=world.get(key);
          if(el) delete el.dataset.sign;
        }
        const control = Moves.mount(world,def.move,{
          ...def, can, label:id, layers:(def.layers || [id]).map(world.get),
          paint:n => def.paint?.(api,n)
        });
        control.button.dataset.handle = id;
        if(def.hidden) control.button.hidden=true;
        control.ms=def.ms;
        control.onChange = n => changed?.(id,n);
        control.destination = def.to ?? def.patches?.length ?? ((def.panels || def.rail)?.length - 1);
        controls[id] = control;
      }
    }
    async function scene(view, painting, pieces, ms) {
      clearSpots();
      if (world.view !== view || JSON.stringify(world.painting) !== JSON.stringify(painting)) {
        await world.look(view, painting, ms);
      }
      if (pieces) await draw(pieces);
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
        async open(id, to) {
          const h = controls[id];
          await s.go(h.button,{low:.5});
          s.hold(true);
          const end=to ?? h.destination;
          if(h.button.dataset.move==='path'){
            for(let i=1;i<=end;i++) await Promise.all([h.go(i,'ollie'),s.go(h.button,{ms:h.ms||1250,low:.5})]);
          } else await Promise.all([h.go(end, 'ollie'), s.go(h.button,{ms:h.ms||1250,low:.5})]);
          s.hold(false);
          if (h.button.dataset.move!=='fold' || end===h.destination) h.button.remove();
          await s.go(tray,{low:.8});
        },
        async put(id, place, kind) {
          await s.go(items[id], { low: .6 });
          s.hold(true);
          const held = lift(id), spot = spots[place];
          await s.go(spot.el, { ms: 1300, low: kind === 'tag' ? .95 : .55, move: (x, y) => held.to(x, y - held.el.offsetHeight * .1, 1) });
          s.hold(false);
          held.done();
          // His hand gets out of the way, so what happens next can be seen.
          await Promise.all([land(id, spot, kind), kind === 'tag' ? null : s.go(tray, { low: .8 })]);
          await s.wait(150);
        }
      };
    }
    function show(l, { again, yours, demo = l.show }) {
      stop();
      lesson = l;
      task = null;
      ollie.run({
        again,
        parts: demo.parts,
        async set() {
          room.dataset.screen = 'board';
          room.classList.add('is-ollie');
          write('');
          setTray([]);
          clearSpots();
          world.pieces.replaceChildren();
          await demo.set(api);
        },
        act: s => demo.act(hands(s), api),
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
      task = q;
      world.frame.classList.remove('dusk','halfLight');
      world.land.style.filter='';
      const kind = q.kind, need = { ...q.put };
      let busy = true, held = '', called = false, quiet = 0, misses = q.misses || 0, prompted = !!q.prompted;
      strip.clear();
      write('');
      clearSpots();
      setTray(q.tap ? null : []);
      if (!again) helper(null);
      room.dataset.screen = 'board';
      await scene(q.view && q.view !== 'board' ? q.view : lesson.view, q.painting || lesson.painting, q.scene);
      if (active()) await q.before?.(api);
      if (!active()) return;
      const liftCard=q.peep && Moves.peep(world,q.peep);
      let opening = !!q.open;
      function answers() {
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
      }
      if (opening) {
        setTray(null);
        handles(q.open, opened, () => can() && opening);
      } else answers();
      if (again) helper(() => {
        if (busy) return;
        guard.noteHint();
        q.prompted = true;
        q.save?.();
        again();
      });

      const left = () => Object.keys(need);
      const nextHandle = () => Object.keys(q.open).find(id => q.open[id].required !== false && controls[id]?.button.isConnected);
      async function opened(id,n,shown = false) {
        if (!active()) return;
        busy = true;
        clearTimeout(timer);
        unhint();
        const def = q.open[id];
        if(def.inspectAll){
          (controls[id].seen ||= new Set()).add(n);
          if(controls[id].seen.size<def.patches.length){
            busy=false;
            if(!shown)arm();
            return;
          }
        }
        const again = await def.after?.(api,n,def.move === "fold" ? controls[id]?.previous : controls[id]?.position);
        if (!active()) return;
        if (again !== false) controls[id]?.button.remove();
        if (def.line) await say(def.line);
        if (!nextHandle()) {
          opening = false;
          if (!q.tap) return finish(shown);
          answers();
          bind();
        }
        busy = false;
        if (!shown) arm();
      }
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
        if (opening) return controls[nextHandle()].button.classList.add('is-hint');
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
          const all = opening ? Object.values(controls).map(c => c.button) : q.tap ? open().map(s => s.el) : Object.values(items);
          if (!Paper.calm()) all.forEach(b => motion(b, [{ scale: '1' }, { scale: '1.08' }, { scale: '1' }], 800));
        } else if (!document.querySelector('#desk .is-hint')) {
          hint();
          say(q.ask);
        } else if (!free || lesson.known) showIt();
      }

      async function wrong(id, tapped, place) {
        misses = q.misses = misses + 1;
        q.reaction?.(api,id,place);
        guard.recordMiss(slot(id));
        guard.noteHint();
        q.save?.();
        const tip = q.byPlace?.[place] || (typeof q.tip === 'string' ? q.tip : q.tip[id] || q.tip.all);
        const b = q.tap ? spots[id].el : items[id];
        // Something that never fits here is put away. Something for another place he can try again.
        if (q.tap ? tapped : !(id in need)) {
          b.disabled = true;
          b.classList.add('is-used');
        }
        if (misses >= 2) hint();
        if(liftCard) await liftCard(true);
        strip.put(misses >= 4 ? 'look' : 'miss', plain(tip), () => {});
        if (liftCard) {
          await Promise.all([rest(1700),voiceOn() && Kit.speakThen(plain(tip),12000)]);
          if (!active()) return;
          await liftCard(false);
        } else if (voiceOn()) Kit.speak(plain(tip));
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
          if (q.kind==='care' && q.refuse) {
            const {head,origin='bottom',angle=-35}=q.refuse;
            const el=world.get(head);
            el.style.transformOrigin=origin;
            await motion(el,[0,angle,angle,angle,0].map(a=>({rotate:a+'deg'})),1150);
          }
          await piece.back();
          if (free) {
            select('');
            goal(id).el.classList.add('is-hint');
            busy=false;
            return arm();
          }
          return wrong(id,false,spot.id);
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
        delete need[id];
        if (q.chooseOne) { Object.keys(need).forEach(k=>delete need[k]); q.chosen?.(id,spot.at[0]); }
        (spot.filled ||= []).push(id);
        const full = spot.filled.length >= (spot.holds || 1);
        spot.el.disabled = full;
        if (full) spot.el.classList.add('is-done');
        world.targets.setAttribute('aria-busy', 'true');
        try { await land(id, spot, kind); }
        finally { world.targets.removeAttribute('aria-busy'); }
        if (!full) spot.full = null;
      }
      // After four misses, or a long quiet time, the paper hand does it with him watching.
      async function showIt() {
        busy = true;
        clearTimeout(timer);
        strip.clear();
        while (opening && active()) {
          const id = nextHandle(), h = controls[id];
          h.onChange = null;
          const move=h.button.dataset.move;
          await h.demo(move==='lens' ? h.position%h.destination+1 : ['wheel','fold'].includes(move) ? h.position+1 : h.destination);
          await opened(id,h.stop,true);
          if (!q.tap && !opening) return;
          busy = true;
        }
        if (!active()) return;
        const hand = new Image();
        hand.src = url('hand');
        hand.className = 'held is-hand';
        document.body.append(hand);
        const over = el => {
          const r = el.getBoundingClientRect();
          return { transform: `translate(${r.x + r.width / 2 - 34}px,${r.y + r.height * .55}px)` };
        };
        for (const id of q.tap ? [q.right] : q.chooseOne ? left().slice(0,1) : left()) {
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
        const stats = guard.finishItem(!shown && !misses);
        if (q.tap) {
          Feel.snap();
          spots[q.right].el.classList.add('is-right');
          Object.values(spots).forEach(s => s.el.disabled = true);
        }
        if(liftCard) await liftCard(true);
        await q.win?.(api);
        if (!active()) return;
        if (free) return done();
        q.record(!misses && !shown, {
          ...stats,
          support: shown ? 'assisted' : prompted || misses ? 'prompted' : 'none'
        });
        const line = plain(shown ? q.yes.replace(/^Yes! /, '') : q.yes);
        // Keep the result visible through the answer, then put the place right.
        let leaving=false;
        const next = async () => {
          if(!active() || leaving)return;
          leaving=true;
          if(q.restore)await q.restore(api);
          if(active())done();
        };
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
      function bind() {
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
          if (q.also?.includes(spot.id)) q.right = spot.id;
          return spot.id === q.right ? finish(false) : wrong(spot.id, true);
        }
        if (spot.sign && voiceOn()) Kit.speak(spot.sign);
        if (held) put(held, spot, lift(held));
      };
      }
      if (!opening) bind();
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
      if (!opening) only();
      if (misses >= 2) hint();
      guard.startItem();
      arm();
      say(q.ask);
    }

    const api = {
      world, draw, add, grow, say,
      seat, handles, scene, days: (speed,options) => Nature.days(world, speed,options), crumbs: (x, y) => Nature.crumbs(world, x, y), water: o => Nature.water(world, o),
      setSpots, hang, setTray, clearSpots, rest, stop, show, question,
      get lesson() { return lesson; },
      set lesson(l) { lesson = l; },
      get ollie() { return ollie.on; }
    };
    return api;
  }
  return { create, normal, plain };
})();

Board.places = (items, names, land = Field.grow) => {
  const signs={alive:'@greenLeaf',dead:'@autumnLeaf','never alive':'stone',damp:'drop',dry:'sun',dark:'moon',light:'sun'};
  const bins=Object.fromEntries(Object.entries(items).map(([art,name])=>[art,String(names.indexOf(name))]));
  return Field.sort(bins,names,names.map(name=>signs[name]),land);
};
// Each card, ring and picture shares one pivot. The tab drives the same
// paint function for dragging, Ollie's hand and keyboard activation.
(() => {
  const clamp=t=>Math.min(1,Math.max(0,t));
  const ease=t=>t*t*(3-2*t);
  const calm=()=>typeof Kit!=='undefined'&&Kit.sensory().calmVisuals;
  const change=(b,id,styles)=>{
    const el=b.world.get(id);
    if(el){delete el.dataset.sign;Object.assign(el.style,styles);}
  };
  Board.chain=(cards,empty=[])=>{
    const scene=[],spots={},n=cards.length,step=810/n,size=n===4?136:160;
    const x=i=>45+step*(i+.5), y=450;
    const picture=i=>[x(i),y,size*.83,size*.78];
    const frame=i=>[x(i),y,size,size*.89];
    const cardStyle={background:'#fff9e8',borderRadius:'9%',boxShadow:'0 3px 5px #452e2240',objectFit:'contain',padding:'1%'};
    for(let i=0;i<n;i++){
      scene.push(Book.piece('ring'+i,[x(i),y-size*.47,79,58],'@paperRing'));
      if(i)scene.push(Book.piece('arrow'+i,[x(i)-step/2,y,step-size-16,58],'@paperArrow'));
      if(empty.includes(i))spots[i]={shape:'slot',at:frame(i),n:i+1};
      else scene.push(Book.piece('link'+i,picture(i),cards[i],cardStyle));
    }
    function hang(b,i){
      const el=b.add('link'+i,picture(i),cards[i]);
      Object.assign(el.style,cardStyle);
      return Garden.motion(el,[{rotate:'-9deg',scale:'.87'},{rotate:'3deg'},{rotate:'0deg',scale:'1'}],410);
    }
    function paint(b,t,take=-1){
      for(let i=0;i<n;i++){
        const u=clamp(t*n-i),wave=Math.sin(Math.PI*ease(u));
        const loose=take>=0&&i>take;
        const angle=loose?Math.sin(u*7)*(1-u)*34:wave*10;
        const removed=take===i;
        change(b,'link'+i,{
          transformOrigin:'50% -12%',rotate:(calm()||removed?0:angle)+'deg',
          translate:'0 '+(calm()?0:removed?135*t:loose?12*u:-12*wave)+'%',
          opacity:removed?1-t:1,filter:'brightness('+(1+.32*wave)+')'
        });
        if(take>=0&&i>take)change(b,'arrow'+i,{opacity:1-t});
      }
    }
    function tab(take=-1){
      const off=take>=0;
      return Book.handle('tab',off?[x(take),511]:[65,387],off?[x(take),590]:[65,543],{
        layers:['ring0'],travel:0,ms:off?1550:1950,paint:(b,t)=>paint(b,t,take)
      });
    }
    const land=(b,item)=>hang(b,cards.indexOf(item));
    const order={...Book.order(...cards),scene,spots,land};
    return {scene,spots,hang,land,order,tab,paint,async restore(b,i){
      await Garden.wait(530);
      await Moves.returnHome(b,t=>paint(b,t,i),880);
      await Moves.returnHome(b,t=>paint(b,1-t),1850);
    }};
  };

  // Layers are groups of ordinary board pieces, back to front. All are
  // hinged on the bottom edge of the page, even the small cutouts.
  Board.popup=(groups,down=false)=>{
    const layers=groups.flat().map(p=>p.id);
    function style(p,i,t){
      const u=clamp((t*3.8-i)/1.8),s=ease(u);
      const hinge=(600-p.at[1])/(p.at[3]||p.at[2])*100+50;
      const angle=89*(1-s)-Math.sin(Math.PI*u)*u**5*74;
      return {transformOrigin:'50% '+hinge+'%',opacity:calm()?s:clamp(8*u),
        transform:calm()?'none':'perspective(1400px) rotateX('+angle+'deg)'};
    }
    function paint(b,t){
      groups.forEach((g,i)=>g.forEach(p=>change(b,p.id,style(p,i,down?1-t:t))));
    }
    const scene=groups.flatMap((g,i)=>g.map(p=>({...p,style:{...p.style,...style(p,i,down?1:0)}})));
    const rail=[[450,512],[450,96]];
    if(down)rail.reverse();
    return {scene,paint,tab:Book.handle('tab',...rail,{layers,travel:0,ms:down?1250:1990,paint})};
  };
  Board.signs=(items,labels)=>{
    const icons={'needs it':'catFood','for fun':'@toyBall','eats food':'@openBeak','uses light':'sun',
      'cat and child':'cat','only the cat':'cat','only the child':'child','looks like it':'cat',
      'looks different':'tadpole',hen:'@hen',cat:'cat',frog:'frog','starts it':'@oakLeaf',eats:'@openBeak',desert:'@dunes',Arctic:'@ice',
      rainforest:'@wetLeaf',ocean:'@wave'};
    return Field.sort(items,labels,labels.map(k=>icons[k]),Field.grow);
  };
})();

// A landscape is stored once. Its three cut lines also give the matching
// miniature in a two-window question and the postcard on the garden string.
Board.landscape=(id,art,middle,front)=>{
  const p=Book.piece,box=[450,300,902,602];
  const whole=p(id,box,art,{objectFit:'fill'});
  const paper=p('paper',box,art,{filter:'grayscale(1) contrast(.07) brightness(1.6) sepia(.26)',objectFit:'fill'});
  const page=p('fold',[450,521,807,124],art,{filter:'grayscale(1) contrast(.04) brightness(1.9) sepia(.18)',
    transform:'perspective(600px) rotateX(43deg)',boxShadow:'0 6px 2px #aa9064,0 13px 10px #72572d66',borderRadius:'4%'});
  const cuts=[middle,front];
  const groups=[0,1,2].map(i=>{
    const top=i?cuts[i-1]:'0 0,100% 0';
    const bottom=i===2?'100% 100%,0 100%':cuts[i].split(',').reverse().map(pt=>pt.replace(/([0-9]+)%$/,(_,n)=>(Number(n)+.18)+'%')).join(',');
    return [p(id+i,box,art,{objectFit:'fill',clipPath:'polygon('+top+','+bottom+')'})];
  });
  const up=Board.popup(groups),closed=[paper,page,...up.scene];
  const scene=[whole];
  function windowAt(side){
    return p(id,[225+450*side,300,445,600],art,{objectFit:'cover'});
  }
  async function turn(o,b,down=false,extra=[]){
    const move=down?Board.popup(groups.map((g,i)=>i===2?[...g,...extra]:g),true):up;
    for(const part of [paper,page,...move.scene]){
      if(!b.world.get(part.id)){
        const el=b.add(part.id,part.at,part.art);Object.assign(el.style,part.style);
      }
    }
    b.clearSpots();b.setTray([]);b.handles({page:move.tab});await o.open('page');b.clearSpots();
    if(down)for(const part of move.scene)b.world.remove(part.id);
  }
  function postcard(w,index,swing=false){
    const card=w.piece('postcard'+index,[622+index*70,266,65,48],art);
    Object.assign(card.style,{objectFit:'cover',border:'2px solid ivory',boxShadow:'0 2px 3px #533a2455',
      transformOrigin:'50% 0',rotate:(index%2?4:-4)+'deg'});
    if(swing&&!Kit.sensory().calmVisuals)card.animate([{rotate:'-4deg'},{rotate:'14deg'},{rotate:'-10deg'},{rotate:'3deg'}],{delay:index*370,duration:1070});
    return card;
  }
  return {scene,closed,turn,windowAt,postcard,open:Book.open(closed,{page:up.tab})};
};

// Cut both sides from the same painting, so they meet exactly. The tab
// traces the seam in little steps before the sides hinge apart.
Board.hatch=(shell,inside,vertical=false)=>{
  const {id,at,art}=shell,[x,y,w,h]=at;
  const sides=[id+'A',id+'B'],line=id+'Crack';
  const point=(a,b)=>vertical?[b,a]:[a,b];
  const seam=[51,46,54,43,56,45,51,42,55,47,51].map((v,i)=>point(10*i,v));
  const polygon=points=>'polygon('+points.map(([a,b])=>a+'% '+b+'%').join(',')+')';
  const scene=[{...inside,style:{...inside.style,opacity:0}},...sides.map((key,i)=>{
    const edge=i*100;
    return Book.piece(key,at,art,{...shell.style,
      clipPath:polygon([point(0,edge),...seam,point(100,edge)]),
      transformOrigin:vertical?'50% 2%':'6% 50%'});
  }),Book.piece(line,at,art,{opacity:0,filter:'brightness(.31)'})];
  function paint(b,t){
    const n=Math.min(10,Math.floor(t*16)),trace=seam.slice(0,n+1);
    const u=Math.max(0,(t-.625)/.375),open=u*u*(3-2*u);
    const still=Kit.sensory().calmVisuals;
    const crack=b.world.get(line);
    if(!crack)return;
    const offset=([a,c])=>vertical?[a+1.8,c]:[a,c+1.8];
    delete crack.dataset.sign;
    crack.style.clipPath=polygon([...trace,...trace.reverse().map(offset)]);
    crack.style.opacity=n?1-open:0;
    const child=b.world.get(inside.id);
    delete child.dataset.sign;child.style.opacity=Math.min(1,open*3);
    sides.forEach((key,i)=>{
      const part=b.world.get(key),sign=i?1:-1;
      delete part.dataset.sign;
      part.style.opacity=still?1-open:1;
      if(still)return;
      const push=Math.sin(Math.PI*4*t)*Math.min(1,t*4)*(1-open);
      part.style.rotate=(vertical?-sign*33:i?9:-51)*open+'deg';
      part.style.translate=vertical?sign*26*open+'% '+push+'%':
        (i?12:-30)*open+'% '+(push+(i?22:-32)*open)+'%';
    });
  }
  const ends=vertical?[[x,y-h*.44],[x,y+h*.44]]:[[x-w*.45,y],[x+w*.45,y]];
  return {scene,tab:Book.handle('tab',...ends,{layers:sides,travel:0,ms:2520,paint})};
};

Board.plantSigns = (items,pair) => {
  const signs={
    water:[['takes in water','root'],['carries it up','@stemTubes']],
    food:[['makes food','leaf'],['must eat','@openBeak']],
    green:[['makes food','leaf'],["can't",'leaf']],
    light:[['Sun','sun'],['shade','@oak']],
    drink:[['a little','drop'],['a lot','pond']],
    pollen:[['bee','bee'],['wind','grass']]
  }[pair];
  const task=Board.signs(items,signs.map(([word])=>word));
  signs.forEach(([,icon],i)=>task.spots[i].icon=icon);
  return task;
};

Board.pictureSigns=(items,labels)=>{
  const icons={wind:'grass',fur:'badger',bird:'robin',water:'@wave',hay:'@hay',meat:'catFood',
    grain:'@grain','gives energy':'@runner','helps you grow':'@heightChart',cat:'cat',
    'bones inside':'@fishCard','shell outside':'crab','no bones':'worm',bone:'@pawCard',
    muscle:'@legMuscle',jumps:'jump',flies:'flight',slides:'snail'};
  const task=Board.signs(items,labels);
  labels.forEach((label,i)=>task.spots[i].icon=icons[label]);
  return task;
};
// Each traveller starts at its own release point. A tug can be stopped
// anywhere, so the grass, flight and spin are all functions of the same tab.
Board.gust = (grass,seeds,from=[125,70],to=[764,70]) => {
  const paint=(b,t)=>{
    for(const id of grass){
      const el=b.world.get(id);
      el.style.transformOrigin='bottom';
      el.style.transform='skewX('+(-26*Math.min(1,4*t)*(1-.74*t**6))+'deg)';
    }
    seeds.forEach(([id,kind,dx,dy,delay=.16],i)=>{
      const el=b.world.get(id),u=Math.max(0,(t-delay)/(1-delay)),arc=Math.sin(u*Math.PI);
      const fall=kind==='drop',spin=kind==='spin';
      const x=fall?0:dx*u*(2-u),y=fall?dy*u*u:dy*u-arc*(spin?38:130);
      el.style.left=(+el.dataset.windX+x)/9+'%';
      el.style.top=(+el.dataset.windY+y)/6+'%';
      el.style.transformOrigin=spin?'17% 76%':'50% 45%';
      el.style.rotate=(spin?u*1080:fall?0:arc*26*Math.sin(9*u+i))+'deg';
    });
  };
  return Book.handle('gust',from,to,{ms:2700,layers:[...grass,...seeds.map(s=>s[0])],paint(b,t){
    for(const [id] of seeds){
      const el=b.world.get(id);
      el.dataset.windX??=parseFloat(el.style.left)*9;
      el.dataset.windY??=parseFloat(el.style.top)*6;
    }
    paint(b,t);
  }});
};

// A window onto a second registered layer, with no change of scale.
// The box is in board coordinates, the clip is local to the picture.
Board.seeInside = (id,art,inside,at,frame=at,start=-frame[2]/2) => {
  const [x,y,w,h]=at,[cx,cy,width,height]=frame;
  const cut=X=>'inset('+[(cy-height/2-y+h/2)*100/h,(x+w/2-X-width/2)*100/w,
    (y+h/2-cy-height/2)*100/h,(X-width/2-x+w/2)*100/w].map(v=>Math.max(0,v)+'%').join(' ')+')';
  const windowAt=X=>[X,cy,width+16,height+16];
  const inner=id+'Inside',edge=id+'Frame',p=Book.piece;
  const scene=(X=cx)=>[p(id,at,art),p(inner,at,inside,{clipPath:cut(X)}),
    p(edge,windowAt(X),'@viewFrame',{objectFit:'fill'})];
  function paint(b,t){
    const X=start+(cx-start)*t;
    b.world.get(inner).style.clipPath=cut(X);
    Garden.box(b.world.get(edge),windowAt(X));
  }
  const railY=Math.min(520,cy+height/2+25);
  const tab=Book.handle('see-inside',[97,railY],[Math.min(793,cx+width*.36),railY],
    {layers:[inner,edge],paint,ms:2300});
  return {scene:scene(),closed:scene(start),tab,paint};
};

// Rigid segments rotate about a common pin. The flexor spans two
// attachments. The extensor runs over the outside of the joint.
Board.pull = ({pivot:[x,y],length:r,lower,flex,extend,angle=88,from,to}) => {
  function paint(b,t){
    const a=angle*t*Math.PI/180;
    for(const id of lower){
      const el=b.world.get(id);
      el.style.transformOrigin='50% 0%';
      el.style.rotate=angle*t+'deg';
    }
    function fibre(id,x1,y1,x2,y2,thick){
      const el=b.world.get(id),dx=x2-x1,dy=y2-y1;
      Garden.box(el,[(x1+x2)/2,(y1+y2)/2,thick,Math.hypot(dx,dy)]);
      el.style.rotate=Math.atan2(-dx,dy)+'rad';
    }
    const arm=.71*r,offset=r*.2;
    fibre(flex,x-offset,y-arm,x-arm*Math.sin(a)-offset*Math.cos(a),
      y+arm*Math.cos(a)-offset*Math.sin(a),r*(.18+.17*t));
    fibre(extend,x+offset,y-r*(.58+.27*t),x+offset,y+.06*r,r*(.3-.15*t));
  }
  return {paint,tab:Book.handle('pull',from,to,{layers:[...lower,flex,extend],paint,ms:1640})};
};

// A brief refusal leaves the animal in place for the next choice.
Board.turnAway=id=>b=>{
  const animal=b.world.get(id);
  Garden.motion(animal,[{scale:'1 1'},{scale:'-.85 1'},{scale:'-1 1'},{scale:'1 1'}],1120);
};

// Shared paper mechanisms. Coordinates are in the same 900 by 600 view as Book.
(() => {
  const signs={
    backbone:'@childBack','no backbone':'@jellyCard',vertebrate:'@childBack',invertebrate:'@jellyCard',
    reptile:'dryScales',amphibian:'wetSkin',mammal:'fur',none:'@paper0',two:'@paper2',
    four:'@paper4',six:'@paper6',eight:'@paper8',insect:'@paper6',spider:'@paper8',
    'in the pond':'pond','under the ground':'tunnel',yes:'@tickYes',no:'@dotNo',
    producer:'leaf',prey:'@grassHide',predator:'@owlClaw',more:'@dotNo',fewer:'@dotNo',
    'flies away':'@wave','deep sleep':'@leafPile','stays here':'@oakBare',
    litter:'@parkBin','from nature':'@oak',helps:'nest',harms:'@brookBank',
    flowers:'@buttercupHead','no flowers':'leaf',seeds:'seed',spores:'@sporeDots'
  };
  function groupSigns(groups,hoops=false){
    const titles=Object.keys(groups),put={};
    titles.forEach((title,i)=>groups[title].forEach(id=>put[id]=String(i)));
    const q=Board.pictureSigns(put,titles);
    titles.forEach((title,i)=>{
      q.spots[i].icon=signs[title];
      if(hoops)Object.assign(q.scene[i],{art:i%2?'@aquaHoop':'@goldHoop',at:[q.spots[i].at[0],361,900/titles.length-8,294]});
    });
    return q;
  }

  // Keep the actual four cut-outs in view while the headings change.
  async function regroup(b,first,next){
    const {motion}=Garden;
    const animals=[];
    await b.draw(first.scene);b.setSpots(first.spots);
    for(const [i,spot] of Object.entries(first.spots)){
      const ids=first.tray.filter(id=>first.put[id]===i);
      ids.forEach((id,j)=>animals.push(b.add(id,[spot.at[0]+(j-(ids.length-1)/2)*172,368,157,138],id)));
    }
    await Garden.wait(450);
    const turn=opening=>Promise.all([...b.world.targets.querySelectorAll('.sortSign')].map(el=>{
      el.style.transformOrigin='top';
      const frames=[{opacity:1},{opacity:0,transform:Paper.calm()?'none':'perspective(400px) rotateX(89deg)'}];
      return motion(el,opening?frames.reverse():frames,465);
    }));
    await turn(false);b.clearSpots();
    for(const item of first.scene)b.world.remove(item.id);
    for(const item of next.scene)Object.assign(b.add(item.id,item.at,item.art).style,item.style);
    b.setSpots(next.spots);await turn(true);
    b.setTray(first.tray);
    const targets=[...document.querySelectorAll('.thing[data-thing]')];
    targets.forEach(el=>el.style.opacity=0);
    for(const el of animals){
      const dest=targets.find(target=>target.querySelector('img')?.src===el.src);
      if(!dest)continue;
      const a=el.getBoundingClientRect(),z=dest.getBoundingClientRect();
      const dx=z.x+z.width/2-a.x-a.width/2,dy=z.y+z.height/2-a.y-a.height/2;
      const copy=el.cloneNode();
      copy.style.cssText='position:fixed;pointer-events:none;object-fit:contain;z-index:99';
      Object.assign(copy.style,{left:a.x+'px',top:a.y+'px',width:a.width+'px',height:a.height+'px'});
      document.body.append(copy);el.remove();
      await motion(copy,[{opacity:1},{translate:Paper.calm()?'none':dx+'px '+dy+'px',opacity:Paper.calm()?0:1}],465);
      copy.remove();dest.style.opacity=1;
    }
    targets.forEach(el=>el.style.opacity=1);
  }

  // A pair is one tray piece. Its left and right halves hinge independently.
  function legs(id,pairs,number=[764,227],rail=[[740,368],[740,529]]){
    const scene=pairs.flatMap(({art,at,joint},i)=>[-1,1].map(side=>
      Book.piece(id+i+':'+side,at,art,{clipPath:side<0?'inset(0 50% 0 0)':'inset(0 0 0 50%)',
        transformOrigin:(50+side*joint[0])+'% '+joint[1]+'%',opacity:0})));
    let last;
    function paint(b,t){
      let count=b.world.pieces.querySelector('[data-count]');
      if(!count){
        count=document.createElement('b');count.dataset.count='0';count.textContent='0';
        count.style.cssText='position:absolute;display:grid;place-items:center;background:#ffedbd;color:#254753;border-radius:18%;box-shadow:1px 4px 4px #542b1455;font:bold 8cqw sans-serif';
        Garden.box(count,[...number,123,114]);b.world.pieces.append(count);last=0;
      }
      const n=Math.floor(t*pairs.length+.001);
      if(n!==last){
        if(n>last)Kit.chime('tap');
        count.textContent=String(n*2);last=n;
      }
      scene.forEach(({id},i)=>{
        const progress=Math.min(1,Math.max(0,t*pairs.length-Math.floor(i/2)));
        const el=b.world.get(id);delete el.dataset.sign;
        el.style.opacity=Math.min(1,progress*(Paper.calm()?1:4));
        if(!Paper.calm()){
          el.style.rotate=(i%2?1:-1)*(1-progress)*62+'deg';
          el.style.scale=(.22+.78*progress)+' 1';
        }
      });
    }
    return {scene,paint,tab:Book.handle('tab',...rail,{layers:[scene[0].id],travel:0,paint,ms:pairs.length*670})};
  }

  function key({question,yes,no}){
    const {piece:p}=Book,{motion}=Garden;
    const scene=[p('table',[450,356,943,493],'@keyTable',{objectFit:'fill'})];
    const forks={},ends={};
    function branch(node,x,y,w,path){
      if(typeof node==='string'){
        ends[path]={x,y:516,art:node};
        scene.push(p('end'+path,[x,516,196,110],'@keyBack'));return;
      }
      const id='fork'+path;
      forks[path]={x,y:y+42,w,question:node.question};
      scene.push(p(id,[x,y+85.5,w,171],'@fork'+node.question,{objectFit:'fill'}));
      for(const [ans,side] of [['yes',-1],['no',1]]){
        const child=node[ans],cx=x+side*w/4;
        if(typeof child==='string'&&!path)
          scene.push(p('link'+ans,[cx,374,18,181],'@keyFace',{objectFit:'fill'}));
        branch(child,cx,y+169,w/2,path+(side<0?'Y':'N'));
      }
    }
    branch({question,yes,no},450,119,900,'');
    function point(path){
      if(!path)return [450,161];
      const {x,y,w}=forks[path.slice(0,-1)];
      return [x+(path.endsWith('Y')?-1:1)*w/4,y+78];
    }
    function flip(b,path){
      const {x,y,art}=ends[path],back=b.world.get('end'+path);
      const face=b.add('face'+path,[x,y,196,110],'@keyFace');
      const picture=b.add('find'+path,[x,y,155,82],art);
      const edge={opacity:0,transform:Paper.calm()?'none':'perspective(500px) rotateY(90deg)'};
      back.style.opacity=0;
      return Promise.all([motion(back,[{opacity:1},{...edge,offset:.5},{opacity:0}],1050),
        ...[face,picture].map(el=>motion(el,[{opacity:0},{...edge,offset:.5},{opacity:1}],1050))]);
    }
    async function follow(b,art,path,start=0,reveal=true){
      const at=point(path.slice(0,start));
      const card=b.add('traveller',[...at,124,68],'@keyFace');
      const animal=b.add('passenger',[...at,106,54],art);
      for(let i=start;i<path.length;i++){
        const route=path.slice(0,i+1),[x,y]=point(route);
        const stop=ends[route]?[x,516]:[x+(i+1===path.length?(x<450?-133:133):0),y];
        await Promise.all([card,animal].map(async(el,j)=>{
          const size=j?[106,54]:[124,68];
          const frame=([cx,cy])=>({left:(cx-size[0]/2)/9+'%',top:(cy-size[1]/2)/6+'%'});
          await motion(el,[frame(at),frame([x,y]),frame(stop)],900);
          Garden.box(el,[...stop,...size]);
        }));
        at.splice(0,2,...stop);
      }
      if(ends[path]){
        card.remove();animal.remove();if(reveal)await flip(b,path);
      }
    }
    function choice(item,path,extra=[],all=false){
      const spots={},start=all?0:path.length-1;
      if(all)for(const [route,{x,y}] of Object.entries(ends))spots[route]=[x,y,202,125];
      else for(const [label,dir] of [['yes','Y'],['no','N']])
        spots[label]=[...point(path.slice(0,start)+dir),167,88];
      return Book.put([...scene,...extra],{[item]:all?path:path.endsWith('Y')?'yes':'no'},spots,[],
        {byPlace:true,land:b=>follow(b,item,path,start)});
    }
    function unfold(b){
      return Promise.all(scene.map(item=>motion(b.world.get(item.id),
        [{opacity:0,transform:Paper.calm()?'none':'perspective(500px) rotateX(-80deg)'},{opacity:1,transform:'none'}],850)));
    }
    return {scene,choice,follow,flip,point,unfold};
  }
  // Let him hear a printed question without selecting an answer.
  if(typeof document!=="undefined")document.addEventListener("pointerdown",event=>{
    const frame=event.target.closest(".window");
    if(!frame || event.target.closest("button"))return;
    const questions={legs:"Does it have legs?",back:"Does it have a backbone?",flower:"Does it have flowers?",cone:"Does it have cones?"};
    for(const item of frame.querySelectorAll("[data-piece^=fork]")){
      const r=item.getBoundingClientRect(),name=item.src.match(/fork(\w+)\.webp/)?.[1];
      if(questions[name] && event.clientY>=r.top && event.clientY<r.top+r.height*.48 && event.clientX>r.left && event.clientX<r.right)Kit.speak(questions[name]);
    }
  });
  Object.assign(Board,{groupSigns,regroup,legs,key});
})();

// The two front pages stand up in turn, revealing the page behind.
Board.stepped=cards=>{
  const scene=[],tabs={};
  for(let i=2;i>=0;i--){
    const x=450+36*i,y=343-i*30;
    scene.push(Book.piece('page'+i,[x,y,280,210],'@stepPage'+i),
      Book.piece('print'+i,[x,y,210,160],cards[i]));
  }
  for(let i=0;i<2;i++){
    const layers=['page'+i,'print'+i];
    tabs['lift'+i]=Book.handle('tab',[350+185*i,425-i*30],[350+185*i,174],{
      travel:0,layers,ms:1350,paint(b,t){
        const next=b.world.pieces.parentElement.querySelector('[data-handle=lift1]');
        if(!i && next)next.hidden=t<1;
        if(i)for(const name of ["page2","print2"]){
          const el=b.world.get(name);delete el.dataset.sign;
          el.style.translate=(228*t*100/(name==="page2"?280:210))+"% 0";
        }
        layers.forEach(id=>{
          const el=b.world.get(id),h=id.startsWith('page')?210:160;
          el.style.transformOrigin='50% '+(50+10500/h)+'%';
          const lift=Math.sin(Math.PI*t);
          el.style.transform='translate('+((i?-36:-300)*t*100/(h*4/3))+'%,'+((i?-30:-60)*t*100/h)+'%) rotateX('+(-65*lift)+'deg)';
        });
      }
    });
    if(i)tabs.lift1.hidden=true;
  }
  return Book.open(scene,tabs);
};

// Each position owns a cut-out. Only the travellers beyond the common
// count move. A reversible answer follows the same clock as the tab.
Board.crowd=({from,to,places,art,size,id='visitor',rail=[[110,520],[774,520]],answer,ground,fly=false,side=1,ms=2900})=>{
  const low=Math.min(from,to),count=Math.max(from,to);
  const scene=places.slice(0,count).map(([x,y],i)=>
    Book.piece(id+i,[x,y,...size],art,{opacity:i<from?1:0}));
  function paint(b,t){
    for(let i=low;i<count;i++){
      const el=b.world.get(id+i),[x,y,w,h=w]=scene[i].at;
      const f=Math.max(0,Math.min(1,(to>from?t:1-t)*(count-low+1)*.5-(i-low)*.5));
      const u=f*f*(3-2*f);
      const entry=ground==null?u:Math.min(1,u*1.85);
      const dx=(side>0?900+w-x:-w-x)*(1-entry);
      const dy=fly?-Math.sin(u*Math.PI)*Math.min(103,y-h/2):Math.sin(u*36)*4+
        (ground==null?0:(ground-y)*Math.min(1,(1-u)*2.18));
      el.style.opacity=f?1:0;
      el.style.translate=dx*100/w+'% '+dy*100/h+'%';
      el.style.rotate=(fly?12:5)*Math.sin(u*Math.PI*8)+'deg';
    }
    answer?.(b,t);
  }
  const tab=Book.handle('tab',...rail,{layers:scene.map(p=>p.id),travel:0,ms,paint});
  return {scene,tab,paint};
};

// The same rain fills a dry pool or a newly dug one.
Board.fillPond=async b=>{
    const water=b.world.get('pool'),cloud=b.world.get('cloud')||b.add('cloud',[450,116,299,169],'@rainCloud');
    if(!Paper.calm())for(let i=0;i<16;i++){
      const drop=b.add('shower'+i,[323+i*47%260,162,16,24],'drop');
      Garden.motion(drop,[{opacity:0},{opacity:1},{translate:'0 960%',opacity:0}],670+i*63).then(()=>drop.remove());
    }
    delete water.dataset.sign;
    await Garden.motion(water,[{scale:water.style.scale||'0'},{scale:'1'}],1770);
    water.style.scale=1;
    await Field.light(cloud);
  };
