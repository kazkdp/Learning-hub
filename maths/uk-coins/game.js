/* UK Coins & Shopping – the game (window.coinsGame for tests).
   The route (route.js: two ladders, the main path and coin sums) decides what comes next; the coach (kit/coach.js) does the cards, the timing and the 👪 panel;
   "Watch me" is on the paper stage (kit/turn.js) and what is said out loud is in words.js. Here: how each kind of puzzle looks, how it is answered, and the help.

   Every kind has three things:
     DRAW[kind](it)      fills the paper mat (#scene) and the hand tray (#tray)
     solve(it)           the taps that solve it: the demo's finger and "done for you" both use them
     AID[kind](it)       the picture that helps after a second miss
   Everything he can tap carries data-act; act() is the one place a tap is answered.
   Another file can add its own puzzles: window.CoinLooks.<look> = (G) => ({ DRAW, solve, act, react, aid }), all optional, for items
   with that `look` (trip.js is one). An item with free: true can't go wrong and earns no star. */
(function () {
  'use strict';
  const CD = window.CoinsData, CT = window.CoinTrip, A = window.CoinArt, $ = (id) => document.getElementById(id);
  const fm = CD.formatMoney, sum = CD.sum;
  const scene = $('scene'), tray = $('tray');
  const ALL = CD.STAGES.concat(CT.STAGES), STAGES = [null].concat(ALL.map((s) => Object.assign({ line: s.intro }, s)));
  const TOP = ALL.length, MAIN = CD.STAGES.filter((s) => !s.side).length, TRIPS = CD.STAGES.length;   // stages after TRIPS are shopping trips
  let ladder;
  const S = { started: false, plan: null, it: null, put: [], picked: [], done: 0, misses: 0, solved: true, paused: true, demo: false, busy: false, support: 'none', copy: null, back: null, bought: [], last: '', trip: null, timer: 0, idle: 0, token: 0, ask: '' };

  const coach = window.Coach.create({
    ladder: () => ladder, stages: STAGES, top: TOP,
    words: { items: 'coin puzzles', expert: 'UK Coins & Shopping expert', expertLine: 'You can count it, pay it, and look after it.' },
    shell: '.app-shell', voice: { rate: 0.92, pitch: 1.05 },
    onPause: () => { S.paused = true; stopIdle(); },
    onStart: () => { S.started = true; coach.hideAllCards(); next(); },
    onTurn: () => yourTurn(),
    turn: { curtain: '#3B6FA8', top: '#F8EBCF' },   // the paper stage, in this shop's blue
    onKeepGoing: () => { coach.hideAllCards(); S.bought = []; S.trip = null; ladder.trip.leave(); next(); },
    canNext: () => S.solved && !S.paused && !coach.demo.running,
    onNext: () => { clearTimeout(S.timer); next(); },
    onRestart: () => { if (S.started) { coach.stopDemo(); coach.hideAllCards(); S.back = null; S.trip = null; next(); } },
    onShowHow: (n) => { S.started = true; S.back = null; S.trip = null; watch(n, null); },
    onStopDemo: () => { S.token++; S.demo = false; S.example = null; }
  });
  ladder = window.CoinRoute.create({ stages: CD.STAGES, trips: CT.STAGES, words: { item: 'coin puzzle', items: 'coin puzzles', expert: 'UK Coins & Shopping expert' } });

  /* ---------- small helpers ---------- */
  if (window.Kit && Kit.loadVoicePack) Kit.loadVoicePack(Kit.url('maths/uk-coins/audio'));
  const say = (t) => { const w = window.CoinWords.spoken(t); if (w) coach.say(w); };   // short, and recorded (words.js)
  const calm = () => document.documentElement.getAttribute('data-calm') === '1' || document.body.getAttribute('data-calm') === 'true' ||
    (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const tip = (t, quiet) => { $('tip').textContent = t || ''; if (t && !quiet) say(t); };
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
    if (!from || !to || S.dropped || calm() || !from.animate) return Promise.resolve();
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
  const receipt = (names, prices, all) => `<div class="receipt"><b>Your shopping</b>${prices.map((p, i) => `<span>${names[i]}<i>${fm(p)}</i></span>`).join('')}<strong>Total<i>${prices.length ? fm(sum(prices)) : '£0'}</i></strong>${all ? '' : '<small>Scan the next one</small>'}</div>`;
  const jar = window.DigitalArt.jar;                       // the see-through bank (digital.js)
  const reader = (screen, cls, card) => `<div class="reader ${cls || ''}"><div class="rscreen">${screen}</div>${card || ''}</div>`;
  const APPROVED = '<span class="ryes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13 L10 19 L20 6"/></svg>Approved</span>';
  const DECLINED = '<span class="rno"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5 L19 19 M19 5 L5 19"/></svg>Declined</span>';
  const yesNo = (yes, no) => `<div class="choices"><button type="button" class="ans wide" data-act="choose" data-v="1">${yes}</button><button type="button" class="ans wide" data-act="choose" data-v="0">${no}</button></div>`;
  const wants = { pay: 'Pay', next: 'Pay', till: 'Pay', scale: 'Let go', same: 'Check', pound: 'Check', change: 'Give change' };

  /* ---------- what each kind looks like ---------- */
  const DRAW = {
    match(it) {
      scene.innerHTML = `<div class="holes">${it.holes.map((v) => `<button type="button" class="hole" data-act="hole" data-v="${v}" data-drop aria-label="A place for ${fm(v)}">${A.coin(v)}</button>`).join('')}</div>`;
      tray.innerHTML = `<div class="onecoin">${coinBtn(it.coin, 'held', { drag: 1 })}</div>`;
    },
    find(it) {
      scene.innerHTML = (it.item ? thingTag(it.item, it.price) : '') + `<div class="spread">${it.coins.map((v) => coinBtn(v, 'pick', { face: it.queen && v >= 100 ? 'q' : it.face, label: it.face === 'n' ? fm(v) : 'a coin' })).join('')}</div>`;
      tray.innerHTML = '';
    },
    sort(it) {
      const names = { copper: 'Copper', silver: 'Silver', gold: 'Gold edge', round: 'Round', corners: 'Corners' };
      scene.innerHTML = `<div class="pots">${it.pots.map((p) => `<button type="button" class="pot ${p}" data-act="pot" data-v="${p}" data-drop><span class="potin">${it.coins.slice(0, S.done).filter((c, i) => it.keys[i] === p).map((v) => A.coin(v)).join('')}</span><span class="potname">${names[p]}</span></button>`).join('')}</div>`;
      tray.innerHTML = S.done < it.coins.length ? `<div class="onecoin">${coinBtn(it.coins[S.done], 'held', { drag: 1 })}<span class="queue">${it.coins.slice(S.done + 1).map(() => '<i></i>').join('')}</span></div>` : '';
    },
    scale(it) {
      scene.innerHTML = `<div class="scales" id="scales">${A.scales(0)}<div class="pan left"><span class="panin">${A.coin(it.left)}</span></div><div class="pan right" data-drop><span class="panin" id="mat"></span></div><b class="weigh left">${fm(it.left)}</b><b class="weigh right" id="panTotal"></b></div>`;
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
      scene.innerHTML = `<div class="counter">${thingTag(it.item, it.price)}<div class="matwrap"><div class="mat have">${it.coins.map((v) => `<span class="still">${A.coin(v)}</span>`).join('')}<span class="total">You have ${fm(it.have)}</span></div><div class="aid" id="aid"></div></div></div>`;
      tray.innerHTML = yesNo('Yes, enough', 'No, not enough');
    },
    // the till: first he scans each thing and the list grows, then he pays the total
    till(it) {
      const n = S.picked.length, all = n === it.items.length;
      const list = receipt(S.picked.map((i) => it.items[i].name.replace(/^(an?|some) /, '')), S.picked.map((i) => it.prices[i]), all);
      if (!all) {
        scene.innerHTML = `<div class="counter tillrow"><div class="belt">${it.items.map((x, i) => `<button type="button" class="scanme ${S.picked.includes(i) ? 'is-done' : ''}" data-act="scan" data-v="${i}" ${S.picked.includes(i) ? 'disabled' : ''} aria-label="Scan ${x.name}, ${fm(it.prices[i])}">${A.thing(x.id)}${A.tag(it.prices[i])}</button>`).join('')}</div>${list}</div>`;
        tray.innerHTML = ''; return;
      }
      if (it.notes) {
        scene.innerHTML = `<div class="counter tillrow">${list}<div class="spread">${it.notes.map((v) => coinBtn(v, 'pick')).join('')}</div></div>`;
        tray.innerHTML = '';
      } else {
        scene.innerHTML = `<div class="counter tillrow">${list}<div class="matwrap"><div class="mat" id="mat" data-drop></div><div class="aid" id="aid"></div></div><div class="bagbox">${A.bag}</div></div>`;
        tray.innerHTML = purse(it, wants.till); redraw();
      }
    },
    place(it) {
      const names = { reader: 'Card reader', moneybox: 'Money box', till: 'Till' };
      scene.innerHTML = `<div class="places">${it.places.map((p) => `<button type="button" class="spot ${p}" data-act="spot" data-v="${p}" data-drop aria-label="${names[p]}">${p === 'reader' ? reader('Tap card') : A.pic(p, 'spotpic')}<em>${names[p]}</em></button>`).join('')}</div>`;
      tray.innerHTML = `<div class="onecoin"><button type="button" class="cbtn heldthing" data-act="held" data-drag aria-label="${it.held}">${it.held === 'card' ? A.card : A.coin(it.coin)}</button></div>`;
    },
    paid(it) {
      scene.innerHTML = `<div class="counter">${reader(it.screen === 'Approved' ? APPROVED : it.screen === 'Declined' ? DECLINED : `<span>${fm(it.price)}<small>Tap card</small></span>`, 'big')}</div>`;
      tray.innerHTML = yesNo('Yes, it has paid', 'No, not yet');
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
    // S.done: 0 = the card is still in his hand, 1 = he has tapped it
    card(it) {
      const t = S.done;
      scene.innerHTML = `<div class="counter">${thingTag(it.item, it.price)}<button type="button" class="tapto" data-act="tap" data-v="1" data-drop ${t ? 'disabled' : ''} aria-label="Card reader">${reader(t ? APPROVED : `<span>${fm(it.price)}<small>Tap card</small></span>`)}</button>${jar({ from: it.from, spent: t ? it.price : 0, see: it.see, ask: t && !S.solved })}</div><div class="aid" id="aid"></div>`;
      tray.innerHTML = t ? tagChoices(it) : `<div class="onecoin"><button type="button" class="cbtn heldthing" data-act="tap" data-v="1" data-drag aria-label="Bank card">${A.card}</button></div>`;
    },
    cardok(it) {
      scene.innerHTML = `<div class="counter">${thingTag(it.item, it.price)}${reader(`<span>${fm(it.price)}<small>Tap card</small></span>`, '', `<div class="cardfly">${A.card}</div>`)}${jar({ from: it.from, see: it.see })}</div><div class="aid" id="aid"></div>`;
      tray.innerHTML = yesNo('Yes, enough', 'No, not enough');
    },
    deal(it) {
      scene.innerHTML = `<div class="deals">${it.deals.map((d, i) => `<button type="button" class="deal" data-act="deal" data-v="${i}"><span class="lots n${d.n}">${Array(d.n).fill(A.thing(it.item.id)).join('')}</span><span class="shelflabel"><span class="dline">${d.n === 1 ? 'One' : d.n} for <b>${fm(d.price)}</b></span><span class="each">${fm(d.unit)} each</span></span></button>`).join('')}</div>`;
      tray.innerHTML = '';
    },
    off(it) {
      scene.innerHTML = `<div class="counter"><div class="buy">${A.thing(it.item.id)}${A.tag(it.price, { was: true })}<span class="sale">${it.pct}%<small>off</small></span></div></div><div class="aid" id="aid"></div>`;
      tray.innerHTML = tagChoices(it);
    }
  };
  DRAW.next = DRAW.pay;
  const LOOKS = {}, look = (it) => LOOKS[it.look] || {};
  const drawIt = (it) => ((look(it).DRAW || {})[it.kind] || DRAW[it.kind])(it);

  /* The coins he has put down (mat, pan or bar) */
  function redraw() {
    const it = S.it, mat = $('mat');
    if (!mat) return;
    const all = it.start || [], put = S.put, total = sum(all) + sum(put);
    mat.innerHTML = all.map((v) => `<span class="still">${A.coin(v)}</span>`).join('') + put.map((v, i) => coinBtn(v, 'remove', { i, label: 'Take back ' + fm(v) })).join('') +
      (!all.length && !put.length && it.kind !== 'scale' && !it.slots ? '<span class="mathint">' + (it.kind === 'change' ? 'Put the change here' : 'Put your coins here') + '</span>' : '');
    mat.classList.toggle('many', all.length + put.length > 5);
    if (it.showTotal && mat.classList.contains('mat') && !mat.classList.contains('thin')) mat.insertAdjacentHTML('beforeend', `<span class="total">${total || it.trayCoins[0] < 100 ? fm(total) : '£0'}</span>`);
    if (it.kind === 'same' || it.kind === 'pound') $('mybar').innerHTML = bar(all.concat(put), { target: it.target, marks: !!it.showTotal || S.solved, cls: total > it.target ? 'over' : '' });
    if (it.kind === 'change' && (it.bar || S.barOn)) $('mybar').innerHTML = bar(put, { target: it.target, from: it.price, start: it.price, end: fm(it.paid), cls: total > it.target ? 'over' : '', marks: true });
    if (it.kind === 'scale') { tilt(0); $('panTotal').textContent = fm(total); }
    if (it.slots) mat.insertAdjacentHTML('beforeend', Array(Math.max(0, it.target / 100 - put.length)).fill(0).map((_, i, a) => !it.whole && i === a.length - 1 ? '<span class="slot more">one<br>more</span>' : `<span class="slot">${put.length + i + 1}</span>`).join(''));
    if (look(it).redraw) look(it).redraw(it);
    if (S.barOn && $('aid') && it.kind !== 'change') $('aid').innerHTML = bar(put, { target: it.target, start: 0, end: fm(it.target), cls: total > it.target ? 'over' : '' });
    fit();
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
    const need = kids.reduce((h, k) => h + Math.max(k.offsetHeight, k.scrollHeight), 0) + parseFloat(cs.rowGap || 0) * Math.max(0, kids.length - 1), room = scene.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (need > room + 1) scene.style.setProperty('--fit', Math.max(0.6, (room / need) * 0.98).toFixed(3));
  }

  /* ---------- the taps that solve it ---------- */
  function solve(it) {
    const by = (act, v) => `[data-act="${act}"][data-v="${v}"]`, own = look(it).solve && look(it).solve(it);
    if (own) return own;
    if (it.kind === 'place') return [{ sel: by('spot', it.answer), say: 'It goes here.' }];
    if (it.kind === 'card' && !S.done) return [{ sel: '.heldthing', say: 'I tap the card.' }, { sel: by('choose', it.answer), say: '' }];
    if (it.kind === 'till') {
      const scans = it.items.map((x, i) => i).filter((i) => !S.picked.includes(i)).map((i) => ({ sel: by('scan', i), say: '' }));
      if (it.notes) return scans.concat([{ sel: by('pick', it.answer), say: 'This note is enough.' }]);
      if (scans.length) return scans.concat(CD.fewest(it.target, it.trayCoins).map((v) => ({ sel: by('add', v), say: '' })), [{ sel: '#checkBtn', say: 'I press Pay.' }]);
    }
    if (it.kind === 'match') return [{ sel: by('hole', it.answer), say: 'Same shape, same colour, same size.' }];
    if (it.kind === 'find') return [{ sel: by('pick', it.answer), say: 'I press this one.' }];
    if (it.kind === 'more') return [{ sel: by('pick', it.answer), say: 'This one is worth more.' }];
    if (it.kind === 'sort') return it.keys.slice(S.done).map((k) => ({ sel: by('pot', k), say: window.CoinWords.POT[k] }));
    if (it.kind === 'deal') return [{ sel: by('deal', it.answer), say: 'This one costs less for each one.' }];
    if (it.kind === 'budget') {
      const best = it.shelf.map((x, i) => [x.price, i]).sort((a, b) => a[0] - b[0]).slice(0, it.need).map((x) => x[1]);
      return S.picked.filter((i) => !best.includes(i)).concat(best.filter((i) => !S.picked.includes(i))).map((i) => ({ sel: by('shelf', i), say: 'I choose this one.' }))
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
      return out.reverse().map((i) => ({ sel: `[data-act="remove"][data-i="${i}"]`, say: '' }))
        .concat(left.map((v) => { run += v; return { sel: by('add', v), say: v === 100 && it.trayCoins.length === 1 ? fm(run) : S.misses ? fm(v) : (it.kind === 'change' ? 'and ' + fm(v) + ' makes ' + fm(run) : (run === v ? 'I put in ' + fm(v) : 'and ' + fm(v) + ' makes ' + fm(run))) }; }))
        .concat([{ sel: '#checkBtn', say: window.CoinWords.step(it, 'check') }]);
    }
    return [{ sel: by('choose', it.answer), say: window.CoinWords.step(it, 'choose') }];
  }
  // change is counted up: small coins first to reach the next pound, then the big ones
  const countUp = (it, need) => { const f = (100 - it.price % 100) % 100; return it.paid >= 500 && f && it.target >= f ? CD.fewest(f, it.trayCoins).concat(CD.fewest(it.target - f, it.trayCoins)) : need.slice().sort((a, b) => a - b); };
  const same = (a, b) => a.slice().sort().join() === b.slice().sort().join();

  /* ---------- one item ---------- */
  function show(it) {
    S.it = it; S.put = []; S.picked = []; S.done = 0; S.misses = 0; S.support = 'none'; S.barOn = false; S.showTill = false; S.busy = false; S.peek = false; S.back1 = '';
    S.solved = false; S.token++;
    document.body.dataset.kind = it.kind; document.body.dataset.look = it.look || '';
    ask(it.prompt);
    $('tip').textContent = '';
    drawIt(it); redraw(); fit();
    scene.classList.remove('is-in'); void scene.offsetWidth; scene.classList.add('is-in');
  }
  function ask(words) { S.ask = words; $('promptText').textContent = words; }
  function fresh(stage, step) {
    let it, n = 0;
    do { it = CD.makeItem(stage - 1, step); } while (it.key === S.last && ++n < 30);
    S.last = it.key;
    return it;
  }
  function next() {
    clearTimeout(S.timer); stopIdle(); S.copy = null; S.demo = false;
    if (S.trip && S.trip.copy && nextPart()) return;       // still copying what Ollie showed
    if (S.back) {                                          // he asked to see it again: back to the puzzle he was on
      const b = S.back; S.back = null; S.plan = b.plan; S.trip = b.trip; begin(b.item); S.support = 'prompted';
      return;
    }
    if (S.trip && !S.trip.copy && nextPart()) return;
    if (S.trip && !S.trip.copy) { endTrip(); return; }
    if (S.trip || ladder.trip.wanted()) { startTrip(); return; }
    const plan = ladder.next();
    S.plan = plan; coach.updatePanel();
    if (plan.card === 'end') { S.paused = true; coach.endSitting(); endExtras(); return; }
    if (plan.card === 'expert') { S.paused = true; coach.endCard('expert'); endExtras(); return; }
    if (plan.card && STAGES[plan.stage].same) { S.paused = true; coach.stageCard(plan).then((ok) => { if (ok) next(); }); return; }
    if (plan.card) { watch(plan.stage, plan); return; }
    begin(fresh(plan.stage, plan.step));
  }
  /* ---------- a shopping trip: its parts one after the other, then one result for all of it ---------- */
  function startTrip() {
    S.trip = null; S.back = null; S.started = true; S.bought = []; S.paused = true;
    const p = ladder.trip.next(); S.plan = p; coach.updatePanel();
    if (p.card && STAGES[p.stage].same) { coach.stageCard(p).then((ok) => { if (ok) startTrip(); }); return; }
    if (p.card) { watch(p.stage, p); return; }
    const level = p.stage - TRIPS;
    S.trip = { level, plan: p, k: -1, parts: [CT.street(level, p.step)], clean: true };
    nextPart();
  }
  function nextPart() {
    const t = S.trip;
    if (++t.k >= t.parts.length) return false;
    S.plan = t.plan; begin(t.parts[t.k]);
    if (t.copy) S.copy = t.copy;
    return true;
  }
  function endTrip() {
    const t = S.trip; S.trip = null; S.paused = true;
    ladder.trip.result(t.plan, t.clean, { support: t.clean ? 'none' : 'assisted' });
    Stars.done({ kind: 'sitting', fullSitting: true, targetSitting: t.parts.filter((p) => !p.free).length });
    coach.updatePanel(); coach.endCard('sitting');
    $('endTitle').textContent = 'You did the shopping!'; $('endLine').textContent = 'You found it, paid for it and brought it home.';
    say('You did the shopping!'); endExtras('Your shopping');
  }
  // what one finished puzzle does to the levels: a trip waits until it is over
  function settle(clean, how) {
    if (S.trip) { S.trip.clean = S.trip.clean && clean; return null; }
    return ladder.result(S.plan, clean, how);
  }
  function begin(it) {
    S.paused = false; S.demo = false;
    show(it); showOllie(true);
    if (coach.guard) coach.guard.startItem();
    say(it.prompt);
    armIdle();
  }

  /* ---------- a tap ---------- */
  const allow = (slot) => S.demo || !coach.guard || coach.guard.checkTap(slot).allow;
  function act(el) {
    const it = S.it, a = el.dataset.act, v = el.dataset.v;
    if (!it || S.solved || S.busy || el.disabled) return;
    if (!S.demo) armIdle();
    if (look(it).act && look(it).act(el, it, a, v)) return;
    if (a === 'held') { document.querySelectorAll('.hole,.pot,.spot').forEach((h) => coach.pulse(h)); return; }
    if (a === 'add') {
      if (S.put.length >= 12) { tip('That is a lot of coins. Tap one to take it back.'); return; }
      if (it.own && S.put.length >= it.own.length) return;
      S.put.push(Number(v)); clink(1500 + 900 * Math.random()); redraw(); countOn();       // quick taps all count: the coin is down at once, and glides in
      const put = [...$('mat').querySelectorAll('[data-act="remove"]')].pop();
      if (put && !calm()) { put.style.opacity = 0; glide(el.querySelector('.coin,.note'), put.querySelector('.coin,.note'), 300).then(() => { put.style.opacity = ''; }); }
      return;
    }
    if (a === 'scan') {
      const i = Number(v), t = S.token;
      S.busy = true; clink(1900);
      glide(el.querySelector('.thing'), scene.querySelector('.receipt'), 420).then(() => {
        if (t !== S.token) return;
        S.busy = false; S.picked.push(i); scene.classList.remove('is-in'); DRAW.till(it); fit();
        if (S.picked.length === it.items.length) { ask(it.pay); if (!S.demo) { say(it.pay); armIdle(); } }
      });
      return;
    }
    if (a === 'tap') {
      const t = S.token; S.busy = true;
      glide(tray.querySelector('.cardpic'), scene.querySelector('.reader'), 480).then(() => {
        if (t !== S.token) return;
        S.busy = false; S.done = 1; clink(900); scene.classList.remove('is-in'); DRAW.card(it); fit(); ask(it.then);
        if (!S.demo) { say(it.then); armIdle(); }
      });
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
    if (a === 'spot') {
      if (v !== it.answer) { miss(el, it.tip, 'place'); return; }
      S.busy = true;
      glide(tray.querySelector('.cardpic,.coin,.note'), el.querySelector('.reader,.spotpic'), 520).then(() => { tray.innerHTML = ''; clink(v === 'reader' ? 900 : 1700); if (v === 'reader') el.querySelector('.rscreen').innerHTML = APPROVED; win(el); });
      return;
    }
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
  // paying with pound coins: Ollie counts them with him
  function countOn() { if (!S.demo && S.it.trayCoins.length === 1) say(fm(sum(S.put))); }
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
    if (it.kind === 'next' || it.kind === 'till') { if (it.whole) { miss(btn, 'That is ' + fm(total) + '. The price is ' + fm(it.price) + '.', d < 0 ? 'under' : 'over'); return; } miss(btn, d < 0 ? fm(total) + ' is not enough for ' + fm(it.price) + '.' : fm(total) + ' is too much. Fewer pounds will do.', d < 0 ? 'under' : 'over'); return; }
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
    if (it.free) { S.timer = setTimeout(next, it.rest || 1500); return; }          // nothing to get wrong: no star, just on
    if (S.copy) { tip('Well done!'); S.timer = setTimeout(next, 2200); return; }   // the same puzzle Ollie did: no star
    const clean = S.misses === 0, g = coach.guard ? coach.guard.finishItem(clean) : { ms: null, impulsive: false };
    if (clean) Stars.win(it.skill, null, meta({ impulsive: !!g.impulsive, ms: g.ms, hints: g.hints, el: el || scene }));
    const out = settle(clean, { support: S.support, impulsive: !!g.impulsive });
    tip(out && out.note ? out.note : CD.pick(['Well done!', 'That’s it.', 'Nice work!', 'Lovely!']), true);
    say(it.why || 'Well done!');
    coach.updatePanel();
    S.timer = setTimeout(next, it.why ? 3800 : /more|deal|card|till|next/.test(it.kind) ? 2900 : 2200);
  }
  /* The answer is the reward: the picture finishes itself. */
  function react(it) {
    if (look(it).react && look(it).react(it)) return;
    const buy = scene.querySelector('.forsale');
    if (it.kind === 'pay' || it.kind === 'next') {
      if (it.world === 'machine') { const h = scene.querySelector('.mhatch'); glide(buy, h, 800).then(() => { h.innerHTML = A.thing(it.item.id); }); if (!calm()) buy.style.opacity = 0; }
      else { glide(buy, scene.querySelector('.bagbox'), 800); if (!calm()) buy.style.opacity = 0; }
      if (it.kind === 'next' && !it.whole) changeLine(it.target - it.price);
      if (!S.demo) S.bought.push({ id: it.item.id, price: it.price });
    }
    if (it.kind === 'till') {
      if (it.notes) scene.insertAdjacentHTML('beforeend', '<div class="aid" id="aid"></div>');
      changeLine(it.answer - it.price); fit();
      if (!S.demo) it.items.forEach((x, i) => S.bought.push({ id: x.id, price: it.prices[i] }));
    }
    if (it.kind === 'budget') { DRAW.budget(it); scene.querySelectorAll('.is-in').forEach((x) => x.classList.add('is-right')); if (!S.demo) S.picked.forEach((i) => S.bought.push({ id: it.shelf[i].item.id, price: it.shelf[i].price })); tray.innerHTML = ''; }
    if (it.kind === 'more') worths(it);
    if (it.kind === 'same' || it.kind === 'pound' || it.kind === 'change') redraw();
    if (it.kind === 'count' && it.help === 2) scene.querySelector('.mbar').outerHTML = bar(it.order, { start: 0 });
    if (it.kind === 'cardok') {
      const c = scene.querySelector('.cardfly'), t = S.token; c.classList.add('tap');
      setTimeout(() => { if (t !== S.token) return; scene.querySelector('.rscreen').innerHTML = it.answer ? APPROVED : DECLINED; if (it.answer) scene.querySelector('.mjar').outerHTML = jar({ from: it.from, spent: it.price, see: it.see }); clink(900); }, calm() ? 0 : 700);
    }
    if (it.kind === 'card') scene.querySelector('.jnum').textContent = fm(it.answer);
    if (it.kind === 'off') scene.querySelector('.buy').insertAdjacentHTML('beforeend', A.tag(it.answer, { cls: 'now' }));
    if (it.kind === 'scale') tilt(0);
  }
  const changeLine = (p) => { $('aid').innerHTML = `<p class="note-line">Your change: ${fm(p)}</p>`; };
  const worths = (it) => { const m = Math.max.apply(null, it.coins); it.coins.forEach((v) => { const w = scene.querySelector(`[data-worth="${v}"]`); w.innerHTML = `<span class="wbar ${colourOf(v)}" style="width:${Math.max(3, v / m * 100)}%"></span><b>${v === 1 ? '1 penny' : v + ' pennies'}</b>`; }); };

  function miss(el, words, type) {
    const it = S.it;
    S.misses++;
    if (coach.guard && !S.demo) coach.guard.recordMiss((el && el.dataset.v) || 'check');
    if (S.misses === 1 && !S.copy) Stars.miss(it.skill, null, meta({ errorType: type || it.kind }));
    if (el) {
      el.classList.remove('wobble'); void el.offsetWidth; el.classList.add('wobble');
      if (/hole|spot|pick|choose|deal|jar|putback/.test(el.dataset.act)) { el.classList.add('is-gone'); el.disabled = true; }
    }
    tip(words);
    if (S.misses === 2) { S.support = 'assisted'; AID(it); }
    const left = document.querySelectorAll('.hole:not(:disabled),.spot:not(:disabled),[data-act="pick"]:not(:disabled),[data-act="choose"]:not(:disabled),[data-act="deal"]:not(:disabled),[data-act="jar"]:not(:disabled)').length;
    if (S.misses === 3 || left === 1) { S.support = 'assisted'; glowNext(); }
    if (S.misses >= 4) doIt();
    armIdle();
  }
  /* Second miss: the money bar (or a worked line) shows how it goes. */
  function AID(it) {
    const aid = $('aid');
    if (look(it).aid && look(it).aid(it)) { fit(); return; }
    if (it.kind === 'count') { if (it.help !== 2) aid.innerHTML = bar(it.order, { hideLast: true, start: 0 }); countAloud(it); }
    else if (it.kind === 'more') worths(it);
    else if (it.kind === 'enough') aid.innerHTML = reach(it.coins, it.price);
    else if (it.kind === 'cardok') aid.innerHTML = reach([it.from], it.price);
    else if (it.kind === 'till') { if (!it.notes) aid.innerHTML = reach(S.put, it.price); }
    else if (it.kind === 'budget') { S.showTill = true; DRAW.budget(it); }
    else if (it.kind === 'basket') { const p = it.prices, a = sum(p.map((x) => x - x % 100)), b = sum(p.map((x) => x % 100)); aid.innerHTML = `<p class="note-line">Pounds: ${fm(a)} &nbsp; Pence: ${b}p${b >= 100 ? ' (that is ' + fm(b) + ')' : ''}</p>`; }
    else if (it.kind === 'card') countBank();
    else if (it.kind === 'off') { const n = it.pct === 25 ? 4 : (it.pct === 50 ? 2 : 10), cut = it.pct === 20 ? 2 : 1; aid.innerHTML = `<div class="parts">${Array(n).fill(0).map((_, i) => `<span class="${i < cut ? 'cut' : ''}">${fm(it.price / n)}</span>`).join('')}</div>`; }
    else if (it.kind === 'deal') scene.querySelectorAll('.each').forEach((e) => e.classList.add('is-look'));
    else if (it.kind === 'next') aid.innerHTML = reach(S.put, it.price);
    else if (it.target != null && it.kind !== 'scale') { S.barOn = true; redraw(); }
    fit();
  }
  // the pounds that are left in the bank, counted one by one
  async function countBank() {
    const t = S.token, left = [...scene.querySelectorAll('.blocks > span:not(.spent)')];
    for (let i = 0; i < left.length; i++) {
      if (t !== S.token || (S.solved && !S.demo)) return;
      left[i].classList.add('is-count'); left[i].dataset.run = i + 1;
      if (S.demo || i < left.length - 1) say(fm((i + 1) * 100));
      await new Promise((r) => setTimeout(r, 800 / coach.demo.speed));
    }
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
      if (used.length < it.order.length || S.demo) say(fm(run));
      await new Promise((r) => setTimeout(r, 1050 / coach.demo.speed));
    }
  }
  window.addEventListener('resize', () => { if (S.it) fit(); });
  const stepEl = (s) => (s ? (s.get ? s.get() : document.querySelector(s.sel)) : null), doStep = (s, e) => (s.run ? s.run() : act(e));   // a step is a thing to tap (sel), or its own get() and run()
  function glowNext() { const e = stepEl(solve(S.it)[0]); if (e) e.classList.add('is-glow'); }
  /* Fourth miss: shown for him, then on. */
  async function doIt() {
    const it = S.it, t = S.token; S.support = 'assisted'; stopIdle();
    document.querySelectorAll('.is-glow').forEach((e) => e.classList.remove('is-glow'));
    tip('Let’s do this one together.');
    S.demo = true;
    const ok = await play(solve(it), () => t === S.token, 700);
    if (!ok) { S.demo = false; return; }
    S.demo = false; S.solved = true;
    if (!S.copy) { settle(false, { support: 'assisted' }); if (coach.guard) coach.guard.finishItem(false); }
    coach.updatePanel();
    S.timer = setTimeout(next, 2600);
  }
  async function play(steps, live, gap) {
    for (const s of steps) {
      await new Promise((r) => setTimeout(r, gap / coach.demo.speed));
      for (let n = 0; n < 40 && S.busy; n++) await new Promise((r) => setTimeout(r, 50));
      if (!live()) return false;
      const e = stepEl(s);
      if (e) { e.classList.add('is-glow'); await new Promise((r) => setTimeout(r, 350 / coach.demo.speed)); if (!live()) return false; doStep(s, e); if (s.run) e.classList.remove('is-glow'); if (s.say) say(s.say); }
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
      tip(S.ask);
      const row = tray.children.length ? tray.firstElementChild : scene.querySelector('.spread,.deals,.belt,.counter');
      if (row) coach.pulse(row);
      armIdle();
    }, 13000);
  }

  /* ---------- Watch me: a short show, Ollie does one on the paper stage, then the child copies it ---------- */
  // say it, and go on when it has been said (never faster than ms)
  const tell = (words, ms, tok) => { const w = window.CoinWords.spoken(words); return Promise.all([w ? coach.tell(w, tok) : null, coach.wait(ms, tok)]); };
  // p = the ladder's card, or null when somebody asked to see it again
  async function watch(stage, p) {
    clearTimeout(S.timer); stopIdle(); coach.stopDemo(); coach.hideAllCards(); showOllie(false);
    const tok = coach.demo.token, st = STAGES[stage], isNew = !!p && p.card !== 'again';
    coach.demo.running = true; S.paused = true; S.copy = null;
    if (p) {
      S.plan = p;
      coach.kindCard(stage, !isNew ? 'again' : (p.card === 'challenge' ? 'challenge' : 'new'));
      if (isNew) $('newKindSmall').textContent = (stage > TRIPS ? 'Shopping trip. ' : stage > MAIN ? 'Coin sums. ' : 'Stage ' + stage + ' of ' + MAIN + '. ') + 'Watch me do the first one.';
      coach.showCard('newKindCard');
      if (isNew) await coach.tell('Here’s a new puzzle.', tok);
      await coach.wait(isNew ? 900 : 2200, tok);
    }
    await coach.stageIn(tok);
    const beats = st.show && stage <= TRIPS ? st.show : [], its = stage > TRIPS ? CT.demo(stage - TRIPS) : [CD.makeItem(stage - 1, 0)];
    S.demo = true; S.solved = true; S.put = []; S.picked = []; S.done = 0;
    const steps = its.map((x) => solve(x).length);
    if (beats.length) draw(beats[0]); else show(its[0]);
    await coach.stageOpen(beats.length + (its[0].kind === 'count' ? 1 : 0) + CD.sum(steps), tok, !isNew);
    for (const b of beats) { await beat(b, tok); coach.bead(); }
    for (let n = 0; n < its.length; n++) { if (n) await coach.wait(1500, tok); await showOne(its[n], steps[n], tok); }
    await coach.wait(1300, tok);
    if (p) ladder.shown(p);
    S.example = { item: its[0], items: its, stage };
    await coach.handOver(tok);                             // calls yourTurn() when he takes the hand
  }
  // Ollie does one puzzle
  async function showOne(it, steps, tok) {
    S.demo = true; show(it);
    await tell(window.CoinWords.doing(it), 900, tok);
    if (it.kind === 'count') { countAloud(it); await coach.wait(1050 * it.order.length + 200, tok); coach.bead(); }
    if (it.kind === 'enough') { $('aid').innerHTML = reach(it.coins, it.price); fit(); }
    let run = sum(it.start || []) + (it.kind === 'change' ? it.price : 0);
    for (let k = 0; k < steps; k++) {
      await coach.until(() => !S.busy, tok, 3000);
      const s = solve(it)[0], e = stepEl(s);                // solve() starts from what is already done
      if (!e) break;
      const a = e.dataset.act, v = e.dataset.v;
      await coach.point(e, tok, null);
      doStep(s, e);
      if (a === 'add') run += Number(v);
      if (/^(tap|scan|bank|tapcard|tapit|jar|putback|swap|week|paybill)$/.test(a)) await coach.until(() => !S.busy, tok, 3000);
      if (a === 'tap') { countBank(); await coach.wait(850 * it.answer / 100, tok); }
      await tell(s.run ? s.say : window.CoinWords.step(it, a, a === 'add' ? Number(v) : v, run), s.run ? 160 : 700, tok);
      coach.bead();
    }
  }
  // He has taken the hand: his first go is the very puzzle Ollie just did.
  function yourTurn() {
    const x = S.example; S.example = null; S.demo = false;
    if (!x) { next(); return; }
    if (x.stage > TRIPS) { S.trip = { copy: x, plan: S.plan, k: -1, parts: x.items, clean: true }; nextPart(); return; }
    begin(x.item); S.copy = x;
  }
  // Ollie waits in the corner: tap him to see it again, then carry on with the same puzzle.
  let ollieBtn = null;
  function showOllie(on) {
    if (!ollieBtn && coach.turn) ollieBtn = coach.turn.againButton(document.querySelector('.prompt'), showMeAgain);
    if (ollieBtn) ollieBtn.hidden = !on;
  }
  function showMeAgain() {
    if (S.paused || S.solved || S.busy || S.demo || coach.demo.running) return;
    const n = S.copy ? S.copy.stage : S.plan.stage;
    if (!S.copy) S.back = { item: S.it, plan: S.plan, trip: S.trip };
    S.trip = null; watch(n, null);
  }

  /* One short beat of the show: a picture and one sentence. */
  function draw(b) {
    S.solved = true; S.token++; document.body.dataset.kind = 'show'; document.body.dataset.look = '';
    $('promptText').textContent = b.say || '\u00a0'; $('tip').textContent = ''; tray.innerHTML = '';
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
      cardpic: () => `<div class="counter"><span class="bigcard">${A.card}</span></div>`,
      tapin: () => `<div class="counter">${reader(APPROVED, 'big', `<div class="cardfly tap">${A.card}</div>`)}</div>`,
      pounds: () => `<div class="spread row">${b.c.map((v, i) => `<span class="still" data-n="${i}">${A.coin(v)}</span>`).join('')}</div>`,
      receipt: () => { const n = b.upto || b.prices.length; return `<div class="counter tillrow"><div class="belt">${b.items.map((x, i) => `<span class="scanme ${i < n ? 'is-done' : ''}">${A.thing(x)}${A.tag(b.prices[i])}</span>`).join('')}</div>${receipt(b.items, b.prices.slice(0, n), n === b.prices.length)}</div>`; },
      blocks: () => `<div class="counter">${reader(b.spent ? APPROVED : 'Ready', '', `<div class="cardfly ${b.spent ? 'tap' : ''}">${A.card}</div>`)}${jar({ from: b.from, spent: b.spent, see: 0 })}</div>`,
      deal: () => `<div class="deals"><span class="deal"><span class="lots n${b.n}">${Array(b.n).fill(A.thing(b.item)).join('')}</span><span class="shelflabel"><span class="dline">${b.n} for <b>${fm(b.price)}</b></span><span class="each">${fm(b.price / b.n)} each</span></span></span></div>`,
      off: () => `<div class="counter"><div class="buy big">${A.thing('ball')}${A.tag(b.price, { was: true })}<span class="sale">${b.pct}%<small>off</small></span>${A.tag(b.price * (100 - b.pct) / 100, { cls: 'now' })}</div></div>`
    };
    scene.innerHTML = H[b.t] ? H[b.t]() : LOOKS.digital.beats[b.t](b); fit();
    scene.classList.remove('is-in'); void scene.offsetWidth; scene.classList.add('is-in');
  }
  async function beat(b, tok) {
    draw(b);
    if (b.t === 'names') {
      for (const v of b.c) {
        const e = scene.querySelector(`[data-v="${v}"]`); e.classList.add('is-win');
        $('promptText').textContent = CD.coinByValue(v).label; await tell(CD.coinByValue(v).spoken + '.', 1200, tok); e.classList.remove('is-win');
      }
      return;
    }
    await tell(b.say, b.t === 'break' ? 1400 + 300 * b.c : 1800, tok);
    if (b.count) {
      let run = 0;
      for (let i = 0; i < b.c.length; i++) {
        run += b.c[i];
        const e = scene.querySelector(`[data-n="${i}"]`); e.classList.add('is-count'); e.dataset.run = fm(run);
        await tell(fm(run), 750, tok);
      }
      await coach.wait(500, tok);
    }
  }

  /* ---------- the end of a sitting: what he bought ---------- */
  function endExtras(words) {
    const open = ladder.trip.open() > 0;                    // once trips are open, going shopping is the big button
    $('goShopBtn').hidden = !open; $('goShopBtn').textContent = words ? 'Go shopping again' : 'Go shopping'; $('keepGoingBtn').classList.toggle('lh-btn--primary', !open);
    $('endBag').innerHTML = (S.bought.length ? `<p class="small">${words || 'In your bag today'}</p><div class="bagrow">${S.bought.slice(-8).map((b) => A.thing(b.id)).join('')}</div>` : '') + window.CoinHome.slip();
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
      const src = drag.el.querySelector('.coin,.note,.cardpic,.thing') || drag.el.firstElementChild, r = src.getBoundingClientRect(), g = src.cloneNode(true);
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
    if (d.el.dataset.act === 'add' && S.it.own && S.put.length >= S.it.own.length) return;
    if (d.el.dataset.act === 'add') { S.put.push(Number(d.el.dataset.v)); clink(1700); redraw(); countOn(); armIdle(); }
    else if (look(S.it).act) { S.dropped = true; act(d.el); S.dropped = false; }      // already carried there: no second glide
    else if (t.dataset.act) act(t);
  }
  window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);

  /* ---------- begin ---------- */
  $('sayBtn').addEventListener('click', () => { if (!coach.demo.running && S.it) say(S.ask); });
  $('startPic').innerHTML = [2, 50, 100].map((v) => A.coin(v)).join('');
  if (window.CoinPlay) window.CoinPlay.setup({ coach, say, at: ladder.at, clink, glide, calm, reach, S, onClose: () => { if (S.started) { coach.hideAllCards(); next(); } else coach.showCard('startCard'); } });
  coach.bind();
  // the 👪 panel: the side path under its own heading, and its switch
  const row = $('gpStages'), sideBtns = [...row.children].slice(MAIN, TRIPS), tripBtns = [...row.children].slice(TRIPS), sideRow = document.createElement('div');
  sideRow.className = 'gp-row'; sideBtns.forEach((b, i) => { b.textContent = (i + 1) + '. ' + CD.STAGES[MAIN + i].name; sideRow.appendChild(b); });
  row.after(sideRow); sideRow.insertAdjacentHTML('beforebegin', '<p class="gp-label">Coin sums, the side path (3 puzzles in the middle of a sitting; they never hold him back)</p><div class="gp-row"><button type="button" class="gp-btn" id="gpSums"></button></div>');
  const tripRow = document.createElement('div'); tripRow.className = 'gp-row'; tripBtns.forEach((b, i) => { b.textContent = (i + 1) + '. ' + CT.STAGES[i].name; tripRow.appendChild(b); });
  sideRow.after(tripRow); tripRow.insertAdjacentHTML('beforebegin', '<p class="gp-label">Shopping trips (a whole trip each time; they open as he goes along, or when you pick one)</p>');
  window.CoinHome.setup({ ladder, clink, after: tripRow });
  $('grownupsBtn').addEventListener('click', window.CoinHome.draw);
  sideBtns.forEach((b) => b.addEventListener('click', drawSums));
  $('goShopBtn').addEventListener('click', () => { coach.hideAllCards(); startTrip(); });
  $('startShopBtn').hidden = !ladder.trip.open();
  $('startShopBtn').addEventListener('click', () => { coach.hideAllCards(); startTrip(); });
  function drawSums() { $('gpSums').textContent = 'Coin sums: ' + (ladder.sumsOff ? 'off' : 'on'); $('gpSums').classList.toggle('active', !ladder.sumsOff); }
  $('gpSums').addEventListener('click', () => { ladder.setSums(ladder.sumsOff); drawSums(); coach.updatePanel(); });
  drawSums();
  /* what the other files with puzzles may use */
  const G = { S, CD, A, scene, tray, $, fm, sum, say, tip, ask, clink, glide, calm, fit, redraw, win, miss, armIdle, coinBtn, checkBtn, reader, reach, yesNo, APPROVED, DECLINED, DRAW, coach, solve };
  Object.keys(window.CoinLooks || {}).forEach((k) => { LOOKS[k] = window.CoinLooks[k](G); });
  coach.updatePanel(); coach.showCard('startCard');

  window.coinsGame = { ladder, coach, startTrip, S, solve, act, show, next, watch: (n) => watch(n, null), speed: (n) => { coach.demo.speed = n; }, item: () => S.it };
})();
