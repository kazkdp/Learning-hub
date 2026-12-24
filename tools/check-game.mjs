// Checks a game page made by another AI against the rules in AI-INSTRUCTIONS.md.
// Usage: node tools/check-game.mjs maths/telling-the-time.html [more files…]
// Prints problems (must fix), warnings (worth a look) and the skill names the game uses.
import { readFileSync } from 'node:fs';
import { dirname } from 'node:path';

function check(path) {
  const problems = [];
  const warnings = [];
  let html;
  try {
    html = readFileSync(path, 'utf8');
  } catch (e) {
    return { path, problems: ['Cannot read the file: ' + e.message], warnings, skills: [] };
  }
  // A game may keep its code in its own .js files next to it (not the shared kit/): read those too.
  const own = [...html.matchAll(/<script[^>]+src=["']([^"':?]+\.js)(\?[^"']*)?["']/gi)]
    .map((m) => m[1])
    .filter((src) => !/(^|\/)kit\//.test(src))
    .map((src) => {
      try { return readFileSync(dirname(path) + '/' + src, 'utf8'); } catch (e) { warnings.push('cannot read ' + src); return ''; }
    });
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).concat(own).join('\n');
  const stub = (html.match(/window\.Stars\s*=\s*window\.Stars\s*\|\|[^\n<]*/) || [''])[0];
  const code = scripts.replace(stub, '');

  if (!/<script[^>]+src=["'](https:\/\/kazkdp\.github\.io\/Learning-hub\/|(\.\.\/)*)kit\/stars\.js["']/i.test(html)) {
    problems.push('the stars.js line is missing: <script src="https://kazkdp.github.io/Learning-hub/kit/stars.js"></script>');
  }
  if (!stub) problems.push('the safety line is missing: <script>window.Stars = window.Stars || { … }</script>');
  for (const fn of ['win', 'miss', 'done', 'save', 'load', 'total']) {
    if (new RegExp('Stars\\.' + fn + '\\s*\\(').test(code) && stub && !new RegExp('\\b' + fn + '\\b').test(stub)) {
      problems.push(`the game calls Stars.${fn}() but the safety line has no ${fn}(): it would break where stars.js can't load`);
    }
  }
  if (!/Stars\.win\s*\(/.test(code)) problems.push('never calls Stars.win(…), so it can never give a star');
  if (!/Stars\.miss\s*\(/.test(code)) warnings.push('never calls Stars.miss(…): grown-ups won\'t see what is hard');
  // The progress record (RULES.md §11): help used and the stage or card behind every answer.
  if (/Stars\.(win|miss)\s*\(/.test(code)) {
    if (!/\bsupport\b/.test(code)) warnings.push('Stars.win / Stars.miss never pass support (\'none\' / \'prompted\' / \'assisted\'): the Parent Report can\'t see when he needed help (RULES.md §11)');
    if (!/\bstageId\b|Ladder\.create(Deck)?\s*\(/.test(code)) warnings.push('answers carry no stageId and the game has no ladder or deck: the Parent Report can\'t tell which stage was easy or hard (RULES.md §11)');
  }
  if (/\blocalStorage\b|\bsessionStorage\b|document\.cookie/.test(code)) {
    problems.push('uses localStorage, sessionStorage or cookies: use Stars.save() and Stars.load() instead');
  }
  // Kit.setting(name, value) SAVES the value: a "default" written there switches the voice or sounds off for every app.
  if (/\bsetting(\?\.)?\(\s*['"]\w+['"]\s*,\s*(true|false)\s*\)\s*(!==|===|!=|==|\)\s*[\w{])/.test(html + '\n' + scripts)) {
    problems.push('reads a setting with Kit.setting(name, true or false): that SAVES the value for every app. Read it with Kit.setting(name)');
  }
  if (/\bKit\.setSetting\b/.test(html + '\n' + scripts)) problems.push('calls Kit.setSetting, which does not exist: save with Kit.setting(name, value)');
  if (!/<html[^>]*\blang=["']en-GB["']/i.test(html)) warnings.push('the <html> tag should have lang="en-GB"');
  if (!/<meta[^>]+name=["']robots["'][^>]*noindex/i.test(html)) warnings.push('missing <meta name="robots" content="noindex, nofollow">');
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) warnings.push('missing the viewport line, so it will look tiny on a phone');
  if (!/<title>\s*[^<\s][^<]*<\/title>/i.test(html)) warnings.push('missing a <title>: the hub bar shows it as the game\'s name');
  if (/\b(alert|confirm|prompt)\s*\(/.test(code)) warnings.push('uses alert(), confirm() or prompt(): use messages on the page instead');
  // The hub's ladder (levels) and the grown-ups lock (RULES.md §2 and §4)
  if (/\bLadder\.create\s*\(/.test(code) && !/<script[^>]+src=["'][^"']*kit\/ladder\.js/i.test(html)) {
    problems.push('uses Ladder.create(…) but never loads it: <script src="https://kazkdp.github.io/Learning-hub/kit/ladder.js"></script>');
  }
  // the button that opens the grown-ups panel (not its Close button)
  // (also in the game's own scripts, for pages that draw their buttons from code)
  // Kas, 24 Dec 2026 (RULES.md §5): an app that shows how has Ollie's "Show me again" in the top left corner.
  if (/kit\/turn\.js/.test(html) && !/againButton\(/.test(scripts)) problems.push('no "Show me again": add Ollie with againButton(playScreen, showMeAgain) from kit/turn.js (RULES.md §5)');
  const openers = ((html + '\n' + scripts).match(/<button\b[^>]*>/gi) || []).filter((b) => /grown/i.test(b) && !/close/i.test(b));
  if (openers.some((b) => !/\bdata-grownups\b/i.test(b))) {
    warnings.push('the grown-ups button should be marked data-grownups (with kit/kit.js loaded) so it opens with a press-and-hold');
  }
  if (/\bdata-grownups\b/i.test(html) && !/<script[^>]+src=["'][^"']*kit\/kit\.js/i.test(html)) {
    warnings.push('a button is marked data-grownups but kit/kit.js is not loaded, so the press-and-hold lock is missing');
  }
  const css = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  for (const rule of css.match(/[^{}]+\{[^{}]*\}/g) || []) {
    if (/position\s*:\s*(fixed|sticky)/i.test(rule) && /(^|[;{\s])top\s*:\s*0(px)?\s*[;}]/i.test(rule)) {
      warnings.push('something is fixed to the top of the screen and will sit under the hub bar: ' + rule.split('{')[0].trim());
    }
  }
  if (!/<link[^>]+href=["'][^"']*\bpaper\.css/i.test(html) || !/\bdata-paper=|human-body\/paper\.css/i.test(html)) {
    warnings.push('not in the paper look yet: load kit/paper.css and set data-paper on <body> (PAPER-LOOK.md)');
  }
  const hasOwnTopbar = /class=["'][^"']*\btopbar\b/i.test(html) || /\bdata-stars-slot\b/i.test(html);
  if (!hasOwnTopbar && /(^|[^-])height\s*:\s*100d?vh/.test(css) && !/calc\(\s*100d?vh\s*-\s*56px\s*\)/.test(css)) {
    warnings.push('uses 100vh: if the game fills the screen it should be calc(100vh - 56px) to leave room for the hub bar');
  }

  const skills = new Set();
  for (const m of code.matchAll(/Stars\.(?:win|miss)\(\s*(['"`])([^'"`]+)\1/g)) skills.add(m[2]);
  if (skills.size > 12) warnings.push(`${skills.size} different skill names: 3 to 12 (one for each kind of question) is easier for grown-ups to read`);
  return { path, problems, warnings, skills: [...skills] };
}

const files = process.argv.slice(2);
if (!files.length) {
  console.log('Usage: node tools/check-game.mjs <game.html> [more files…]');
  process.exit(1);
}
let failed = false;
for (const path of files) {
  const r = check(path);
  console.log(`\n== ${r.path}`);
  r.problems.forEach((p) => console.log('   PROBLEM: ' + p));
  r.warnings.forEach((w) => console.log('   warning: ' + w));
  if (r.skills.length) console.log('   skills: ' + r.skills.join(', '));
  if (!r.problems.length) console.log('   OK');
  if (r.problems.length) failed = true;
}
process.exit(failed ? 1 : 0);
