// Run from any directory: node science/living-things/check-reception.mjs
import assert from 'node:assert/strict';
import {
  readFileSync,
  existsSync
} from 'node:fs';
import {
  runInNewContext
} from 'node:vm';
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const page = read('../living-things.html');
const files = Array.from(page.matchAll(/src="living-things\/((?:garden|player|lessons\/[^?]+)\.js)/g), m => m[
  1]).filter(f => f !== 'lessons/seed.js');   // lessons on the board: check-board.mjs
let seed = 715;
const math = Object.create(Math);
math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const {
  Lessons: L,
  LessonPlayer: P
} = runInNewContext(files.map(read).join('\n') + '\n;({Lessons,LessonPlayer})', {
  Math: math,
  Paper: {
    calm: () => true
  },
  setTimeout: f => f(),
  Image: class {
    set src(url) {
      const local = url.replace(/^living-things\//, '');
      assert(existsSync(new URL(local, import.meta.url)), url)
    }
  },
  document: {
    createElement: () => ({
      classList: {
        add() {}
      },
      append() {}
    })
  }
});
const stageIds = Object.keys(L.lessons);
const script = read('SCRIPT-RECEPTION.md');
const rows = script.split('\n').filter(s => /^\| `l[1-6]-/.test(s)).map(s => s.split('|').slice(1, -1).map(x =>
  x.trim().replaceAll('`', '')));
const first = [...script.matchAll(/First question:\*\* `([\w-]+)`/g)].map(m => m[1]);
const words = s => assert(s && s.split(/\s+/).length <= 12, s);
assert.equal(rows.length, 75);
assert.equal(first.length, 6);
const all = Object.values(L.questions).flat();
assert.equal(all.length, rows.length);
for (const [id, step, kind, line, , , tip, yes] of rows) {
  const q = all.find(q => q.id === id);
  assert(q, id);
  assert.equal(q.step, +step);
  assert.equal(q.kind, kind.split(',')[0]);
  assert.equal(q.ask, line.split(' (a pond')[0]);
  assert.equal(q.tip, tip.split('"')[1]);
  assert.equal(q.yes, yes.split('"')[1]);
  [q.ask, q.yes, q.tip].forEach(words);
  q.needs.forEach(name => assert(L.arrivals[name], name));
}
for (const beats of [L.opening, ...Object.values(L.lessons).map(l => l.beats), ...Object.values(L.arrivals)]) {
  assert(beats.length <= 9);
  assert(beats.filter(b => b.tag).length <= 3);
  for (const b of beats) {
    words(b.line);
    assert(script.includes(b.line), b.line)
  }
}
for (let n = 1; n <= 6; n++) {
  const lesson = L.lessons[stageIds[n-1]];
  words(lesson.turn.ask);
  words(lesson.turn.yes);
  for (let step = 1; step <= 3; step++) {
    const rows = L.questions[stageIds[n-1]].filter(q => q.step === step);
    assert(rows.length >= 4);
    assert(new Set(rows.map(q => q.kind)).size >= 2);
  }
}
// Exercise the actual beats and question setups with an immediate stage, counting
// loose pieces at each insertion, including transient poses and the teaching hand.
let peak = 0;

function stage() {
  const map = new Map();
  const remove = id => map.delete(id);
  const art = id => {
    if (id !== 'hand') assert(existsSync(new URL('art/reception/' + id + '.webp', import.meta.url)), id)
  };
  const node = () => ({
    cloneNode: node,
    querySelector: node,
    append() {},
    style: {},
    classList: {
      add() {}
    },
    remove() {},
    animate: () => ({
      finished: Promise.resolve()
    })
  });
  return {
    clear: () => map.clear(),
    remove,
    get: id => map.get(id),
    look: () => {},
    sheet: f => f(),
    frame: node(),
    move: () => {},
    land: {
      ...node(),
      firstChild: node()
    },
    pieces: {
      ...node(),
      prepend() {},
      append() {}
    },
    piece(id, r, name = id) {
      art(name);
      const el = node();
      map.set(id, el);
      peak = Math.max(peak, map.size);
      assert(map.size <= 6, [...map.keys()].join());
      return el
    }
  };
}
for (const lesson of Object.values(L.lessons)) {
  const w = stage();
  let view;
  for (const b of lesson.beats) {
    if (b.view && b.view !== view) {
      w.clear();
      view = b.view
    }
    await b.before?.(w);
    await b.act?.(w);
  }
  for (const row of [lesson.turn, ...L.questions[stageIds[Object.values(L.lessons).indexOf(lesson)]]]) {
    for (let variant = 0; variant < 4; variant++) {
      const q = {
        ...row,
        place: row.cards ? "card1" : row.place,
        alt: variant % 2 ? row.alternate || row.revisit : undefined,
        order: [...row.choices],
        variant
      };
      const t = await lesson.setup(stage(), q);
      if (q.cards)
        for (const id of q.order) t.card(id);
      if (!q.cards)
        for (const id of q.choices) assert(t.zones[id], q.id + ' ' + id);
      if (q.source) assert(t.source);
    }
  }
}
let total = 0;
for (let i = 0; i < 200; i++) {
  const s = {
    met: []
  };
  let second = 0;
  for (let n = 1; n <= 6; n++)
    for (let step = 1; step <= 3; step++)
      for (let k = 0; k < 10; k++) {
        const start = step === 1 && !k;
        if (start) s.history = []; // A new lesson starts a new sitting after the end card.
        const item = P.pick(L.questions[stageIds[n-1]], step, s, start);
        assert(item, JSON.stringify([n, step, s.history]));
        if (start) assert.equal(item.id, first[n - 1]);
        if (item.arrival) s.met.push(item.arrival);
        const q = all.find(q => q.id === item.id);
        assert(q.needs.every(name => s.met.includes(name)));
        if (item.alt) assert(s.met.includes(item.alt));
        if (n === 6 && step >= 2 && (item.alt || q.needs.includes('rocky') || q.needs.includes('park')))
          second++;
        assert.notEqual(s.history?.at(-1)?.id, q.id);
        for (const key of ['kind', 'place']) assert(!s.history || s.history.length < 2 || s.history.some(h => h[
          key] !== item[key]), key);
        P.remember(s, item);
        total++;
      }
  assert(second >= 10, 'at least half of pond and shore practice should use a second place');
}
console.log('Reception: ' + all.length + ' questions, 200 simulated runs, ' + total + ' choices, peak ' + peak +
  ' loose pieces.');

// Drive the real player without a browser. Keep quiet timers separate from
// animation delays so the tests can advance one full interval at a time.
function element() {
  const classes = new Set();
  return {
    children: [], style: {}, dataset: {},
    classList: {add: name => classes.add(name), contains: name => classes.has(name)},
    append(child) { this.children.push(child) }, prepend(child) { this.children.unshift(child) },
    replaceChildren() { this.children = [] },
    get lastChild() { return this.children.at(-1) },
    setAttribute() {}, addEventListener() {}, remove() {},
    getBoundingClientRect: () => ({x: 0, y: 0, width: 60, height: 60}),
    querySelectorAll: () => [],
    animate: () => ({finished: Promise.resolve()})
  };
}
const ui = Object.fromEntries(['room', 'actions', 'again', 'line', 'adults'].map(k => [k, element()]));
let alarm, feedback, label, result;
const playerCode = runInNewContext(read('garden.js') + '\n' + read('player.js') + '\nLessonPlayer', {
  Image: element,
  Kit: {setting: () => false, stopSpeaking() {}},
  Paper: {calm: () => true}, Feel: {snap() {}},
  document: {body: element(), createElement: element, getElementById: id => ui[id]},
  setTimeout(fn, ms) {
    if (ms === 12000) return alarm = fn;
    if (ms < 5000) fn();
  },
  clearTimeout(id) { if (alarm === id) alarm = null }
});
const world = {
  pieces: element(),
  tick() { label = null },
  tag(word) { label = word },
  get: element, shade() {},
  async look() { assert.equal(label, null); assert.equal(ui.line.textContent, '') }
};
const player = playerCode.create(world, {
  clear() { feedback = null }, put(mode) { feedback = mode }
}, {
  startItem() {}, noteHint() {}, recordMiss() {}, finishItem() {}, checkTap: () => ({allow: true})
});
await player.scene([
  {line: 'a', tag: ['bird', [50, 50]], act() { assert.equal(label, null) }},
  {line: 'b', view: 'pond', act() { assert.equal(label, null) }, tag: ['pond', [20, 20]]}
]);
assert.equal(label, 'pond');
const large = new Set(('l3-which-feet l3-which-beak l4-leaves l4-seed l4-dry l4-first l4-last ' +
  'l5-which-seed l5-first l6-shore l6-pond l6-shore-2 l6-crab-home l6-frog-home l6-reeds l6-seaweed').split(' '));
async function trial(row) {
  result = null;
  Object.assign(world, {pieces: element(), frame: element(), targets: element()});
  const q = {...row, record(ok, stats) { result = stats.support }};
  await player.question(q, () => ({
    zones: Object.fromEntries(row.choices.map((id, i) => [id, [80 + i * 150, 120, 80]])),
    source: row.source && [200, 300, 100], card: element
  }), () => { result = 'done' });
  const big = large.has(q.id);
  assert.equal(world.frame.classList.contains('cardsOnly'), big, q.id);
  const tray = big ? world.frame.lastChild : q.cards ? ui.actions : world.targets;
  const choices = tray.children.filter(el => el.dataset.choice);
  assert.equal(choices.length, q.choices.length, q.id);
  return choices;
}
for (const row of [...all, L.planting, L.watering, ...Object.values(L.lessons).map(l => l.turn)]) {
  const [right, ...wrong] = await trial(row);
  if (!row.source && row.kind !== 'tag') continue;
  for (const b of wrong) {
    await b.onclick();
    assert(b.disabled && b.classList.contains('used'));
    assert.equal(feedback, 'miss');
    assert.equal(result, null);
    assert(!right.disabled);
  }
  await right.onclick();
  assert(result, row.id);
  if (row.kind === 'tag') {
    assert.equal(label, row.word);
    assert.equal(ui.actions.children.length, 0);
  }
}
const [remaining, other] = await trial(all[0]);
await other.onclick();
assert(!remaining.disabled && !result);
await alarm();
assert(!remaining.classList.contains('hint') && !result);
await alarm();
assert(remaining.classList.contains('hint') && !result);
await alarm();
assert(!result);
await alarm();
assert.equal(result, 'assisted');
const five = await trial({...all[0], choices: ['a', 'b', 'c', 'd', 'e']});
for (const choice of five.slice(1, 5)) {
  assert(!result);
  await choice.onclick();
}
assert.equal(result, 'assisted');
console.log('Tags, single-source taps, retries, timed help and picture-area cards passed.');
