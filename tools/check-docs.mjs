// Checks that the rule files only name files and folders that exist, so they can't drift from the code,
// and that nothing brings back a calm mode (RULES.md §3).
// Usage: node tools/check-docs.mjs [other.md …]   (with no files: the hub's rule files)
// Looks at every path written in `backticks` in the rule files (RULES.md, PAPER-LOOK.md, AI-INSTRUCTIONS.md, AGENTS.md,
// README.md, ROADMAP.md, CURRICULUM-BLUEPRINT.md, story-time/AI-INSTRUCTIONS.md, books/LIBRARY-RULES.md, books/HOW-TO-MAKE-A-BOOK.md).
// A path is anything like kit/ladder.js, maths/addition.html, tools/ or RULES.md. Placeholders (<slug>, N,
// section/slug.html, *), web addresses and Kas's project notes (claude/…) are skipped.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = process.argv.length > 2 ? process.argv.slice(2) : [
  'RULES.md', 'PAPER-LOOK.md', 'AI-INSTRUCTIONS.md', 'AGENTS.md', 'README.md', 'ROADMAP.md', 'CURRICULUM-BLUEPRINT.md', 'VOICE.md', 'VOICE-TO-RECORD.md',
  'story-time/AI-INSTRUCTIONS.md', 'books/LIBRARY-RULES.md', 'books/HOW-TO-MAKE-A-BOOK.md',
];
// Example names used to show a format, not real files.
const EXAMPLES = new Set(['section/slug.html', 'section/page.html', 'maths/telling-the-time.html', 'maths/flags.html',
  'art/p01.webp', 'audio/p01.mp3']);   // a book's own files (books/<slug>/…)
const EXT = /\.(md|js|mjs|html|css|json|txt|mp3|webp|png|jpe?g)$/i;

const problems = [];
for (const doc of DOCS) {
  const full = join(ROOT, doc);
  if (!existsSync(full)) { problems.push(`${doc} is missing`); continue; }
  const text = readFileSync(full, 'utf8').replace(/```[\s\S]*?```/g, '');   // code examples hold made-up names
  for (const m of text.matchAll(/`([^`\n]+)`/g)) {
    for (let token of m[1].split(/[\s,·|]+/)) {
      token = token.replace(/\?v=\S*$/, '').replace(/[):;.,]+$/, '').replace(/^\(/, '');
      if (!token || /^https?:|^claude\//.test(token)) continue;
      if (/[<>*{}[\]$=]|\bN\b|\.\.\./.test(token)) continue;
      const looksLikePath = EXT.test(token) || /^[a-z0-9_-]+(\/[a-z0-9_.-]+)*\/$/i.test(token);
      if (!looksLikePath || EXAMPLES.has(token)) continue;
      if (!token.includes('/') && !/\.md$/i.test(token) && !/^(list\.txt|index\.html|my-stars\.html|parent-report\.html|read-along\.html|server\.js|package\.json|metadata\.json)$/.test(token)) continue;
      const here = [join(ROOT, token), join(ROOT, dirname(doc), token), join(ROOT, 'kit', token)];
      if (!here.some((p) => existsSync(p))) problems.push(`${doc}: names \`${token}\`, which doesn't exist`);
    }
  }
}

// There is no calm mode (Kas, 26 Dec 2026, RULES.md §3): everything is calm by default. Fail if one comes back.
const CALM = /data-calm|dataset\.calm|calmVisuals|(?:Paper|Kit|Feel|SET|prefs)\.calm\b|body\.calm\b|calm[ -]?mode|extra[ -]calm/i;
const SAYS_NO = /\bno calm mode|calm mode comes back/i;   // the lines that state the rule
const CALM_SKIP = new Set(['node_modules', '.git', 'dist', 'books']);
const CALM_SKIP_FILES = /(^|\/)(HANDOVER\.md|check-docs\.mjs|test-core\.mjs)$/;   // old build logs; this check; its test
function calmWalk(dir) {
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const p = dir ? dir + '/' + e.name : e.name;
    if (e.isDirectory()) { if (!CALM_SKIP.has(e.name)) calmWalk(p); continue; }
    if (!/\.(m?js|cjs|html|css|md)$/.test(e.name) || CALM_SKIP_FILES.test(p)) continue;
    readFileSync(join(ROOT, p), 'utf8').split('\n').forEach((line, i) => {
      if (CALM.test(line) && !SAYS_NO.test(line)) problems.push(`${p}:${i + 1} brings back a calm mode. There isn't one: everything is calm by default (RULES.md §3)`);
    });
  }
}
if (process.argv.length <= 2) calmWalk('');

if (problems.length) {
  console.log('PROBLEMS in the rule files:\n' + [...new Set(problems)].map((p) => '  ' + p).join('\n'));
  process.exit(1);
}
console.log(`OK: ${DOCS.length} rule files only name files that exist.`);
