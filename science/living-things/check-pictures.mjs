// Finds white patches that were left inside a cut-out: between legs, in a handle, between twigs.
//   node science/living-things/check-pictures.mjs             every picture
//   node science/living-things/check-pictures.mjs hen ball    makes one sheet of those pictures with their names,
//                                                             on blue. Look at an old picture before you use it.
// Needs Playwright.
import { createRequire } from 'node:module';
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const { chromium } = createRequire(import.meta.url)('playwright');
// These really are white there. Add a name only after you have looked at it on blue.
const WHITE = ['marble', 'metalSpoon', 'paw', 'blueJug', 'bubble', 'glassJar', 'shinyTrail'];
const want = process.argv.slice(2), files = [];
for (const folder of ['plants', 'reception']) {
  const base = new URL('art/' + folder + '/', import.meta.url);
  for (const f of await readdir(base)) if (f.endsWith('.webp')) files.push({ folder, name: f.slice(0, -5), at: new URL(f, base) });
}
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1060, height: 400 } });
const source = async f => 'data:image/webp;base64,' + (await readFile(f.at)).toString('base64');
if (want.length) {
  const list = files.filter(f => want.includes(f.name));
  const missing = want.filter(n => !list.some(f => f.name === n));
  if (missing.length) console.log('There is no ' + missing.join(', '));
  const cells = await Promise.all(list.map(async f => '<figure><img src="' + await source(f) + '">' + (f.folder === 'plants' ? '@' : '') + f.name + '</figure>'));
  await page.setContent('<style>body{margin:4px;display:flex;flex-wrap:wrap;gap:6px;background:#5a8cdc;color:#fff;font:14px sans-serif}figure{margin:0;width:165px}img{width:165px;height:130px;object-fit:contain;display:block}</style>' + cells.join(''));
  await mkdir(join(tmpdir(), 'living-things'), { recursive: true });
  const to = join(tmpdir(), 'living-things', 'pictures.jpg');
  await writeFile(to, await page.screenshot({ fullPage: true, type: 'jpeg', quality: 82 }));
  console.log('sheet: ' + to);
} else {
  let bad = 0;
  for (const f of files) {
    const patches = await page.evaluate(async src => {
      const image = new Image(); image.src = src; await image.decode();
      const w = image.naturalWidth, h = image.naturalHeight, canvas = new OffscreenCanvas(w, h), pen = canvas.getContext('2d');
      pen.drawImage(image, 0, 0);
      const { data } = pen.getImageData(0, 0, w, h), white = new Uint8Array(w * h);
      let clear = 0;
      for (let i = 0; i < w * h; i++) {
        if (data[i * 4 + 3] < 10) clear++;
        white[i] = data[i * 4 + 3] > 200 && Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) >= 246;
      }
      if (clear < w * h * .02) return [];     // a whole scene, not a cut-out
      const found = [];
      for (let i = 0; i < w * h; i++) if (white[i]) {
        const todo = [i]; white[i] = 0; let n = 0, x = 0, y = 0;
        while (todo.length) {
          const k = todo.pop(), u = k % w; n++; x += u; y += (k - u) / w;
          for (const [j, ok] of [[k - 1, u > 0], [k + 1, u < w - 1], [k - w, k >= w], [k + w, k < w * h - w]]) if (ok && white[j]) { white[j] = 0; todo.push(j); }
        }
        if (n > w * h * .0008) found.push(Math.round(x / n / w * 100) + '% across, ' + Math.round(y / n / h * 100) + '% down');
      }
      return found;
    }, await source(f));
    if (patches.length && !WHITE.includes(f.name)) { bad++; console.log('✗ ' + f.folder + '/' + f.name + ': white at ' + patches.slice(0, 3).join(' · ')); }
  }
  console.log(bad ? bad + ' pictures to look at on blue' : files.length + ' pictures OK');
  process.exitCode = bad ? 1 : 0;
}
await browser.close();
