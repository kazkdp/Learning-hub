/* My Body – growing up (life-art.js). Adds views to BodyArt (body-art.js loads first).
   'lifeStages'  six people, from a baby to an older adult, in order from the youngest (left) to the oldest (right).
   'lifeMixed'   the same six people, mixed up (for putting them in order: the picture must not give the order away).
   'lifeThree'   the three he learns first (Year 2): a baby, a child and an adult.
   Like the main body: no hair, nothing private, so a person is not a boy or a girl (Kas, 21 Dec 2026). The size and
   the shape of the body show the age: a baby's head is big for its body; an older adult walks with a stick. */
(function () {
  'use strict';
  const A = window.BodyArt, K = A.kit;
  const organ = (id, inner) => '<g class="organ" data-organ="' + id + '">' + inner + '</g>';
  const poly = (p) => ({ p });
  const GROUND = 300;

  // one person standing on the ground at x: h = height, hr = head size compared with the height
  // a baby sits on the floor: a big head on a round body, the legs out in front
  function baby(T, x) {
    const g = GROUND, line = T.line, skin = T.skin;
    let s = K.line([[x - 6, g - 12], [x - 26, g - 6]], 11, line) + K.line([[x - 6, g - 12], [x - 26, g - 6]], 8, skin);
    s += K.line([[x + 6, g - 12], [x + 26, g - 6]], 11, line) + K.line([[x + 6, g - 12], [x + 26, g - 6]], 8, skin);
    s += '<ellipse cx="' + x + '" cy="' + (g - 26) + '" rx="19" ry="20" fill="' + skin + '" stroke="' + line + '" stroke-width="2"/>';
    s += K.line([[x - 15, g - 36], [x - 24, g - 22]], 9, line) + K.line([[x - 15, g - 36], [x - 24, g - 22]], 6, skin);
    s += K.line([[x + 15, g - 36], [x + 24, g - 22]], 9, line) + K.line([[x + 15, g - 36], [x + 24, g - 22]], 6, skin);
    s += '<circle cx="' + x + '" cy="' + (g - 64) + '" r="19" fill="' + skin + '" stroke="' + line + '" stroke-width="2"/>';
    s += '<circle cx="' + (x - 7) + '" cy="' + (g - 65) + '" r="2" fill="#2a2420"/><circle cx="' + (x + 7) + '" cy="' + (g - 65) + '" r="2" fill="#2a2420"/>';
    s += '<path d="M' + (x - 5) + ',' + (g - 56) + ' Q' + x + ',' + (g - 53) + ' ' + (x + 5) + ',' + (g - 56) + '" fill="none" stroke="' + line + '" stroke-width="1.6" stroke-linecap="round"/>';
    return { svg: s, box: [x - 34, g - 88, 68, 90] };
  }
  // A painted person (art/manifest.js: BodyCutouts, cut from sheet-life), with its paper shadow. The painting carries
  // how tall each one is; the drawings below stand in until there is one.
  function painted(id, x, h) {
    const C = (window.BodyCutouts || {})[id];
    if (!C || !C.src) return null;
    const k = h / C.px[1], w = C.px[0] * k, pad = (C.shadowPad || 0) * k, y = GROUND - h;
    const img = (src, l, t, iw, ih) => '<image href="' + src + '" x="' + l + '" y="' + t + '" width="' + iw + '" height="' + ih + '" preserveAspectRatio="none"/>';
    return { svg: (C.shadow ? img(C.shadow, x - w / 2 - pad + 2, y - pad + 3, w + 2 * pad, h + 2 * pad) : '') + img(C.src, x - w / 2, y, w, h),
      box: [x - w / 2 - 4, y - 4, w + 8, h + 6] };
  }
  function person(T, x, h, hr, opts) {
    const o = opts || {}, lean = o.stoop ? 6 : 0;
    const art = painted(o.id, x, o.paintH || h);
    if (art) return art;
    if (o.sit) return baby(T, x);
    const head = h * hr, neckY = GROUND - h + head * 2;
    const hip = GROUND - h * 0.47, sh = neckY + h * 0.03, w = h * (o.wide || 0.13);
    const limb = Math.max(5, h * 0.07);
    let s = '';
    // legs and arms (behind the body)
    s += K.line([[x - w * 0.45, hip], [x - w * 0.5, GROUND - 4]], limb, T.line) + K.line([[x - w * 0.45, hip], [x - w * 0.5, GROUND - 4]], limb - 3, T.skin);
    s += K.line([[x + w * 0.45, hip], [x + w * 0.5, GROUND - 4]], limb, T.line) + K.line([[x + w * 0.45, hip], [x + w * 0.5, GROUND - 4]], limb - 3, T.skin);
    const hand = hip + h * 0.06;
    s += K.line([[x - w, sh + 4], [x - w * 1.35 + lean, hand]], limb * 0.85, T.line) + K.line([[x - w, sh + 4], [x - w * 1.35 + lean, hand]], limb * 0.85 - 3, T.skin);
    s += K.line([[x + w, sh + 4], [x + w * 1.35 + lean, hand]], limb * 0.85, T.line) + K.line([[x + w, sh + 4], [x + w * 1.35 + lean, hand]], limb * 0.85 - 3, T.skin);
    // the body
    s += '<path d="M' + (x - w) + ',' + sh + ' Q' + x + ',' + (sh - h * 0.03) + ' ' + (x + w) + ',' + sh + ' L' + (x + w * 0.8) + ',' + (hip + 4) + ' Q' + x + ',' + (hip + 10) + ' ' + (x - w * 0.8) + ',' + (hip + 4) + ' Z" fill="' + T.skin + '" stroke="' + T.line + '" stroke-width="2" stroke-linejoin="round"/>';
    // the head
    const hx = x + lean, hy = neckY - head;
    s += '<circle cx="' + hx + '" cy="' + hy + '" r="' + head + '" fill="' + T.skin + '" stroke="' + T.line + '" stroke-width="2"/>';
    s += '<circle cx="' + (hx - head * 0.35) + '" cy="' + (hy - head * 0.05) + '" r="' + Math.max(1.6, head * 0.09) + '" fill="#2a2420"/><circle cx="' + (hx + head * 0.35) + '" cy="' + (hy - head * 0.05) + '" r="' + Math.max(1.6, head * 0.09) + '" fill="#2a2420"/>';
    s += '<path d="M' + (hx - head * 0.3) + ',' + (hy + head * 0.38) + ' Q' + hx + ',' + (hy + head * 0.55) + ' ' + (hx + head * 0.3) + ',' + (hy + head * 0.38) + '" fill="none" stroke="' + T.line + '" stroke-width="1.8" stroke-linecap="round"/>';
    if (o.lines) s += [-0.62, -0.5].map((k) => '<path d="M' + (hx - head * 0.4) + ',' + (hy + head * k) + ' Q' + hx + ',' + (hy + head * (k - 0.06)) + ' ' + (hx + head * 0.4) + ',' + (hy + head * k) + '" fill="none" stroke="' + T.line + '" stroke-width="1.3" opacity="0.7"/>').join('');
    if (o.stick) s += K.line([[x + w * 1.35 + lean + 4, hand], [x + w * 1.6 + lean, GROUND - 2]], 4, '#8a6a4a') + K.line([[x + w * 1.35 + lean - 2, hand], [x + w * 1.35 + lean + 10, hand - 4]], 4, '#8a6a4a');
    return { svg: s, box: [x - w * 1.9, GROUND - h - 6, w * 3.8 + (o.stick ? 10 : 0), h + 8] };
  }
  const PEOPLE = {
    // (paintH: the height of the painting, on the same scale as the 214 of the adult)
    baby: { h: 84, hr: 0.25, sit: true, paintH: 80 },
    toddler: { h: 90, hr: 0.2, wide: 0.17, paintH: 108 },
    child: { h: 140, hr: 0.15 },
    teenager: { h: 178, hr: 0.135, wide: 0.115 },
    adult: { h: 214, hr: 0.12 },
    olderAdult: { h: 204, hr: 0.12, stoop: true, stick: true, lines: true },
  };
  Object.keys(PEOPLE).forEach((id) => { PEOPLE[id].id = id; });
  const ORDER = ['baby', 'toddler', 'child', 'teenager', 'adult', 'olderAdult'];
  const MIXED = ['child', 'olderAdult', 'baby', 'adult', 'toddler', 'teenager'];
  const XS = [60, 160, 270, 390, 510, 630];
  // the adult asleep on its back: eyes closed, the head on a pillow, under a blanket
  const ASLEEP = (T) => '<rect x="4" y="84" width="322" height="20" rx="9" fill="#E3D8C4"/><rect x="8" y="58" width="78" height="30" rx="14" fill="#FBF7EF" stroke="#D8CDBF" stroke-width="2"/>' +
    '<circle cx="50" cy="42" r="26" fill="' + T.skin + '" stroke="' + T.line + '" stroke-width="2"/>' +
    '<path d="M52 30q5 5 10 1M36 30q5 5 10 1M45 52q5 4 10 0" fill="none" stroke="#2a2420" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M76 88c-4-30 14-42 48-42h150c30 0 46 14 46 42z" fill="#A9B79A" stroke="#8A957E" stroke-width="2"/><path d="M100 52c-10 8-12 20-10 36" fill="none" stroke="#8A957E" stroke-width="2"/>';
  function make(list, xs, width) {
    const XP = xs || XS, wide = width || 700;
    const hits = {}, anchors = {};
    list.forEach((id, i) => {
      const p = PEOPLE[id], b = person(A.TONES[0], XP[i], p.h, p.hr, p).box;
      hits[id] = [poly([[b[0], b[1]], [b[0] + b[2], b[1]], [b[0] + b[2], b[1] + b[3]], [b[0], b[1] + b[3]]])];
      anchors[id] = [XP[i], GROUND - p.h * 0.55];
    });
    return {
      box: [0, 40, wide, xs ? 300 : 280], hits, anchors,
      draw: (T, o) => '<rect x="0" y="0" width="' + wide + '" height="340" fill="#F6F0E4"/>' + K.line([[10, GROUND + 2], [wide - 10, GROUND + 2]], 2, '#d8cdbf') +
        list.map((id, i) => { const p = PEOPLE[id], g = organ(id, person(T, XP[i], p.h, p.hr, p).svg); return o && (o.hide || []).indexOf(id) >= 0 ? g.replace('class="organ"', 'class="organ unseen"') : g; }).join('') +
        // putting them in order: the places on the line are numbered
        (o && o.hide && o.hide.length ? list.map((id, i) => '<text x="' + XP[i] + '" y="332" font-size="26" font-weight="700" text-anchor="middle" fill="#8a7d6b">' + (i + 1) + '</text>').join('') : ''),
    };
  }
  A.addView('lifeStages', make(ORDER));
  A.addView('lifeMixed', make(MIXED));
  // Year 2: only the three he learns, far apart. A person in opts.hide is left out until it is put in its place.
  A.addView('lifeThree', make(['baby', 'child', 'adult'], [90, 250, 410], 500));
  // One person alone on a see-through page, for the scenes and the answer cards ('asleep' lies down).
  A.person = (id) => {
    const T = A.TONES[0];
    if (id === 'asleep') return { w: 330, h: 110, svg: ASLEEP(T) };
    const p = PEOPLE[id]; if (!p) return null;
    const q = person(T, 0, p.h, p.hr, p), b = q.box, top = GROUND - (p.paintH || p.h) - 6;
    return { w: b[2], h: GROUND - top + 4, svg: '<g transform="translate(' + (-b[0]) + ' ' + (-top) + ')">' + q.svg + '</g>' };
  };
})();
