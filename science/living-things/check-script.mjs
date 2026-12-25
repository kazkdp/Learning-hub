// Compares a script with the lessons built from it, so no line, clue or question gets changed or lost.
//   node science/living-things/check-script.mjs SCRIPT-YEAR-4.md              the whole script
//   node science/living-things/check-script.mjs SCRIPT-YEAR-4.md count-legs   only that lesson
// It also checks the script itself: line length, one key word, enough kinds, not too much tapping, a clue for every
// wrong choice. A lesson that isn't built yet is only checked as a script. Works with Year 3 and later.
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const file = name => new URL(name, import.meta.url), read = name => readFileSync(file(name), 'utf8');
const [script, ...only] = process.argv.slice(2);
if (!script || !existsSync(file(script))) { console.log('Name a script, such as SCRIPT-YEAR-4.md'); process.exit(1); }
const names = [...read('../living-things.html').matchAll(/src="living-things\/([^?]+)\?/g)].map(m => m[1]);
const code = names.filter(n => ['actors.js', 'parts.js', 'book.js', 'lessons/seed.js'].includes(n) || n.startsWith('lessons/') && read(n).includes('register('));
const Lessons = runInNewContext(['garden.js', 'player.js', 'board.js', ...code].map(read).join('\n') + '\n;Lessons', { Math, Object, Array });

const same = s => String(s).replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
const plain = s => same(s).replaceAll('*', '');
let bad = 0;
for (const part of read(script).split(/\n(?=## )/)) {
  const id = part.match(/^## .*?`([\w-]+)`/)?.[1];
  if (!id || only.length && !only.includes(id)) continue;
  const faults = [], say = (where, what) => faults.push(where + ': ' + what);
  const short = (where, line) => plain(line).split(' ').length > 12 && say(where, 'over 12 words: ' + line);

  const rows = part.split('\n').filter(l => /^\| `/.test(l)).map(l => l.split('|').slice(1, -1).map(c => c.trim()));
  const questions = rows.map(([key, step, kind, ask, tray, tip, yes]) => ({ key: key.replaceAll('`', ''), step: +step, kind, ask, tray, tip, yes }));
  for (const q of questions) {
    if (!q.yes) { say(q.key, 'the row has a column too few'); continue; }
    short(q.key, q.ask); short(q.key, q.yes);
    if ((q.ask.match(/\*[^*]+\*/g) || []).length !== 1) say(q.key, 'needs one *key word*: ' + q.ask);
    // Clues: one line, or "thing: line. thing: line."
    const things = q.tray.replace(/`[^`]*`|empty tags:.*/g, '').match(/\*\*[^*]+\*\*/g)?.map(t => t.replaceAll('**', '').split('→')[0].trim()) || [];
    const starts = [...q.tip.matchAll(/(?:^|(?<=[.!?] ))(Sun|[a-z][^:.!?]{0,40}):/g)];
    q.clues = starts.length ? starts.map((m, i) => ({ of: m[1], line: q.tip.slice(m.index + m[0].length, starts[i + 1]?.index).trim() })) : [{ line: q.tip }];
    q.clues.forEach(c => short(q.key, c.line));
    if (['sort', 'build'].includes(q.kind)) for (const t of things)
      if (!q.clues.some(c => c.of?.split(', ').some(name => t === name))) say(q.key, 'no clue for ' + t);
    if (q.kind === 'tap' && q.clues[0].of) for (const c of q.clues)
      if (!c.of.split(', ').every(n => q.tray.includes(n))) say(q.key, 'a clue for ' + c.of + ', which is not there');
  }
  if (new Set(questions.map(q => q.key)).size < questions.length) say(id, 'the same question id twice');
  for (const step of [1, 2, 3]) {
    const list = questions.filter(q => q.step === step);
    if (list.length < 5) say('step ' + step, 'only ' + list.length + ' questions');
    if (new Set(list.map(q => q.kind)).size < 3) say('step ' + step, 'fewer than 3 kinds');
    if (list.filter(q => q.kind === 'tap').length * 2 > list.length) say('step ' + step, 'too much tapping');
  }
  // What Ollie says stands in straight quotes: the beads, the child's go and the arrivals.
  const before = part.split('| Id |')[0];
  const spoken = [...before.matchAll(/"([^"\n]*\*[^"\n]*)"/g)].map(m => m[1]);
  spoken.forEach(line => short('spoken', line));

  const lesson = Lessons.board[id];
  if (lesson) {
    const built = Object.fromEntries(Lessons.questions[id].map(q => [q.id, q]));
    for (const q of questions) {
      const b = built[q.key];
      if (!b) { say(q.key, 'is not in the lesson'); continue; }
      if (b.step !== q.step || b.kind !== q.kind) say(q.key, 'should be step ' + q.step + ', ' + q.kind);
      for (const w of ['ask', 'yes']) if (same(b[w]) !== same(q[w])) say(q.key, 'should say "' + q[w] + '" but says "' + b[w] + '"');
      const heard = [b.tip, b.byPlace, b.clues].flatMap(t => typeof t === 'string' ? [t] : Object.values(t || {}).filter(v => typeof v === 'string')).map(plain);
      for (const c of q.clues || []) if (!heard.includes(plain(c.line))) say(q.key, 'this clue is missing: "' + c.line + '"');
    }
    for (const key of Object.keys(built)) if (!questions.some(q => q.key === key)) say(key, 'is not in the script');
    const source = same(read(names.find(n => n.startsWith('lessons/') && read(n).includes("register('" + id + "'")) || 'book.js')).replaceAll("\\'", "'");
    for (const line of new Set(spoken)) if (!source.includes(same(line))) say('spoken', 'is not in the lesson: "' + line + '"');
  }
  console.log((faults.length ? '✗ ' : '✓ ') + id + ': ' + questions.length + ' questions' + (lesson ? '' : ' (not built yet)') + faults.map(f => '\n     ' + f).join(''));
  bad += faults.length;
}
console.log(bad ? bad + ' faults' : 'OK');
process.exitCode = bad ? 1 : 0;
