// The scheduler is pure apart from the supplied history. Save the chosen order
// with the pending question so reloading can't change an answer.
const LessonPlayer = (() => {
  function pick(list, step, state, first = false) {
    const {
      history = [], met = [], counts = {}
    } = state;
    const last = history.at(-1),
      prior = history.at(-2);
    const allowed = (key, value) => last?.[key] !== value || prior?.[key] !== value;
    const options = [];
    for (const q of list) {
      if (q.seenStages?.some(n => !state.seen?.includes(n))) continue;
      if (q.after && !counts[q.after]) continue;
      const missing = q.needs.filter(n => !met.includes(n));
      const revisit = step > q.step && q.revisit && !met.includes(q.revisit);
      const alt = revisit ? q.revisit : q.alternate;
      if (alt && !met.includes(alt) && !missing.includes(alt)) missing.push(alt);
      if (q.step > step || missing.length > 1 || q.id === last?.id || !allowed('kind', q.kind)) continue;
      const order = q.choices.slice();
      // Prefer a different card slot even on two-choice trials.
      const variant = Math.floor(Math.random() * 12);
      if (q.cards) {
        const slots = order.map((_, i) => i).filter(i => last?.place !== 'card' + i);
        order.shift();
        if (q.id.includes('-') && !/^s[123]-/.test(q.id)) {
          for (let i=order.length-1;i>0;i--) {
            const j=Math.floor(Math.random()*(i+1));
            [order[i],order[j]]=[order[j],order[i]];
          }
        }
        order.splice(slots[Math.floor(Math.random() * slots.length)], 0, q.choices[0]);
      }
      const place = q.cards ? 'card' + order.indexOf(q.choices[0]) : q.positions?.[variant % q.positions
        .length
      ] || q.place;
      if (!allowed('place', place)) continue;
      // Leave a legal follow-up when the only alternative kind shares a target.
      if (last?.kind === q.kind && last.place === place && !list.some(next => next.step <= step && next
          .kind !== q.kind && (next.cards || next.place !== place))) continue;
      const score = (q.after && last?.id === q.after ? -2000 : 0) + (revisit ? -1000 : q.step === step ?
        0 : 1000) + (counts[q.id] || 0) * 5 + (last
        ?.view === q.view ? 0 : 1) + Math.random();
      options.push({
        id: q.id,
        kind: q.kind,
        view: q.view,
        place,
        variant,
        order,
        alt,
        arrival: missing[0],
        score
      });
    }
    if (first) return options.find(o => o.id === list[0].id);
    options.sort((a, b) => a.score - b.score);
    // A comparison may need two introductions. Put one before a familiar
    // review, leaving the other for the comparison. Never bundle arrivals.
    const waiting = list.filter(q => q.step <= step && q.prerequisites)
      .map(q => q.needs.filter(id => !met.includes(id)))
      .find(missing => missing.length > 1);
    if (waiting) {
      const direct = options.find(o => o.arrival === waiting[0]);
      if (direct) return direct;
      const review = options.find(o => !o.arrival && o.kind !== 'sort');
      if (review) return {
        ...review,
        arrival: waiting[0]
      };
    }
    return options[0];
  }

  function remember(state, item) {
    state.history = [...(state.history || []).slice(-1), item];
    state.counts ||= {};
    state.counts[item.id] = (state.counts[item.id] || 0) + 1;
  }

  function create(world, strip, guard, helper = () => {}) {
    const $ = id => document.getElementById(id),
      actions = $('actions');
    const {
      wait,
      motion,
      box
    } = Garden;
    const live = () => !document.hidden && !$('adults').open;
    let serial = 0,
      timer;

    function stop() {
      serial++;
      clearTimeout(timer);
      Kit.stopSpeaking();
      world.tick();
      strip.clear();
      actions.replaceChildren();
      helper(null)
    }
    async function rest(ms) {
      await wait(ms);
      while (!live()) await wait(200);
    }
    async function say(line) {
      $('line').textContent = line;
      if (!line) return;
      const time = 1100 + line.split(' ').length * 310;
      await Promise.all([rest(time), Kit.setting('voice') === false ? null : Kit.speakThen(line,
        12000)]);
    }

    function key(text, fn, host = actions) {
      const b = document.createElement('button');
      b.className = 'pp-key';
      b.textContent = text;
      b.onclick = fn;
      host.append(b);
      return b;
    }
    async function scene(beats) {
      stop();
      const token = serial;
      $('room').dataset.screen = 'story';
      for (const beat of beats) {
        if (token !== serial) return false;
        world.tick();
        $('line').textContent = '';
        if (beat.view && beat.view !== world.view) world.pieces.replaceChildren();
        if (beat.view) await world.look(beat.view, beat.paint);
        if (token !== serial) return false;
        if (beat.before) await beat.before(world);
        if (token !== serial) return false;
        const speech = say(beat.line);
        await beat.act?.(world);
        if (token !== serial) return false;
        if (beat.tag) {
          world.tag(...beat.tag);
          await rest(700);
        }
        await speech;
        await rest(600);
      }
      return token === serial;
    }

    function drag(handle, art, drop, anywhere = false) {
      handle.onpointerdown = e => {
        if (e.button !== 0) return;
        handle.setPointerCapture(e.pointerId);
        const r = art.getBoundingClientRect();
        const floating = art.cloneNode(true);
        Object.assign(floating.style, {
          position: 'fixed',
          margin: 0,
          objectFit: 'contain',
          pointerEvents: 'none',
          width: r.width + 'px',
          height: r.height + 'px',
          left: r.x + 'px',
          top: r.y + 'px',
          zIndex: 400
        });
        const near = Feel.near('[data-choice]:not(:disabled)');
        let moved = false,
          over;
        handle.onpointermove = ev => {
          if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 8) return;
          if (!moved) {
            document.body.append(floating);
            art.style.opacity = '0'
          }
          moved = true;
          over = near(ev.clientX, ev.clientY);
          const x = over?.x ?? ev.clientX,
            y = over?.y ?? ev.clientY;
          floating.style.transform = 'translate(' + (x - r.x - r.width / 2) + 'px,' + (y - r.y - r
            .height / 2) + 'px) scale(' + (over?.w ? 0.88 : 1.08) + ')';

        };
        handle.onpointerup = handle.onpointercancel = ev => {
          handle.onpointermove = handle.onpointerup = handle.onpointercancel = null;
          floating.remove();
          art.style.opacity = '';
          if (!moved || ev.type === 'pointercancel') return;
          // Restore the piece before hit-testing, including after a cancelled drag.
          const swallow = e => e.stopImmediatePropagation();
          handle.addEventListener('click', swallow, {
            once: true,
            capture: true
          });
          setTimeout(() => handle.removeEventListener('click', swallow, true), 200);
          if (anywhere) drop();
          else if (over) drop(document.elementFromPoint(over.x, over.y)?.closest('[data-choice]'));
        };
      };
    }
    async function question(q, setup, done, replay) {
      stop();
      const token = serial;
      const active = () => token === serial;
      if (!q.offered) $('line').textContent = '';
      const task = await setup(world, q);
      if (!active()) return;
      await Promise.all([...world.pieces.querySelectorAll('img')].map(im => im.decode().catch(
      () => {})));
      if (!active()) return;
      $('room').dataset.screen = 'question';
      const right = q.choices[0],
        buttons = [],
        sources = [];
      let busy = false,
        misses = q.misses || 0,
        prompted = q.prompted || false;
      const zones = task.zones || {};

      function hit(id, r) {
        const b = box(document.createElement('button'), r);
        b.style.left = r[0] / 9 + '%';
        b.style.top = r[1] / 6 + '%';
        b.style.translate = '-50% -50%';
        b.setAttribute('aria-label', id);
        world.targets.append(b);
        return b;
      }
      const rects = id => Array.isArray(zones[id]?.[0]) ? zones[id] : [zones[id]];
      const rectsAll = q.choices.flatMap(rects);
      if (!task.bind && !q.cards && q.step < 3 && !q.free && world.view !== 'pot') {
        world.shade([...rectsAll, ...(task.source ? [task.source] : [])]);
      }
      if (q.free) {
        const pad = document.createElement('strong');
        pad.className = 'yourTurn';
        pad.textContent = 'Your turn';
        const hand = new Image();
        hand.src = Garden.url('hand');
        hand.alt = '';
        pad.prepend(hand);
        actions.append(pad);
        motion(hand, [{
          translate: '0 -32px'
        }, {
          translate: '0 0'
        }]);
      }

      let movable;

      function source(id, b, art) {
        movable = art;
        sources.push(b);
        b.classList.add('source');

        function choose() {
          arm();
          sources.forEach(s => s.classList.toggle('selected', s === b));
          if (q.kind === 'tag' && Kit.setting('voice') !== false) Kit.speak(id);
        }
        b.onclick = choose;
        drag(b, art, target => {
          if (target) {
            choose();
            target.click()
          }
        });
      }
      if (q.kind === 'tag') source(q.word, key(q.word), actions.lastChild);
      else if (task.source) source(q.source, hit(q.source, task.source), world.get(q.source));
      const order = [...(q.order || q.choices)];
      if (!q.cards) order.sort((a, b) => rects(a)[0][0] - rects(b)[0][0]);

      let tray = actions;
      if (q.large) {
        world.frame.classList.add('cardsOnly');
        tray = document.createElement('div');
        tray.className = 'cardRow' + (task.source ? ' withSource' : '');
        world.frame.append(tray);
      }

      function card(id) {
        const b = key('', null, tray);
        b.classList.add('option');
        b.setAttribute('aria-label', id);
        b.append(task.card(id));
        return b;
      }
      for (const id of order) {
        const nodes = q.cards ? [card(id)] : rects(id).map(r => hit(id, r));
        for (const b of nodes) {
          buttons.push(b);
          b.dataset.choice = id;
          b.onclick = () => answer(id, b);
          if (task.dragEach) drag(b, world.get(id), () => answer(id, b), true);
          if (task.swipe) b.onpointerdown = e => {
            b.setPointerCapture(e.pointerId);
            b.onpointerup = ev => {
              if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 8) answer(id, b)
            };
          };
          if (q.used?.includes(id)) {
            b.disabled = true;
            b.classList.add('used')
          }
        }
      }
      const choice = id => buttons.find(b => b.dataset.choice === id);
      const target = choice(right);
      task.bind?.({
        choice,
        hit,
        drag,
        arm,
        answer: id => answer(id, choice(id))
      });
      const hint = () => (task.guide?.() || target).classList.add('hint');
      let quiet = 0,
        called = false;
      if ((task.errors?.() ?? misses) >= 2) hint();

      function arm() {
        clearTimeout(timer);
        quiet = 0;
        timer = setTimeout(help, 12000);
      }
      async function help() {
        if (!active() || busy) return;
        if (!live()) return arm();
        if ((task.guide?.() || target).classList.contains('hint') && ++quiet === 2) return finish(
          true, target);
        timer = setTimeout(help, 12000);
        // The question comes again first, for every choice alike. The answer lights up later.
        if (called) return hint();
        called = true;
        prompted = q.prompted = true;
        guard.noteHint();
        q.save?.();
        if (task.repeat) await task.repeat();
        if (!active() || busy) return;
        say(q.ask);
        if (!Paper.calm())[...buttons, ...world.targets.querySelectorAll('.thumb')].forEach(b =>
          motion(b, [{
            opacity: 1
          }, {
            opacity: .5,
            background: '#fff8dd88'
          }, {
            opacity: 1
          }]));
      }
      if (replay) helper(async () => {
        if (busy) return;
        guard.noteHint();
        prompted = q.prompted = true;
        q.save?.();
        if (task.repeat) {
          busy = true;
          await task.repeat();
          busy = false
        } else replay();
      });
      if (!q.offered) say(q.ask).then(() => {
        if (active() && !busy) task.start?.()
      });
      guard.startItem();
      arm();
      for (const b of [...buttons, ...sources]) b.addEventListener('pointerdown', () => {
        if (!busy) arm();
      });
      async function answer(id, b) {
        if (!active() || busy || !live() || (!q.free && !guard
            .checkTap(order.indexOf(id)).allow)) return;
        clearTimeout(timer);
        if (task.attempt) {
          busy = true;
          const result = await task.attempt(id, b);
          if (!active()) return;
          busy = false;
          if (result === true) return finish(false, b);
          if (result !== false) {
            strip.clear();
            called = false;
            q.save?.();
            return arm();
          }
        } else if (id === right) return finish(false, b);
        if (q.free) {
          arm();
          return;
        }
        busy = true;
        guard.recordMiss(order.indexOf(id));
        guard.noteHint();
        q.misses = ++misses;
        if (!task.attempt) (q.used ||= []).push(id);
        q.save?.();
        if (!task.attempt) buttons.filter(n => n.dataset.choice === id).forEach(n => {
          n.disabled = true;
          n.classList.add('used')
        });
        if (movable && !Paper.calm()) {
          const from = movable.getBoundingClientRect(),
            to = b.getBoundingClientRect();
          const dx = to.left - from.left + (to.width - from.width) / 2;
          const dy = to.top - from.top + (to.height - from.height) / 2;
          await motion(movable, [{
            transform: 'none'
          }, {
            transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.78)'
          }, {
            transform: 'none'
          }], 600);
        }
        await task.wrong?.(id);
        if (!active()) return;
        if ((task.errors?.() ?? misses) >= 2) hint();
        const show = (task.errors?.() ?? misses) >= 4;
        strip.put(show ? 'look' : 'miss', q.tip, () => task.repeat?.());
        if (Kit.setting('voice') !== false) Kit.speak(q.tip);
        if (show) {
          await rest(2600);
          if (active()) await finish(true, target)
        } else {
          busy = false;
          arm();
        }
      }
      async function finish(shown, b) {
        if (!active()) return;
        busy = true;
        clearTimeout(timer);
        strip.clear();
        const stats = guard.finishItem(!shown && !misses);
        buttons.concat(sources).forEach(n => n.disabled = true);
        helper(null);
        if (shown) {
          b = task.guide?.() || b;
          const r = b.getBoundingClientRect();
          const hand = document.createElement('img');
          hand.src = Garden.url('hand');
          Object.assign(hand.style, {
            position: 'fixed',
            width: '92px',
            pointerEvents: 'none',
            zIndex: 500,
            left: (r.x + r.width / 2 - 30) + 'px',
            top: (r.y + r.height / 2 - 8) + 'px'
          });
          document.body.append(hand);
          await motion(hand, [{
            translate: '60px 65px'
          }, {
            translate: '0 0'
          }], 980);
          await wait(440);
          hand.remove();
        }
        if (!active()) return;
        // A guided reveal needs its paper handle in the frame until it settles.
        const handles = [...world.targets.querySelectorAll('.thumb')];
        for (const handle of handles) handle.disabled = true;
        world.targets.replaceChildren(...(shown ? handles : []));
        if (q.kind === 'tag') actions.replaceChildren();
        if (sources.length) Feel.snap();
        if (q.cards) b.classList.add('is-right');
        await task.win?.(b, shown);
        if (!active()) return;
        for (const handle of handles) handle.remove();
        if (q.kind === 'tag') world.tag(q.word, rects(right)[0], q.tagAt);
        if (!q.free) q.record(!misses && !shown, {
          ...stats,
          support: shown ? 'assisted' : prompted || misses ? 'prompted' : 'none'
        });
        const line = shown ? q.yes.replace(/^Yes! /, '') : q.yes;
        if (q.free) {
          actions.replaceChildren();
          if (line) {
            await say(line);
            await rest(600)
          }
          if (active()) done();
          return
        }
        const next = () => {
          if (active()) {
            stop();
            done()
          }
        };
        strip.put(shown ? 'clue' : 'yes', line, next);
        const speech = say(line);
        timer = setTimeout(async () => {
          await speech;
          await rest(0);
          next()
        }, 5000);
      }
    }
    return {
      scene,
      question,
      stop,
      say,
      key
    };
  }
  return {
    create,
    pick,
    remember
  };
})();
