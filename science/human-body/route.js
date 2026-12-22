/* My Body – the route (route.js): one program, one path in school-year order (RULES.md §9, 🔒 Kas, 21 Dec 2026).

   Each chapter is its own ladder (kit/ladder.js) with its own saved progress. This file only decides which chapter
   comes next, and how much of a chapter is open:
     1. The next stage is the one with the lowest school year, over all the chapters.
     2. A finished stage is skipped, and so is a side skill the ladder has moved him on from.
     3. It stays in the chapter he is in while that chapter has more work in the same year.
     4. It never goes below the grown-up's "Start around" year.
   So a chapter opens a school year at a time: Breathing stops after its Year 2 stage, and its Year 6 stage comes
   when the rest of the route has reached Year 6.

   How a chapter waits. The ladder is given only the stages that are open. When he finishes the last of them the
   save says he is at the NEXT stage and `resting` (not "expert": there is more to come), which the Parent Report
   shows as "up to date". When the route reaches that stage, the ladder starts there.

   Years 8 and 9 are parked until their wave is built (PARKED). A child who is already past that point keeps
   everything that he has reached.

   No page and no storage in here: it works on the saved records it is given, so Node can test it. */
(function (root) {
  'use strict';

  const YEARS = ['eyfs', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6', 'y7', 'y8', 'y9'];
  const PARKED = 'y8';                       // this year and later are not on the route yet
  const TOP_YEAR = YEARS.indexOf(PARKED) - 1;
  // Within a school year, the chapters come in this order (the lesson plan's "whole route" table).
  const ORDER = ['outside', 'growing', 'bones', 'teeth', 'food', 'muscles', 'heart', 'breathing', 'senses', 'cells', 'body'];
  // Year 7 begins with cells, because everything after it builds on them (Kas, 22 Dec 2026).
  const ORDER_IN = { y7: ['cells', 'body', 'bones', 'muscles'] };
  const placeIn = (ch, year) => { const L = ORDER_IN[YEARS[year]], i = L ? L.indexOf(ch) : -1; return i < 0 ? ORDER.length + ORDER.indexOf(ch) : i; };
  const STARTS = [{ id: 'eyfs', name: 'Reception' }, { id: 'y3', name: 'Year 3' }, { id: 'y5', name: 'Year 5' }, { id: 'y7', name: 'Year 7' }];
  const SETTING = 'program:science/human-body.html';   // { startAt, last }: the grown-up's year, the last chapter played

  const yearOf = (st) => Math.max(0, YEARS.indexOf(st && st.band));
  const floorOf = (startAt) => Math.max(0, YEARS.indexOf(startAt));
  const keyOf = (ch) => 'progress:science/human-body/' + ch + '.html';

  // A chapter's saved progress, out of the hub's settings (or null).
  function savedOf(settings, ch) {
    const raw = settings && settings[keyOf(ch)];
    if (!raw || typeof raw !== 'object') return null;
    const d = raw.data && typeof raw.data === 'object' ? raw.data : raw;
    return d.sid || Number(d.level) > 0 ? d : null;
  }
  // How many of the chapter's stages are done (so also the index of the stage he is on). By stage id first: the
  // number moves when a stage is added.
  function doneCount(stages, d) {
    if (!d) return 0;
    let i = stages.findIndex((s) => s.id === d.sid);
    if (i < 0) i = Math.min(stages.length, Math.max(1, Math.round(Number(d.level) || 1))) - 1;
    return d.expert ? i + 1 : i;
  }
  // The first stage at or above the grown-up's year.
  function firstFrom(stages, floor) {
    const i = stages.findIndex((s) => yearOf(s) >= floor);
    return i < 0 ? stages.length : i;
  }
  // (d.floor: the start year is only applied once to a chapter, so a grown-up can still move him back below it.)
  const stageAt = (stages, d, floor) => Math.max(doneCount(stages, d), d && Number(d.floor) >= floor ? 0 : firstFrom(stages, floor));

  /* chapters: { id: { STAGES } }; settings: the hub's settings; shown(ch): false for a chapter a grown-up has hidden
     or retired. Returns { ch, stage (index), year, fresh, finished }. */
  function next(chapters, settings, shown) {
    const mine = (settings && settings[SETTING]) || {};
    const floor = floorOf(mine.startAt), open = ORDER.filter((ch) => chapters[ch] && (!shown || shown(ch)));
    let best = null;
    open.forEach((ch) => {
      const L = chapters[ch].STAGES, d = savedOf(settings, ch), i = stageAt(L, d, floor);
      if (i >= L.length) return;
      const y = yearOf(L[i]);
      if (y > TOP_YEAR) return;
      if (!best || y < best.year || (y === best.year && best.ch !== mine.last && (ch === mine.last || placeIn(ch, y) < placeIn(best.ch, y)))) best = { ch, stage: i, year: y, fresh: !d, finished: false };
    });
    if (best) return best;
    // everything on the route is done: go round the chapters he has played, for review
    const played = open.filter((ch) => savedOf(settings, ch));
    if (!played.length) return null;
    const ch = played[(played.indexOf(mine.last) + 1) % played.length];
    return { ch, stage: chapters[ch].STAGES.length - 1, year: TOP_YEAR, fresh: false, finished: true };
  }

  // Has he reached this chapter? (He has played it, or the route has got to its first stage's year.)
  function reached(chapters, settings, ch, routeYear) {
    const L = chapters[ch].STAGES, mine = (settings && settings[SETTING]) || {};
    if (savedOf(settings, ch)) return true;
    const i = firstFrom(L, floorOf(mine.startAt));
    return i < L.length && yearOf(L[i]) <= Math.min(routeYear, TOP_YEAR);
  }

  // Every stage of the chapter that is on the route is done (a chapter with only parked stages never is).
  // upTo: only the stages up to that year (the front page keeps a chapter's layer when a later year opens).
  function isDone(stages, d, upTo) {
    const n = stages.filter((s) => yearOf(s) <= (upTo ? YEARS.indexOf(upTo) : TOP_YEAR)).length;
    return n > 0 && doneCount(stages, d) >= n;
  }

  // The year this chapter may go up to now: he can stay in it until another chapter has easier work waiting.
  function openYear(chapters, settings, ch, shown) {
    const mine = (settings && settings[SETTING]) || {}, floor = floorOf(mine.startAt);
    let year = TOP_YEAR;
    ORDER.forEach((k) => {
      if (k === ch || !chapters[k] || (shown && !shown(k))) return;
      const L = chapters[k].STAGES, i = stageAt(L, savedOf(settings, k), floor);
      if (i < L.length) year = Math.min(year, yearOf(L[i]));
    });
    return year;
  }
  // How many of a chapter's stages are open now: up to that year, and never fewer than he has reached.
  function openCount(stages, d, year, floor) {
    const upTo = (y) => stages.filter((s) => yearOf(s) <= y).length;
    const first = Math.min(stages.length - 1, firstFrom(stages, floor || 0));
    let n = upTo(Math.min(TOP_YEAR, Math.max(year, yearOf(stages[first]))));
    if (d) {
      const i = doneCount(stages, d);
      n = Math.max(n, d.resting || d.expert ? i : upTo(yearOf(stages[Math.min(i, stages.length - 1)])));
    }
    return n || upTo(yearOf(stages[0]));   // a parked chapter opened by its own link
  }

  const clean = { step: 0, stepHist: [], stageHist: [], topHist: [], topCount: 0, missRun: 0, sinceReview: 0, stageDays: [], wait: false,
    stageTried: 0, stageMisses: 0, chal: null, stuckAlert: null, expert: false, expertAt: '', checkedAt: '' };
  const isoDay = (day) => day || new Date().toLocaleDateString('en-CA');
  function addDays(iso, n) { const p = iso.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); }

  /* What the ladder loads. all: every stage of the chapter; n: how many are open; floor: the start year's index. */
  function toLadder(all, n, d, floor, day) {
    const done = doneCount(all, d), at = stageAt(all, d, floor || 0);
    if (!d && at === 0) return null;                       // a new chapter from its first stage
    if (d && at === done && !d.resting && !d.expert) return d;   // part-way through a stage
    if (d && d.expert && done >= n) return d;              // the whole chapter is done
    const out = Object.assign({ v: 4, solved: 0, seen: [], mem: {}, skills: {}, focus: {}, branches: {} }, d || { placing: true }, clean);
    delete out.resting;
    if (at > done) {   // skipped by "Start around": counted as known, and not brought back for a long while
      out.mem = Object.assign({}, out.mem); out.seen = out.seen.slice();
      all.slice(done, at).forEach((s) => {
        if (!out.mem[s.id]) out.mem[s.id] = { box: 4, due: addDays(isoDay(day), 60), placedAt: isoDay(day) };
        if (out.seen.indexOf(s.id) < 0) out.seen.push(s.id);
      });
    }
    if (at >= n) {   // nothing new is open: the ladder reviews what is done
      const top = all[n - 1];
      return Object.assign(out, { sid: top.id, level: n, step: top.steps.length - 1, expert: true, expertAt: String((d && d.restAt) || isoDay(day)) });
    }
    return Object.assign(out, { sid: all[at].id, level: at + 1 });
  }
  /* What is saved. The open part is finished but the chapter goes on: rest at the next stage. */
  function fromLadder(all, n, d, floor, day) {
    d = Object.assign({}, d, { floor: floor || 0 });
    if (!d.expert || n >= all.length) return Object.assign(d, { resting: false });
    const s = all[n];
    return Object.assign(d, { resting: true, restAt: d.expertAt || isoDay(day), expert: false, expertAt: '', checkedAt: '',
      sid: s.id, level: n + 1, step: 0, label: 'Up to date: ' + n + ' of ' + all.length + ' stages' });
  }

  /* ---------- "Remember": once a day, a few questions from the other chapters he has finished stages in ----------
     A chapter's own reviews only come while he plays that chapter; this brings the finished ones back too. */
  const GAPS = [1, 3, 7, 21, 60];                         // days until a stage comes back (kit/ladder.js srsDays)
  // The stages to ask: due ones first, longest waiting first, and a different chapter each time while there is one.
  function toRemember(chapters, settings, now, day, shown, usable) {
    const today = isoDay(day), all = [];
    ORDER.forEach((ch) => {
      if (ch === now || !chapters[ch] || (shown && !shown(ch))) return;
      const L = chapters[ch].STAGES, d = savedOf(settings, ch), mem = (d && d.mem) || {};
      L.slice(0, doneCount(L, d)).forEach((s, stage) => {
        const m = mem[s.id] || {};
        if (yearOf(s) > TOP_YEAR || (m.placedAt && !m.t) || (usable && !usable(s))) return;   // (never played: nothing to remember)
        all.push({ ch, stage, id: s.id, due: m.due || '', isDue: !m.due || m.due <= today, box: Number(m.box) || 0 });
      });
    });
    return all.sort((a, b) => (b.isDue - a.isDue) || a.due.localeCompare(b.due) || a.box - b.box || a.stage - b.stage);
  }
  function rememberRound(chapters, settings, now, o) {
    o = o || {};
    const mine = (settings && settings[SETTING]) || {}, size = o.size || 3;
    if (mine.remembered === isoDay(o.day)) return [];
    const list = toRemember(chapters, settings, now, o.day, o.shown, o.usable), out = [];
    if (list.length < size || !list.some((x) => x.isDue)) return [];
    while (out.length < size) {
      const used = out.map((x) => x.ch), rest = list.filter((x) => out.indexOf(x) < 0);
      const least = Math.min.apply(null, rest.map((x) => used.filter((c) => c === x.ch).length));
      out.push(rest.find((x) => used.filter((c) => c === x.ch).length === least));
    }
    return out;
  }
  // The other chapter's record after one of these questions, kept the way the ladder keeps a review.
  function reviewed(d, id, right, day) {
    const today = isoDay(day), out = JSON.parse(JSON.stringify(d));
    out.mem = out.mem || {};
    const m = out.mem[id] = Object.assign({ box: 0, due: '', recent: [], days: [], t: 0, f: 0, slips: 0 }, out.mem[id]);
    const early = m.due && m.due > today;
    m.t++; if (right) m.f++;
    if (!m.firstAt) m.firstAt = today;
    m.recent = (m.recent || []).concat(right ? 1 : 0).slice(-10);
    if ((m.days = m.days || []).indexOf(today) < 0) m.days = m.days.concat(today).slice(-30);
    if (!right) { m.box = 1; m.due = today; m.slips = (m.slips || 0) + 1; }
    else if (!early) {                                    // (asked before its day: right, but no longer a wait)
      m.box = Math.min(GAPS.length, Math.max(1, m.box || 1) + 1);
      m.due = addDays(today, GAPS[m.box - 1]);
      m.slips = Math.max(0, (m.slips || 0) - 1);
      if (m.box >= 3 && m.days.length >= 2 && !m.masteredAt) m.masteredAt = today;
    }
    return out;
  }

  const api = { isDone, rememberRound, reviewed, keyOf, isoDay, YEARS, ORDER, STARTS, SETTING, PARKED, yearOf, floorOf, savedOf, doneCount, stageAt, next, reached, openYear, openCount, toLadder, fromLadder };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BodyRoute = api;
})(typeof window !== 'undefined' ? window : globalThis);
