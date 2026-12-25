// Plays his garden with every built lesson done, and says in words what is missing.
//   node science/living-things/check-garden.mjs            the front page and the end scenes
// It finds: a thing a lesson leaves in the garden that isn't there, a picture that didn't load, more than three
// animals in sight on the front page, animals missing from an end scene, and errors.
// It makes one sheet, garden.jpg: the front page, then the end scenes in order. Look at it once.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../../', import.meta.url)), out = join(tmpdir(), 'living-things');
await mkdir(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.includes('..')) throw Error(path);
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const home = 'http://127.0.0.1:' + server.address().port + '/science/living-things.html';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1366, height: 650 } });
const faults = new Set(), shots = [];
async function open() {
  const page = await context.newPage();
  page.on('pageerror', e => faults.add('error: ' + e.message));
  page.on('response', r => { if (r.status() >= 400 && !r.url().includes('favicon')) faults.add('missing file: ' + r.url().split('/science/')[1]); });
  return page;
}
const shoot = async (page, label) => ({ label, image: await page.screenshot({ type: 'jpeg', quality: 78 }) });
const page = await open();

await page.goto(home + '?ch=first-look');
await page.evaluate(() => {
  Kit.setting('voice', false); Kit.setting('sounds', false);
  for (const [ch, { STAGES }] of Object.entries({ 'first-look': FirstLook, plants: Plants, animals: Animals, habitats: Habitats })) {
    const built = STAGES.filter(s => Lessons.board[s.id]).length, all = built === STAGES.length;
    Kit.setting('progress:science/living-things/' + ch + '.html', { level: all ? built : built + 1, sid: STAGES[all ? built - 1 : built].id, expert: all });
  }
  Kit.setting('program:science/living-things.html', { garden: 8, plots: Plants.STAGES.filter(s => Lessons.board[s.id]).map(s => s.id),
    wildlife: Animals.STAGES.filter(s => Lessons.board[s.id]).length, flower: { id: 'rose', x: 450 } });
});
await page.goto(home);
await page.waitForFunction(() => window.LivingThingsGame?.board);
await page.waitForTimeout(2500);
shots.push(await shoot(page, 'front page, everything done'));

const draw = await page.evaluate(async () => {
  const world = LivingThingsGame.board.world, wants = {}, problems = [];
  let now = '';
  const piece = world.piece;
  world.piece = function (id, ...rest) { if (now) (wants[now] ||= new Set()).add(id); return piece.call(this, id, ...rest); };
  const covers = Object.entries(Lessons.board).filter(([id, l]) => l.cover && [Plants, Animals, Habitats].some(c => c.STAGES.some(s => s.id === id && /^y[2-9]$/.test(s.band))));
  for (const [id, lesson] of covers) {
    const cover = lesson.cover;
    lesson.cover = function (w) { const was = now; now = id; try { return cover.call(this, w); } finally { now = was; } };
  }
  Keepsakes.draw(world, 8, LivingThingsGame.program.program());
  await new Promise(done => setTimeout(done, 2500));
  const last = {};                                    // the last lesson that draws a thing answers for it
  for (const [id] of covers) {
    if (!wants[id]) problems.push(id + ' leaves nothing in his garden');
    for (const thing of wants[id] || []) last[thing] = id;
  }
  // Earlier animals make room for later ones, so before Year 4 this is only a note. From Year 4 on a lesson leaves a
  // thing that stays.
  const gone = {}, notes = [];
  for (const [thing, id] of Object.entries(last)) if (!world.get(thing)) (gone[id] ||= []).push(thing);
  const early = id => [Plants, Animals, Habitats].some(c => c.STAGES.some(s => s.id === id && /^y[23]$/.test(s.band)));
  for (const [id, things] of Object.entries(gone)) (early(id) ? notes : problems).push(id + ': not in his garden any more: ' + things.join(', '));
  for (const el of document.querySelectorAll('[data-piece]')) if (el.tagName === 'IMG' && el.complete && !el.naturalWidth) problems.push(el.dataset.piece + ' has no picture');
  const animal = /(robin|frog|snail|ladybird|worm|hedgehog|rabbit|cat$|badger|heron|duck|lizard|tortoise|newt|fish|tadpole|stickleback|bluetit|tit$|butterfly|hen$|chick|centipede|beetle|bug|owl|swallow|spider|squirrel|kitten|mouse|slug|slowworm)/i;
  const seen = [...document.querySelectorAll('[data-piece]')].filter(e => animal.test(e.dataset.piece) && !/chick|stone|web|box|card/i.test(e.dataset.piece) && getComputedStyle(e).display !== 'none').map(e => e.dataset.piece);
  if (seen.length > 3) problems.push('more than three animals on the front page: ' + seen.join(', '));
  return { problems, seen, notes };
});
draw.problems.forEach(p => faults.add(p));
draw.notes.forEach(n => console.log('note: ' + n));
console.log('animals on the front page (the chicks go with their hen): ' + draw.seen.join(', '));

