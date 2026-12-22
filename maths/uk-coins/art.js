/* UK Coins & Shopping – the pictures (window.CoinArt).
   Coins: our own drawings, made like real struck metal by make-coins/render.py (uk-coins/coins/*.webp):
     <value>n number side · <value>w words side (1p–50p) · <value>h head side.
     The Royal Mint does not normally let its coin designs or photos be used in something that is sold, so none are used here.
   Notes, things to buy and shop furniture: paper cut-outs in SVG, drawn here. */
(function () {
  'use strict';
  const CD = window.CoinsData;
  const BASE = 'uk-coins/coins/';

  /* A coin at its real size compared with the others: --mm (px for one millimetre) is set by the page. */
  function coin(v, face, cls) {
    if (v >= 500) return note(v, cls);
    const c = CD.coinByValue(v);
    return `<img class="coin ${cls || ''}" src="${BASE}${v}${face || 'n'}.webp" alt="${face && face !== 'n' ? 'a coin' : c.label + ' coin'}" draggable="false" style="--d:${c.mm}">`;
  }

  const NOTE = { 500: ['#8fc7c9', '#4b8f95', '#dff0ef'], 1000: ['#eeb27c', '#b8682c', '#fbead9'], 2000: ['#b9a3d3', '#71569a', '#ece4f5'], 5000: ['#e29a95', '#a8443f', '#f9e2e0'] };
  function note(v, cls) {
    const c = CD.coinByValue(v), [a, b, l] = NOTE[v], n = c.label.slice(1);
    return `<svg class="note ${cls || ''}" viewBox="0 0 260 134" role="img" aria-label="${c.label} note" style="--d:${c.mm}">
      <rect x="1" y="1" width="258" height="132" rx="7" fill="#fdfbf6"/><rect x="5" y="5" width="250" height="124" rx="5" fill="${l}"/>
      <path d="M5 98 C60 70 110 124 170 92 S238 74 255 84 V124 a5 5 0 0 1-5 5 H10 a5 5 0 0 1-5-5Z" fill="${a}" opacity=".75"/>
      <path d="M5 42 C50 20 92 58 150 34 S230 20 255 32 V10 a5 5 0 0 0-5-5 H10 a5 5 0 0 0-5 5Z" fill="${a}" opacity=".55"/>
      <g fill="none" stroke="${b}" stroke-width=".8" opacity=".45">${[0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="196" cy="68" rx="${16 + i * 7}" ry="${38 - i * 4}"/>`).join('')}</g>
      <rect x="74" y="16" width="26" height="102" rx="13" fill="#fff" opacity=".72"/><path d="M87 26 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1Z" fill="${b}" opacity=".5"/>
      <g transform="translate(196 70)"><circle r="33" fill="${a}"/><path d="M-22 26 C-20 6 -8 6 -6 0 C-18 -10 -14 -28 2 -28 C16 -28 18 -14 14 -4 C14 4 8 6 8 8 C20 10 24 18 24 24 A33 33 0 0 1 -22 26Z" fill="${b}" opacity=".8"/><path d="M-14 -20 l-3 -13 8 5 6 -9 7 8 8 -6 -1 13Z" fill="${b}"/></g>
      <text x="14" y="44" font-family="Quicksand,sans-serif" font-weight="700" font-size="32" fill="${b}">£${n}</text>
      <text x="${n.length > 1 ? 104 : 112}" y="96" font-family="Quicksand,sans-serif" font-weight="700" font-size="58" fill="${b}">${n}</text></svg>`;
  }

  /* ---------- things to buy: flat paper shapes on a white cut edge ---------- */
  const P = (d, f, x) => `<path d="${d}" fill="${f}" ${x || ''}/>`;
  const L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const T = {
    sticker: P('M50 12 L61 37 L88 40 L68 58 L74 85 L50 71 L26 85 L32 58 L12 40 L39 37Z', '#f0b93f') + P('M50 12 L61 37 L88 40 L68 58 L74 85 L50 71Z', '#e0a52c') + '<circle cx="42" cy="48" r="3.4" fill="#6b4a12"/><circle cx="58" cy="48" r="3.4" fill="#6b4a12"/>' + L('M42 57 Q50 64 58 57', '#6b4a12'),
    marble: '<circle cx="50" cy="52" r="33" fill="#7fb6c9"/>' + P('M24 40 C40 30 58 64 78 60 C74 74 62 84 48 85 C54 70 36 54 20 60 C18 52 20 46 24 40Z', '#2f6f8f') + P('M30 34 C46 28 66 48 82 46 C82 50 82 54 80 58 C62 60 48 36 27 38Z', '#e6efe9') + '<ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".8" transform="rotate(-32 38 34)"/>',
    button: '<circle cx="50" cy="50" r="35" fill="#c96f5a"/><circle cx="50" cy="50" r="26" fill="#d9836d"/>' + [[42, 42], [58, 42], [42, 58], [58, 58]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="4.6" fill="#7c3426"/>`).join('') + L('M42 42 L58 58 M58 42 L42 58', '#f6e8d5', 2.6),
    sweet: P('M30 50 L8 32 L12 50 L8 68Z M70 50 L92 32 L88 50 L92 68Z', '#dd8fa3') + '<ellipse cx="50" cy="50" rx="25" ry="21" fill="#c9566f"/>' + P('M40 31 C34 42 34 58 40 69 L50 71 C43 58 43 42 50 29Z M60 31 C66 42 66 58 60 69 L68 63 C74 54 74 46 68 37Z', '#f3d3da'),
    balloon: P('M50 10 C72 10 80 28 76 44 C72 58 60 66 50 68 C40 66 28 58 24 44 C20 28 28 10 50 10Z', '#d9604c') + P('M45 67 L55 67 L58 74 L42 74Z', '#b84a38') + L('M50 74 C44 80 56 86 50 94', '#8a7a62', 2) + '<ellipse cx="39" cy="28" rx="5" ry="9" fill="#fff" opacity=".45" transform="rotate(20 39 28)"/>',
    rubber: '<g transform="rotate(-24 50 50)">' + '<rect x="14" y="34" width="72" height="32" rx="6" fill="#f3f0ea"/>' + P('M38 34 H80 a6 6 0 0 1 6 6 V60 a6 6 0 0 1 -6 6 H38Z', '#4e7fb0') + '<rect x="38" y="44" width="48" height="6" fill="#fff" opacity=".7"/></g>',
    pencil: '<g transform="rotate(-42 50 50)">' + '<rect x="16" y="41" width="56" height="18" fill="#e6b13a"/><rect x="16" y="47" width="56" height="6" fill="#d2992a"/>' + P('M72 41 L92 50 L72 59Z', '#f0dcb8') + P('M86 47.2 L92 50 L86 52.8Z', '#3a3a42') + '<rect x="8" y="41" width="9" height="18" rx="3" fill="#d9807a"/><rect x="15" y="41" width="5" height="18" fill="#b9c0c6"/></g>',
    apple: P('M50 32 C62 22 86 28 84 54 C82 76 66 90 56 86 C52 84 48 84 44 86 C34 90 18 76 16 54 C14 28 38 22 50 32Z', '#c9443c') + P('M50 32 C62 22 86 28 84 54 C82 76 66 90 56 86 C74 72 76 44 50 32Z', '#b2372f') + L('M50 32 C49 24 51 18 55 13', '#6b4a2c', 4) + P('M55 22 C62 10 76 10 82 14 C78 24 66 28 55 22Z', '#6d9b54'),
    banana: P('M20 24 C24 54 44 74 82 72 C88 72 90 80 82 83 C44 94 10 66 12 28 C12 20 20 18 20 24Z', '#eec64a') + P('M20 24 C24 54 44 74 82 72 C60 66 36 58 27 24Z', '#f7dc7e') + P('M12 28 C11 18 14 12 19 13 C22 16 21 20 20 26Z', '#7a5c2c'),
    cookie: '<circle cx="50" cy="50" r="35" fill="#cf9a5b"/><circle cx="50" cy="50" r="30" fill="#dcab6d"/>' + [[38, 36, 6], [60, 34, 5], [68, 54, 6], [48, 56, 6], [32, 58, 5], [56, 72, 5]].map((c) => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="#5e3a22"/>`).join(''),
    juice: P('M28 26 H72 V88 a3 3 0 0 1 -3 3 H31 a3 3 0 0 1 -3 -3Z', '#e79a3c') + P('M28 26 L36 16 H64 L72 26Z', '#d1842a') + L('M58 20 L62 4 L74 2', '#7ba7bd', 4) + '<circle cx="50" cy="58" r="16" fill="#fff3da"/><circle cx="50" cy="58" r="12" fill="#f0a63c"/>' + L('M50 47 V69 M39 58 H61 M42 50 L58 66 M58 50 L42 66', '#fff3da', 1.8),
    milk: P('M30 36 L38 18 H62 L70 36 V88 a3 3 0 0 1 -3 3 H33 a3 3 0 0 1 -3 -3Z', '#f4f6f7') + P('M30 36 L38 18 H62 L70 36Z', '#5f93b8') + '<rect x="38" y="9" width="24" height="10" rx="2" fill="#4b7ea3"/>' + P('M30 60 C40 52 52 68 70 58 V74 H30Z', '#8cb7d2') + L('M30 36 H70', '#cfd8dc', 2),
    bread: P('M20 46 C10 40 12 22 32 22 H70 C90 22 90 40 80 46 V80 a4 4 0 0 1 -4 4 H24 a4 4 0 0 1 -4 -4Z', '#b97a3e') + P('M27 46 C19 40 20 29 34 29 H67 C81 29 81 40 73 46 V77 H27Z', '#f0d9ae'),
    notebook: '<rect x="22" y="14" width="58" height="74" rx="5" fill="#3f7f76"/><rect x="22" y="14" width="12" height="74" rx="4" fill="#2f655d"/><rect x="42" y="28" width="30" height="18" rx="2" fill="#f7f1e3"/>' + L('M47 34 H67 M47 40 H61', '#8a7a62', 2) + [24, 40, 56, 72].map((y) => L(`M17 ${y} H27`, '#c9ced2', 4)).join(''),
    car: P('M10 62 C10 50 18 48 28 46 L38 30 C40 27 42 26 46 26 H64 C68 26 70 28 72 31 L80 46 C88 48 92 52 92 62 V68 H10Z', '#c9503f') + P('M35 46 L43 33 H53 V46Z M57 33 H64 L71 46 H57Z', '#d5e8ee') + ['30', '72'].map((x) => `<circle cx="${x}" cy="69" r="11" fill="#33363c"/><circle cx="${x}" cy="69" r="5" fill="#cfd3d6"/>`).join('') + '<rect x="86" y="54" width="6" height="6" rx="2" fill="#f5d27a"/>',
    ball: '<circle cx="50" cy="50" r="36" fill="#f5efe2"/>' + P('M50 14 C62 30 62 70 50 86 C38 70 38 30 50 14Z', '#d9604c') + P('M14 50 C16 34 24 24 34 18 C28 38 28 62 34 82 C24 76 16 66 14 50Z', '#4e8aa6') + P('M86 50 C84 34 76 24 66 18 C72 38 72 62 66 82 C76 76 84 66 86 50Z', '#e6b13a') + '<circle cx="50" cy="17" r="5" fill="#fff"/>',
    socks: P('M42 14 H64 V52 C64 58 60 62 54 66 L34 82 C24 88 14 76 22 68 L42 50Z', '#6d9b84') + '<rect x="42" y="14" width="22" height="10" fill="#f5efe2"/>' + P('M42 32 H64 V40 H42Z', '#f5efe2') + P('M22 68 L30 61 C38 64 40 72 36 80 L34 82 C24 88 14 76 22 68Z', '#4c7a64'),
    book: P('M18 20 H72 C78 20 82 24 82 30 V84 H26 C20 84 18 80 18 76Z', '#3e6ea3') + P('M26 76 H82 V84 H26 C21 84 21 76 26 76Z', '#f7f1e3') + P('M50 30 L55 42 L68 43 L58 51 L61 64 L50 57 L39 64 L42 51 L32 43 L45 42Z', '#f0c24e'),
    paints: '<rect x="10" y="26" width="80" height="50" rx="7" fill="#f0ebe0"/><rect x="10" y="26" width="80" height="50" rx="7" fill="none" stroke="#cfc4ae" stroke-width="3"/>' + ['#c9443c', '#e6b13a', '#6d9b54', '#4e7fb0', '#8a68a8', '#33363c'].map((c, i) => `<circle cx="${26 + (i % 3) * 24}" cy="${41 + Math.floor(i / 3) * 21}" r="8" fill="${c}"/>`).join(''),
    kite: P('M50 6 L80 38 L50 76 L20 38Z', '#d9604c') + P('M50 6 L80 38 H50Z', '#e6b13a') + P('M50 76 L20 38 H50Z', '#4e8aa6') + L('M50 76 C42 82 60 86 50 95', '#8a7a62', 2) + P('M42 84 L50 86 L43 91Z M58 86 L50 88 L58 94Z', '#6d9b54'),
    teddy: '<circle cx="30" cy="22" r="10" fill="#a9743f"/><circle cx="70" cy="22" r="10" fill="#a9743f"/><ellipse cx="50" cy="70" rx="25" ry="22" fill="#b98249"/><ellipse cx="50" cy="72" rx="14" ry="14" fill="#e3c08f"/><circle cx="24" cy="62" r="9" fill="#a9743f"/><circle cx="76" cy="62" r="9" fill="#a9743f"/><circle cx="34" cy="90" r="8" fill="#a9743f"/><circle cx="66" cy="90" r="8" fill="#a9743f"/><circle cx="50" cy="36" r="24" fill="#b98249"/><ellipse cx="50" cy="44" rx="11" ry="9" fill="#e3c08f"/><circle cx="41" cy="33" r="3" fill="#2f2620"/><circle cx="59" cy="33" r="3" fill="#2f2620"/><ellipse cx="50" cy="40" rx="4" ry="3" fill="#2f2620"/>' + L('M50 43 V46 M45 48 Q50 51 55 48', '#2f2620', 2),
    headphones: L('M20 58 C16 4 84 4 80 58', '#33363c', 8) + '<rect x="12" y="50" width="18" height="32" rx="8" fill="#4e7fb0"/><rect x="70" y="50" width="18" height="32" rx="8" fill="#4e7fb0"/><rect x="26" y="52" width="8" height="28" rx="4" fill="#33363c"/><rect x="66" y="52" width="8" height="28" rx="4" fill="#33363c"/>'
  };
  let uid = 0;
  function thing(id, cls) {
    const g = T[id] || T.apple, n = 'cut' + (++uid);
    return `<svg class="thing ${cls || ''}" viewBox="-6 -6 112 112" aria-hidden="true"><defs><filter id="${n}" x="-15%" y="-15%" width="130%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="3.4" result="d"/><feFlood flood-color="#fffdf8"/><feComposite in2="d" operator="in" result="e"/><feMerge><feMergeNode in="e"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#${n})">${g}</g></svg>`;
  }

  /* The price tag: card with a string hole. part = 'pounds' | 'pence' rings that part. */
  function tag(p, o) {
    o = o || {};
    let t = CD.formatMoney(p);
    if (p >= 100) {
      const m = t.match(/^(£\d+)(?:\.(\d\d))?$/);
      t = `<span class="${o.part === 'pounds' ? 'ring' : ''}">${m[1]}</span>` + (m[2] ? `.<span class="${o.part === 'pence' ? 'ring' : ''}">${m[2]}</span>` : '');
    }
    return `<span class="ptag ${o.was ? 'was' : ''} ${o.cls || ''}"><i></i>${t}</span>`;
  }

  const scales = (tilt) => `<svg class="beam" viewBox="0 0 600 250" aria-hidden="true"><path d="M288 60 H312 L322 226 H278Z" fill="#b9966a"/><path d="M300 60 H312 L322 226 H300Z" fill="#a6835a"/><rect x="226" y="222" width="148" height="18" rx="9" fill="#a6835a"/><g class="tilt" style="transform:rotate(${tilt || 0}deg)"><rect x="66" y="48" width="468" height="16" rx="8" fill="#5c7f78"/><rect x="66" y="48" width="468" height="7" rx="3.5" fill="#7a9d95"/></g><circle cx="300" cy="56" r="15" fill="#f0e3c8"/><circle cx="300" cy="56" r="6" fill="#a6835a"/></svg>`;

  const bag = `<svg class="bagpic" viewBox="0 0 120 130" aria-hidden="true"><path d="M38 34 C38 6 82 6 82 34" fill="none" stroke="#a07f55" stroke-width="6"/><path d="M14 32 H106 L112 122 a5 5 0 0 1 -5 5 H13 a5 5 0 0 1 -5 -5Z" fill="#cfa672"/><path d="M14 32 H106 L107 46 H13Z" fill="#bb9160"/><path d="M92 46 L98 127 H107 a5 5 0 0 0 5 -5 L107 46Z" fill="#bb9160" opacity=".6"/></svg>`;

  const card = `<svg class="cardpic" viewBox="0 0 172 108" aria-hidden="true"><rect x="1" y="1" width="170" height="106" rx="11" fill="#fdfbf6"/><rect x="5" y="5" width="162" height="98" rx="8" fill="#3f7f76"/><path d="M5 70 C50 40 110 96 167 52 V95 a8 8 0 0 1 -8 8 H13 a8 8 0 0 1 -8 -8Z" fill="#356c64"/><rect x="20" y="34" width="26" height="20" rx="4" fill="#e9cf8d"/><path d="M20 44 H46 M33 34 V54" stroke="#b59a55" stroke-width="1.6"/><g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M56 37 q6 7 0 14 M63 33 q10 11 0 22"/></g><rect x="20" y="72" width="74" height="8" rx="4" fill="#fff" opacity=".7"/></svg>`;

  window.CoinArt = { coin, note, thing, tag, scales, bag, card, BASE };
})();
