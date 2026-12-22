#!/usr/bin/env node
/* Learning Hub – which of Ollie's lines still need recording? (check-all runs it too)
   node tools/check-voice.mjs          brings the "Found by the checker" part of VOICE-TO-RECORD.md up to date
   node tools/check-voice.mjs --add    also adds the missing lines to the app's list in tools/voice-lines/, ready to record
   A missing recording never stops an app going live (Kas, 22 Dec 2026): the browser's voice says the line until it is recorded.
   It looks at every list in tools/voice-lines/, and in each page marked <html data-voice="ollie"> at the words written
   straight into speakOut(), say(), speak() and tell(). A line with numbers or names filled in (`I need ${n}.`) counts as
   recorded when at least one recorded line fits it, and words passed on in a variable can't be seen: note those by hand. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const norm = (t) => String(t).replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ').trim().toLowerCase();
const bare = (t) => norm(t).replace(/[.!?]+$/, '');
const found = [], recorded = {}, read = (f) => fs.readFileSync(f, 'utf8');

const LISTS = 'tools/voice-lines';
for (const f of fs.readdirSync(LISTS).filter((n) => n.endsWith('.json'))) {
  const list = JSON.parse(read(path.join(LISTS, f))), file = path.join(list.out, 'manifest.json');
  if (!fs.existsSync(file)) { found.push(`${f}: nothing recorded yet (${list.lines.length} lines)`); continue; }
  const m = JSON.parse(read(file));
  if (m.voice !== list.voice) found.push(`${f}: recorded in ${m.voice}, but the list says ${list.voice}`);
  for (const p of m.packs) if (!fs.existsSync(path.join(list.out, p))) found.push(`${list.out}/${p} is missing`);
  const missing = list.lines.filter((t) => !m.sprites[norm(t)]);
  for (const t of missing) found.push(`${f}: "${t}"`);
  recorded[path.posix.normalize(list.out)] = Object.keys(m.sprites);
}

const pages = fs.readdirSync('.', { withFileTypes: true }).filter((d) => d.isDirectory() && !/^(\.|node_modules)/.test(d.name))
  .flatMap((d) => fs.readdirSync(d.name).filter((n) => n.endsWith('.html')).map((n) => `${d.name}/${n}`));
// An app's own folder: beside the "out" folder of its list of lines, else named after the page
function ownFolder(page, dir) {
  const name = path.posix.basename(page, '.html'), list = `${LISTS}/${name}.json`;
  return fs.existsSync(list) ? path.posix.dirname(path.posix.normalize(JSON.parse(read(list)).out)) : path.posix.join(dir, name);
}
let count = 0;
for (const page of pages) {
  const html = read(page);
  if (!/<html[^>]*\sdata-voice="ollie"/.test(html)) continue;
  count++;
  const dir = path.posix.dirname(page), own = ownFolder(page, dir);
  const has = new Set([...(recorded['kit/audio/ollie'] || []), ...(recorded[own + '/audio'] || [])].map(bare));
  const scripts = [html, ...(fs.existsSync(own) ? fs.readdirSync(own).filter((n) => n.endsWith('.js')).map((n) => read(`${own}/${n}`)) : [])];
  const missing = new Set();
  // An app with a words.js says some lines in a shorter form: those are not this checker's to judge
  const words = fs.existsSync(`${own}/words.js`) ? createRequire(import.meta.url)(path.resolve(own, 'words.js')) : null;
  const short = (t) => { if (!words || !words.spoken) return false; const x = t.replace(/\$\{[^}]*\}/g, '9p'); return [x, x + '.'].some((y) => { const z = words.spoken(y); return z !== y && (!z || has.has(bare(z))); }); };
  for (const code of scripts) {
    for (const [, , text, plus] of code.matchAll(/\b(?:speakOut|say|speak|tell)\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1\s*(\+?)/g)) {
      const line = (plus ? text + '${x}' : text).replace(/\\(.)/g, '$1');
      if (!/[a-z]/i.test(line) || short(line)) continue;
      if (!line.includes('${')) { if (!has.has(bare(line))) missing.add(line); continue; }
      const parts = bare(line).split(/\$\{[^}]*\}/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      if (![...has].some((h) => new RegExp('^' + parts.join('.+') + '$').test(h))) missing.add(line);
    }
  }
  const list = `${LISTS}/${path.posix.basename(page, '.html')}.json`;
  if (process.argv.includes('--add') && missing.size && fs.existsSync(list)) {
    const l = JSON.parse(read(list)), more = [...missing].filter((t) => !t.includes('${') && !l.lines.some((x) => norm(x) === norm(t)));
    if (more.length) { l.lines.push(...more); fs.writeFileSync(list, JSON.stringify(l, null, 1) + '\n'); console.log(`${list}: added ${more.length}`); }
  }
  for (const t of missing) if (!found.some((x) => x.endsWith(`"${t}"`))) found.push(`${page}: "${t}"`);
}

// The note, for whoever records next. The part written by hand is left as it is.
const NOTE = 'VOICE-TO-RECORD.md', MARK = '## Found by the checker';
const now = read(NOTE), head = now.slice(0, now.indexOf(MARK));
const next = head + MARK + '\n\nWritten by `tools/check-voice.mjs`: don\'t edit below this line.\n\n' + (found.length ? found.map((x) => '- ' + x).join('\n') : 'Nothing to record.') + '\n';
if (next !== now) fs.writeFileSync(NOTE, next);
console.log(found.length ? `To record (${found.length}), now in ${NOTE}:\n  ` + found.join('\n  ')
  : `OK: every line is recorded (${Object.values(recorded).flat().length} lines, ${count} app${count === 1 ? '' : 's'} in Ollie's voice).`);
