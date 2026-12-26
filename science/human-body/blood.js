/* My Body – what my blood carries, and from my plate to my toe (blood.js), for Year 6. The tools are moving.js, and the close-ups of food are eat.js.
   A map of me on the left and a big round window on the right: a pencil line joins the window to the place on the map it shows.
     'bloodRide'    go: how far the blood has gone (0 the heart, 1 the lungs, 2 the small intestine, 3 the foot). press (0 to 1): the heart is
                    pressed. ox, food (0 to 1): what has hopped into the blood; used (0 to 1): the toes have taken it; toes (0 to 1): they lift
     'plateTrip'    trip: how far one bite has gone (0 my mouth, 1 my oesophagus, 2 my stomach, 3 my small intestine, 4 my blood,
                    5 my toe). soak (0 to 1): its goodness goes through the wall. press, toes: as above
     'bloodMap', 'plateMap', 'armMap'   the map alone, to tap. When he is right: oxIn, foodIn, beatIt, soupOn
     'lungWindow'   the window alone: oxygen goes from my lungs into my blood (oxHop)
     'order4', 'order5'   numbered places for the journey's cards
   Only very small things go into the blood: never a lump (plan/HOW-LESSONS-RUN.md). */
(function (root) {
  'use strict';
  const A = root.BodyArt, BP = root.BodyPerson, M = root.BodyMoving, C = root.BodyCutouts || {};
  if (!A || !BP || !M || !A.box('churning') || !A.box('bloodFig') || !A.box('myFoot')) return;
  const { on01, lerp, tall, pic, mid, see, put, named, wrap, add, each, stay, wait, sound, ready } = M, N = BP.numbers;
  const part = (v, a, b) => on01((v - a) / (b - a)), lit = (h) => '<g data-bright="all">' + h + '</g>', m = (n, inner, more) => '<g data-m="' + n + '"' + (more || '') + '>' + inner + '</g>';
  const line = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return (v) => { const d = on01(v) * L[L.length - 1]; let i = 1; while (i < P.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; }; };
  const words = (t, x, y, s) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Lexend, sans-serif" font-size="' + (s || 26) + '" font-weight="600" fill="#4A3B28">' + t + '</text>';
  const tag = (t, x, y) => { const w = t.length * 15 + 40; return '<rect x="' + (x - w / 2) + '" y="' + (y - 23) + '" width="' + w + '" height="46" rx="8" fill="#F4E6C6" stroke="#D9C08F" stroke-width="2"/>' + words(t, x, y + 9); };
  const inner = (view, o) => A.svg(view, Object.assign({ tone: 0 }, o)).replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<g class="(glows|marks)"><\/g>/g, '');

  /* ---------- the map: the body with its heart, lungs and blood, and the way food goes ---------- */
  const HEART = [262, 285], STOM = [300, 344], GUT = [250, 408], MOUTH = [250, 118];
  const OES = 'M250 124V210Q252 262 288 300L298 322';
  const map = (food) => '<svg x="40" y="8" width="420" height="900" viewBox="40 8 420 900">' + inner('bloodFig').replace(/(<g class="organ" data-organ="smallIntestine">)/, (food ? '<g class="organ" data-organ="oesophagus"><path d="' + OES + '" fill="none" stroke="#FBF7EE" stroke-width="13" stroke-linecap="round"/><path d="' + OES + '" fill="none" stroke="#E98F88" stroke-width="9" stroke-linecap="round"/></g>' : '') + '<g class="organ" data-organ="stomach">' + mid('stomach', STOM[0] - 4, STOM[1], 62) + '</g>$1<g transform="translate(0 28)">').replace(/(<g class="organ" data-organ="heart">)/, '</g>$1') + '</svg>';
  // (the small intestine moves down a little, so there is room for the stomach)
  const fixed = (food) => { let s = map(food); return s.replace(/<g transform="translate\(0 28\)">([\s\S]*?)<\/g><\/g>(<g class="organ" data-organ="heart">)/, '<g transform="translate(0 28)">$1</g></g>$2'); };
  const beatHeart = (e, k) => { if (e) e.setAttribute('transform', 'translate(' + HEART.join(' ') + ') scale(' + (1 + k).toFixed(3) + ') translate(' + -HEART[0] + ' ' + -HEART[1] + ')'); };
  const H = A.hits('bloodFig'), hits = Object.assign({}, H, { stomach: [{ p: [[270, 318], [330, 312], [332, 372], [292, 382], [270, 362]] }], smallIntestine: [{ p: [[212, 366], [288, 382], [288, 452], [212, 452]] }], mouth: [{ c: MOUTH, r: 20 }], heart: [{ p: [[238, 252], [262, 240], [284, 256], [288, 288], [264, 314], [242, 296]] }] });
  const anchors = Object.assign({ heart: HEART, lungs: [207, 262], stomach: [306, 346], smallIntestine: GUT, mouth: MOUTH, head: [250, 60] });
  const RED = '#B9382F';
  const drops = (n) => Array.from({ length: n }, (_, i) => '<circle r="6" cx="' + [0, 9, -8, 5, -4][i] + '" cy="' + [0, -9, -7, 9, 8][i] + '" fill="' + RED + '" stroke="#FFF3E8" stroke-width="2"/>').join('');

  /* ---------- the window: one tube of blood, close up ---------- */
  const R = 250, TY = 90, TH = 128;
  const toesArt = () => '<svg x="-185" y="-218" width="420" height="270" viewBox="-60 -80 590 380" overflow="visible"><g data-m="foot">' + inner('myFoot').replace(/<rect[^>]*>/g, '') + '</g></svg>';
  const HOPS = [-150, -90, -30, 30, 90, 150];
  const flow = (id) => '<rect x="' + -R + '" y="' + -R + '" width="' + 2 * R + '" height="' + 2 * R + '" fill="#F6E4D6"/>' +
    m('atLungs', '<path d="M-260 -260H260V-20Q190 24 120 -4Q60 26 0 -2Q-60 26 -120 -4Q-190 24 -260 -20Z" fill="#F0A29B" stroke="#FBE9E2" stroke-width="7"/>' + tag('my lungs', 0, -172)) +
    m('atGut', '<path d="M-260 -260H260V-20Q200 6 160 -14T60 -14T-40 -14T-140 -14T-260 -14Z" fill="#EE9D94" stroke="#FBE9E2" stroke-width="7"/><path d="M-240 -100H240" stroke="#D77F78" stroke-width="92" stroke-linecap="round"/>' + tag('small intestine', 0, -190)) +
    m('atFoot', toesArt()) + m('atHeart', mid('heart', 0, -92, 196)) +
    '<rect x="-270" y="' + (TY - TH / 2 - 9) + '" width="540" height="' + (TH + 18) + '" fill="#FBE3DC"/><rect x="-270" y="' + (TY - TH / 2) + '" width="540" height="' + TH + '" fill="' + RED + '"/>' +
    m('cells', Array.from({ length: 22 }, (_, i) => '<g transform="translate(' + (-560 + i * 56) + ' ' + (TY + [-34, 26, -8, 40][i % 4]) + ')"><ellipse rx="21" ry="16" fill="#D2564A"/><ellipse rx="10" ry="6" fill="#BC4238"/></g>').join('')) +
    HOPS.map((x, i) => m('o' + i, '<circle r="13" fill="#8FC0DC" stroke="#F2FAFD" stroke-width="4"/>')).join('') + HOPS.map((x, i) => m('f' + i, i % 3 === 1 ? mid('water-drop', 0, 0, 24) : '<circle r="10" fill="#F2B632" stroke="#FFF3CC" stroke-width="4"/>')).join('') + tag('my blood', 0, 196);
  const lens = (id, body) => '<clipPath id="' + id + '"><circle r="' + R + '"/></clipPath><circle r="' + (R + 4) + '" fill="#F6EFE0"/><g clip-path="url(#' + id + ')">' + body + '</g><circle r="' + (R + 3) + '" fill="none" stroke="#7F9170" stroke-width="16"/><circle r="' + (R - 6) + '" fill="none" stroke="#FBF7EE" stroke-width="4"/>';
  // what hops into the blood, or out of it to the toes; along: how far the blood has moved
  function drawFlow(e, a, along) {
    e.cells.setAttribute('transform', 'translate(' + ((along * 900) % 224).toFixed(1) + ' 0)');
    HOPS.forEach((x, i) => {
      const u = on01(a.used), go = (n, v, x0, y0, dy) => { const k = part(v, i * 0.1, i * 0.1 + 0.5), up = part(u, i * 0.1, i * 0.1 + 0.5), y = lerp(lerp(y0, TY + dy, k) - 34 * Math.sin(Math.PI * k), -70, up); put(e[n + i], x + x0 + lerp(0, 60 + i * 6, up), y); see(e[n + i], (v > 0.001 || a['wait' + n] ? 1 : 0) * (1 - part(up, 0.7, 1))); };
      go('o', on01(a.ox), 0, -52, [-34, 22, -10, 36, -30, 14][i]); go('f', on01(a.food), 24, -92, [24, -30, 34, -20, 18, -36][i]);
    });
  }
  const TOE = root.BodyCloseArt.foot.parts.toes.at, lift = (e, k) => { if (e.foot) e.foot.querySelectorAll('[data-c="toes"]').forEach((t) => t.setAttribute('transform', 'rotate(' + (-30 * k).toFixed(1) + ' ' + TOE.join(' ') + ')')); };

  /* ---------- 1. my blood goes round ---------- */
  const LX = 770, LY = 380, W1 = line([HEART, [240, 262], [212, 250]]), W2 = line([[212, 250], [256, 268], [257, 340], [256, 405]]), W3 = line([[256, 405], [257, 468], [278, 500], [288, 563], [290, 618], [284, 719], [283, 781], [290, 836]]), way = (v) => (v <= 1 ? W1(v) : v <= 2 ? W2(v - 1) : W3(v - 2));
  const pump = async (K, g, n, ms) => { for (let i = 0; i < n; i++) { sound('heartbeat', 0.55); if (!await K.to({ press: 1 }, 130) || !await K.to({ press: 0 }, ms || 330)) return false; } return true; };
  const thread = (e, p) => { const d = Math.hypot(LX - p[0], LY - p[1]); e.thread.innerHTML = '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="26" fill="none" stroke="#7A6A52" stroke-width="4"/><path d="M' + (p[0] + 28 * (LX - p[0]) / d).toFixed(1) + ' ' + (p[1] + 28 * (LY - p[1]) / d).toFixed(1) + 'L' + (LX - (R + 14) * (LX - p[0]) / d).toFixed(1) + ' ' + (LY - (R + 14) * (LY - p[1]) / d).toFixed(1) + '" stroke="#7A6A52" stroke-width="4" stroke-dasharray="4 11" stroke-linecap="round"/>'; };
  const base = (K, o) => { K.base = Object.assign({}, K.base, o); };
  const PRESS = (g, set, after) => ({ from: 0, to: 1, goal: 0.6, at: (v) => [HEART[0], HEART[1] - 60 + 56 * v], hang: [-1.2, -0.6], set: (v) => Object.assign({ press: v }, set ? set(v) : {}), after });
  const wiggle = async (K, n) => { for (let i = 0; i < n; i++) if (!await K.to({ toes: 1 }, 240) || !await K.to({ toes: 0.1 }, 240)) return false; return true; };
  add('blood-ride', (g) => {
    const e = named(g), heart = g.querySelector('[data-organ="heart"]');
    const leg = (i, tagAt, o, late) => ({ from: i, to: i + 1, goal: 0.85, at: way, hang: tagAt, set: (v) => ({ go: v }), after: async (K) => { base(K, Object.assign({ go: i + 1 }, o)); if (!await K.to({ go: i + 1 }, 300)) return false; if (i === 2) return await K.to({ used: 1 }, 1100) && wiggle(K, 3); return K.to(o, 1500); } });
    const K = N(g, (a) => {
      const v = Math.max(0, Math.min(3, a.go || 0)), p = way(v), near = (i) => 1 - part(Math.abs(v - i), 0.35, 0.62);
      put(e.blob, p[0], p[1]); thread(e, p); beatHeart(heart, -0.16 * on01(a.press)); see(e.atHeart, near(0)); see(e.atLungs, near(1)); see(e.atGut, near(2)); see(e.atFoot, near(3));
      put(e.atHeart, 0, 0, 1 - 0.12 * on01(a.press)); drawFlow(e, a, v + 0.12 * (a.pushes || 0)); lift(e, on01(a.toes));
    }, { waitOx: () => stay([[{ waito: 1 }, 10]]) }, { point: () => HEART, PULLS: {
      pump: PRESS(g, (v) => ({ pushes: v }), async (P) => { base(P, { pushes: 3 }); sound('heartbeat', 0.65); if (!await P.to({ press: 0 }, 260)) return false; for (let i = 0; i < 2; i++) { sound('heartbeat', 0.65); if (!await P.to({ press: 1 }, 140) || !await P.to({ press: 0, pushes: i + 2 }, 420)) return false; } return true; }),
      toLungs: leg(0, [-1.6, -0.5], { ox: 1 }), toGut: leg(1, [-1.6, 0.4], { food: 1 }), toFoot: leg(2, [-1.4, 0.2], { used: 1 }),
    } });
    let t = 0; each(g, (dt) => { if (K.a.quiet) return; t += dt; if (t > 1.1 && !(K.a.press > 0.02)) { t = 0; const h = heart; h.animate([{ scale: 1 }, { scale: 1.09 }, { scale: 1 }], { duration: 330 }); } });
    heart.style.transformBox = 'fill-box'; heart.style.transformOrigin = 'center';
    return K;
  }, true);
  const RB = [40, 8, 1010, 900];
  A.addView('bloodRide', { box: RB, hits, anchors, draw: () => ready(wrap('blood-ride', {}, fixed(false) + m('thread', '') + m('blob', drops(5)) + '<g transform="translate(' + LX + ' ' + LY + ')">' + lens(M.id('ride'), flow()) + '</g>')) });

  /* ---------- 2. oxygen goes from my lungs into my blood ---------- */
  add('lung-window', (g) => {
    const e = named(g); let s = 0;
    const K = N(g, (a) => { ['atHeart', 'atGut', 'atFoot'].forEach((n) => see(e[n], 0)); drawFlow(e, a, s); }, { oxHop: () => stay([[{ waito: 1 }, 10], [{ ox: 1 }, 2200]]) }, { point: () => [0, 0] });
    each(g, (dt) => { if (BP.lessMotion()) return; s += dt * 0.12; drawFlow(e, K.a, s); });
    return K;
  }, true);
  A.addView('lungWindow', { box: [-272, -272, 544, 544], hits: {}, anchors: { head: [0, -200] }, draw: () => lit(ready(wrap('lung-window', { waito: 1 }, lens(M.id('lung'), flow())))) }); A.addWhere('lungWindow', [212, 262], 40);

  /* ---------- 3. the maps to tap ---------- */
  add('blood-map', (g) => {
    const e = named(g), heart = g.querySelector('[data-organ="heart"]'), goTo = line([[207, 262], [240, 262], [256, 268], [257, 468], [288, 563], [284, 719], [290, 836]]), gut = line([GUT, [257, 430], [257, 468], [288, 563], [284, 719], [290, 836]]), soup = line([STOM, [282, 372], [232, 392], GUT]), arm = line([HEART, [285, 218], [308, 208], [330, 214], [344, 254], [353, 316], [368, 379], [389, 441], [404, 496]]);
    return N(g, (a) => {
      beatHeart(heart, 0.16 * on01(a.beat));
      for (let i = 0; i < 6; i++) { const v = on01((a.ox || 0) * 1.6 - i * 0.12), u = on01((a.fd || 0) * 1.6 - i * 0.12), w = on01((a.am || 0) * 1.6 - i * 0.12); put(e['x' + i], ...goTo(v)); see(e['x' + i], a.ox > 0 ? 1 : 0); const q = a.am > 0 ? arm(w) : gut(u); put(e['y' + i], ...q); see(e['y' + i], a.fd > 0 || a.am > 0 || a.gold ? 1 : 0); if (a.gold && !a.fd && !a.am) put(e['y' + i], 257 + (i % 2 ? 5 : -5), 296 + i * 14); }
      put(e.soup, ...soup(a.soup || 0)); see(e.soup, a.soupy);
    }, { oxIn: () => stay([[{ ox: 1 }, 2600]]), foodIn: () => stay([[{ fd: 1 }, 2600]]), beatIt: () => Array.from({ length: 4 }, () => [[{ beat: 1 }, 160, null, 'heartbeat'], [{ beat: 0 }, 420]]).flat().concat([[{ fd: 0.01 }, 10], [{ fd: 1 }, 1800]]), armIt: () => stay([[{ beat: 1 }, 160, null, 'heartbeat'], [{ beat: 0 }, 300], [{ am: 0.01 }, 10], [{ am: 1 }, 2200]]), soupOn: () => stay([[{ soup: 1 }, 1500]]), pulse: () => Array.from({ length: 4 }, () => [[{ beat: 1 }, 160, null, 'heartbeat'], [{ beat: 0 }, 420]]).flat() }, { point: () => HEART });
  });
  const dots = Array.from({ length: 6 }, (_, i) => m('x' + i, '<circle r="7" fill="#8FC0DC" stroke="#F2FAFD" stroke-width="2.5"/>') + m('y' + i, '<circle r="6" fill="#F2B632" stroke="#FFF3CC" stroke-width="2.5"/>')).join('') + m('soup', mid('food-soup', 0, 0, 40));
  const mapView = (n, set, food, box) => A.addView(n, { box: box || [90, 0, 320, 500], hits, anchors, draw: () => ready(wrap('blood-map', set || {}, fixed(food) + dots)) });
  mapView('bloodMap', {}, false); mapView('soupMap', { soupy: 1 }, true); mapView('goldMap', { gold: 1 }, true); mapView('plateMap', {}, true);

  /* ---------- 4. from my plate to my toe ---------- */
  const TRIP = [MOUTH, [254, 236], [304, 350], [250, 408]], eats = line([MOUTH, [250, 210], [262, 262], [292, 318], [306, 352], [286, 376], [232, 392], [230, 412], [262, 420]]);
  const share = [0, 0.3, 0.62, 1], tripAt = (v) => { if (v >= 4) return W3((v - 4)); if (v > 3) return [lerp(262, 257, v - 3), lerp(420, 405, v - 3)]; const i = Math.min(2, Math.floor(v)); return eats(lerp(share[i], share[i + 1], v - i)); };
  const shots = [['chewing', 0.6], ['swallowing', 0.55], ['churning', 0.72], ['soaking', 0.62]], shot = (v, k) => { const b = A.box(v); return '<g transform="scale(' + k + ') translate(' + -(b[0] + b[2] / 2) + ' ' + -(b[1] + b[3] / 2) + ')">' + inner(v) + '</g>'; };
  add('plate-trip', (g) => {
    const e = named(g), heart = g.querySelector('[data-organ="heart"]'), film = shots.map(([v], i) => BP.of(e['s' + i]));
    e.s3.querySelectorAll('text').forEach((t) => { if (t.getAttribute('font-size') === '26') { t.previousElementSibling.remove(); t.remove(); } });   // its own name is cut by the round window: another is put beside it
    const soakAt = (v) => { const b = A.box('soaking'), k = shots[3][1]; return [LX + ((200 + 380 * v) - b[2] / 2) * k, LY + ((250 - 60 * v) - b[3] / 2) * k]; };
    return N(g, (a) => {
      const v = Math.max(0, Math.min(5, a.trip || 0)), p = tripAt(v), near = (i) => 1 - part(Math.abs(v - i), 0.42, 0.58);
      put(e.bite, p[0], p[1]); see(e.b0, 1 - part(v, 0.3, 0.6)); see(e.b1, part(v, 0.3, 0.6) * (1 - part(v, 1.8, 2.3))); see(e.b2, part(v, 1.8, 2.3) * (1 - part(v, 3.3, 3.9))); see(e.b3, part(v, 3.4, 4)); thread(e, p); beatHeart(heart, -0.16 * on01(a.press));
      [0, 1, 2].forEach((i) => see(e['s' + i], near(i))); see(e.s3, v < 3 ? near(3) : 1 - part(v, 3.5, 3.9)); see(e.s4, part(v, 3.5, 3.9)); see(e.atLungs, 0); see(e.atGut, 0); see(e.atHeart, 1 - part(v, 4.3, 4.7)); see(e.atFoot, part(v, 4.4, 4.8));
      const c = part(v, 0, 0.45); if (film[0]) film[0].set({ jaw: Math.abs(Math.sin(c * 9.42)), bits: 2 * c }); if (film[1]) film[1].set({ down: part(v, 0.55, 1.45) }); if (film[2]) film[2].set({ stir: part(v, 1.6, 2.45) }); if (film[3]) film[3].set({ along: Math.max(0.1 * part(v, 2.6, 3), on01(a.soak)) });
      drawFlow(e, { food: v > 3.4 ? 1 : 0, used: a.used }, v * 1.2 + 0.1 * (a.pushes || 0)); put(e.atHeart, 0, 0, 1 - 0.12 * on01(a.press)); lift(e, on01(a.toes));
    }, {}, { point: () => MOUTH, PULLS: {
      lead: { from: 0, to: 3, goal: 2.7, at: tripAt, hang: [-1.5, 0], set: (v) => ({ trip: v }), after: (K) => { base(K, { trip: 3 }); return K.to({ trip: 3 }, 300); } },
      dotsIn: { from: 0, to: 1, goal: 0.8, at: soakAt, hang: [0, -1.3], set: (v) => ({ soak: v }), after: async (K) => { base(K, { trip: 4, soak: 1 }); return await K.to({ soak: 1 }, 700) && K.to({ trip: 4 }, 1100); } },
      pump: PRESS(g, null, async (K) => { base(K, { trip: 5 }); for (let i = 1; i <= 4; i++) { sound('heartbeat', 0.65); if (!await K.to({ press: 1 }, 130) || !await K.to({ press: 0, trip: 4 + i / 4 }, 480)) return false; } return true; }),
      toe: { from: 0, to: 1, goal: 0.7, at: (v) => [LX + 150, LY - 40 - 95 * v], hang: [0.4, -1], set: (v) => ({ toes: v, used: v }), after: async (K) => { base(K, { used: 1 }); return await K.to({ used: 1, toes: 1 }, 300) && wiggle(K, 5); } },
    } });
  }, true);
  A.addView('plateTrip', { box: RB, hits, anchors, draw: () => ready(wrap('plate-trip', {}, fixed(true) + m('thread', '') + m('bite', m('b0', mid('bread-bite', 0, 0, 34)) + m('b1', mid('bread-bits', 0, 0, 36)) + m('b2', mid('food-soup', 0, 0, 36)) + m('b3', [[-6, -10], [5, 0], [-5, 10]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="6" fill="#F2B632" stroke="#FFF3CC" stroke-width="2"/>').join(''))) +
    '<g transform="translate(' + LX + ' ' + LY + ')">' + lens(M.id('trip'), shots.map(([v, k], i) => m('s' + i, shot(v, k) + (i === 3 ? '<rect x="-26" y="124" width="112" height="40" rx="8" fill="#F4E6C6" stroke="#D9C08F" stroke-width="2"/>' + words('my blood', 30, 152, 22) : ''))).join('') + m('s4', flow())) + '</g>')) });

  /* ---------- the journey in order, and answer pictures ---------- */
  const P = A.props = A.props || {}, PLACE = { mouth: 'mouth-child', stomach: 'stomach', smallIntestine: 'smallIntestine', blood: 'blood-drop', muscle: 'muscle-strong' };
  const places = (ids) => ({ box: [0, 0, ids.length * 190 + 10, 300], hits: {}, anchors: {}, draw: (T, o) => { const hide = (o && o.hide) || []; return ids.map((id, i) => { const x = 100 + i * 190, c = C[PLACE[id]], k = Math.min(148 / c.px[0], 170 / c.px[1]); return '<rect x="' + (x - 86) + '" y="14" width="172" height="200" rx="16" fill="#FBF6EA" stroke="#CDBE9E" stroke-width="4" stroke-dasharray="12 9"/>' + (i ? '<path d="M' + (x - 104) + ' 104l16 12-16 12" fill="none" stroke="#8A6A45" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' : '') + '<g class="organ' + (hide.includes(id) ? ' unseen' : '') + '" data-organ="' + id + '">' + mid(PLACE[id], x, 114, c.px[0] * k) + '</g><text x="' + x + '" y="268" font-size="44" font-weight="700" text-anchor="middle" fill="#8a7d6b">' + (i + 1) + '</text>'; }).join(''); } });
  A.addView('order4', places(['mouth', 'stomach', 'smallIntestine', 'blood'])); A.addView('order5', places(['mouth', 'stomach', 'smallIntestine', 'blood', 'muscle']));
  P['oxygen-food'] = [300, 200, mid('oxygen', 78, 70, 62) + mid('oxygen', 60, 138, 62) + mid('food-goodness', 200, 104, 170)];
  P['tiny-food'] = [260, 190, mid('food-goodness', 130, 95, 220)];
  root.BodyBlood = { PLACE };
})(window);
