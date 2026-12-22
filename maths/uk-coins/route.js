/* UK Coins & Shopping – the route (window.CoinRoute; require() in Node for tests).
   One Carry on button, two paths (Kas, 22 Dec 2026: sums must never hold a child back):
     the main path   know the money, is it enough, pay in a shop. No stage on it needs a sum.
     coin sums       the stages marked side: true in coins-data.js. A helping of 3 in the middle of a sitting, once
                     "Which is worth more?" is behind him. When they go badly they rest, and come back only now and then.
     shopping trips  the stages in trip-data.js, a sitting of their own that he chooses. One result for a whole trip. A level
                     opens when the main path reaches the stage it needs (opens), or when a grown-up picks it.
   Each path is its own Ladder (kit/ladder.js). To the game and the coach this looks like one ladder whose stages are
   numbered as in coins-data.js (main first, then coin sums), and then the trips. A grown-up can switch coin sums off in the 👪 panel.
   Saved in the page's one record: the main path as always (level, sid, mem…), the other paths' places under "sums" and "trip", and what he
   knows of every stage together in mem, skills and focus, so the Parent Report sees them all. */
(function (root) {
  'use strict';
  const HELPING = 3, STARTS_AT = 4, OPENS_AFTER = 'which-more', REST_EVERY = 3;
  // the order before 22 Dec 2026, to place a child who had already started
  const OLD = ['match-coin', 'spot-coin', 'sort-coin', 'coin-worth', 'which-more', 'coin-heads', 'count-same', 'count-small', 'pay-exact', 'same-amount', 'make-pound', 'count-pound', 'pay-pound', 'enough', 'meet-notes', 'next-pound', 'change', 'price-tags', 'basket', 'change-note', 'budget', 'card', 'best-buy', 'percent-off'];
  const SHARED = ['mem', 'skills', 'focus'];
  // a trip is long, so fewer of them decide: one clean trip = the next step, two clean ones at the top (or 3 of the last 4) = the next level
  const TRIP_RULES = { sitting: 999, warmups: 0, upFirst: 1, upWindow: 3, upNeed: 2, fastTop: 2, gateTop: 4, gateTopNeed: 3, reviewEvery: 999, focusReviewEvery: 999, replayAfterMisses: 2 };

  function create(o) {
    const Ladder = o.Ladder || root.Ladder;
    const main = o.stages.filter((s) => !s.side), side = o.stages.filter((s) => s.side), M = main.length;
    const trips = o.trips || [], T0 = M + side.length;
    const sideIds = side.map((s) => s.id), tripIds = trips.map((s) => s.id);
    const store = o.storage || { load: () => (root.Stars ? root.Stars.load() : null), save: (d) => { if (root.Stars) root.Stars.save(d); } };
    const own = (map, ids) => { const out = {}; ids.forEach((k) => { if (map && map[k]) out[k] = map[k]; }); return out; };

    /* ---------- the one saved record ---------- */
    function upgrade(r) {
      if (r && r.route === 2) {                            // from before "Money you can't see": best-buy came last, after the card
        const to = r.expert || r.sid === 'best-buy' ? 'bank-in' : r.sid === 'card' ? 'best-buy' : '';
        return to ? Object.assign({}, r, { sid: to, step: 0, expert: false, route: 4 }) : r;
      }
      if (r && r.route === 3) return r.expert ? Object.assign({}, r, { sid: 'life-earn', step: 0, expert: false, route: 4 }) : r;   // from before "Money in my life"
      if (!r || r.route || !(Number(r.v) >= 2)) return r;   // from the single 24-stage ladder
      const at = OLD.indexOf(r.sid), done = r.expert ? OLD : OLD.slice(0, at >= 0 ? at : Math.max(0, (Number(r.level) || 1) - 1));
      const first = (list) => (list.find((s) => !done.includes(s.id)) || list[list.length - 1]).id;
      const out = { v: r.v, sid: first(main), step: 0, seen: r.seen, solved: r.solved, last10: r.last10, baseline: r.baseline, placing: r.placing, mem: r.mem, skills: r.skills, focus: r.focus, branches: r.branches };
      if (sideIds.some((k) => done.includes(k)) || sideIds.includes(r.sid)) out.sums = { v: r.v, sid: first(side), step: 0, seen: r.seen, placing: false, solved: 1 };
      return out;
    }
    let mainRec = null, sideRec = null, tripRec = null;
    const kept = { off: false, sittings: 0, tripTo: 0 };
    // what a grown-up chose (home.js): own = his shopping list [{ id, price }], pay = 'both' | 'cash' | 'card' on trips, hide = coins and notes left out, calc = calculator always there, jobs = { id: day }
    let home = { own: [], pay: 'both', hide: [], calc: false, jobs: {} };
    function write() {
      if (!mainRec) { A.save(); return; }                   // a trip or a sum came first: A.save() comes back here with the main path
      const d = Object.assign({}, mainRec, { route: 4, sumsOff: kept.off, sittings: kept.sittings, tripTo: kept.tripTo, home });
      [['sums', sideRec, sideIds], ['trip', tripRec, tripIds]].forEach(([name, rec, ids]) => {
        if (!rec) return;
        SHARED.forEach((k) => { d[k] = Object.assign({}, d[k], own(rec[k], ids)); });
        d[name] = Object.assign({}, rec); SHARED.forEach((k) => delete d[name][k]);
      });
      store.save(d);
    }
    const saved = upgrade(store.load());
    const part = (name, ids) => { if (!saved || !saved[name]) return null; const rec = Object.assign({}, saved[name]); SHARED.forEach((k) => { rec[k] = own(saved[k], ids); }); return rec; };
    sideRec = part('sums', sideIds); tripRec = part('trip', tripIds);
    if (saved) { kept.off = !!saved.sumsOff; kept.sittings = Number(saved.sittings) || 0; kept.tripTo = Number(saved.tripTo) || 0; home = tidy(saved.home); }

    // only what we know, so an odd record can't break a trip
    function tidy(h) {
      h = h && typeof h === 'object' ? h : {};
      return { own: (Array.isArray(h.own) ? h.own : []).filter((g) => g && typeof g.id === 'string' && g.price >= 5 && g.price <= 1000).map((g) => ({ id: g.id, price: Math.round(g.price) })).slice(0, 12),
        pay: ['cash', 'card'].includes(h.pay) ? h.pay : 'both', hide: (Array.isArray(h.hide) ? h.hide : []).map(Number).filter((v) => [1, 2, 200, 5000].includes(v)), calc: !!h.calc, jobs: Object.assign({}, h.jobs) };
    }
    const opts = { words: o.words, today: o.today, random: o.random, curriculum: o.curriculum, activity: o.activity };
    const A = Ladder.create(Object.assign({}, opts, { stages: main, rules: o.rules, storage: { load: () => saved, save: (d) => { mainRec = d; write(); } } }));
    const B = Ladder.create(Object.assign({}, opts, { stages: side, rules: { sitting: 999, warmups: 0 }, storage: { load: () => sideRec, save: (d) => { sideRec = d; write(); } } }));
    const C = trips.length ? Ladder.create(Object.assign({}, opts, { stages: trips, rules: TRIP_RULES, storage: { load: () => tripRec, save: (d) => { tripRec = d; write(); } } })) : null;

    /* ---------- which path now ---------- */
    let count = 0, helped = 0, now = 'main', only = '';     // only = 'sums' or 'trip' while a grown-up has picked a stage there
    const open = () => A.stage > A.num(OPENS_AFTER) || A.state.expert;
    function struggling() {                                // under half right lately
      const l = B.state.last10;
      return l.length >= 6 && l.reduce((a, b) => a + b, 0) / l.length < 0.5;
    }
    const helping = () => (struggling() && kept.sittings % REST_EVERY !== 0 ? 0 : HELPING);
    function sumsNow() {
      if (only) return only === 'sums';
      return open() && !kept.off && count >= STARTS_AT && helped < helping();
    }
    function next() {
      if (count >= A.RULES.sitting) return { card: 'end' };
      if (only === 'trip') only = '';
      now = sumsNow() ? 'sums' : 'main';
      if (now === 'main') return A.next();
      let p = B.next();
      if (p.card === 'expert') p = B.next();                // the big Expert card belongs to the main path
      return Object.assign({}, p, p.stage ? { stage: p.stage + M } : {}, { sums: true });
    }
    const isSums = (p) => !!p && (p.sums || (p.stage > M && p.stage <= T0));
    const real = (p) => (isSums(p) ? Object.assign({}, p, { stage: p.stage - M }) : p);
    function shown(p) { if (p.stage > T0) C.shown(Object.assign({}, p, { stage: p.stage - T0 })); else (isSums(p) ? B : A).shown(real(p)); }

    /* ---------- shopping trips ---------- */
    const reached = (id) => A.stage >= A.num(id) || A.state.expert;
    const tripsOpen = () => Math.max(kept.tripTo, trips.filter((s) => reached(s.opens)).length);   // how many levels he may play
    const trip = {
      open: tripsOpen,
      wanted: () => only === 'trip',                       // a grown-up picked a level: the game starts that trip
      // the next trip: { stage, step } or a card first. held = the next level isn't open yet, so this one is for the joy of it
      next() {
        const top = Math.max(1, tripsOpen()); now = 'trip'; only = '';
        if (C.stage > top) return { stage: T0 + top, step: trips[top - 1].steps.length - 1, held: true };
        let p = C.next();
        for (let k = 0; k < 3 && (!p.stage || p.card === 'expert'); k++) p = C.next();
        return Object.assign({}, p, { stage: (p.stage || C.stage) + T0 });
      },
      result(p, clean, meta) { return p.held ? null : C.result(Object.assign({}, p, { stage: p.stage - T0 }), clean, meta); },
      leave() { now = 'main'; only = ''; }
    };
    function result(p, clean, meta) {
      count++;
      if (!isSums(p)) return A.result(p, clean, meta);
      helped++;
      const out = B.result(real(p), clean, meta);
      if (out && out.moved === 'up' && out.note) { out.note = 'Next: ' + B.S(B.stage).name; out.say = ''; }
      return out;
    }
    const cur = () => (now === 'sums' ? B : now === 'trip' ? C : A);
    function moveTo(n) {
      if (n > T0) { only = now = 'trip'; kept.tripTo = Math.max(kept.tripTo, n - T0); C.moveTo(n - T0); } else if (n > M) { only = now = 'sums'; B.moveTo(n - M); } else { only = 'main'; now = 'main'; A.moveTo(n); }
    }
    function panel() {
      const p = A.panel(), q = B.panel(), b = B.state;
      p.where += ' Coin sums, the side path: ' + (kept.off ? 'switched off.' : !open() ? 'not open yet; they start after “' + A.S(A.num(OPENS_AFTER)).name + '”.'
        : 'stage ' + B.stage + ' of ' + side.length + ', ' + B.S(B.stage).name + ', step ' + (b.step + 1) + ' of 3.' + (struggling() ? ' They are hard for him just now, so they come only every third sitting. The main path carries on as normal.' : ''));
      p.chal += ' Coin sums come ' + HELPING + ' at a time in the middle of a sitting and never hold the main path up.';
      const add = (x, from) => {
        p.focusAreas = p.focusAreas.concat(x.focusAreas); p.skills = p.skills.concat(x.skills);
        p.stages = p.stages.concat(x.stages.map((s) => Object.assign({}, s, { n: s.n + from })));
      };
      add(q, M);
      if (C) {
        const top = tripsOpen(), next1 = trips[top];
        p.where += ' Shopping trips: ' + (top ? 'level ' + Math.min(C.stage, top) + ' of ' + trips.length + ', ' + trips[Math.min(C.stage, top) - 1].name + '.' : 'not open yet.') +
          (next1 && (!top || C.stage > top) ? ' “' + next1.name + '” opens at stage ' + A.num(next1.opens) + ', ' + A.S(A.num(next1.opens)).name + '.' : '');
        add(C.panel(), T0);
      }
      return p;
    }
    // Has he reached this stage? (the money games open with it)
    function at(id) {
      const n = A.num(id);
      return n ? A.stage >= n || A.state.expert : open() && B.stage >= B.num(id) && (B.stage > 1 || B.state.solved > 0);
    }
    return {
      RULES: A.RULES, stages: o.stages.concat(trips), top: T0 + trips.length, mainTop: M, main: A, sums: B, isSums, at, open, trip, tripFrom: T0,
      get stage() { return now === 'sums' ? B.stage + M : now === 'trip' ? Math.min(C.stage, Math.max(1, tripsOpen())) + T0 : A.stage; }, get step() { return cur().step; }, get state() { return cur().state; },
      next, shown, result, moveTo, panel,
      label: () => (now === 'sums' ? 'Coin sums: ' + B.S(B.stage).name : now === 'trip' ? 'Shopping trip: ' + trips[Math.min(C.stage, Math.max(1, tripsOpen())) - 1].name : A.label()),
      easier: () => cur().easier(), harder: () => cur().harder(), undoJump() {}, canUndo: () => false,
      restart() { only = ''; now = 'main'; count = helped = 0; kept.sittings = kept.tripTo = 0; B.restart(); if (C) C.restart(); A.restart(); },
      sitting: () => count,
      newSitting() { count = helped = 0; only = ''; now = 'main'; kept.sittings++; A.newSitting(); B.newSitting(); A.save(); },
      get sumsOff() { return kept.off; },
      setSums(on) { kept.off = !on; if (!on && now === 'sums') { now = 'main'; only = ''; } A.save(); },
      // behind him: a later stage has been reached (a trip: a later level)
      passed(id) { const n = A.num(id); if (n) return A.stage > n || A.state.expert; const k = tripIds.indexOf(id) + 1; return !!C && k > 0 && (C.stage > k || C.state.expert); },
      get home() { return home; }, setHome(more) { home = tidy(Object.assign({}, home, more)); A.save(); },
      save() { A.save(); }
    };
  }
  const api = { create, OLD };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CoinRoute = api;
})(typeof window !== 'undefined' ? window : globalThis);
