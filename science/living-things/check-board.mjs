// The lessons on the board (board.js). Run from any directory: node science/living-things/check-board.mjs
import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const file = name => new URL(name, import.meta.url);
const read = name => readFileSync(file(name), 'utf8');
const names = [...read('../living-things.html').matchAll(/src="living-things\/([^?]+)\?/g)].map(m => m[1]);
const lessons = names.filter(n => ['actors.js','parts.js','book.js','lessons/seed.js'].includes(n) || n.startsWith('lessons/') && read(n).includes('register('));
const { Garden, Board, Lessons, LessonPlayer } = runInNewContext(
  ['garden.js', 'player.js', 'board.js'].map(read).join('\n') + '\n\n' +
  lessons.map(read).join('\n') + '\n;({ Garden, Board, Lessons, LessonPlayer })',
  { Math, Object, Array });

const seen = new Set();
// Lessons before Year 4 were made with other rules for their signs, and Kas has played them. They stay as they are.
const fromYear4 = new Set(readdirSync(file('.')).filter(f => /^ch-.*\.js$/.test(f))
  .flatMap(f => [...read(f).matchAll(/id: '([\w-]+)', band: 'y[4-9]'/g)].map(m => m[1])));
function art(name) {
  if (seen.has(name)) return 0;
  seen.add(name);
  return statSync(file(Garden.url(name).replace('living-things/', ''))).size;
}
function line(text, key) {
  assert(text && text.split(/\s+/).length <= 12, 'over 12 words: ' + text);
  if (key) assert(/\*.+\*/.test(text), 'no *key word*: ' + text);
}
for (const [id, l] of Object.entries(Lessons.board)) {
  seen.clear();
  let weight = 0;
  const add = name => weight += art(name);
  ['garden',l.painting,...(l.art||[])].flat().forEach(add);
  if (l.days || id==='new-leaf') ['rays','sun','star','moon'].forEach(add);
  if (l.water || id==='new-leaf') ['can','drop','wet'].forEach(add);
  if (id==='new-leaf') add('sunShoot');
  const words = [...l.words,...(l.known||[]),...Object.values(l.later||{}).flat()];
  for (const q of [l.show,...Object.values(l.arrive||{})]) {
    assert(q.parts <= (q===l.show ? 5:2));
    for (const m of q.act.toString().matchAll(/\.say\(\s*['"]([^'"]+)['"]/g)) line(m[1]);
  }
  for (const [step,arrival] of Object.entries(l.later||{})){
    assert(arrival.length===1 && l.arrive[step],id);
    const word=arrival[0];
    assert(l.arrive[step].act.toString().includes(word),id+' arrival '+word);
    assert(l.questions.filter(q=>q.step===+step).slice(0,2).some(q=>q.kind==='tag' && q.tray.includes(word)),word);
    assert(!l.questions.some(q=>q.step<step && q.kind==='tag' && q.tray.includes(word)),word);
  }
  for (const word of l.words) {
    assert([...l.yours,...l.questions.filter(q=>q.step===1)].some(q=>q.kind==='tag' && word in q.put),
      id+': he never hangs '+word);
  }
  const shown = [];
  for (const q of [...l.yours, ...(l.gift?[l.gift]:[]), ...l.questions]) {
    line(q.ask, true);
    const pieces = q.scene ? l.scene(q.scene) : [];
    pieces.forEach(p => weight += art(p.art || p.id));
    if (q.painting) [q.painting].flat().forEach(add);
    // Faults that came back more than once. Each has cost a lesson its meaning, so they stop here.
    if (q.put && Object.values(q.spots||{}).some(s => s.shape==='slot') && !q.land) {
      for (const card of q.tray) {
        assert(l.cards?.[card], q.id + ': use Book.row for whole pictures in order, or they overlap');
        assert(!l.drop?.[card], q.id + ': the lesson\'s drop would fire on the card ' + card);
      }
    }
    if (q.open) for (const [key, handle] of Object.entries(q.open)) {
      const moved = handle.layers || [key], alone = !['doors','halves','fold','lens','wheel'].includes(handle.move);
      assert(!alone || moved.length<2 || handle.paint || handle.travel===0,
        q.id + ': ' + handle.move + ' only moves ' + moved[0] + ', so ' + moved.slice(1).join(', ') + ' stays behind. Give the handle a paint');
    }
    if(q.open) {
      add('@thumb');
      assert(Object.values(q.open).some(handle=>handle.required!==false),q.id);
      for(const [key,handle] of Object.entries(q.open)){
        if(q.scene) for(const layer of handle.layers || [key]) assert(pieces.some(p=>p.id===layer),id+' missing '+layer);
        assert(handle.rail?.length>=2 || handle.move==='wheel' && handle.radius>0,q.id);
      }
    }
    for (const s of Object.values(q.spots||{})) if(s.icon) add(s.icon);
    // A sign with the picture of something in the tray gives the answer away, or can't be told apart from it.
    if (q.kind==='sort' && fromYear4.has(id)) for (const s of Object.values(q.spots||{})) for (const icon of [s.icon].flat().filter(Boolean))
      assert(!q.tray.includes(icon), q.id + ': ' + icon + ' is both a sign and in the tray');
    if (q.tap) assert(q.right in q.tap, q.id);
    else if(!q.open) {
      assert(q.tray.length <= 4, q.id + ': too much in the tray');
      for (const [thing, spot] of Object.entries(q.put)) {
        assert(q.tray.includes(thing), q.id + ': ' + thing + ' is not in the tray');
        assert(spot === '*' || spot in q.spots, q.id + ': no place called ' + spot);
      }
      if (q.kind === 'tag') q.tray.forEach(w => assert(words.includes(w), q.id + ': ' + w + ' is not in words'));
      else for (const thing of q.tray) l.cards?.[thing] ? l.cards[thing].forEach(c => weight += art(c[0])) : weight += art(thing);
    }
    if (l.yours.includes(q)||q===l.gift) continue;
    line(q.yes);
    (typeof q.tip === 'string' ? [q.tip] : Object.values(q.tip)).forEach(t => line(t));
    shown.push(q);
  }
  assert.equal(new Set(shown.map(q => q.id)).size, shown.length, id + ': the same id twice');
  assert(l.words.length <= 3, id + ': more than 3 new words');
  for (const step of [1, 2, 3]) {
    const list = shown.filter(q => q.step === step);
    assert(list.length >= 5 && new Set(list.map(q => q.kind)).size >= 3, id + ': step ' + step + ' needs 5 questions of 3 kinds');
    assert(list.filter(q => q.tap).length * 2 <= list.length, id + ': step ' + step + ' has too much tapping');
  }
  // Fifty sittings: there is always another question, never the same one twice running.
  for (let go = 0; go < 50; go++) {
    const state = { seen: [1], met: [], history: [], counts: {} };
    let last;
    for (let i = 0; i < 27; i++) {
      const item = LessonPlayer.pick(Lessons.questions[id], 1 + Math.floor(i / 9), state, !i);
      assert(item, id + ': no question left');
      assert(item.id !== last, id + ': the same question twice');
      LessonPlayer.remember(state, item);
      last = item.id;
    }
  }
  const core = weight;
  // Count the most crowded cover too, even the alternatives for the child's flower.
  {
    readdirSync(file('art/garden/')).forEach(f=>add('~'+f.replace('.webp','')));
    ['@tinyOak','@tinyHolly','@path','@poppy'].forEach(add);
  }
  if(process.env.FILES) console.log([...seen].join(" "));
  console.log(`${id}: ${shown.length} questions`);
}
