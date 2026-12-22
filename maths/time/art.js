/* Time Studio – the paper cut-outs (art.js): every picture in the app, drawn as layered paper in SVG.
   No cast: these are real things, clocks and the sky (RULES.md §2.8).
     TArt.icon('bed')                 a paper picture, 100 × 100
     TArt.sky({ t: 19.5 })            the day window: sky, sun, moon, hills and a house; TArt.setSky(svg, t) moves the time
     TArt.disc({ of, left })          the visual timer (a red paper disc that shrinks); TArt.setDisc(svg, left, of)
     TArt.clock({ h, m, … })          the clock with hands; TArt.setHands(svg, mins); TArt.curl(svg, k) bends the line into a clock
   The page needs <svg class="defs"> with the filters #pp (small paper shadow) and #pq (bigger one). */
(function () {
  'use strict';

  const C = {
    cream: '#FFFBF2', sand: '#EAD9BC', kraft: '#C99F6E', brown: '#8A5E42', ink: '#2B3550',
    red: '#D4634A', rose: '#EDB49E', gold: '#E6B044', butter: '#F6DD9A', sage: '#82A587', leaf: '#5E8568',
    blue: '#3F6FA8', sky: '#A9CBE0', teal: '#4E9A9A', plum: '#7B5E86', grey: '#A8AFB8', mist: '#DDE3E8'
  };
  const P = (...s) => '<g filter="url(#pp)">' + s.join('') + '</g>';
  const r = (x, y, w, h, rx, f, extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${extra || ''}/>`;
  const c = (x, y, rad, f, extra) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" ${extra || ''}/>`;
  const e = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
  const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const l = (d, s, w) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const rays = (x, y, a, b, n, s, w) => Array.from({ length: n }, (_, i) => {
    const t = i / n * Math.PI * 2;
    return l(`M${(x + Math.cos(t) * a).toFixed(1)} ${(y + Math.sin(t) * a).toFixed(1)}L${(x + Math.cos(t) * b).toFixed(1)} ${(y + Math.sin(t) * b).toFixed(1)}`, s, w);
  }).join('');

  const ICONS = {
    wake: () => P(r(16, 8, 68, 76, 6, C.kraft)) + r(23, 15, 54, 62, 3, C.sky) +
      P(rays(50, 56, 19, 26, 14, C.gold, 3.5) + c(50, 56, 15, C.gold)) + P(p('M23 60Q36 51 52 59T77 56V77H23Z', C.sage)) +
      P(r(47.5, 15, 5, 62, 1, C.kraft)) + P(p('M14 12H34Q33 40 20 60H14Z', C.red) + p('M86 12H66Q67 40 80 60H86Z', C.red)) + P(r(10, 8, 80, 6, 3, C.brown)) + P(r(10, 82, 80, 9, 3, C.brown)),
    shirt: () => P(p('M34 16L12 30L21 48L30 43V86H70V43L79 48L88 30L66 16Q50 30 34 16Z', C.blue)) +
      P(p('M30 52H70V64H30Z', C.butter)) + l('M37 18Q50 32 63 18', C.cream, 4),
    bowl: () => P(e(50, 46, 38, 12, C.cream)) + e(50, 46, 32, 8.5, '#F7EFE0') +
      P(c(38, 45, 5, C.gold), c(50, 48, 5, C.kraft), c(61, 44, 5, C.gold), c(46, 42, 4, C.red)) +
      P(p('M12 47Q14 82 40 84H60Q86 82 88 47Q50 66 12 47Z', C.teal)) + l('M22 62Q50 76 78 62', C.cream, 3) + P(l('M66 42L86 14', C.grey, 6), e(87, 13, 6, 8, C.grey)),
    brush: () => P(`<g transform="rotate(-32 50 50)">${r(6, 46, 88, 11, 5.5, C.teal)}${r(62, 30, 28, 17, 3, C.cream)}${l('M68 33V45M75 33V45M82 33V45', C.sky, 3)}</g>`) +
      P(p('M58 18Q66 8 76 14Q86 8 88 20Q82 28 72 25Q62 28 58 18Z', C.sky)),
    school: () => P(r(10, 44, 80, 44, 3, C.red)) + P(p('M6 46L22 28H78L94 46Z', C.brown)) + P(r(36, 24, 28, 64, 2, C.rose)) + P(p('M31 27L50 8L69 27Z', C.brown)) +
      P(c(50, 37, 7, C.cream)) + l('M50 37V33M50 37H53', C.ink, 2) + P(r(43, 62, 14, 26, 6, C.ink)) +
      P(r(17, 56, 12, 15, 2, C.butter), r(71, 56, 12, 15, 2, C.butter)),
    sandwich: () => P(p('M10 72L50 26L90 72Z', C.kraft)) + p('M18 68L50 32L82 68Z', C.butter) + P(p('M9 71Q16 80 23 72T37 72T51 72T65 72T79 72T91 71V77H9Z', C.sage)) +
      P(r(10, 77, 80, 7, 3, C.red)) + P(r(8, 83, 84, 8, 4, C.kraft)),
    house: () => P(r(20, 44, 60, 44, 2, C.cream)) + P(r(64, 16, 10, 24, 1, C.brown)) + P(p('M10 48L50 14L90 48Z', C.red)) + P(p('M42 88V64Q42 58 50 58Q58 58 58 64V88Z', C.blue)) +
      P(r(26, 54, 11, 12, 1.5, C.butter), r(63, 54, 11, 12, 1.5, C.butter)) + c(54.5, 74, 1.6, C.butter),
    ball: () => P(e(50, 88, 26, 4, C.leaf)) + P(c(50, 50, 35, C.cream)) + P(p('M50 34L65 45L59 62H41L35 45Z', C.ink)) +
      l('M50 34V17M65 45L82 39M59 62L70 77M41 62L30 77M35 45L18 39', C.ink, 3) + p('M42 16Q50 13 58 16L50 23Z', C.ink) + p('M84 40L85 54L77 47Z', C.ink) + p('M16 40L15 54L23 47Z', C.ink),
    plate: () => P(c(50, 52, 34, C.cream)) + c(50, 52, 25, '#F4EAD8') + P(p('M34 48Q36 34 50 37Q62 34 63 47Q58 58 46 56Q36 58 34 48Z', C.kraft)) +
      P(c(43, 65, 4.5, C.sage), c(52, 67, 4.5, C.sage), c(47, 60, 4.5, C.leaf)) + P(p('M58 58L70 52L66 66Z', C.gold)) +
      P(l('M8 22V84M4 22V36Q8 42 12 36V22', C.grey, 3.6)) + P(l('M93 84V22Q86 34 88 52H93', C.grey, 4)),
    bath: () => P(c(34, 38, 9, C.cream), c(48, 33, 11, C.cream), c(63, 38, 9, C.cream), c(74, 42, 6, C.cream)) + P(p('M8 46H92Q92 80 70 82H30Q8 80 8 46Z', C.sky)) + P(r(4, 42, 92, 8, 4, C.cream)) +
      P(p('M22 81L18 91H28L32 82ZM78 81L82 91H72L68 82Z', C.gold)) + P(l('M84 42V20Q84 12 75 13T67 21', C.grey, 5)),
    book: () => P(p('M8 26Q30 16 50 28Q70 16 92 26V80Q70 70 50 82Q30 70 8 80Z', C.blue)) + P(p('M13 22Q32 14 50 25V76Q32 65 13 74Z', C.cream)) + P(p('M87 22Q68 14 50 25V76Q68 65 87 74Z', C.cream)) +
      l('M20 33Q32 28 43 34M20 43Q32 38 43 44M20 53Q32 48 43 54', C.sand, 3) + P(c(69, 40, 9, C.gold)) + P(p('M57 62Q66 50 73 56T82 55V63Q68 58 57 65Z', C.sage)),
    bed: () => P(r(8, 26, 8, 62, 3, C.brown)) + P(r(84, 46, 8, 42, 3, C.brown)) + P(r(12, 62, 76, 16, 2, C.kraft)) + P(r(18, 46, 26, 17, 7, C.cream)) +
      P(p('M36 54Q60 44 88 54V74H36Z', C.plum)) + P(p('M36 53Q42 50 48 51V74H36Z', C.rose)) + P(p('M74 8A15 15 0 1 0 88 28A12 12 0 0 1 74 8Z', C.gold)),
    hat: () => P(p('M22 70Q18 26 50 24Q82 26 78 70Z', C.red)) + l('M36 32Q30 48 32 66M50 28V66M64 32Q70 48 68 66', '#BC4F38', 3) + P(r(15, 64, 70, 17, 8, C.butter)) + P(c(50, 20, 10, C.butter)),
    bulb: () => P(rays(50, 42, 34, 42, 10, C.gold, 4)) + P(p('M50 16A26 26 0 0 0 36 64V72H64V64A26 26 0 0 0 50 16Z', C.butter)) + l('M42 48L47 40L53 48L58 40', C.gold, 3.5) + P(r(37, 71, 26, 8, 3, C.grey), r(40, 80, 20, 7, 3, C.grey)),
    door: () => P(r(20, 8, 60, 84, 3, C.sand)) + r(27, 14, 46, 78, 1, C.ink) + P(p('M27 14L62 22V92H27Z', C.sage)) + P(p('M33 25L55 29V52H33Z', C.leaf), p('M33 59H55V84H33Z', C.leaf)) + c(57, 56, 3, C.gold),
    balloon: () => P(l('M50 68Q42 78 50 86T48 96', C.brown, 2.5)) + P(p('M50 8Q78 8 76 36Q74 58 50 68Q26 58 24 36Q22 8 50 8ZM45 72L50 66L55 72Z', C.red)) + p('M34 30Q35 18 46 16Q38 22 38 32Z', C.rose),
    toast: () => P(p('M28 34V16Q28 8 38 10Q50 5 62 10Q72 8 72 16V34Z', C.kraft)) + p('M34 34V18Q36 14 42 15Q50 12 58 15Q64 14 66 18V34Z', C.butter) + P(r(12, 32, 76, 50, 12, C.sky)) + P(r(20, 38, 60, 5, 2.5, C.ink)) +
      P(r(84, 48, 10, 8, 3, C.brown)) + P(c(28, 68, 5, C.cream)) + P(r(18, 81, 12, 6, 2, C.brown), r(70, 81, 12, 6, 2, C.brown)),
    egg: () => P(p('M50 12Q72 26 70 52H30Q28 26 50 12Z', C.cream)) + p('M50 12Q63 20 67 34L59 38L52 32L45 38L38 32L33 35Q38 19 50 12Z', C.butter) + P(p('M24 50H76Q76 70 56 74V82H66V89H34V82H44V74Q24 70 24 50Z', C.teal)) + l('M32 58H68', C.cream, 3),
    film: () => P(r(8, 18, 84, 56, 5, C.ink)) + r(14, 24, 72, 44, 2, C.sky) + P(p('M14 56Q32 42 50 54T86 50V68H14Z', C.sage)) + P(c(68, 36, 7, C.gold)) + P(p('M43 34L62 46L43 58Z', C.cream)) + P(r(30, 80, 40, 7, 3, C.brown)) + P(r(46, 73, 8, 9, 0, C.brown)),
    plane: () => P(p('M4 62Q20 52 34 58Q46 48 58 58Q72 52 76 64Q60 74 40 70Q14 76 4 62Z', C.mist)) + P(`<g transform="rotate(-18 52 44)">${p('M42 42L30 72H42L62 44Z', C.blue)}${p('M8 40L6 24H16L26 38Z', C.blue)}${p('M12 36Q50 28 84 34Q96 38 92 45Q80 52 40 50Q18 48 12 36Z', C.cream)}${p('M44 36L38 14H48L64 35Z', C.blue)}${c(56, 41, 2.6, C.sky)}${c(65, 41, 2.6, C.sky)}${c(74, 41, 2.6, C.sky)}</g>`),
    train: () => P(r(4, 84, 92, 4, 2, C.brown)) + P(p('M12 30H60Q88 32 90 66V76H12Z', C.red)) + P(p('M66 38Q80 42 83 58H66Z', C.sky)) + P(r(18, 38, 18, 18, 3, C.butter), r(42, 38, 18, 18, 3, C.butter)) + P(r(12, 63, 77, 6, 0, C.cream)) +
      P(c(28, 78, 8, C.ink), c(50, 78, 8, C.ink), c(74, 78, 8, C.ink)) + c(28, 78, 3, C.grey) + c(50, 78, 3, C.grey) + c(74, 78, 3, C.grey),
    bus: () => P(r(6, 26, 88, 50, 9, C.red)) + P(r(13, 34, 17, 18, 3, C.sky), r(34, 34, 17, 18, 3, C.sky), r(55, 34, 17, 18, 3, C.sky), p('M76 34H88Q90 40 90 52H76Z', C.sky)) + r(6, 57, 88, 4, 0, C.butter) +
      P(c(27, 77, 10, C.ink), c(73, 77, 10, C.ink)) + c(27, 77, 4, C.grey) + c(73, 77, 4, C.grey),
    cake: () => P(e(50, 84, 40, 6, C.mist)) + P(r(18, 48, 64, 36, 6, C.rose)) + P(p('M16 50Q16 40 26 40H74Q84 40 84 50Q80 62 72 54Q64 66 56 54Q48 66 40 54Q32 64 26 54Q18 62 16 50Z', C.cream)) +
      P(r(47, 20, 6, 21, 1, C.blue)) + P(p('M50 6Q57 14 50 19Q43 14 50 6Z', C.gold)) + c(32, 72, 2.5, C.red) + c(50, 74, 2.5, C.gold) + c(68, 72, 2.5, C.teal),
    swim: () => P(p('M4 56Q14 46 24 56T44 56T64 56T84 56T96 54V84H4Z', C.sky)) + P(`<g transform="rotate(-10 50 46)"><path fill-rule="evenodd" d="M50 18A27 27 0 1 0 50 72A27 27 0 1 0 50 18ZM50 34A11 11 0 1 1 50 56A11 11 0 1 1 50 34Z" fill="${C.cream}"/>${p('M44 19H56V34H44ZM44 56H56V71H44ZM23 39H39V51H23ZM61 39H77V51H61Z', C.red)}</g>`) +
      P(p('M4 68Q14 58 24 68T44 68T64 68T84 68T96 66V92H4Z', C.teal)),
    frog: () => P(e(24, 74, 17, 12, C.leaf), e(76, 74, 17, 12, C.leaf)) + P(l('M14 88H30M70 88H86', C.leaf, 7)) + P(e(50, 62, 32, 25, C.sage)) + P(e(50, 73, 21, 13, '#DDE8C8')) +
      P(c(33, 35, 12, C.sage), c(67, 35, 12, C.sage)) + c(33, 34, 7, C.cream) + c(67, 34, 7, C.cream) + c(34, 34, 4, C.ink) + c(66, 34, 4, C.ink) + l('M36 57Q50 67 64 57', C.leaf, 3.5) + P(l('M38 80V89H33M62 80V89H67', C.sage, 6)),
    shop: () => P(r(14, 40, 72, 48, 2, C.cream)) + P(r(22, 56, 26, 22, 2, C.sky)) + P(r(58, 56, 18, 32, 2, C.brown)) + P(p('M8 42L18 16H82L92 42Z', C.red)) + p('M30 16H42L40 42H25ZM58 16H70L75 42H60Z', C.cream) +
      P(p('M8 42Q16 52 25 42Q33 52 42 42Q50 52 59 42Q67 52 75 42Q84 52 92 42Z', C.butter)),
    party: () => P(p('M20 88L42 40L64 62Z', C.gold)) + l('M30 68L42 78M36 54L54 68', C.red, 4) + P(l('M52 44Q60 30 52 18', C.teal, 4), l('M60 52Q76 50 80 36', C.red, 4)) +
      P(c(72, 20, 5, C.gold), c(38, 20, 4.5, C.blue), c(86, 58, 5, C.sage), c(66, 34, 3.5, C.plum))
  };
  const icon = (id, cls) => `<svg class="ic pp-cut ${cls || ''}" viewBox="0 0 100 100" aria-hidden="true">${(ICONS[id] || ICONS.ball)()}</svg>`;

  /* ---------- the day window ---------- */
  // Sky colours by hour: [hour, top, bottom, hill shade 0–1 (0 = day), sun/moon glow]
  const SKY = [
    [0, '#1B2850', '#33436F', .86], [5, '#2B3A68', '#5A5F8A', .74], [6.5, '#7FA6CC', '#F7CFA4', .28], [8.5, '#94C4E2', '#E2F0EE', .04],
    [12, '#7DB9DF', '#D7EDF3', 0], [15.5, '#8FC2DE', '#EAF0DE', .03], [17.5, '#A5BBD2', '#F8D49B', .16], [19, '#7C7FAE', '#F2A277', .36], [20.3, '#3C4880', '#A47596', .62], [21.5, '#1F2C58', '#3D4B7B', .82], [24, '#1B2850', '#33436F', .86]
  ];
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  function skyAt(t) {
    t = ((t % 24) + 24) % 24;
    let i = 0;
    while (i < SKY.length - 2 && SKY[i + 1][0] <= t) i++;
    const a = SKY[i], b = SKY[i + 1], k = (t - a[0]) / (b[0] - a[0]);
    return { top: mix(a[1], b[1], k), bot: mix(a[2], b[2], k), dark: a[3] + (b[3] - a[3]) * k };
  }
  const NIGHT = '#131D40';
  let uid = 0;
  const STARS = [[40, 34, 2], [88, 62, 1.6], [130, 26, 2.2], [176, 54, 1.5], [214, 24, 1.8], [262, 48, 2.2], [306, 22, 1.6], [348, 58, 2], [378, 30, 1.6], [62, 96, 1.5], [330, 98, 1.6], [158, 92, 1.4]];
  function sky(o) {
    o = o || {};
    const id = 'sk' + (++uid);
    const s = `<svg class="sky ${o.cls || ''}" id="${id}" viewBox="0 0 420 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect data-k="top" x="-10" y="-10" width="440" height="260"/><path class="cut" data-k="mid" d="M-6 118Q96 58 216 66T426 104V246H-6Z"/><path class="cut" data-k="low" d="M-6 160Q110 108 226 116T426 150V246H-6Z"/>
      <g data-k="stars">${STARS.map((q) => c(q[0], q[1], q[2], '#FFF3CF')).join('')}</g>
      <g data-k="sun" filter="url(#pp)">${Array.from({ length: 12 }, (_, i) => `<path d="M-5 -27L0 -39L5 -27Z" fill="#E9B248" stroke="#FBF6EA" stroke-width="1.4" stroke-linejoin="round" transform="rotate(${i * 30})"/>`).join('')}${c(0, 0, 23, '#F2C865', 'stroke="#FBF6EA" stroke-width="1.8"')}</g>
      <g data-k="moon" filter="url(#pp)"><path d="M6 -22A22 22 0 1 0 20 12A18 18 0 0 1 6 -22Z" fill="#F6DFA4" stroke="#FBF6EA" stroke-width="1.6" stroke-linejoin="round"/></g>
      <g data-k="cloud" filter="url(#pp)"><path d="M288 66Q290 50 306 54Q314 40 328 50Q344 46 344 62Q356 64 352 74H284Q276 70 288 66Z" fill="#F8F3E6"/></g>
      <path class="cut" data-c="#BFD3C0" data-n=".8" filter="url(#pp)" d="M-6 176Q60 128 132 158T270 146T426 160V246H-6Z"/>
      <path class="cut" data-c="#93B496" data-n=".9" filter="url(#pp)" d="M-6 200Q80 158 178 186T426 176V246H-6Z"/>
      <g filter="url(#pp)"><rect class="cut" data-c="#F6E7CC" data-n=".7" x="272" y="150" width="58" height="44" rx="2"/><path class="cut" data-c="#C9604A" data-n=".75" d="M262 154L301 122L340 154Z"/><rect data-c="#8A5E42" data-n=".8" x="295" y="170" width="13" height="25" rx="2"/>
        <rect data-k="win" x="279" y="162" width="11" height="12" rx="1.5"/><rect data-k="win" x="313" y="162" width="11" height="12" rx="1.5"/></g>
      <g filter="url(#pp)"><rect data-c="#7A5540" data-n=".85" x="83" y="158" width="7" height="40" rx="2"/><path class="cut" data-c="#6F9A78" data-n=".9" d="M86 104Q112 112 108 138Q112 164 86 168Q60 164 64 138Q60 112 86 104Z"/></g>
      <path class="cut" data-c="#6E9674" data-n=".95" filter="url(#pp)" d="M-6 222Q110 186 226 210T426 206V246H-6Z"/>
    </svg>`;
    return s.replace('<svg ', `<svg data-t="${o.t == null ? 12 : o.t}" `);
  }
  // Sun crosses from 6 to 19.5, the moon from 19 to 6.
  function setSky(svg, t) {
    if (!svg) return;
    t = ((t % 24) + 24) % 24;
    const k = skyAt(t), $ = (n) => svg.querySelector(`[data-k="${n}"]`);
    $('top').setAttribute('fill', k.top); $('mid').setAttribute('fill', mix(k.top, k.bot, .5)); $('low').setAttribute('fill', k.bot);
    svg.style.setProperty('--edge', mix('#FBF6EA', NIGHT, k.dark * .62));
    svg.querySelectorAll('[data-c]').forEach((el) => el.setAttribute('fill', mix(el.dataset.c, NIGHT, k.dark * Number(el.dataset.n) * .82)));
    svg.querySelectorAll('[data-k="win"]').forEach((el) => el.setAttribute('fill', k.dark > .22 ? '#FFD873' : '#8DB3C8'));
    const arc = (u) => `translate(${(34 + 352 * u).toFixed(1)} ${(178 - Math.sin(Math.PI * u) * 118).toFixed(1)})`;
    $('sun').setAttribute('transform', arc((t - 5.6) / 14.2));
    $('sun').style.visibility = t > 5.2 && t < 20.2 ? '' : 'hidden';
    const m = t >= 18 ? t - 18 : t + 6;                  // hours since 6 in the evening
    $('moon').setAttribute('transform', arc((m - .9) / 11.4));
    $('moon').style.visibility = m < 12.2 && t !== 6 ? '' : 'hidden';
    $('moon').setAttribute('opacity', Math.min(1, k.dark * 2.2).toFixed(2));
    $('stars').setAttribute('opacity', Math.max(0, (k.dark - .42) * 2.4).toFixed(2));
    $('cloud').setAttribute('opacity', (1 - k.dark * .85).toFixed(2));
    svg.dataset.t = t;
  }
  const paintSkies = (root) => root.querySelectorAll('svg.sky').forEach((s) => setSky(s, Number(s.dataset.t)));

  /* ---------- the visual timer: a red paper disc on a white face, 0–60 minutes (or any length) ---------- */
  const pol = (a, rad, cx, cy) => { const q = a * Math.PI * 2 - Math.PI / 2; return [(cx + Math.cos(q) * rad).toFixed(2), (cy + Math.sin(q) * rad).toFixed(2)]; };
  function wedge(k, rad) {
    if (k <= 0.0005) return '';
    if (k >= .9995) return `M100 ${100 - rad}A${rad} ${rad} 0 1 1 99.99 ${100 - rad}Z`;
    const q = pol(k, rad, 100, 100);
    return `M100 100V${100 - rad}A${rad} ${rad} 0 ${k > .5 ? 1 : 0} 1 ${q[0]} ${q[1]}Z`;
  }
  const pin = (q) => `<g filter="url(#pp)">${c(100, 100, q, '#C99A3C', 'stroke="#83601D" stroke-width="1.2"')}</g>${c(100 - q * .3, 100 - q * .34, q * .3, '#F6E2AE')}`;
  function disc(o) {
    o = o || {};
    const of = o.of || 60;
    let ticks = '';
    if (o.numbers) for (let i = 0; i < 60; i += 5) {
      const a = pol(i / 60, 85, 100, 100), b = pol(i / 60, i % 15 ? 80 : 77, 100, 100), n = pol(i / 60, 67, 100, 100);
      ticks += l(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, C.ink, i % 15 ? 2 : 3) + (i % 15 === 0 || o.all ? `<text x="${n[0]}" y="${n[1]}" dy=".35em" text-anchor="middle" font-size="${i % 15 ? 12 : 16}" font-weight="700" fill="${C.ink}">${i}</text>` : '');
    }
    return `<svg class="disc ${o.cls || ''}" viewBox="0 0 200 200" data-of="${of}" data-left="${o.left}" aria-hidden="true">
      <g filter="url(#pq)">${c(100, 100, 96, '#6B4F73')}</g><g filter="url(#pp)">${c(100, 100, 88, C.cream)}</g>
      ${o.numbers ? '' : ticks}<g filter="url(#pp)"><path data-k="w" d="${wedge(o.left / of, o.numbers ? 55 : 80)}" fill="${C.red}"/></g>${o.numbers ? ticks : ''}
      ${pin(8)}</svg>`;
  }
  function setDisc(svg, left, of) {
    of = of || Number(svg.dataset.of);
    svg.dataset.left = left;
    svg.querySelector('[data-k="w"]').setAttribute('d', wedge(left / of, svg.querySelector('text') ? 55 : 80));
  }

  /* ---------- the clock with hands. Hour hand terracotta, minute hand blue: the same colours as the digital clock ---------- */
  function clock(o) {
    o = o || {};
    let marks = '';
    for (let i = 1; i <= 12; i++) {
      const n = pol(i / 12, 66, 100, 100);
      marks += `<g class="num" data-i="${i}" transform="translate(${n[0]} ${n[1]})"><text dy=".35em" text-anchor="middle" font-size="17" font-weight="700" fill="${C.ink}" stroke="${C.cream}" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke">${i}</text></g>`;
    }
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const a = pol(i / 60, 85, 100, 100), b = pol(i / 60, i % 5 ? 82 : 78, 100, 100);
      ticks += l(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, i % 5 ? '#C6B89F' : C.ink, i % 5 ? 1.2 : 2.4);
    }
    let ring = '';
    if (o.ring) for (let i = 0; i < 60; i += 5) {
      const n = pol(i / 60, 110, 100, 100);
      ring += `<g data-m="${i}" filter="url(#pp)">${c(n[0], n[1], 10.5, '#E3EDF6')}<text x="${n[0]}" y="${n[1]}" dy=".36em" text-anchor="middle" font-size="11.5" font-weight="700" fill="${C.blue}">${String(i).padStart(2, '0')}</text></g>`;
    }
    const pad = o.ring ? 24 : 0;
    return `<svg class="clock ${o.cls || ''}" viewBox="${-pad} ${-pad} ${200 + pad * 2} ${200 + pad * 2}" aria-hidden="true">
      <g data-k="face"><g filter="url(#pq)">${c(100, 100, 97, '#6B4F73')}</g><g filter="url(#pp)">${c(100, 100, 89, C.cream)}</g>${ticks}</g>${ring}
      <g data-k="hands"><g data-k="mh" ${o.one ? 'visibility="hidden"' : ''} filter="url(#pp)"><path d="M96 112L97 32L100 22L103 32L104 112Z" fill="#2F5A8F" stroke="#FBF6EA" stroke-width="1.6" stroke-linejoin="round" paint-order="stroke"/></g>
      <g data-k="hh" filter="url(#pp)"><path d="M94 112L95 64L89 64L100 49L111 64L105 64L106 112Z" fill="#B54A32" stroke="#FBF6EA" stroke-width="1.8" stroke-linejoin="round" paint-order="stroke"/></g>${pin(7)}</g><g data-k="nums">${marks}</g></svg>`;
  }
  function setHands(svg, mins) {
    svg.dataset.mins = mins;
    svg.querySelector('[data-k="hh"]').setAttribute('transform', `rotate(${mins / 2} 100 100)`);
    svg.querySelector('[data-k="mh"]').setAttribute('transform', `rotate(${(mins % 60) * 6} 100 100)`);
  }
  // The number line 1–12 lies under the clock; as k goes 0 → 1 the numbers hop up into their places, one after another.
  function curl(svg, k) {
    svg.querySelectorAll('.num').forEach((g) => {
      const i = Number(g.dataset.i), q = pol(i / 12, 66, 100, 100);
      const u = Math.max(0, Math.min(1, k * 13 - i + 1)), v = u * u * (3 - 2 * u);
      const x0 = 100 + (i - 6.5) * 25, x = x0 + (q[0] - x0) * v, y = 226 + (q[1] - 226) * v - Math.sin(Math.PI * v) * 14;
      g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    });
  }

  /* ---------- the garden behind the washing line and the hopping path: sheets of paper, one behind another ---------- */
  const garden = () => `<div class="back" aria-hidden="true"><svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice"><g fill="none" stroke="#FBF6EA" stroke-width="2.6">
      <path fill="#DDE8E6" d="M-10 250Q190 130 410 176T810 210V510H-10Z"/>
      <path fill="#F8F3E6" stroke="none" filter="url(#pq)" d="M592 84Q596 58 622 64Q636 40 662 56Q690 50 690 78Q712 82 704 98H586Q572 90 592 84Z"/>
      <path fill="#BCD0B8" filter="url(#pq)" d="M-10 340Q150 262 350 314T810 292V510H-10Z"/>
      <path fill="#9DBA97" filter="url(#pq)" d="M-10 402Q210 332 450 378T810 356V510H-10Z"/>
      <path fill="#7FA37F" filter="url(#pq)" d="M-10 456Q240 414 470 440T810 424V510H-10Z"/></g></svg></div>`;

  window.TArt = { C, garden, icon, ICONS, sky, setSky, paintSkies, disc, setDisc, clock, setHands, curl, wedge };
})();
