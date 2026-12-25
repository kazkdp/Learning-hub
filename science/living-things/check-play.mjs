// Plays lessons with a real mouse, the way a child does, and says in words what is wrong.
//   node science/living-things/check-play.mjs water-up leaf-food        all questions and Ollie's turn
//   options: --questions or --ollie (only that part), --phone (390 x 844), --calm
// Needs Playwright. Every question starts on a fresh page, so one can't disturb the next.
// It also makes two small sheets for each lesson. Look at each once:
//   <id>-questions.jpg  the picture after every right answer
//   <id>-ollie.jpg      Ollie's turn and the arrivals, in order
// Each question's picture is also saved full size (<question id>.jpg), to zoom in on one that looks wrong.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2), flag = name => args.includes('--' + name);
const ids = args.filter(a => !a.startsWith('--'));
const size = flag('phone') ? { width: 390, height: 844 } : { width: 1366, height: 650 };
const out = join(tmpdir(), 'living-things');
await mkdir(out, { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    if (path.includes('..')) throw Error(path);
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const page0 = 'http://127.0.0.1:' + server.address().port + '/science/living-things.html';
const browser = await chromium.launch();
let bad = 0;

async function open(id, faults) {
  const context = await browser.newContext({ viewport: size, reducedMotion: flag('calm') ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  page.on('pageerror', e => faults.push('error: ' + e.message));
  page.on('response', r => { if (r.status() >= 400 && !r.url().includes('favicon')) faults.push('missing file: ' + r.url().split('/science/')[1]); });
  await page.goto(page0 + '?ch=first-look');
  const at = await page.evaluate(id => {
    const chapters = { 'first-look': FirstLook, plants: Plants, animals: Animals, habitats: Habitats };
    for (const [ch, { STAGES }] of Object.entries(chapters)) {
      const i = STAGES.findIndex(s => s.id === id);
      if (i < 0) continue;
      const year = { eyfs: 0, y1: 1 }[STAGES[i].band] ?? Number(STAGES[i].band.slice(1));
      Kit.setting('program:science/living-things.html', { topic: ch, topicYear: year });
      Kit.setting('voice', false); Kit.setting('sounds', false);
      return { ch, move: i + 1, built: !!Lessons.board[id] };
    }
  }, id);
  if (!at?.built) throw Error(id + (at ? ' is not built yet' : ' is not a lesson'));
  await page.goto(page0 + '?ch=' + at.ch + '&move=' + at.move);
  await page.waitForFunction(() => window.LivingThingsGame?.board);
  await page.waitForTimeout(500);
  return { page, close: () => context.close() };
}

// Several jobs at a time, because each one mostly waits for a movement to end.
async function pool(jobs, n = 4) {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (next < jobs.length) { const i = next++; results[i] = await jobs[i](); }
  }));
  return results;
}

async function sheet(name, shots, columns) {
  if (!shots.length) return;
  const page = await browser.newPage({ viewport: { width: columns * 330 + 10, height: 400 } });
  await page.setContent('<style>body{margin:5px;display:flex;flex-wrap:wrap;gap:6px;font:13px sans-serif}figure{margin:0;width:324px}img{width:100%;display:block}</style>' +
    shots.map(s => '<figure><img src="data:image/jpeg;base64,' + s.image.toString('base64') + '">' + s.label + '</figure>').join(''));
  await writeFile(join(out, name), await page.screenshot({ fullPage: true, type: 'jpeg', quality: 78 }));
  await page.close();
  console.log('   sheet: ' + join(out, name));
}

async function question(id, n, part = 0) {
  const faults = [];
  let more = false;
  const { page, close } = await open(id, faults);
  const info = await page.evaluate(([id, n]) => {
    const lesson = Lessons.board[id], { board } = LivingThingsGame, q = { ...Lessons.questions[id][n] };
    board.stop(); board.lesson = lesson;
    window.__right = null;
    q.record = right => { window.__right = right; }; q.save = () => {};
    board.question(q, { done() {}, again() {} });
    return { id: q.id, kind: q.kind, ask: q.ask, tip: q.tip, byPlace: q.byPlace, yes: q.yes, put: q.put, tray: q.tray,
      right: q.right, tap: q.tap && Object.keys(q.tap), open: q.open && Object.keys(q.open), spots: Object.keys(q.spots || {}) };
  }, [id, n]);
  // The board only listens once it has asked its question.
  await page.waitForFunction(ask => document.body.innerText.replace(/\s/g, '').includes(ask), info.ask.replace(/[*\s]/g, ''), { timeout: 15000 })
    .catch(() => faults.push('the question is never asked'));
  await page.waitForTimeout(1500);
  const strip = () => page.evaluate(() => [...document.querySelectorAll('[class*=strip]')].map(e => e.innerText).join(' ').replace(/\s+/g, ' '));
  const free = () => page.waitForFunction(() => !document.querySelector('.held') &&
    document.querySelector('.targets')?.getAttribute('aria-busy') !== 'true', null, { timeout: 25000 }).catch(() => faults.push('the board stays busy'));
  async function press(selector, what) {
    const at = await page.locator(selector).first().evaluate(el => {
      const r = el.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
      return { x, y, off: el.disabled, seen: !!top && (el === top || el.contains(top) || top.contains(el)) };
    }, null, { timeout: 3000 }).catch(() => null);
    if (!at) return faults.push(what + ' is not there');
    if (at.off) return faults.push(what + ' can not be used');
    if (!at.seen) faults.push(what + ' is covered or off the screen');
    await page.mouse.click(at.x, at.y);
  }
  const thing = t => press('#actions [data-thing="' + t + '"]', t);
  const place = s => press('.targets [data-choice="' + s + '"]', 'the place ' + s);
  const plain = s => String(s || '').replaceAll('*', '').replace(/\s+/g, ' ');
  async function clue(name, t, s) {
    const want = info.byPlace?.[s] || (typeof info.tip === 'string' ? info.tip : info.tip[t] || info.tip.all);
    let heard = '';
    for (let i = 0; i < 25 && !heard.includes(plain(want)); i++) { if (i) await page.waitForTimeout(200); heard = await strip(); }
    if (!heard.includes(plain(want))) faults.push('wrong ' + name + ': expected "' + plain(want) + '" but got "' + heard.trim() + '"');
  }
  if (info.open) {
    for (const h of info.open) {
      await press('[data-handle="' + h + '"]', 'the tab ' + h);
      await page.waitForTimeout(2800);
      if (await page.evaluate(() => window.__right !== null)) break;
    }
  } else if (info.tap) {
    for (const t of info.tap.filter(t => t !== info.right).slice(0, 3)) { await place(t); await page.waitForTimeout(800); await clue(t, t); }
    await page.waitForTimeout(900);
    await place(info.right);
  } else {
    const many = info.spots.length > 1;
    const tries = info.tray.filter(t => !(t in info.put)).map(t => [t, info.spots[0]]);
    if (many) for (const [t, s] of Object.entries(info.put)) for (const other of info.spots) if (other !== s && s !== '*') tries.push([t, other]);
    // One wrong try with every thing, and every wrong place once.
    const done = new Set(), pick = tries.filter(([t, s]) => { const fresh = !done.has(t) || !done.has('@' + s); done.add(t).add('@' + s); return fresh; });
    // After four mistakes the paper hand does it for him, so three at a time; the rest on a new page.
    more = pick.length > 3 * part + 3;
    for (const [t, s] of pick.slice(3 * part, 3 * part + 3)) {
      await thing(t);
      if (many) { await page.waitForTimeout(120); await place(s); }
      await page.waitForTimeout(1300); await free(); await clue(t + ' at ' + s, t, s); await page.waitForTimeout(900);
    }
    if (!part) for (const [t, s] of Object.entries(info.put)) {
      const one = await page.locator('.targets [data-choice]:not(:disabled)').count() === 1;
      await thing(t);
      if (!one) { await page.waitForTimeout(120); await place(s === '*' ? info.spots[0] : s); }
      await page.waitForTimeout(900); await free();
    }
  }
  if (part) await close();
  if (more) faults.push(...(await question(id, n, part + 1)).faults);
  if (part) return { faults };
  await page.waitForFunction(() => window.__right !== null, null, { timeout: 30000 }).catch(() => faults.push('it never ends'));
  await page.waitForFunction(yes => document.body.innerText.replace(/\s+/g, ' ').includes(yes), plain(info.yes), { timeout: 15000 })
    .catch(() => faults.push('he never hears "' + plain(info.yes) + '"'));
  await page.waitForTimeout(700);
  // Cards in a row must stand beside each other and inside the picture.
  if (info.kind === 'order') faults.push(...await page.evaluate(cards => {
    const frame = LivingThingsGame.board.world.frame.getBoundingClientRect(), problems = [];
    const row = [...document.querySelectorAll('.is-full img, [data-piece^="row"], [data-piece^="link"]')].map(e => {
      const r = e.getBoundingClientRect(), k = e.naturalWidth ? Math.min(r.width / e.naturalWidth, r.height / e.naturalHeight) : 0;
      const w = getComputedStyle(e).objectFit === 'contain' && k ? e.naturalWidth * k : r.width, x = r.x + r.width / 2;
      return [x - w / 2, x + w / 2];
    }).sort((a, b) => a[0] - b[0]);
    if (row.length < cards) problems.push('only ' + row.length + ' of ' + cards + ' cards are in the row');
    row.forEach(([a, b], i) => {
      if (a < frame.left - 4 || b > frame.right + 4) problems.push('card ' + (i + 1) + ' is cut off');
      if (i && a < row[i - 1][1] - 8) problems.push('cards ' + i + ' and ' + (i + 1) + ' overlap');
    });
    return problems;
  }, Object.keys(info.put).length));
  const frame = await page.evaluate(() => { const r = LivingThingsGame.board.world.frame.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const image = await page.screenshot({ clip: frame, type: 'jpeg', quality: 80 });
  await writeFile(join(out, info.id + '.jpg'), image);
  await close();
  return { label: info.id, image, faults, text: info.id + ' (' + info.kind + ')' };
}

async function ollie(id, step) {
  const faults = [], shots = [];
  const { page, close } = await open(id, faults);
  // Shown directly: Start would open another lesson when this one still waits for an earlier chapter.
  await page.evaluate(([id, step]) => {
    const { board } = LivingThingsGame, lesson = Lessons.board[id];
    board.show(lesson, { demo: step ? lesson.arrive[step] : lesson.show, yours() {} });
  }, [id, step]);
  const start = Date.now();
  while (Date.now() - start < 130000 && !await page.locator('.turn.is-offer').count()) {
    await page.waitForTimeout(step ? 2300 : 3600);
    shots.push({ label: (step ? 'step ' + step + ', ' : '') + Math.round((Date.now() - start) / 1000) + ' s', image: await page.screenshot({ type: 'jpeg', quality: 72 }) });
  }
  const seconds = Math.round((Date.now() - start) / 1000);
  if (seconds > 125) faults.push('Ollie never finishes');
  await close();
  return { shots: shots.slice(0, -1), faults, text: (step ? 'arrival, step ' + step : "Ollie's turn") + ' (' + seconds + ' s)' };
}

const report = r => {
  const faults = [...new Set(r.faults)];
  bad += faults.length;
  console.log((faults.length ? ' ✗ ' : ' ✓ ') + r.text + faults.map(f => '\n     ' + f).join(''));
};
for (const id of ids) {
  console.log('\n' + id + (flag('phone') ? ', phone' : '') + (flag('calm') ? ', calm' : ''));
  const probe = await open(id, []);
  const { count, steps } = await probe.page.evaluate(id => ({ count: Lessons.questions[id].length, steps: Object.keys(Lessons.board[id].arrive || {}) }), id);
  await probe.close();
  if (!flag('questions')) {
    const turns = await pool([0, ...steps].map(step => () => ollie(id, step)));
    turns.forEach(report);
    await sheet(id + '-ollie.jpg', turns.flatMap(t => t.shots), 5);
  }
  if (!flag('ollie')) {
    const played = await pool(Array.from({ length: count }, (_, n) => () => question(id, n)));
    played.forEach(report);
    await sheet(id + '-questions.jpg', played, 5);
  }
}
await browser.close();
server.close();
console.log(ids.length ? bad ? '\n' + bad + ' faults' : '\nOK' : 'Name one or more lessons, such as: babies-grow');
process.exitCode = bad ? 1 : 0;
