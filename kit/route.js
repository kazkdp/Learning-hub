/* Learning Hub – the route of a big app (kit/route.js): one program, one path in school-year order
   (RULES.md §9, 🔒 Kas, 21 Dec 2026). My Body and Living Earth use it; every later program should too.

   Route.create({ app: 'science/human-body.html',   the app's page; chapter "bones" is saved as science/human-body/bones.html
                  order: ['outside', 'bones', …],   its chapters, in the order they come within one school year
                  parked: 'y7' })                   this year and later are not on the route yet

   Each chapter is its own ladder (kit/ladder.js) with its own saved progress. This file only decides which chapter
   comes next, and how much of a chapter is open:
     1. The next stage is the one with the lowest school year, over all the chapters.
     2. A finished stage is skipped, and so is a side skill the ladder has moved him on from.
     3. It stays in the chapter he is in for up to three stages (BLOCK), then another chapter with work in the same
        year has a turn, so no topic goes on and on.
     4. It never goes below the grown-up's "Start around" year.
     5. A chapter he is stuck in, or whose next kind is waiting for him to be fluent, does not hold the others up: it
        steps aside and comes back every other day (isStuck). The ladder alone decides when he passes it.
     6. A stage that uses what another chapter teaches waits for it (the stage's `after: ['muscles/brain']`).
   So a chapter opens a school year at a time: Breathing stops after its Year 2 stage, and its Year 6 stage comes
   when the rest of the route has reached Year 6.

   How a chapter waits. The ladder is given only the stages that are open. When he finishes the last of them the
   save says he is at the NEXT stage and `resting` (not "expert": there is more to come), which the Parent Report
   shows as "up to date". When the route reaches that stage, the ladder starts there.

   A child who is already past the parked year keeps everything that he has reached.

   The route's own calls work on the saved records they are given, so Node can test them. In a page,
   route.live(chapters) is the same route on the hub's saved record (see "In the page" below). */
