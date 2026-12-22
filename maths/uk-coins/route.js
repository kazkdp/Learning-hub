/* UK Coins & Shopping – the route (window.CoinRoute; require() in Node for tests).
   One Carry on button, two paths (Kas, 22 Dec 2026: sums must never hold a child back):
     the main path   know the money, is it enough, pay in a shop. No stage on it needs a sum.
     coin sums       the stages marked side: true in coins-data.js. A helping of 3 in the middle of a sitting, once
                     "Which is worth more?" is behind him. When they go badly they rest, and come back only now and then.
   Each path is its own Ladder (kit/ladder.js). To the game and the coach this looks like one ladder whose stages are
   numbered as in coins-data.js (main first). A grown-up can switch coin sums off in the 👪 panel.
   Saved in the page's one record: the main path as always (level, sid, mem…), the side path's place under "sums", and what he
   knows of every stage together in mem, skills and focus, so the Parent Report sees them all. */
(function (root) {
  'use strict';
  const HELPING = 3, STARTS_AT = 4, OPENS_AFTER = 'which-more', REST_EVERY = 3;
  // the order before 22 Dec 2026, to place a child who had already started
  const OLD = ['match-coin', 'spot-coin', 'sort-coin', 'coin-worth', 'which-more', 'coin-heads', 'count-same', 'count-small', 'pay-exact', 'same-amount', 'make-pound', 'count-pound', 'pay-pound', 'enough', 'meet-notes', 'next-pound', 'change', 'price-tags', 'basket', 'change-note', 'budget', 'card', 'best-buy', 'percent-off'];
  const SHARED = ['mem', 'skills', 'focus'];

  function create(o) {
    const Ladder = o.Ladder || root.Ladder;
    const main = o.stages.filter((s) => !s.side), side = o.stages.filter((s) => s.side), M = main.length;
    const sideIds = side.map((s) => s.id);
    const store = o.storage || { load: () => (root.Stars ? root.Stars.load() : null), save: (d) => { if (root.Stars) root.Stars.save(d); } };
    const own = (map, ids) => { const out = {}; ids.forEach((k) => { if (map && map[k]) out[k] = map[k]; }); return out; };

    /* ---------- the one saved record ---------- */
    function upgrade(r) {                                  // a record from the single 24-stage ladder
      if (!r || r.route || !(Number(r.v) >= 2)) return r;
      const at = OLD.indexOf(r.sid), done = r.expert ? OLD : OLD.slice(0, at >= 0 ? at : Math.max(0, (Number(r.level) || 1) - 1));
      const first = (list) => (list.find((s) => !done.includes(s.id)) || list[list.length - 1]).id;
      const out = { v: r.v, sid: first(main), step: 0, seen: r.seen, solved: r.solved, last10: r.last10, baseline: r.baseline, placing: r.placing, mem: r.mem, skills: r.skills, focus: r.focus, branches: r.branches };
      if (sideIds.some((k) => done.includes(k)) || sideIds.includes(r.sid)) out.sums = { v: r.v, sid: first(side), step: 0, seen: r.seen, placing: false, solved: 1 };
      return out;
    }
    let mainRec = null, sideRec = null;
    const kept = { off: false, sittings: 0 };
    function write() {
      if (!mainRec) return;
      const d = Object.assign({}, mainRec, { route: 2, sumsOff: kept.off, sittings: kept.sittings });
      if (sideRec) {
        SHARED.forEach((k) => { d[k] = Object.assign(own(sideRec[k], sideIds), mainRec[k]); });
        d.sums = Object.assign({}, sideRec); SHARED.forEach((k) => delete d.sums[k]);
      }
      store.save(d);
    }
    const saved = upgrade(store.load());
    if (saved && saved.sums) { sideRec = Object.assign({}, saved.sums); SHARED.forEach((k) => { sideRec[k] = own(saved[k], sideIds); }); }
    if (saved) { kept.off = !!saved.sumsOff; kept.sittings = Number(saved.sittings) || 0; }

    const opts = { words: o.words, today: o.today, random: o.random, curriculum: o.curriculum, activity: o.activity };
    const A = Ladder.create(Object.assign({}, opts, { stages: main, rules: o.rules, storage: { load: () => saved, save: (d) => { mainRec = d; write(); } } }));
    const B = Ladder.create(Object.assign({}, opts, { stages: side, rules: { sitting: 999, warmups: 0 }, storage: { load: () => sideRec, save: (d) => { sideRec = d; write(); } } }));

    /* ---------- which path now ---------- */
    let count = 0, helped = 0, now = 'main', only = '';     // only = 'sums' while a grown-up has picked a coin sums stage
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
      now = sumsNow() ? 'sums' : 'main';
      if (now === 'main') return A.next();
      let p = B.next();
      if (p.card === 'expert') p = B.next();                // the big Expert card belongs to the main path
      return Object.assign({}, p, p.stage ? { stage: p.stage + M } : {}, { sums: true });
    }
    const isSums = (p) => !!p && (p.sums || p.stage > M);
    const real = (p) => (isSums(p) ? Object.assign({}, p, { stage: p.stage - M }) : p);
    function shown(p) { (isSums(p) ? B : A).shown(real(p)); }
    function result(p, clean, meta) {
      count++;
      if (!isSums(p)) return A.result(p, clean, meta);
      helped++;
      const out = B.result(real(p), clean, meta);
      if (out && out.moved === 'up' && out.note) { out.note = 'Next: ' + B.S(B.stage).name; out.say = ''; }
      return out;
    }
    const cur = () => (now === 'sums' ? B : A);
    function moveTo(n) {
      if (n > M) { only = now = 'sums'; B.moveTo(n - M); } else { only = 'main'; now = 'main'; A.moveTo(n); }
    }
    function panel() {
      const p = A.panel(), q = B.panel(), b = B.state;
      p.where += ' Coin sums, the side path: ' + (kept.off ? 'switched off.' : !open() ? 'not open yet; they start after “' + A.S(A.num(OPENS_AFTER)).name + '”.'
        : 'stage ' + B.stage + ' of ' + side.length + ', ' + B.S(B.stage).name + ', step ' + (b.step + 1) + ' of 3.' + (struggling() ? ' They are hard for him just now, so they come only every third sitting. The main path carries on as normal.' : ''));
      p.chal += ' Coin sums come ' + HELPING + ' at a time in the middle of a sitting and never hold the main path up.';
      p.focusAreas = p.focusAreas.concat(q.focusAreas);
      p.skills = p.skills.concat(q.skills);
      p.stages = p.stages.concat(q.stages.map((s) => Object.assign({}, s, { n: s.n + M })));
      return p;
    }
    // Has he reached this stage? (the money games open with it)
    function at(id) {
      const n = A.num(id);
      return n ? A.stage >= n || A.state.expert : open() && B.stage >= B.num(id) && (B.stage > 1 || B.state.solved > 0);
    }
    return {
      RULES: A.RULES, stages: o.stages, top: o.stages.length, mainTop: M, main: A, sums: B, isSums, at, open,
      get stage() { return now === 'sums' ? B.stage + M : A.stage; }, get step() { return cur().step; }, get state() { return cur().state; },
      next, shown, result, moveTo, panel,
      label: () => (now === 'sums' ? 'Coin sums: ' + B.S(B.stage).name : A.label()),
      easier: () => cur().easier(), harder: () => cur().harder(), undoJump() {}, canUndo: () => false,
      restart() { only = ''; now = 'main'; count = helped = 0; kept.sittings = 0; B.restart(); A.restart(); },
      sitting: () => count,
      newSitting() { count = helped = 0; only = ''; now = 'main'; kept.sittings++; A.newSitting(); B.newSitting(); A.save(); },
      get sumsOff() { return kept.off; },
      setSums(on) { kept.off = !on; if (!on && now === 'sums') { now = 'main'; only = ''; } A.save(); },
      save() { A.save(); }
    };
  }
  const api = { create, OLD };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CoinRoute = api;
})(typeof window !== 'undefined' ? window : globalThis);
