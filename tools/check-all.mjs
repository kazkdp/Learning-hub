// Checks the whole hub in one go, before publishing.
// Usage: node tools/check-all.mjs
//   - every page in list.txt exists, and every game passes tools/check-game.mjs
//   - every Story Time file passes tools/check-story.mjs
//   - every script or stylesheet a page links to exists
//   - kit/store.js, kit/kit.js and kit/stars.js keep the saved record the same way
//   - kit/curriculum.js and the games agree (tools/check-curriculum.mjs), the Library is valid (tools/check-library.mjs)
//   - the rule files only name files that exist (tools/check-docs.mjs)
//   - notes Ollie's lines that have no recording yet (tools/check-voice.mjs); this never fails
//   - the unit tests pass (tools/test-core.mjs)
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';

// Games that still save with Kit.saveResult. All live games now use kit/stars.js.
const OLDER = new Set([]);

// Pages that only open another site, so there are no stars to check (Read Along: Kas's one exception, RULES.md §2.10).
const NOT_GAMES = new Set(['read-along.html']);

const problems = [];
const notes = [];
const node = process.execPath;

function run(script, files) {
  try {
    return { ok: true, out: execFileSync(node, [script, ...files], { encoding: 'utf8' }) };
  } catch (e) {
    return { ok: false, out: String(e.stdout || '') + String(e.stderr || '') };
  }
}

