/* My Body – the hands-on puzzles and the games (games.js), Years 3 and 4 onwards (Kas's lesson plan, 21 Dec 2026).
   game.js owns the ladder, the voice, the help steps and the stars; each kind here only says how its own puzzle is
   made, drawn, answered, helped and shown ("Watch me"). A stage asks for one by name, like any other kind:

     sort    drag each piece to its group                { bank, n }          the chapter's SORTS
     gap     a spoken sentence with a hole (or two); drag the piece that fits { bank, level: 'silly' | 'far' | 'near' }  GAPS
     press   tap the one thing that makes it happen, and watch       { bank, n }          PRESS
     follow  move a thing along its path, on the picture { path, n, thing, views }
     mixed   some bones are in silly places: drag them home          { pool, n }
     cause   what makes it happen? the right card changes the picture { bank, n }   CAUSE
     slide   slide along the line of life to a stage     { pool, pics }
     who     a hidden piece gives clues, one at a time   { bank, n }          CLUES
     brain   send a message from the brain to the part that must move { n }
     mend    the paper person's loose pieces: drag each one to its joint { kinds: ['arm', 'leg'], view }   mend.js
     years   pull the ribbon of years, and stop where the person is a child { from: [0, 20] }                grow.js
     plate   put foods on a plate until three jars are full { foods, tips }                plate.js
     feed    pick the teeth, then move the food all the way through   { n }

   The games never have a timer, a score or a way to lose (Kas). A piece in the wrong place glides back, and a wrong
   sentence is never read out: he might take it as a fact.

   Each kind: make(it, first), show(it) -> { text, voice }, tap(it, point), help(it, misses), demo(it, o, lines): what
   Ollie does with the paper hand (o: say, go, tap, carry, bead, wait; from game.js), and the lines he says (watch.js).
   BodyGames.create(api) gives them game.js's own tools. */
