/* Time Studio – what it teaches (content.js): 24 stages in 5 chapters, and the maker of every puzzle.
   Lesson plan agreed order (Kas, 22 Dec 2026): the idea of time first, digital clocks next, using time after that,
   and the clock with hands last, as a side chapter that never holds a child back and that grown-ups can switch off.

   A stage's make(step) returns one puzzle for plays.js:
     { kind, ask, tip, yes, … }   ask = the question · tip = where to look (first help) · yes = the answer in a few words
   Times are minutes since midnight. Bands and codes for each stage are in kit/curriculum.js (same ids, same order). */
(function () {
  'use strict';

  const A = window.TArt;
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rand(a.length)];
  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const some = (a, n) => shuffle(a).slice(0, n);
  const range = (a, b, s) => { const o = []; for (let i = a; i <= b; i += s || 1) o.push(i); return o; };
  const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);

  /* ---------- times in words and numbers ---------- */
  const two = (n) => String(n).padStart(2, '0');
  const day = (t) => ((t % 1440) + 1440) % 1440;
  const H = (h, m) => h * 60 + (m || 0);
  const h12 = (t) => (Math.floor(day(t) / 60) + 11) % 12 + 1;
  const T = (t) => h12(t) + ':' + two(day(t) % 60);
  const T24 = (t) => two(Math.floor(day(t) / 60)) + ':' + two(day(t) % 60);
  const half = (t) => (day(t) < 720 ? 'am' : 'pm');
  function words(t) {
    const m = day(t) % 60, h = h12(t), n = h12(t + 60);
    if (m === 0) return h + ' o’clock';
    if (m === 30) return 'half past ' + h;
    if (m === 15) return 'quarter past ' + h;
    if (m === 45) return 'quarter to ' + n;
    return m < 30 ? m + ' past ' + h : (60 - m) + ' to ' + n;
  }
  function dur(m) {
    const h = Math.floor(m / 60), q = m % 60;
    return [h ? h + (h === 1 ? ' hour' : ' hours') : '', q ? q + ' minutes' : ''].filter(Boolean).join(' ');
  }

  /* ---------- how things are shown on a card ---------- */
  // The digital clock: two paper flaps, the hour in terracotta and the minutes in blue (the same colours as the clock hands)
  function dig(t, o) {
    o = o || {};
    const s = (o.h24 ? T24(t) : T(t)).split(':');
    return `<span class="dig ${o.cls || ''}"><b class="fh">${s[0]}</b><i>:</i><b class="fm">${s[1]}</b>${o.half ? `<em>${half(t)}</em>` : ''}</span>`;
  }
  const pic = (k, name) => A.icon(k) + (name ? `<span class="lb">${name}</span>` : '');
  const win = (t, name) => `<span class="win">${A.sky({ t })}</span>` + (name ? `<span class="lb">${name}</span>` : '');
  const txt = (s) => `<span class="tx">${s}</span>`;
  const face = (t, o) => `<span class="fc" data-hands="${day(t) % 720}">${A.clock(o)}</span>`;
  const bar = (m, left) => `<div class="hourbar ${left ? 'left' : ''}" aria-hidden="true"><div class="hb-run"><i style="width:${m / 60 * 100}%"></i></div>${[0, 15, 30, 45, 60].map((x) => `<span style="left:${x / 60 * 100}%">${x === 60 ? 'next hour' : two(x)}</span>`).join('')}</div>`;

  /* ---------- the day ---------- */
  const PARTS = [
    { id: 'morning', name: 'Morning', t: 8.6, from: 6, to: 12 }, { id: 'afternoon', name: 'Afternoon', t: 14.6, from: 12, to: 17 },
    { id: 'evening', name: 'Evening', t: 18.7, from: 17, to: 21 }, { id: 'night', name: 'Night', t: 23, from: 21, to: 29 }
  ];
  const part = (id) => PARTS.find((q) => q.id === id);
  // In the order of an ordinary school day. ask = "When do we …?"; not = parts that could also be true, so never offered as wrong
  const EV = {
    wake: { pic: 'wake', name: 'Wake up', ask: 'wake up', at: H(7), part: 'morning', not: [] },
    breakfast: { pic: 'bowl', name: 'Breakfast', ask: 'have breakfast', at: H(7, 30), part: 'morning', not: [] },
    school: { pic: 'school', name: 'Go to school', ask: 'go to school', at: H(9), part: 'morning', not: [] },
    lunch: { pic: 'sandwich', name: 'Lunch', ask: 'have lunch', at: H(12), part: 'midday', not: ['morning', 'afternoon'] },
    home: { pic: 'house', name: 'Go home', ask: 'go home from school', at: H(15), part: 'afternoon', not: ['evening'] },
    dinner: { pic: 'plate', name: 'Dinner', ask: 'have dinner', at: H(18), part: 'evening', not: ['afternoon'] },
    bath: { pic: 'bath', name: 'Bath', ask: 'have a bath before bed', at: H(19), part: 'evening', not: ['night'] },
    bed: { pic: 'bed', name: 'Go to sleep', ask: 'go to sleep', at: H(20, 30), part: 'night', not: ['evening'] }
  };
  const DAY = ['wake', 'breakfast', 'school', 'lunch', 'home', 'dinner', 'bath', 'bed'];
  const evCard = (k) => pic(EV[k].pic, EV[k].name);
  // n things from the day in order (dinner and bath can swap at home, so never both)
  function dayRun(n) {
    const list = DAY.filter((k) => k !== pick(['dinner', 'bath', 'bath']));
    const free = list.includes('dinner') && list.includes('bath') ? list.filter((k) => k !== 'bath') : list;
    return some(free, n).sort((a, b) => DAY.indexOf(a) - DAY.indexOf(b));
  }

  /* ---------- how long things take: s = seconds, m = minutes, h = hours ---------- */
  const LONG = [
    { u: 's', pic: 'bulb', name: 'Switching on a light' }, { u: 's', pic: 'hat', name: 'Putting on a hat' }, { u: 's', pic: 'door', name: 'Opening a door' }, { u: 's', pic: 'balloon', name: 'Popping a balloon' },
    { u: 'm', pic: 'brush', name: 'Brushing your teeth' }, { u: 'm', pic: 'toast', name: 'Making toast' }, { u: 'm', pic: 'egg', name: 'Boiling an egg' }, { u: 'm', pic: 'bath', name: 'Having a bath' }, { u: 'm', pic: 'sandwich', name: 'Eating a sandwich' }, { u: 'm', pic: 'shirt', name: 'Getting dressed' },
    { u: 'h', pic: 'bed', name: 'Sleeping all night' }, { u: 'h', pic: 'school', name: 'A day at school' }, { u: 'h', pic: 'film', name: 'A long film' }, { u: 'h', pic: 'plane', name: 'Flying on holiday' }
  ];
  const UNIT = { s: 'seconds', m: 'minutes', h: 'hours' }, SIZE = { s: 7, m: 34, h: 100 };
  const ofUnit = (u) => pick(LONG.filter((x) => x.u === u));
  const unitCard = (u) => `<span class="unit u-${u}"><i></i></span><span class="lb big">${UNIT[u]}</span>`;

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  /* ---------- small makers ---------- */
  const opts = (right, wrongs, show) => shuffle([{ v: right, ok: true }].concat(wrongs.map((v) => ({ v })))).map((o) => ({ ok: !!o.ok, key: String(o.v), html: show(o.v) }));
  // wrong times: near misses first, never the same clock face twice
  function wrongTimes(t, n, list) {
    const seen = [T(t)], out = [];
    for (const q of list) {
      const v = day(q);
      if (!seen.includes(T(v))) { seen.push(T(v)); out.push(v); }
      if (out.length === n) return out;
    }
    while (out.length < n) { const v = day(t + 60 * (1 + rand(10))); if (!seen.includes(T(v))) { seen.push(T(v)); out.push(v); } }
    return out;
  }
  const anyHour = () => H(1 + rand(12));
  const hourWrongs = (t, n) => wrongTimes(t, n, shuffle(range(1, 11).map((k) => t + k * 60)));
  const pickIt = (o) => Object.assign({ kind: 'pick' }, o);

  /* =====================================================================
     THE 24 STAGES
     ===================================================================== */
  const STAGE_LIST = [
    /* ---------- 1. My day ---------- */
    {
      id: 'parts', chapter: 1, name: 'Parts of the day', skill: 'Parts of the day', line: 'The sky tells us which part of the day it is.',
      steps: [{ note: 'day or night' }, { note: 'things we do by day or by night' }, { note: 'moving the sun to a part of the day' }, { note: 'which part of the day, from 3 windows' }],
      make(step, turn) {
        if (step === 0) {
          const night = turn % 2 === 0;
          return pickIt({ ask: night ? 'Which one is night?' : 'Which one is day?', opts: opts(night ? 23 : 11, [night ? 11 : 23], (t) => win(t)), wide: true,
            tip: night ? 'Look for the dark sky and the moon.' : 'Look for the bright sky and the sun.', yes: night ? 'Night is dark.' : 'Day is light.' });
        }
        if (step === 1) {
          const k = pick(['breakfast', 'school', 'home', 'bed', 'bed']), night = k === 'bed';
          return pickIt({ ask: `When do we ${EV[k].ask}?`, look: pic(EV[k].pic), opts: opts(night ? 'Night' : 'Day', [night ? 'Day' : 'Night'], (v) => win(v === 'Night' ? 23 : 11, v)), wide: true,
            tip: 'Think: is it light or dark outside?', yes: night ? 'We go to sleep at night.' : `We ${EV[k].ask} in the day.` });
        }
        if (step === 2 || turn % 3 === 2) {
          const q = pick(PARTS);
          return { kind: 'sun', key: q.id, part: q, ask: q.id === 'night' ? 'Make it night.' : `Make it ${low(q.name)}.`,
            tip: { morning: 'Morning is when the sun comes up.', afternoon: 'Afternoon is after lunch. The sun is still up.', evening: 'Evening is when the sun goes down.', night: 'At night the moon is out.' }[q.id], yes: `This is ${low(q.name)}.` };
        }
        const k = pick(['wake', 'breakfast', 'school', 'home', 'dinner', 'bath', 'bed']), E = EV[k];
        return pickIt({ key: k, ask: `When do we ${E.ask}?`, look: pic(E.pic), wide: true,
          opts: opts(E.part, some(PARTS.map((q) => q.id).filter((x) => x !== E.part && !E.not.includes(x)), 2), (v) => win(part(v).t, part(v).name)),
          tip: 'Think about the sky when you do it.', yes: E.part === 'night' ? `We ${E.ask} at night.` : `We ${E.ask} in the ${E.part}.` });
      }
    },
    {
      id: 'order', chapter: 1, name: 'What comes first?', skill: 'Order of the day', line: 'Peg the day on the line, from first to last.',
      steps: [{ note: '2 cards' }, { note: '3 cards' }, { note: '4 cards' }, { note: '5 cards' }],
      make(step) {
        const run = dayRun(step + 2);
        return { kind: 'peg', key: run.join(), ask: step === 0 ? 'Which one comes first? Then the next one.' : 'Peg them in order, from first to last.', cards: run.map((k) => ({ key: k, html: evCard(k), say: EV[k].name })), ends: ['first', 'last'],
          tip: 'Start with what you do first in the morning.', yes: run.map((k) => EV[k].name).join(', then ') + '.' };
      }
    },
    {
      id: 'near', chapter: 1, name: 'Before and after', skill: 'Order of the day', line: 'After means next. Before means just earlier.',
      steps: [{ note: 'just after, the card is marked' }, { note: 'just before, the card is marked' }, { note: 'before or after, not marked' }, { note: 'fill the empty peg' }],
      make(step, turn) {
        let run = dayRun(4);
        const after = step === 0 || (step >= 2 && turn % 2 === 0), i = after ? rand(3) : 1 + rand(3), j = i + (after ? 1 : -1);
        const name = low(EV[run[i]].name), w = after ? 'after' : 'before';
        const tip = after ? `Find “${EV[run[i]].name}”. Then go one step on.` : `Find “${EV[run[i]].name}”. Then go one step back.`;
        if (step === 3) {
          const both = (a, b) => ['bath', 'dinner'].includes(a) && ['bath', 'dinner'].includes(b);
          const spare = () => DAY.filter((k) => !run.includes(k) && !both(k, run[j]) && !fitsGap(run, j, k));
          while (spare().length < 2) run = dayRun(4);
          return { kind: 'gap', key: run.join() + j, ask: 'What goes on the empty peg?', cards: run.map((k) => ({ key: k, html: evCard(k) })), gap: j,
            opts: opts(run[j], some(spare(), 2), evCard), tip: 'Look at the cards on each side.', yes: `${EV[run[j]].name}.` };
        }
        return { kind: 'line', key: run.join() + i + w, ask: `On this line, what comes just ${w} “${name}”?`, cards: run.map((k) => ({ key: k, html: evCard(k) })), ok: j, mark: step < 2 ? i : -1, from: i, tip, yes: `${EV[run[j]].name} comes just ${w}.` };
      }
    },
    {
      id: 'days', chapter: 1, name: 'Days of the week', skill: 'Days of the week', sidetrackable: true, line: 'Tomorrow is the next day. Yesterday is the day before.',
      steps: [{ note: 'tomorrow, on the week line' }, { note: 'yesterday, on the week line' }, { note: 'yesterday or tomorrow' }, { note: 'no week line, 3 choices' }],
      make(step, turn) {
        const on = step === 0 || (step >= 2 && turn % 2 === 0), i = step === 3 ? rand(7) : on ? rand(6) : 1 + rand(6), j = (i + (on ? 1 : 6)) % 7, w = on ? 'tomorrow' : 'yesterday';
        const ask = `Today is ${DAYS[i]}. What day ${on ? 'is tomorrow' : 'was yesterday'}?`, yes = `${on ? 'Tomorrow is' : 'Yesterday was'} ${DAYS[j]}.`;
        if (step === 3) return pickIt({ key: i + w, ask, opts: opts(DAYS[j], [DAYS[(i + (on ? 6 : 1)) % 7], pick(DAYS.filter((d, x) => (x - i + 7) % 7 > 1 && (x - i + 7) % 7 < 6))], txt), tip: on ? 'Say the days in order. What comes next?' : 'Say the days in order. What came before?', yes });
        return { kind: 'line', key: i + w, week: true, ask, cards: DAYS.map((d) => ({ key: d, html: `<span class="tx">${d.slice(0, 3)}</span>`, say: d })), ok: j, mark: i, markText: 'today', from: i, tip: on ? 'Go one day on from today.' : 'Go one day back from today.', yes };
      }
    },

    /* ---------- 2. How long? ---------- */
    {
      id: 'longer', chapter: 2, name: 'Quick or long?', skill: 'How long things take', line: 'Some things are quick. Some things take a long time.',
      steps: [{ note: 'very quick or very long' }, { note: 'closer pairs' }, { note: 'which is quicker' }, { note: '3 pictures: quickest or longest' }],
      make(step, turn) {
        const units = step === 0 ? ['s', 'h'] : step === 3 ? ['s', 'm', 'h'] : pick([['s', 'm'], ['m', 'h'], ['s', 'h']]);
        const quick = step === 2 ? turn % 3 !== 2 : step === 3 ? turn % 2 === 0 : false;
        const set = units.map(ofUnit), right = quick ? set[0] : set[set.length - 1];
        return { kind: 'long', key: set.map((x) => x.pic).join(), ask: units.length === 3 ? (quick ? 'Which is the quickest?' : 'Which takes the longest?') : (quick ? 'Which is quicker?' : 'Which takes longer?'),
          opts: shuffle(set).map((x) => ({ ok: x === right, key: x.pic, html: pic(x.pic, x.name), size: SIZE[x.u], u: x.u })), tip: quick ? 'Which one would be done first?' : 'Which one would you still be doing?', yes: `${right.name} ${quick ? 'is quick' : 'takes a long time'}.` };
      }
    },
    {
      id: 'feel', chapter: 2, name: 'Feel the time', skill: 'How long things take', sidetrackable: true, line: 'Watch the red get smaller. Tap when it is all gone.',
      steps: [{ note: 'the red disc stays in view' }, { note: 'covered for the last part' }, { note: 'covered for most of it' }, { note: 'covered, and a little longer' }],
      make(step) {
        const secs = step === 3 ? pick([7, 8, 10]) : pick([4, 5, 6]);
        return { kind: 'feel', key: secs + '-' + step, secs, cover: [0, .55, .8, .8][step], ask: step === 0 ? 'Tap when the red is all gone.' : 'The red will hide. Tap when you think it is all gone.', tip: 'Keep the same speed in your head: 1, 2, 3…', yes: `That was ${secs} seconds.` };
      }
    },
    {
      id: 'units', chapter: 2, name: 'Seconds, minutes, hours', skill: 'How long things take', line: 'Seconds are quick. Minutes are longer. Hours are very long.',
      steps: [{ note: 'seconds or hours' }, { note: 'minutes or hours' }, { note: 'seconds, minutes or hours' }, { note: 'find the one that takes minutes, seconds or hours' }],
      make(step) {
        const us = step === 0 ? ['s', 'h'] : step === 1 ? ['m', 'h'] : ['s', 'm', 'h'], u = pick(us), x = ofUnit(u);
        const tip = 'Seconds: count to ten. Minutes: a short job. Hours: a big part of the day.';
        if (step === 3) return pickIt({ key: x.pic, ask: `Which one takes ${UNIT[u]}?`, opts: shuffle(us.map((v) => (v === u ? x : ofUnit(v)))).map((q) => ({ ok: q === x, key: q.pic, html: pic(q.pic, q.name) })), tip, yes: `${x.name} takes ${UNIT[u]}.` });
        return pickIt({ key: x.pic, ask: `${x.name}. Does it take ${us.map((v) => UNIT[v]).join(', ').replace(/, ([^,]*)$/, ' or $1')}?`, look: pic(x.pic), opts: us.map((v) => ({ ok: v === u, key: v, html: unitCard(v) })), tip, yes: `It takes ${UNIT[u]}.` });
      }
    },
    {
      id: 'timer', chapter: 2, name: 'How long left?', skill: 'Timers and waiting', line: 'The red shows how long is left. When it is gone, the wait is over.',
      steps: [{ note: '2 timers: which ends first' }, { note: '3 timers: which ends first or last' }, { note: 'read the minutes left' }, { note: 'set the timer yourself' }],
      make(step, turn) {
        if (step < 2) {
          const set = step === 0 ? pick([[10, 40], [5, 30], [15, 50], [20, 55]]) : pick([[10, 25, 45], [5, 20, 40], [15, 30, 50], [10, 35, 55]]), last = step === 1 && turn % 2 === 1;
          return pickIt({ key: set.join() + last, ask: last ? 'Which timer will finish last?' : 'Which timer will finish first?', opts: opts(last ? set[set.length - 1] : set[0], last ? set.slice(0, -1) : set.slice(1), (v) => A.disc({ of: 60, left: v })), round: true, tip: last ? 'Look for the most red.' : 'Look for the least red.', yes: last ? 'The most red finishes last.' : 'The least red finishes first.' });
        }
        const m = pick(range(5, 55, 5));
        if (step === 3 && turn % 3 !== 2) return { kind: 'setdisc', key: 'set' + m, mins: m, ask: `Set the timer to ${m} minutes.`, tip: 'Turn the red round until its edge is on the number.', yes: `${m} minutes.` };
        return pickIt({ key: 'read' + m, ask: 'How many minutes are left?', look: A.disc({ of: 60, left: m, numbers: true, all: true }), opts: opts(m, some([m - 10, m - 5, m + 5, m + 10, 60 - m].filter((v, i, a) => v > 0 && v < 60 && v !== m && a.indexOf(v) === i), 2), (v) => txt(v + ' minutes')), tip: 'Look at the number at the edge of the red.', yes: `${m} minutes left.` });
      }
    },

    /* ---------- 3. Digital clocks ---------- */
    {
      id: 'dhour', chapter: 3, name: 'The hour number', skill: 'Digital time', line: 'The first number is the hour. 00 means o’clock.',
      steps: [{ note: 'find the o’clock time, 3 clocks' }, { note: 'read an o’clock time' }, { note: 'set the hour' }, { note: 'stop the clock, set the hour, read it' }],
      make(step, turn) {
        const t = anyHour(), tip = 'Look at the first number. That is the hour.', yes = `${T(t)} is ${words(t)}.`;
        if (step === 0) return pickIt({ key: t, ask: `Which clock says ${words(t)}?`, opts: opts(t, hourWrongs(t, 2), dig), tip, yes });
        if (step === 1 || (step === 3 && turn % 3 === 2)) return pickIt({ key: t, ask: 'What time is it?', look: dig(t, { cls: 'xl' }), opts: opts(t, hourWrongs(t, 2), (v) => txt(words(v))), tip, yes });
        if (step === 3 && turn % 3 === 0) return { kind: 'stop', key: 'st' + t, t: H(h12(t) + 6), by: 60, ask: `Stop the clock at ${words(t)}.`, tip: `Wait for ${T(t)}. Then tap.`, yes };
        return { kind: 'flip', key: 'fl' + t, t, from: day(t + 60 * pick([-3, -2, 2, 3])), parts: 'h', ask: `Set the clock to ${words(t)}.`, tip: `The hour number must be ${h12(t)}.`, yes };
      }
    },
    {
      id: 'plan', chapter: 3, name: 'My plan', skill: 'Digital time', line: 'A plan shows the time, and what happens then.',
      steps: [{ note: 'what happens at this time' }, { note: 'what time is it for this' }, { note: 'what is next after now' }, { note: 'all mixed, a longer plan' }],
      make(step, turn) {
        const mode = step === 3 ? turn % 3 : step, POOL = [['bowl', 'Breakfast', 8], ['swim', 'Swimming', 10], ['sandwich', 'Lunch', 12], ['shop', 'Shopping', 14], ['ball', 'Playing outside', 15], ['cake', 'Baking', 16], ['plate', 'Dinner', 18], ['bath', 'Bath', 19]];
        const rows = some(POOL, step === 3 ? 5 : 4).sort((a, b) => a[2] - b[2]).map((x) => ({ pic: x[0], name: x[1], t: H(x[2]) })), i = rand(rows.length), R = rows[i];
        const plan = rows.map((x, k) => ({ key: x.name, cells: [dig(x.t), `<span class="pr">${A.icon(x.pic)}<span>${x.name}</span></span>`], ok: k === i }));
        if (mode === 1) return pickIt({ key: rows.map((x) => x.name).join() + i, ask: `What time is “${low(R.name)}”?`, look: table(plan), lookWide: true, opts: opts(R.t, some(rows.filter((x) => x !== R).map((x) => x.t), 2), dig), tip: `Find the picture for “${low(R.name)}”. Look at the time beside it.`, yes: `${R.name} is at ${T(R.t)}.` });
        if (mode === 2) {
          const n = 1 + rand(rows.length - 1), now = rows[n].t - 60 > rows[n - 1].t ? rows[n].t - 60 : rows[n - 1].t;
          plan.forEach((x, k) => { x.ok = k === n; });
          return { kind: 'table', key: rows.map((x) => x.name).join() + n, rows: plan, now, ask: `It is ${T(now)} now. What is next?`, tip: `Find the first time that is later than ${T(now)}.`, yes: `${rows[n].name} is next, at ${T(rows[n].t)}.` };
        }
        return { kind: 'table', key: rows.map((x) => x.name).join() + i, rows: plan, ask: `What happens at ${T(R.t)}?`, tip: `Look down the times for ${T(R.t)}.`, yes: `${R.name} is at ${T(R.t)}.` };
      }
    },
    {
      id: 'dmin', chapter: 3, name: 'The minutes number', skill: 'Digital time', line: 'The second number counts the minutes, from 00 to 59. Then a new hour starts.',
      steps: [{ note: 'start of the hour or halfway, with the bar' }, { note: 'any part of the hour, with the bar' }, { note: 'set the minutes' }, { note: 'stop the clock, and what comes after 59' }],
      make(step, turn) {
        const h = 1 + rand(12);
        if (step < 2) {
          const m = step === 0 ? pick([0, 30]) : pick([10, 15, 20, 40, 45, 50]), t = H(h, m);
          return pickIt({ key: t, ask: 'Which clock matches the bar?', look: bar(m), lookWide: true, opts: opts(t, step === 0 ? [H(h, 30 - m), H(h, 55)] : some([5, 15, 25, 30, 35, 45, 55].filter((x) => Math.abs(x - m) >= 10), 2).map((x) => H(h, x)), dig), tip: 'See where the blue stops. Those are the minutes.', yes: m ? `${m} minutes of the hour have gone.` : 'The hour has just started.' });
        }
        if (step === 3 && turn % 3 === 2) {
          const t = H(h, 59), n = day(t + 1);
          return pickIt({ key: 'n' + h, ask: `It is ${T(t)}. What will it say one minute later?`, look: dig(t, { cls: 'xl' }), opts: shuffle([{ ok: true, html: dig(n), key: 'a' }, { html: `<span class="dig"><b class="fh">${h}</b><i>:</i><b class="fm">60</b></span>`, key: 'b' }, { html: dig(H(h)), key: 'c' }]), tip: 'After 59 the minutes go back to 00, and the hour goes up by one.', yes: `A new hour starts: ${T(n)}.` });
        }
        if (step === 3) { const m = pick([15, 30, 45]), t = H(h + 6, m); return { kind: 'stop', key: 'st' + t, t, by: 5, ask: `Stop the clock at ${T(t)}.`, tip: `Watch the minutes. Wait for ${m}.`, yes: T(t) + '.' }; }
        const m = pick([10, 15, 20, 30, 40, 45, 50]), t = H(h, m);
        return { kind: 'flip', key: 'fl' + t, t, from: H(h, pick([0, 5])), parts: 'm', by: 5, bar: true, ask: `Set the clock to ${T(t)}.`, tip: `The minutes must say ${m}.`, yes: `${m} minutes past ${h}.` };
      }
    },
    {
      id: 'compare', chapter: 3, name: 'Earlier or later?', skill: 'Earlier and later', line: 'Look at the hour first. If the hours match, look at the minutes.',
      steps: [{ note: 'different hours, 3 clocks' }, { note: 'same hour, different minutes' }, { note: 'earliest or latest, mixed' }, { note: 'peg the clocks in order' }],
      make(step, turn) {
        const h = 5 + rand(4), same = step === 1 || (step >= 2 && turn % 2 === 1), n = step === 3 ? 3 + rand(2) : 3;
        const ts = same ? some(range(0, 55, 5), n).map((m) => H(h, m)) : some(range(h, h + 3), n).map((x) => H(x, pick([0, 15, 30, 45])));
        ts.sort((a, b) => a - b);
        const tip = same ? 'The hours are the same. Look at the minutes.' : 'Look at the hour numbers first.';
        if (step === 3) return { kind: 'peg', key: ts.join(), ask: 'Peg the clocks in order, earliest first.', cards: ts.map((t) => ({ key: t, html: dig(t), say: T(t) })), ends: ['earliest', 'latest'], tip, yes: ts.map(T).join(', then ') + '.' };
        const late = step === 2 ? turn % 3 !== 0 : turn % 3 === 2, right = late ? ts[ts.length - 1] : ts[0];
        return pickIt({ key: ts.join() + late, ask: `These are all in the morning. Which time is the ${late ? 'latest' : 'earliest'}?`, opts: opts(right, ts.filter((t) => t !== right), dig), tip, yes: `${T(right)} is the ${late ? 'latest' : 'earliest'}.` });
      }
    },
    {
      id: 'words', chapter: 3, name: 'Saying the time', skill: 'Time words', noJump: true, line: 'People say “half past 3” when the clock says 3:30.',
      steps: [{ note: 'half past' }, { note: 'quarter past' }, { note: 'quarter to the next hour' }, { note: 'all mixed: matching pairs and setting the clock' }],
      make(step, turn) {
        const h = 1 + rand(11), m = step === 3 ? pick([15, 30, 45]) : [30, 15, 45][step], t = H(h, m);
        const tip = m === 30 ? 'Half past means 30 minutes after the hour.' : m === 15 ? 'Quarter past means 15 minutes after the hour.' : 'Quarter to means 15 minutes before the next hour.', yes = `${words(t)} is ${T(t)}.`;
        if (step === 3 && turn % 2 === 0) { const hs = some(range(1, 11), 3), ps = shuffle([15, 30, 45]).map((x, i) => H(hs[i], x)); return { kind: 'pairs', key: ps.join(), ask: 'Match the clocks to the words.', pairs: ps.map((x) => [dig(x), txt(words(x)), words(x)]), tip: 'Find the 30 first. That is half past.', yes: 'All matched.' }; }
        if (step === 3) return { kind: 'flip', key: 'w' + t, t, from: H(h, 0), parts: 'hm', by: 15, ask: `Set the clock to ${words(t)}.`, tip, yes };
        return pickIt({ key: t, ask: `Which clock says ${words(t)}?`, look: bar(m, m === 45), lookWide: true, opts: opts(t, m === 45 ? [H(h + 1, 45), H(h + 1, 15)] : [H(h, m === 30 ? 15 : 30), H(h + 1, m)], dig), tip, yes });
      }
    },
    {
      id: 'ampm', chapter: 3, name: 'am and pm', skill: 'am, pm and 24-hour', noJump: true, line: 'am is before midday. pm is after midday.',
      steps: [{ note: 'am or pm, from the sky' }, { note: 'which time fits the picture' }, { note: '3 choices' }, { note: 'peg am and pm times in order' }],
      make(step, turn) {
        const tip = 'am is midnight to midday. pm is midday to midnight.';
        if (step === 0) { const t = pick([H(7), H(8), H(9), H(10), H(14), H(15), H(18), H(20), H(21)]); return pickIt({ key: t, ask: `It is ${T(t)}. Look at the sky. Is it am or pm?`, look: `<span class="win big">${A.sky({ t: t / 60 })}</span>${dig(t)}`, opts: ['am', 'pm'].map((v) => ({ ok: v === half(t), key: v, html: txt(v) + `<span class="lb">${v === 'am' ? 'before midday' : 'after midday'}</span>` })), tip: day(t) < 720 ? 'The sun is on its way up.' : t < H(18) ? 'The sun is past the middle of the sky.' : 'The day is nearly over.', yes: `${T(t)} ${half(t)}.` }); }
        if (step === 3) { const ts = [H(6 + rand(5), pick([0, 30])), H(13 + rand(4), pick([0, 30])), H(18 + rand(5), pick([0, 30]))]; return { kind: 'peg', key: ts.join(), ask: 'Peg them in order through the day.', cards: ts.map((t) => ({ key: t, html: dig(t, { half: true }), say: T(t) + ' ' + half(t) })), ends: ['first', 'last'], tip: 'All the am times come first.', yes: ts.map((t) => T(t) + ' ' + half(t)).join(', then ') + '.' }; }
        const k = pick(['wake', 'breakfast', 'school', 'home', 'dinner', 'bath', 'bed']), t = EV[k].at;
        const w = [day(t + 720)]; if (step === 2) w.push(day(t < 720 ? t + 840 : t - 840));
        return pickIt({ key: k, ask: `When do we ${EV[k].ask}?`, look: pic(EV[k].pic), opts: opts(t, w, (v) => dig(v, { half: true })), tip, yes: `${T(t)} ${half(t)}.` });
      }
    },

    /* ---------- 4. Using time ---------- */
    {
      id: 'until', chapter: 4, name: 'How long until?', skill: 'Time problems', noJump: true, line: 'Hop along the line to see how long there is to wait.',
      steps: [{ note: 'whole hours' }, { note: 'hours and half hours' }, { note: 'minutes, up to the next hour' }, { note: 'work it out, then check on the line' }],
      make(step, turn) {
        const W = pick([['party', 'The party starts'], ['film', 'The film starts'], ['swim', 'Swimming starts'], ['train', 'The train comes'], ['bus', 'The bus comes']]);
        let a, m;
        if (step === 0) { a = H(1 + rand(8)); m = 60 * (1 + rand(4)); } else if (step === 1) { a = H(1 + rand(7), pick([0, 30])); m = pick([30, 90, 150]); } else if (step === 2) { a = H(1 + rand(9), pick([10, 20, 30, 40, 50])); m = 60 - a % 60; } else { a = H(1 + rand(7), pick([0, 15, 30])); m = pick([30, 45, 60, 90]); }
        const b = a + m, ask = `It is ${T(a)}. ${W[1]} at ${T(b)}. How long until then?`, yes = `${dur(m)} to wait.`, gap = step === 0 ? [m + 60, m - 60, m + 120] : step === 2 ? [m + 10, m - 10, m + 20] : [m + 30, m - 30, m + 60];
        const then = { opts: opts(m, gap.filter((x) => x > 0).slice(0, 2), (v) => txt(dur(v))) };
        if (step === 3 && turn % 3 !== 0) return pickIt({ key: a + '-' + m, ask, look: `<span class="fromto">${dig(a)}<i>→</i>${dig(b)}${A.icon(W[0])}</span>`, opts: opts(m, some([m + 30, m - 15, m + 15, m + 60, m * 2].filter((x, i, l) => x > 0 && x !== m && l.indexOf(x) === i), 2), (v) => txt(dur(v))), tip: 'Count on to the next hour first.', yes });
        return { kind: 'hops', key: a + '-' + m, a, b, pic: W[0], ask, then, hops: step === 0 ? [60] : step === 1 ? [60, 30] : step === 2 ? [10, 30] : [60, 15], tip: step === 0 ? 'Each hop is one hour.' : 'Big hops first, then small hops.', yes };
      }
    },
    {
      id: 'finish', chapter: 4, name: 'When will it finish?', skill: 'Time problems', line: 'Start at the start time. Then hop on by how long it takes.',
      steps: [{ note: 'whole hours, on the line' }, { note: 'half hours, on the line' }, { note: '3 choices, hours and half hours' }, { note: '3 choices, past the hour' }],
      make(step) {
        const W = pick([['film', 'The film', [60, 90, 120]], ['swim', 'Swimming', [30, 60]], ['party', 'The party', [60, 120, 180]], ['ball', 'The match', [60, 90]], ['cake', 'Baking', [30, 60]], ['train', 'The train trip', [30, 60, 90, 120]]]);
        const m = step === 0 ? pick([60, 120, 180]) : step === 3 ? pick([20, 30, 40, 45]) : pick(W[2].filter((x) => step !== 1 || x % 60 || x === 60).concat(step === 1 ? [30] : []));
        const a = step === 3 ? H(1 + rand(9), pick([30, 40, 45, 50])) : H(1 + rand(8), step ? pick([0, 30]) : 0), b = a + m;
        const ask = `${W[1]} starts at ${T(a)}. It lasts ${dur(m)}. When does it finish?`, yes = `It finishes at ${T(b)}.`;
        if (step < 2) return { kind: 'hops', key: a + '-' + m, a, b, free: true, need: m, pic: W[0], ask, hops: step ? [60, 30] : [60], tip: `Hop on until you have gone ${dur(m)}.`, yes };
        return pickIt({ key: a + '-' + m, ask, look: `<span class="fromto">${A.icon(W[0])}${dig(a)}<i>+</i><span class="tag2">${dur(m)}</span></span>`, opts: opts(b, wrongTimes(b, 2, step === 3 ? [H(Math.floor(a / 60), (a + m) % 60), b + 10, b - 5] : [b + 30, b - 30, b + 60]), dig), tip: step === 3 ? 'Go up to the next hour first. Then add what is left.' : 'Add the hours first. Then the minutes.', yes });
      }
    },
    {
      id: 'leave', chapter: 4, name: 'Be ready on time', skill: 'Time problems', fluent: true, noJump: true, line: 'Start at the time you must be there. Then hop back.',
      steps: [{ note: 'hop back 30 minutes or 1 hour' }, { note: 'hop back in tens' }, { note: '3 choices' }, { note: 'two jobs before you go' }],
      make(step) {
        const W = pick([['school', 'School starts', 'The walk'], ['film', 'The film starts', 'The bus ride'], ['swim', 'Swimming starts', 'The walk'], ['party', 'The party starts', 'The bus ride'], ['train', 'The train goes', 'The walk to the station']]);
        const b = W[0] === 'school' ? H(9) : H(2 + rand(8), step ? pick([0, 30]) : 0), m = step === 0 ? pick([30, 60]) : step === 1 ? pick([10, 20, 30, 40]) : pick([10, 15, 20, 40]);
        if (step === 3) { const g = pick([10, 15, 20]), all = m + g; return pickIt({ key: b + '-' + all, ask: `${W[1]} at ${T(b)}. Getting dressed takes ${g} minutes. ${W[2]} takes ${m} minutes. When do we start getting ready?`, look: `<span class="fromto">${A.icon('shirt')}<span class="tag2">${g} minutes</span><i>+</i>${A.icon(/bus/.test(W[2]) ? 'bus' : 'hat')}<span class="tag2">${m} minutes</span><i>→</i>${dig(b)}</span>`, lookWide: true, opts: opts(b - all, wrongTimes(b - all, 2, [b - m, b - g, b - all - 10]), dig), tip: `Add the two jobs first: ${all} minutes.`, yes: `Start getting ready at ${T(b - all)}.` }); }
        const ask = `${W[1]} at ${T(b)}. ${W[2]} takes ${dur(m)}. When do we leave?`, yes = `Leave at ${T(b - m)}.`;
        if (step === 2) return pickIt({ key: b + '-' + m, ask, look: `<span class="fromto"><span class="tag2">${dur(m)}</span><i>→</i>${dig(b)}${A.icon(W[0])}</span>`, opts: opts(b - m, wrongTimes(b - m, 2, [b + m, b - m - 10, b - m + 5]), dig), tip: 'We leave before it starts. Count back.', yes });
        return { kind: 'hops', key: b + '-' + m, a: b, b: b - m, back: true, free: true, need: m, pic: W[0], ask, hops: step ? [10] : [30], tip: `Hop back until you have gone ${dur(m)}.`, yes };
      }
    },
    {
      id: 'h24', chapter: 4, name: 'The 24-hour clock', skill: 'am, pm and 24-hour', fluent: true, noJump: true, line: 'After 12 the hours keep counting: 13, 14, 15. Take away 12 to get the pm time.',
      steps: [{ note: '24-hour to pm, with the strip' }, { note: 'pm to 24-hour, with the strip' }, { note: 'morning and afternoon, no strip' }, { note: 'matching pairs and setting it' }],
      make(step, turn) {
        const t = H(step < 2 ? 13 + rand(9) : pick([6, 8, 9, 13, 14, 16, 17, 19, 20, 22]), pick([0, 15, 30, 45]));
        const tip = t < 780 ? 'In the morning the hour stays the same.' : 'Take 12 away from the hour.', yes = `${T24(t)} is ${T(t)} ${half(t)}.`;
        const strip = `<div class="strip24">${range(1, 11).map((h) => `<span><b>${h + 12}</b><i>${h} pm</i></span>`).join('')}</div>`;
        if (step === 3 && turn % 2 === 0) { const ps = some(range(13, 22), 3).map((h) => H(h, pick([0, 30]))); return { kind: 'pairs', key: ps.join(), ask: 'Match the times that are the same.', pairs: ps.map((x) => [dig(x, { h24: true }), dig(x, { half: true }), T(x) + ' ' + half(x)]), tip: 'Take 12 away from the 24-hour time.', yes: 'All matched.' }; }
        if (step === 3) return { kind: 'flip', key: 'f' + t, t, from: day(t - 120), parts: 'h', h24: true, ask: `Set the 24-hour clock to ${T(t)} ${half(t)}.`, tip: t < 780 ? 'In the morning the hour stays the same.' : 'Add 12 to the hour.', yes };
        if (step === 1) return pickIt({ key: 'b' + t, ask: `Which is ${T(t)} ${half(t)} on a 24-hour clock?`, look: strip, lookWide: true, opts: opts(t, [day(t + 60), day(t - 720)], (v) => dig(v, { h24: true })), tip: 'Add 12 to the hour.', yes });
        return pickIt({ key: 'a' + t, ask: 'What time is this?', look: dig(t, { h24: true, cls: 'xl' }) + (step === 0 ? strip : ''), lookWide: step === 0, stack: true, opts: opts(t, step === 0 ? [day(t + 60), day(t - 60)] : [day(t + 720), day(t + (t < 780 ? 60 : 120))], (v) => dig(v, { half: true })), tip, yes });
      }
    },
    {
      id: 'table', chapter: 4, name: 'Bus and train times', skill: 'Timetables', fluent: true, noJump: true, line: 'Each row is one bus. Read across to see when it goes and when it gets there.',
      steps: [{ note: 'find a time in the table' }, { note: 'the next bus from now' }, { note: 'be there in time' }, { note: '24-hour timetables' }],
      make(step, turn) {
        const h = step === 3 ? 13 + rand(7) : 7 + rand(3), first = H(h, pick([5, 10, 15])), gap = pick([20, 25, 30]), ride = pick([15, 20, 35]), vt = pick(['bus', 'train']), O = { h24: step === 3 }, F = step === 3 ? T24 : T;
        const runs = [0, 1, 2, 3].map((i) => first + i * gap), i = step === 0 ? rand(4) : 1 + rand(3), mode = step === 3 ? 1 + turn % 2 : step;
        const rows = runs.map((t, k) => ({ key: 'r' + k, cells: [dig(t, O), dig(t + ride, O)], ok: k === i })), base = { kind: 'table', rows, head: ['Leaves', 'Gets there'], key: runs[i] + '-' + mode, vehicle: vt };
        if (mode === 0) return Object.assign(base, turn % 2 ? { ask: `Which ${vt} gets there at ${F(runs[i] + ride)}?`, tip: 'Look down the “Gets there” side.', yes: `It leaves at ${F(runs[i])}.` } : { ask: `Which ${vt} leaves at ${F(runs[i])}?`, tip: 'Look down the “Leaves” side.', yes: `It gets there at ${F(runs[i] + ride)}.` });
        if (mode === 1) { const now = runs[i] - pick([5, 10]); return Object.assign(base, { ask: `It is ${F(now)}. Which ${vt} is next?`, tip: `Find the first “Leaves” time after ${F(now)}.`, yes: `The ${F(runs[i])} is next.` }); }
        const by = runs[i] + ride + 5;
        return Object.assign(base, { ask: `You must be there by ${F(by)}. Which is the last ${vt} you can take?`, tip: `Look down “Gets there”. Find the last time before ${F(by)}.`, yes: `The ${F(runs[i])} gets there at ${F(runs[i] + ride)}.` });
      }
    },

    /* ---------- 5. The clock with hands: a side chapter ---------- */
    {
      id: 'hhour', chapter: 5, hands: true, name: 'The hour hand', skill: 'Clock hands', noJump: true, sidetrackable: true, line: 'The short red hand points to the hour.',
      steps: [{ note: 'one hand: read the hour' }, { note: 'one hand: find the clock' }, { note: 'turn the hour hand' }, { note: 'two hands, o’clock' }],
      make(step) {
        const t = anyHour(), tip = 'Look where the short red hand points.', yes = `It points to ${h12(t)}. ${words(t)}.`, one = { one: step < 3 };
        if (step === 1) return pickIt({ key: t, ask: `Which clock says ${T(t)}?`, opts: opts(t, hourWrongs(t, 2), (v) => face(v, one)), round: true, tip, yes });
        if (step === 2) return { kind: 'hands', key: 's' + t, t, from: day(t + 60 * pick([-3, 3, 4])), by: 60, one: true, ask: `Turn the hand to ${T(t)}.`, tip: `Point the red hand to ${h12(t)}.`, yes };
        return pickIt({ key: t, ask: 'What time is it?', look: face(t, one), opts: opts(t, hourWrongs(t, 2), dig), tip, yes, intro: 'curl' });
      }
    },
    {
      id: 'hhalf', chapter: 5, hands: true, name: 'The minute hand', skill: 'Clock hands', noJump: true, sidetrackable: true, line: 'The long blue hand shows the minutes. At 12 it is 00. At 6 it is 30.',
      steps: [{ note: 'half past only' }, { note: 'o’clock or half past' }, { note: 'find the clock' }, { note: 'matching pairs' }],
      make(step) {
        const h = 1 + rand(12), m = step === 0 ? 30 : pick([0, 30]), t = H(h, m), tip = m ? 'The blue hand points to 6. That is 30 minutes.' : 'The blue hand points to 12. That is 00.', yes = `${words(t)}. ${T(t)}.`;
        if (step === 3) { const hs = some(range(1, 12), 3), ps = [H(hs[0]), H(hs[1], 30), H(hs[2], pick([0, 30]))]; return { kind: 'pairs', key: ps.join(), ask: 'Match the clocks.', pairs: shuffle(ps).map((x) => [face(x), dig(x), words(x)]), tip: 'Find where each red hand points.', yes: 'All matched.' }; }
        const w = m ? [H(h), H(h + 1, 30)] : [H(h, 30), H(h + 1)];
        if (step === 2) return pickIt({ key: t, ask: `Which clock says ${T(t)}?`, opts: opts(t, w, (v) => face(v)), round: true, tip: m ? 'Find the blue hand on 6. Then check the red hand.' : 'Find the blue hand on 12. Then check the red hand.', yes });
        return pickIt({ key: t, ask: 'What time is it?', look: face(t), opts: opts(t, w, dig), tip, yes });
      }
    },
    {
      id: 'hquarter', chapter: 5, hands: true, name: 'Quarters on the clock', skill: 'Clock hands', noJump: true, sidetrackable: true, line: 'The blue hand on 3 means 15. The blue hand on 9 means 45.',
      steps: [{ note: '15 minutes' }, { note: '45 minutes' }, { note: '00, 15, 30 and 45' }, { note: 'matching pairs' }],
      make(step) {
        const h = 1 + rand(11), m = step === 0 ? 15 : step === 1 ? 45 : pick([0, 15, 30, 45]), t = H(h, m);
        if (step === 3) { const hs = some(range(1, 11), 3), ps = shuffle([15, 30, 45]).map((x, i) => H(hs[i], x)); return { kind: 'pairs', key: ps.join(), ask: 'Match the clocks.', pairs: ps.map((x) => [face(x), dig(x), words(x)]), tip: 'Look at the blue hands first.', yes: 'All matched.' }; }
        return pickIt({ key: t, ask: 'What time is it?', look: face(t), opts: opts(t, m === 45 ? [H(h + 1, 45), H(h, 15)] : [H(h, (m + 30) % 60), H(h + 1, m)], dig), tip: m === 45 ? `The red hand is nearly at ${h + 1}, but not yet. So the hour is still ${h}.` : 'Red hand first, then the blue hand.', yes: `${words(t)}. ${T(t)}.` });
      }
    },
    {
      id: 'hfive', chapter: 5, hands: true, name: 'Every five minutes', skill: 'Clock hands', noJump: true, sidetrackable: true, line: 'The minutes go up in fives round the clock: 05, 10, 15.',
      steps: [{ note: 'the first half, with the minute ring' }, { note: 'the second half, with the ring' }, { note: 'no ring' }, { note: 'no ring, 4 choices' }],
      make(step) {
        const h = 1 + rand(11), m = pick(step === 0 ? [5, 10, 20, 25] : step === 1 ? [35, 40, 50, 55] : [5, 10, 20, 25, 35, 40, 50, 55]), t = H(h, m);
        return pickIt({ key: t, ask: 'What time is it?', look: face(t, { ring: step < 2 }), opts: opts(t, wrongTimes(t, step === 3 ? 3 : 2, [H(h, m < 55 ? m + 5 : 45), m > 30 ? H(h + 1, m) : H(h, 60 - m), H(h, Math.max(0, m - 10))]), dig), tip: m > 30 ? `The red hand has not reached ${h + 1} yet. The hour is ${h}.` : 'Red hand first. Then count in fives to the blue hand.', yes: `${T(t)}.` });
      }
    },
    {
      id: 'hset', chapter: 5, hands: true, name: 'Set the hands', skill: 'Clock hands', noJump: true, line: 'Turn the hands to match the digital clock.',
      steps: [{ note: 'o’clock' }, { note: 'half past' }, { note: 'quarters' }, { note: 'any five minutes' }],
      make(step) {
        const h = 1 + rand(11), m = step === 0 ? 0 : step === 1 ? 30 : step === 2 ? pick([15, 45]) : pick([5, 10, 20, 25, 35, 40, 50]), t = H(h, m);
        return { kind: 'hands', key: 's' + t, t, from: H((h + 2 + rand(5)) % 12, 0), by: [60, 30, 15, 5][step], ring: step === 3, show: true, ask: `Make this clock say ${T(t)}.`, tip: m ? `Set the blue hand to ${two(m)} first. Then the red hand.` : `Point the red hand to ${h}.`, yes: `${T(t)}.` };
      }
    }
  ];
  const CHAPTERS = ['', 'My day', 'How long?', 'Digital clocks', 'Using time', 'Clock with hands'];

  // Would card k also fit the empty peg j? (then it can't be a wrong answer)
  function fitsGap(run, j, k) {
    const x = DAY.indexOf(k), a = j > 0 ? DAY.indexOf(run[j - 1]) : -1, b = j < run.length - 1 ? DAY.indexOf(run[j + 1]) : 99;
    return x > a && x < b;
  }
  function table(rows, head) {
    return `<div class="tbl">${head ? `<div class="tr th">${head.map((x) => `<span>${x}</span>`).join('')}</div>` : ''}${rows.map((q) => `<div class="tr">${q.cells.map((x) => `<span>${x}</span>`).join('')}</div>`).join('')}</div>`;
  }

  // The names of the kinds of puzzle, for the "New kind of puzzle!" card the first time each one comes
  const KINDS = {
    pick: ['Pick the answer', 'Look at the picture. Then tap the answer.'], long: ['Pick the answer', 'Look at the pictures. Then tap one.'],
    sun: ['Move the sun', 'Drag the sun across the sky.'], peg: ['The washing line', 'Tap the cards in order to peg them up.'], line: ['On the line', 'Tap the right card on the line.'], gap: ['The empty peg', 'One card is missing. Find it.'],
    feel: ['Feel the time', 'Tap when you think the time is up.'], setdisc: ['Set the timer', 'Turn the red to the right number.'], flip: ['Set the clock', 'Tap the arrows to change the numbers.'], stop: ['Stop the clock!', 'Watch the clock. Tap Stop at the right time.'],
    table: ['Read the table', 'Find the right row and tap it.'], pairs: ['Matching pairs', 'Tap two cards that go together.'], hops: ['Hop along the line', 'Tap a hop to move along the line.'], hands: ['Turn the hands', 'Drag the hands round the clock.']
  };

  window.TContent = { STAGE_LIST, CHAPTERS, KINDS, PARTS, EV, DAY, DAYS, dig, face, table, T, T24, h12, half, words, dur, day, two, shuffle, pick, rand, range };
})();