// 1. list.txt
const list = readFileSync('list.txt', 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const pages = new Set();
for (const line of list) {
  const p = line.replace(/^@/, '').split('|').map((x) => x.trim());
  const page = (line.startsWith('@') ? p[3] : p[3]) || '';
  const file = page.split(/[?#]/)[0];
  if (!file) continue;
  const path = file.endsWith('/') ? file + 'index.html' : file;
  if (!existsSync(path)) problems.push(`list.txt points to ${page}, which doesn't exist`);
  else pages.add(path);
}

// 2. games
for (const page of [...pages].sort()) {
  if (/(^|\/)index\.html$/.test(page) || NOT_GAMES.has(page)) continue;
  const r = run('tools/check-game.mjs', [page]);
  if (r.ok) continue;
  if (OLDER.has(page)) notes.push(`${page}: still on the older star system (planned to move to stars.js)`);
  else problems.push(`${page} fails tools/check-game.mjs:\n${r.out.trim().split('\n').filter((l) => /PROBLEM/.test(l)).join('\n')}`);
}

// 3. stories
const stories = readdirSync('story-time/stories').filter((f) => f.endsWith('.json')).map((f) => 'story-time/stories/' + f);
const s = run('tools/check-story.mjs', stories);
if (!s.ok) problems.push('Story Time files have problems:\n' + s.out.split('\n').filter((l) => /^==|PROBLEM/.test(l)).join('\n'));
const storyWarnings = s.out.split('\n').filter((l) => /warning/.test(l)).length;
if (storyWarnings) notes.push(`Story Time: ${storyWarnings} warning(s), see node tools/check-story.mjs story-time/stories/*.json`);

// 4. linked files exist
const htmlFiles = [];
(function walk(dir) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    if (f.name.startsWith('.') || f.name === 'node_modules' || f.name === 'dist') continue;
    const p = join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.html')) htmlFiles.push(p);
  }
})('.');
const kitVersions = JSON.parse(readFileSync('tools/kit-versions.json', 'utf8'));
const subfolderOwners = new Map(); // "<section>/<subFolder>" -> Set<normPage>
for (const page of htmlFiles) {
  const normPage = page.replace(/\\/g, '/').replace(/^\.\//, '');
  const pageParts = normPage.split('/');
  const isGamePage = pageParts.length === 2 && pageParts[0] !== 'kit' && pageParts[1] !== 'index.html';
  const pageSection = isGamePage ? pageParts[0] : '';
  const pageSlug = isGamePage ? pageParts[1].replace(/\.html$/i, '') : '';

  const html = readFileSync(page, 'utf8');
  const loadedKitScripts = [];
  for (const m of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)=["']([^"':]+\.(?:js|css))(\?[^"']*)?["']/gi)) {
    const rawPath = m[1];
    const query = m[2] || '';
    const target = join(dirname(page), rawPath);
    if (!existsSync(target)) problems.push(`${page} links to ${rawPath}, which doesn't exist`);
    const norm = target.replace(/\\/g, '/').replace(/^\.\//, '');
    if (norm === 'kit/stars.js') {
      loadedKitScripts.push(norm);
      if (query) problems.push(`${page} loads kit/stars.js with "${query}" — kit/stars.js must stay unversioned`);
    } else if (Object.prototype.hasOwnProperty.call(kitVersions, norm)) {
      if (norm.endsWith('.js')) loadedKitScripts.push(norm);
      const want = `?v=${kitVersions[norm]}`;
      if (query !== want) {
        problems.push(`${page} loads ${norm}${query} (expected ${norm}${want}; run: node tools/bump-versions.mjs)`);
      }
    }

    // Asset ownership & isolation check for game HTML pages (<section>/<slug>.html):
    // Local JS/CSS may only come from kit/ (including kit/art/) or the game's own <section>/ folder,
    // and never from another game's private subfolder.
    if (isGamePage) {
      const inKit = norm.startsWith('kit/');
      const inOwnSection = norm.startsWith(pageSection + '/');
      if (!inKit && !inOwnSection) {
        problems.push(`${normPage} loads "${norm}" from outside kit/ and ${pageSection}/ — move shared assets to kit/art/ or kit/`);
      } else if (inOwnSection) {
        const relParts = norm.slice(pageSection.length + 1).split('/');
        if (relParts.length > 1) {
          const subKey = `${pageSection}/${relParts[0]}`;
          if (!subfolderOwners.has(subKey)) subfolderOwners.set(subKey, new Set());
          subfolderOwners.get(subKey).add(normPage);
        }
      }
    }
  }
  const kitIdx = loadedKitScripts.indexOf('kit/kit.js');
  if (kitIdx >= 0) {
    const storeIdx = loadedKitScripts.indexOf('kit/store.js');
    if (storeIdx < 0) {
      problems.push(`${page} loads kit/kit.js without loading kit/store.js first`);
    } else if (storeIdx > kitIdx) {
      problems.push(`${page} loads kit/store.js after kit/kit.js (store.js must load first)`);
    }
    const starsIdx = loadedKitScripts.indexOf('kit/stars.js');
    if (storeIdx >= 0 && starsIdx >= 0 && storeIdx > starsIdx) {
      problems.push(`${page} loads kit/store.js after kit/stars.js (store.js must load before stars.js)`);
    }
  }
}
for (const [subKey, owners] of subfolderOwners.entries()) {
  if (owners.size > 1) {
    const subName = subKey.split('/')[1];
    const ownerList = [...owners].sort();
    // Allow intentional same-series pages (e.g. school/crayons-quit.html & school/crayons-made-friends.html sharing school/crayons/)
    const sameSeries = ownerList.every((p) => {
      const slug = p.split('/')[1].replace(/\.html$/i, '');
      return slug === subName || slug.startsWith(subName + '-');
    });
    if (!sameSeries) {
      problems.push(`Private subfolder "${subKey}/" is loaded by multiple games (${ownerList.join(', ')}) — move shared assets into kit/art/ or kit/`);
    }
  }
}

// 5. store.js and stars.js agree on how the record is kept
const storeJs = readFileSync('kit/store.js', 'utf8');
const stars = readFileSync('kit/stars.js', 'utf8');
for (const name of ['STORE_KEY', 'TEST_KEY', 'MAX_RESULTS', 'KEEP_ITEMS']) {
  const re = new RegExp('\\bvar\\s+' + name + '\\s*=\\s*([^;]+);');
  const a = (storeJs.match(re) || [])[1];
  const b = (stars.match(re) || [])[1];
  if (!a || !b || a.trim() !== b.trim()) problems.push(`store.js and stars.js disagree on ${name} (${a} / ${b})`);
}

// 6. Dual-layer UK Curriculum & Autism (AET) blueprint stays 1-to-1 synced with every live game
const cur = run('tools/check-curriculum.mjs', []);
if (!cur.ok) {
  problems.push('Curriculum sync check failed:\n' + cur.out.trim().split('\n').filter((l) => /PROBLEM/.test(l)).join('\n'));
}

// 7. Native Library picture books contract & Web Audio reader check
const lib = run('tools/check-library.mjs', []);
if (!lib.ok) {
  problems.push('Library check failed:\n' + lib.out.trim().split('\n').filter((l) => /PROBLEM/.test(l)).join('\n'));
}

// 8. The rule files only name files that exist
const docs = run('tools/check-docs.mjs', []);
if (!docs.ok) problems.push('Rule files check failed:\n' + docs.out.trim());

// 9. Ollie's lines with no recording yet: noted in VOICE-TO-RECORD.md, never a reason not to publish
const voice = run('tools/check-voice.mjs', []);
if (!voice.ok || /^To record/.test(voice.out)) notes.push(voice.out.trim().split('\n')[0]);

// 10. Unit tests for the shared parts
const tests = run('--test', ['tools/test-core.mjs']);
if (!tests.ok) {
  problems.push('Unit tests failed:\n' + tests.out.trim().split('\n').filter((l) => /^not ok|# fail/.test(l)).join('\n'));
}

notes.forEach((n) => console.log('note: ' + n));
if (problems.length) {
  problems.forEach((p) => console.log('PROBLEM: ' + p));
  process.exit(1);
}
console.log(`OK: ${pages.size} pages in list.txt, ${stories.length} stories, ${htmlFiles.length} HTML files checked.`);
