#!/usr/bin/env node
/* Learning Hub – is every line recorded? (part of check-all)
   node tools/check-voice.mjs
   1. Every list in tools/voice-lines/ matches the recordings in its folder: each line there, in the right voice, inside its file.
   2. A page marked <html data-voice="ollie"> says only recorded lines. It reads the words written straight into speakOut(),
      say(), speak() and tell(). A line with numbers or names filled in (`I need ${n}.`) passes when at least one recorded
      line fits it, and words passed on in a variable can't be seen here: play a changed app through as well.
   To mend a missing line: add it to the list, then run tools/bake-lines.mjs. */
import fs from 'node:fs';
import path from 'node:path';

const norm = (t) => String(t).replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ').trim().toLowerCase();
const bare = (t) => norm(t).replace(/[.!?]+$/, '');
const problems = [], recorded = {}, read = (f) => fs.readFileSync(f, 'utf8');

const LISTS = 'tools/voice-lines';
for (const f of fs.readdirSync(LISTS).filter((n) => n.endsWith('.json'))) {
  const list = JSON.parse(read(path.join(LISTS, f))), file = path.join(list.out, 'manifest.json');
  if (!fs.existsSync(file)) { problems.push(`${f}: nothing recorded yet in ${list.out}`); continue; }
  const m = JSON.parse(read(file));
  if (m.voice !== list.voice) problems.push(`${f}: recorded in ${m.voice}, but the list says ${list.voice}`);
  for (const p of m.packs) if (!fs.existsSync(path.join(list.out, p))) problems.push(`${list.out}/${p} is missing`);
  const missing = list.lines.filter((t) => !m.sprites[norm(t)]);
  if (missing.length) problems.push(`${f}: not recorded: ${missing.map((t) => `"${t}"`).join(', ')}`);
  recorded[path.posix.normalize(list.out)] = Object.keys(m.sprites);
}

const pages = fs.readdirSync('.', { withFileTypes: true }).filter((d) => d.isDirectory() && !/^(\.|node_modules)/.test(d.name))
  .flatMap((d) => fs.readdirSync(d.name).filter((n) => n.endsWith('.html')).map((n) => `${d.name}/${n}`));
let count = 0;
for (const page of pages) {
  const html = read(page);
  if (!/<html[^>]*\sdata-voice="ollie"/.test(html)) continue;
  count++;
  const dir = path.posix.dirname(page), own = path.posix.join(dir, path.posix.basename(page, '.html'));
  const has = new Set([...(recorded['kit/audio/ollie'] || []), ...(recorded[own + '/audio'] || [])].map(bare));
  const scripts = [html, ...(fs.existsSync(own) ? fs.readdirSync(own).filter((n) => n.endsWith('.js')).map((n) => read(`${own}/${n}`)) : [])];
  const missing = new Set();
  for (const code of scripts) {
    for (const [, , text, plus] of code.matchAll(/\b(?:speakOut|say|speak|tell)\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1\s*(\+?)/g)) {
      const words = (plus ? text + '${x}' : text).replace(/\\(.)/g, '$1');
      if (!/[a-z]/i.test(words)) continue;
      if (!words.includes('${')) { if (!has.has(bare(words))) missing.add(words); continue; }
      const parts = bare(words).split(/\$\{[^}]*\}/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      if (![...has].some((h) => new RegExp('^' + parts.join('.+') + '$').test(h))) missing.add(words);
    }
  }
  if (missing.size) problems.push(`${page}: Ollie has no recording for: ${[...missing].map((t) => `"${t}"`).join(', ')}`);
}

if (problems.length) { console.log('PROBLEMS with the recorded voice:\n  ' + problems.join('\n  ')); process.exit(1); }
console.log(`OK: every line is recorded (${Object.values(recorded).flat().length} lines, ${count} app${count === 1 ? '' : 's'} in Ollie's voice).`);
