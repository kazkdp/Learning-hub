/* My Body – one person who grows, and a family (grow.js), for Growing up (Year 2).
   One number, years (0 to 20), is the truth: how tall the person is, how big the head and the legs are for the body, and how far back we
   stand. The five painted people (person-art.js: baby, toddler, child, teen, grown) are drawn piece by piece on the same places, and one
   takes over from the next. The chair always stays 90 cm high, so what changes is the person.
     'growing', 'growBaby', 'growAdult'   the person, with the ribbon of years under them (years 0, 0 and 20)
     'flipBook'                           the same person on the pages of a small book; its knob slides, also in a question
     'family'                             a baby, a toddler, a child and an adult; each can do one thing (milk, walk, read, drive, hold)
     'growThree', 'growFour'              three or four of them standing in order, on numbered places
     'photos', 'photosIn'                 a baby, a photo that is missing, and an adult; in the scene he puts the missing one in
   Answer pictures (BodyArt.props): photo-baby, photo-child, photo-adult, baby-bottle. */
(function (root) {
  'use strict';
  const A = root.BodyArt, ART = root.BodyPersonArt || {}, BP = root.BodyPerson, CUT = root.BodyCutouts || {};
  if (!A || !BP || !ART.toddler || !ART.teen || !ART.grown) return;
  // [years, whose painting, how tall in cm]
  const AGES = [[0, 'baby', 70], [2, 'toddler', 87], [8, 'child', 128], [14, 'teen', 163], [20, 'grown', 175]];
  const FROM = 0, TO = 20, MID = 380, GROUND = 640, KNOBY = 738, xAt = (y) => 80 + 30 * y, yearAt = (x) => Math.max(FROM, Math.min(TO, (x - 80) / 30));
  const lerp = (a, b, t) => a + (b - a) * t, part01 = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
  const pic = (name, x, y, w, h) => { const c = CUT[name]; if (!c) return ''; const k = w / c.px[0], p = (c.shadowPad || 0) * k; return (c.shadow ? '<image href="' + c.shadow + '" x="' + (x - p) + '" y="' + (y - p) + '" width="' + (w + 2 * p) + '" height="' + (h + 2 * p) + '" preserveAspectRatio="none"/>' : '') + '<image href="' + c.src + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"/>'; };
  // a painted thing standing on the ground: x its middle, h how tall
  const stands = (name, x, ground, h) => { const c = CUT[name]; if (!c) return ''; const w = h * c.px[0] / c.px[1]; return pic(name, x - w / 2, ground - h, w, h); };
  const personAt = (art, x, ground, h) => { const P = ART[art], k = h / P.box[3]; return '<g transform="translate(' + (x - P.parts.head.at[0] * k).toFixed(1) + ' ' + (ground - h).toFixed(1) + ') scale(' + k.toFixed(4) + ')">' + BP.svg(art) + '</g>'; };

  /* ---------- the person who grows ---------- */
  const PIECES = BP.order(ART.child);
  function between(years, L) {
    L = L || AGES; let i = 0; while (i < L.length - 2 && years > L[i + 1][0]) i++;
    const [y0, a, h0] = L[i], [y1, b, h1] = L[i + 1], t = part01(years, y0, y1), P = ART[a], Q = ART[b], m = P.parts.head.at[0], n = Q.parts.head.at[0], parts = {};
    PIECES.forEach((p) => { const u = P.parts[p], v = Q.parts[p]; parts[p] = { x: lerp(u.x - m, v.x - n, t), y: lerp(u.y, v.y, t) - 420, w: lerp(u.w, v.w, t), h: lerp(u.h, v.h, t), at: u.at && v.at ? [lerp(u.at[0] - m, v.at[0] - n, t), lerp(u.at[1], v.at[1], t) - 420] : u.at }; });
    return { a, b, t, tall: lerp(h0, h1, t), who: { box: [0, 0, 0, 420], pad: P.pad, parts } };
  }
  /* The same person anywhere else (ages.js), up to old age: BodyGrow.html(), then BodyGrow.painter(its <g>)(years, x, ground, units to a
     centimetre, centimetres, numbers of the person). The feet stand on the ground at x. */
  const LIFE = ART.older ? AGES.concat([[45, 'grown', 175], [75, 'older', 170]]) : AGES;
  const allPieces = (names) => (f) => PIECES.map((p) => '<g data-p="' + p + '">' + names.map((n) => '<g data-age="' + n + '" display="none">' + f(ART[n].parts[p], ART[n]) + '</g>').join('') + '</g>').join('');
  const html = () => { const all = allPieces([...new Set(LIFE.map((l) => l[1]))]); return '<g>' + all((o, P) => (o.shade ? image(o, o.shade, P.pad) : '')) + '</g><g>' + all((o) => image(o, o.src)) + '</g>'; };
  function painter(who) {
    const bits = PIECES.map((p) => [p, [...who.querySelectorAll('[data-p="' + p + '"]')].map((x) => [x, Object.fromEntries([...x.children].map((c) => [c.dataset.age, c]))])]);
    return (years, x, ground, unit, cm, a) => {
      const n = between(years, LIFE), T = BP.places(n.who, a || {}), same = n.a === n.b, young = same ? 1 : 1 - part01(n.t, 0.5, 0.72), old = same ? 1 : part01(n.t, 0.28, 0.55);
      who.setAttribute('transform', 'translate(' + x + ' ' + ground + ') scale(' + ((cm || n.tall) * unit / 420).toFixed(4) + ')');
      bits.forEach(([p, groups]) => groups.forEach(([g, by]) => {
        g.setAttribute('transform', 'matrix(' + T[p].map((v) => v.toFixed(4)).join(' ') + ')');
        for (const age in by) {
          const c = by[age], o = age === n.a ? young : age === n.b ? old : 0; if (!o) { c.setAttribute('display', 'none'); continue; }
          c.removeAttribute('display'); c.setAttribute('opacity', o.toFixed(3)); const i = c.firstChild, r = n.who.parts[p]; if (!i) continue; const q = +i.dataset.pad || 0;
          i.setAttribute('x', r.x - q); i.setAttribute('y', r.y - q); i.setAttribute('width', r.w + 2 * q); i.setAttribute('height', r.h + 2 * q);
        }
      }));
    };
  }
  const image = (o, src, pad) => '<image href="' + src + '" preserveAspectRatio="none"' + (pad ? ' data-pad="' + pad + '"' : '') + '/>';
  const grower = (set, book) => {
    const all = (f) => PIECES.map((p) => '<g data-p="' + p + '">' + AGES.map(([, n]) => '<g data-age="' + n + '" display="none">' + f(ART[n].parts[p], ART[n]) + '</g>').join('') + '</g>').join('');
    const ticks = Array.from({ length: 21 }, (_, i) => '<path d="M' + xAt(i) + ' ' + (KNOBY - 9) + 'v18" stroke="#FBF7EE" stroke-width="3" stroke-linecap="round" opacity=".8"/>').join('');
    const page = '<g data-g="page"><rect x="190" y="52" width="380" height="600" rx="10" fill="#D9CDB6"/><rect x="184" y="46" width="380" height="600" rx="10" fill="#EADFCB"/><rect x="178" y="40" width="380" height="600" rx="10" fill="#FDFAF3" stroke="#E2D7C2" stroke-width="2"/>' + Array.from({ length: 9 }, (_, i) => '<circle cx="' + (208 + i * 40) + '" cy="60" r="7" fill="#CFC2A9"/><path d="M' + (208 + i * 40) + ' 60v-30" stroke="#8B7E68" stroke-width="5" stroke-linecap="round"/>').join('') + '</g>';
    return '<g class="grower"' + (book ? ' data-book="1"' : '') + " data-set='" + JSON.stringify(set) + "'>" +
      (book ? page : '<rect x="30" y="' + (GROUND - 10) + '" width="750" height="24" rx="12" fill="#E3D6BC"/><g data-g="chair"></g><g data-g="mat"><rect rx="26" fill="#C9D3BC"/><rect rx="20" fill="none" stroke="#F4EEDD" stroke-width="3" stroke-dasharray="9 8"/></g>') +
      '<g data-g="who"><g>' + all((o, P) => (o.shade ? image(o, o.shade, P.pad) : '')) + '</g><g>' + all((o) => image(o, o.src)) + '</g></g>' +
      '<g data-g="snap" fill="none" stroke="#7A6A52" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0"></g>' +
      '<rect data-g="zone" x="' + xAt(4) + '" y="' + (KNOBY - 25) + '" width="' + (xAt(12.5) - xAt(4)) + '" height="50" rx="25" fill="#F3D98A" opacity="0"/>' +
      '<path d="M' + xAt(0) + ' ' + KNOBY + 'H' + xAt(20) + '" stroke="#8FA383" stroke-width="30" stroke-linecap="round"/>' + ticks +
      '<g data-g="knob" style="cursor:grab"><circle r="46" fill="#fff" fill-opacity="0"/><circle cy="3" r="25" fill="#5a4630" opacity=".2"/><circle r="25" fill="#FBF3E2" stroke="#D9A441" stroke-width="6"/><path d="M-5 -8l-7 8 7 8M5 -8l7 8 -7 8" fill="none" stroke="#7A5C22" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></g>';
  };
  const go = (years, ms) => () => Object.assign([[{ years }, ms || 1700]], { stay: true, end: { years } });
  const MOVES = { toBaby: go(0, 1900), toChild: go(8, 2100), toAdult: go(20, 2300), again: (still) => Object.assign([[{ years: 0 }, 900], [{ years: 0 }, 250], [{ years: 20 }, 2600]], { stay: true }),
    snap: () => Object.assign([[{ snap: 0 }, 1], [{ snap: 1 }, 520], [{ snap: 1 }, 300], [{ snap: 0 }, 350]], { stay: true }) };

  function growControl(g) {
    const e = {}, book = !!g.dataset.book; g.querySelectorAll('[data-g]').forEach((x) => { e[x.dataset.g] = x; });
    const bits = PIECES.map((p) => [p, [...e.who.querySelectorAll('[data-p="' + p + '"]')].map((x) => [x, Object.fromEntries([...x.children].map((c) => [c.dataset.age, c]))])]);
    const at = { years: yearsPull('years'), flip: yearsPull('flip') };
    function draw(a) {
      const years = Math.max(FROM, Math.min(TO, a.years || 0)), n = between(years), z = book ? 3 : 4.5 - (n.tall - 70) / 105 * 1.2, k = n.tall * z / 420, T = BP.places(n.who, a);
      const young = book ? (n.t < 0.5 ? 1 : 0) : 1 - part01(n.t, 0.5, 0.72), old = book ? 1 - young : part01(n.t, 0.28, 0.55);   // the older one is there before the younger one goes
      e.who.setAttribute('transform', 'translate(' + (book ? 368 : MID) + ' ' + (book ? 622 : GROUND) + ') scale(' + k.toFixed(4) + ')');
      bits.forEach(([p, groups]) => groups.forEach(([x, by]) => {
        x.setAttribute('transform', 'matrix(' + T[p].map((v) => v.toFixed(4)).join(' ') + ')');
        for (const age in by) {
          const c = by[age], o = age === n.a ? young : age === n.b ? old : 0;
          if (!o) { c.setAttribute('display', 'none'); continue; }
          c.removeAttribute('display'); c.setAttribute('opacity', o.toFixed(3));
          const i = c.firstChild, r = n.who.parts[p]; if (!i) continue; const q = +i.dataset.pad || 0;
          i.setAttribute('x', r.x - q); i.setAttribute('y', r.y - q); i.setAttribute('width', r.w + 2 * q); i.setAttribute('height', r.h + 2 * q);
        }
      }));
      e.knob.setAttribute('transform', 'translate(' + xAt(years) + ' ' + KNOBY + ')'); e.knob.setAttribute('aria-valuenow', Math.round(years));
      e.zone.setAttribute('opacity', a.zone ? 0.9 : 0);
      const top = GROUND - n.tall * z, s = 1.25 - 0.2 * (a.snap || 0), w = Math.max(130, n.tall * z * 0.34) * s, h = n.tall * z / 2 * s + 14, cy = (GROUND + top) / 2, c = 44;
      e.snap.setAttribute('opacity', Math.min(1, (a.snap || 0) * 1.6).toFixed(2));
      e.snap.innerHTML = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => '<path d="M' + (MID + u * w) + ' ' + (cy + v * h - v * c) + 'V' + (cy + v * h) + 'H' + (MID + u * w - u * c) + '"/>').join('');
      if (book) { e.page.setAttribute('transform', 'rotate(' + (Math.floor(years) % 2 ? 0.5 : -0.5) + ' 380 40)'); return; }
      const ch = 90 * z; if (!e.chair.firstChild) e.chair.innerHTML = stands('chair', 0, 0, 100);
      e.chair.setAttribute('transform', 'translate(' + (MID + 265) + ' ' + (GROUND + 2) + ') scale(' + (ch / 100).toFixed(4) + ')');
      // the baby lies on a mat, seen from above; as the child stands up it becomes a mat on the floor
      const up = part01(years, 0.3, 1.9), mh = lerp(n.tall * z + 46, 18, up), mw = 330, my = lerp(GROUND + 24, GROUND + 12, up) - mh, r = e.mat.children;
      [[r[0], 0], [r[1], 9]].forEach(([q, d]) => { q.setAttribute('x', MID - mw / 2 + d); q.setAttribute('y', my + d); q.setAttribute('width', mw - 2 * d); q.setAttribute('height', Math.max(0, mh - 2 * d)); q.setAttribute('rx', Math.min(26, mh / 2)); });
      r[1].setAttribute('opacity', 1 - up); e.mat.setAttribute('opacity', 1 - part01(years, 2, 4));
    }
    const C = BP.numbers(g, draw, MOVES, { PULLS: at, xAt, yearAt, knobY: KNOBY, knob: () => e.knob, knobX: () => xAt(C.a.years || 0), near: (x, y) => Math.abs(y - KNOBY) < 60 && x > 20 && x < 740, point: () => [xAt(C.a.years || 0), KNOBY] });
    // in a question the book can be looked through (in a scene the page above it takes the hand)
    if (book) {
      let d = null; const x = (ev) => { const m = g.getScreenCTM(); return (ev.clientX - m.e) / m.a; };
      e.knob.addEventListener('pointerdown', (ev) => { d = ev.pointerId; e.knob.setPointerCapture(d); ev.preventDefault(); });
      e.knob.addEventListener('pointermove', (ev) => { if (ev.pointerId === d) { C.set({ years: yearAt(x(ev)) }); C.base = { years: C.a.years }; } });
      ['pointerup', 'pointercancel'].forEach((n) => e.knob.addEventListener(n, () => { d = null; }));
    }
    return C;
  }
  function yearsPull() { return { from: 0, to: 20, goal: 15, at: (v) => [xAt(v), KNOBY], set: (v) => ({ years: v }), hang: [0.3, -1.1], after: async (P) => { P.base = { years: 20 }; return P.to({ years: 20 }, 600); } }; }
  const box = [0, 0, 800, 800], anchors = { head: [440, 60] };
  A.addView('growing', { box, anchors, draw: () => grower({ years: 0 }) });
  A.addView('growBaby', { box, anchors, draw: () => grower({ years: 0 }) });
  A.addView('growAdult', { box, anchors, draw: () => grower({ years: 20 }) });
  A.addView('flipBook', { box, anchors, draw: () => grower({ years: 0 }, true) });
  A.addView('flipBookEnd', { box, anchors, draw: () => grower({ years: 20 }, true) });

  /* ---------- a family: everyone does what they can do at their age ---------- */
  const K = 3, FLOOR = 590;   // 3 units to a centimetre
  const FAMILY = { baby: ['baby', 130, 70], toddler: ['toddler', 350, 87], child: ['child', 590, 128], adult: ['grown', 900, 175] };
  // [who, the painting of them doing it, how tall, where its middle is]
  const DOING = { milk: ['baby', 'baby-milk', 168, 130], walk: ['toddler', 'toddler-walking', 262, 350], read: ['child', 'child-reading', 262, 590], drive: ['adult', 'adult-driving', 344, 938], hold: ['adult', 'adult-with-baby', 540, 900] };
  const THING = { milk: ['baby-bottle', 56], walk: ['shoe', 74], read: ['book', 110], drive: ['key', 54] }, TRAY = [470, 150], GIVE = { milk: [150, 470], walk: [350, 566], read: [590, 370], drive: [850, 330] };
  const propSvg = (name, w) => { const c = CUT[name], p = A.props[name]; if (c) return pic(name, -w / 2, -w * c.px[1] / c.px[0] / 2, w, w * c.px[1] / c.px[0]); return p ? '<g transform="scale(' + w / p[0] + ') translate(' + -p[0] / 2 + ' ' + -p[1] / 2 + ')">' + p[2] + '</g>' : ''; };
  const mat = (x, y, w, h) => '<rect x="' + (x - w / 2) + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="24" fill="#C9D3BC"/><rect x="' + (x - w / 2 + 8) + '" y="' + (y + 8) + '" width="' + (w - 16) + '" height="' + (h - 16) + '" rx="18" fill="none" stroke="#F4EEDD" stroke-width="3" stroke-dasharray="9 8"/>';
  const family = () => '<g class="family" data-set="{}"><rect x="20" y="' + (FLOOR - 10) + '" width="1160" height="24" rx="12" fill="#E3D6BC"/>' + mat(130, FLOOR - 230, 190, 250) +
    Object.entries(FAMILY).map(([id, [art, x, cm]]) => '<g data-f="' + id + '">' + personAt(art, x, FLOOR, cm * K) + '</g>').join('') +
    Object.entries(DOING).map(([n, [, src, h, x]]) => '<g data-f="' + n + '" opacity="0">' + stands(src, x, FLOOR + (n === 'milk' ? 6 : 0), h) + '</g>').join('') + '<g data-f="thing"></g></g>';
  const does = (n) => () => [[{ [n]: 1 }, 450], [{ [n]: 1 }, 1700], [{ [n]: 0 }, 450]];
  function familyControl(g) {
    const e = {}; g.querySelectorAll('[data-f]').forEach((x) => { e[x.dataset.f] = x; });
    let thing = '';
    const show = (x, o) => { x.setAttribute('opacity', o.toFixed(3)); };
    const at = (n, v) => [lerp(TRAY[0], GIVE[n][0], v), lerp(TRAY[1], GIVE[n][1], v)];
    const C = BP.numbers(g, (a) => {
      const gone = {};
      for (const n in DOING) { const v = a[n] || 0; show(e[n], part01(v, 0, 0.6)); gone[DOING[n][0]] = Math.max(gone[DOING[n][0]] || 0, part01(v, 0.4, 1)); }
      gone.baby = Math.max(gone.baby, a.hold || 0);
      for (const id in FAMILY) show(e[id], 1 - gone[id]);
      if (thing) { const p = at(thing, a.give || 0); e.thing.setAttribute('transform', 'translate(' + p.map((v) => v.toFixed(1)).join(' ') + ')'); show(e.thing, a.held == null ? 1 : a.held); }
    }, Object.fromEntries(Object.keys(DOING).map((n) => [n, does(n)])), {
      point: () => at(thing || 'milk', C.a.give || 0),
      PULLS: { bring: (P, b) => {
        thing = b.thing; e.thing.innerHTML = thing === 'walk' ? '<g transform="translate(-34 -8)">' + propSvg(...THING.walk) + '</g><g transform="translate(30 8)">' + propSvg(...THING.walk) + '</g>' : propSvg(...THING[thing]); C.set({ give: 0, held: 1 });
        return { from: 0, to: 1, goal: 0.7, at: (v) => at(b.thing, v), set: (v) => ({ give: v }), hang: [0.9, -0.5], after: async () => { await C.to({ give: 1 }, 200); C.to({ held: 0 }, 350); await new Promise((r) => setTimeout(r, 360)); const ok = await C.play(b.thing); thing = ''; e.thing.innerHTML = ''; return ok; } };
      } } });
    return C;
  }
  const around = ([art, x, cm], floor) => { const P = ART[art], k = cm * K / 420, w = P.box[2] * k / 2 + 4; return [{ p: [[x - w, floor - cm * K - 6], [x + w, floor - cm * K - 6], [x + w, floor + 8], [x - w, floor + 8]] }]; };
  A.addView('family', { box: [0, 0, 1200, 640], draw: family, hits: Object.fromEntries(Object.entries(FAMILY).map(([id, f]) => [id, around(f, FLOOR)])),
    anchors: { head: [640, 60], baby: [130, 480], toddler: [350, 440], child: [590, 380], adult: [900, 330] } });

  /* ---------- standing in order, the youngest first ---------- */
  const row = (ids, xs, wide) => {
    const list = ids.map((id, i) => [id, [FAMILY[id][0], xs[i], FAMILY[id][2]]]);
    return { box: [0, 0, wide, 660], hits: Object.fromEntries(list.map(([id, f]) => [id, around(f, 580)])), anchors: Object.fromEntries(list.map(([id, f]) => [id, [f[1], 580 - f[2] * K * 0.55]])),
      draw: (T, o) => { const hide = (o && o.hide) || []; return '<rect x="20" y="572" width="' + (wide - 40) + '" height="20" rx="10" fill="#E3D6BC"/>' +
        list.map(([id, [art, x, cm]], i) => '<g class="organ' + (hide.includes(id) ? ' unseen' : '') + '" data-organ="' + id + '">' + (id === 'baby' ? mat(x, 580 - 226, 180, 244) : '') + personAt(art, x, 580, cm * K) + '</g>' + (hide.length ? '<text x="' + x + '" y="642" font-size="40" font-weight="700" text-anchor="middle" fill="#8a7d6b">' + (i + 1) + '</text>' : '')).join(''); } };
  };
  A.addView('growThree', row(['baby', 'child', 'adult'], [140, 400, 690], 850));
  A.addView('growFour', row(['baby', 'toddler', 'child', 'adult'], [130, 340, 580, 850], 1010));

  /* ---------- photos ---------- */
  const M = A.props = A.props || {};
  const photo = (inner) => '<rect x="8" y="12" width="224" height="280" rx="6" fill="#5a4630" opacity=".16"/><rect x="4" y="4" width="224" height="280" rx="6" fill="#FDFAF3"/><rect x="18" y="18" width="196" height="224" rx="3" fill="#DDE3CF"/><rect x="18" y="222" width="196" height="20" fill="#C9D3BC"/>' + inner;
  const shot = (art, h) => photo(personAt(art, 116, 236, h));
  M['photo-baby'] = [236, 296, shot('baby', 108)]; M['photo-child'] = [236, 296, shot('child', 158)]; M['photo-adult'] = [236, 296, shot('grown', 206)];
  M['baby-bottle'] = [90, 190, '<path d="M30 40c0-14 6-14 8-26 2-9 12-9 14 0 2 12 8 12 8 26z" fill="#E8CDA8"/><rect x="18" y="38" width="54" height="22" rx="7" fill="#8FA383"/><path d="M20 62h50c8 10 10 18 10 30v74c0 12-6 18-16 18H26c-10 0-16-6-16-18V92c0-12 2-20 10-30z" fill="#EAF1F0"/><path d="M12 100h66v66c0 11-5 16-14 16H26c-9 0-14-5-14-16z" fill="#FFFDF6"/><path d="M58 112h12M52 130h18M58 148h12" stroke="#B9C6B4" stroke-width="4" stroke-linecap="round"/>'];
  const album = () => '<rect x="6" y="6" width="788" height="318" rx="14" fill="#A9B79A"/><rect x="18" y="18" width="764" height="294" rx="8" fill="none" stroke="#F4EEDD" stroke-width="3" stroke-dasharray="9 8"/>' +
    [['photo-baby', 30], ['', 282], ['photo-adult', 534]].map(([n, x]) => '<g transform="translate(' + x + ' 20)">' + (n ? M[n][2] : '<rect x="6" y="6" width="220" height="276" rx="6" fill="#EFE7D4" stroke="#7A6A52" stroke-width="4" stroke-dasharray="12 9"/><text x="116" y="182" font-size="110" font-weight="700" text-anchor="middle" fill="#7A6A52">?</text>') + '</g>').join('');
  A.addView('photos', { box: [0, 0, 800, 330], draw: album });
  // in the scene the child's photo lies under the album, and he puts it in
  A.addView('photosIn', { box: [0, -60, 800, 740], anchors: { head: [420, -50] }, draw: () => '<g class="album">' + album() + '<g data-g="photo" transform="translate(140 370) rotate(-7 116 148)">' + M['photo-child'][2] + '</g></g>' });
  const albumControl = (g) => {
    const e = g.querySelector('[data-g="photo"]'), at = (v) => [lerp(140, 282, v), lerp(370, 20, v)];
    return BP.numbers(g, (a) => { const v = a.give || 0, p = at(v); e.setAttribute('transform', 'translate(' + p.join(' ') + ') rotate(' + (-7 * (1 - v)).toFixed(2) + ' 116 148)'); }, {}, { point: () => at(0),
      PULLS: { putIn: { from: 0, to: 1, goal: 0.65, at: (v) => at(v).map((x, i) => x + [116, 215][i]), set: (v) => ({ give: v }), hang: [-1.1, 0.3], after: (P) => { P.base = { give: 1 }; return P.to({ give: 1 }, 260); } } } });
  };

  root.BodyGrow = { html, painter, personAt, mat };
  BP.more.push((el) => {
    const find = (c) => el && el.querySelector && (el.matches(c) ? el : el.querySelector(c));
    let g = find('.grower'); if (g) return g.bodyGrow || (g.bodyGrow = growControl(g));
    g = find('.album'); if (g) return g.bodyAlbum || (g.bodyAlbum = albumControl(g));
    g = find('.family'); return g ? g.bodyFamily || (g.bodyFamily = familyControl(g)) : null;
  });
})(window);
