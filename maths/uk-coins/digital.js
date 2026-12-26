/* UK Coins & Shopping – "Money you can't see": the screens (window.CoinLooks.digital, used by game.js for items with look: 'digital')
   and the see-through bank (window.DigitalArt.jar), which "Pay by card" uses too. The questions and answers are made in coins-data.js.
   One idea all the way: the bank is a glass jar with a number on it. see: 0 = the coins show, 1 = they are faint, 2 = only the number. */
(function () {
  'use strict';
  const A = window.CoinArt, CD = window.CoinsData, { P, L } = A, fm = CD.formatMoney;
  const svg = (vb, cls, body) => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;

  /* o: from (pence at the start), spent, name, see, ask (hide the number), id. Up to £10 it is one pound coin for each pound. */
  function jar(o) {
    const n = Math.round(o.from / 100), left = (o.from - (o.spent || 0)) / 100, coins = n <= 10 ? Array(n).fill(100) : CD.fewest(o.from, [500, 1000, 2000, 100, 50]).slice(0, 3);
    return `<div class="mjar see${o.see || 0} ${o.cls || ''}" ${o.id ? `data-jar="${o.id}"` : ''}><i class="lid"></i><span class="glass"><span class="blocks">${coins.map((v, i) => `<span class="${n <= 10 && i >= left ? 'spent' : ''}">${A.coin(v)}</span>`).join('')}</span></span>
      <b class="jnum">${o.ask ? '?' : fm(o.from - (o.spent || 0)).replace(/^0p$/, '£0')}</b><small>${o.name || 'My bank'}</small></div>`;
  }
  const PEOPLE = { me: 'Me', adult: 'Grown-up', sam: 'Sam' };
  /* a card, a phone or a watch that belongs to somebody */
  const phoneShape = (inside, cls) => `<span class="phone ${cls || ''}"><span class="pscreen">${inside}</span></span>`;
  const watchShape = (inside) => `<span class="watch"><i></i><span class="wscreen">${inside}</span></span>`;
  const ownCard = (who) => `<span class="owncard c-${who}">${A.card}<em>${PEOPLE[who]}</em></span>`;
  const payer = (by, who) => (by === 'phone' ? phoneShape(ownCard(who)) : by === 'watch' ? watchShape(ownCard(who)) : ownCard(who));
  const CASH = svg('0 0 150 190', 'cashm', '<rect x="4" y="4" width="142" height="182" rx="12" fill="#5F93B8"/><rect x="4" y="4" width="142" height="30" rx="12" fill="#3F608A"/><text x="75" y="26" text-anchor="middle" font-size="17" font-weight="700" fill="#FFFDF8" font-family="Lexend, sans-serif">Cash</text><rect x="18" y="44" width="80" height="54" rx="5" fill="#26302F"/>' + [0, 1, 2, 3].map((y) => [0, 1, 2].map((x) => `<rect x="${24 + x * 24}" y="${108 + y * 15}" width="19" height="11" rx="3" fill="#FBF4E4"/>`).join('')).join('') + '<rect x="108" y="52" width="26" height="7" rx="3" fill="#26302F"/><rect x="104" y="116" width="34" height="9" rx="3" fill="#26302F"/>');
  const PERSON = svg('0 0 120 130', 'person', '<path d="M8 130 C8 92 30 82 60 82 C90 82 112 92 112 130Z" fill="#6D9B84"/><path d="M48 70 H72 V90 C66 97 54 97 48 90Z" fill="#D9A67C"/><circle cx="60" cy="46" r="30" fill="#E8BD94"/><path d="M28 44 C26 14 48 8 62 10 C84 10 94 24 92 46 C86 34 74 30 60 32 C46 34 36 32 28 44Z" fill="#6B4A2C"/><circle cx="50" cy="48" r="3.2" fill="#33363C"/><circle cx="71" cy="48" r="3.2" fill="#33363C"/><path d="M50 60 Q60 67 71 60" fill="none" stroke="#33363C" stroke-width="3" stroke-linecap="round"/>');
  const HAND = svg('0 0 200 120', 'coverhand', '<path d="M4 60 C20 28 60 14 104 16 L176 24 C192 26 194 44 178 46 L140 46 C160 48 192 50 194 62 C194 74 176 74 160 73 C176 76 184 82 180 91 C176 99 160 97 146 94 C154 98 158 106 150 111 C130 118 74 114 44 102 L4 104Z" fill="#E8BD94"/><path d="M140 46 L104 45 M160 73 L112 70 M146 94 L108 90" stroke="#C99468" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0 50 L22 46 L30 104 L0 112Z" fill="#5F93B8"/>');
  const bankList = (l, tap) => `<div class="banklist"><small>My bank</small><b>${fm(l.left)}</b><ul>${l.lines.map((x, i) => `<li>${tap ? `<button type="button" data-act="pick" data-v="${i}">` : '<span class="ln">'}${A.thing(x.pic)}<span>${x.shop}</span><i>−${fm(x.price)}</i>${tap ? '</button>' : '</span>'}</li>`).join('')}</ul></div>`;
  const gameScreen = (btn) => `<span class="tablet"><span class="tscreen"><span class="sky"></span>${A.thing('kite')}${A.thing('car')}<span class="gbtn">${btn}</span></span></span>`;
  const slip = (pin) => `<div class="slip"><small>My pretend PIN</small><b>${pin.split('').map((d) => `<span>${d}</span>`).join('')}</b></div>`;

  const letter = (o) => `<div class="letter"><b>${o.name} bill</b>${A.thing(o.id)}<span>To pay<i>${fm(o.price)}</i></span><small>Every month</small></div>`;

  window.DigitalArt = { jar };
  window.CoinLooks = window.CoinLooks || {};
  window.CoinLooks.digital = (G) => {
    const { S, scene, tray, $, glide, clink, win, miss, fit, tip } = G;
    const options = (it) => `<div class="choices">${it.options.map((o) => `<button type="button" class="ans wide" data-act="choose" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
    const screen = (says) => (says === 'Declined' ? G.DECLINED : says === 'Approved' ? G.APPROVED : `<span>${says}</span>`);
    const PIC = {
      reader: (p) => `<div class="stagepic">${G.reader(screen(p.says), 'big')}</div>`,
      cash: (p) => `<div class="stagepic"><span class="cashbox">${CASH}<em>${p.says}</em></span></div>`,
      cover: () => `<div class="stagepic"><span class="covered">${G.reader('<span>••••</span>', 'big')}${HAND}</span></div>`,
      person: (p) => `<div class="stagepic talk">${PERSON}<span class="bubble">${p.says}</span></div>`,
      phone: (p) => `<div class="stagepic">${phoneShape(p.call ? `<em class="who">Unknown caller</em><span class="msg">${p.says}</span>` : `<em class="who">New message</em><span class="msg">${p.says}</span>`, 'tall')}</div>`,
      sign: (p) => `<div class="stagepic signs"><span class="shopsign"><i></i>${p.says}</span><span class="has"><small>You have</small>${p.has === 'coins' ? `<span class="fewcoins">${[100, 200, 50].map((v) => A.coin(v)).join('')}</span>` : payer(p.has, 'me')}</span></div>`,
      screen: (p) => `<div class="stagepic">${gameScreen(p.btn)}</div>`,
      thing: (p) => `<div class="stagepic bigthing">${A.thing(p.id)}</div>`,
      letter: (p) => `<div class="stagepic">${letter(p)}${p.and ? `<span class="bigthing">${A.thing(p.and)}</span>` : ''}</div>`,
      jar: (p) => `<div class="stagepic">${jar({ from: p.from, spent: p.spent, see: 0 })}</div>`,
      banklist: (p, it) => `<div class="stagepic">${phoneShape(bankList(it.list), 'tall list')}</div>`
    };
    const DRAW = {
      bankin(it) {
        const n = S.done;
        scene.innerHTML = `<div class="jars">${jar({ from: it.from + it.put.slice(0, n).reduce((a, b) => a + b, 0), see: it.see, cls: 'one' })}</div>`;
        scene.querySelector('.mjar').setAttribute('data-drop', '');
        tray.innerHTML = n < it.put.length ? `<div class="purse own"><div class="purse-coins">${it.put.slice(n).map((v) => G.coinBtn(v, 'bank', { drag: 1 })).join('')}</div></div>` : options(it);
      },
      whichjar(it) {
        const t = S.done, tap = it.tapfirst;
        const amount = (j) => (t && j.id === it.answer ? { from: j.amount, spent: it.price } : t && j.id === 'shop' ? { from: j.amount + it.price } : { from: j.amount });
        scene.innerHTML = `<div class="jars n${it.jars.length}">${it.jars.map((j) => `<button type="button" class="jarbtn" data-act="jar" data-v="${j.id}" ${tap && !t ? 'disabled' : ''} aria-label="${j.name}">${jar(Object.assign({ see: it.see, name: j.name, id: j.id }, amount(j)))}</button>`).join('')}</div>`;
        tray.innerHTML = tap && !t ? `<div class="paynow">${G.reader(`<span>${fm(it.price)}<small>Tap card</small></span>`)}<button type="button" class="cbtn heldthing" data-act="tapcard" data-drag aria-label="Bank card">${ownCard('me')}</button></div>`
          : `<div class="paynow"><span class="bigpay by-${it.by}">${payer(it.by, it.who)}</span></div>`;
        tray.querySelectorAll('.reader').forEach((r) => r.setAttribute('data-drop', ''));
      },
      pin(it) {
        const n = S.put.length, hide = it.cover && n > 0 && !S.peek;
        scene.innerHTML = `<div class="pinscene">${it.cover && hide ? `<button type="button" class="slip folded" data-act="peek" aria-label="Look at the number again"><small>Tap to look</small></button>` : slip(it.pin)}<div class="pinreader"><span class="pscr"><small>${fm(it.price)}</small><b>${Array(4).fill(0).map((_, i) => (i < n ? '●' : '○')).join(' ')}</b><small>Enter PIN</small></span></div></div>`;
        tray.innerHTML = `<div class="pinpad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map((k) => `<button type="button" class="pk ${k === 'OK' ? 'ok' : k === 'C' ? 'c' : ''}" data-act="key" data-v="${k}" aria-label="${k === 'C' ? 'Clear' : k}">${k}</button>`).join('')}</div>`;
      },
      payway(it) {
        scene.innerHTML = `<div class="ways3">${it.ways.map((w, i) => `<button type="button" class="wayb" data-act="pick" data-v="${i}" aria-label="${w}">${/card|phone|watch/.test(w) ? payer(w, 'me') : A.thing(w)}</button>`).join('')}</div>`;
        tray.innerHTML = it.need ? '' : `<div class="paynow">${G.reader('<span>Tap here</span>')}</div>`;
        if (it.need) scene.insertAdjacentHTML('beforeend', '<div class="aid" id="aid"></div>');
      },
      // money in, money out: the bank changes when he has answered
      inout(it) {
        scene.innerHTML = `<div class="jars n2"><span class="bigthing">${A.thing(it.event)}</span>${jar({ from: S.solved ? it.to : it.from, see: it.see, name: it.bank })}</div><div class="aid" id="aid"></div>`;
        tray.innerHTML = options(it);
      },
      // S.done = the weeks he has saved
      save(it) {
        const have = it.from + S.done * 100, n = it.price / 100, week = have / 100 + 1;
        scene.innerHTML = `<div class="jars n2 saving"><div class="buy">${A.thing(it.item, 'forsale')}${A.tag(it.price)}</div>${jar({ from: have, see: 0, name: 'My bank', cls: 'one', id: 'me' })}</div><div class="sdots">${Array(n).fill(0).map((_, i) => `<i class="${i < have / 100 ? 'on' : ''}"></i>`).join('')}</div>`;
        scene.querySelector('.mjar').setAttribute('data-drop', '');
        tray.innerHTML = S.solved ? '' : `<div class="purse own"><span class="week">Week ${week}</span><div class="purse-coins">${G.coinBtn(100, 'week', { drag: 1, label: 'Save £1' })}</div>${G.checkBtn('Buy it').replace('data-act="check"', 'data-act="buyit"')}</div>`;
      },
      yet(it) {
        scene.innerHTML = `<div class="jars n2"><div class="buy">${A.thing(it.item, 'forsale')}${A.tag(it.price)}</div>${jar({ from: it.from, see: 2 })}</div><div class="aid" id="aid"></div>`;
        tray.innerHTML = options(it);
      },
      bill(it) {
        const t = S.done;
        scene.innerHTML = `<div class="jars n2">${t ? `<div class="buy">${A.thing(it.want)}${A.tag(it.wants)}</div>` : letter({ name: it.bill[0], id: it.bill[1], price: it.price })}${jar({ from: t ? it.after : it.from, see: 2, name: 'Bank for the home', id: 'me' })}</div><div class="aid" id="aid"></div>`;
        tray.innerHTML = t ? options(it) : `<div class="choices"><button type="button" class="lh-btn lh-btn--primary check" data-act="paybill">Pay the bill</button></div>`;
      },
      ask(it) { scene.innerHTML = PIC[it.pic.t](it.pic, it) + '<div class="aid" id="aid"></div>'; tray.innerHTML = options(it); },
      oddline(it) {
        scene.innerHTML = `<div class="stagepic">${phoneShape(bankList(it.list, true), 'tall list')}</div><div class="aid" id="aid"></div>`;
        tray.innerHTML = `<div class="slips"><b>My receipts</b>${it.receipts.map((x) => `<span class="receipt"><b>${x.shop}</b><span>Total<i>${fm(x.price)}</i></span></span>`).join('')}</div>`;
      }
    };
    const again = (it) => { scene.classList.remove('is-in'); DRAW[it.kind](it); fit(); };
    const by = (a, v) => `[data-act="${a}"]` + (v == null ? '' : `[data-v="${v}"]`);
    function solve(it) {
      if (it.kind === 'bankin') return it.put.slice(S.it === it ? S.done : 0).map(() => ({ sel: by('bank'), say: '' })).concat([{ sel: by('choose', it.answer), say: '' }]);
      if (it.kind === 'whichjar') return (it.tapfirst && !(S.it === it && S.done) ? [{ sel: by('tapcard'), say: '' }] : []).concat([{ sel: by('jar', it.answer), say: 'This one.' }]);
      if (it.kind === 'inout' || it.kind === 'yet') return [{ sel: by('choose', it.answer), say: it.why }];
      if (it.kind === 'save') return Array(Math.max(0, (it.price - it.from) / 100 - (S.it === it ? S.done : 0))).fill(0).map(() => ({ sel: by('week'), say: '' })).concat([{ sel: by('buyit'), say: '' }]);
      if (it.kind === 'bill') return (S.it === it && S.done ? [] : [{ sel: by('paybill'), say: '' }]).concat([{ sel: by('choose', it.answer), say: '' }]);
      if (it.kind === 'pin') { const now = S.it === it ? S.put.join('') : ''; return (it.pin.indexOf(now) === 0 ? [] : [{ sel: by('key', 'C'), say: '' }]).concat((it.pin.indexOf(now) === 0 ? it.pin.slice(now.length) : it.pin).split('').map((k) => ({ sel: by('key', k), say: '' })), [{ sel: by('key', 'OK'), say: 'I press OK.' }]); }
      if (it.kind === 'ask') return [{ sel: by('choose', it.answer), say: it.why || '' }];
      if (it.kind === 'payway' || it.kind === 'oddline') return [{ sel: by('pick', it.answer), say: '' }];
      return null;
    }
    // coins (or a coin) fly from one place to another
    const fly = (from, to, n) => Promise.all(Array(n).fill(0).map((_, i) => new Promise((r) => setTimeout(() => glide(from[i] || from[0], to, 640).then(r), G.still() ? 0 : i * 170))));
    function pay(it, then) {
      const t = S.token, mine = [...scene.querySelectorAll(`[data-jar="${it.answer}"] .blocks > span .coin`)].reverse(), shop = scene.querySelector('[data-jar="shop"] .glass') || tray.querySelector('.reader,.bigpay');
      return fly(mine, shop, it.price / 100).then(() => { if (t === S.token) then(); });
    }
    function act(el, it, a, v) {
      if (a === 'bank') {
        const t = S.token; S.busy = true;
        glide(el.querySelector('.coin,.note'), scene.querySelector('.glass'), 520).then(() => {
          if (t !== S.token) return;
          S.busy = false; S.done++; clink(1500 + S.done * 120); again(it);
          if (S.done === it.put.length) { G.ask(it.then); if (!S.demo) { G.say(it.then); G.armIdle(); } }
        });
        return true;
      }
      if (a === 'tapcard') {
        const t = S.token; S.busy = true;
        glide(el.querySelector('.owncard'), tray.querySelector('.reader'), 520).then(() => {
          if (t !== S.token) return;
          clink(900); tray.querySelector('.rscreen').innerHTML = G.APPROVED;
          pay(it, () => { S.busy = false; S.done = 1; again(it); G.ask(it.then); if (!S.demo) { G.say(it.then); G.armIdle(); } });
        });
        return true;
      }
      if (a === 'jar') {
        if (!S.demo && G.coach.guard && !G.coach.guard.checkTap(v).allow) return true;
        if (v !== it.answer) { miss(el, it.tip, 'whose'); return true; }
        if (it.tapfirst) { win(el); return true; }
        S.busy = true; el.classList.add('is-right');
        pay(it, () => { S.busy = false; S.done = 1; clink(900); again(it); win(scene.querySelector(by('jar', v))); });
        return true;
      }
      if (a === 'week') {
        if (it.from + S.done * 100 >= it.price) { tip('You have enough now. Press Buy it.'); return true; }
        const t = S.token; S.busy = true;
        glide(el.querySelector('.coin'), scene.querySelector('.glass'), 460).then(() => { if (t !== S.token) return; S.busy = false; S.done++; clink(1400 + S.done * 90); again(it); if (S.misses >= 3 && !S.demo) glowKey(it); });
        return true;
      }
      if (a === 'buyit') { if (it.from + S.done * 100 < it.price) miss(el, 'Not yet. Save another pound.', 'too-soon'); else win(null); return true; }
      if (a === 'paybill') {
        const t = S.token; S.busy = true;
        fly([...scene.querySelectorAll('.blocks .note, .blocks .coin')], scene.querySelector('.letter'), 2).then(() => {
          if (t !== S.token) return;
          S.busy = false; S.done = 1; clink(900); again(it); G.ask(it.then); if (!S.demo) { G.say(it.then); G.armIdle(); }
        });
        return true;
      }
      if (a === 'peek') { S.peek = true; if (S.support === 'none') S.support = 'prompted'; again(it); return true; }
      if (a === 'key') {
        if (v === 'C') { S.put = []; S.peek = false; clink(1000); again(it); return true; }
        if (v !== 'OK') { if (S.put.length < 4) { S.put.push(v); S.peek = false; clink(1300); again(it); if (S.misses >= 2 && !S.demo) glowKey(it); } return true; }
        if (S.put.length < 4) { tip('A PIN has four numbers.'); return true; }
        if (S.put.join('') === it.pin) { win(null); return true; }
        S.put = []; again(it); miss(tray.querySelector('.pinpad'), 'Not that number. Look at your PIN and try again.', 'pin'); if (S.misses >= 2) glowKey(it);
        return true;
      }
      return false;
    }
    const glowKey = (it) => { const e = document.querySelector(solve(it)[0].sel); if (e) e.classList.add('is-glow'); };
    function react(it) {
      if (it.kind === 'pin') { scene.querySelector('.pscr').innerHTML = G.APPROVED; clink(900); return true; }
      if (it.kind === 'inout') { const t = S.token; clink(it.answer ? 1700 : 900); again(it); setTimeout(() => { if (t === S.token && scene.querySelector('.jnum')) scene.querySelector('.jnum').classList.add('is-look'); }, G.still() ? 0 : 200); }
      if (it.kind === 'save') { again(it); scene.querySelector('.mjar').outerHTML = jar({ from: it.price, spent: it.price, see: 0, name: 'My bank', cls: 'one' }); scene.querySelector('.buy').classList.add('is-mine'); clink(1900); if (!S.demo && !S.copy) S.bought.push({ id: it.item, price: it.price }); fit(); return true; }
      if (it.why && $('aid')) { $('aid').innerHTML = `<p class="note-line">${it.why}</p>`; fit(); }
      return true;
    }
    function aid(it) {
      if (it.kind === 'pin') { S.peek = true; again(it); glowKey(it); }
      if (it.kind === 'ask' || it.kind === 'oddline') { const e = scene.querySelector('.gbtn,.shopsign,.bubble,.msg,.banklist,.letter,.rscreen,.bigthing .thing'); if (e) e.classList.add('is-look'); const s = tray.querySelector('.slips'); if (it.kind === 'oddline' && s) s.classList.add('is-look'); }
      if (it.kind === 'whichjar') scene.querySelectorAll('.mjar small').forEach((e) => e.classList.add('is-look'));
      if (it.kind === 'bankin') scene.querySelector('.jnum').classList.add('is-look');
      if (it.kind === 'payway' && !it.need) tray.querySelector('.reader').classList.add('is-look');
      if (/inout|yet|save|bill/.test(it.kind)) scene.querySelectorAll('.jnum, .ptag').forEach((e) => e.classList.add('is-look'));
      return true;
    }
    /* pictures for the show */
    const beats = {
      jar: (b) => `<div class="jars">${jar({ from: b.from, see: b.see, cls: 'one' })}</div>`,
      jarpay: (b) => `<div class="jars n2">${jar({ from: b.from, spent: b.spend, see: 0 })}<span class="goes">${ownCard('me')}<i>→</i></span>${jar({ from: 300 + b.spend, see: 0, name: 'Shop’s bank' })}</div>`,
      phonejar: (b) => `<div class="jars n2"><span class="bigpay by-phone">${payer('phone', 'me')}</span><span class="goes"><i>→</i></span>${jar({ from: b.from, spent: b.spend, see: 0 })}</div>`,
      nocard: (b) => `<div class="jars n2">${jar({ from: b.from, see: 0 })}<span class="goes">${A.tag(b.price)}</span>${G.reader(G.DECLINED)}</div>`,
      slip: () => `<div class="jars">${slip('4719')}</div>`,
      screen: (b) => PIC.screen(b),
      thing: (b) => PIC.thing(b),
      letter: (b) => PIC.letter(b),
      phone: (b) => PIC.phone(b),
      inout: (b) => `<div class="jars n2"><span class="bigthing">${A.thing(b.id)}</span>${jar({ from: b.from, see: 0 })}<span class="goes"><i>→</i></span>${jar({ from: b.to, see: 0 })}</div>`,
      savepic: (b) => `<div class="jars n2"><div class="buy">${A.thing(b.id)}${A.tag(b.price)}</div>${jar({ from: b.from, see: 0, cls: 'one' })}</div>`,
      banklist: () => PIC.banklist(null, { list: { left: 1450, lines: [{ shop: 'Bakery', pic: 'bun', price: 180 }, { shop: 'Bus', pic: 'bus', price: 200 }, { shop: 'Toy shop', pic: 'ball', price: 350 }] } })
    };
    return { DRAW, solve, act, react, aid, beats };
  };
})();