(function () {
  'use strict';
  window.BodyGames = { create };

  function create(G) {
    const { A, AT, S, $, pick, shuffle, esc, coach } = G;
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const pic = (id) => (window.Theatre ? Theatre.picture(id) : '');
    const bankOf = (kind, it) => ((G.CH[kind] || {})[it.spec.bank]) || [];
    // One that is not the one he has just had.
    function another(it, list, key) {
      const rest = list.filter((x) => key(x) !== S.lastTarget), x = G.prioritise(it, rest.length ? rest : list, key)[0];
      S.lastTarget = it.concept = key(x);
      return x;
    }
    // A short move, a frame at a time; with the device's reduce motion on it goes straight to its end.
    function animate(ms, fn) {
      const it = G.current();
      if (!G.motionOK()) { fn(1); return Promise.resolve(); }
      return new Promise((res) => {
        const t0 = performance.now();
        const step = (t) => {
          if (G.current() !== it) { res(); return; }
          const k = Math.min(1, (t - t0) / ms);
          fn(k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
          if (k < 1) requestAnimationFrame(step); else res();
        };
        requestAnimationFrame(step);
      });
    }
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));

    /* ---------- pieces he drags (or taps, then taps where it goes) ----------
       targets(): [{ id, el }]; drop(targetId, card). A drop on nothing glides back and is not a miss. */
    function draggable(b, id, targets, drop) {
      let d = null;
      const live = () => !S.paused && !S.solved && !S.demo && !b.disabled;
      b.addEventListener('pointerdown', (e) => { if (!live()) return; d = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false }; b.setPointerCapture(e.pointerId); });   // held from the start: a quick flick leaves the card at once
      b.addEventListener('pointermove', (e) => {
        if (!d || e.pointerId !== d.id) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (!d.on) {
          if (Math.hypot(dx, dy) < 10) return;
          d.on = true; b.classList.add('is-dragging');
          take(id, b, targets, true);
        }
        b.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        const over = at(targets, e.clientX, e.clientY);
        targets().forEach((t) => t.el.classList.toggle('is-over', t === over || (over && t.id === over.id)));
      });
      const end = (e) => {
        if (!d || e.pointerId !== d.id) return;
        const was = d.on; d = null;
        if (!was) return;
        b.classList.remove('is-dragging');
        targets().forEach((t) => t.el.classList.remove('is-over'));
        const noClick = (ev) => ev.stopImmediatePropagation();   // the drop is not also a tap on the piece
        b.addEventListener('click', noClick, true);
        setTimeout(() => b.removeEventListener('click', noClick, true), 50);
        const t = e.type === 'pointerup' && live() ? at(targets, e.clientX, e.clientY) : null;
        b.classList.add('is-gliding'); b.style.transform = '';
        setTimeout(() => b.classList.remove('is-gliding'), 350);
        letGo(targets);
        if (t) drop(t.id, b);
        else if (e.type === 'pointerup' && live()) G.motorRetry(G.current());
      };
      b.addEventListener('pointerup', end);
      b.addEventListener('pointercancel', end);
    }
    function at(targets, x, y) {
      let best = null, far = 1e9, second = Infinity;
      targets().forEach((t) => {
        const r = t.el.getBoundingClientRect(), dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), k = Math.hypot(dx, dy);
        if (k < far) { second = far; far = k; best = t; }
        else second = Math.min(second, k);
      });
      if (far > 24 || second - far < 5) return null;
      const it = G.current(), correct = it.home ? it.home[S.picked] === best.id : it.answers[best.id] === S.picked;
      return far === 0 || correct ? best : null;
    }
    function take(id, b, targets, hold) {
      const again = S.picked === id && !hold;
      letGo(targets);
      if (again) return;
      S.picked = id; b.classList.add('is-picked');
      targets().forEach((t) => t.el.classList.add('is-ready'));
    }
    function letGo(targets) {
      S.picked = null;
      $('cards').querySelectorAll('.is-picked').forEach((c) => c.classList.remove('is-picked'));
      targets().forEach((t) => t.el.classList.remove('is-ready'));
    }
    // The piece cards: a picture and its name.
    function pieceCards(ids, targets, drop) {
      ids.forEach((id) => {
        const b = G.addCard({ word: AT.word(id), pic: pic(id), id, label: true, noDrag: true, onTap: (btn) => take(id, btn, targets) });
        draggable(b, id, targets, drop);
      });
      $('cards').classList.add('is-pieces');
      targets().forEach((t) => t.el.addEventListener('click', () => {
        const id = S.picked, b = id && G.cardFor(id);
        if (!b || S.paused || S.solved || S.demo) return;
        letGo(targets);
        drop(t.id, b);
      }));
    }

    /* ======================================================================
       SORT IT
       ====================================================================== */
    const matEl = (z) => G.fig().querySelector('.mat[data-zone="' + z + '"]');
    const mats = () => [...G.fig().querySelectorAll('.mat')].map((el) => ({ id: el.dataset.zone, el }));
    function putOnMat(it, id) {
      const card = G.cardFor(id), z = it.home[id];
      card.classList.add('is-used'); card.disabled = true;
      matEl(z).querySelector('.mat-in').insertAdjacentHTML('beforeend', '<span class="mat-piece" title="' + esc(AT.word(id)) + '">' + pic(id) + '</span>');
      it.placed++;
      it.now = 0;
      mats().forEach((m) => m.el.classList.remove('is-hint'));
    }
    const sort = {
      make(it) {
        const bank = (G.CH.SORTS || {})[it.spec.bank], groups = bank.groups, n = it.spec.n || 3;
        it.bank = bank; it.home = {}; it.placed = 0; it.now = 0;
        const zones = (it.spec.zones || groups.map((g) => g.id)), of = groups.filter((g) => zones.indexOf(g.id) >= 0);
        it.groups = of;
        // at least one for every group, as far as there is room, and never the same first piece twice running
        const chosen = [], lists = of.map((g) => ({ g, left: G.prioritise(it, g.of).reverse() }));
        for (let i = 0; chosen.length < n && lists.some((l) => l.left.length); i++) {
          const l = shuffle(lists.filter((q) => q.left.length)).sort((a, b) => b.left.length - b.g.of.length - (a.left.length - a.g.of.length))[0];
          const id = l.left.pop(); chosen.push(id); it.home[id] = l.g.id;
        }
        it.pieces = shuffle(chosen);
        return it;
      },
      draw(it) {
        G.fig().className = 'is-mats';
        G.fig().innerHTML = '<div class="mats">' + it.groups.map((g) => '<div class="mat" data-zone="' + g.id + '">' +
          (g.pic ? '<span class="mat-pic">' + G.optPic(g.pic) + '</span>' : '') + '<span class="mat-word">' + esc(g.word) + '</span><span class="mat-in"></span></div>').join('') + '</div>';
      },
      show(it) {
        pieceCards(it.pieces, mats, (z, b) => {
          const id = b.dataset.id;
          if (!G.canTap('z' + z)) return;
          G.evidence(it, id, z === it.home[id]);
          if (z === it.home[id]) { G.sound('tick'); putOnMat(it, id); $('tip').textContent = ''; if (it.placed === it.pieces.length) G.right(); return; }
          G.miss(id + ' on ' + z, 'z' + z);
          G.wobble(b);
          it.now = it.attempts[id] = (it.attempts[id] || 0) + 1; it.stuck = id;
          sort.help(it, it.now);
        });
        return { text: it.bank.ask, voice: it.bank.ask };
      },
      help(it, m) {
        const g = it.groups.find((x) => x.id === it.home[it.stuck]);
        if (m === 1) G.tip((it.bank.tips && it.bank.tips[it.stuck]) || g.tip);
        else if (m === 2) { matEl(g.id).classList.add('is-hint'); G.tip('Look at the group that glows.'); }
        else { S.support = 'assisted'; putOnMat(it, it.stuck); if (it.placed === it.pieces.length) G.right(); }
      },
      async demo(it, o) {
        for (const id of it.pieces) {
          await o.carry(G.cardFor(id), matEl(it.home[id]));
          putOnMat(it, id); o.bead();
          await o.wait(400);
        }
      },
    };

    /* ======================================================================
       FILL THE GAP
       ====================================================================== */
    // q: { s: [words, words], a } has one hole; { s: [words, words, words], a: [first, second] } has two.
    const holes = () => [...G.fig().querySelectorAll('.gap-hole')].map((el) => ({ id: el.dataset.hole, el }));
    const hole = (n) => G.fig().querySelector('.gap-hole[data-hole="' + n + '"]');
    // The piece drops in and does its job (the answer is the reward).
    function fill(it, id, n) {
      const card = G.cardFor(id), h = hole(n);
      card.classList.add('is-used'); card.disabled = true;
      h.className = 'gap-hole is-full does-' + ((!n && it.q.does) || 'glow');
      h.innerHTML = pic(id) + '<span class="gap-word">' + esc(AT.word(id)) + '</span>';
      it.filled++;
      const road = G.fig().querySelector('.gap-two');
      if (road && it.filled === it.answers.length) road.classList.add('is-joined');   // the path is drawn, and what travels sets off
    }
    const gapVoice = (q) => q.s.join(' \u2026 ');
    const gap = {
      make(it) {
        const q = it.q = another(it, bankOf('GAPS', it), (x) => x.a + x.s[1]);
        it.answers = [].concat(q.a); it.filled = 0; it.now = 0;
        it.target = it.answers[0];
        it.options = shuffle(it.answers.concat(shuffle(q[it.spec.level] || q.far).slice(0, it.spec.extra || 2)));
        return it;
      },
      draw(it) {
        G.fig().className = 'is-mats';
        const word = (w) => (w ? '<span>' + esc(w) + '</span> ' : ''), H = (n) => '<span class="gap-hole" data-hole="' + n + '"><span class="gap-q">?</span></span> ';
        // two gaps are a journey: each place has its own words over it, and a path runs from the first to the second
        const goes = it.answers.join() === 'mouth,stomach' ? pic('apple') : '';
        G.fig().innerHTML = it.answers.length > 1
          ? '<div class="gap-two"><svg class="gap-road" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20C30 -8 62 48 100 20" pathLength="100" vector-effect="non-scaling-stroke"/></svg>' +
            it.answers.map((a, n) => '<p class="gap-line">' + word(it.q.s[n]) + H(n) + word(n ? it.q.s[2] : '') + '</p>').join('') + '<span class="gap-goes" aria-hidden="true">' + goes + '</span></div>'
          : '<p class="gap-line">' + word(it.q.s[0]) + H(0) + word(it.q.s[1]) + '</p>';
      },
      show(it) {
        pieceCards(it.options, () => holes().filter((h) => !h.el.classList.contains('is-full')), (z, b) => {
          const id = b.dataset.id;
          if (!G.canTap('c' + id + z)) return;
          G.evidence(it, it.answers[z], id === it.answers[z]);
          if (id === it.answers[z]) {
            fill(it, id, +z);
            G.sound('tick');
            if (it.filled === it.answers.length) { G.right(); return; }
            $('tip').textContent = 'Now the other gap.'; it.now = 0;
            G.fig().querySelectorAll('.is-hint').forEach((e) => e.classList.remove('is-hint'));
            G.pacing.phase('Now the other gap.');
            return;
          }
          G.miss('chose ' + id, 'c' + id + z);
          G.wobble(b);
          if (it.answers.indexOf(id) < 0) { b.classList.add('is-greyed'); b.disabled = true; }
          gap.help(it, it.attempts[z] = (it.attempts[z] || 0) + 1, +z);
        });
        const two = it.answers.length > 1;
        return { text: two ? 'Fill the two gaps.' : 'Which one fits in the gap?', options: G.said(it.options), voice: [gapVoice(it.q), two ? 'Fill the two gaps.' : 'Which one fits?'] };
      },
      said: (it) => it.q.s.map((w, n) => (w + ' ' + (n < it.answers.length ? AT.word(it.answers[n]) : '')).trim()).filter(Boolean).join(' ').replace(/([^.])$/, '$1.'),
      help(it, m, n) {
        // the sentence again, with its gap: a wrong one is never read out
        if (m === 1) { G.tip(it.q.tip, [it.q.tip, gapVoice(it.q)]); return; }
        S.support = 'assisted';
        if (m >= 3) {
          fill(it, it.answers[n], n);
          if (it.filled === it.answers.length) G.right();
          else G.pacing.phase('Now the other gap.');
          return;
        }
        G.cardFor(it.answers[n]).classList.add('is-hint');
        if (it.answers.length > 1) hole(n).classList.add('is-hint');
        G.tip('Look at the one that glows.');
      },
      async demo(it, o) {
        for (let n = 0; n < it.answers.length; n++) {
          await o.carry(G.cardFor(it.answers[n]), hole(n));
          fill(it, it.answers[n], n); o.bead();
          await o.wait(300);
        }
        await o.say(gap.said(it));
      },
    };

    /* ======================================================================
       WHAT MAKES IT HAPPEN? The picture shows how it is now; the right card makes it change.
       ====================================================================== */
    function causePic(p) {
      return (p.view ? A.svg(p.view, { tone: 0 }).replace('class="body-svg"', 'class="crop-svg wide"') : pic(p.pic)) +
        (p.beat ? '<span class="cause-heart beats-' + p.beat + '">' + pic('heart') + '<em>' + esc(p.beat === 'fast' ? 'about 130 beats a minute' : 'about 80 beats a minute') + '</em></span>' : '') +
        (p.with ? '<span class="cause-by">' + pic(p.with) + '</span>' : '');
    }
    const cause = {
      make(it) {
        const q = it.q = another(it, bankOf('CAUSE', it), (x) => x.ask);
        it.target = q.a;
        it.options = shuffle([q.a].concat(shuffle(q.of).slice(0, (it.spec.n || 3) - 1)));
        return it;
      },
      draw(it) { G.fig().className = 'is-mats'; G.fig().innerHTML = '<div class="cause">' + causePic(it.q.now) + '</div>'; },
      change(it) {
        const c = G.fig().querySelector('.cause'); if (!c) return;
        c.innerHTML = causePic(it.q.then);
        c.classList.add('is-turned');
      },
      show(it) {
        it.options.forEach((id) => G.addCard({ word: AT.word(id), pic: pic(id), id, onTap: () => G.answerCard(id === it.target, id) }));
        return { text: it.q.ask, options: G.said(it.options) };
      },
      done(it) { cause.change(it); },
      said: (it) => it.q.said,
      help(it, m) {
        if (m === 1) { G.tip(it.q.tip); return; }
        S.support = 'assisted';
        G.cardFor(it.target).classList.add('is-hint'); G.tip('Look at the one that glows.');
      },
      async demo(it, o, lines) {
        o.bead();
        const b = G.cardFor(it.target);
        await o.go(b); await o.say(lines[1]); await o.press();
        b.classList.add('is-right'); cause.change(it); o.bead();
        await o.say(it.q.said);
      },
    };

    /* ======================================================================
       SLIDE ALONG THE LINE OF LIFE
       ====================================================================== */
    const slide = {
      make(it) {
        const ids = it.ids = it.spec.pool;
        const list = ids.filter((x) => x !== S.lastTarget);
        it.target = G.prioritise(it, list)[0]; S.lastTarget = it.target;
        const t = ids.indexOf(it.target), far = ids.filter((x, k) => Math.abs(k - t) >= 2);   // never next door
        it.start = pick(far); it.now = 0;
        return it;
      },
      draw(it) {
        G.fig().className = 'is-mats';
        G.fig().innerHTML = '<div class="life-fig"></div>';
        it.line = Theatre.lifeLine(G.fig().firstChild, { ids: it.ids, start: it.start, pics: it.spec.pics, stop: (id, from) => slide.stop(it, id, from) });
      },
      show(it) {
        it.line.open = !S.demo;
        const t = 'Slide to ' + AT.phrase(it.target) + '.';
        return { text: t };
      },
      stop(it, id, from) {
        if (S.paused || S.solved || S.demo || id === from) return;
        const k = (x) => it.ids.indexOf(x), t = k(it.target);
        if (id === it.target) { if (!G.canTap('l' + id)) return; it.line.open = false; it.line.names(true); G.right(); return; }
        const on = (k(id) - k(from)) * (t - k(id)) > 0;     // on the way, not there yet: that is not a miss
        if (on) { $('tip').textContent = 'Keep sliding.'; return; }
        if (!G.canTap('l' + id)) return;
        G.miss('stopped at ' + id, 'l' + id);
        it.back = t < k(id);
        slide.help(it, ++it.now);
      },
      said: (it) => 'This is ' + AT.phrase(it.target) + '.',
      help(it, m) {
        const here = it.ids.indexOf(it.line.at()), t = it.ids.indexOf(it.target);
        if (m === 1) G.tip(cap(AT.phrase(it.target)) + ' is ' + (t < here ? 'younger' : 'older') + ' than this.');
        else if (m === 2) { it.line.stopEl(it.target).classList.add('hint'); it.line.names(true); G.tip('Slide to the place that glows.'); }
        else { S.support = 'assisted'; it.line.open = false; it.line.names(true); it.line.go(it.target, 900).then(() => { if (G.current() === it) G.right(); }); }
      },
      async demo(it, o) {
        await o.tap(it.line.knob); o.bead();
        coach.holdFinger(true);
        it.line.go(it.target, 1500);
        await o.go(it.line.knob, 1650);       // the hand stays on the circle as it slides
        coach.holdFinger(false);
        it.line.names(true); o.bead();
        await o.say(slide.said(it));
      },
    };

    /* ======================================================================
       PRESS AND WATCH: a "tap it" whose answer is what happens next
       ====================================================================== */
    // The bones that turn when a joint bends, on the viewer's right side: degrees or fold, and the bones; they turn at the joint's own label point.
    const BEND = {
      elbow: { turn: -105, of: ['forearm', 'handBones'] },
      shoulder: { turn: -75, of: ['humerus', 'forearm', 'handBones'] },
      hip: { turn: -32, of: ['femur', 'patella', 'tibia', 'fibula', 'shinBones', 'footBones'] },
      knee: { fold: 0.5, of: ['tibia', 'fibula', 'shinBones', 'footBones'] },
    };
    async function bend(id) {
      const B = BEND[id], svg = G.svgEl();
      if (!B || !svg) return;
      const parts = [], at = A.anchor('skeleton', id);
      B.of.forEach((o) => svg.querySelectorAll('[data-organ="' + o + '"] [data-half="1"]').forEach((g) => parts.push(g)));
      const set = (k) => parts.forEach((g) => g.setAttribute('transform', B.fold
        ? 'translate(0 ' + at[1] * B.fold * k + ') scale(1 ' + (1 - B.fold * k) + ')'
        : 'rotate(' + B.turn * k + ' ' + at.join(' ') + ')'));
      await animate(700, set);
    }
    // The picture turns into another one of the same size (the arm bends).
    function turnInto(view) {
      const svg = G.svgEl(); if (!svg) return;
      const tmp = document.createElement('div');
      tmp.innerHTML = A.svg(view, { tone: 0 });
      const n = tmp.firstElementChild;
      const b = A.box(view);
      svg.setAttribute('viewBox', b.join(' '));
      svg.innerHTML = n.innerHTML;
      svg.classList.add('is-turned');
    }
    const press = {
      make(it) {
        const q = another(it, bankOf('PRESS', it), (x) => x.ask);
        it.kind = 'tap';                       // from here it is an ordinary "tap it": the same help, the same demo
        it.view = q.view; it.target = q.a; it.ask = q.ask; it.hint = q.tip;
        it.choices = shuffle([q.a].concat(shuffle(q.from.filter((x) => x !== q.a)).slice(0, (it.spec.n || q.from.length) - 1)));
        it.after = (me) => { setTimeout(() => { if (G.current() !== me) return; if (q.to) turnInto(q.to); else bend(q.a); }, G.motionOK() ? 350 : 0); };
        it.said = q.then;
        return it;
      },
    };

    /* ======================================================================
       FOLLOW IT: move it along its path, on the picture
       ====================================================================== */
    const spot = (view, id) => (view === 'inside' && A.foodAt[id]) || A.anchor(view, id);
    const MARK = {
      food: (u) => '<circle r="' + 17 * u + '" fill="#D98A3D" stroke="#FFF8EA" stroke-width="' + 4 * u + '"/><circle cx="' + -5 * u + '" cy="' + -5 * u + '" r="' + 5 * u + '" fill="#F0B878"/>',
      message: (u) => '<circle r="' + 22 * u + '" fill="#F3D67A" opacity=".5"/><circle r="' + 13 * u + '" fill="#EBB83A" stroke="#FFF8EA" stroke-width="' + 3 * u + '"/>',
      blood: (u) => '<path transform="scale(' + 0.36 * u + ') translate(-60 -80)" d="M60 8C74 44 112 74 112 106a52 48 0 0 1-104 0C8 74 46 44 60 8z" fill="#8E2F27" stroke="#FFF8EA" stroke-width="13"/>',
      air: (u) => '<circle r="' + 16 * u + '" fill="#8FC0DC" stroke="#FFF8EA" stroke-width="' + 4 * u + '"/><circle cx="' + -5 * u + '" cy="' + -5 * u + '" r="' + 4 * u + '" fill="#E8F5FB"/>',
      light: (u) => '<circle r="' + 24 * u + '" fill="#F6DF8E" opacity=".55"/><circle r="' + 14 * u + '" fill="#E3B53C" stroke="#FFF8EA" stroke-width="' + 3 * u + '"/>',
      sound: (u) => [22, 14, 6].map((r) => '<circle r="' + r * u + '" fill="' + (r === 6 ? '#4F7C92' : 'none') + '" stroke="#4F7C92" stroke-width="' + 4 * u + '"/>').join(''),
    };
    function putMarker(it, id) {
      const u = A.box(it.view)[3] / 500 * (it.spec.small || 1), p = spot(it.view, id);
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'runner');
      g.innerHTML = MARK[it.thing || 'food'](u);
      G.layer('marks').appendChild(g);
      it.marker = g; it.at = p;
      g.setAttribute('transform', 'translate(' + p.join(' ') + ')');
    }
    function moveMarker(it, id) {
      const from = it.path && it.done > 1 ? it.path[it.done - 2] : '', way = (from && A.way && A.way(it.view, from, id)) || [];
      const pts = [it.at].concat(way, [spot(it.view, id)]); it.at = pts[pts.length - 1];
      const len = pts.map((p, i) => (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0)), all = len.reduce((a, b) => a + b, 0) || 1;
      return animate(way.length ? 1300 : 650, (k) => {
        let d = k * all, i = 1;
        while (i < pts.length - 1 && d > len[i]) d -= len[i++];
        const q = len[i] ? Math.min(1, d / len[i]) : 1, a = pts[i - 1], z = pts[i];
        it.marker.setAttribute('transform', 'translate(' + (a[0] + (z[0] - a[0]) * q) + ' ' + (a[1] + (z[1] - a[1]) * q) + ')');
      });
    }
    const THE = { food: 'my food', message: 'the message', sound: 'the sound', blood: 'my blood', air: 'the air', light: 'the light' };
    // The parts that glow to choose from: the next one, and others that it has not been to.
    function offer(it) {
      G.layer('glows').innerHTML = '';
      if (it.done >= it.path.length) return;
      it.target = it.path[it.done];
      const here = it.path[it.done - 1];   // (blood comes back to where it began, so the last time a part comes is what counts)
      it.choices = it.path.concat(it.spec.others || []).filter((id, k, all) => all.indexOf(id) === k && id !== here && (it.path.indexOf(id) < 0 || it.path.lastIndexOf(id) >= it.done));
      if (it.spec.n) {
        it.choices = shuffle([it.target].concat(shuffle(it.choices.filter((x) => x !== it.target)).slice(0, it.spec.n - 1)));
        it.choices.forEach((id) => G.glow(id, 'choice'));
      }
    }
    const follow = {
      make(it) { it.path = it.spec.path; it.thing = it.spec.thing || 'food'; it.done = 1; it.now = 0; it.target = it.path[1]; it.choices = it.path; return it; },
      show(it) {
        putMarker(it, it.path[0]);
        offer(it);
        if (it.spec.ask) return { text: it.spec.ask };
        const t = 'Where does ' + THE[it.thing] + ' go next?';
        return { text: t + ' Tap each part.', voice: [t, 'Tap each part.'] };
      },
      async step(it) {
        const id = it.target;
        G.layer('glows').innerHTML = '';
        G.glow(id, 'found');
        it.busy = true; it.done++; it.now = 0;
        $('tip').textContent = cap(AT.word(id)) + '.';
        if (!S.demo) G.pacing.progress();
        await moveMarker(it, id);
        if (G.current() !== it) return false;
        it.busy = false;
        if (it.done >= it.path.length) return true;
        offer(it);
        return false;
      },
      tap(it, p) {
        if (it.busy) return;
        const id = G.choiceAt(it, p);
        if (!id || !G.canTap('p' + id)) return;
        G.evidence(it, it.target, id === it.target);
        if (id === it.target) { G.sound('tick'); follow.step(it).then((end) => { if (end) G.right(); }); return; }
        G.miss('next: ' + id, 'p' + id);
        const g = G.glowFor(id) || G.glow(id, 'choice');
        g.setAttribute('class', 'glow greyed' + (it.spec.n ? '' : ' fade'));
        it.now++;
        follow.help(it, it.now);
      },
      help(it, m) {
        const from = AT.phrase(it.path[it.done - 1]);
        if (m === 1) G.tip(it.spec.hint || 'Which part comes after ' + from + '?');
        else if (m === 2) { const g = G.glowFor(it.target) || G.glow(it.target, 'choice'); g.setAttribute('class', 'glow hint'); G.tip('Look at the part that glows.'); }
        else { S.support = 'assisted'; follow.step(it).then((end) => { if (end) G.right(); }); }
      },
      async demo(it, o) {
        while (it.done < it.path.length) {
          await o.tap(() => G.screenAt(it.target));
          await follow.step(it); o.bead();
          await o.wait(400);
        }
      },
    };

    /* ======================================================================
       MIXED-UP BODY
       ====================================================================== */
    // One of each pair (the viewer's right) is enough to carry; both rib sides are one piece.
    const ONE = { thighBone: 1, upperArmBone: 1, forearmBones: 1, handBones: 1, shinBones: 1, footBones: 1, kneecap: 1 };
    const DRAWN = { upperArmBone: ['humerus'], forearmBones: ['forearm'], thighBone: ['femur'], kneecap: ['patella'], shinBones: ['tibia', 'fibula'], skull: ['skull', 'jaw'] };
    function boneEls(id) {
      const out = [];
      (DRAWN[id] || [id]).forEach((o) => G.svgEl().querySelectorAll('[data-organ="' + o + '"]').forEach((g) => {
        const h = ONE[id] ? [...g.querySelectorAll('[data-half="1"]')] : [];
        (h.length ? h : [g]).forEach((x) => out.push(x));
      }));
      return out;
    }
    const mixed = {
      make(it) {
        it.view = 'skeleton';
        const ids = G.prioritise(it, it.spec.pool).slice(0, it.spec.n);
        if (ids.join() === S.lastMix) ids.push(ids.shift());
        S.lastMix = ids.join();
        it.pieces = ids.map((id) => { const q = A.piece(id, ONE[id]); return { id, q, home: [q.box[0] + q.box[2] / 2, q.box[1] + q.box[3] / 2] }; });
        // each one sits where the next one lives
        it.pieces.forEach((p, i) => { p.at = it.pieces[(i + 1) % ids.length].home.slice(); });
        it.placed = 0;
        return it;
      },
      show(it) {
        const NS = 'http://www.w3.org/2000/svg', marks = G.layer('marks');
        it.pieces.forEach((p) => {
          boneEls(p.id).forEach((e) => { e.style.opacity = 0.14; });
          const g = document.createElementNS(NS, 'g');
          g.setAttribute('class', 'mix-piece'); g.dataset.part = p.id;
          const w = p.q.w, h = p.q.h;
          g.innerHTML = '<rect x="' + (-w / 2 - 8) + '" y="' + (-h / 2 - 8) + '" width="' + (w + 16) + '" height="' + (h + 16) + '" rx="14" class="mix-hit"/>' +
            p.q.svg.replace('<svg ', '<svg x="' + -w / 2 + '" y="' + -h / 2 + '" width="' + w + '" height="' + h + '" ');
          p.g = g; marks.appendChild(g);
          mixed.set(p, p.at);
          mixed.grab(it, p);
        });
        // the smallest on top, so none hides under another
        it.pieces.slice().sort((a, b) => b.q.w * b.q.h - a.q.w * a.q.h).forEach((p) => marks.appendChild(p.g));
        // The next tap can land on the bone currently covering this one's home.
        G.svgEl().addEventListener('pointerdown', e => {
          const p = it.selected;
          if (!p || S.paused || S.solved || S.demo) return;
          const q = G.svgPoint(e);
          const hit = mixed.destination(it, p, [q.x, q.y]);
          p.g.classList.remove('is-held'); it.selected = null;
          if (!hit) return;
          e.stopImmediatePropagation();
          mixed.place(it, p, hit);
        }, true);
        return { text: 'My bones are mixed up! Put each one back.', voice: ['My bones are mixed up!', 'Put each one back.'] };
      },
      destination(it, p, xy) {
        const scale = G.svgEl().getScreenCTM().a;
        const points = it.pieces.map(o => ({ id: o.id, distance: Math.hypot(o.home[0] - xy[0], o.home[1] - xy[1]) * scale }));
        return BodyPractice.destination(points, p.id, 46, 20);
      },
      place(it, p, hit) {
        if (hit === p.id && G.canTap('m' + p.id)) { G.evidence(it, p.id, true); mixed.home(it, p); return; }
        mixed.glide(p, p.at);
        const other = it.pieces.find(o => o !== p && o.id === hit);
        if (!other || other.home[0] === p.at[0] && other.home[1] === p.at[1] || !G.canTap('m' + other.id)) return;
        G.evidence(it, p.id, false);
        G.miss(p.id + ' at ' + other.id, 'm' + other.id);
        p.miss = (p.miss || 0) + 1; it.stuck = p;
        mixed.help(it, p.miss);
      },
      set(p, xy) { p.xy = xy; p.g.setAttribute('transform', 'translate(' + xy[0] + ' ' + xy[1] + ')'); },
      glide(p, to, ms) { const a = p.xy; return animate(ms || 420, (k) => mixed.set(p, [a[0] + (to[0] - a[0]) * k, a[1] + (to[1] - a[1]) * k])); },
      grab(it, p) {
        let d = null;
        p.g.addEventListener('pointerdown', (e) => {
          if (S.paused || S.solved || S.demo || p.done) return;
          e.stopPropagation(); e.preventDefault();
          const q = G.svgPoint(e);
          d = { id: e.pointerId, dx: q.x - p.xy[0], dy: q.y - p.xy[1], moved: 0 };
          if (p.g.nextSibling) p.g.parentNode.appendChild(p.g);   // to the top first: moving it in the page lets go of the pointer
          p.g.setPointerCapture(e.pointerId); p.g.classList.add('is-held');
        });
        p.g.addEventListener('pointermove', (e) => {
          if (!d || e.pointerId !== d.id) return;
          const q = G.svgPoint(e), to = [q.x - d.dx, q.y - d.dy];
          d.moved = Math.max(d.moved, Math.hypot(to[0] - p.at[0], to[1] - p.at[1]));
          mixed.set(p, to);
        });
        const end = (e) => {
          if (!d || e.pointerId !== d.id) return;
          const moved = d.moved; d = null;
          p.g.classList.remove('is-held');
          if (e.type === 'pointercancel') { mixed.glide(p, p.at); return; }
          if (moved < 12 / G.svgEl().getScreenCTM().a) {
            mixed.set(p, p.at);
            it.selected = p; p.g.classList.add('is-held');
            $('tip').textContent = 'Tap where it goes.';
            return;
          }
          mixed.place(it, p, mixed.destination(it, p, p.xy));
        };
        p.g.addEventListener('pointerup', end);
        p.g.addEventListener('pointercancel', end);
      },
      async home(it, p) {
        p.done = true;
        const g = G.glowFor(p.id); if (g) g.remove();
        await mixed.glide(p, p.home, 260);
        if (G.current() !== it) return;
        boneEls(p.id).forEach((e) => { e.style.opacity = ''; });
        p.g.remove();
        if (!S.demo) { G.sound('tick'); $('tip').textContent = cap(AT.word(p.id)) + '.'; }
        if (++it.placed === it.pieces.length && !S.demo) G.right();
      },
      help(it, m) {
        const p = it.stuck || it.pieces.find((q) => !q.done);
        if (m === 1) G.tip(AT.whereIn(p.id, 'skeleton'));
        else if (m === 2) { const g = G.glow(p.id, 'hint', ONE[p.id] ? 'left' : ''); if (g) g.setAttribute('class', 'glow hint'); G.tip('Look at the place that glows.'); }
        else { S.support = 'assisted'; mixed.home(it, p); }
      },
      async demo(it, o, lines) {
        await o.say(lines[1]);
        const on = (xy) => () => { const m = G.svgEl().getScreenCTM(); return [xy[0] * m.a + m.e, xy[1] * m.d + m.f]; };
        for (const p of it.pieces) {
          await o.tap(on(p.at));
          coach.holdFinger(true);
          await o.go(on(p.home), 1000, (x, y) => { const m = G.svgEl().getScreenCTM(); mixed.set(p, [(x - m.e) / m.a, (y - m.f) / m.d]); });
          coach.holdFinger(false);
          await mixed.home(it, p); o.bead();
          await o.wait(400);
        }
      },
    };

    /* ======================================================================
       WHO AM I?
       ====================================================================== */
    function clue(it) {
      if (it.shown >= it.q.clues.length) return false;
      it.shown++;
      const c = it.q.clues[it.shown - 1];
      G.fig().querySelector('.who-clues').insertAdjacentHTML('beforeend', '<li>' + esc(c) + '</li>');
      const b = G.fig().querySelector('.who-more'); if (b) b.hidden = it.shown >= it.q.clues.length;
      return c;
    }
    const who = {
      make(it) {
        const list = bankOf('CLUES', it), q = it.q = another(it, list, (x) => x.a);
        it.target = q.a; it.shown = 0;
        const rest = q.not ? q.not : list.map((x) => x.a).filter((a) => a !== q.a);
        it.options = shuffle([q.a].concat(shuffle(rest).slice(0, (it.spec.n || 3) - 1)));
        return it;
      },
      draw(it) {
        G.fig().className = 'is-mats';
        G.fig().innerHTML = '<div class="who"><div class="who-card"><span class="who-q">?</span></div><div class="who-side"><ul class="who-clues"></ul><button type="button" class="topic-btn who-more">Another clue</button></div></div>';
      },
      show(it) {
        const first = clue(it);
        G.fig().querySelector('.who-more').addEventListener('click', () => {
          if (S.paused || S.solved || S.demo) return;
          const c = clue(it);
          if (c) { S.support = 'prompted'; coach.guard?.noteHint(); G.pacing.feedback(c); }
        });
        it.options.forEach((id) => G.addCard({ word: AT.word(id), pic: pic(id), id, onTap: () => G.answerCard(id === it.target, id) }));
        return { text: 'Who am I?', voice: ['Who am I?', first], options: G.said(it.options) };
      },
      done(it) {
        const c = G.fig().querySelector('.who-card');
        if (c) { c.classList.add('is-open'); c.innerHTML = pic(it.target); }
      },
      said: (it) => (AT.plural(it.target) || AT.BY[it.target].plural ? 'We are the ' : 'I am the ') + AT.word(it.target) + '.',
      help(it, m) {
        const c = m < 3 && clue(it);
        if (c) { G.tip('Here is another clue.', c); return; }
        S.support = 'assisted';
        const b = G.cardFor(it.target); b.classList.add('is-hint'); G.tip('Look at the one that glows.');
      },
      async demo(it, o, lines) {
        await o.say(it.q.clues[0]);
        let c; while ((c = clue(it))) await o.say(c);
        o.bead();
        const b = G.cardFor(it.target);
        await o.go(b); await o.say(lines[1]); await o.press();
        b.classList.add('is-right'); who.done(it); o.bead();
        await o.wait(700);
      },
    };

    /* ======================================================================
       BE THE BRAIN
       ====================================================================== */
    const ORDERS = [
      { say: 'I want to wave.', part: 'hand', pose: 'wave', then: 'Hello!' },
      { say: 'I want to bite an apple.', part: 'mouth', pose: 'mouth', then: 'Crunch!' },
      { say: 'I want to shut my eyes.', part: 'eye', then: 'My eyelids close.' },
      { say: 'I want to bend my arm.', part: 'arm', pose: 'nose', then: 'My arm bends.' },
      { say: 'I want to squeeze my tummy.', part: 'tummy', then: 'My tummy muscles pull.' },
    ];
    const brain = {
      make(it) {
        it.view = 'signals'; it.thing = 'message';
        it.q = another(it, ORDERS, (x) => x.part);
        // the arm and its hand are never offered together
        const limb = it.q.part === 'arm' || it.q.part === 'hand' ? it.q.part : pick(['arm', 'hand']);
        const others = ORDERS.map((o) => o.part).filter((p) => p !== it.q.part && (p === limb || (p !== 'arm' && p !== 'hand')));
        it.parts = [it.q.part].concat(shuffle(others).slice(0, (it.spec.n || 3) - 1));
        it.phase = 0; it.now = 0; it.target = 'brain'; it.choices = ['brain'];
        return it;
      },
      show(it) {
        G.glow('brain', 'choice');
        const t = '\u201C' + it.q.say + '\u201D Tap my brain.';
        return { text: t, voice: [it.q.say, 'Tap my brain.'] };
      },
      wake(it) {
        it.phase = 1; it.now = 0; it.target = it.q.part; it.choices = shuffle(it.parts);
        G.layer('glows').innerHTML = '';
        putMarker(it, 'brain');
        it.choices.forEach((id) => G.glow(id, 'choice'));
        const t = '\u201C' + it.q.say + '\u201D Where does the message go?';
        G.setPrompt(t); if (!S.demo) G.pacing.phase([it.q.say, 'Where does the message go?']);
      },
      async send(it) {
        it.busy = true;
        G.layer('glows').innerHTML = '';
        for (const id of ['neck'].concat(it.q.part === 'hand' ? ['arm'] : []).concat(it.q.part)) if (it.q.part !== 'eye' && it.q.part !== 'mouth' || id === it.q.part) await moveMarker(it, id);
        if (G.current() !== it) return;
        const svg = G.svgEl();
        if (it.q.pose && (window.BodyPoses || {}).front && BodyPoses.front[it.q.pose]) {
          const tmp = document.createElement('div'); tmp.innerHTML = A.svg('signals', { tone: 0, pose: it.q.pose });
          svg.innerHTML = tmp.firstElementChild.innerHTML;
        } else G.glow(it.q.part, 'found');
        it.busy = false;
      },
      tap(it, p) {
        if (it.busy) return;
        const id = G.choiceAt(it, p);
        if (!id || !G.canTap('p' + id)) return;
        if (id === it.target) {
          G.sound('tick');
          if (!it.phase) brain.wake(it); else brain.send(it).then(() => { if (G.current() === it) G.right(); });
          return;
        }
        G.miss('sent to ' + id, 'p' + id);
        const g = G.glowFor(id); if (g) g.setAttribute('class', 'glow greyed');
        brain.help(it, ++it.now);
      },
      said: (it) => it.q.then,
      help(it, m) {
        if (m === 1) G.tip('Which part has to move?', [it.q.say, 'Which part has to move?']);
        else if (m === 2) { const g = G.glowFor(it.target); if (g) g.setAttribute('class', 'glow hint'); G.tip('Look at the part that glows.'); }
        else { S.support = 'assisted'; brain.send(it).then(() => { if (G.current() === it) G.right(); }); }
      },
      async demo(it, o, lines) {
        await o.tap(() => G.screenAt('brain'));
        brain.wake(it); o.bead();
        await o.say(lines[1]);
        await o.tap(() => G.screenAt(it.target));
        await brain.send(it); o.bead();
        await o.say(it.q.then);
      },
    };

    /* ======================================================================
       FEED THE BODY
       ====================================================================== */
    const MEALS = [
      { food: 'apple', ask: 'Bite the apple. Tap the teeth that cut.', teeth: 'incisor' },
      { food: 'meat', ask: 'This meat is chewy. Tap the teeth that tear.', teeth: 'canine' },
      { food: 'nuts', ask: 'These nuts are hard. Tap the teeth that grind.', teeth: 'molar' },
    ];
    const GUT = ['mouth', 'oesophagus', 'stomach', 'smallIntestine', 'largeIntestine'];
    const feed = {
      make(it) {
        it.q = another(it, MEALS, (x) => x.food);
        it.view = 'teeth'; it.phase = 0; it.now = 0; it.target = it.q.teeth; it.choices = ['incisor', 'canine', 'molar'];
        it.thing = 'food';
        return it;
      },
      show(it) {
        it.choices.forEach((id) => G.glow(id, 'choice'));
        return { text: it.q.ask, pic: pic(it.q.food) };
      },
      down(it) {      // chewed: now the inside of the body, and the food in the mouth
        it.phase = 1; it.now = 0; it.view = 'inside'; it.path = GUT; it.done = 1;
        G.redraw(it);
        putMarker(it, 'mouth');
        offer(it);
        G.setPrompt('Now move my food. Where does it go next?');
        if (!S.demo) G.pacing.phase(['Now move my food.', 'Where does it go next?']);
      },
      tap(it, p) {
        if (it.phase) { follow.tap(it, p); return; }
        if (it.busy) return;
        const id = G.choiceAt(it, p);
        if (!id || !G.canTap('p' + id)) return;
        G.evidence(it, it.target, id === it.target);
        if (id === it.target) { feed.chew(it); return; }
        G.miss('teeth: ' + id, 'p' + id);
        const g = G.glowFor(id); if (g) g.setAttribute('class', 'glow greyed');
        feed.help(it, ++it.now);
      },
      async chew(it) {
        it.busy = true;
        G.sound('tick');
        const g = G.glowFor(it.target); if (g) g.setAttribute('class', 'glow found nudge');
        await wait(900);
        it.busy = false;
        if (G.current() === it) feed.down(it);
      },
      help(it, m) {
        if (it.phase) { follow.help(it, m); return; }
        if (m === 1) G.tip(AT.whereIn(it.target, 'teeth'));
        else if (m === 2) { const g = G.glowFor(it.target); if (g) g.setAttribute('class', 'glow hint'); G.tip('Look at the teeth that glow.'); }
        else { S.support = 'assisted'; feed.chew(it); }
      },
      said: () => 'What I don\u2019t use leaves when I go to the toilet.',
      async demo(it, o, lines) {
        await o.tap(() => G.screenAt(it.target));
        await feed.chew(it); o.bead();
        await o.say(lines[1]);
        await follow.demo(it, o);
      },
    };

    /* ======================================================================
       MEND THE PAPER PERSON (Year 2, mend.js)
       ====================================================================== */
    const MENDCLUE = { arm: 'Arms go at my shoulders.', leg: 'Legs go under my body.', hand: 'It has fingers. It goes at the end of an arm.', foot: 'It has toes. It goes at the end of a leg.' };
    const MENDASK = { 4: 'Put my arms and legs on.', 8: 'Put me together.' };
    const mend = {
      make(it) {
        it.kinds = it.spec.kinds; it.view = it.spec.view || 'mendMe';
        // left and right are mixed up on the mats, so the side of the page never gives it away
        it.pieces = it.kinds.flatMap((k) => { const s = shuffle(['R', 'L']); return [{ id: k + 'R', mat: s[0] }, { id: k + 'L', mat: s[1] }]; });
        it.placed = 0; it.now = {};
        return it;
      },
      show(it) {
        const M = it.M = BodyPerson.of(G.fig()), ids = it.pieces.map((p) => p.id);
        if (!it.kinds.includes('hand')) M.whole();
        M.off(ids);
        it.pieces.forEach((p) => { p.at = M.lie(p.id, p.mat); p.L = M.loose(p.id, p.at.slice()); mend.grab(it, p); });
        M.rings();
        // tap a piece, then tap where it goes
        G.svgEl().addEventListener('pointerdown', (e) => {
          const p = it.selected;
          if (!p || S.paused || S.solved || S.demo) return;
          const q = G.svgPoint(e), hit = mend.slotAt(it, p, [q.x, q.y]);
          p.L.el.classList.remove('is-held'); it.selected = null;
          if (!hit) return;
          e.stopImmediatePropagation(); mend.place(it, p, hit);
        }, true);
        const ask = it.kinds[0] === 'hand' ? 'Put my hands and feet on.' : MENDASK[it.pieces.length];
        return { text: ask, voice: ask };
      },
      open: (it) => Object.keys(it.M.SLOTS).filter((id) => !it.M.isOn(id)),
      // the place nearest to a tap, or to a piece that was let go (p.L.xy), if it is near enough
      slotAt(it, p, at) {
        const M = it.M, scale = G.svgEl().getScreenCTM().a, kind = M.SLOTS[p.id].kind, mid = M.middle(p.id), j = M.joint(p.id), xy = p.L.xy;
        const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) * scale;
        const list = mend.open(it).map((id) => {
          const same = M.SLOTS[id].kind === kind;
          const d = at ? Math.min(far(at, M.joint(id)), same ? far(at, M.middle(id)) : 1e9) : Math.min(far([j[0] + xy[0], j[1] + xy[1]], M.joint(id)), far([mid[0] + xy[0], mid[1] + xy[1]], same ? M.middle(id) : M.joint(id)));
          return { id, same, d: same ? d - 14 : d };
        }).sort((a, b) => a.d - b.d);
        return list[0] && list[0].d < (list[0].same ? 74 : 44) ? list[0].id : '';
      },
      place(it, p, hit) {
        const M = it.M, slot = M.SLOTS[hit], kind = M.SLOTS[p.id].kind;
        if (slot.kind === kind) {
          if (slot.needs && !M.isOn(slot.needs)) { mend.glide(p, p.at); G.tip(slot.needs.slice(0, 3) === 'arm' ? 'My arm goes on first.' : 'My leg goes on first.'); return; }   // too early is not wrong
          if (G.canTap('m' + hit)) { G.evidence(it, kind, true); mend.home(it, p, hit); } else mend.glide(p, p.at);
          return;
        }
        mend.glide(p, p.at);
        if ((slot.needs && !M.isOn(slot.needs)) || !G.canTap('m' + hit)) return;
        G.evidence(it, kind, false); G.miss(kind + ' at ' + slot.kind, 'm' + hit);
        it.now[kind] = (it.now[kind] || 0) + 1; it.stuck = p;
        mend.help(it, it.now[kind]);
      },
      glide(p, to, ms) { const a = p.L.xy; return animate(ms || 420, (k) => p.L.put([a[0] + (to[0] - a[0]) * k, a[1] + (to[1] - a[1]) * k])); },
      grab(it, p) {
        let d = null; const e = p.L.el, held = (on) => e.classList.toggle('is-held', on);
        e.addEventListener('pointerdown', (ev) => {
          if (S.paused || S.solved || S.demo || p.done) return;
          ev.stopPropagation(); ev.preventDefault();
          const q = G.svgPoint(ev); d = { id: ev.pointerId, dx: q.x - p.L.xy[0], dy: q.y - p.L.xy[1], moved: 0 };
          if (e.nextSibling) e.parentNode.appendChild(e);
          e.setPointerCapture(ev.pointerId); held(true); BodyFeel.press();
        });
        e.addEventListener('pointermove', (ev) => {
          if (!d || ev.pointerId !== d.id) return;
          const q = G.svgPoint(ev), to = [q.x - d.dx, q.y - d.dy];
          d.moved = Math.max(d.moved, Math.hypot(to[0] - p.at[0], to[1] - p.at[1])); p.L.put(to);
        });
        const end = (ev) => {
          if (!d || ev.pointerId !== d.id) return;
          const moved = d.moved; d = null; held(false);
          if (ev.type === 'pointercancel') { mend.glide(p, p.at); return; }
          if (moved < 12 / G.svgEl().getScreenCTM().a) { p.L.put(p.at); it.selected = p; held(true); $('tip').textContent = 'Tap where it goes.'; return; }
          const hit = mend.slotAt(it, p); if (hit) mend.place(it, p, hit); else mend.glide(p, p.at);
        };
        e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end);
      },
      async home(it, p, hit) {
        p.done = true;
        const M = it.M, a = M.middle(p.id), b = M.middle(hit);
        await mend.glide(p, [b[0] - a[0], b[1] - a[1]], 240);
        if (G.current() !== it) return;
        p.L.gone(); M.on(hit); M.rings();
        it.placed++;
        if (!S.demo) { G.sound('tick'); $('tip').textContent = ''; }
        if (it.placed === it.pieces.length) { if (!S.demo) G.right(); mend.dance(it); return; }
        M.play(hit.slice(0, -1) + 'On' + hit.slice(-1));
      },
      help(it, m) {
        const p = it.stuck && !it.stuck.done ? it.stuck : it.pieces.find((q) => !q.done), kind = it.M.SLOTS[p.id].kind;
        if (m <= 1) { G.tip(MENDCLUE[kind], MENDCLUE[kind].match(/[^.]+\./g).map((x) => x.trim())); return; }
        if (m === 2) { it.M.rings(kind); G.tip('Look at the ring that glows.'); return; }
        const hit = mend.open(it).find((id) => it.M.SLOTS[id].kind === kind && (!it.M.SLOTS[id].needs || it.M.isOn(it.M.SLOTS[id].needs)));
        if (hit) { S.support = 'assisted'; mend.home(it, p, hit); } else G.tip(MENDCLUE[kind]);
      },
      // all of me is on: I dance, and any hand or foot he pulls dances with him
      dance(it) {
        const M = it.M, svg = G.svgEl(); let d = null; M.play('dance');
        if (S.demo) return;
        const near = (q) => ['handR', 'handL', 'footR', 'footL'].map((n) => { const x = M.point(n); return [Math.hypot(x[0] - q.x, x[1] - q.y), n]; }).sort((a, b) => a[0] - b[0])[0];
        svg.addEventListener('pointerdown', (e) => { const q = G.svgPoint(e), n = near(q); if (G.current() !== it || n[0] > 90 * M.size) return; d = { id: e.pointerId, n: n[1], x: q.x, y: q.y }; it.held = true; svg.setPointerCapture(e.pointerId); });
        svg.addEventListener('pointermove', (e) => {
          if (!d || e.pointerId !== d.id) return;
          const q = G.svgPoint(e), s = d.n.endsWith('R') ? 1 : -1, v = Math.max(-1, Math.min(1, (d.n.startsWith('hand') ? (d.y - q.y) / (260 * M.size) : s * (d.x - q.x) / (130 * M.size)) * s));
          M.set(BodyPerson.PULLS.dance.set(v));
        });
        const up = (e) => { if (!d || e.pointerId !== d.id) return; d = null; M.play('dance').then(() => { if (!d) it.held = false; }); };
        svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      },
      said: () => 'I am ready. Pull my hand, and I dance!',
      async demo(it, o) {
        const M = it.M, on = (xy) => () => { const m = G.svgEl().getScreenCTM(); return [xy[0] * m.a + m.e, xy[1] * m.d + m.f]; };
        for (const p of it.pieces) {
          const a = M.middle(p.id);
          await o.tap(on([a[0] + p.at[0], a[1] + p.at[1]])); coach.holdFinger(true);
          await o.go(on(a), 900, (x, y) => { const m = G.svgEl().getScreenCTM(); p.L.put([(x - m.e) / m.a - a[0], (y - m.f) / m.d - a[1]]); });
          coach.holdFinger(false); await mend.home(it, p, p.id); o.bead(); await o.wait(350);
        }
      },
    };

    /* ======================================================================
       PULL THE YEARS (Year 2, grow.js): he stops the ribbon where the person is a child
       ====================================================================== */
    const years = {
      make(it) { it.start = it.spec.from ? pick(it.spec.from) : 0; it.view = it.start ? 'growAdult' : 'growBaby'; it.target = 'child'; it.now = 0; return it; },
      show(it) {
        const Q = it.Q = BodyPerson.of(G.fig()), svg = G.svgEl(), knob = Q.knob(); let d = null;
        const judge = () => { if (Math.abs(Q.a.years - it.start) > 0.6) years.stop(it); };
        const to = (e) => Q.yearAt(G.svgPoint(e).x + (d ? d.dx : 0));
        svg.addEventListener('pointerdown', (e) => {
          if (S.paused || S.solved || S.demo || it.busy || d) return;
          const q = G.svgPoint(e); if (!Q.near(q.x, q.y)) return;
          e.preventDefault(); d = { id: e.pointerId, x: q.x, dx: Q.knobX() - q.x, moved: false }; svg.setPointerCapture(e.pointerId); BodyFeel.press();
        });
        svg.addEventListener('pointermove', (e) => { if (!d || e.pointerId !== d.id) return; if (Math.abs(G.svgPoint(e).x - d.x) > 8) d.moved = true; if (d.moved) Q.set({ years: to(e) }); });
        const up = (e) => {
          if (!d || e.pointerId !== d.id) return;
          const was = d; d = null; if (e.type === 'pointercancel') return;
          if (was.moved) { judge(); return; }
          d = null; it.busy = true; Q.to({ years: Q.yearAt(was.x) }, 900).then(() => { it.busy = false; if (G.current() === it) judge(); });   // a tap on the ribbon goes there
        };
        svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
        knob.setAttribute('tabindex', 0); knob.setAttribute('role', 'slider'); knob.setAttribute('aria-label', 'years');
        knob.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (S.paused || S.solved || S.demo) return; if (k) { e.preventDefault(); Q.set({ years: Math.max(0, Math.min(20, Q.a.years + k)) }); } else if (e.key === 'Enter') judge(); });
        return { text: 'Pull the years until I am a child.', voice: 'Pull the years until I am a child.' };
      },
      stop(it) {
        const y = it.Q.a.years;
        if (y >= 4 && y < 13) { if (G.canTap('y' + Math.round(y))) { G.evidence(it, 'child', true); it.Q.base = { years: 8 }; it.Q.to({ years: 8 }, 500); G.right(); } return; }
        if (!G.canTap('y' + (y < 4 ? 'soon' : 'far') + Math.round(y))) return;
        G.evidence(it, 'child', false); G.miss('stopped at ' + Math.round(y), 'y' + Math.round(y)); it.start = y;
        years.help(it, ++it.now);
      },
      help(it, m) {
        const y = it.Q.a.years, line = y < 2 ? 'I am still a baby. Pull on.' : y < 4 ? 'I am still very little. Pull on.' : y < 17 ? 'I am nearly an adult. Go back a little.' : 'Now I am an adult. Go back a little.';
        if (m >= 2) it.Q.set({ zone: 1 });
        if (m >= 3) { S.support = 'assisted'; it.busy = true; it.Q.to({ years: 8 }, 1300).then(() => { it.busy = false; if (G.current() === it) { it.Q.base = { years: 8, zone: 1 }; G.right(); } }); return; }
        G.tip(line, line.match(/[^.]+\./g).map((x) => x.trim()));
      },
      said: () => 'Now I am a child.',
      async demo(it, o) {
        const Q = it.Q, at = (y) => () => { const m = G.svgEl().getScreenCTM(); return [Q.xAt(y) * m.a + m.e, Q.knobY * m.d + m.f]; };
        await o.tap(at(it.start)); coach.holdFinger(true);
        await o.go(at(8), 1600, (x) => { const m = G.svgEl().getScreenCTM(); Q.set({ years: Q.yearAt((x - m.e) / m.a) }); });
        coach.holdFinger(false); o.bead(); await o.wait(800);
      },
    };

    /* ======================================================================
       MAKE A PLATE (Year 3, plate.js): any food that fills an empty jar goes on; done when all three jars are full
       ====================================================================== */
    const plate = {
      make(it) { it.view = 'plateEmpty'; it.foods = shuffle(it.spec.foods); it.on = []; return it; },
      empty: (it) => BodyPlate.JARS.filter((j) => !it.on.some((f) => BodyPlate.JOB[f] === j)),
      show(it) {
        it.P = BodyPerson.of(G.fig());
        it.foods.forEach((id) => G.addCard({ word: AT.BY[id] ? AT.word(id) : (G.CH.OPTS[id] || { word: id }).word, pic: pic(id), id, onTap: () => plate.pick(it, id) }));
        return { text: 'Make a plate that fills all three jars.' };
      },
      pick(it, id) {
        if (it.busy || it.on.includes(id)) return;
        if (!plate.empty(it).includes(BodyPlate.JOB[id])) { G.miss('plate: ' + id, 'c' + id); G.wobble(G.cardFor(id)); plate.help(it, S.misses); return; }   // that jar is full already
        return plate.add(it, id);
      },
      async add(it, id) {
        const b = G.cardFor(id); it.on.push(id); it.busy = true; b.classList.add('is-used'); b.disabled = true;
        if (!S.demo) { G.sound('tick'); $('tip').textContent = ''; }
        it.P.play('add-' + id); await wait(G.motionOK() ? 1500 : 500);
        it.busy = false; if (G.current() === it && !S.demo && !plate.empty(it).length) G.right();
      },
      help(it, m) {
        const j = plate.empty(it)[0], fits = it.foods.find((f) => BodyPlate.JOB[f] === j), line = it.spec.tips[j];
        if (m <= 1) { G.tip(line, line.match(/[^.?]+[.?]/g).map((x) => x.trim())); return; }
        if (m === 2) { G.cardFor(fits).classList.add('is-hint'); G.tip('Look at the one that glows.'); return; }
        S.support = 'assisted'; plate.add(it, fits);
      },
      said: () => 'Now my body has what it needs.',
      async demo(it, o) {
        for (const j of BodyPlate.JARS) { const f = it.foods.find((x) => BodyPlate.JOB[x] === j); await o.tap(G.cardFor(f)); await plate.add(it, f); o.bead(); await o.wait(300); }
      },
    };

    return { plate, sort, gap, press, cause, slide, follow, mixed, who, brain, feed, mend, years };
  }
})();
