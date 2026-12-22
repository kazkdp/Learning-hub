/* UK Coins & Shopping – the game (window.coinsGame for tests).
   The ladder (kit/ladder.js) decides what comes next; the coach (kit/coach.js) does the cards, the Watch-me banner,
   the pretend finger and the 👪 panel. Here: how each kind of puzzle looks, how it is answered, and the help.

   Every kind has three things:
     DRAW[kind](it)      fills the paper mat (#scene) and the hand tray (#tray)
     solve(it)           the taps that solve it: the demo's finger and "done for you" both use them
     AID[kind](it)       the picture that helps after a second miss
   Everything he can tap carries data-act; act() is the one place a tap is answered. */
(function () {
  'use strict';
  const CD = window.CoinsData, A = window.CoinArt, $ = (id) => document.getElementById(id);
  const fm = CD.formatMoney, sum = CD.sum;
  const scene = $('scene'), tray = $('tray');
  const STAGES = [null].concat(CD.STAGES.map((s) => Object.assign({ line: s.intro }, s)));
  const TOP = CD.STAGES.length;
  let ladder;
  const S = { started: false, plan: null, it: null, put: [], picked: [], done: 0, misses: 0, solved: true, paused: true, demo: false, busy: false, support: 'none', bought: [], last: '', timer: 0, idle: 0, token: 0 };

  const coach = window.Coach.create({
    ladder: () => ladder, stages: STAGES, top: TOP,
    words: { items: 'coin puzzles', expert: 'UK Coins & Shopping expert', expertLine: 'You can count it, pay it, and look after it.' },
    shell: '.app-shell', voice: { rate: 0.92, pitch: 1.05 },
    onPause: () => { S.paused = true; stopIdle(); },
    onStart: () => { S.started = true; coach.hideAllCards(); next(); },
    onTurn: () => { turnOff(); next(); },
    onKeepGoing: () => { coach.hideAllCards(); S.bought = []; next(); },
    canNext: () => S.solved && !S.paused && !coach.demo.running,
    onNext: () => { clearTimeout(S.timer); next(); },
    onRestart: () => { if (S.started) { coach.stopDemo(); coach.hideAllCards(); turnOff(); next(); } },
    onShowHow: (n) => { S.started = true; watch({ card: 'again', stage: n, step: 0, replay: true }); },
    onStopDemo: () => { document.body.classList.remove('is-watching'); }
  });
  ladder = window.Ladder.create({ stages: CD.STAGES, words: { item: 'coin puzzle', items: 'coin puzzles', expert: 'UK Coins & Shopping expert' } });

  /* ---------- small helpers ---------- */
  const calm = () => document.documentElement.getAttribute('data-calm') === '1' || document.body.getAttribute('data-calm') === 'true' ||
    (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const tip = (t, quiet) => { $('tip').textContent = t || ''; if (t && !quiet) coach.say(t); };
  let ac = null;
  function clink(f) {                                     // a soft coin sound
    if (!coach.soundsOn()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      [[f || 2100, 0.05], [(f || 2100) * 1.51, 0.025]].forEach(([hz, vol]) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
        o.type = 'sine'; o.frequency.value = hz;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.35);
      });
    } catch (e) { /* no sound: carry on */ }
  }
  /* A copy of `from` glides to `to` (paper lifted and put down). */
  function glide(from, to, ms) {
    if (!from || !to || calm() || !from.animate) return Promise.resolve();
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    if (!a.width || !b.width) return Promise.resolve();
    const g = from.cloneNode(true);
    g.removeAttribute('data-act'); g.removeAttribute('id');
    Object.assign(g.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', margin: 0, zIndex: 400, pointerEvents: 'none' });
    document.body.appendChild(g);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    return g.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 26}px) scale(1.08)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(${Math.min(b.width / a.width, b.height / a.height)})` }],
      { duration: ms || 420, easing: 'cubic-bezier(.4,0,.3,1)' }).finished.catch(() => {}).then(() => g.remove());
  }
  const colourOf = (v) => v >= 500 ? 'note' : CD.coinByValue(v).metal;

  /* The money bar: every coin as long as it is worth. o: target (whole length), start (first number), marks (running
     totals), hideLast (its last total is "?"), empty (draw what is still missing) */
  function bar(coins, o) {
    o = Object.assign({ marks: true, from: 0 }, o);
    const total = sum(coins), whole = Math.max(o.target || 0, total);
    let run = o.from, at = 0, shown = 0;
    const segs = coins.map((v, i) => {
      run += v; at += v / whole;
      const share = v / whole, last = i === coins.length - 1;
      const room = at - shown > 0.075 && (last ? !(o.end && at > 0.92) : total / whole - at > 0.075);   // running totals never sit on top of each other
      if (room) shown = at;
      return `<span class="seg ${o.plain ? 'spend' : colourOf(v)}" data-seg="${i}" style="flex:${v} 0 0">${share > 0.075 ? `<b>${fm(v)}</b>` : ''}${o.marks && (room || (last && o.hideLast)) ? `<i>${last && o.hideLast ? '?' : fm(run)}</i>` : ''}</span>`;
    }).join('');
    const gap = whole - total;
    return `<div class="mbar ${o.cls || ''}">${segs}${gap > 0 ? `<span class="seg gap" style="flex:${gap} 0 0"></span>` : ''}${o.start != null ? `<em class="b0">${fm(o.start)}</em>` : ''}${o.end ? `<em class="b1">${o.end}</em>` : ''}</div>`;
  }
  const coinBtn = (v, act, o) => { o = o || {}; return `<button type="button" class="cbtn ${o.cls || ''}" data-act="${act}" data-v="${v}" ${o.drag ? 'data-drag' : ''} ${o.i != null ? `data-i="${o.i}"` : ''} aria-label="${o.label || fm(v)}">${A.coin(v, o.face)}</button>`; };
  const tagChoices = (it) => `<div class="choices">${it.choices.map((v) => `<button type="button" class="ans" data-act="choose" data-v="${v}">${fm(v)}</button>`).join('')}</div>`;
  const thingTag = (item, price, o) => `<div class="buy">${A.thing(item.id)}${A.tag(price, o)}</div>`;
  const checkBtn = (words) => `<button type="button" class="lh-btn lh-btn--primary check" id="checkBtn" data-act="check">${words}</button>`;
  const purse = (it, words) => `<div class="purse"><div class="purse-coins">${it.trayCoins.slice().sort((a, b) => b - a).map((v) => coinBtn(v, 'add', { drag: 1 })).join('')}</div>${checkBtn(words)}</div>`;
  const wants = { pay: 'Pay', next: 'Pay', scale: 'Let go', same: 'Check', pound: 'Check', change: 'Give change' };

  /* ---------- what each kind looks like ---------- */
  const DRAW = {
    match(it) {
      scene.innerHTML = `<div class="holes">${it.holes.map((v) => `<button type="button" class="hole" data-act="hole" data-v="${v}" data-drop aria-label="A place for ${fm(v)}">${A.coin(v)}</button>`).join('')}</div>`;
      tray.innerHTML = `<div class="onecoin">${coinBtn(it.coin, 'held', { drag: 1 })}</div>`;
    },
    find(it) {
      scene.innerHTML = (it.item ? thingTag(it.item, it.price) : '') + `<div class="spread">${it.coins.map((v) => coinBtn(v, 'pick', { face: it.face, label: it.face === 'n' ? fm(v) : 'a coin' })).join('')}</div>`;
      tray.innerHTML = '';
    },
    sort(it) {
      const names = { copper: 'Copper', silver: 'Silver', gold: 'Gold edge', round: 'Round', corners: 'Corners' };
      scene.innerHTML = `<div class="pots">${it.pots.map((p) => `<button type="button" class="pot ${p}" data-act="pot" data-v="${p}" data-drop><span class="potin">${it.coins.slice(0, S.done).filter((c, i) => it.keys[i] === p).map((v) => A.coin(v)).join('')}</span><span class="potname">${names[p]}</span></button>`).join('')}</div>`;
      tray.innerHTML = S.done < it.coins.length ? `<div class="onecoin">${coinBtn(it.coins[S.done], 'held', { drag: 1 })}<span class="queue">${it.coins.slice(S.done + 1).map(() => '<i></i>').join('')}</span></div>` : '';
    },
    scale(it) {
      scene.innerHTML = `<div class="scales" id="scales">${A.scales(0)}<div class="pan left"><span class="panin">${A.coin(it.left)}</span></div><div class="pan right" data-drop><span class="panin" id="mat"></span></div></div>`;
      tray.innerHTML = purse(it, wants.scale);
    },
    more(it) {
      scene.innerHTML = `<div class="spread two">${it.coins.map((v) => `<div class="pairup">${coinBtn(v, 'pick')}<div class="worth" data-worth="${v}"></div></div>`).join('')}</div>`;
      tray.innerHTML = '';
    },
    count(it) {
      scene.innerHTML = `<div class="spread row" id="countRow">${it.coins.map((v, i) => `<span class="still" data-n="${i}">${A.coin(v)}</span>`).join('')}</div>` + (it.help === 2 ? bar(it.order, { hideLast: true, start: 0 }) : '<div class="aid" id="aid"></div>');
      tray.innerHTML = tagChoices(it);
    },
    pay(it) {
      const machine = it.world === 'machine';
      scene.innerHTML = `<div class="counter ${machine ? 'is-machine' : ''}">${machine
        ? `<div class="machine"><div class="mwin">${A.thing(it.item.id, 'forsale')}</div><div class="mprice">${fm(it.price)}</div><div class="mhatch"></div></div>`
        : `<div class="buy">${A.thing(it.item.id, 'forsale')}${A.tag(it.price)}</div>`}
        <div class="matwrap"><div class="mat" id="mat" data-drop></div><div class="aid" id="aid"></div></div>${machine ? '' : `<div class="bagbox">${A.bag}</div>`}</div>`;
      tray.innerHTML = purse(it, wants[it.kind]);
    },
    same(it) {
      scene.innerHTML = `<div class="ways"><div class="way"><span class="still">${it.other.map((v) => A.coin(v)).join('')}</span>${bar(it.other, { marks: false })}</div><div class="way drop" data-drop><span class="mat thin" id="mat"></span><div id="mybar"></div></div></div>`;
      tray.innerHTML = purse(it, wants.same);
    },
    pound(it) {
      scene.innerHTML = `<div class="ways"><div class="way"><span class="still">${A.coin(100)}</span>${bar([100], { marks: false })}</div><div class="way drop" data-drop><span class="mat thin" id="mat"></span><div id="mybar"></div></div></div>`;
      tray.innerHTML = purse(it, wants.pound);
    },
    change(it) {
      const paid = it.paid <= 200 || it.paid >= 500 ? [it.paid] : [100];
      scene.innerHTML = `<div class="counter"><div class="buy">${A.thing(it.item.id, 'forsale')}${A.tag(it.price)}</div><div class="gave"><small>They gave</small>${paid.map((v) => A.coin(v)).join('')}</div>
        <div class="matwrap"><div class="mat hand" id="mat" data-drop></div><div id="mybar"></div><div class="aid" id="aid"></div></div></div>`;
      tray.innerHTML = purse(it, wants.change);
    },
    enough(it) {
      scene.innerHTML = `<div class="counter">${thingTag(it.item, it.price)}<div class="matwrap"><div class="spread row small">${it.coins.map((v) => `<span class="still">${A.coin(v)}</span>`).join('')}</div><div class="aid" id="aid"></div></div></div>`;
      tray.innerHTML = '<div class="choices"><button type="button" class="ans wide" data-act="choose" data-v="1">Yes, enough</button><button type="button" class="ans wide" data-act="choose" data-v="0">No, not enough</button></div>';
    },
    basket(it) {
      scene.innerHTML = `<div class="counter wide">${it.items.map((x, i) => thingTag(x, it.prices[i])).join('<span class="plus">+</span>')}</div><div class="aid" id="aid"></div>`;
      tray.innerHTML = tagChoices(it);
    },
    budget(it) {
      const total = sum(S.picked.map((i) => it.shelf[i].price));
      scene.innerHTML = `<div class="shelfwrap"><div class="shelf">${it.shelf.map((x, i) => `<button type="button" class="shelfitem ${S.picked.includes(i) ? 'is-in' : ''}" data-act="shelf" data-v="${i}" aria-pressed="${S.picked.includes(i)}" aria-label="${x.item.name}, ${fm(x.price)}">${A.thing(x.item.id)}${A.tag(x.price)}</button>`).join('')}</div>
        <div class="wallet"><span class="wmax">My budget <b>${fm(it.max)}</b></span><span class="wcount">${S.picked.length} of ${it.need} chosen</span>${it.till || S.solved || S.showTill ? `<span class="wtill">So far <b>${fm(total)}</b></span>` : ''}</div>${it.till || S.showTill ? `<div class="aid">${bar(S.picked.map((i) => it.shelf[i].price), { target: it.max, plain: true, marks: false, end: fm(it.max) })}</div>` : ''}</div>`;
      tray.innerHTML = checkBtn('Buy');
    },
    card(it) {
      scene.innerHTML = `<div class="counter">${thingTag(it.item, it.price)}<div class="reader"><div class="rscreen">${fm(it.price)}</div><div class="rpad"></div><div class="cardfly">${A.card}</div></div><div class="bank"><small>In the bank</small><b id="bankNow">${fm(it.from)}</b><small id="bankSay">before you paid</small></div></div><div class="aid" id="aid"></div>`;
      tray.innerHTML = tagChoices(it);
    },
    deal(it) {
      scene.innerHTML = `<div class="deals">${it.deals.map((d, i) => `<button type="button" class="deal" data-act="deal" data-v="${i}"><span class="lots n${d.n}">${Array(d.n).fill(A.thing(it.item.id)).join('')}</span><span class="dline"><b>${d.n}</b> for ${A.tag(d.price)}</span><span class="each" data-each="${i}"></span></button>`).join('')}</div>`;
      tray.innerHTML = '';
    },
    off(it) {
      scene.innerHTML = `<div class="counter"><div class="buy">${A.thing(it.item.id)}${A.tag(it.price, { was: true })}<span class="sale">${it.pct}%<small>off</small></span></div></div><div class="aid" id="aid"></div>`;
      tray.innerHTML = tagChoices(it);
    }
  };
  DRAW.next = DRAW.pay;

  /* The coins he has put down (mat, pan or bar) */
  function redraw() {
    const it = S.it, mat = $('mat');
    if (!mat) return;
    const all = it.start || [], put = S.put, total = sum(all) + sum(put);
    mat.innerHTML = all.map((v) => `<span class="still">${A.coin(v)}</span>`).join('') + put.map((v, i) => coinBtn(v, 'remove', { i, label: 'Take back ' + fm(v) })).join('') +
      (!all.length && !put.length && it.kind !== 'scale' ? '<span class="mathint">' + (it.kind === 'change' ? 'Put the change here' : 'Put your coins here') + '</span>' : '');
    mat.classList.toggle('many', all.length + put.length > 5);
    if (it.showTotal && mat.classList.contains('mat') && !mat.classList.contains('thin')) mat.insertAdjacentHTML('beforeend', `<span class="total">${fm(total)}</span>`);
    if (it.kind === 'same' || it.kind === 'pound') $('mybar').innerHTML = bar(all.concat(put), { target: it.target, marks: !!it.showTotal || S.solved, cls: total > it.target ? 'over' : '' });
    if (it.kind === 'change' && (it.bar || S.barOn)) $('mybar').innerHTML = bar(put, { target: it.target, from: it.price, start: it.price, end: fm(it.paid), cls: total > it.target ? 'over' : '', marks: true });
    if (it.kind === 'scale') tilt(0);
    if (S.barOn && $('aid') && it.kind !== 'change') $('aid').innerHTML = bar(put, { target: it.target, start: 0, end: fm(it.target), cls: total > it.target ? 'over' : '' });
  }
  function tilt(d) {
    const s = $('scales'); if (!s) return;
    const g = s.querySelector('.tilt'); if (g) g.style.transform = `rotate(${d}deg)`;
    s.style.setProperty('--drop', d);
  }

  /* On a small screen the picture shrinks until all of it fits the paper. */
  function fit() {
    scene.style.setProperty('--fit', 1);
    const cs = getComputedStyle(scene), kids = [...scene.children].filter((k) => k.offsetHeight);
    const need = kids.reduce((h, k) => h + k.offsetHeight, 0) + parseFloat(cs.rowGap || 0) * Math.max(0, kids.length - 1), room = scene.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (need > room + 1) scene.style.setProperty('--fit', Math.max(0.6, (room / need) * 0.98).toFixed(3));
  }

  /* ---------- the taps that solve it ---------- */
  function solve(it) {
    const by = (act, v) => `[data-act="${act}"][data-v="${v}"]`;
    if (it.kind === 'match') return [{ sel: by('hole', it.answer), say: 'I put it here. Same shape, same colour, same size.' }];
    if (it.kind === 'find') return [{ sel: by('pick', it.answer), say: 'I tap this one. ' + fm(it.answer) + '.' }];
    if (it.kind === 'more') return [{ sel: by('pick', it.answer), say: 'I tap ' + fm(it.answer) + '. It is worth more.' }];
    if (it.kind === 'sort') return it.keys.slice(S.done).map((k) => ({ sel: by('pot', k), say: k === 'corners' ? 'This one has corners.' : 'This one is ' + (k === 'gold' ? 'gold round the edge.' : k + '.') }));
    if (it.kind === 'deal') return [{ sel: by('deal', it.answer), say: 'I tap this one. Each one costs less.' }];
    if (it.kind === 'budget') {
      const best = it.shelf.map((x, i) => [x.price, i]).sort((a, b) => a[0] - b[0]).slice(0, it.need).map((x) => x[1]);
      return S.picked.filter((i) => !best.includes(i)).concat(best.filter((i) => !S.picked.includes(i))).map((i) => ({ sel: by('shelf', i), say: 'I choose ' + it.shelf[i].item.name + ', ' + fm(it.shelf[i].price) }))
        .concat([{ sel: '#checkBtn', say: 'I press Buy. I have not gone over.' }]);
    }
    if (it.target != null) {
      const from = it.kind === 'same' && it.other.length === 1 ? it.trayCoins.filter((v) => v < it.target) : it.trayCoins;
      let need = CD.fewest(it.target - sum(it.start), from);
      if (it.kind === 'same' && same(need, it.other)) need = CD.fewest(it.target, from.filter((v) => v < Math.max.apply(null, it.other)));
      if (it.kind === 'change') need = countUp(it, need);
      const left = need.slice(), out = [];
      S.put.forEach((v, i) => { const k = left.indexOf(v); if (k >= 0) left.splice(k, 1); else out.push(i); });
      let run = sum(it.start) + (it.kind === 'change' ? it.price : 0);
      return out.reverse().map((i) => ({ sel: `[data-act="remove"][data-i="${i}"]`, say: 'I take this one back.' }))
        .concat(left.map((v) => { run += v; return { sel: by('add', v), say: S.misses ? fm(v) : (it.kind === 'change' ? 'and ' + fm(v) + ' makes ' + fm(run) : (run === v ? 'I put in ' + fm(v) : 'and ' + fm(v) + ' makes ' + fm(run))) }; }))
        .concat([{ sel: '#checkBtn', say: it.kind === 'scale' ? 'I let go. The scales are level!' : 'I press ' + wants[it.kind] + '.' }]);
    }
    return [{ sel: by('choose', it.answer), say: it.kind === 'enough' ? (it.answer ? 'I tap yes. I have enough.' : 'I tap no. I do not have enough.') : 'I tap ' + fm(it.answer) + '.' }];
  }
  // change is counted up: small coins first to reach the next pound, then the big ones
  const countUp = (it, need) => { const f = (100 - it.price % 100) % 100; return it.paid >= 500 && f && it.target >= f ? CD.fewest(f, it.trayCoins).concat(CD.fewest(it.target - f, it.trayCoins)) : need.slice().sort((a, b) => a - b); };
  const same = (a, b) => a.slice().sort().join() === b.slice().sort().join();

  /* ---------- one item ---------- */
  function show(it) {
    S.it = it; S.put = []; S.picked = []; S.done = 0; S.misses = 0; S.support = 'none'; S.barOn = false; S.showTill = false; S.busy = false;
    S.solved = false; S.token++;
    document.body.dataset.kind = it.kind;
    $('promptText').textContent = it.prompt;
    $('tip').textContent = '';
    DRAW[it.kind](it); redraw(); fit();
    scene.classList.remove('is-in'); void scene.offsetWidth; scene.classList.add('is-in');
  }
  function fresh(stage, step) {
    let it, n = 0;
    do { it = CD.makeItem(stage - 1, step); } while (it.key === S.last && ++n < 30);
    S.last = it.key;
    return it;
  }
  function next() {
    clearTimeout(S.timer); stopIdle(); coach.hideBanner();
    const plan = ladder.next();
    S.plan = plan; coach.updatePanel();
    if (plan.card === 'end') { S.paused = true; coach.endSitting(); endExtras(); return; }
    if (plan.card === 'expert') { S.paused = true; coach.endCard('expert'); endExtras(); return; }
    if (plan.card && STAGES[plan.stage].same) { S.paused = true; coach.stageCard(plan).then((ok) => { if (ok) next(); }); return; }
    if (plan.card) { watch(plan); return; }
    S.paused = false; S.demo = false;
    show(fresh(plan.stage, plan.step));
    if (coach.guard) coach.guard.startItem();
    coach.say(S.it.prompt);
    armIdle();
  }

  /* ---------- a tap ---------- */
  const allow = (slot) => S.demo || !coach.guard || coach.guard.checkTap(slot).allow;
  function act(el) {
    const it = S.it, a = el.dataset.act, v = el.dataset.v;
    if (!it || S.solved || S.busy || el.disabled) return;
    if (!S.demo) armIdle();
    if (a === 'held') { document.querySelectorAll('.hole,.pot').forEach((h) => coach.pulse(h)); return; }
    if (a === 'add') {
      if (S.put.length >= 12) { tip('That is a lot of coins. Tap one to take it back.'); return; }
      S.put.push(Number(v)); clink(1500 + 900 * Math.random()); redraw();       // quick taps all count: the coin is down at once, and glides in
      const put = [...$('mat').querySelectorAll('[data-act="remove"]')].pop();
      if (put && !calm()) { put.style.opacity = 0; glide(el.querySelector('.coin,.note'), put.querySelector('.coin,.note'), 300).then(() => { put.style.opacity = ''; }); }
      return;
    }
    if (a === 'remove') { S.put.splice(Number(el.dataset.i), 1); clink(1200); redraw(); return; }
    if (a === 'shelf') {
      const i = Number(v), k = S.picked.indexOf(i);
      if (k >= 0) S.picked.splice(k, 1);
      else if (S.picked.length >= it.need) { tip('You have ' + it.need + '. Tap one to put it back first.'); return; }
      else S.picked.push(i);
      clink(1300); scene.classList.remove('is-in'); DRAW.budget(it); return;
    }
    if (a === 'check') { if (allow('check')) check(); return; }
    if (!allow(v)) return;
    if (a === 'hole') { if (Number(v) === it.answer) { S.busy = true; glide(tray.querySelector('.coin'), el, 480).then(() => { el.classList.add('is-full'); tray.innerHTML = ''; clink(); win(el); }); } else miss(el, it.tip); return; }
    if (a === 'pot') {
      if (v !== it.keys[S.done]) { miss(el, it.tip, 'pot'); return; }
      const t = S.token; S.busy = true;
      glide(tray.querySelector('.coin'), el.querySelector('.potin'), 420).then(() => {
        if (t !== S.token) return;
        S.busy = false; S.done++; clink(); scene.classList.remove('is-in'); DRAW.sort(it);
        if (S.done >= it.coins.length) win(null);
      });
      return;
    }
    if (a === 'pick') { if (Number(v) === it.answer) win(el); else miss(el, it.tip); return; }
    if (a === 'choose' || a === 'deal') { if (Number(v) === it.answer) win(el); else miss(el, it.tip); }
  }
  function check() {
    const it = S.it, btn = $('checkBtn');
    if (it.kind === 'budget') {
      const t = sum(S.picked.map((i) => it.shelf[i].price));
      if (S.picked.length < it.need) { tip('Choose ' + (it.need - S.picked.length) + ' more.'); return; }
      if (t > it.max) { miss(btn, 'That is ' + fm(t) + '. It is over ' + fm(it.max) + '. Swap one.', 'over'); return; }
      win(btn); return;
    }
    if (!S.put.length) { tip(it.kind === 'scale' ? 'Put some coins on the other side first.' : 'Tap a coin first.'); return; }
    const total = sum(it.start) + sum(S.put), d = total - it.target;
    if (it.kind === 'scale') tilt(d === 0 ? 0 : (d > 0 ? 9 : -9));
    if (d === 0) {
      if (it.kind === 'same' && same(S.put, it.other)) { miss(btn, 'Those are the same coins. Try different ones.', 'copy'); return; }
      win(btn); return;
    }
    if (it.kind === 'next') { miss(btn, d < 0 ? fm(total) + ' is not enough for ' + fm(it.price) + '.' : fm(total) + ' is too much. Fewer pounds will do.', d < 0 ? 'under' : 'over'); return; }
    if (it.kind === 'scale') { miss(btn, d > 0 ? 'Too heavy. Tap a coin to take it off.' : 'Too light. Add some more.', d > 0 ? 'over' : 'under'); return; }
    miss(btn, d > 0 ? 'That is ' + fm(total) + '. It is too much. Take ' + fm(d) + ' off.' : 'That is ' + fm(total) + '. You need ' + fm(-d) + ' more.', d > 0 ? 'over' : 'under');
  }

  /* ---------- right and not yet ---------- */
  function meta(extra) {
    return coach.metaFor(S.plan.stage, Object.assign({ support: S.support, step: S.plan.step, prompt: S.it.prompt }, extra));
  }
  function win(el) {
    const it = S.it; S.solved = true; S.busy = false; stopIdle();
    if (el && el.id !== 'checkBtn') el.classList.add('is-right');
    tray.querySelectorAll('[data-act]').forEach((b) => { if (b !== el) b.classList.add('is-rest'); });
    react(it);
    if (S.demo) return;
    const clean = S.misses === 0, g = coach.guard ? coach.guard.finishItem(clean) : { ms: null, impulsive: false };
    if (clean) Stars.win(it.skill, null, meta({ impulsive: !!g.impulsive, ms: g.ms, hints: g.hints, el: el || scene }));
    const out = ladder.result(S.plan, clean, { support: S.support, impulsive: !!g.impulsive });
    tip(out && out.note ? out.note : CD.pick(['Well done!', 'That’s it.', 'Nice work!', 'Lovely!']), true);
    coach.say(CD.pick(['Well done!', 'Nice work!', 'Lovely!']));
    coach.updatePanel();
    S.timer = setTimeout(next, it.kind === 'more' || it.kind === 'deal' || it.kind === 'card' ? 2900 : 2200);
  }
  /* The answer is the reward: the picture finishes itself. */
  function react(it) {
    const buy = scene.querySelector('.forsale');
    if (it.kind === 'pay' || it.kind === 'next') {
      if (it.world === 'machine') { const h = scene.querySelector('.mhatch'); glide(buy, h, 800).then(() => { h.innerHTML = A.thing(it.item.id); }); if (!calm()) buy.style.opacity = 0; }
      else { glide(buy, scene.querySelector('.bagbox'), 800); if (!calm()) buy.style.opacity = 0; }
      if (it.kind === 'next') $('aid').innerHTML = `<p class="note-line">Change: ${fm(it.target - it.price)}</p>`;
      if (!S.demo) S.bought.push({ id: it.item.id, price: it.price });
    }
    if (it.kind === 'budget') { DRAW.budget(it); scene.querySelectorAll('.is-in').forEach((x) => x.classList.add('is-right')); if (!S.demo) S.picked.forEach((i) => S.bought.push({ id: it.shelf[i].item.id, price: it.shelf[i].price })); tray.innerHTML = ''; }
    if (it.kind === 'more') worths(it);
    if (it.kind === 'same' || it.kind === 'pound' || it.kind === 'change') redraw();
    if (it.kind === 'count' && it.help === 2) scene.querySelector('.mbar').outerHTML = bar(it.order, { start: 0 });
    if (it.kind === 'deal') it.deals.forEach((d, i) => { scene.querySelector(`[data-each="${i}"]`).textContent = fm(d.unit) + ' each'; });
    if (it.kind === 'card') { const c = scene.querySelector('.cardfly'); c.classList.add('tap'); setTimeout(() => { if ($('bankNow')) { $('bankNow').textContent = fm(it.answer); $('bankSay').textContent = 'left now'; clink(900); } }, calm() ? 0 : 700); }
    if (it.kind === 'off') scene.querySelector('.buy').insertAdjacentHTML('beforeend', A.tag(it.answer, { cls: 'now' }));
    if (it.kind === 'scale') tilt(0);
  }
  const worths = (it) => { const m = Math.max.apply(null, it.coins); it.coins.forEach((v) => { const w = scene.querySelector(`[data-worth="${v}"]`); w.innerHTML = `<span class="wbar ${colourOf(v)}" style="width:${Math.max(3, v / m * 100)}%"></span><b>${v === 1 ? '1 penny' : v + ' pennies'}</b>`; }); };

  function miss(el, words, type) {
    const it = S.it;
    S.misses++;
    if (coach.guard && !S.demo) coach.guard.recordMiss((el && el.dataset.v) || 'check');
    if (S.misses === 1) Stars.miss(it.skill, null, meta({ errorType: type || it.kind }));
    if (el) {
      el.classList.remove('wobble'); void el.offsetWidth; el.classList.add('wobble');
      if (/hole|pick|choose|deal/.test(el.dataset.act)) { el.classList.add('is-gone'); el.disabled = true; }
    }
    tip(words);
    if (S.misses === 2) { S.support = 'assisted'; AID(it); }
    const left = document.querySelectorAll('.hole:not(:disabled),[data-act="pick"]:not(:disabled),[data-act="choose"]:not(:disabled),[data-act="deal"]:not(:disabled)').length;
    if (S.misses === 3 || left === 1) { S.support = 'assisted'; glowNext(); }
    if (S.misses >= 4) doIt();
    armIdle();
  }
  /* Second miss: the money bar (or a worked line) shows how it goes. */
  function AID(it) {
    const aid = $('aid');
    if (it.kind === 'count') { if (it.help !== 2) aid.innerHTML = bar(it.order, { hideLast: true, start: 0 }); countAloud(it); }
    else if (it.kind === 'more') worths(it);
    else if (it.kind === 'enough') aid.innerHTML = reach(it.coins, it.price);
    else if (it.kind === 'budget') { S.showTill = true; DRAW.budget(it); }
    else if (it.kind === 'basket') { const p = it.prices, a = sum(p.map((x) => x - x % 100)), b = sum(p.map((x) => x % 100)); aid.innerHTML = `<p class="note-line">Pounds: ${fm(a)} &nbsp; Pence: ${b}p${b >= 100 ? ' (that is ' + fm(b) + ')' : ''}</p>`; }
    else if (it.kind === 'card') aid.innerHTML = bar([it.price], { plain: true, target: it.from, start: 0, end: fm(it.from) });
    else if (it.kind === 'off') { const n = it.pct === 25 ? 4 : (it.pct === 50 ? 2 : 10), cut = it.pct === 20 ? 2 : 1; aid.innerHTML = `<div class="parts">${Array(n).fill(0).map((_, i) => `<span class="${i < cut ? 'cut' : ''}">${fm(it.price / n)}</span>`).join('')}</div>`; }
    else if (it.kind === 'deal') it.deals.forEach((d, i) => { scene.querySelector(`[data-each="${i}"]`).textContent = d.n === 1 ? '' : fm(d.price) + ' shared by ' + d.n; });
    else if (it.kind === 'next') aid.innerHTML = reach(S.put, it.price);
    else if (it.target != null && it.kind !== 'scale') { S.barOn = true; redraw(); }
    fit();
  }
  function reach(coins, price) {
    const m = Math.max(sum(coins), price) * 1.12;
    return `<div class="reach"><div class="rbar">${coins.map((v) => `<span class="seg ${colourOf(v)}" style="width:${v / m * 100}%">${v / m > 0.08 ? `<b>${fm(v)}</b>` : ''}</span>`).join('')}</div><i style="left:${price / m * 100}%"><b>${fm(price)}</b></i></div>`;
  }
  async function countAloud(it) {
    const t = S.token, row = $('countRow'); let run = 0; const used = [];
    for (const v of it.order) {
      if (t !== S.token || S.solved && !S.demo) return;
      const i = it.coins.findIndex((c, k) => c === v && !used.includes(k)); used.push(i);
      run += v; const c = row && row.querySelector(`[data-n="${i}"]`);
      if (c) { c.classList.add('is-count'); c.dataset.run = used.length === it.order.length && !S.demo ? '?' : fm(run); }
      if (used.length < it.order.length || S.demo) coach.say(fm(run));
      await new Promise((r) => setTimeout(r, 1050 / coach.demo.speed));
    }
  }
  window.addEventListener('resize', () => { if (S.it) fit(); });
  function glowNext() { const s = solve(S.it)[0], e = s && document.querySelector(s.sel); if (e) e.classList.add('is-glow'); }
  /* Fourth miss: shown for him, then on. */
  async function doIt() {
    const it = S.it, t = S.token; S.support = 'assisted'; stopIdle();
    document.querySelectorAll('.is-glow').forEach((e) => e.classList.remove('is-glow'));
    tip('Let’s do this one together.');
    S.demo = true;
    const ok = await play(solve(it), () => t === S.token, 700);
    if (!ok) { S.demo = false; return; }
    S.demo = false; S.solved = true;
    ladder.result(S.plan, false, { support: 'assisted' });
    if (coach.guard) coach.guard.finishItem(false);
    coach.updatePanel();
    S.timer = setTimeout(next, 2600);
  }
  async function play(steps, live, gap) {
    for (const s of steps) {
      await new Promise((r) => setTimeout(r, gap / coach.demo.speed));
      for (let n = 0; n < 40 && S.busy; n++) await new Promise((r) => setTimeout(r, 50));
      if (!live()) return false;
      const e = document.querySelector(s.sel);
      if (e) { e.classList.add('is-glow'); await new Promise((r) => setTimeout(r, 350 / coach.demo.speed)); if (!live()) return false; act(e); if (s.say) coach.say(s.say); }
    }
    for (let n = 0; n < 40 && !S.solved; n++) await new Promise((r) => setTimeout(r, 50));
    return live();
  }

  /* ---------- nothing tapped for a while ---------- */
  function stopIdle() { clearTimeout(S.idle); }
  function armIdle() {
    stopIdle();
    if (S.solved || S.demo || S.paused) return;
    S.idle = setTimeout(() => {
      if (S.solved || S.demo || S.paused || coach.demo.running) return;
      if (S.support === 'none') S.support = 'prompted';
      if (coach.guard) coach.guard.noteHint();
      tip(S.it.prompt);
      const row = tray.children.length ? tray.firstElementChild : scene.querySelector('.spread,.deals');
      if (row) coach.pulse(row);
      armIdle();
    }, 13000);
  }

  /* ---------- show, then watch me, then your turn ---------- */
  function turnOff() { $('turnBtn').classList.remove('visible'); coach.hideBanner(); S.demo = false; document.body.classList.remove('is-watching'); }
  async function spoken(ms, tok) {
    await coach.wait(ms, tok);
    for (let n = 0; n < 30 && window.Kit && Kit.isSpeaking && Kit.isSpeaking(); n++) await coach.wait(200, tok);
    await coach.wait(350, tok);
  }
  async function watch(plan) {
    clearTimeout(S.timer); stopIdle(); coach.stopDemo(); coach.hideAllCards(); turnOff();
    const tok = coach.demo.token, st = STAGES[plan.stage];
    coach.demo.running = true; S.paused = false; S.plan = plan; S.token++;
    coach.kindCard(plan.stage, plan.card === 'again' ? 'again' : (plan.card === 'challenge' ? 'challenge' : 'new'));
    coach.showCard('newKindCard');
    coach.say($('newKindTitle').textContent + '. ' + st.line);
    await spoken(3400, tok);
    coach.hideCard('newKindCard');
    document.body.classList.add('is-watching');
    S.demo = true; S.paused = false;
    coach.showBanner('watch', '\u{1F440} Watch me – this is a demo', 'You don’t need to press anything yet');
    for (const b of st.show || []) await beat(b, tok);
    show(CD.makeItem(plan.stage - 1, 0));
    $('promptText').textContent = demoLine(S.it);
    await coach.wait(500, tok);
    coach.say(demoLine(S.it));
    await spoken(1700, tok);
    const sh = coach.shellRect();
    coach.showFinger(sh.width / 2, sh.height * 0.85);
    if (S.it.kind === 'count') { await countAloudDemo(tok); }
    for (const s of solve(S.it)) {
      for (let n = 0; n < 40 && S.busy; n++) await coach.wait(50, tok);
      const e = document.querySelector(s.sel);
      if (!e) continue;
      await coach.point(e, tok, null);
      act(e);
      if (s.say) coach.say(s.say);
      await spoken(700, tok);
    }
    await coach.wait(1200, tok);
    coach.hideFinger();
    coach.demo.running = false; S.solved = true;
    if (!plan.replay) ladder.shown(plan);
    if (window.Kit && Kit.chime) Kit.chime(false);
    document.body.classList.remove('is-watching');
    coach.showBanner('turn', 'That’s how you do it. Now it’s your turn!');
    coach.say('That’s how you do it. Now it’s your turn!');
    $('turnBtn').classList.add('visible');
  }
  /* In the demo the voice says what it is doing itself; it never tells him to do something. */
  function demoLine(it) {
    const k = CD.coinByValue(it.answer);
    return { match: 'I am putting this coin in its place.', find: 'I am looking for the ' + k.label + '.', sort: 'I am sorting these coins.', scale: 'I am making the scales level.',
      more: 'I am looking for the coin that is worth more.', count: 'I am counting this money.', pay: it.item && 'I am buying ' + it.item.name + ' for ' + fm(it.price || 0) + '.',
      same: 'I am making ' + fm(it.target || 0) + ' with different coins.', pound: 'I am adding coins to make £1.', next: 'It costs ' + fm(it.price || 0) + '. I am giving just enough pounds.',
      change: 'It costs ' + fm(it.price || 0) + '. They gave ' + fm(it.paid || 0) + '. I am giving the change.', enough: 'It costs ' + fm(it.price || 0) + '. I am checking if I have enough.',
      basket: 'I am adding the prices.', budget: 'I have ' + fm(it.max || 0) + '. I am choosing ' + it.need + ' things.', card: 'I had ' + fm(it.from || 0) + '. I paid ' + fm(it.price || 0) + '. I am finding what is left.',
      deal: 'I am finding the better buy.', off: 'It was ' + fm(it.price || 0) + '. Now it is ' + it.pct + '% off.' }[it.kind];
  }
  async function countAloudDemo(tok) { const p = countAloud(S.it); await coach.wait(1050 * S.it.order.length + 200, tok); await p; }

  /* One short beat of the show: a picture and one sentence. */
  async function beat(b, tok) {
    S.solved = true; S.token++; document.body.dataset.kind = 'show';
    $('promptText').textContent = b.say || ''; $('tip').textContent = ''; tray.innerHTML = '';
    const big = (v, face) => `<span class="still lab" data-v="${v}">${A.coin(v, face)}<em>${fm(v)}</em></span>`;
    const H = {
      row: () => `<div class="spread">${b.c.map((v) => big(v).replace('still lab', 'still lab' + (b.win === v ? ' is-win' : ''))).join('')}</div>`,
      names: () => `<div class="spread">${b.c.map((v) => big(v)).join('')}</div>`,
      holes: () => `<div class="holes">${b.c.map((v) => `<span class="hole is-full">${A.coin(v)}</span>`).join('')}</div>`,
      break: () => `<div class="breaker"><span class="still lab">${A.coin(b.c)}<em>${fm(b.c)}</em></span><span class="equals">=</span><span class="pennies">${Array(b.c).fill(0).map((_, i) => `<span class="still pop" style="animation-delay:${0.5 + i * 0.28}s">${A.coin(1)}</span>`).join('')}</span></div>`,
      flip: () => `<div class="spread">${b.c.map((v) => `<span class="still">${A.coin(v)}</span>`).join('')}</div>`,
      flipped: () => `<div class="spread">${b.c.map((v) => `<span class="still flipper">${A.coin(v, 'h')}</span>`).join('')}</div>`,
      track: () => `<div class="spread row">${b.c.map((v, i) => `<span class="still" data-n="${i}">${A.coin(v)}</span>`).join('')}</div>${bar(b.c, { start: 0 })}`,
      tracks: () => `<div class="ways">${[b.a, b.b].map((c) => `<div class="way"><span class="still">${c.map((v) => A.coin(v)).join('')}</span>${bar(c, { marks: false })}</div>`).join('')}</div>`,
      tag: () => `<div class="counter"><div class="buy big">${A.thing(b.item)}${A.tag(b.price, { part: b.part })}</div></div>`,
      reach: () => `<div class="spread row">${b.c.map((v) => `<span class="still">${A.coin(v)}</span>`).join('')}</div>${reach(b.c, b.price)}`,
      gap: () => `<div class="counter"><div class="buy">${A.thing('marble')}${A.tag(b.price)}</div><div class="gave"><small>They gave</small>${A.coin(b.paid)}</div></div>${bar(b.c || [], { target: b.paid - b.price, from: b.price, start: b.price, end: fm(b.paid) })}`,
      basket: () => `<div class="counter wide">${thingTag({ id: 'milk' }, b.prices[0])}<span class="plus">+</span>${thingTag({ id: 'apple' }, b.prices[1])}<span class="plus">=</span>${A.tag(sum(b.prices))}</div>`,
      budget: () => `<div class="counter wide">${thingTag({ id: 'ball' }, b.prices[0])}${thingTag({ id: 'juice' }, b.prices[1])}</div>${bar(b.prices, { plain: true, target: b.max, end: fm(b.max), marks: true })}`,
      card: () => `<div class="counter"><div class="reader"><div class="rscreen">${fm(b.price)}</div><div class="rpad"></div><div class="cardfly ${b.done ? '' : 'tap'}">${A.card}</div></div><div class="bank"><small>In the bank</small><b>${fm(b.done ? b.from - b.price : b.from)}</b></div></div>`,
      deal: () => `<div class="deals"><span class="deal"><span class="lots n${b.n}">${Array(b.n).fill(A.thing(b.item)).join('')}</span><span class="dline"><b>${b.n}</b> for ${A.tag(b.price)}</span><span class="each">${fm(b.price / b.n)} each</span></span></div>`,
      off: () => `<div class="counter"><div class="buy big">${A.thing('ball')}${A.tag(b.price, { was: true })}<span class="sale">${b.pct}%<small>off</small></span>${A.tag(b.price * (100 - b.pct) / 100, { cls: 'now' })}</div></div>`
    };
    scene.innerHTML = H[b.t](); fit();
    scene.classList.remove('is-in'); void scene.offsetWidth; scene.classList.add('is-in');
    if (b.t === 'names') {
      for (const v of b.c) {
        const e = scene.querySelector(`[data-v="${v}"]`); e.classList.add('is-win');
        $('promptText').textContent = CD.coinByValue(v).label; coach.say(CD.coinByValue(v).spoken);
        await spoken(1200, tok); e.classList.remove('is-win');
      }
      return;
    }
    coach.say(b.say);
    await spoken(Math.max(2400, 60 * b.say.length + (b.t === 'break' ? 300 * b.c : 0)), tok);
    if (b.count) {
      let run = 0;
      for (let i = 0; i < b.c.length; i++) {
        run += b.c[i];
        const e = scene.querySelector(`[data-n="${i}"]`); e.classList.add('is-count'); e.dataset.run = fm(run);
        coach.say(fm(run)); await spoken(800, tok);
      }
      await coach.wait(500, tok);
    }
  }

  /* ---------- the end of a sitting: what he bought ---------- */
  function endExtras() {
    $('endBag').innerHTML = S.bought.length ? `<p class="small">In your bag today</p><div class="bagrow">${S.bought.slice(-8).map((b) => A.thing(b.id)).join('')}</div>` : '';
  }

  /* ---------- tap, or drag ---------- */
  let drag = null, skipClick = 0;
  const shell = document.querySelector('.app-shell');
  shell.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || Date.now() < skipClick || S.demo || coach.demo.running || S.paused) return;
    act(el);
  });
  shell.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-drag]');
    if (!el || S.solved || S.busy || S.demo || S.paused || e.button) return;
    drag = { el, x: e.clientX, y: e.clientY, ghost: null };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.ghost) {
      if (Math.hypot(dx, dy) < 9) return;
      const src = drag.el.querySelector('.coin,.note'), r = src.getBoundingClientRect(), g = src.cloneNode(true);
      Object.assign(g.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', zIndex: 400, pointerEvents: 'none' });
      g.classList.add('dragging'); document.body.appendChild(g); drag.ghost = g; drag.el.classList.add('is-lifted');
    }
    drag.ghost.style.transform = `translate(${dx}px,${dy}px) scale(1.08)`;
    const over = document.elementFromPoint(e.clientX, e.clientY), d = over && over.closest('[data-drop]');
    document.querySelectorAll('.is-over').forEach((x) => { if (x !== d) x.classList.remove('is-over'); });
    if (d) d.classList.add('is-over');
  });
  function drop(e) {
    if (!drag) return;
    const d = drag; drag = null;
    d.el.classList.remove('is-lifted');
    document.querySelectorAll('.is-over').forEach((x) => x.classList.remove('is-over'));
    if (!d.ghost) return;
    skipClick = Date.now() + 80; d.ghost.remove();
    if (e.type === 'pointercancel') return;
    const over = document.elementFromPoint(e.clientX, e.clientY), t = over && over.closest('[data-drop]');
    if (!t || S.solved || S.busy) return;
    if (d.el.dataset.act === 'add') { S.put.push(Number(d.el.dataset.v)); clink(1700); redraw(); armIdle(); }
    else if (t.dataset.act) act(t);
  }
  window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);

  /* ---------- begin ---------- */
  $('sayBtn').addEventListener('click', () => { if (!coach.demo.running && S.it) coach.say($('promptText').textContent); });
  $('startPic').innerHTML = [2, 50, 100].map((v) => A.coin(v)).join('');
  function reached() { return Math.max(ladder.stage, 1); }
  if (window.CoinPlay) window.CoinPlay.setup({ coach, reached, clink, glide, calm, reach, S, onClose: () => { if (S.started) { coach.hideAllCards(); next(); } else coach.showCard('startCard'); } });
  coach.bind(); coach.updatePanel(); coach.showCard('startCard');

  window.coinsGame = { ladder, coach, S, solve, act, show, next, watch, speed: (n) => { coach.demo.speed = n; }, item: () => S.it };
})();
