// Automated Library Native Picture Books Validator.
// Usage: node tools/check-library.mjs
// Verifies:
//   1. Required Library files exist (books/LIBRARY-RULES.md, books/catalog.json, books/_words/words-map.json, library/index.html, library/reader.html).
//   2. library/reader.html uses Web Audio API only (zero <audio> tags, zero new Audio(), zero createElement('audio')).
//   3. books/catalog.json and books/_words/words-map.json conform to the locked schema.
//   4. Every book in books/catalog.json has valid cover.webp, book.json, page art/audio files, UK band (eyfs..y6), shelf, cover colour, and valid word timestamps.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ALLOWED_BANDS = new Set(['eyfs', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6']);
const SHELVES = new Set(['Everyday stories', 'Tales everyone knows', 'The real world', 'Feelings and new places', 'Mysteries', 'Poems and plays']);
const CLOTHS = new Set(['clay', 'blue', 'sage', 'gold', 'teal', 'lavender']);
const LAYOUTS = new Set(['left', 'right', 'inset', 'inset-right', 'corner-left', 'corner-right', 'centre', 'sky', 'classic']);
const SLUG_RE = /^[a-z0-9-]+$/;
const problems = [];

// Small files, so a book opens quickly and the site has room for all of them (LIBRARY-RULES §1). bake-book.py makes them this way.
const MAX_KB = { picture: 200, page: 400, word: 40, book: 4000 };
function checkSize(path, kind) {
  if (!existsSync(path)) return 0;
  const kb = statSync(path).size / 1024;
  if (kb > MAX_KB[kind]) problems.push(`${path} is ${Math.round(kb)} KB; the most for a ${kind} is ${MAX_KB[kind]} KB (tools/bake-book.py makes it smaller)`);
  return kb;
}

