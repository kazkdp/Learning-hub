/* My Body – I breathe in and out (breath.js), for Breathing (Year 2).
   One number, air (0 empty, 1 full), is the truth: the chest gets wider and lifts, the shoulders and the head go with it, the lungs in
   the window of the chest fill, and the blue air moves along exactly as far. way: 1 air is going in, -1 it is going out, 0 no air shown.
   mouth (0 to 1): the air goes by the mouth, wide open. bubble, balloon (0 to 1): how big he has blown it.
     'breathe'                    the top of the body with a window to the lungs; 'breatheAll' the whole body
     'breatheNow'                 the same, while air is going in
     'chestSinks'                 no window and no air: the chest sinks, again and again, and a dotted line shows where it was
     'asleepBreath'               asleep on a bed: the chest goes up and down
     'blowBubble', 'blowBalloon'  a bubble, or a balloon, at the mouth
   Answer pictures (BodyArt.props): lungs-big, lungs-small, air-in, air-out, all-day. */
(function (root) {
  'use strict';
  const A = root.BodyArt, BP = root.BodyPerson, CUT = root.BodyCutouts || {}, L = CUT.lungs;
  if (!A || !BP || !(root.BodyPersonArt || {}).body || !L) return;
  const lerp = (a, b, t) => a + (b - a) * t, on01 = (v) => Math.max(0, Math.min(1, v)), BLUE = '#5E9DBB', PALE = '#A9CFDF';
  const cutAt = (name, x, y, w) => { const c = CUT[name]; return '<image href="' + c.src + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + w * c.px[1] / c.px[0] + '" preserveAspectRatio="none"/>'; };
  const FRAME = 'M200 200Q250 192 300 200Q322 207 325 246L328 322Q328 350 302 353Q250 359 198 353Q172 350 172 322L175 246Q178 207 200 200Z';
  // where little bits of air sit in the lungs, as parts of the lungs' picture
  const BITS = [[0.3, 0.52], [0.72, 0.5], [0.2, 0.66], [0.82, 0.66], [0.32, 0.74], [0.68, 0.74], [0.14, 0.84], [0.88, 0.84], [0.27, 0.9], [0.75, 0.9], [0.38, 0.6], [0.62, 0.62]];
  const NOSE = [250, 109], MOUTH = [250, 126];
  let count = 0;
  const drawing = (set, o) => {
    const id = 'air' + ++count, w = o || {};
    return '<g class="breather" data-set=\'' + JSON.stringify(set) + "'" + (w.auto ? ' data-auto="' + w.auto + '"' : '') + '>' +
      (w.ghost ? '<path data-b="ghost" fill="none" stroke="#7A6A52" stroke-width="3.5" stroke-dasharray="9 8" stroke-linecap="round"/>' : '') + BP.svg('body') +
      '<g data-b="face" display="none">' + (root.BodyFace ? '<clipPath id="' + id + 'f"><path d="M250 36C280 36 292 60 291 92C290 128 272 160 250 161C228 160 210 128 209 92C208 60 220 36 250 36Z"/></clipPath><g clip-path="url(#' + id + 'f)">' + BodyFace.svg('me') + '</g>' : '') + '</g>' +
      (w.shut ? '' : '<g data-b="chest"><clipPath id="' + id + 'w"><path d="' + FRAME + '"/></clipPath><path d="' + FRAME + '" fill="#D9BE9C"/><g clip-path="url(#' + id + 'w)"><path d="' + FRAME + '" fill="none" stroke="#8E6F4E" stroke-opacity=".35" stroke-width="16"/><g data-b="lungs" transform="translate(206 197) scale(.88 .978)">' + cutAt('lungs', 0, 0, 100) + BITS.map(([x, y]) => '<circle cx="' + x * 100 + '" cy="' + y * 110.4 + '" r="2.6" fill="' + BLUE + '" opacity="0"/>').join('') + '</g></g><path d="' + FRAME + '" fill="none" stroke="#FFFAF0" stroke-width="6"/></g>') +
      '<g data-b="stream" fill="none" stroke-linecap="round" stroke-linejoin="round"></g><g data-b="toy"></g></g>';
  };
  const breaths = (still, n) => Array.from({ length: still ? 1 : n }, () => [[{ way: 1 }, 220], [{ air: 1 }, 1500], [{ way: 0 }, 250], [{ way: -1 }, 200], [{ air: 0 }, 1500], [{ way: 0 }, 300]]).flat();
  const stay = (list) => Object.assign(list, { stay: true });
  const MOVES = {
    breathIn: () => stay([[{ way: 1 }, 220], [{ air: 1 }, 1700], [{ way: 0 }, 300]]), breathOut: () => stay([[{ way: -1 }, 220], [{ air: 0 }, 1700], [{ way: 0 }, 300]]),
    breath: (still) => breaths(still, 1), breaths: (still) => breaths(still, 2),
    // after a run: small, quick breaths
    puff: (still) => Array.from({ length: still ? 1 : 4 }, () => [[{ way: 1 }, 60], [{ air: 0.8 }, 380], [{ way: -1 }, 60], [{ air: 0.1 }, 380]]).flat(),
    yawn: () => [[{ mouth: 1, eyes: 0.7 }, 500], [{ way: 1 }, 150], [{ air: 1 }, 1500], [{ way: 0 }, 250], [{ way: -1 }, 150], [{ air: 0 }, 1200], [{ way: 0, mouth: 0, eyes: 0 }, 450]],
    blow: () => stay([[{ air: 1 }, 900], [{ way: -1 }, 200], [{ air: 0.05, toy: 1 }, 1900], [{ way: 0 }, 300]]),
    sink: () => [[{ air: 1 }, 1200], [{ air: 1 }, 700], [{ air: 0 }, 1700], [{ air: 0 }, 900]],
    // the answer to "My chest sinks": now the air shows
    sinkOut: () => [[{ air: 1 }, 600], [{ way: -1 }, 250], [{ air: 0 }, 1700], [{ way: 0 }, 300]],
  };
  // along the air's own way: from the page beside me, in at my nose, and down to my chest
  const along = (x) => { const v = on01(x); return v < 0.45 ? [lerp(392, NOSE[0] + 14, v / 0.45), 62 + 50 * Math.pow(v / 0.45, 1.6)] : [lerp(NOSE[0] + 14, 250, (v - 0.45) / 0.55), lerp(112, 262, (v - 0.45) / 0.55)]; };
  const PULLS = {
    airIn: { from: 0, to: 1, goal: 0.75, at: along, set: (v) => ({ air: v, way: Math.min(1, v * 8) }), hang: [0.9, -0.5], after: async (P) => { P.base = { air: 1 }; return await P.to({ air: 1 }, 300) && P.to({ way: 0 }, 300); } },
    airOut: { from: 1, to: 0, goal: 0.75, at: along, set: (v) => ({ air: v, way: -Math.min(1, (1 - v) * 8) }), hang: [1.1, 0.4], after: async (P) => { P.base = {}; return await P.to({ air: 0 }, 300) && P.to({ way: 0 }, 300); } },
    // in, as slowly as he likes, and then it goes out by itself
    breathe: { from: 0, to: 1, goal: 0.7, at: along, set: (v) => ({ air: v, way: Math.min(1, v * 8) }), hang: [0.9, -0.5], after: async (P) => await P.to({ air: 1 }, 300) && await P.to({ way: 0 }, 200) && await P.to({ way: -1 }, 200) && await P.to({ air: 0 }, 1700) && P.to({ way: 0 }, 300) },
  };
  const swirl = (p, q, k) => { const d = [q[0] - p[0], q[1] - p[1]], n = [-d[1] * k, d[0] * k]; return 'M' + p.map(Math.round).join(' ') + 'C' + [p[0] + d[0] * 0.35 + n[0], p[1] + d[1] * 0.35 + n[1], p[0] + d[0] * 0.65 - n[0], p[1] + d[1] * 0.65 - n[1], q[0], q[1]].map(Math.round).join(' '); };
  const head = (at, deg, s) => '<path d="M-' + s + ' -' + s + 'L0 0L-' + s + ' ' + s + '" transform="translate(' + at.join(' ') + ') rotate(' + deg + ')" stroke="' + BLUE + '" stroke-width="7"/>';
  function control(g) {
    const e = {}; g.querySelectorAll('[data-b]').forEach((x) => { e[x.dataset.b] = x; });
    const person = g.querySelector('.person'), inner = BP.of(person), face = root.BodyFace && BodyFace.of(e.face), toy = g.dataset.toy || g.parentNode.closest('[data-toy]')?.dataset.toy;
    const pieces = [...person.querySelectorAll('[data-piece], [data-shade]')].map((x) => [x, x.dataset.piece || x.dataset.shade]), dots = e.lungs ? [...e.lungs.querySelectorAll('circle')] : [];
    const big = e.ghost ? 1.8 : 1;   // (with no window the chest itself has to show it)
    const chestAt = (a) => 'translate(250 400) scale(' + (1 + big * 0.075 * a).toFixed(4) + ' ' + (1 + big * 0.03 * a).toFixed(4) + ') translate(-250 -400)';
    if (e.ghost) e.ghost.setAttribute('d', 'M200 146C176 160 142 160 118 178C96 196 92 226 90 268M300 146C324 160 358 160 382 178C404 196 408 226 410 268');
    function draw(a) {
      const v = on01(a.air || 0), way = a.way || 0;
      inner.set({});
      pieces.forEach(([x, p]) => {
        const s = p.endsWith('R') ? -1 : 1, before = p === 'body' ? chestAt(v) : p === 'head' ? 'translate(0 ' + big * -7 * v + ')' : /Arm|hand/.test(p) ? 'translate(' + big * s * 7 * v + ' ' + big * -6 * v + ')' : '';
        if (before) x.setAttribute('transform', before + ' ' + (x.getAttribute('transform') || ''));
      });
      e.face.setAttribute('transform', 'translate(0 ' + (big * -7 * v).toFixed(2) + ')');
      if (face) { const open = a.mouth || 0, shut = a.eyes || 0; e.face.setAttribute('display', open || shut ? '' : 'none'); if (open || shut) face.set({ mouth: open, eyes: shut }); }
      if (e.chest) {
        e.chest.setAttribute('transform', chestAt(v));
        const w = lerp(88, 128, v), h = lerp(108, 146, v);
        e.lungs.setAttribute('transform', 'translate(' + (250 - w / 2).toFixed(1) + ' 197) scale(' + (w / 100).toFixed(4) + ' ' + (h / 110.4).toFixed(4) + ')');
        dots.forEach((d, i) => d.setAttribute('opacity', (0.85 * on01(v * (dots.length + 1) - i)).toFixed(2)));
      }
      const k = Math.min(1, Math.abs(way)), hole = a.mouth > 0.4 || toy ? MOUTH : NOSE, by = -7 * v, run = (way > 0 ? -1 : -1) * v * 220;
      if (k < 0.02) e.stream.innerHTML = '';
      else {
        const p = [hole[0] + 12, hole[1] + by], far = toy ? null : [[372, 40], [392, 92], [376, 142]];
        const dash = (d, wd, c, o) => '<path d="' + d + '" stroke="' + c + '" stroke-width="' + wd + '" stroke-dasharray="26 20" stroke-dashoffset="' + run.toFixed(1) + '" opacity="' + o + '"/>';
        // (in: the lines run to the nose; out: away from it. The dashes move with the air itself)
        const outside = far ? far.map((q, i) => dash(swirl(q, p, [0.16, -0.12, -0.16][i]), 7, i === 1 ? BLUE : PALE, 1)).join('') + (way > 0 ? head([p[0] + 8, p[1] - 2], 172, 11) : head([far[1][0] + 8, far[1][1]], -6, 11)) : '';
        const inside = dash('M' + hole[0] + ' ' + (hole[1] + by + 8) + 'C250 150 250 175 250 224', 8, BLUE, 0.55);
        e.stream.innerHTML = outside + inside; e.stream.setAttribute('opacity', k.toFixed(2));
      }
      if (toy) {
        const t = on01(a.toy || 0);
        if (toy === 'balloon') {
          if (!e.toy.firstChild) e.toy.innerHTML = '<g>' + cutAt('balloon', -50, -128, 100) + '</g>';
          e.toy.firstChild.setAttribute('transform', 'translate(262 ' + (125 + by) + ') rotate(90) scale(' + lerp(0.34, 1.05, t).toFixed(3) + ')');
        } else {
          if (!e.toy.firstChild) { const id = 'bub' + ++count; e.toy.innerHTML = '<clipPath id="' + id + 'a"><path d="M74 150a54 72 14 1 1 108 26q-14 46-42 50L70 419H0V390L84 226Q70 200 74 150Z"/></clipPath><clipPath id="' + id + 'b"><circle cx="280" cy="132" r="133"/></clipPath><g><g clip-path="url(#' + id + 'b)">' + cutAt('bubble', 0, 0, 407) + '</g></g><g clip-path="url(#' + id + 'a)">' + cutAt('bubble', 0, 0, 407) + '</g>'; }
          const s = lerp(0.12, 1, t), kids = e.toy.children, base = 'translate(' + (268 - 128 * 0.34) + ' ' + (124 + by - 160 * 0.34) + ') scale(.34)';
          e.toy.setAttribute('transform', base); kids[2].setAttribute('transform', 'translate(150 150) scale(' + s.toFixed(3) + ') translate(-150 -150)'); kids[2].setAttribute('opacity', on01(t * 6).toFixed(2));
        }
      }
    }
    const C = BP.numbers(g, draw, MOVES, { PULLS, point: () => along(C.a.air || 0) });
    if (g.dataset.auto) (async () => { await new Promise((r) => setTimeout(r, 700)); while (g.isConnected && await C.play(g.dataset.auto)) if (BP.lessMotion()) break; })();
    return C;
  }

  const front = A.hits('front'), P = (list) => [{ p: list }];
  const LUNGS = P([[208, 222], [240, 214], [260, 214], [292, 222], [312, 280], [308, 336], [192, 336], [188, 280]]);
  const hits = { nose: [{ c: [250, 104], r: 13 }], ear: [{ c: [194, 92], r: 15 }, { c: [306, 92], r: 15 }], mouth: [{ c: [250, 127], r: 13 }], lungs: LUNGS, tummy: P([[204, 372], [296, 372], [300, 424], [200, 424]]), foot: front.foot };
  const anchors = { head: [288, 40], nose: [250, 104], ear: [306, 92], mouth: [250, 127], lungs: [280, 285], tummy: [250, 398], foot: A.anchor('front', 'foot') };
  const box = [70, 0, 360, 445], view = (name, set, o, b) => A.addView(name, { box: b || box, hits, anchors, draw: () => (o && o.toy ? '<g data-toy="' + o.toy + '" data-bright="' + (o.toy === 'bubble' ? '225 95 90 115' : '262 95 75 75') + '">' : '<g>') + drawing(set, o) + '</g>' });
  view('breathe', {}); view('breatheNow', { air: 0.35, way: 1 }); view('breatheAll', {}, null, A.box('front'));
  view('chestSinks', {}, { shut: true, ghost: true, auto: 'sink' });
  view('blowBubble', {}, { toy: 'bubble' }, [70, 0, 400, 445]); view('blowBalloon', {}, { toy: 'balloon' }, [70, 0, 400, 445]);
  A.addWhere('breathe', [250, 250], 92);

  // asleep: only the chest goes up and down
  const S = CUT.asleep;
  if (S) {
    A.addView('asleepBreath', { box: [0, 0, 640, 330], draw: () => '<g class="sleeper" data-set="{}"><rect x="12" y="20" width="616" height="290" rx="26" fill="#5F7384"/>' + cutAt('moon', 500, 44, 78) + [[80, 70], [190, 50], [300, 84], [410, 58]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3.5" fill="#F3E7C6"/>').join('') +
      '<rect x="44" y="236" width="552" height="34" rx="12" fill="#EDE3CF"/><rect x="60" y="270" width="20" height="30" fill="#C9A97E"/><rect x="560" y="270" width="20" height="30" fill="#C9A97E"/><g data-z="still">' + cutAt('asleep', 62, 138, 516) + '</g><clipPath id="sleepChest"><rect x="182" y="120" width="150" height="130"/></clipPath><g clip-path="url(#sleepChest)"><g data-z="chest">' + cutAt('asleep', 62, 138, 516) + '</g></g><g data-z="air" fill="none" stroke="#BFE0EC" stroke-width="7" stroke-linecap="round" stroke-dasharray="20 16"></g></g>' });
  }
  const sleeper = (g) => {
    const e = {}; g.querySelectorAll('[data-z]').forEach((x) => { e[x.dataset.z] = x; });
    const C = BP.numbers(g, (a) => {
      const v = a.air || 0; e.chest.setAttribute('transform', 'translate(0 238) scale(1 ' + (1 + 0.13 * v).toFixed(4) + ') translate(0 -238)');
      e.air.setAttribute('opacity', Math.abs(a.way || 0).toFixed(2)); e.air.setAttribute('stroke-dashoffset', (-v * 140).toFixed(1));
      if (!e.air.firstChild) e.air.innerHTML = '<path d="M118 60C96 84 142 96 126 134"/><path d="M160 70C146 92 172 106 140 138"/>';
    }, { sleep: () => [[{ air: 1 }, 1700], [{ air: 0 }, 1900], [{ air: 0 }, 500]], sleepAir: () => [[{ way: 1 }, 250], [{ air: 1 }, 1500], [{ air: 0 }, 1600], [{ way: 0 }, 300]] });
    (async () => { await new Promise((r) => setTimeout(r, 900)); while (g.isConnected && await C.play('sleep')) if (BP.lessMotion()) break; })();
    return C;
  };

  const M = A.props = A.props || {};
  const arrow = (x, y, deg, l) => '<path d="M0 0H' + l + 'M' + (l - 15) + ' -14L' + l + ' 0L' + (l - 15) + ' 14" transform="translate(' + x + ' ' + y + ') rotate(' + deg + ')" fill="none" stroke="' + BLUE + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>';
  M['lungs-big'] = [260, 200, cutAt('lungs', 55, 12, 150) + arrow(46, 120, 180, 40) + arrow(214, 120, 0, 40)];
  M['lungs-small'] = [260, 200, cutAt('lungs', 86, 48, 88) + arrow(20, 120, 0, 52) + arrow(240, 120, 180, 52)];
  const faceCard = (way) => [260, 200, '<svg x="10" y="6" width="150" height="190" viewBox="184 4 132 166">' + BP.svg('body') + '</svg>' + (way > 0 ? arrow(246, 124, 180, 118) : arrow(130, 124, 0, 118))];
  M['air-in'] = faceCard(1); M['air-out'] = faceCard(-1);
  M['all-day'] = [260, 200, cutAt('sun', 6, 38, 124) + cutAt('moon', 142, 46, 108)];

  BP.more.push((el) => {
    const find = (c) => el && el.querySelector && (el.matches(c) ? el : el.querySelector(c));
    let g = find('.breather'); if (g) return g.bodyBreath || (g.bodyBreath = control(g));
    g = find('.sleeper'); return g ? g.bodySleep || (g.bodySleep = sleeper(g)) : null;
  });
})(window);
