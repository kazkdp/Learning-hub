/* UK Coins & Shopping – the shopping trip's screens (window.CoinLooks.trip, used by game.js for every item with look: 'trip').
   trip-data.js says what is in a trip, trip-art.js has the pictures, trip.css the look, and game.js runs the parts one after the other. */
(function () {
  'use strict';
  const T = window.TripArt, CT = window.CoinTrip;
  window.CoinLooks = window.CoinLooks || {};
  window.CoinLooks.trip = (G) => {
    const { S, CD, A, scene, tray, $, fm, sum, tip, clink, glide, win, miss, armIdle } = G;
    const by = (act, v) => `[data-act="${act}"][data-v="${v}"]`, isOne = (it) => it.list.length === 1;
    const name = (id) => CT.GOODS[id].name;
    // the plan at the top: where he is in the trip
    const strip = (it) => { const p = CT.plan(it.level, it.calc ? 1 : 0); $('tripPlan').innerHTML = T.strip(p, p.indexOf(it.part)); };
    // the picture list: each thing with a box to tick
    const list = (it, got) => `<div class="mylist"><b>My list</b><ul>${it.list.map((g) => `<li class="${got.includes(g.id) ? 'is-got' : ''}" data-list="${g.id}"><i class="tickbox"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13 L10 19 L21 5"/></svg></i>${A.thing(g.id)}<span>${name(g.id)}</span></li>`).join('')}</ul></div>`;
    const basketOf = (ids) => T.basket(ids.map((id) => A.thing(id)).join(''));
    const receipt = (it) => `<span class="receipt"><b>${CT.shopOf(it.shop).name}</b>${it.list.map((g) => `<span>${name(g.id)}<i>${fm(g.price)}</i></span>`).join('')}<strong>Total<i>${fm(it.price)}</i></strong></span>`;
    const things = (it) => it.list.map((g) => A.thing(g.id, 'forsale')).join('');

    const DRAW = {
      street(it) {
        scene.innerHTML = `<div class="street n${it.shops.length}">${it.shops.map((s) => `<button type="button" class="shop" data-act="go" data-v="${s.id}">${T.shopfront(s.id, s.name)}</button>`).join('')}</div>`;
        tray.innerHTML = '';
      },
      shelves(it) {
        scene.innerHTML = `<div class="shelves n${it.goods.length}">${it.goods.map((g, i) => `<button type="button" class="onshelf ${S.picked.includes(g.id) ? 'is-taken' : ''}" data-act="get" data-v="${g.id}" data-drag aria-label="${name(g.id)}, ${fm(g.price)}" ${S.picked.includes(g.id) ? 'disabled' : ''}><span class="stand">${A.thing(g.id)}</span><span class="edge"><b>${fm(g.price)}</b></span></button>`).join('')}</div>`;
        tray.innerHTML = list(it, S.picked) + `<div class="mybasket" data-drop>${basketOf(S.picked)}</div>`;
      },
      calc(it) {
        scene.innerHTML = `<div class="addup">${it.list.map((g) => `<div class="buy" data-price="${g.id}">${A.thing(g.id)}${A.tag(g.price)}</div>`).join('<span class="plus">+</span>')}</div><div class="aid" id="aid"></div>`;
        tray.innerHTML = '<div class="kp" id="keypad"></div>';
        S.guide = false;
        S.pad = window.Keypad.create($('keypad'), { skin: 'green', mode: 'basic', keyboard: true,
          accept: (k) => (S.demo || S.solved || S.paused || G.coach.demo.running || S.it !== it ? null : S.guide ? k === nextKey(it) || null : true),
          sound: () => clink(1200),
          onChange: () => { if (S.it !== it) return; if (!S.demo) armIdle(); mark(it); if (S.guide) glow(it); },
          onEquals: (ev) => { if (S.it === it) equals(it, ev); } });
        S.pad.keys(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '+', '=', 'C', '⌫']);
      },
      enough(it) {
        scene.innerHTML = `<div class="moneyscene"><div class="buy">${isOne(it) ? A.thing(it.list[0].id) : basketOf(it.list.map((g) => g.id))}${A.tag(it.price)}</div>
          ${it.by === 'card' ? window.DigitalArt.jar({ from: it.have, see: 2 }) : ''}<div class="purseside" ${it.by === 'card' ? 'hidden' : ''}>${A.pic('purse', 'pursepic')}<div class="inpurse" id="inpurse">${it.coins.map((v) => `<span class="still">${A.coin(v)}</span>`).join('')}</div><span class="total" id="have">You have ${fm(it.have)}</span></div></div><div class="aid" id="aid"></div>`;
        tray.innerHTML = G.yesNo('Yes, enough', 'No, not enough');
      },
      // too much: which thing goes back on the shelf?
      putback(it) {
        const now = it.list.filter((g) => g.id !== S.back1), t = sum(now.map((g) => g.price));
        scene.innerHTML = `<div class="moneyscene backs">${it.list.map((g) => `<button type="button" class="buy backb ${g.id === S.back1 ? 'is-taken' : ''}" data-act="putback" data-v="${g.id}" aria-label="Put back the ${name(g.id)}, ${fm(g.price)}">${A.thing(g.id)}${A.tag(g.price)}</button>`).join('')}</div><div class="aid" id="aid"></div>`;
        tray.innerHTML = `<div class="tally"><span>Total <b class="${t > it.have ? 'is-over' : 'is-ok'}">${fm(t)}</b></span><span>${it.by === 'card' ? 'In the bank' : 'You have'} <b>${fm(it.have)}</b></span></div>`;
      },
      // sold out: anything else in the shop will do
      instead(it) {
        const out = (g) => g.id === it.sold, mine = (g) => it.list.some((x) => x.id === g.id);
        scene.innerHTML = `<div class="shelves n${it.goods.length}">${it.goods.map((g) => `<button type="button" class="onshelf ${out(g) ? 'is-sold' : ''}" data-act="swap" data-v="${g.id}" aria-label="${name(g.id)}${out(g) ? ', sold out' : ''}" ${mine(g) ? 'disabled' : ''}><span class="stand">${A.thing(g.id)}</span><span class="edge"><b>${out(g) ? 'Sold out' : fm(g.price)}</b></span></button>`).join('')}</div>`;
        tray.innerHTML = list(it, []); tray.querySelector(`[data-list="${it.sold}"]`).classList.add('is-look');
      },
      // S.done: 0 = the card is in his hand, 1 = he has tapped it
      bytap(it) {
        const t = S.done, says = !t ? `<span>${fm(it.price)}<small>Tap card</small></span>` : it.fail ? '<span class="rno">Not working</span>' : G.APPROVED;
        scene.innerHTML = T.counter(fm(it.price), things(it)).replace('<div class="tillbox">', `<div class="tapside" data-drop>${G.reader(says)}</div>$&`) + '<div class="aid" id="aid"></div>';
        tray.innerHTML = t && it.fail ? `<div class="choices">${it.options.map((o) => `<button type="button" class="ans wide" data-act="choose" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`
          : `<div class="onecoin">${t ? '' : `<button type="button" class="cbtn heldthing" data-act="tapit" data-drag aria-label="Bank card">${A.card}</button>`}</div>`;
      },
      next(it) {
        scene.innerHTML = `${T.counter(fm(it.price), things(it))}<div class="matwrap"><div class="mat" id="mat" data-drop></div><div class="aid" id="aid"></div></div>`;
        tray.innerHTML = `<div class="purse own"><div class="purse-coins">${it.own.map((v, i) => G.coinBtn(v, 'add', { drag: 1, cls: 'mine' })).join('')}</div>${G.checkBtn('Pay')}</div>`;
      },
      find(it) {
        scene.innerHTML = `${T.counter(fm(it.price), things(it))}<div class="aid" id="aid"></div>`;
        tray.innerHTML = `<div class="purse own notes"><div class="purse-coins">${it.coins.map((v) => G.coinBtn(v, 'pick')).join('')}</div></div>`;
      },
      take(it) {
        const t = (v, inside, label) => `<button type="button" class="takeme t-${v}" data-act="take" data-v="${v}" data-drag aria-label="${label}">${inside}</button>`;
        scene.innerHTML = `<div class="taking">${it.change.length ? t('change', `<span class="cointray">${it.change.map((v) => A.coin(v)).join('')}</span><em>Change ${fm(it.back)}</em>`, 'Your change, ' + fm(it.back)) : ''}${t('receipt', receipt(it), 'Your receipt')}${t('bag', `<span class="fullbag"><span class="peek">${it.list.map((g) => A.thing(g.id)).join('')}</span>${A.bag}</span>`, 'Your bag')}</div>`;
        tray.innerHTML = `<div class="mine2" data-drop>${A.pic('purse', 'pursepic')}<span class="hand" id="hand"></span></div>`;
      },
      home(it) {
        scene.innerHTML = `<div class="kitchen">${['fridge', 'cupboard', 'toybox'].map(T.place).join('')}</div>`;
        it.list.filter((g) => S.picked.includes(g.id)).forEach((g) => { scene.querySelector('.' + CT.GOODS[g.id].home + ' .inplace').insertAdjacentHTML('beforeend', A.thing(g.id)); });
        tray.innerHTML = list(it, S.picked) + `<div class="unpack">${it.list.filter((g) => !S.picked.includes(g.id)).map((g) => `<button type="button" class="unbag" data-act="unpack" data-v="${g.id}" data-drag aria-label="Put the ${name(g.id)} away">${A.thing(g.id)}</button>`).join('')}</div>`;
      }
    };
    // drawing again after a tap: nothing settles in from the start
    const again = (it) => { scene.classList.remove('is-in'); DRAW[it.kind](it); G.fit(); };

    /* ---------- the calculator ---------- */
    const typed = () => S.pad.view().typed || [];          // empty again after =
    // the keys that are still to press: when what is on the screen can't become the sum, clear first
    function keysLeft(it) {
      const all = CT.keys(it.list), now = typed();
      return now.every((k, i) => k === all[i]) ? all.slice(now.length) : ['C'].concat(all);
    }
    const nextKey = (it) => keysLeft(it)[0];
    const glow = (it) => { S.pad.glow(S.solved ? null : nextKey(it)); };
    // the price he is typing now is lifted; the ones that are in get a tick
    function mark(it) {
      const nums = typed().join('').split('+').map(Number);
      const left = nums.slice(0, -1);
      it.list.forEach((g) => {
        const e = scene.querySelector(`[data-price="${g.id}"]`), i = left.findIndex((x) => Math.round(x * 100) === g.price);
        if (i >= 0) left.splice(i, 1);
        if (e) e.classList.toggle('is-in-sum', i >= 0);
      });
    }
    function equals(it, ev) {
      if (S.solved) return;
      const got = Math.round(ev.result * 100), plus = (ev.typed || []).filter((k) => k === '+').length;
      if (got === it.price) { S.pad.glow(null); win($('keypad')); return; }
      if (plus < it.list.length - 1) { tip('Press plus, then type the next price.'); return; }
      miss($('keypad'), 'That is not it. Press C and type the prices again.', 'calculator');
    }

    /* ---------- the hooks game.js calls ---------- */
    function solve(it) {
      if (it.kind === 'street') return [{ sel: by('go', 'corner'), say: '' }];
      if (it.kind === 'shelves') return it.list.filter((g) => !S.picked.includes(g.id)).map((g) => ({ sel: by('get', g.id), say: 'I put it in my basket.' }));
      if (it.kind === 'putback') return it.list.filter((g) => CT.backWorks(it, g.id)).slice(0, 1).map((g) => ({ sel: by('putback', g.id), say: '' }));
      if (it.kind === 'instead') return it.goods.filter((g) => !it.list.some((x) => x.id === g.id)).slice(0, 1).map((g) => ({ sel: by('swap', g.id), say: '' }));
      if (it.kind === 'bytap') return (S.it === it && S.done ? [] : [{ sel: '[data-act="tapit"]', say: '' }]).concat(it.fail ? [{ sel: by('choose', 1), say: '' }] : []);
      if (it.kind === 'take') return ['change', 'receipt', 'bag'].filter((v) => scene.querySelector(by('take', v) + ':not(:disabled)')).map((v) => ({ sel: by('take', v), say: '' }));
      if (it.kind === 'home') return it.list.filter((g) => !S.picked.includes(g.id)).map((g) => ({ sel: by('unpack', g.id), say: '' }));
      if (it.kind === 'calc') {
        const all = S.it === it && S.pad ? keysLeft(it) : CT.keys(it.list);
        let price = all.length === CT.keys(it.list).length ? 0 : -1;
        return all.map((k, i) => {
          const first = i === 0 && k !== 'C' && !typedNow(it);
          const words = first ? 'I type the first price.' : k === '+' ? 'I press plus.' : k === '=' ? 'I press equals.' : typedNow(it) && lastTyped(it) === '+' && i === 0 ? 'I type the next price.' : '';
          return { get: () => S.pad.keyEl(k), run: () => S.pad.press(k), say: words };
        });
      }
      return null;
    }
    const typedNow = (it) => S.it === it && S.pad && typed().length > 0, lastTyped = (it) => (typedNow(it) ? typed().slice(-1)[0] : '');

    function act(el, it, a, v) {
      if (a === 'go') {
        el.classList.add('is-right'); clink(1300); S.trip.parts = S.trip.parts.concat(CT.build(it.level, S.trip.plan.step, v)); S.trip.shop = v;
        it.rest = 700; win(null); return true;
      }
      if (a === 'get') {
        if (!it.list.some((g) => g.id === v)) { if (S.demo || !G.coach.guard || G.coach.guard.checkTap(v).allow) miss(el, 'That is not on your list. Look at the picture.', 'not-on-list'); return true; }
        const t = S.token; S.busy = true;
        glide(el.querySelector('.thing'), tray.querySelector('.bk-in'), 620).then(() => {
          if (t !== S.token) return;
          S.busy = false; S.picked.push(v); clink(1500); again(it);
          if (S.picked.length === it.list.length) win(null);
        });
        return true;
      }
      if (a === 'putback') {
        if (!CT.backWorks(it, v)) { if (S.demo || !G.coach.guard || G.coach.guard.checkTap(v).allow) miss(el, 'It is still too much. Try another thing.', 'still-over'); return true; }
        const t = S.token; S.busy = true; S.back1 = v; el.classList.add('is-taken'); clink(1200);
        if (S.trip && !S.trip.copy) S.trip.parts = S.trip.parts.slice(0, S.trip.k + 1).concat(CT.finish(it, CT.without(it, v)));
        setTimeout(() => { if (t !== S.token) return; S.busy = false; again(it); win(null); }, G.still() ? 0 : 500);
        return true;
      }
      if (a === 'swap') {
        const t = S.token; S.busy = true;
        glide(el.querySelector('.thing'), tray.querySelector(`[data-list="${it.sold}"]`), 620).then(() => {
          if (t !== S.token) return;
          S.busy = false; clink(1500);
          const now = CT.swapped(it, v); tray.innerHTML = list(Object.assign({}, it, { list: now }), []);
          if (S.trip && !S.trip.copy) S.trip.parts = S.trip.parts.slice(0, S.trip.k + 1).concat(CT.afterList(it, now));
          win(null);
        });
        return true;
      }
      if (a === 'tapit') {
        const t = S.token; S.busy = true;
        glide(el.querySelector('.cardpic'), scene.querySelector('.reader'), 520).then(() => {
          if (t !== S.token) return;
          S.busy = false; S.done = 1; clink(it.fail ? 500 : 900); again(it);
          if (!it.fail) { win(null); return; }
          G.ask(it.then); if (!S.demo) { G.say(it.then); armIdle(); }
        });
        return true;
      }
      if (a === 'take') {
        const t = S.token; S.busy = true; el.disabled = true;
        const to = v === 'change' ? tray.querySelector('.pursepic') : $('hand');
        glide(el.firstElementChild, to, 620).then(() => {
          if (t !== S.token) return;
          S.busy = false; el.classList.add('is-taken'); clink(v === 'change' ? 2100 : 1300);
          if (v !== 'change') $('hand').insertAdjacentHTML('beforeend', v === 'bag' ? A.bag : '<span class="minislip"></span>');
          if (!scene.querySelector('.takeme:not(:disabled)')) win(null);
        });
        return true;
      }
      if (a === 'unpack' || a === 'put') {
        const e = a === 'unpack' ? el : tray.querySelector('.unbag'); if (!e) return true;
        const id = e.dataset.v, t = S.token; S.busy = true;
        glide(e.querySelector('.thing'), scene.querySelector('.' + CT.GOODS[id].home + ' .inplace'), 700).then(() => {
          if (t !== S.token) return;
          S.busy = false; S.picked.push(id); clink(1300); again(it);
          const row = tray.querySelector(`[data-list="${id}"]`); if (row) row.classList.add('is-new');
          if (S.picked.length === it.list.length) win(null);
        });
        return true;
      }
      return false;
    }
    // his own coins: the ones on the counter are not in his purse any more
    function redraw(it) {
      if (it.own) [...tray.querySelectorAll('.mine')].forEach((b, i, all) => { const out = i >= all.length - S.put.length; b.classList.toggle('is-out', out); b.disabled = out; });
    }
    function react(it) {
      if (it.kind === 'calc') {
        const shown = String(it.price / 100);
        scene.querySelectorAll('.buy').forEach((e) => e.classList.add('is-in-sum'));
        $('aid').innerHTML = `<p class="note-line">${/\.\d$/.test(shown) ? `The calculator says ${shown}. That is ${fm(it.price)}.` : `Altogether: ${fm(it.price)}`}</p>`;
        G.fit(); return true;
      }
      if (it.kind === 'enough') {
        if (it.answer) { $('aid').innerHTML = `<p class="note-line">Yes. ${fm(it.have)} is enough.</p>`; G.fit(); return true; }
        if (!it.more.length) { $('aid').innerHTML = `<p class="note-line">${fm(it.have)} is not enough.</p>`; G.fit(); return true; }
        if (it.by === 'card') {
          scene.querySelector('.mjar').outerHTML = window.DigitalArt.jar({ from: it.have + it.more[0], see: 2 });
          $('aid').innerHTML = `<p class="note-line">${fm(it.have)} is not enough. A grown-up puts ${fm(it.more[0])} more in your bank.</p>`; G.fit(); return true;
        }
        const all = it.coins.concat(it.more);
        $('inpurse').insertAdjacentHTML('beforeend', it.more.map((v) => `<span class="still is-more">${A.coin(v)}</span>`).join(''));
        $('have').textContent = 'You have ' + fm(sum(all));
        $('aid').innerHTML = `<p class="note-line">${fm(it.have)} is not enough. You ask for more, and get ${fm(sum(it.more))}.</p>`; G.fit(); return true;
      }
      if (it.kind === 'next' || it.kind === 'find') {
        const till = scene.querySelector('.tillbox'), from = it.kind === 'find' ? tray.querySelector('.is-right .note') : scene.querySelector('.mat .coin');
        glide(from, till, 700); clink(900); till.classList.add('is-paid');
        const paid = it.kind === 'find' ? it.answer : it.target;
        $('aid').innerHTML = `<p class="note-line">${paid > it.price ? 'Your change: ' + fm(paid - it.price) : 'You have paid.'}</p>`; G.fit();
        if (it.kind === 'next') { const m = $('mat'); m.innerHTML = ''; m.classList.add('is-gone2'); }
        return true;
      }
      if (it.kind === 'putback') { $('aid').innerHTML = `<p class="note-line">${it.why}</p>`; G.fit(); return true; }
      if (it.kind === 'bytap') { $('aid').innerHTML = `<p class="note-line">${it.fail ? 'That is OK. This happens.' : `You have paid. ${fm(it.have - it.price)} is left in the bank.`}</p>`; G.fit(); return true; }
      if (it.kind === 'home') { if (!S.demo && !S.copy) S.bought = it.list.map((g) => ({ id: g.id, price: g.price })); return true; }
      return it.free || it.kind === 'shelves';
    }
    function aid(it) {
      if (it.kind === 'shelves') { const want = it.list.find((g) => !S.picked.includes(g.id)), row = tray.querySelector(`[data-list="${want.id}"]`); if (row) row.classList.add('is-look'); return true; }
      if (it.kind === 'calc') { S.guide = true; tip('Press the key that glows.'); S.pad.press('C'); glow(it); return true; }
      if (it.kind === 'putback') { scene.querySelectorAll('.ptag').forEach((e) => e.classList.add('is-look')); return true; }
      if (it.kind === 'bytap') return true;
      if (it.kind === 'find') { const p = it.coins.filter((v) => v < it.price); $('aid').innerHTML = p.length ? G.reach([Math.max.apply(null, p)], it.price) : ''; return true; }
      return false;
    }
    return { DRAW: Object.assign({}, ...Object.keys(DRAW).map((k) => ({ [k]: (it) => { strip(it); DRAW[k](it); } }))), solve, act, react, aid, redraw };
  };
})();
