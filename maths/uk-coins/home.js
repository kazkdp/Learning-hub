/* UK Coins & Shopping – money at home (window.CoinHome): what a grown-up chooses in the 👪 panel, and two small things it brings to the page.
     how he pays on shopping trips · which coins and notes he meets · a calculator that is always there
     his own shopping list, with the prices the family really pays: a shop of its own on the trips ("My shop")
     "Try it for real": a small job for a real shop when a chapter is behind him, on a paper slip on the end card; a grown-up ticks it
   Everything is kept in the page's one record (route.js: ladder.home), only on this device. Nothing here is ever needed to go on. */
(function () {
  'use strict';
  const CD = window.CoinsData, CT = window.CoinTrip, A = window.CoinArt, fm = CD.formatMoney;
  const PAY = [['both', 'Cash and card'], ['cash', 'Cash only'], ['card', 'Card only']];
  const PIECES = [[1, '1p'], [2, '2p'], [200, '£2'], [5000, '£50 note']];
  // after = the stage or trip that has to be behind him first
  const JOBS = [
    { id: 'sort', after: 'sort-coin', text: 'Tip out some real coins. Sort them into copper, silver and gold.' },
    { id: 'one', after: 'next-pound', text: 'Buy one thing in a real shop. Give the next pound.' },
    { id: 'till', after: 'basket', text: 'Watch the till in a real shop. Find the total.' },
    { id: 'put', after: 'budget', text: 'Take £5 to a real shop. Choose things that fit in it.' },
    { id: 'tap', after: 'card-no', text: 'Tap the card in a real shop, with a grown-up. Wait for Approved.' },
    { id: 'ask', after: 'pay-online', text: 'Find something in a game that costs real money. Ask a grown-up about it.' },
    { id: 'save', after: 'life-save', text: 'Choose something to save for. Put some money away each week.' },
    { id: 'list', after: 'trip-three', text: 'Take a list of 3 things to a real shop. Find them and pay.' }
  ];
  const CALC = '<svg viewBox="0 0 48 60" aria-hidden="true"><rect x="3" y="3" width="42" height="54" rx="8" fill="#35607A"/><rect x="10" y="10" width="28" height="12" rx="3" fill="#D9E3CF"/>' +
    [0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${10 + c * 10.500}" y="${28 + r * 8.500}" width="7" height="5.500" rx="1.800" fill="${c === 2 ? '#E2A15A' : '#F4E8D0'}"/>`).join('')).join('') + '</svg>';
  let L = null, X = null, pad = null;

  // the choices reach the puzzles from here
  function apply() { CD.hide(L.home.hide); CT.setHome(L.home); document.body.classList.toggle('calc-on', L.home.calc); if (!L.home.calc) close(); }
  function set(more) { L.setHome(more); apply(); draw(); }

  /* ---------- the 👪 panel ---------- */
  const btn = (name, v, label, on) => `<button type="button" class="gp-btn ${on ? 'active' : ''}" data-home="${name}" data-v="${v}" aria-pressed="${!!on}">${label}</button>`;
  let box = null;
  function draw() {
    const h = L.home, left = Object.keys(CT.GOODS).filter((id) => !h.own.some((g) => g.id === id)).sort((a, b) => CT.GOODS[a].name.localeCompare(CT.GOODS[b].name));
    const jobs = JOBS.filter((j) => L.passed(j.after) || h.jobs[j.id]);
    box.innerHTML = `
      <p class="gp-label">How he pays on shopping trips</p><div class="gp-row">${PAY.map((p) => btn('pay', p[0], p[1], h.pay === p[0])).join('')}</div>
      <p class="gp-label">Coins and notes he meets (tap one to leave it out)</p><div class="gp-row">${PIECES.map((p) => btn('hide', p[0], p[1], !h.hide.includes(p[0]))).join('')}</div>
      <p class="gp-note">The few puzzles that are about one of these still show it.</p>
      <p class="gp-label">Calculator</p><div class="gp-row">${btn('calc', 1, 'Always there: ' + (h.calc ? 'on' : 'off'), h.calc)}</div>
      <p class="gp-label">His own shopping list, with the prices you really pay</p>
      ${h.own.length ? `<div class="ownlist">${h.own.map((g) => `<span class="ownone">${A.thing(g.id)}<b>${CT.GOODS[g.id].name}</b>${fm(g.price)}<button type="button" data-home="drop" data-v="${g.id}" aria-label="Take ${CT.GOODS[g.id].name} off the list">&times;</button></span>`).join('')}</div>` : ''}
      ${h.own.length < 12 && left.length ? `<div class="gp-row ownadd"><select id="ownWhat" aria-label="What to buy">${left.map((id) => `<option value="${id}">${CT.GOODS[id].name}</option>`).join('')}</select><label>£<input id="ownPrice" type="text" inputmode="decimal" maxlength="5" placeholder="1.55" aria-label="Price in pounds"></label><button type="button" class="gp-btn" data-home="add">Add</button></div>` : ''}
      <p class="gp-note" id="ownNote">${h.own.length ? '“My shop” is in the street on his trips. The first trip uses the whole-pound prices, the second the ones with pence, and the longer trips use things up to £6.' : 'Add a few things and “My shop” opens in the street on his trips.'}</p>
      <p class="gp-label">Try it for real (tick a job when he has done it)</p>
      ${jobs.length ? jobs.map((j) => `<label class="job"><input type="checkbox" data-job="${j.id}" ${h.jobs[j.id] ? 'checked' : ''}><span>${j.text}${h.jobs[j.id] ? ` <small>Done ${h.jobs[j.id].split('-').reverse().join('/')}</small>` : ''}</span></label>`).join('') : '<p class="gp-note">The first job comes after “Sort the coins”.</p>'}`;
  }
  const note = (t) => { document.getElementById('ownNote').textContent = t; };
  function click(e) {
    const b = e.target.closest('[data-home]'); if (!b) return;
    e.stopPropagation();                                   // the panel is drawn again, so the coach would take this for a tap outside it and close it
    const h = L.home, v = b.dataset.v;
    if (b.dataset.home === 'pay') set({ pay: v });
    else if (b.dataset.home === 'hide') set({ hide: h.hide.includes(+v) ? h.hide.filter((x) => x !== +v) : h.hide.concat(+v) });
    else if (b.dataset.home === 'calc') set({ calc: !h.calc });
    else if (b.dataset.home === 'drop') set({ own: h.own.filter((g) => g.id !== v) });
    else {
      const p = Math.round(parseFloat(document.getElementById('ownPrice').value.replace(/[£\s]/g, '').replace(',', '.')) * 100);
      if (!(p >= 5 && p <= 1000)) { note('Type a price from 0.05 to 10, like 1.55.'); return; }
      set({ own: h.own.concat({ id: document.getElementById('ownWhat').value, price: p }) });
    }
  }
  function tick(e) {
    const id = e.target.dataset.job; if (!id) return;
    const jobs = Object.assign({}, L.home.jobs), d = new Date(), two = (n) => String(n).padStart(2, '0');
    if (e.target.checked) jobs[id] = d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); else delete jobs[id];
    set({ jobs });
  }

  /* ---------- the end card: one job, on a paper slip ---------- */
  function slip() {
    const j = JOBS.filter((x) => L.passed(x.after) && !L.home.jobs[x.id]).pop();   // the newest one: it fits what he can do now
    return j ? `<div class="realjob"><b>Try it for real</b><span>${j.text}</span></div>` : '';
  }

  /* ---------- the calculator that is always there: a button by the question, and a calculator he can move ---------- */
  function close() { const p = document.getElementById('calcPad'); if (p) p.hidden = true; }
  function toggle() {
    let p = document.getElementById('calcPad');
    if (!p) {
      p = document.createElement('div'); p.id = 'calcPad'; p.hidden = true;
      p.innerHTML = '<div class="calcbar"><span>Calculator</span><button type="button" aria-label="Put the calculator away">&times;</button></div><div class="kp"></div>';
      document.body.appendChild(p);
      pad = window.Keypad.create(p.querySelector('.kp'), { skin: 'green', mode: 'basic', keyboard: true, sound: () => X.clink(1200) });
      p.querySelector('button').addEventListener('click', close);
      const bar = p.querySelector('.calcbar'); let from = null;
      bar.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; const r = p.getBoundingClientRect(); from = { x: e.clientX - r.left, y: e.clientY - r.top }; bar.setPointerCapture(e.pointerId); });
      bar.addEventListener('pointermove', (e) => {
        if (!from) return;
        p.style.left = Math.max(0, Math.min(innerWidth - p.offsetWidth, e.clientX - from.x)) + 'px'; p.style.top = Math.max(0, Math.min(innerHeight - 60, e.clientY - from.y)) + 'px'; p.style.right = p.style.bottom = 'auto'; p.style.translate = 'none';
      });
      ['pointerup', 'pointercancel'].forEach((n) => bar.addEventListener(n, () => { from = null; }));
    }
    p.hidden = !p.hidden; if (!p.hidden) pad.reset();
    document.getElementById('calcBtn').blur();             // so Enter is the = key, not this button again
  }

  function setup(x) {
    X = x; L = x.ladder;
    box = document.createElement('div'); box.className = 'gp-home'; x.after.after(box);
    box.addEventListener('click', click); box.addEventListener('change', tick);
    const b = document.createElement('button'); b.type = 'button'; b.id = 'calcBtn'; b.setAttribute('aria-label', 'Calculator'); b.innerHTML = CALC;
    b.addEventListener('click', toggle); document.getElementById('sayBtn').after(b);
    apply(); draw();
  }
  window.CoinHome = { setup, slip, draw: () => { if (box) draw(); }, JOBS };
})();
