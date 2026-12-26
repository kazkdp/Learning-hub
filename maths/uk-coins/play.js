/* UK Coins & Shopping – the money games (window.CoinPlay): four short games to play for fun with what he already knows.
   Coin pairs (from the start) · Clear the tray (with Count coins to 20p) · Be the shopkeeper (with Give the next pound: is it enough pounds? With Pay the price: is it exact?) · Check the receipt (with Pay for your basket).
   No stars, no score, no clock: they never touch the ladder. Each ends by itself with "Play again" and "Back". */
(function () {
  'use strict';
  const CD = window.CoinsData, A = window.CoinArt, fm = CD.formatMoney, sum = CD.sum, $ = (id) => document.getElementById(id);
  let X = null, live = 0;
  const later = (ms, f) => { const t = live; setTimeout(() => { if (t === live) f(); }, ms); };
  const GAMES = [
    { id: 'pairs', name: 'Coin pairs', line: 'Find two that match', from: 'match-coin', pic: () => A.coin(20) + A.coin(20) },
    { id: 'clear', name: 'Clear the tray', line: 'Make the same amount again and again', from: 'count-small', pic: () => A.pic('moneybox', 'tillpic') },
    { id: 'shop', name: 'Be the shopkeeper', line: 'Check the money', from: 'next-pound', or: 'pay-exact', pic: () => A.pic('till', 'tillpic') },
    { id: 'slip', name: 'Check the receipt', line: 'Is one line wrong?', from: 'basket', pic: () => '<span class="receipt tiny"><b>Shop</b><span>milk<i>£2</i></span><span>bread<i>£1</i></span></span>' }
  ];
  function say(t) { $('playSay').textContent = t; X.say(t); }
  function open() {
    live++; X.S.paused = true; X.S.token++; X.S.back = null; clearTimeout(X.S.timer); X.coach.hideAllCards();
    $('playroom').hidden = false; $('playTitle').textContent = 'Money games'; $('playSay').textContent = '';
    $('playMain').innerHTML = `<div class="pmenu">${GAMES.filter((g) => X.at(g.from) || (g.or && X.at(g.or))).map((g) => `<button type="button" class="pcard" data-game="${g.id}"><span class="ppic">${g.pic()}</span><b>${g.name}</b><small>${g.line}</small></button>`).join('')}</div>`;
  }
  function close() { live++; $('playroom').hidden = true; X.onClose(); }
  function start(id) { live++; $('playTitle').textContent = GAMES.find((g) => g.id === id).name; ({ pairs, clear, shop, slip })[id](); }
  function finish(id, words) {
    say(words);
    later(1500, () => { $('playMain').insertAdjacentHTML('beforeend', `<div class="pend"><button type="button" class="lh-btn lh-btn--primary big-btn" data-game="${id}">Play again</button><button type="button" class="lh-btn big-btn" data-back>Back</button></div>`); });
  }

  /* ---------- 1. pairs: turn two over ---------- */
  let P = null;
  function pairs() {
    const far = X.at('coin-heads'), pool = far ? [1, 2, 5, 10, 20, 50] : [1, 2, 5, 10, 20, 50, 100, 200];
    const four = CD.shuffle(pool).slice(0, 4);
    P = { cards: CD.shuffle(four.concat(four).map((v, i) => ({ v, face: far && i > 3 ? 'w' : 'n' }))), up: [], busy: false, left: 4 };
    $('playMain').innerHTML = `<div class="pairs">${P.cards.map((c, i) => `<button type="button" class="pair" data-pair="${i}" aria-label="Card ${i + 1}"><span class="pback"></span><span class="pfront">${A.coin(c.v, c.face)}</span></button>`).join('')}</div>`;
    say(far ? 'Match the number to the words.' : 'Turn over two cards. Find two the same.');
  }
  function turn(i, el) {
    if (P.busy || el.classList.contains('up')) return;
    el.classList.add('up'); X.clink(1500); P.up.push(i);
    X.say(CD.coinByValue(P.cards[i].v).spoken + '.');
    if (P.up.length < 2) return;
    const [a, b] = P.up, els = P.up.map((k) => document.querySelector(`[data-pair="${k}"]`)); P.up = [];
    if (P.cards[a].v === P.cards[b].v) { els.forEach((e) => e.classList.add('ok')); if (--P.left === 0) finish('pairs', 'You found them all!'); return; }
    P.busy = true;
    later(1500, () => { els.forEach((e) => e.classList.remove('up')); P.busy = false; });
  }

  /* ---------- 2. clear the tray ---------- */
  let C = null;
  function split(target, pool) {
    for (;;) {
      const out = []; let left = target;
      while (left > 0 && out.length < 5) { const fit = pool.filter((v) => v <= left && v < target); if (!fit.length) break; const v = CD.pick(fit); out.push(v); left -= v; }
      if (left === 0 && out.length > 1) return out;
    }
  }
  function can(coins, target) { let s = new Set([0]); coins.forEach((c) => { const n = new Set(s); s.forEach((x) => { if (x + c <= target) n.add(x + c); }); s = n; }); return s.has(target); }
  const dots = (n) => [0, 1, 2, 3].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');   // one dot for each amount made
  function clear() {
    const target = X.at('pay-pound') ? 100 : (X.at('same-amount') ? 20 : 10), pool = target === 100 ? [10, 20, 50] : (target === 20 ? [2, 5, 10] : [1, 2, 5]);
    let coins = []; for (let i = 0; i < 4; i++) coins = coins.concat(split(target, pool));
    C = { target, coins: CD.shuffle(coins).map((v, i) => ({ v, i, gone: false })), sel: [], last: [], made: 0 };
    $('playMain').innerHTML = `<div class="clear"><div class="cgrid">${C.coins.map((c) => `<button type="button" class="cbtn" data-clear="${c.i}" aria-label="${fm(c.v)}">${A.coin(c.v)}</button>`).join('')}</div><div class="cside"><div class="jar">${A.pic('moneybox')}<span id="jarIn"></span></div><div class="kdots" id="jarDots">${dots(0)}</div><b id="jarSay">Make ${fm(target)}</b></div></div>`;
    say('Tap coins to make ' + fm(target) + '. Keep going until the tray is empty.');
  }
  const cel = (i) => document.querySelector(`[data-clear="${i}"]`);
  function pickCoin(i, el) {
    const c = C.coins[i]; if (c.gone || C.busy) return;
    const k = C.sel.indexOf(i);
    if (k >= 0) { C.sel.splice(k, 1); el.classList.remove('is-picked'); } else { C.sel.push(i); el.classList.add('is-picked'); X.clink(1500); }
    const t = sum(C.sel.map((x) => C.coins[x].v));
    $('jarSay').textContent = t ? fm(t) : 'Make ' + fm(C.target);
    if (t > C.target) { say(fm(t) + ' is too much. Try another coin.'); C.sel = C.sel.filter((x) => x !== i); el.classList.remove('is-picked'); el.classList.add('wobble'); later(500, () => { el.classList.remove('wobble'); $('jarSay').textContent = fm(t - c.v); }); return; }
    if (t < C.target) return;
    C.busy = true; const g = C.sel; C.sel = []; C.last = g;
    Promise.all(g.map((x) => X.glide(cel(x).querySelector('.coin'), $('jarIn'), 520).then(() => { C.coins[x].gone = true; cel(x).classList.remove('is-picked'); cel(x).classList.add('gone'); }))).then(() => {
      C.busy = false; C.made++; X.clink(1100); $('jarDots').innerHTML = dots(C.made);
      const left = C.coins.filter((x) => !x.gone).map((x) => x.v);
      if (!left.length) { $('jarSay').textContent = 'All done!'; finish('clear', 'The tray is empty. You did it!'); return; }
      $('jarSay').textContent = 'Make ' + fm(C.target);
      X.say('That’s ' + fm(C.target) + '!');
      if (!can(left, C.target)) later(1200, () => {        // no way on from here: the last ones come back
        C.last.forEach((x) => { C.coins[x].gone = false; cel(x).classList.remove('gone'); }); C.made--;
        $('jarDots').innerHTML = dots(C.made); say('The coins left can’t make ' + fm(C.target) + '. Try another way.');
      });
    });
  }

  /* ---------- 3. be the shopkeeper: is it the right money? ---------- */
  let K = null;
  const hand = '<svg class="handpic" viewBox="0 0 200 90" aria-hidden="true"><path d="M0 22 H74 V76 H0Z" fill="#5c7f78"/><path d="M66 18 H84 V80 H66Z" fill="#7a9d95"/><path d="M84 28 C108 18 130 20 150 26 L190 34 C198 36 198 47 190 47 L150 46 C172 50 176 52 174 58 C172 64 160 62 146 60 C160 66 160 74 150 74 C126 76 104 76 84 70Z" fill="#d9a77c"/><path d="M150 46 C140 46 132 44 126 40 M146 60 C138 58 132 56 126 54" fill="none" stroke="#b98459" stroke-width="2.5" stroke-linecap="round"/></svg>';
  function shop() { K = { n: 0, pounds: !X.at('pay-exact') || (X.at('next-pound') && Math.random() < 0.5) }; customer(); }   // pounds: is it enough? no sums
  function customer() {
    if (K.n >= 5) { finish('shop', 'The shop is closed. Good work!'); return; }
    K.n++;
    if (K.pounds) { poundCustomer(); return; }
    const big = X.at('pay-pound'), by = big ? 5 : 1, price = by * CD.int(big ? 6 : 4, big ? 38 : 20), pool = big ? [5, 10, 20, 50, 100] : [1, 2, 5, 10], kind = CD.pick(['right', 'right', 'less', 'more']);
    const small = big ? [5, 10] : [1, 2], d = kind === 'right' ? 0 : (kind === 'less' ? -CD.pick(small) : CD.pick(small));
    K.pay = CD.fewest(price + d, pool); K.price = price; K.kind = d < 0 ? 'less' : (d > 0 ? 'more' : 'right'); K.over = false;
    counter(price, [['less', 'Not enough'], ['right', 'Just right'], ['more', 'Too much']]);
    say('It costs ' + fm(price) + '. Is this the right money?');
  }
  function poundCustomer() {
    const w = CD.int(1, 5), price = w * 100 + CD.pick([20, 40, 50, 60, 80, 99]), enough = Math.random() < 0.6, n = enough ? w + 1 : Math.max(1, w - CD.int(0, 1));
    K.pay = Array(n).fill(100); K.price = price; K.kind = enough ? 'more' : 'less'; K.over = false;
    counter(price, [['less', 'Not enough'], ['more', 'Enough']]);
    say('It costs ' + fm(price) + '. Have they given enough?');
  }
  function counter(price, answers) {
    const list = CD.ITEMS.filter((i) => price >= i.lo && price <= i.hi), item = CD.pick(list.length ? list : CD.ITEMS.slice(0, 4));
    $('playMain').innerHTML = `<div class="kshop"><div class="kdots">${[1, 2, 3, 4, 5].map((i) => `<i class="${i < K.n ? 'on' : (i === K.n ? 'now' : '')}"></i>`).join('')}</div><div class="counter"><div class="buy">${A.thing(item.id, 'forsale')}${A.tag(price)}</div><div class="matwrap"><div class="mat">${K.pay.map((v) => `<span class="still">${A.coin(v)}</span>`).join('')}</div><div class="khand">${hand}</div></div></div><div class="aid" id="kaid"></div>
      <div class="choices">${answers.map((a) => `<button type="button" class="ans wide" data-till="${a[0]}">${a[1]}</button>`).join('')}</div></div>`;
  }
  function till(k, el) {
    if (K.over) return;
    if (k !== K.kind) { el.classList.add('is-gone'); el.disabled = true; $('kaid').innerHTML = X.reach(K.pay, K.price); say('Count the coins. The price is ' + fm(K.price) + '.'); return; }
    K.over = true; el.classList.add('is-right');
    const d = Math.abs(sum(K.pay) - K.price);
    say(k === 'right' ? 'Just right. Here you are!' : (k === 'less' ? 'You need ' + fm(d) + ' more, please.' : 'Here is ' + fm(d) + ' change.'));
    const f = document.querySelector('#playMain .forsale'); X.glide(f, document.querySelector('.khand'), 800); if (!X.still()) f.style.opacity = 0;
    later(2600, customer);
  }

  /* ---------- 4. check the receipt: a thing he did not buy, a wrong price, or all right ---------- */
  let R = null;
  function slip() { R = { n: 0, kinds: ['extra', 'price', CD.pick(['ok', 'ok', 'extra', 'price'])] }; nextSlip(); }
  function nextSlip() {
    if (R.n >= 3) { finish('slip', 'You checked them all!'); return; }
    const G = window.CoinTrip.GOODS, ids = CD.shuffle(Object.keys(G)).slice(0, 4), kind = R.kinds[R.n++], got = ids.slice(0, 3).map((id) => ({ id, price: 100 * CD.pick(G[id].pounds) }));
    const lines = got.map((g) => Object.assign({}, g)); R.over = false; R.kind = kind; R.wrong = -1; R.misses = 0;
    if (kind === 'extra') { R.wrong = CD.int(1, 3); lines.splice(R.wrong, 0, { id: ids[3], price: 100 * CD.pick(G[ids[3]].pounds) }); }
    if (kind === 'price') { R.wrong = CD.int(0, 2); lines[R.wrong].price += 100 * CD.int(2, 4); }
    $('playMain').innerHTML = `<div class="kshop"><div class="kdots">${[1, 2, 3].map((i) => `<i class="${i < R.n ? 'on' : (i === R.n ? 'now' : '')}"></i>`).join('')}</div><div class="slipgame"><div class="belt">${got.map((g) => `<span class="scanme">${A.thing(g.id)}${A.tag(g.price)}</span>`).join('')}</div>
      <div class="receipt check"><b>Receipt</b>${lines.map((g, i) => `<button type="button" data-line="${i}">${G[g.id].name}<i>${fm(g.price)}</i></button>`).join('')}<strong>Total<i>${fm(sum(lines.map((g) => g.price)))}</i></strong></div></div>
      <div class="choices"><button type="button" class="ans wide" data-line="-1">It is all right</button></div></div>`;
    say('You bought these things. Tap the line that is wrong, or tap “It is all right”.');
  }
  function line(i, el) {
    if (R.over) return;
    if (i !== R.wrong) {
      R.misses++;
      if (i < 0) say('Look again. One line is wrong.'); else { el.classList.add('is-ok'); el.disabled = true; say('That line is right. Look at the others.'); }
      if (R.misses > 1) document.querySelector(`#playMain [data-line="${R.wrong}"]`).classList.add('is-glow');
      return;
    }
    R.over = true; el.classList.remove('is-glow'); el.classList.add('is-right'); X.clink(1300);
    say({ extra: 'Yes. You did not buy that. Tell the shop.', price: 'Yes. The price is wrong. Tell the shop.', ok: 'Yes. It is all right.' }[R.kind]);
    later(3200, nextSlip);
  }

  function setup(x) {
    X = x;
    document.querySelectorAll('[data-play]').forEach((b) => b.addEventListener('click', open));
    $('playroom').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.game) start(d.game); else if ('back' in d) { if ($('playMain').querySelector('.pmenu')) close(); else open(); }
      else if (d.pair) turn(Number(d.pair), b); else if (d.clear) pickCoin(Number(d.clear), b); else if (d.till) till(d.till, b); else if (d.line) line(Number(d.line), b);
    });
  }
  window.CoinPlay = { setup, open, start };
})();
