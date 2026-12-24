// Runs locally with Node alone, including the shared player's regression suite.
import './check-reception.mjs';
import {
  readFileSync,
  existsSync
} from 'node:fs';
import {
  runInNewContext
} from 'node:vm';
import assert from 'node:assert/strict';
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const script = read('SCRIPT-PLANTS-1.md');
const files = Array.from(read('../living-things.html').matchAll(
    /src="living-things\/((?:ch-plants|garden|moves|player|lessons\/first-look|plants\/[^?]+)\.js)/g), m =>
  m[1]);
let seed = 238;
const math = Object.create(Math);
math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);

function image(url) {
  if (url.startsWith('living-things/')) assert(existsSync(new URL(url.slice(14), import.meta.url)), url);
}

function element() {
  const list = new Set();
  return {
    style: {},
    dataset: {},
    classList: {
      add: s => list.add(s),
      remove: s => list.delete(s),
      contains: s => list.has(s),
      toggle() {}
    },
    children: [],
    isConnected: true,
    append(...els) {
      this.children.push(...els)
    },
    prepend() {},
    after() {},
    remove() {
      this.isConnected = false
    },
    setAttribute() {},
    get firstChild() {
      return this.children[0]
    },
    replaceChildren() {
      this.children = []
    },
    querySelector: element,
    querySelectorAll: () => [],
    cloneNode: element,
    animate: () => ({
      finished: Promise.resolve()
    }),
    set src(url) {
      image(url)
    },
    decode: async () => {}
  }
}
const context = {
  Math: math,
  Image: element,
  document: {
    createTextNode: element,
    createElement: element
  },
  Paper: {
    calm: () => true
  },
  Kit: {
    setting: () => false
  },
  Feel: {
    snap() {}
  },
  setTimeout: fn => fn()
};
const {
  Lessons: L,
  Plants,
  LessonPlayer: P,
  PlantBook: book,
  Garden
} = runInNewContext(files.map(read).join('\n') + '\n;({Lessons,Plants,LessonPlayer,PlantBook,Garden})',
  context);
let peak = 0;

