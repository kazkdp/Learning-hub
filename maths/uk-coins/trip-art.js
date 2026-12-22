/* UK Coins & Shopping – the shopping trip's paper pictures (window.TripArt): more things to buy, the shops, the basket,
   the shop counter and the kitchen. Flat paper shapes in the same style as art.js. */
(function () {
  'use strict';
  const A = window.CoinArt, { P, L } = A;
  const C = (x, y, r, f, m) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${m || ''}/>`;
  const R = (x, y, w, h, f, r, m) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" fill="${f}" ${m || ''}/>`;
  A.add({
    eggs: [22, 40, 60, 78].map((x, i) => `<ellipse cx="${x}" cy="${46 - (i % 2) * 2}" rx="12" ry="17" fill="${i % 2 ? '#e2b78c' : '#efcfa8'}"/>`).join('') + P('M8 48 H92 L87 80 a5 5 0 0 1 -5 4 H18 a5 5 0 0 1 -5 -4Z', '#9fb0a4') + P('M8 48 H92 L90.5 58 H9.5Z', '#8a9c90') + R(30, 63, 40, 14, '#fbf4e4', 3) + L('M37 70 H63', '#8a7a62', 2.4),
    cheese: P('M10 58 L70 24 C82 30 90 42 90 58Z', '#f6d671') + P('M10 58 H90 V82 H10Z', '#eebf45') + C(30, 71, 6, '#d9a530') + C(56, 67, 4.5, '#d9a530') + C(74, 74, 5.5, '#d9a530') + C(62, 45, 5, '#e2b440') + C(44, 51, 3.4, '#e2b440'),
    carrot: [[34, -14], [50, 0], [66, 14]].map(([x, a]) => `<g transform="rotate(${a} ${x} 34)">` + P(`M${x - 9} 36 C${x - 9} 30 ${x + 9} 30 ${x + 9} 36 L${x + 2} 88 C${x + 1} 92 ${x - 1} 92 ${x - 2} 88Z`, '#e58a3a') + L(`M${x - 6} 48 H${x} M${x + 1} 60 H${x + 5} M${x - 4} 70 H${x}`, '#c76f25', 2.2) + P(`M${x} 33 C${x - 12} 26 ${x - 10} 12 ${x - 6} 8 C${x - 2} 14 ${x - 1} 18 ${x} 22 C${x + 1} 16 ${x + 3} 10 ${x + 8} 8 C${x + 12} 16 ${x + 10} 28 ${x} 33Z`, '#6d9b54') + '</g>').join(''),
    cereal: R(20, 10, 60, 80, '#4e7fb0', 3) + R(20, 10, 11, 80, '#3d6892', 3) + P('M38 20 H74 V34 H38Z', '#fbf4e4') + L('M44 27 H68', '#c9443c', 4) + P('M36 60 H76 C76 76 68 82 56 82 C44 82 36 76 36 60Z', '#fbf4e4') + [[46, 57], [55, 54], [64, 57], [51, 62], [60, 62]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="none" stroke="#d99a3d" stroke-width="3.6"/>`).join(''),
    soap: R(12, 42, 76, 40, '#8cb7a4', 12) + R(18, 38, 70, 36, '#a9d0be', 12) + `<ellipse cx="53" cy="56" rx="21" ry="10" fill="none" stroke="#7fa896" stroke-width="3"/>` + C(30, 24, 9, '#dcebf0') + C(47, 15, 6, '#dcebf0') + C(62, 27, 7, '#dcebf0') + C(27, 21, 2.6, '#fff') + C(60, 24.5, 2, '#fff'),
    bun: P('M10 62 C10 36 30 26 50 26 C70 26 90 36 90 62 C90 72 82 78 70 78 H30 C18 78 10 72 10 62Z', '#c98a45') + P('M16 56 C18 38 34 31 50 31 C66 31 82 38 84 56 C70 50 30 50 16 56Z', '#dfa65f') + [[36, 40], [50, 36], [64, 41], [44, 46], [58, 46]].map((p) => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="3.2" ry="2" fill="#f6e6c4" transform="rotate(${p[0] * 3} ${p[0]} ${p[1]})"/>`).join(''),
    doughnut: C(50, 52, 36, '#d29a57') + P('M15 50 C14 28 32 16 50 16 C70 16 87 30 86 50 C86 60 80 58 76 63 C72 69 66 62 60 67 C54 73 48 66 42 68 C36 71 32 62 26 63 C19 64 15 58 15 50Z', '#e08fa3') + C(50, 50, 12, '#fffdf8') + C(50, 50, 12, '#b98047', 'fill-opacity=".35"') + [[30, 36, '#fff6dc', 30], [44, 27, '#5f93b8', 80], [62, 29, '#f0c24e', 20], [73, 42, '#fff6dc', 100], [28, 52, '#6d9b54', 60], [72, 55, '#5f93b8', 10]].map((p) => `<rect x="${p[0] - 4.5}" y="${p[1] - 1.7}" width="9" height="3.4" rx="1.7" fill="${p[2]}" transform="rotate(${p[3]} ${p[0]} ${p[1]})"/>`).join(''),
    cake: P('M14 50 H86 V82 a4 4 0 0 1 -4 4 H18 a4 4 0 0 1 -4 -4Z', '#e7c58d') + R(14, 64, 72, 7, '#c9566f') + P('M14 50 C14 40 22 36 50 36 C78 36 86 40 86 50 V56 C82 62 77 62 74 56 C70 64 62 64 59 56 C55 63 47 63 44 56 C40 64 32 64 29 56 C25 62 18 62 14 56Z', '#fbf1e2') + R(47, 16, 6, 21, '#5f93b8', 2) + P('M50 4 C55 10 54 15 50 16 C46 15 45 10 50 4Z', '#f0a63c') + C(28, 43, 4, '#c9443c') + C(72, 43, 4, '#c9443c'),
    pie: P('M12 56 H88 L80 80 a5 5 0 0 1 -5 4 H25 a5 5 0 0 1 -5 -4Z', '#b9c0c6') + P('M8 56 C8 36 28 26 50 26 C72 26 92 36 92 56 C88 62 82 62 79 56 C75 62 69 62 65 56 C61 62 55 62 50 56 C45 62 39 62 35 56 C31 62 25 62 21 56 C18 62 12 62 8 56Z', '#dba35c') + L('M50 34 V46 M38 37 L42 47 M62 37 L58 47', '#a8702f', 3.4) + L('M44 18 C40 13 48 11 44 5 M57 18 C53 13 61 11 57 5', '#cfc4ae', 2.6),
    train: R(38, 34, 34, 30, '#c9503f', 4) + R(16, 24, 26, 42, '#3f7f76', 4) + R(21, 30, 16, 14, '#d5e8ee', 2) + R(56, 18, 9, 17, '#33363c', 2) + R(52, 14, 17, 6, '#33363c', 3) + P('M72 40 C84 42 86 54 84 64 H72Z', '#e6b13a') + R(12, 62, 76, 8, '#33363c', 3) + C(27, 75, 11, '#33363c') + C(27, 75, 5, '#cfd3d6') + C(54, 77, 9, '#33363c') + C(54, 77, 4, '#cfd3d6') + C(75, 77, 9, '#33363c') + C(75, 77, 4, '#cfd3d6'),
    blocks: R(10, 52, 36, 36, '#4e7fb0', 4) + R(52, 52, 36, 36, '#e6b13a', 4) + R(31, 14, 36, 36, '#c9503f', 4) + [[28, 78, 'B'], [70, 78, 'C'], [49, 40, 'A']].map((p) => `<text x="${p[0]}" y="${p[1]}" text-anchor="middle" font-size="24" font-weight="700" font-family="Lexend, sans-serif" fill="#fffdf8">${p[2]}</text>`).join('')
  });

  const svg = (vb, cls, body) => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  const LOOK = {
    corner: { wall: '#7FA08C', dark: '#64856F', a: '#C9584A', door: '#4F6F5C', show: ['milk', 'bread', 'banana'] },
    bakery: { wall: '#E3B778', dark: '#C79657', a: '#8A5A3C', door: '#8A5A3C', show: ['cake', 'bun', 'doughnut'] },
    mine: { wall: '#B98FA6', dark: '#96708A', a: '#6B8F7B', door: '#6B4F73', show: ['apple', 'milk', 'book'] },
    toys: { wall: '#7C9CC0', dark: '#5E7FA4', a: '#E0A93A', door: '#3F608A', show: ['train', 'ball', 'blocks'] }
  };
  /* A striped awning with a scalloped edge */
  const awning = (c) => svg('0 0 240 58', 'awning', Array(8).fill(0).map((_, i) => P(`M${i * 30} 0 H${i * 30 + 30} V40 A15 15 0 0 1 ${i * 30} 40Z`, i % 2 ? '#FBF4E4' : c)).join('') + '<rect width="240" height="9" fill="#000" opacity=".1"/>');
  const shopfront = (id, name) => { const k = LOOK[id]; return `<span class="front" style="--wall:${k.wall};--dark:${k.dark};--door:${k.door}"><span class="fsign">${name}</span>${awning(k.a)}<span class="fwin">${k.show.map((g) => A.thing(g)).join('')}</span><span class="fdoor"><i></i></span></span>`; };

  /* Woven basket: the back edge, then what is in it, then the front */
  const basket = (things) => `<span class="basket">${svg('0 0 240 170', 'bk-back', L('M44 74 C44 -14 196 -14 196 74', '#8a5f35', 11) + L('M44 74 C44 -14 196 -14 196 74', '#a9764a', 6) + `<ellipse cx="120" cy="80" rx="104" ry="20" fill="#7e532f"/>`)}<span class="bk-in">${things}</span>${svg('0 0 240 170', 'bk-front',
    P('M14 80 C14 96 226 96 226 80 L208 156 a10 10 0 0 1 -10 8 H42 a10 10 0 0 1 -10 -8Z', '#bd8a55') + [0, 1, 2].map((r) => Array(10).fill(0).map((_, i) => R(26 + i * 19 + (r % 2 ? 9 : 0), 101 + r * 19, 15, 13, i % 2 ? '#a9764a' : '#cfa069', 4)).join('')).join('') + P('M10 76 C30 100 210 100 230 76 C232 84 230 90 226 93 C206 108 34 108 14 93 C10 90 8 84 10 76Z', '#a9764a'))}</span>`;

  /* The shop's counter, with the till on it */
  const counter = (price, things) => `<div class="shopside"><div class="wallshelf"></div><div class="onit">${things}</div><div class="tillbox">${A.pic('till', 'triptill')}<b>${price}</b></div><div class="desk"></div></div>`;

  /* The kitchen: three places to put things away. Each one has a spot for up to three things (filled by trip.js). */
  const PLACES = {
    fridge: ['Fridge', svg('0 0 150 250', 'place', R(6, 4, 138, 240, '#C6D6D6', 12) + R(14, 12, 122, 222, '#F4F8F6', 7) + ['76', '142'].map((y) => R(14, y, 122, 7, '#C6D6D6')).join('') + R(20, 186, 110, 42, '#DCE8E6', 6) + L('M60 206 H90', '#A9BDBC', 5) + R(14, 244, 20, 6, '#7F929B', 2) + R(116, 244, 20, 6, '#7F929B', 2))],
    cupboard: ['Cupboard', svg('0 0 170 250', 'place', R(4, 30, 162, 214, '#B98650', 8) + R(14, 40, 142, 194, '#8F6236', 4) + R(14, 100, 142, 9, '#C99762') + R(14, 168, 142, 9, '#C99762') + P('M4 30 H166 L160 20 H10Z', '#CFA069'))],
    toybox: ['Toy box', svg('0 0 180 250', 'place', P('M10 118 H170 L162 70 a8 8 0 0 0 -8 -6 H26 a8 8 0 0 0 -8 6Z', '#4E7FB0') + R(20, 78, 140, 40, '#2F567D', 4) + R(8, 116, 164, 128, '#5F93B8', 9) + R(8, 116, 164, 14, '#7BABCB', 6) + P('M90 150 L97 170 L118 171 L101 184 L107 204 L90 192 L73 204 L79 184 L62 171 L83 170Z', '#F0C24E'))]
  };
  const place = (id) => `<button type="button" class="homeplace ${id}" data-act="put" data-v="${id}" data-drop aria-label="${PLACES[id][0]}">${PLACES[id][1]}<span class="inplace"></span><em>${PLACES[id][0]}</em></button>`;

  /* The little plan at the top: one paper picture for each part of the trip */
  const PLAN = {
    shop: ['Shop', svg('0 0 60 60', '', R(8, 22, 44, 32, '#7FA08C', 2) + [0, 1, 2, 3].map((i) => P(`M${6 + i * 12} 12 H${18 + i * 12} V24 A6 6 0 0 1 ${6 + i * 12} 24Z`, i % 2 ? '#FBF4E4' : '#C9584A')).join('') + R(14, 34, 15, 13, '#F4F8F6', 1) + R(35, 34, 11, 20, '#4F6F5C', 1))],
    find: ['Find', svg('0 0 60 60', '', L('M14 28 C14 2 46 2 46 28', '#8a5f35', 4) + P('M6 26 H54 L49 52 a3 3 0 0 1 -3 2 H14 a3 3 0 0 1 -3 -2Z', '#bd8a55') + R(4, 24, 52, 7, '#8a5f35', 3) + L('M20 36 V48 M30 36 V48 M40 36 V48', '#8a5f35', 3))],
    add: ['Add', svg('0 0 60 60', '', R(12, 5, 36, 50, '#35607A', 6) + R(17, 10, 26, 11, '#D9E3CF', 2) + [0, 1, 2].map((y) => [0, 1, 2].map((x) => R(17 + x * 9.5, 26 + y * 9, 7, 6.5, x === 2 ? '#E2A15A' : '#F4E8D0', 1.5)).join('')).join(''))],
    enough: ['Enough?', A.pic('purse')],
    pay: ['Pay', A.pic('till')],
    take: ['Take', A.bag],
    home: ['Home', svg('0 0 60 60', '', P('M5 30 L30 7 L55 30Z', '#C9584A') + R(12, 28, 36, 26, '#EFD9AE', 1) + R(25, 36, 11, 18, '#4E7FB0', 1) + R(39, 34, 6, 7, '#D5E8EE'))]
  };
  const strip = (parts, now) => parts.map((p, i) => `<li class="${i < now ? 'is-done' : i === now ? 'is-now' : ''}" ${i === now ? 'aria-current="step"' : ''}><span class="pic">${PLAN[p][1]}</span><b>${PLAN[p][0]}</b></li>`).join('');

  window.TripArt = { shopfront, basket, counter, place, strip, svg, R, C };
})();