// Every end scene there is, side by side. A scene returns when it is over.
const scenes = [['finale', 9]];
for (const name of ['breeze', 'evening']) if (await page.evaluate(n => typeof Keepsakes[n] === 'function', name)) scenes.push([name, 0]);
const played = await Promise.all(scenes.map(async ([name, animals]) => {
  const page = await open(), shots = [];
  await page.goto(home + '?ch=animals');
  await page.waitForFunction(() => window.LivingThingsGame?.board);
  await page.waitForTimeout(800);
  await page.evaluate(name => {
    window.__over = false;
    const { board, program } = LivingThingsGame;
    Promise.resolve(Keepsakes[name](board, program.program())).then(() => { window.__over = true; }, e => { window.__over = String(e); });
  }, name);
  const started = Date.now();
  let least = 99, over = false;
  while (!over && Date.now() - started < 70000) {
    await page.waitForTimeout(1200);
    over = await page.evaluate(() => window.__over);
    if (animals) {
      const n = await page.evaluate(() => ['goldfish', 'duck', 'frog', 'lizard', 'rabbit', 'heron', 'robin', 'badger'].filter(id => LivingThingsGame.board.world.get(id)?.naturalWidth).length +
        +!!(LivingThingsGame.board.world.get('cat') || LivingThingsGame.board.world.get('strollingCat')));
      if (Date.now() - started > 4000) least = Math.min(least, n);
    }
    if ((Date.now() - started) % 5000 < 1300) shots.push(await shoot(page, name + ', ' + Math.round((Date.now() - started) / 1000) + ' s'));
  }
  if (over !== true) faults.add(name + (over ? ' stops with ' + over : ' never ends'));
  if (animals && least < animals) faults.add(name + ': at one moment only ' + least + ' of ' + animals + ' animals are there');
  shots.push(await shoot(page, name + ', the end'));
  return shots;
}));
shots.push(...played.flat());
const sheet = await browser.newPage({ viewport: { width: 1330, height: 400 } });
await sheet.setContent('<style>body{margin:5px;display:flex;flex-wrap:wrap;gap:6px;font:13px sans-serif}figure{margin:0;width:435px}img{width:100%;display:block}</style>' +
  shots.map(s => '<figure><img src="data:image/jpeg;base64,' + s.image.toString('base64') + '">' + s.label + '</figure>').join(''));
await writeFile(join(out, 'garden.jpg'), await sheet.screenshot({ fullPage: true, type: 'jpeg', quality: 80 }));
console.log('sheet: ' + join(out, 'garden.jpg'));
await browser.close();
server.close();
console.log(faults.size ? [...faults].map(f => ' ✗ ' + f).join('\n') + '\n' + faults.size + ' faults' : 'OK');
process.exitCode = faults.size ? 1 : 0;
