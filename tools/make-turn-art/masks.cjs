/* Learning Hub – the paper stage's art, step 1: every piece of card as a black-on-clear shape.
   node tools/make-turn-art/masks.cjs <work folder>   then   python3 tools/make-turn-art/render.py <work folder>
   Ollie's pieces come straight from kit/ollie.js, so there is still only one Ollie. Needs Playwright. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });

/* The hand: a small hand seen from behind, one finger pointing, in golden card on a white backing (a colour that is
   nobody's skin). Each entry is one piece of card: colour, shape, how high it stands. */
const GOLD = '#F6B73C', GOLD2 = '#EDA62B';
const INDEX = '<path d="M120 66 C120 36 138 18 162 18 C186 18 204 36 204 66 C204 118 205 164 208 218 C212 284 204 326 190 350 C176 370 146 370 134 344 C120 310 116 260 118 212 C120 162 120 118 120 66Z"/>';
const MIDDLE = '<path d="M194 214 C212 192 256 198 270 236 C280 278 278 322 264 346 C246 368 208 362 198 338 C186 302 182 236 194 214Z"/>';
const RING = '<path d="M258 234 C278 216 316 228 324 264 C331 300 328 338 314 360 C296 378 262 370 254 348 C244 314 244 252 258 234Z"/>';
const LITTLE = '<path d="M308 266 C326 252 356 266 362 296 C367 332 360 364 346 384 C328 400 302 390 296 370 C290 340 292 284 308 266Z"/>';
const PALM = '<path d="M122 292 C122 266 142 256 170 256 L282 258 C312 262 328 284 332 312 C336 356 328 396 312 430 C300 456 296 478 296 506 L142 506 C142 482 134 458 124 432 C110 392 114 334 122 292Z"/>';
const THUMB = '<path d="M152 456 C112 452 84 420 66 384 C50 352 32 332 26 304 C22 274 38 254 60 254 C82 254 96 270 108 296 C120 322 138 336 160 352 C184 372 190 440 152 456Z"/>';
const back = (d) => d.replace('/>', ' stroke="#000" stroke-width="22" stroke-linejoin="round"/>');
const HAND = {
  box: '0 0 400 600', w: 800, h: 1200, parts: [
    ['#2F8F62', '<path d="M118 516 Q214 500 316 516 L322 588 Q214 574 112 588Z"/>', 6],
    ['#FFFDF6', [PALM, INDEX, MIDDLE, RING, LITTLE, THUMB].map(back).join(''), 9],
    [GOLD2, LITTLE, 4], [GOLD, PALM, 4], [GOLD2, RING, 5], [GOLD, MIDDLE, 5], [GOLD, INDEX, 7], [GOLD, THUMB, 7],
    ['score', '<path fill="none" stroke="#000" stroke-width="4.5" stroke-linecap="round" d="M142 172 Q162 182 182 172 M88 356 Q104 352 112 338"/>', 1],
    ['#FFFDF6', '<path d="M106 494 Q214 470 326 494 L332 548 Q214 524 100 548Z"/>', 9],
  ] };

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 1400 } });
  const meta = {};
  async function shoot(name, box, w, h, parts) {
    meta[name] = { w, h, parts: [] };
    for (let i = 0; i < parts.length; i++) {
      const [col, svg, lift] = parts[i];
      await p.setContent(`<style>*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box}">${svg}</svg>`);
      const f = `${name}-${i}.png`;
      await p.locator('svg').screenshot({ path: path.join(out, f), omitBackground: true });
      meta[name].parts.push({ f, col, lift });
    }
  }
  await shoot('hand', HAND.box, HAND.w, HAND.h, HAND.parts);

  // Ollie, piece by piece, from kit/ollie.js
  await p.setContent('<div></div>');
  await p.addScriptTag({ path: path.join(__dirname, '../../kit/ollie.js') });
  const owl = await p.evaluate(() => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '-60 -4 120 120'); svg.setAttribute('width', 800); svg.setAttribute('height', 800);
    svg.innerHTML = window.Ollie.still({ y: 112, lids: true });
    document.body.appendChild(svg);
    return [...svg.querySelectorAll('path,ellipse,circle')].map((el) => {
      const c = el.cloneNode(), m = svg.getScreenCTM().inverse().multiply(el.getScreenCTM());
      const cs = getComputedStyle(el), hex = (v) => v === 'none' ? 'none' : '#' + (v.match(/\d+/g) || [0, 0, 0]).slice(0, 3).map((n) => (+n).toString(16).padStart(2, '0')).join('');
      const fill = hex(cs.fill), stroke = hex(cs.stroke) === 'none' ? null : hex(cs.stroke), op = Number(el.getAttribute('opacity') || 1);
      const line = fill === 'none' || (stroke && !el.getAttribute('fill') && el.tagName === 'path');
      if (!line) c.setAttribute('fill', '#000');
      if (stroke) c.setAttribute('stroke', '#000');
      c.setAttribute('opacity', 1); c.removeAttribute('transform');
      const g = `<g transform="matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})">${c.outerHTML}</g>`;
      const part = el.closest('.o-wr') ? 'wing' : el.closest('.o-lids') ? 'lids' : el.closest('.o-head') ? 'head' : 'body';
      return { part, col: line ? stroke : fill, line, op, g };
    });
  });
  const by = { body: [], head: [], wing: [], lids: [] };
  owl.forEach((o) => { if (o.op < 0.2) return; by[o.part].push([o.col, o.g, o.line ? 1 : 5, o.op]); });
  for (const k in by) await shoot('owl-' + k, '-60 -4 120 120', 800, 800, by[k]);
  fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify(meta));
  await b.close();
})();