function world() {
  const pieces = new Map();
  return {
    count() {
      const objects = new Set([...pieces.values()].filter(x => x.isConnected));
      for (const group of this.pieces.children.filter(el => el.className === 'joint')) {
        for (const layer of group.children) objects.delete(layer);
        objects.add(group);
      }
      peak = Math.max(peak, objects.size);
      assert(objects.size <= 6, 'Too many separate objects: ' + [...pieces.keys()]);
    },
    land: element(),
    pieces: element(),
    targets: element(),
    frame: element(),
    clear() {
      pieces.clear();
      this.targets.replaceChildren();
      this.pieces.replaceChildren()
    },
    get: key => pieces.get(key),
    remove: id => pieces.delete(id),
    look(v, key) {
      if (key) image(Garden.url(key))
    },
    tick() {},
    move() {},
    sheet: fn => fn(),
    piece(id, rect, key = id) {
      const el = Garden.box(element(), rect);
      el.src = Garden.url(key);
      pieces.set(id, el);
      return el;
    }
  };
}
const first = Array.from(script.matchAll(/First question:\*\* `([^\x60]+)`/g), m => m[1]);
const lines = script.split('\n').filter(s => /^\| `[a-z]-/.test(s)).map(s => s.split('|').slice(1, -1).map(
  x => x.trim().replaceAll('`', '')));
const all = Object.values(L.questions).flat();
assert.equal(all.length, 108);
assert.equal(all.length, lines.length);
assert.equal(first.length, 8);
assert.equal(Plants.STAGES.length, 8);
const ids = new Set();

function words(s) {
  assert(s && s.split(/\s+/).length <= 12, s);
  assert(script.includes(s), s)
}
for (const [id, step, k, ask, , , tip, yes] of lines) {
  const q = all.find(q => q.id === id);
  assert(q && !ids.has(id), id);
  ids.add(id);
  assert.equal(q.step, +step);
  assert.equal(q.kind, k.split(',')[0]);
  assert.equal(q.ask, ask);
  assert.equal(q.tip, tip.split('"')[1]);
  assert.equal(q.yes, yes.split('"')[1]);
  [q.ask, q.tip, q.yes].forEach(words);
  for (const name of q.needs) assert(L.arrivals[name], name);
  if (+step > 1 && q.choices.length < 3) assert(['sort', 'year'].includes(q.view), id);
}
for (const beats of Object.values(L.arrivals)) {
  assert(beats.length <= 2);
  const w = world();
  for (const b of beats) {
    words(b.line);
    await b.act?.(w);
    w.count()
  }
}
let inspections = 0;
for (const [i, stage] of Plants.STAGES.entries()) {
  const key = stage.id,
    lesson = L.lessons[key],
    qs = L.questions[key],
    w = world();
  assert.equal(qs[0].id, first[i]);
  words(lesson.turn.ask);
  words(lesson.turn.yes);
  const section = script.split('· `' + key + '` ·')[1].split('\n## ')[0];
  const spoken = section.split('\n').filter(l => /^\| \d+ \|/.test(l)).map(l => l.split('|').at(-2).trim()
    .slice(1, -1));
  assert.equal(spoken.length, lesson.beats.length);
  assert(lesson.beats.length <= 9 && lesson.beats.filter(b => b.tag).length <= 3);
  for (const [j, b] of lesson.beats.entries()) {
    words(b.line);
    assert.equal(b.line, spoken[j]);
    await b.act?.(w);
    w.count()
  }
  for (let step = 1; step <= 3; step++) {
    const rows = qs.filter(q => q.step === step);
    assert(rows.length >= 4 && new Set(rows.map(q => q.kind)).size >= 2, key);
    assert(rows.some(q => ['look', 'sort', 'make', 'build', 'turn', 'order'].includes(q.kind)), key);
  }
  for (const data of [lesson.turn, ...qs]) {
    for (let variant = 0; variant < 4; variant++) {
      const q = {
        ...data,
        variant,
        order: data.choices.slice(),
        place: 'card1'
      };
      const w = world(),
        t = await lesson.setup(w, q);
      w.count();
      if (q.cards) q.order.forEach(id => t.card(id));
      else
        for (const id of q.choices) assert(t.zones[id], q.id + ' ' + id);
      if (q.source) assert(t.source);
      const buttons = Object.fromEntries(q.choices.map(id => [id, element()]));
      let answers = [];
      t.bind?.({
        choice: id => buttons[id],
        arm() {},
        drag() {},
        hit: element,
        answer: id => answers.push(id)
      });
      for (const b of w.targets.children.filter(el => el.dataset.move)) {
        await b.onclick({
          detail: 0
        });
        if (q.kind === 'look') {
          assert(!answers.length);
          assert(q.choices.some(id => !buttons[id].hidden));
          await b.onclick({
            detail: 0
          });
          assert(!answers.length);
        }
        assert(answers.every(id => id === q.choices[0]));
        inspections++;
      }
      if (q.kind === 'sort') {
        const spec = book.pages[key].sort(q);
        assert.equal(q.progress.deck.length, 4);
        assert.equal(new Set(q.progress.deck).size, 4);
        for (const g of spec.groups) assert.equal(q.progress.deck.filter(id => g.includes(id)).length, 2);
        const correct = () => spec.groups[0].includes(q.progress.deck[q.progress.placed.length]) ? 'left' :
          'right';
        const wrong = correct() === 'left' ? 'right' : 'left';
        assert.equal(await t.attempt(wrong), false);
        assert.equal(await t.attempt(wrong), false);
        assert.equal(t.errors(), 2);
        assert.equal(q.progress.placed.length, 0);
        for (let j = 0; j < 4; j++) {
          assert.equal(await t.attempt(correct()), j === 3 ? true : undefined);
          w.count()
        }
      }
    }
  }
}
assert(inspections >= 28);
const intro = {
  rose: 'rose',
  buttercup: 'buttercup',
  hollyLeaf: 'holly',
  berries: 'holly',
  dandyRoots: 'dandy',
  peaPod: 'podFood',
  lettuce: 'lettuce',
  carrot: 'carrot',
  pine: 'pine',
  birch: 'birch',
  snail: 'vSnail',
  car: 'vCar',
  oakBare: 'vOak'
};
const seenSorts = new Set();
let turns = 0;
for (let run = 0; run < 200; run++) {
  const s = {
    met: [],
    seen: []
  };
  for (const [i, stage] of Plants.STAGES.entries()) {
    const bank = L.questions[stage.id];
    s.history = [];
    s.seen.push(i + 1);
    for (let step = 1; step <= 3; step++)
      for (let k = 0; k < 10; k++) {
        const start = step === 1 && !k,
          item = P.pick(bank, step, s, start);
        assert(item, stage.id);
        if (start) assert.equal(item.id, first[i]);
        if (item.arrival) s.met.push(item.arrival);
        const q = bank.find(q => q.id === item.id);
        assert(q.needs.every(x => s.met.includes(x)), q.id);
        assert.notEqual(s.history.at(-1)?.id, item.id);
        for (const field of ['kind', 'place']) assert(s.history.length < 2 || s.history.some(h => h[field] !==
          item[field]), field);
        if (q.kind === 'sort') {
          seenSorts.add(q.id);
          const groups = book.pages[stage.id].sort(q).groups;
          for (const id of groups.flat()) {
            if (intro[id]) assert(s.met.includes(intro[id]), id);
            if (id === 'holly' && i === 6) assert(s.met.includes('yHolly'));
            if (id === 'tin' || id === 'robin') assert(s.counts['v-robin']);
          }
          assert(q.needs.some(name => name.endsWith('Sort') && s.met.includes(name)));
        }
        P.remember(s, item);
        turns++;
      }
  }
}
assert.equal(seenSorts.size, 8);
console.log('Plants passed', all.length, 'questions,', turns, 'scheduled choices,', inspections,
  'handle checks and', seenSorts.size, 'sorts. Peak loose objects', peak);
