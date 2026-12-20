#!/usr/bin/env node
// Sync or bump ?v=N cache-busting query strings for versioned kit/ files across every HTML page.
// Usage:
//   node tools/bump-versions.mjs                 -> sync all HTML pages to tools/kit-versions.json
//   node tools/bump-versions.mjs kit/kit.js ...  -> increment version(s) in kit-versions.json and sync all HTML pages
// Note: kit/stars.js is intentionally unversioned and will never receive a ?v=N query string.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VERSIONS_PATH = path.join(ROOT, 'tools', 'kit-versions.json');
const SKIP_DIRS = new Set(['node_modules', '.git', '.playwright-cli', 'dist']);

function loadVersions() {
  return JSON.parse(fs.readFileSync(VERSIONS_PATH, 'utf8'));
}

function saveVersions(map) {
  fs.writeFileSync(VERSIONS_PATH, JSON.stringify(map, null, 2) + '\n', 'utf8');
}

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.isFile() && entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const versions = loadVersions();
const cliArgs = process.argv.slice(2).map(a => a.replace(/^\.?\//, ''));

if (cliArgs.length) {
  for (const raw of cliArgs) {
    const key = raw.startsWith('kit/') ? raw : `kit/${raw}`;
    if (key === 'kit/stars.js') {
      console.error('Error: kit/stars.js is intentionally unversioned (never add ?v=N).');
      process.exit(1);
    }
    if (!Object.prototype.hasOwnProperty.call(versions, key)) {
      console.error(`Error: "${key}" is not listed in tools/kit-versions.json.`);
      process.exit(1);
    }
    versions[key] = Number(versions[key]) + 1;
    console.log(`Bumped ${key} -> v=${versions[key]}`);
    // kit/curriculum.js also says its own version (the Parent Report and tools/check-curriculum.mjs read it)
    if (key === 'kit/curriculum.js') {
      const cur = path.join(ROOT, 'kit', 'curriculum.js');
      const txt = fs.readFileSync(cur, 'utf8');
      fs.writeFileSync(cur, txt.replace(/(\n\s*version:\s*)\d+(,)/, `$1${versions[key]}$2`), 'utf8');
    }
  }
  saveVersions(versions);
}

// Match src="..." or href="..." pointing to any kit/<path>(?v=N)? (including kit/art/*)
const ATTR_RE = /\b(src|href)=("([^"]*?\/?kit\/([a-z0-9._/-]+)(?:\?v=\d+)?)"|'([^']*?\/?kit\/([a-z0-9._/-]+)(?:\?v=\d+)?)')/gi;

const htmlFiles = walkHtml(ROOT).sort();
let touchedFiles = 0;
let touchedRefs = 0;

for (const filePath of htmlFiles) {
  const before = fs.readFileSync(filePath, 'utf8');
  let fileChanges = 0;
  const after = before.replace(ATTR_RE, (full, attr, quoted, dblUrl, dblName, sglUrl, sglName) => {
    const quote = quoted[0];
    const url = dblUrl ?? sglUrl;
    const name = dblName ?? sglName;
    const key = `kit/${name}`;
    const base = url.replace(/\?v=\d+$/i, '');

    if (key === 'kit/stars.js') {
      if (url !== base) {
        fileChanges++;
        return `${attr}=${quote}${base}${quote}`;
      }
      return full;
    }

    if (!Object.prototype.hasOwnProperty.call(versions, key)) return full;
    const desired = `${base}?v=${versions[key]}`;
    if (url === desired) return full;
    fileChanges++;
    return `${attr}=${quote}${desired}${quote}`;
  });

  if (after !== before) {
    fs.writeFileSync(filePath, after, 'utf8');
    touchedFiles++;
    touchedRefs += fileChanges;
    console.log(`Updated ${path.relative(ROOT, filePath)} (${fileChanges} ref${fileChanges === 1 ? '' : 's'})`);
  }
}

console.log(`Done: synced ${htmlFiles.length} HTML files (${touchedFiles} updated, ${touchedRefs} reference${touchedRefs === 1 ? '' : 's'} changed).`);
