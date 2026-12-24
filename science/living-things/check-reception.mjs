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
  1]);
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
  const lesson = L.lessons[n];
  words(lesson.turn.ask);
  words(lesson.turn.yes);
  for (let step = 1; step <= 3; step++) {
    const rows = L.questions[n].filter(q => q.step === step);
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
  for (const row of [lesson.turn, ...L.questions[Object.values(L.lessons).indexOf(lesson) + 1]]) {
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
        const item = P.pick(L.questions[n], step, s, start);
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
