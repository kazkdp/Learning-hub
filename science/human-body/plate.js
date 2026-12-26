/* My Body – enough of each food (plate.js), for the Year 3 lesson with that name. The tools are moving.js.
     'plateJars'    a plate and three jars that stand for what food does in me: energy, grow, keep well. A food's number (pasta, beans …)
                    is 0 in its place at the side and 1 on the plate; the jar it fills follows from it. No number: it is not there.
                    'lunchJars' is the same with a lunchbox
     'plateGroups'  well, energy, grow, milk (0 to 1): how much of each kind, as four parts of one plate
   BodyPlate.JOB says which jar each food fills. No food is ever good or bad here (plan/HOW-LESSONS-RUN.md), and nothing is about how much
   anybody eats. */
(function (root) {
  'use strict';
  const A = root.BodyArt, BP = root.BodyPerson, M = root.BodyMoving, C = root.BodyCutouts || {};
  if (!A || !BP || !M || !C.jars || !C.lunchbox) return;
  const { on01, lerp, tall, pic, mid, see, put, named, wrap, add, stay, ready } = M, N = BP.numbers, lit = (h) => '<g data-bright="all">' + h + '</g>';
  const JOB = { pasta: 'energy', bread: 'energy', rice: 'energy', potato: 'energy', egg: 'grow', beans: 'grow', 'fish-food': 'grow', chicken: 'grow', cheese: 'grow', carrot: 'well', orange: 'well', broccoli: 'well', strawberry: 'well' };
  const JARS = [['energy', 'energy', '#E9B44C'], ['grow', 'grow', '#C9744F'], ['well', 'keep well', '#8FAE62']], JX = [600, 752, 904], JY = 190, JW = 138, JH = tall('jars', JW);
  const ON = { plate: { energy: [220, 300], grow: [356, 270], well: [296, 410] }, box: { energy: [212, 402], grow: [368, 402], well: [292, 418] } }, WAIT = [96, 560], foods = Object.keys(JOB);
  function jars(set, box) {
    const id = M.id('jar');
    return wrap('plate-jars', set, (box ? pic('lunchbox', 90, 90, 400) : mid('plate', 290, 340, 440)) + foods.map((n) => '<g data-m="' + n + '">' + (set[n] == null && n !== 'pasta' && n !== 'beans' && n !== 'carrot' && !set.all ? '' : mid(n, 0, 0, 100)) + '</g>').join('') +
      JARS.map(([n, word, c], i) => mid('jars', JX[i], JY + JH / 2, JW) + '<clipPath id="' + id + n + '"><path d="M' + (JX[i] - 56) + ' ' + (JY + 46) + 'h112v' + (JH - 70) + 'q0 16 -18 16h-76q-18 0 -18 -16z"/></clipPath><g opacity=".78" clip-path="url(#' + id + n + ')"><rect data-m="fill-' + n + '" x="' + (JX[i] - 60) + '" width="120" height="' + JH + '" fill="' + c + '"/><path data-m="top-' + n + '" d="M-60 0Q-30 -9 0 0T60 0" fill="none" stroke="#FFF6E0" stroke-opacity=".7" stroke-width="5"/></g>' +
        '<rect x="' + (JX[i] - 68) + '" y="' + (JY + JH + 14) + '" width="136" height="46" rx="8" fill="#F4E6C6" stroke="#D9C08F" stroke-width="2"/><text x="' + JX[i] + '" y="' + (JY + JH + 46) + '" text-anchor="middle" font-family="Lexend, sans-serif" font-size="25" font-weight="600" fill="#4A3B28">' + word + '</text>').join(''), box ? ' data-box="1"' : '');
  }
  add('plate-jars', (g) => {
    const e = named(g), place = ON[g.dataset.box ? 'box' : 'plate'], w = g.dataset.box ? 100 : 150;
    // (a second food for the same jar lies beside the first)
    const at = (n, v) => { const q = place[JOB[n]]; return [lerp(WAIT[0], q[0], v), lerp(WAIT[1], q[1], v) - 50 * Math.sin(Math.PI * on01(v))]; };
    const adds = (n) => ({ from: 0, to: 1, goal: 0.8, at: (v) => at(n, v), hang: [1.2, n === 'carrot' ? 1 : 0.2], set: (v) => ({ [n]: v }), after: (K) => { K.base = Object.assign({}, K.base, { [n]: 1, ['j' + JOB[n]]: 1 }); return K.to({ [n]: 1 }, 200).then((ok) => { if (root.BodyFeel) BodyFeel.snap(); return ok && K.to({ ['j' + JOB[n]]: 1 }, 1000); }); } });
    const moves = {}, PULLS = {};
    foods.forEach((n) => {
      moves['add-' + n] = (still, K) => { const j = 'j' + JOB[n]; if (!e[n].firstChild) e[n].innerHTML = mid(n, 0, 0, 100); K.base = Object.assign({}, K.base, { [n]: 1, [j]: 1 }); return stay([[{ [n]: K.a[n] || 0 }, 10], [{ [n]: 1 }, 700], [{ [j]: 1 }, 900]]); };
      moves['wait-' + n] = () => stay([[{ [n]: 0, [n + 'In']: 0 }, 10], [{ [n + 'In']: 1 }, 500]]); PULLS['add-' + n] = adds(n);
    });
    return N(g, (a) => {
      foods.forEach((n) => { const v = a[n]; if (v == null) { see(e[n], 0); return; } const p = at(n, v); put(e[n], p[0], p[1], lerp(1.3, w / 100, v)); see(e[n], a[n + 'In'] == null ? 1 : a[n + 'In']); });
      JARS.forEach(([n], i) => { const v = on01(a['j' + n]), y = JY + JH - 14 - (JH - 84) * v; e['fill-' + n].setAttribute('y', y); see(e['fill-' + n], v * 20); put(e['top-' + n], JX[i], y); see(e['top-' + n], v * 20); });
    }, moves, { point: () => [290, 300], PULLS, full: (j) => (g.bodyMoving.a['j' + j] || 0) > 0 });
  });
  const B = [0, 0, 1000, 640], CLOSE = [62, 84, 918, 520], jarView = (n, set, box) => { const s = Object.assign({}, set); foods.forEach((f) => { if (set[f]) s['j' + JOB[f]] = 1; }); A.addView(n, { box: n === 'plateJars' ? B : CLOSE, hits: {}, anchors: { head: [60, 40] }, draw: () => lit(ready(jars(s, box))) }); };
  jarView('plateJars', {}); jarView('plateEmpty', {}); jarView('noGrow', { pasta: 1, carrot: 1 }); jarView('noEnergy', { beans: 1, carrot: 1 }); jarView('noWell', { pasta: 1, 'fish-food': 1 }); jarView('lunchJars', { bread: 1, strawberry: 1 }, true);

  // one plate in four parts: the biggest two are fruit and vegetables, and bread, rice, potatoes and pasta
  const GROUPS = { well: [['carrot', 172, 190, 118], ['broccoli', 254, 138, 116], ['orange', 160, 300, 112], ['strawberry', 252, 256, 84]], energy: [['bread', 430, 158, 118], ['rice', 470, 262, 118], ['potato', 372, 238, 104], ['pasta', 440, 360, 118]], grow: [['fish-food', 256, 434, 124], ['beans', 196, 392, 90], ['egg', 306, 366, 74]], milk: [['milk', 372, 452, 66], ['cheese', 434, 456, 74]] };
  add('plate-groups', (g) => {
    const e = named(g), show = (n) => () => stay([[{ [n]: 1 }, 900]]);
    return N(g, (a) => Object.keys(GROUPS).forEach((n) => see(e[n], a[n])), { well: show('well'), energy: show('energy'), grow: show('grow'), milk: show('milk') }, { point: () => [310, 300] });
  });
  const groups = (set) => wrap('plate-groups', set, mid('plate', 310, 310, 610) + '<path d="M316 66V318L118 392M316 318L352 540M352 540" fill="none" stroke="#D9C7A6" stroke-width="5" stroke-linecap="round"/>' + Object.entries(GROUPS).map(([n, L]) => '<g data-m="' + n + '">' + L.map(([f, x, y, w]) => mid(f, x, y, w)).join('') + '</g>').join(''));
  A.addView('plateGroups', { box: [0, -10, 620, 640], hits: {}, anchors: { head: [310, 0] }, draw: () => lit(ready(groups({}))) });
  A.addView('plateFull', { box: [0, -10, 620, 640], hits: {}, anchors: { head: [310, 0] }, draw: () => lit(ready(groups({ well: 1, energy: 1, grow: 1, milk: 1 }))) });
  root.BodyPlate = { JOB, JARS: JARS.map((j) => j[0]) };
})(window);