/** Width and height of a real WebP file, or null when it is some other kind of file with that name. */
function webpSize(path) {
  const b = readFileSync(path);
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null;
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
function checkPicture(path) {
  if (!existsSync(path)) return 0;
  const size = webpSize(path);
  if (!size) problems.push(`${path} is not a WebP picture`);
  else if (size[0] < 500 || size[0] > 1600) problems.push(`${path} is ${size[0]} pixels wide; book pictures are 500 to 1600 pixels wide (1152 full page, ~530 from a 2x2 grid)`);
  return checkSize(path, 'picture');
}

function checkExists(path, label) {
  if (!existsSync(path)) {
    problems.push(`Missing ${label || path}`);
    return false;
  }
  return true;
}

checkExists('books/LIBRARY-RULES.md', 'books/LIBRARY-RULES.md');
const hasCatalog = checkExists('books/catalog.json', 'books/catalog.json');
const hasWordsMap = checkExists('books/_words/words-map.json', 'books/_words/words-map.json');
checkExists('library/index.html', 'library/index.html');
const hasReader = checkExists('library/reader.html', 'library/reader.html');

// 1. Strict Web Audio API contract on the reader (zero HTML5 <audio>)
for (const file of hasReader ? ['library/reader.html', 'library/reader.js'] : []) {
  if (!checkExists(file)) continue;
  const code = readFileSync(file, 'utf8');
  if (/<audio\b/i.test(code) || /\bnew\s+Audio\s*\(/i.test(code) || /createElement\s*\(\s*['"]audio['"]\s*\)/i.test(code)) {
    problems.push(`${file} uses an HTML5 <audio> element (must use Web Audio API AudioContext only)`);
  }
}

// A book's own small style changes: Picture view of that one book, nothing else.
const reader = existsSync('library/reader.js') ? readFileSync('library/reader.js', 'utf8') : '';
const listed = (/STYLED = \[([^\]]*)\]/.exec(reader)?.[1].match(/[a-z0-9-]+/g) || []).sort();
const styles = existsSync('library/book-styles') ? readdirSync('library/book-styles').map((f) => f.replace(/\.css$/, '')).sort() : [];
if (listed.join() !== styles.join()) problems.push(`library/book-styles/ has ${styles.join(', ')} but STYLED in library/reader.js lists ${listed.join(', ')}`);
for (const slug of styles) {
  const css = readFileSync(`library/book-styles/${slug}.css`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, selectors] of css.matchAll(/([^{}]+)\{/g)) {
    for (const one of selectors.split(/,(?![^(]*\))/)) {
      if (!one.trim().startsWith(`#book[data-view="picture"][data-book="${slug}"]`)) problems.push(`library/book-styles/${slug}.css: "${one.trim()}" would reach other books or Classic view`);
    }
  }
}

// 2. Validate books/_words/words-map.json
let wordsMap = null;
if (hasWordsMap) {
  try {
    wordsMap = JSON.parse(readFileSync('books/_words/words-map.json', 'utf8'));
    if (!wordsMap || typeof wordsMap !== 'object' || Array.isArray(wordsMap)) {
      problems.push('books/_words/words-map.json must be a JSON object');
      wordsMap = null;
    } else {
      for (const [k, entry] of Object.entries(wordsMap)) {
        if (!entry || typeof entry !== 'object') {
          problems.push(`words-map.json["${k}"] must be an object`);
          continue;
        }
        if (!Array.isArray(entry.phonics) || !entry.phonics.length || !entry.phonics.every((p) => typeof p === 'string' && p.length > 0)) {
          problems.push(`words-map.json["${k}"].phonics must be a non-empty array of strings`);
        }
        if (typeof entry.audio !== 'string' || !entry.audio.trim()) {
          problems.push(`words-map.json["${k}"].audio must be a non-empty path`);
        } else if (!existsSync(entry.audio)) {
          problems.push(`words-map.json["${k}"].audio points to missing file "${entry.audio}"`);
        } else {
          checkSize(entry.audio, 'word');
        }
        if (entry.accept !== undefined && (!Array.isArray(entry.accept) || !entry.accept.every((a) => typeof a === 'string'))) {
          problems.push(`words-map.json["${k}"].accept must be an array of strings`);
        }
      }
    }
  } catch (err) {
    problems.push(`books/_words/words-map.json is not valid JSON: ${err.message}`);
  }
}

// The recording and the timed words of a page, or of its easier version.
function checkWords(p, prefix, id) {
  if (typeof p.audio !== 'string' || !p.audio.trim()) {
    problems.push(`${prefix}: missing audio path`);
  } else if (!existsSync(join('books', id, p.audio))) {
    problems.push(`${prefix}: missing audio file "${join('books', id, p.audio)}"`);
  }
  if (typeof p.text !== 'string' || !p.text.trim()) problems.push(`${prefix}: missing text`);
  if (!Array.isArray(p.words) || !p.words.length) {
    problems.push(`${prefix}: words must be a non-empty array`);
    return;
  }
  let prevStart = -1;
  p.words.forEach((w, wi) => {
    const at = `${prefix} word #${wi + 1}`;
    if (!w || typeof w.t !== 'string' || !w.t.length) {
      problems.push(`${at}: missing display token "t"`);
      return;
    }
    if (typeof w.k !== 'string') problems.push(`${at}: missing lookup key "k"`);
    else if (wordsMap && !wordsMap[w.k]) problems.push(`${at}: "${w.k}" is not in words-map.json, so tapping it has no recording`);
    if (typeof w.s !== 'number' || typeof w.e !== 'number' || w.s < 0 || w.e < w.s) {
      problems.push(`${at}: invalid timestamps s=${w.s}, e=${w.e}`);
    } else if (w.s < prevStart) {
      problems.push(`${at}: start timestamp ${w.s} goes backwards after ${prevStart}`);
    }
    prevStart = typeof w.s === 'number' ? w.s : prevStart;
  });
}

// Talk about it, at the end of every book: each question must have a place to answer (Kas, 22 Dec 2026).
function checkTalk(id, pages) {
  const path = `books/${id}/talk.json`;
  if (!existsSync(path)) { problems.push(`${path} is missing: every book ends with its questions (tools/bake-book.py talk ${id})`); return; }
  let talk;
  try { talk = JSON.parse(readFileSync(path, 'utf8')); } catch (err) { problems.push(`${path} is not valid JSON: ${err.message}`); return; }
  const isPage = (n) => Number.isInteger(n) && n >= 1 && n <= pages;
  const { order, questions } = talk;
  if (!Array.isArray(order) || order.length !== 3 || !order.every((n, i) => isPage(n) && n > (i ? order[i - 1] : 0))) {
    problems.push(`${path}: order must be three page numbers, first to last`);
  }
  if (!Array.isArray(questions) || questions.length < 1 || questions.length > 3) { problems.push(`${path}: needs one to three questions`); return; }
  for (const q of questions) {
    const c = q.choices;
    if (!q.ask || !Array.isArray(c) || new Set(c).size !== 3 || !(c.every(isPage) || c.every((x) => typeof x === 'string' && x))) {
      problems.push(`${path}: "${q.ask}" needs three different answers, all words or all page numbers`);
    }
    if (![0, 1, 2].includes(q.right)) problems.push(`${path}: "${q.ask}" does not say which answer is right`);
    if (!q.audio || !existsSync(`books/${id}/${q.audio}`)) problems.push(`${path}: "${q.ask}" has no recording`);
    else checkSize(`books/${id}/${q.audio}`, 'page');
  }
}

// 3. Validate books/catalog.json and every listed book
let bookCount = 0;
if (hasCatalog) {
  try {
    const catalog = JSON.parse(readFileSync('books/catalog.json', 'utf8'));
    if (!catalog || typeof catalog !== 'object' || catalog.version !== 1 || !Array.isArray(catalog.books)) {
      problems.push('books/catalog.json must have { "version": 1, "books": [...] }');
    } else {
      const seenIds = new Set();
      bookCount = catalog.books.length;
      for (const entry of catalog.books) {
        if (!entry || typeof entry !== 'object') {
          problems.push('books/catalog.json contains a non-object book entry');
          continue;
        }
        const id = String(entry.id || '');
        if (!SLUG_RE.test(id)) {
          problems.push(`catalog.json book id "${id}" must match ^[a-z0-9-]+$`);
          continue;
        }
        if (seenIds.has(id)) {
          problems.push(`catalog.json has duplicate book id "${id}"`);
          continue;
        }
        seenIds.add(id);

        if (!entry.title || typeof entry.title !== 'string') {
          problems.push(`catalog.json "${id}" is missing title`);
        }
        if (!ALLOWED_BANDS.has(entry.band)) {
          problems.push(`catalog.json "${id}" has invalid band "${entry.band}" (allowed: ${[...ALLOWED_BANDS].join(', ')})`);
        }
        if (!SHELVES.has(entry.topic)) problems.push(`catalog.json "${id}" topic "${entry.topic}" is not a shelf (${[...SHELVES].join(', ')})`);
        if (!CLOTHS.has(entry.cloth)) problems.push(`catalog.json "${id}" cloth "${entry.cloth}" is not a cover colour (${[...CLOTHS].join(', ')})`);
        if (!Number.isInteger(entry.pageCount) || entry.pageCount < 1) {
          problems.push(`catalog.json "${id}" must have integer pageCount >= 1`);
        }

        const coverPath = entry.cover ? String(entry.cover) : join('books', id, 'cover.webp');
        if (/(^|\/)raw(\/|$)/.test(coverPath)) {
          problems.push(`catalog.json "${id}" cover must not reference raw/`);
        } else if (!existsSync(coverPath)) {
          problems.push(`catalog.json "${id}" missing cover file "${coverPath}"`);
        }

        const bookPath = entry.book ? String(entry.book) : join('books', id, 'book.json');
        if (!existsSync(bookPath)) {
          problems.push(`catalog.json "${id}" missing book manifest "${bookPath}"`);
          continue;
        }

        let book;
        try {
          book = JSON.parse(readFileSync(bookPath, 'utf8'));
        } catch (err) {
          problems.push(`${bookPath} is not valid JSON: ${err.message}`);
          continue;
        }

        if (book.id !== id) problems.push(`${bookPath}: id "${book.id}" does not match catalog id "${id}"`);
        if (book.title !== entry.title) problems.push(`${bookPath}: title does not match catalog.json`);
        if (!ALLOWED_BANDS.has(book.band) || book.band !== entry.band) {
          problems.push(`${bookPath}: band "${book.band}" does not match catalog band "${entry.band}"`);
        }
        if (!Array.isArray(book.pages) || !book.pages.length) {
          problems.push(`${bookPath}: pages must be a non-empty array`);
          continue;
        }
        if (book.pageCount !== book.pages.length || entry.pageCount !== book.pages.length) {
          problems.push(`${bookPath}: pageCount (${book.pageCount}) must match pages.length (${book.pages.length}) and catalog.json (${entry.pageCount})`);
        }

        if (book.topic !== entry.topic || book.cloth !== entry.cloth) problems.push(`${bookPath}: topic and cloth must match catalog.json`);
        checkTalk(id, book.pages.length);
        let kb = checkPicture(coverPath);
        for (const p of book.pages) {
          if (p?.image) kb += checkPicture(join('books', id, p.image));
          for (const said of [p, p?.easy]) if (said?.audio) kb += checkSize(join('books', id, said.audio), 'page');
        }
        if (kb > MAX_KB.book) problems.push(`books/${id} is ${(kb / 1000).toFixed(1)} MB; the most for a book is ${MAX_KB.book / 1000} MB`);
        const withLayout = book.pages.filter((p) => p && p.layout !== undefined).length;      // none at all is an older book: Classic view only
        if (withLayout && withLayout !== book.pages.length) problems.push(`${bookPath}: every page needs a layout, or none`);
        const withEasy = book.pages.filter((p) => p && p.easy).length;
        if (withEasy && withEasy !== book.pages.length) problems.push(`${bookPath}: every page needs easier words, or none`);

        book.pages.forEach((p, idx) => {
          const prefix = `${bookPath} page ${idx + 1}`;
          if (!p || typeof p !== 'object') {
            problems.push(`${prefix}: page must be an object`);
            return;
          }
          if (p.page !== idx + 1) problems.push(`${prefix}: page number must be ${idx + 1} (got ${p.page})`);
          if (typeof p.image !== 'string' || !p.image.trim()) {
            problems.push(`${prefix}: missing image path`);
          } else if (/(^|\/)raw(\/|$)/.test(p.image)) {
            problems.push(`${prefix}: image must not reference raw/`);
          } else if (!existsSync(join('books', id, p.image))) {
            problems.push(`${prefix}: missing image file "${join('books', id, p.image)}"`);
          }
          if (p.layout !== undefined && !LAYOUTS.has(p.layout)) problems.push(`${prefix}: "${p.layout}" is not a layout (${[...LAYOUTS].join(', ')})`);
          checkWords(p, prefix, id);
          if (p.easy) checkWords(p.easy, `${prefix} (easier words)`, id);
        });
      }
    }
  } catch (err) {
    problems.push(`books/catalog.json is not valid JSON: ${err.message}`);
  }
}

if (problems.length) {
  problems.forEach((p) => console.log('PROBLEM: ' + p));
  process.exit(1);
}

const wordCount = wordsMap ? Object.keys(wordsMap).length : 0;
console.log(`OK: Library contract valid (${bookCount} book(s) in catalog, ${wordCount} word(s) in words-map, Web Audio reader clean).`);