(function (root) {
  'use strict';

  const YEARS = ['eyfs', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6', 'y7', 'y8', 'y9'];
  const STARTS = [{ id: 'eyfs', name: 'Reception' }, { id: 'y3', name: 'Year 3' }, { id: 'y5', name: 'Year 5' }];
  // SETTING, below, is { startAt, last, from, topic, topicYear }: the grown-up's year; the last chapter played, and how many of its stages were done when he came to it; a topic a grown-up has chosen, and the school year it was chosen in
  const BLOCK = 3;                                     // stages of one chapter in a row, while others have work in that year
  const STUCK_AFTER = 14, STUCK_BELOW = 0.65, STUCK_REST = 2;   // about two sittings with no progress; days until it comes back

  function create(o) {
    const APP = o.app, ORDER = o.order, PARKED = o.parked || '';
    const TOP_YEAR = PARKED ? YEARS.indexOf(PARKED) - 1 : YEARS.length - 1;
    const SETTING = 'program:' + APP;
    const chapterPage = (ch) => APP.replace(/\.html$/, '') + '/' + ch + '.html';
    const keyOf = (ch) => 'progress:' + chapterPage(ch);

    const yearOf = (st) => Math.max(0, YEARS.indexOf(st && st.band));
    const floorOf = (startAt) => Math.max(0, YEARS.indexOf(startAt));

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

    // He is in the middle of a stage that is not getting anywhere, or waiting for a fluent stage to open.
    function isStuck(d) {
      if (!d || d.expert || d.resting) return false;
      const h = d.stageHist || [], right = h.reduce((a, b) => a + b, 0);
      return !!d.wait || (Number(d.stageTried) >= STUCK_AFTER && h.length > 0 && right / h.length < STUCK_BELOW);
    }
    // ... and he has played it today or yesterday, so it rests now.
    function isAside(d, day) {
      const last = isStuck(d) && (d.stageDays || []).slice(-1)[0];
      return !!last && addDays(last, STUCK_REST) > isoDay(day);
    }
    // Is a stage still waiting for something another chapter teaches? (Not for a hidden chapter, or one he is stuck in.)
    function isBlocked(chapters, settings, st, floor, shown) {
      return (st.after || []).some((a) => {
        const [ch, id] = a.split('/');
        if (!chapters[ch] || (shown && !shown(ch))) return false;
        const L = chapters[ch].STAGES, d = savedOf(settings, ch);
        return !isStuck(d) && stageAt(L, d, floor) <= L.findIndex((s) => s.id === id);
      });
    }

    /* chapters: { id: { STAGES } }; settings: the hub's settings; shown(ch): false for a chapter a grown-up has hidden
       or retired. Returns { ch, stage (index), year, fresh, finished }. */
    function next(chapters, settings, shown, day) {
      const mine = (settings && settings[SETTING]) || {}, floor = floorOf(mine.startAt);
      const open = ORDER.filter((ch) => chapters[ch] && (!shown || shown(ch))), all = [];
      open.forEach((ch) => {
        const L = chapters[ch].STAGES, d = savedOf(settings, ch), i = stageAt(L, d, floor);
        if (i >= L.length || yearOf(L[i]) > TOP_YEAR) return;
        all.push({ ch, stage: i, year: yearOf(L[i]), fresh: !d, finished: false, aside: isAside(d, day) || isBlocked(chapters, settings, L[i], floor, shown) });
      });
      // a topic a grown-up has chosen comes first, until its stages of that year are done
      const chosen = all.find((x) => x.ch === mine.topic && x.year <= Number(mine.topicYear) && !isBlocked(chapters, settings, chapters[x.ch].STAGES[x.stage], floor, shown));
      if (chosen) { delete chosen.aside; return chosen; }
      // everything that is left may be resting: then he reviews a finished chapter, or, with none finished, plays it
      const done = open.filter((ch) => savedOf(settings, ch) && !all.some((x) => x.ch === ch));
      const now = all.some((x) => !x.aside) || done.length ? all.filter((x) => !x.aside) : all;
      if (now.length) {
        const year = Math.min.apply(null, now.map((x) => x.year)), same = now.filter((x) => x.year === year);
        const at = open.indexOf(mine.last), turn = (x) => (open.indexOf(x.ch) - at + open.length) % open.length;   // 0: the chapter he is in
        const full = at >= 0 && Number(mine.from) >= 0 && doneCount(chapters[mine.last].STAGES, savedOf(settings, mine.last)) - mine.from >= BLOCK;
        const best = (at < 0 ? same : same.slice().sort((a, b) => (full ? (turn(a) || 99) - (turn(b) || 99) : turn(a) - turn(b))))[0];
        delete best.aside;
        return best;
      }
      // nothing new to play: go round the finished chapters, for review
      if (!done.length) return null;
      const ch = done[(done.indexOf(mine.last) + 1) % done.length];
      return { ch, stage: chapters[ch].STAGES.length - 1, year: TOP_YEAR, fresh: false, finished: true };
    }

    // For the grown-ups' list: the stage he is at in this chapter, and its year (null: nothing left on the route).
    function whereIn(chapters, settings, ch) {
      const L = chapters[ch].STAGES, i = stageAt(L, savedOf(settings, ch), floorOf(((settings && settings[SETTING]) || {}).startAt));
      return i < L.length && yearOf(L[i]) <= TOP_YEAR ? { stage: i, year: yearOf(L[i]) } : null;
    }

    // Every stage of the chapter that is on the route is done (a chapter with only parked stages never is).
    function isDone(stages, d) {
      const n = stages.filter((s) => yearOf(s) <= TOP_YEAR).length;
      return n > 0 && doneCount(stages, d) >= n;
    }

    // The year this chapter may go up to now: he can stay in it until another chapter has easier work waiting.
    function openYear(chapters, settings, ch, shown) {
      const mine = (settings && settings[SETTING]) || {}, floor = floorOf(mine.startAt);
      let year = TOP_YEAR;
      ORDER.forEach((k) => {
        if (k === ch || !chapters[k] || (shown && !shown(k))) return;
        const L = chapters[k].STAGES, d = savedOf(settings, k), i = stageAt(L, d, floor);
        if (i < L.length && !isStuck(d)) year = Math.min(year, yearOf(L[i]));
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

    /* How many of this chapter's stages the ladder is given now: up to openYear; while other chapters have work in the same
       year, at most BLOCK more than when he came to it; and never a game that is still waiting for another chapter. */
    function openStages(chapters, settings, ch, shown) {
      const mine = (settings && settings[SETTING]) || {}, floor = floorOf(mine.startAt), L = chapters[ch].STAGES, d = savedOf(settings, ch);
      const at = stageAt(L, d, floor);
      let n = openCount(L, d, openYear(chapters, settings, ch, shown), floor);
      if (mine.topic === ch && !(d && d.expert)) n = Math.max(n, L.filter((s) => yearOf(s) <= Math.min(TOP_YEAR, Number(mine.topicYear) || 0)).length);   // a grown-up chose it, ahead of the others
      if (at >= n || (d && d.expert)) return n;
      const others = mine.topic !== ch && ORDER.some((k) => {
        if (k === ch || !chapters[k] || (shown && !shown(k))) return false;
        const M = chapters[k].STAGES, e = savedOf(settings, k), i = stageAt(M, e, floor);
        return i < M.length && yearOf(M[i]) <= yearOf(L[at]) && !isStuck(e) && !isBlocked(chapters, settings, M[i], floor, shown);
      });
      const from = mine.last === ch && Number(mine.from) >= 0 && Number(mine.from) <= at ? Math.max(Number(mine.from), firstFrom(L, floor)) : at;
      let to = others ? Math.min(n, Math.max(at + 1, from + BLOCK)) : n;
      for (let i = at + 1; i < to; i++) if (isBlocked(chapters, settings, L[i], floor, shown)) to = i;
      return to;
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

    /* ---------- In the page ----------
       The same route on the hub's saved record (kit/kit.js, kit/stars.js and kit/curriculum.js are loaded).
         settings(), program(), save(patch)   the saved record; the program's own part of it (SETTING); change that part
         shown(ch)       false when a grown-up has hidden or retired the chapter (Parent Report)
         next()          where "Carry on" goes: { ch, stage, year, fresh, finished } or null
         storage(ch)     for Ladder.create({ stages: open(ch), storage: storage(ch) }): the chapter waits and rests by itself
         open(ch)        the chapter's stages that are open now
         arrive(ch)      call it when he starts a chapter
         onward(ch)      after a sitting or a finished part: where to go now, or null to stay here
         passed(ch, id)  has he passed this stage, or been counted as knowing it?
         allDone()       every stage of every chapter that is showing is done
         begun()         has he answered anything in this app yet?
         topics()        for the grown-ups' list: [{ ch, title, year, stage, of, chosen }], year null when all done
         startAround(id), choose(ch)   the grown-up's year; one topic to work on ('' for the route)
         remember(ch, usable), remembered(x, right)   the daily "Remember" questions, and keeping an answer */
    function live(chapters) {
      const kit = root.Kit;
      const settings = () => { try { return kit.rawStore().settings || {}; } catch (e) { return {}; } };
      const program = () => settings()[SETTING] || {};
      const save = (patch) => { try { kit.setting(SETTING, Object.assign({}, program(), patch)); } catch (e) { /* not saved: carry on */ } };
      const shown = (ch) => { try { return root.Curriculum.chapterVisibility(chapterPage(ch), kit.rawStore()).status === 'active'; } catch (e) { return true; } };
      const floor = () => floorOf(program().startAt);
      const saved = (ch) => savedOf(settings(), ch);
      const there = () => ORDER.filter((ch) => chapters[ch] && shown(ch));
      const go = () => next(chapters, settings(), shown);
      const open = (ch) => chapters[ch].STAGES.slice(0, api.openStages(chapters, settings(), ch, shown));
      return {
        settings, program, save, shown, next: go, open,
        storage(ch) {
          const all = chapters[ch].STAGES, n = open(ch).length, from = floor();
          return {
            load: () => toLadder(all, n, root.Stars ? root.Stars.load() : null, from),
            save: (d) => { if (root.Stars) root.Stars.save(fromLadder(all, n, d, from)); }
          };
        },
        // The route remembers the chapter, and how far he had got when he came to it (so he moves on after a few stages).
        arrive(ch) { save(program().last === ch ? { last: ch } : { last: ch, from: stageAt(chapters[ch].STAGES, saved(ch), floor()) }); },
        onward(ch) { const to = go(); return to && !to.finished && to.ch !== ch ? to : null; },
        passed(ch, id) { const m = ((saved(ch) || {}).mem || {})[id]; return !!(m && (m.passedAt || m.placedAt)); },
        allDone: () => there().length > 0 && there().every((ch) => isDone(chapters[ch].STAGES, saved(ch))),
        begun: () => ORDER.some((ch) => chapters[ch] && (saved(ch) || {}).solved > 0),
        topics() {
          const to = go(), chosen = to && program().topic === to.ch ? to.ch : '';
          return there().map((ch) => {
            const at = whereIn(chapters, settings(), ch), of = chapters[ch].STAGES.filter((s) => yearOf(s) <= TOP_YEAR).length;
            return { ch, title: chapters[ch].title, year: at ? at.year : null, stage: at ? at.stage : of, of, chosen: chosen === ch };
          }).filter((t) => t.of);
        },
        startAround: (id) => save({ startAt: id, last: '', topic: '' }),
        choose(ch) { const at = ch && whereIn(chapters, settings(), ch); save(at ? { topic: ch, topicYear: at.year } : { topic: '' }); },
        remember: (ch, usable, size) => rememberRound(chapters, settings(), ch, { shown, usable, size }),
        remembered(x, right) {
          const key = keyOf(x.ch), rec = settings()[key];
          try { if (rec && rec.data) kit.setting(key, Object.assign({}, rec, { savedAt: new Date().toISOString(), data: reviewed(rec.data, x.id, right) })); } catch (e) { /* not saved: carry on */ }
          save({ remembered: isoDay() });
        }
      };
    }

    const api = { live, isBlocked, isAside, isDone, rememberRound, reviewed, keyOf, isoDay, YEARS, ORDER, STARTS, SETTING, PARKED, yearOf, floorOf, savedOf, doneCount, stageAt, next, whereIn, isStuck, openYear, openCount, openStages, toLadder, fromLadder };
    return api;
  }

  const yearName = (y) => y ? 'Year ' + y : 'Reception';
  const api = { create, YEARS, STARTS, yearName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Route = api;
})(typeof window !== 'undefined' ? window : globalThis);
