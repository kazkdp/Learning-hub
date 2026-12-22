/* Calculator Studio – small pictures (maths/calculator/art.js): the calculator on the start card and its colours,
   the things in the shop, and two drawings for the tray (a thermometer, and pennies on a line). */
(function () {
  'use strict';
  const SKINS = {
    ink: { name: 'Dark blue', body: '#2c3853', edge: '#161d2f', key: '#f5f3ee', lcd: '#dfe8dc' },
    chalk: { name: 'White', body: '#fdfcfa', edge: '#c9c4ba', key: '#dfe4ea', lcd: '#dbe6de' },
    sage: { name: 'Green', body: '#9dbba9', edge: '#638471', key: '#fbfaf6', lcd: '#dfe8dc' },
    classic: { name: 'Old-style grey', body: '#6d7580', edge: '#3b4149', key: '#e9e7e0', lcd: '#c3cdb0' }
  };
  const tones = ['key', 'key', 'key', 'op', 'key', 'key', 'key', 'op', 'key', 'key', 'key', 'eq'];
  function body(k, x, y, s) {
    const c = SKINS[k], col = { key: c.key, op: '#f3b36b', eq: '#43a37e' };
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="0" y="3" width="44" height="56" rx="8" fill="' + c.edge + '"/><rect x="0" y="0" width="44" height="56" rx="8" fill="' + c.body + '"' + (k === 'chalk' ? ' stroke="#ded9cf"' : '') + '/><rect x="5" y="6" width="34" height="12" rx="3" fill="' + c.lcd + '"/>' +
      tones.map((t, i) => '<rect x="' + (5 + (i % 4) * 8.9) + '" y="' + (23 + Math.floor(i / 4) * 9.6) + '" width="7.300" height="7.600" rx="2.200" fill="' + col[t] + '"/>').join('') + '</g>';
  }
  const mini = (k) => '<svg viewBox="-1 -1 46 62" aria-hidden="true">' + body(k, 0, 0, 1) + '</svg>';
  function hero(k) {
    const ball = (x, y, c) => '<circle cx="' + x + '" cy="' + (y + 2.500) + '" r="12" fill="rgba(38,50,74,.14)"/><circle cx="' + x + '" cy="' + y + '" r="12" fill="url(#h' + c + ')"/>';
    let out = '<svg viewBox="0 0 330 142"><defs><radialGradient id="hb" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#8fc0ea"/><stop offset=".5" stop-color="#4a8fd0"/><stop offset="1" stop-color="#2c6aa8"/></radialGradient><radialGradient id="ho" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#ffcf94"/><stop offset=".5" stop-color="#f09a48"/><stop offset="1" stop-color="#cf7424"/></radialGradient></defs>';
    out += body(k, 112, 4, 2.2);
    [[24, 48], [54, 48], [24, 78], [54, 78]].forEach((p) => { out += ball(p[0], p[1], 'b'); });
    [[262, 48], [292, 48], [277, 78]].forEach((p) => { out += ball(p[0], p[1], 'o'); });
    return out + '<text x="207" y="36" text-anchor="end" font-family="Quicksand,sans-serif" font-weight="700" font-size="21" fill="#22302b" transform="translate(-14 1)">4 + 3</text></svg>';
  }
  const G = {
    apple: '<path d="M32 20c-6-5-20-3-20 13 0 13 9 23 15 23 2 0 3-1 5-1s3 1 5 1c6 0 15-10 15-23 0-16-14-18-20-13z" fill="#d9574b"/><path d="M20 27c-3 3-3 9-2 13" stroke="#f0958a" stroke-width="3.500" stroke-linecap="round" fill="none"/><path d="M32 20c0-6 2-9 5-12" stroke="#7a5038" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M36 14c4-6 10-6 13-5-1 5-7 8-13 5z" fill="#6fa76a"/>',
    banana: '<path d="M14 14c0 22 14 36 38 34 3 0 4-5 1-6C36 38 25 28 21 12c-1-3-7-2-7 2z" fill="#efc545"/><path d="M18 20c5 14 15 23 30 26" stroke="#d3a52c" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M14 13l1-5 5 0 1 4z" fill="#7a5a2b"/>',
    juice: '<path d="M18 20h28v34a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z" fill="#f09a48"/><path d="M18 20l5-8h18l5 8z" fill="#d97f2c"/><circle cx="32" cy="38" r="9" fill="#fff4e2"/><circle cx="32" cy="38" r="6" fill="#f3b36b"/><path d="M36 12l3-8 6 0" stroke="#5f86b3" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    bread: '<path d="M10 26c0-9 9-13 22-13s22 4 22 13c0 4-2 6-4 7v16a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V33c-2-1-4-3-4-7z" fill="#d49a58"/><path d="M16 27c0-6 7-8 16-8s16 2 16 8c0 3-2 4-4 5v13a2 2 0 0 1-2 2H22a2 2 0 0 1-2-2V32c-2-1-4-2-4-5z" fill="#f3d9ac"/>',
    book: '<path d="M14 10h32a4 4 0 0 1 4 4v36H18a4 4 0 0 0-4 4z" fill="#4a7fb5"/><path d="M14 54a4 4 0 0 1 4-4h32v6H18a4 4 0 0 1-4-2z" fill="#f4f1e8"/><path d="M14 10v44" stroke="#2f5f91" stroke-width="4"/><rect x="24" y="19" width="18" height="10" rx="2" fill="#f4f1e8"/>',
    ball: '<circle cx="32" cy="33" r="23" fill="#e8645a"/><path d="M32 10a23 23 0 0 1 20 12c-8 6-30 7-41 2a23 23 0 0 1 21-14z" fill="#f5efe2"/><path d="M12 44c10 4 30 4 40-1a23 23 0 0 1-40 1z" fill="#4a8fd0"/>',
    pencil: '<g transform="rotate(42 32 32)"><rect x="26" y="6" width="12" height="38" fill="#efc545"/><rect x="30" y="6" width="4" height="38" fill="#d9ab2e"/><rect x="26" y="2" width="12" height="6" rx="2" fill="#e08e86"/><path d="M26 44h12l-6 14z" fill="#f3d9ac"/><path d="M30 53h4l-2 5z" fill="#33415c"/></g>',
    milk: '<path d="M22 24l3-8V8h14v8l3 8v30a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z" fill="#f7fafc" stroke="#c3cfdb" stroke-width="2"/><rect x="24" y="5" width="16" height="7" rx="2" fill="#4a8fd0"/><rect x="22" y="32" width="20" height="13" fill="#a9cbe9"/>',
    hat: '<path d="M14 40c0-18 8-27 18-27s18 9 18 27z" fill="#8f7cc0"/><rect x="10" y="38" width="44" height="12" rx="6" fill="#b6a6dc"/><circle cx="32" cy="11" r="6" fill="#e6dff5"/><path d="M24 37c0-10 2-17 5-22M40 37c0-10-2-17-5-22" stroke="#7966ab" stroke-width="2.500" fill="none"/>',
    cake: '<path d="M8 32h48v18a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="#d8a067"/><path d="M8 32c0-7 10-12 24-12s24 5 24 12c0 5-5 6-7 2-2 5-8 5-10 0-2 5-10 5-12 0-2 5-8 5-10 0-3 4-9 3-9-2z" fill="#f6d3d6"/><path d="M32 20v-9" stroke="#4a8fd0" stroke-width="4" stroke-linecap="round"/><path d="M32 9c-3-3 0-6 0-8 2 2 3 5 0 8z" fill="#f0a33a"/>',
    kite: '<path d="M34 4l16 20-18 24-16-22z" fill="#43a37e"/><path d="M34 4l-2 44M16 26l34-2" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M34 4l16 20-17 1z" fill="#f3b36b"/><path d="M32 48c-6 4 4 7-3 12" stroke="#33415c" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
    cup: '<path d="M12 18h32v20a14 14 0 0 1-14 14h-4a14 14 0 0 1-14-14z" fill="#4a8fd0"/><path d="M44 24h4a7 7 0 0 1 0 14h-4" fill="none" stroke="#2c6aa8" stroke-width="5"/><ellipse cx="28" cy="18" rx="16" ry="4" fill="#dbe8f4"/><rect x="12" y="29" width="32" height="5" fill="#e6f0f8"/>'
  };
  const goods = (n) => '<svg viewBox="0 0 64 64" role="img" aria-label="' + n + '">' + (G[n] || '') + '</svg>';

  const F = (px) => '700 ' + px + 'px Quicksand, system-ui, sans-serif';
  /* a thermometer lying down, from −6 to 6: start, now */
  function thermometer(start, now) {
    return (c, W, H) => {
      const lo = -6, hi = 7, x0 = W * 0.1, x1 = W * 0.9, y = H * 0.46, th = Math.min(46, H * 0.17), X = (n) => x0 + (x1 - x0) * (n - lo) / (hi - lo);
      c.fillStyle = '#e6edf4'; c.beginPath(); c.roundRect(x0 - th, y - th / 2, x1 - x0 + th * 1.4, th, th / 2); c.fill();
      c.fillStyle = now < 0 ? '#4a8fd0' : '#e4785c'; c.beginPath(); c.arc(x0 - th * 0.6, y, th * 0.72, 0, 7); c.fill();
      c.beginPath(); c.roundRect(x0 - th * 0.6, y - th * 0.22, X(now) - x0 + th * 0.6, th * 0.44, th * 0.22); c.fill();
      const f = Math.max(13, Math.min(24, W * 0.03)); c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let n = lo; n < hi; n++) { c.fillStyle = n === 0 ? '#26324a' : '#7c8ba1'; c.fillRect(X(n) - (n ? 1 : 2), y + th * 0.62, n ? 2 : 4, n ? th * 0.26 : th * 0.5); c.font = F(n === now ? f * 1.5 : f); if (n === now) c.fillStyle = now < 0 ? '#2c6aa8' : '#b8492d'; c.fillText(String(n).replace('-', '−'), X(n), y + th * 1.55); }
      if (start !== now) { const a = X(start), b = X(now), t = y - th * 0.95; c.strokeStyle = '#33415c'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(a, t); c.quadraticCurveTo((a + b) / 2, t - th * 1.1, b, t); c.stroke(); c.beginPath(); c.moveTo(b + 11, t - 11); c.lineTo(b, t); c.lineTo(b + 13, t + 3); c.stroke(); }
    };
  }
  /* £3.333… between the two nearest pennies, with the halfway line */
  function penny(v) {
    return (c, W, H) => {
      const lo = Math.floor(v * 100 + 1e-9) / 100, k = (v - lo) * 100, x0 = W * 0.16, x1 = W * 0.84, y = H * 0.56, x = x0 + (x1 - x0) * k, f = Math.max(17, Math.min(34, W * 0.045));
      c.strokeStyle = '#9fb0c4'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      c.lineWidth = 3; c.setLineDash([6, 8]); c.beginPath(); c.moveTo((x0 + x1) / 2, y - 46); c.lineTo((x0 + x1) / 2, y + 26); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#26324a'; c.textAlign = 'center'; c.font = F(f); [[x0, lo], [x1, lo + 0.01]].forEach((p) => { c.fillRect(p[0] - 3, y - 20, 6, 40); c.fillText('£' + p[1].toFixed(2), p[0], y + 62); });
      c.fillStyle = '#7c8ba1'; c.font = F(f * 0.6); c.fillText('halfway', (x0 + x1) / 2, y + 50);
      const g = c.createRadialGradient(x - 7, y - 9, 2, x, y, 21); g.addColorStop(0, '#ffcf94'); g.addColorStop(0.5, '#f09a48'); g.addColorStop(1, '#cf7424'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill();
    };
  }
  window.CalcArt = { SKINS: SKINS, mini: mini, hero: hero, goods: goods, thermometer: thermometer, penny: penny };
})();
