// Automated Library Native Picture Books Validator.
// Usage: node tools/check-library.mjs
// Verifies:
//   1. Required Library files exist (books/LIBRARY-RULES.md, books/catalog.json, books/_words/words-map.json, library/index.html, library/reader.html).
//   2. library/reader.html uses Web Audio API only (zero <audio> tags, zero new Audio(), zero createElement('audio')).
//   3. books/catalog.json and books/_words/words-map.json conform to the locked schema.
//   4. Every book in books/catalog.json has valid cover.webp, book.json, page art/audio files, UK band (eyfs..y4), and valid word timestamps.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ALLOWED_BANDS = new Set(['eyfs', 'y1', 'y2', 'y3', 'y4']);
const SLUG_RE = /^[a-z0-9-]+$/;
const problems = [];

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

// 1. Strict Web Audio API contract on library/reader.html (zero HTML5 <audio>)
if (hasReader) {
  const readerHtml = readFileSync('library/reader.html', 'utf8');
  if (/<audio\b/i.test(readerHtml)) {
    problems.push('library/reader.html contains an HTML5 <audio> element (must use Web Audio API AudioContext only)');
  }
  if (/\bnew\s+Audio\s*\(/i.test(readerHtml) || /createElement\s*\(\s*['"]audio['"]\s*\)/i.test(readerHtml)) {
    problems.push('library/reader.html instantiates HTMLAudioElement (must use Web Audio API AudioContext only)');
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
          problems.push(`catalog.json "${id}" has invalid band "${entry.band}" (allowed: eyfs, y1, y2, y3, y4)`);
        }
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
          if (typeof p.audio !== 'string' || !p.audio.trim()) {
            problems.push(`${prefix}: missing audio path`);
          } else if (!existsSync(join('books', id, p.audio))) {
            problems.push(`${prefix}: missing audio file "${join('books', id, p.audio)}"`);
          }
          if (typeof p.text !== 'string' || !p.text.trim()) {
            problems.push(`${prefix}: missing text`);
          }
          if (!Array.isArray(p.words) || !p.words.length) {
            problems.push(`${prefix}: words must be a non-empty array`);
          } else {
            let prevStart = -1;
            p.words.forEach((w, wi) => {
              if (!w || typeof w.t !== 'string' || !w.t.length) {
                problems.push(`${prefix} word #${wi + 1}: missing display token "t"`);
                return;
              }
              if (typeof w.k !== 'string') {
                problems.push(`${prefix} word #${wi + 1}: missing lookup key "k"`);
              }
              if (typeof w.s !== 'number' || typeof w.e !== 'number' || w.s < 0 || w.e < w.s) {
                problems.push(`${prefix} word #${wi + 1}: invalid timestamps s=${w.s}, e=${w.e}`);
              } else if (w.s < prevStart) {
                problems.push(`${prefix} word #${wi + 1}: start timestamp ${w.s} goes backwards after ${prevStart}`);
              }
              prevStart = typeof w.s === 'number' ? w.s : prevStart;
            });
          }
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
