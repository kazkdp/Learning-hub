// Automated Dual-Layer UK Curriculum & Autism (AET) Blueprint Validator.
// Usage: node tools/check-curriculum.mjs
// Verifies:
//   1. Curriculum.validateBlueprint() passes (valid bands, UK codes, AET branches, pathways, DAG prereqs).
//   2. Every live game in list.txt is registered in kit/curriculum.js.
//   3. Every live ladder game's stage IDs match kit/curriculum.js 1-to-1 in exact order (prevents drift!).
//   4. Every Knowledge Deck's deckTotal matches its real data file count.
//   5. Every HTML page loading kit/curriculum.js uses the same current ?v=N version.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';

const require = createRequire(import.meta.url);
const Curriculum = require('../kit/curriculum.js');

const NOT_GAMES = new Set(['read-along.html']);
const problems = [];

// Helper: extract ordered stage IDs from a game's STAGE_LIST or STAGES array literal in source text
function extractStageIds(filePath) {
  const txt = readFileSync(filePath, 'utf8');
  const m = txt.match(/(?:const|var|let)\s+(?:STAGE_LIST|STAGES)\s*=\s*\[/);
  if (!m) return null;
  let i = m.index + m[0].length - 1;
  let depth = 0;
  let inStr = null;
  let escaped = false;
  let inLineComment = false;
  let inBlockComment = false;
  let end = -1;

  for (let p = i; p < txt.length; p++) {
    const ch = txt[p];
    const next = txt[p + 1] || '';
    if (inLineComment) { if (ch === '\n') inLineComment = false; continue; }
    if (inBlockComment) { if (ch === '*' && next === '/') { inBlockComment = false; p++; } continue; }
    if (inStr) {
      if (escaped) { escaped = false; continue; }
      if (ch === '\\') { escaped = true; continue; }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '/' && next === '/') { inLineComment = true; p++; continue; }
    if (ch === '/' && next === '*') { inBlockComment = true; p++; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { inStr = ch; continue; }
    if (ch === '[') depth++;
    else if (ch === ']') {
      depth--;
      if (depth === 0) { end = p; break; }
    }
  }
  if (end < 0) return null;

  const block = txt.slice(i + 1, end);
  // Extract top-level object literals (depth === 1 inside STAGE_LIST) and read their first `id: '...'`
  const ids = [];
  let brace = 0;
  let bracket = 0;
  let objStart = -1;
  inStr = null; escaped = false; inLineComment = false; inBlockComment = false;

  for (let p = 0; p < block.length; p++) {
    const ch = block[p];
    const next = block[p + 1] || '';
    if (inLineComment) { if (ch === '\n') inLineComment = false; continue; }
    if (inBlockComment) { if (ch === '*' && next === '/') { inBlockComment = false; p++; } continue; }
    if (inStr) {
      if (escaped) { escaped = false; continue; }
      if (ch === '\\') { escaped = true; continue; }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '/' && next === '/') { inLineComment = true; p++; continue; }
    if (ch === '/' && next === '*') { inBlockComment = true; p++; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { inStr = ch; continue; }

    if (ch === '[' && brace === 0) bracket++;
    else if (ch === ']' && brace === 0) bracket--;
    else if (ch === '{' && bracket === 0) {
      if (brace === 0) objStart = p;
      brace++;
    } else if (ch === '}' && bracket === 0) {
      brace--;
      if (brace === 0 && objStart >= 0) {
        const objText = block.slice(objStart, p + 1);
        const idMatch = objText.match(/\bid\s*:\s*['"]([a-zA-Z0-9_-]+)['"]/);
        if (idMatch) ids.push(idMatch[1]);
        objStart = -1;
      }
    }
  }
  return ids;
}

// 1. Structural blueprint self-check (bands, UK codes, AET branches, pathways, DAG prereqs)
const check = Curriculum.validateBlueprint();
if (!check.ok) {
  check.errors.forEach((e) => problems.push(`Blueprint: ${e}`));
}

// 2. Every live game in list.txt must exist in kit/curriculum.js GAMES
const listLines = readFileSync('list.txt', 'utf8')
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#') && !l.startsWith('@'));
const listGames = new Set();
for (const line of listLines) {
  const parts = line.split('|').map((x) => x.trim());
  const raw = parts[3] || '';
  const clean = raw.split(/[?#]/)[0];
  if (!clean || /(^|\/)index\.html$/.test(clean) || clean.endsWith('/') || NOT_GAMES.has(clean)) continue;
  listGames.add(clean);
  if (!Curriculum.GAMES[clean]) {
    problems.push(`list.txt game "${clean}" is missing from kit/curriculum.js GAMES`);
  }
}

// 3. Stage-ID 1-to-1 sync check for every ladder game + card count check for every Knowledge Deck + band check for Comprehension
let ladderChecked = 0;
let decksChecked = 0;
let compChecked = 0;
let readingChecked = 0;

for (const [act, g] of Object.entries(Curriculum.GAMES)) {
  if (g.kind === 'ladder') {
    if (!g.stageSource) {
      problems.push(`${act}: ladder game missing stageSource in kit/curriculum.js`);
      continue;
    }
    const sources = [].concat(g.stageSource);               // one file, or a list when a game keeps its stages in several
    const missing = sources.find((f) => !existsSync(f));
    if (missing) {
      problems.push(`${act}: stageSource "${missing}" does not exist`);
      continue;
    }
    const sourceIds = sources.flatMap((f) => extractStageIds(f) || []);
    const manifestIds = (g.stages || []).map((s) => s.id);
    if (!sourceIds || !sourceIds.length) {
      problems.push(`${act}: could not parse stage IDs from ${g.stageSource}`);
      continue;
    }
    if (sourceIds.length !== manifestIds.length || sourceIds.some((id, idx) => id !== manifestIds[idx])) {
      problems.push(
        `${act}: stage IDs out of sync between ${g.stageSource} [${sourceIds.join(', ')}] and kit/curriculum.js [${manifestIds.join(', ')}]`
      );
    } else {
      ladderChecked++;
    }
  } else if (g.kind === 'deck') {
    if (!g.deckSource || !existsSync(g.deckSource)) {
      problems.push(`${act}: deckSource "${g.deckSource || ''}" missing`);
      continue;
    }
    const mod = require('../' + g.deckSource);
    const actualCount = Array.isArray(mod.ALL_ITEMS)
      ? mod.ALL_ITEMS.length
      : Array.isArray(mod.BODIES)
        ? mod.BODIES.length
        : Array.isArray(mod.CARDS)
          ? mod.CARDS.length
          : 0;
    if (actualCount !== g.deckTotal) {
      problems.push(`${act}: deckTotal (${g.deckTotal}) does not match ${g.deckSource} count (${actualCount})`);
    } else {
      decksChecked++;
    }
  } else if (g.kind === 'comprehension') {
    const minIdx = Curriculum.bandIndex(g.range[0]);
    const maxIdx = Curriculum.bandIndex(g.range[1]);
    if (g.storySource) {
      if (!existsSync(g.storySource)) {
        problems.push(`${act}: comprehension game missing storySource "${g.storySource}"`);
        continue;
      }
      const code = readFileSync(g.storySource, 'utf8');
      const ctx = {};
      try {
        runInNewContext(code + '\n;this.__STORIES__ = typeof DEFAULT_STORIES !== "undefined" ? DEFAULT_STORIES : null;', ctx);
      } catch (err) {
        problems.push(`${act}: failed to parse ${g.storySource}: ${err.message}`);
        continue;
      }
      const stories = ctx.__STORIES__;
      if (!Array.isArray(stories) || !stories.length) {
        problems.push(`${act}: ${g.storySource} does not define a non-empty DEFAULT_STORIES array`);
        continue;
      }
      let storyErrs = 0;
      for (const s of stories) {
        const b = s && s.band ? String(s.band) : '';
        const bIdx = Curriculum.bandIndex(b);
        if (!b || !Curriculum.BANDS.some((x) => x.id === b)) {
          problems.push(`${act}: story #${s && s.id} in ${g.storySource} has missing or invalid UK band "${b}"`);
          storyErrs++;
        } else if (bIdx < minIdx || bIdx > maxIdx) {
          problems.push(`${act}: story #${s && s.id} band "${b}" is outside game range [${g.range[0]}..${g.range[1]}]`);
          storyErrs++;
        }
      }
      if (storyErrs === 0) compChecked++;
    } else if (g.storiesDir) {
      if (!existsSync(g.storiesDir)) {
        problems.push(`${act}: comprehension game missing storiesDir "${g.storiesDir}"`);
        continue;
      }
      const jsonFiles = readdirSync(g.storiesDir).filter((f) => f.endsWith('.json')).sort();
      if (!jsonFiles.length) {
        problems.push(`${act}: storiesDir "${g.storiesDir}" contains no .json story files`);
        continue;
      }
      let storyErrs = 0;
      for (const f of jsonFiles) {
        let s;
        try {
          s = JSON.parse(readFileSync(join(g.storiesDir, f), 'utf8'));
        } catch (err) {
          problems.push(`${act}: failed to parse ${join(g.storiesDir, f)}: ${err.message}`);
          storyErrs++;
          continue;
        }
        const b = s && s.band ? String(s.band) : '';
        const bIdx = Curriculum.bandIndex(b);
        if (!b || !Curriculum.BANDS.some((x) => x.id === b)) {
          problems.push(`${act}: ${f} in ${g.storiesDir} has missing or invalid UK band "${b}"`);
          storyErrs++;
        } else if (bIdx < minIdx || bIdx > maxIdx) {
          problems.push(`${act}: ${f} band "${b}" is outside game range [${g.range[0]}..${g.range[1]}]`);
          storyErrs++;
        }
      }
      if (storyErrs === 0) compChecked++;
    } else {
      compChecked++;
    }
  } else if (g.kind === 'reading') {
    const minIdx = Curriculum.bandIndex(g.range[0]);
    const maxIdx = Curriculum.bandIndex(g.range[1]);
    if (!g.catalogSource || !existsSync(g.catalogSource)) {
      problems.push(`${act}: reading game missing catalogSource "${g.catalogSource || ''}"`);
      continue;
    }
    let cat;
    try {
      cat = JSON.parse(readFileSync(g.catalogSource, 'utf8'));
    } catch (err) {
      problems.push(`${act}: failed to parse ${g.catalogSource}: ${err.message}`);
      continue;
    }
    if (!cat || !Array.isArray(cat.books)) {
      problems.push(`${act}: ${g.catalogSource} must contain a books[] array`);
      continue;
    }
    let bookErrs = 0;
    for (const b of cat.books) {
      const band = b && b.band ? String(b.band) : '';
      const bIdx = Curriculum.bandIndex(band);
      if (!band || !Curriculum.BANDS.some((x) => x.id === band)) {
        problems.push(`${act}: book "${b && b.id}" in ${g.catalogSource} has missing or invalid UK band "${band}"`);
        bookErrs++;
      } else if (bIdx < minIdx || bIdx > maxIdx) {
        problems.push(`${act}: book "${b && b.id}" band "${band}" is outside game range [${g.range[0]}..${g.range[1]}]`);
        bookErrs++;
      }
    }
    if (bookErrs === 0) readingChecked++;
  }
}

// 4. Check all HTML pages load kit/curriculum.js with current ?v=<version>
// The one source of truth for ?v= numbers is tools/kit-versions.json (node tools/bump-versions.mjs keeps pages in step).
const kitVersions = JSON.parse(readFileSync(new URL('./kit-versions.json', import.meta.url), 'utf8'));
const expectedVer = `curriculum.js?v=${kitVersions['kit/curriculum.js']}`;
if (Number(kitVersions['kit/curriculum.js']) !== Number(Curriculum.version)) {
  problems.push(`kit/curriculum.js says version ${Curriculum.version} but tools/kit-versions.json says ${kitVersions['kit/curriculum.js']}: make them the same`);
}
const htmlFiles = [];
(function walk(dir) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    if (f.name.startsWith('.') || f.name === 'node_modules') continue;
    const p = join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.html')) htmlFiles.push(p);
  }
})('.');

let htmlLinksChecked = 0;
for (const page of htmlFiles) {
  const html = readFileSync(page, 'utf8');
  for (const m of html.matchAll(/<script\b[^>]*src=["'][^"']*curriculum\.js(\?v=\d+)?["']/gi)) {
    htmlLinksChecked++;
    const ver = m[1] || '';
    if (`curriculum.js${ver}` !== expectedVer) {
      problems.push(`${page}: loads curriculum.js${ver} instead of ${expectedVer}`);
    }
  }
}

if (problems.length) {
  problems.forEach((p) => console.log('PROBLEM: ' + p));
  process.exit(1);
}

console.log(
  `OK: Curriculum v${Curriculum.version} synced — ${Object.keys(Curriculum.GAMES).length} games (${ladderChecked} ladders 1-to-1, ${decksChecked} decks, ${compChecked} comprehension, ${readingChecked} reading), ${Object.keys(Curriculum.OBJECTIVES).length} UK codes, ${Curriculum.AET_BRANCHES.length} AET branches, ${htmlLinksChecked} HTML refs.`
);
