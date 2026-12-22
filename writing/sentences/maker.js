/* Sentence Studio – the scene maker (22 Dec 2026).
   Kas: a child needs a lot more practice, and the old sentence list was far too short. content.js holds the scenes
   drawn one by one; this file makes the rest by rule: WHO × DOING (× WHAT) × WHERE. The same action is done by everyone who
   can do it, in many places, so a child learns that the words can be swapped instead of learning pairs by heart.

   Every scene has the same shape as in content.js (a, b, c, p, j, n), plus:
     key   = which action it is (game.js picks an action first, then a scene, so no action turns up too often)
     order = a sentence where the order of the words changes the meaning (Rex is chasing Milo / Milo is chasing Rex)
     many  = a "more than one" sentence, with manyx = the same words with the wrong number or the wrong is/are
     see   = a "because" sentence whose reason can be seen in the picture
     make  = { who, act, what, where } so other pictures of nearly the same thing can be drawn next to it
   SB_MAKER.compose(who, act, what, where) draws any mix: that is what "Make it happen" uses. */
(function () {
  'use strict';

  const C = window.SB_CONTENT, ART = window.SBArt;
  const RM = !!(ART && ART.REDUCED);

  /* ---------- Who ---------- */
  const WHO = {
    leo: { t: 'Leo', kind: 'kid', his: 'his' }, maya: { t: 'Maya', kind: 'kid', his: 'her' },
    milo: { t: 'Milo', kind: 'cat', his: 'his' }, rex: { t: 'Rex', kind: 'dog', his: 'his' }, ollie: { t: 'Ollie', kind: 'owl', his: 'his' }
  };
  const ALL = Object.keys(WHO), KIDS = ['leo', 'maya'];
  const SIZE = { kid: 1.1, cat: 1.2, dog: 1.05, owl: 1 };
  /* Stand someone in the picture. y is where their feet go. */
  function put(S, who, act, x, y, o) {
    const w = WHO[who], opt = Object.assign({ x, y, s: SIZE[w.kind], act, roles: ['who', 'doing'] }, o || {});
    return w.kind === 'kid' ? S.kid(who, opt) : w.kind === 'cat' ? S.cat(opt) : w.kind === 'dog' ? S.dog(opt) : S.owl(opt);
  }

  /* ---------- Where ---------- */
  const WHERE = {
    garden: { t: 'in the garden', x: 400, y: 338, out: 1 }, park: { t: 'in the park', x: 400, y: 338, out: 1 },
    snow: { t: 'in the snow', x: 400, y: 340, out: 1 }, beach: { t: 'on the beach', x: 400, y: 344, out: 1 },
    forest: { t: 'in the forest', x: 400, y: 340, out: 1 },
    kitchen: { t: 'in the kitchen', x: 330, y: 350 }, classroom: { t: 'in the classroom', x: 400, y: 350 },
    bedroom: { t: 'in the bedroom', x: 330, y: 350 }, livingroom: { t: 'in the living room', x: 520, y: 352 },
    rain: { t: 'in the rain', x: 380, y: 346, out: 1, extra: 1 }, space: { t: 'in space', x: 400, y: 330, out: 1, extra: 1 }
  };
  const PLACES = Object.keys(WHERE).filter((k) => !WHERE[k].extra);
  const OUTSIDE = PLACES.filter((k) => WHERE[k].out);

  /* ---------- Doing ---------- */
  // act: the action's name for each kind of character
  const same = (kinds, act) => kinds.reduce((o, k) => { o[k] = act; return o; }, {});
  const ACT = {
    jump: { t: 'jumping', act: same(['kid', 'cat', 'dog'], 'jump') },
    run: { t: 'running', act: { kid: 'run', cat: 'chase', dog: 'run' } },
    walk: { t: 'walking', act: same(['kid', 'cat', 'dog'], 'walk') },
    dance: { t: 'dancing', act: same(['kid', 'owl'], 'dance') },
    clap: { t: 'clapping', act: same(['kid', 'owl'], 'clap') },
    wave: { t: 'waving', act: same(['kid', 'owl'], 'wave') },
    sing: { t: 'singing', act: { kid: 'sing' } },
    laugh: { t: 'laughing', act: { kid: 'laugh' } },
    yawn: { t: 'yawning', act: { kid: 'yawn' } },
    sneeze: { t: 'sneezing', act: { kid: 'sneeze' } },
    skip: { t: 'skipping', act: { kid: 'skip' } },
    sit: { t: 'sitting', act: { kid: 'sitSide', cat: 'sit', dog: 'sit' }, chair: true },
    sleep: { t: 'sleeping', act: same(['cat', 'dog', 'owl'], 'sleep') },
    bark: { t: 'barking', act: { dog: 'bark' } },
    hoot: { t: 'hooting', act: { owl: 'hoot' } },
    fly: { t: 'flying', act: { owl: 'fly' }, up: 130 }
  };
  const canAct = (who, a) => !!(ACT[a] && ACT[a].act[WHO[who].kind]);
  function doAct(S, who, a, x, y, o) {
    const A = ACT[a], kind = WHO[who].kind;
    if (A.chair && kind === 'kid') S.thing('chairSide', { x, y, s: 1.1 });
    return put(S, who, A.act[kind], x, y - (A.up || 0), Object.assign(A.up ? { noShadow: true } : {}, o || {}));
  }

  /* ---------- Doing something TO something ---------- */
  const hold = (prop, rot, size) => (S, who, x, y) => put(S, who, 'hold', x, y, { hold: { R: { prop, rot: rot || 0, s: size || 1.9, roles: ['what'] } } });
  const pointAt = (thing, o) => (S, who, x, y) => { const k = put(S, who, 'point', x - 75, y); k.aim = { x: x + 75, y: y - 175 }; S.thing(thing, Object.assign({ x: x + 85, y: y - 175, s: 1, roles: ['what'] }, o || {})); };
  const DO = [
    { key: 'eat', y: 'is eating', who: KIDS, alone: true, what: {
      'an apple': (S, w, x, y) => put(S, w, 'eat', x, y, { hold: { R: { prop: 'apple', roles: ['what'] } } }),
      'a banana': (S, w, x, y) => put(S, w, 'eat', x, y, { hold: { R: { prop: 'banana', roles: ['what'] } } }) } },
    { key: 'drink', y: 'is drinking', who: ['leo', 'maya', 'milo', 'rex'], alone: true, what: {
      water: (S, w, x, y) => {
        if (WHO[w].kind === 'kid') return put(S, w, 'drink', x, y, { hold: { R: { prop: 'cup', roles: ['what'], rot: 180 } } });
        S.thing(w === 'milo' ? 'bowl' : 'dogbowl', { x: x + (w === 'milo' ? 74 : 86), y: y + 4, roles: ['what'] }); return put(S, w, 'drink', x - 14, y);
      } } },
    { key: 'read', y: 'is reading', who: ['leo', 'maya', 'ollie'], alone: true, what: {
      'a book': (S, w, x, y) => {
        if (w === 'ollie') return put(S, w, 'read', x, y, { hold: { prop: 'bookOpen', roles: ['what'] } });
        S.thing('armchair', { x, y, s: 1.1 }); const k = put(S, w, 'read', x, y); S.thing('book', { x, y: y - 62, s: 0.9, act: 'read', roles: ['what'] }); return k;
      } } },
    { key: 'kick', y: 'is kicking', who: KIDS, where: OUTSIDE, wide: [190, 680, 140, 368], what: {
      'a ball': (S, w, x, y) => { const k = put(S, w, 'kick', x - 140, y); S.thing('ball', { x: x - 90, y, act: 'kicked', roles: ['what'] }); k.onKick = () => ART.sound('pop'); return k; } } },
    { key: 'dig', y: 'is digging', who: ['leo', 'maya', 'rex'], where: ['garden', 'park', 'beach', 'forest', 'snow'], alone: true, what: {
      'a hole': (S, w, x, y) => {
        if (w === 'rex') { S.thing('hole', { x: x + 66, y: y + 6, s: 0.75, roles: ['what'] }); return put(S, w, 'dig', x, y + 2); }
        S.thing('hole', { x: x + 74, y: y + 6, roles: ['what'] }); return put(S, w, 'dig', x, y, { hold: { R: { prop: 'spade' } } });
      } } },
    { key: 'blow', y: 'is blowing', who: KIDS, what: { bubbles: (S, w, x, y) => put(S, w, 'blowBubbles', x, y, { hold: { R: { prop: 'wand', s: 1.2, roles: ['what'] } } }) } },
    { key: 'kite', y: 'is flying', who: KIDS, where: OUTSIDE, wide: [220, 650, 30, 368], what: {
      'a kite': (S, w, x, y) => { const k = put(S, w, 'kite', x - 100, y), t = S.thing('kite', { x: x + 160, y: 90, s: 0.9, roles: ['what'] }); C.stringTo(S, k, t); return k; } } },
    { key: 'hold', y: 'is holding', who: KIDS, what: {
      'an apple': hold('apple', 0, 1.25), 'a banana': hold('banana', 0, 1.35), 'a spoon': hold('spoon'), 'a bone': hold('bone', 0, 1.7), 'a cup': hold('cup', 180, 1.2),
      'a paintbrush': hold('brush'), 'a toothbrush': hold('toothbrush', -90), 'an umbrella': (S, w, x, y) => put(S, w, 'umbrella', x, y, { hold: { R: { prop: 'umbrella', rot: 132, roles: ['what'] } } }) } },
    { key: 'point', y: 'is pointing at', who: ['leo', 'maya', 'ollie'], what: {
      'a bird': pointAt('bird', { act: 'hop', s: 1.5 }), 'a butterfly': pointAt('butterfly', { s: 1.3 }), 'a bee': pointAt('bee', { s: 1.4 }),
      'a spider': pointAt('spider', { s: 1.7 }) } },
    { key: 'sniff', y: 'is sniffing', who: ['rex'], what: {
      'a flower': (S, w, x, y) => { S.thing('flower', { x: x + 118, y, s: 1.05, colour: '#9b7fd1', roles: ['what'] }); return put(S, w, 'sniff', x - 14, y); },
      'a bone': (S, w, x, y) => { S.thing('bone', { x: x + 112, y: y - 2, s: 1.3, roles: ['what'] }); return put(S, w, 'sniff', x - 14, y); },
      'a ball': (S, w, x, y) => { S.thing('ball', { x: x + 116, y, s: 1, roles: ['what'] }); return put(S, w, 'sniff', x - 14, y); } } }
  ];
  const DOKEY = DO.reduce((o, d) => { o[d.key] = d; return o; }, {});

  const SCENES = [];
  const add = (s) => { SCENES.push(s); return s; };
  const slug = (t) => t.toLowerCase().replace(/[^a-z]+/g, '-');

  /* One scene from its parts. Used for the big list and for "Make it happen". */
  function compose(who, act, what, where) {
    const W = WHO[who], P = WHERE[where || 'garden'], D = what ? DOKEY[act] : null;
    const doing = D ? D.y : 'is ' + ACT[act].t, base = `o ${W.t}|y ${doing}${what ? '|g ' + what : ''}`;
    const s = { id: ['m', who, act, what ? slug(what) : '', where || ''].filter(Boolean).join('-'), key: act + (what || ''), bg: where || 'garden', make: { who, act, what: what || '', where: where || 'garden' },
      setup: (S) => { if (D) D.what[what](S, who, P.x, P.y); else doAct(S, who, act, P.x, P.y); } };
    if (D && D.wide) s.wide = D.wide;
    if (what) s.b = base; else s.a = base;
    if (D && D.alone) s.a = `o ${W.t}|y ${doing}`;
    if (act === 'fly') s.also = ['in the sky', 'in the tree'];
    if (where) s.c = base + '|b ' + P.t;
    return s;
  }
  ALL.forEach((who) => {
    Object.keys(ACT).filter((a) => canAct(who, a)).forEach((a) => PLACES.forEach((p) => add(compose(who, a, '', p))));
    DO.filter((d) => d.who.includes(who)).forEach((d) => Object.keys(d.what).forEach((g) => (d.where || PLACES).forEach((p) => add(compose(who, d.key, g, p)))));
  });

  /* ---------- The scenes in content.js, with the other child in them ---------- */
  const swapText = (t) => t.replace(/\b(Leo|Maya|his|her|he|she)\b/g, (m) => ({ Leo: 'Maya', Maya: 'Leo', his: 'her', her: 'his', he: 'she', she: 'he' }[m]));
  C.SCENES.forEach((s) => {
    const all = ['a', 'b', 'c', 'p', 'j', 'n'].map((k) => s[k] || '').join(' '), src = String(s.setup);
    if (/Leo/.test(all) === /Maya/.test(all) || (/'leo'/.test(src) && /'maya'/.test(src)) || !/^o (Leo|Maya)/.test(s.a || s.b || s.p || '')) return;
    const t = Object.assign({}, s, { id: 't-' + s.id, setup: (S) => {
      const kid = S.kid;
      S.kid = (n, o) => kid(n === 'leo' ? 'maya' : n === 'maya' ? 'leo' : n, o);
      try { s.setup(S); } finally { S.kid = kid; }
    } });
    ['a', 'b', 'c', 'p', 'j', 'jx'].forEach((k) => { if (t[k]) t[k] = swapText(t[k]); });
    if (t.px) t.px = t.px.map(swapText);
    delete t.w;
    add(t);
  });

  /* ---------- Who is chasing? The same words in another order make another picture. ---------- */
  const facing = (who) => (WHO[who].kind === 'kid' ? {} : { flip: true });
  const still = (who) => ({ kid: 'listen', cat: 'sit', dog: 'sit', owl: 'idle' }[WHO[who].kind]);
  const runAct = (who) => ({ kid: 'run', cat: 'chase', dog: 'run', owl: 'fly' }[WHO[who].kind]);
  const lift = (who) => (WHO[who].kind === 'owl' ? { noShadow: true } : {});
  const ORDER = {
    chasing: { who: ALL, whom: ALL, set: (S, a, b, P) => {
      const y = (w) => P.y - (w === 'ollie' ? 60 : 0);
      const A = put(S, a, runAct(a), 280, y(a), lift(a)), B = put(S, b, runAct(b), 500, y(b), Object.assign({}, lift(b), { roles: ['what'] }));
      if (!RM) { A.path = (t) => { A.x = 280 + Math.sin(t * 0.9) * 26; }; B.path = (t) => { B.x = 500 + Math.sin(t * 0.9 + 0.5) * 26; }; }
    } },
    'waving at': { who: ['leo', 'maya', 'ollie'], whom: ALL, set: (S, a, b, P) => { put(S, a, 'wave', 300, P.y); put(S, b, still(b), 510, P.y, Object.assign({ roles: ['what'] }, facing(b))); } },
    'reading to': { who: ['leo', 'maya', 'ollie'], whom: ALL, set: (S, a, b, P) => { DOKEY.read.what['a book'](S, a, 300, P.y); S.actors.forEach((x) => { if (x.roles.includes('what')) { x.roles = []; x.g.removeAttribute('data-role'); } }); put(S, b, still(b), 520, P.y, Object.assign({ roles: ['what'] }, facing(b))); } },
    'jumping over': { who: ['leo', 'maya', 'milo', 'rex'], whom: ['milo', 'rex', 'ollie'], set: (S, a, b, P) => {
      put(S, b, 'sleep', 420, P.y + 12, { s: b === 'milo' ? 0.85 : 0.8, roles: ['what'] });
      const A = put(S, a, WHO[a].kind === 'kid' ? 'leap' : runAct(a), 420, P.y - 120, { s: SIZE[WHO[a].kind] * 0.85, noShadow: true, layer: 'front' });
      A.path = (t) => { const p = RM ? 0.5 : (t % 2.8) / 2.8, go = Math.min(1, p / 0.62); A.x = 230 + 380 * go; A.y = P.y - 150 * Math.sin(Math.PI * go); A.opacity = p > 0.9 ? 1 - (p - 0.9) * 10 : p < 0.06 ? p / 0.06 : 1; };
    } }
  };
  function orderScene(verb, a, b, place) {
    const V = ORDER[verb], P = WHERE[place];
    return { id: ['o', slug(verb), a, b, place].join('-'), key: verb, bg: place, wide: verb === 'jumping over', order: `o ${WHO[a].t}|y is ${verb}|g ${WHO[b].t}`, pair: { verb, a, b, place },
      setup: (S) => V.set(S, a, b, P) };
  }
  Object.keys(ORDER).forEach((v) => ORDER[v].who.forEach((a) => ORDER[v].whom.forEach((b) => { if (a !== b) ['garden', 'park', 'snow', 'beach'].forEach((p) => add(orderScene(v, a, b, p))); })));

  /* ---------- In, on, under ---------- */
  const FIT = {   // where each kind of character goes: [x, y, size, action, doing word]
    'on box': { kid: [408, 248, 0.95, 'wave', 'standing'], cat: [412, 252, 1, 'sit', 'sitting'], dog: [404, 252, 0.85, 'sit', 'sitting'], owl: [410, 250, 0.85, 'idle', 'standing'] },
    'in box': { kid: [418, 330, 0.95, 'wave', 'sitting'], cat: [414, 300, 1.05, 'sit', 'sitting'], dog: [386, 300, 0.95, 'sit', 'sitting'], owl: [412, 288, 1.1, 'idle', 'sitting'] },
    'on table': { cat: [410, 254, 0.9, 'sit', 'sitting'], owl: [410, 252, 0.85, 'idle', 'standing'], dog: [400, 254, 0.8, 'sleep', 'sleeping'] },
    'under table': { cat: [406, 352, 0.75, 'sit', 'sitting'], dog: [400, 354, 0.9, 'sleep', 'sleeping'], owl: [400, 352, 0.62, 'idle', 'standing'] },
    'on chair': { kid: [400, 356, 1.05, 'sit', 'sitting'], cat: [404, 276, 0.72, 'sit', 'sitting'], owl: [400, 278, 0.72, 'idle', 'sitting'] },
    'under chair': { cat: [404, 354, 0.62, 'sleep', 'sleeping'] },
    'under tree': { kid: [470, 340, 0.95, 'sit', 'sitting'], cat: [480, 344, 1, 'sleep', 'sleeping'], dog: [500, 346, 0.95, 'sleep', 'sleeping'], owl: [480, 342, 0.8, 'dance', 'dancing'] }
  };
  const POSBG = { box: ['garden', 'livingroom', 'park', 'classroom', 'snow', 'beach'], table: ['kitchen', 'classroom', 'garden', 'beach'], chair: ['livingroom', 'garden', 'kitchen', 'park'], tree: ['park', 'garden', 'snow'] };
  const OPP = { 'on box': 'in the box', 'in box': 'on the box', 'on table': 'under the table', 'under table': 'on the table', 'on chair': 'under the chair', 'under chair': 'on the chair', 'under tree': 'in the tree' };
  Object.keys(FIT).forEach((f) => {
    const [prep, obj] = f.split(' ');
    ALL.forEach((who) => {
      const v = FIT[f][WHO[who].kind]; if (!v) return;
      POSBG[obj].forEach((bg) => add({ id: ['p', who, prep, obj, bg].join('-'), key: f, bg, place: obj, p: `o ${WHO[who].t}|y is ${v[4]}|b ${prep} the ${obj}`, px: [OPP[f]], posn: { who, f, bg },
        setup: (S) => {
          if (obj === 'box' && prep === 'in') S.thing('boxBack', { x: 404, y: 354, s: WHO[who].kind === 'cat' ? 1.45 : 1.7 });
          else if (obj === 'box') S.thing('bigbox', { x: 400, y: 354, s: 1.3 });
          else if (obj === 'table') S.thing('table', { x: 400, y: 356, s: 1.4 });
          else if (obj === 'chair') S.thing('chair', { x: 400, y: 356, s: prep === 'under' ? 2 : 1.6 });
          else S.thing('tree', { x: 470, y: 332, s: 1.15 });
          if (f === 'under tree' && WHO[who].kind === 'kid') S.thing('log', { x: v[0], y: v[1] });
          put(S, who, v[3], v[0], v[1], { s: v[2], noShadow: prep !== 'under' });
          if (obj === 'box' && prep === 'in') S.thing('boxFront', { x: 404, y: 354, s: WHO[who].kind === 'cat' ? 1.45 : 1.7 });
        } }));
    });
  });

  /* ---------- Joining with "and": two together, then two different things at once ---------- */
  const TWO = [['leo', 'maya'], ['leo', 'rex'], ['maya', 'milo'], ['milo', 'rex'], ['leo', 'milo'], ['maya', 'rex'], ['leo', 'ollie'], ['maya', 'ollie'], ['rex', 'ollie'], ['milo', 'ollie']];
  const X1 = 290, X2 = 510;
  TWO.forEach(([a, b], n) => {
    Object.keys(ACT).filter((k) => canAct(a, k) && canAct(b, k)).forEach((k, m) => ['garden', 'park', 'snow', 'beach'].forEach((p, q) => {
      const first = (n + m + q) % 2 ? [a, b] : [b, a];
      add({ id: ['n', first[0], first[1], k, p].join('-'), key: 'and ' + k, bg: p, n: `o ${WHO[first[0]].t}|k and|o ${WHO[first[1]].t}|y are ${ACT[k].t}`,
        setup: (S) => { doAct(S, first[0], k, X1, WHERE[p].y); doAct(S, first[1], k, X2, WHERE[p].y); } });
    }));
    Object.keys(ACT).filter((k) => canAct(a, k)).forEach((k, m) => Object.keys(ACT).filter((j) => j !== k && canAct(b, j)).forEach((j, q) => {
      if ((m + q + n) % 3) return;   // plenty, without every possible pair
      const p = OUTSIDE[(m * 3 + q + n) % OUTSIDE.length];
      add({ id: ['n2', a, k, b, j].join('-'), key: 'both ' + k, bg: p, n: `o ${WHO[a].t}|y is ${ACT[k].t}|k and|o ${WHO[b].t}|y is ${ACT[j].t}`,
        setup: (S) => { doAct(S, a, k, X1, WHERE[p].y); doAct(S, b, j, X2, WHERE[p].y); } });
    }));
  });

  /* ---------- More than one ---------- */
  const NUM = ['', 'One', 'Two', 'Three', 'Four'];
  const spread = (n, gap) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * gap);
  const MANY = [
    ['duck', 'ducks', 'duck', 'swimming', 'pond', 330, 1.2, 116], ['fish', 'fish', 'fish', 'swimming', 'pond', 330, 1, 120], ['bird', 'birds', 'bird', 'singing', 'park', 332, 1.7, 110],
    ['bee', 'bees', 'bee', 'flying', 'garden', 210, 1.4, 120], ['butterfly', 'butterflies', 'butterfly', 'flying', 'garden', 210, 1.4, 120], ['snail', 'snails', 'snail', 'sliding', 'garden', 340, 1.3, 130],
    ['caterpillar', 'caterpillars', 'caterpillar', 'crawling', 'garden', 340, 1, 140], ['snowman', 'snowmen', 'snowman', 'melting', 'snow', 344, 1, 130], ['plant', 'plants', 'plant', 'growing', 'classroom', 350, 1.1, 110],
    ['kite', 'kites', 'kite', 'flying', 'park', 150, 0.8, 130], ['rocket', 'rockets', 'rocket', 'flying', 'space', 280, 0.85, 120]
  ];
  MANY.forEach(([one, more, thing, doing, bg, y, s, gap]) => [1, 2, 3, 4].forEach((n) => {
    const who = `${NUM[n]} ${n === 1 ? one : more}`, other = n === 1 ? 2 : n === 4 ? 3 : n + 1;
    add({ id: ['many', one, n].join('-'), key: 'many ' + one, bg, many: `o ${who}|y ${n === 1 ? 'is' : 'are'} ${doing}`,
      manyx: { be: `y ${n === 1 ? 'are' : 'is'} ${doing}`, num: `o ${NUM[other]} ${other === 1 ? one : more}` },
      setup: (S) => spread(n, gap).forEach((d, i) => S.thing(thing, { x: 400 + d, y: y + (y > 300 ? 0 : (i % 2) * 34), s, roles: ['who', 'doing'] })) });
  }));

  /* ---------- Because: the reason can be seen ---------- */
  const NOT = { rain: ['it is sunny', 'it is snowing'], snow: ['it is raining', 'it is sunny'], sun: ['it is raining', 'it is snowing'], night: ['it is sunny', 'it is raining'] };
  const because = (id, bg, start, why, wrong, setup, o) => add(Object.assign({ id: 'b-' + id, key: 'because ' + why.replace(/Leo|Maya|Milo|Rex|Ollie/g, ''), bg, see: true, j: `${start}|k because|r ${why}`, jx: 'r ' + wrong[0], jxs: wrong, setup }, o || {}));
  KIDS.forEach((w) => {
    const N = WHO[w].t;
    because(w + '-umbrella', 'rain', `o ${N}|y is holding|g an umbrella`, 'it is raining', NOT.rain, (S) => { put(S, w, 'umbrella', 380, 346, { hold: { R: { prop: 'umbrella', rot: 132, roles: ['what'] } } }); S.thing('puddle', { x: 490, y: 356 }); }, { place: 'rain' });
    because(w + '-hat', 'snow', `o ${N}|y is wearing|g a hat`, 'it is snowing', NOT.snow, (S) => put(S, w, 'happy', 400, 340, { hat: 'woolly' }));
    because(w + '-sunhat', 'beach', `o ${N}|y is wearing|g a sun hat`, 'it is sunny', NOT.sun, (S) => put(S, w, 'happy', 400, 344, { hat: 'sunhat' }));
  });
  ['milo', 'rex', 'leo', 'maya'].forEach((w) => because(w + '-wet', 'rain', `o ${WHO[w].t}|y is getting wet`, 'it is raining', NOT.rain, (S) => { put(S, w, still(w), 400, 346); S.thing('puddle', { x: 510, y: 358 }); }, { place: 'rain' }));
  ['milo', 'rex'].forEach((w) => because(w + '-night', 'night', `o ${WHO[w].t}|y is sleeping`, 'it is night', NOT.night, (S) => { S.thing('moon', { x: 560, y: 110, s: 0.9 }); put(S, w, 'sleep', 420, 340); }));
  ['leo', 'maya', 'ollie'].forEach((a, i) => ALL.filter((b) => b !== a).forEach((b, m) => ['dance', 'jump', 'sing', 'skip'].filter((k) => canAct(b, k)).forEach((k, q) => {
    const how = a !== 'ollie' && (m + q) % 2 ? 'laugh' : 'clap', p = OUTSIDE[(i + m + q) % OUTSIDE.length];
    because([a, how, b, k].join('-'), p, `o ${WHO[a].t}|y is ${ACT[how].t}`, `${WHO[b].t} is ${ACT[k].t}`, [`${WHO[b].t} is sleeping`, 'it is raining'],
      (S) => { doAct(S, a, how, X1, WHERE[p].y); doAct(S, b, k, X2, WHERE[p].y, { roles: ['why'] }); });
  })));
  ['milo'].forEach(() => ['garden', 'park', 'livingroom'].forEach((p) => because('milo-run-' + p, p, 'o Milo|y is running', 'Rex is barking', ['Rex is sleeping', 'it is raining'],
    (S) => { put(S, 'milo', 'chase', 540, WHERE[p].y); put(S, 'rex', 'bark', 280, WHERE[p].y, { roles: ['why'] }); })));

  /* ---------- Little stories: what happens first, next and last ---------- */
  const made = SCENES.reduce((o, s) => { o[s.id] = s; return o; }, {});
  C.SCENES.forEach((s) => { made[s.id] = s; });
  const plain = (t) => String(t).split('|').map((c) => c.slice(2)).join(' ');
  const STORIES = [];
  const story = (id, list) => { const p = list.map(([sid, k]) => ({ sc: made[sid], t: made[sid] && made[sid][k] ? plain(made[sid][k]) : '' })); if (p.every((x) => x.t)) STORIES.push({ id: 's-' + id, parts: p }); else console.warn('story', id, list, p.map((x) => x.t)); };
  KIDS.forEach((w) => {
    const other = w === 'leo' ? 'maya' : 'leo', T = (id, owner) => (owner === w ? id : 't-' + id);
    story('seed-' + w, [[T('maya-seed', 'maya'), 'b'], [T('maya-water', 'maya'), 'b'], ['plant', 'a']]);
    story('bed-' + w, [[T('maya-read', 'maya'), 'b'], [T('maya-yawn', 'maya'), 'a'], [T('leo-sleep', 'leo'), 'a']]);
    story('snowman-' + w, [[T('maya-snowman', 'maya'), 'b'], ['sun', 'a'], ['snowman', 'a']]);
    story('ball-' + w, [['m-' + w + '-run-park', 'a'], ['m-' + w + '-kick-a-ball-park', 'b'], ['m-' + w + '-drink-water-park', 'b']]);
    story('apple-' + w, [['m-' + w + '-hold-an-apple-kitchen', 'b'], ['m-' + w + '-eat-an-apple-kitchen', 'b'], [T('maya-hands', 'maya'), 'b']]);
    story('bubbles-' + w, [['m-' + w + '-wave-garden', 'a'], ['m-' + w + '-blow-bubbles-garden', 'b'], ['m-' + other + '-clap-garden', 'a']]);
    story('rain-' + w, [['m-' + w + '-skip-park', 'a'], ['rain', 'a'], [T('leo-umbrella', 'leo'), 'b']]);
    story('music-' + w, [[T('maya-drum', 'maya'), 'b'], ['m-' + other + '-dance-classroom', 'a'], ['m-ollie-clap-classroom', 'a']]);
    story('beach-' + w, [[T('leo-sunhat', 'leo'), 'b'], [T('leo-castle', 'leo'), 'b'], [T('leo-swim', 'leo'), 'a']]);
    story('cat-' + w, [['m-milo-jump-livingroom', 'a'], [T('leo-hug', 'leo'), 'b'], ['m-milo-sleep-livingroom', 'a']]);
    story('dog-' + w, [[T('maya-walk-rex', 'maya'), 'b'], [T('leo-feed-rex', 'leo'), 'b'], ['rex-sleep', 'a']]);
    story('teeth-' + w, [['m-' + w + '-eat-a-banana-kitchen', 'b'], [T('leo-teeth', 'leo'), 'b'], [T('leo-sleep', 'leo'), 'a']]);
  });
  story('swim', [['rex-swim', 'a'], ['rex-shake', 'a'], ['rex-sleep', 'a']]);
  story('bone', [['m-rex-sniff-a-bone-garden', 'b'], ['m-rex-dig-a-hole-garden', 'b'], ['m-rex-jump-garden', 'a']]);
  story('wool', [['milo-wool', 'b'], ['m-milo-drink-water-kitchen', 'b'], ['m-milo-sleep-livingroom', 'a']]);
  story('owl', [['ollie-sleep', 'a'], ['ollie-hoot', 'a'], ['ollie-fly', 'a']]);
  story('nest', [['m-ollie-point-a-bird-park', 'b'], ['bird-nest', 'b'], ['bird-sing', 'a']]);
  story('chase', [['m-rex-bark-garden', 'a'], ['o-chasing-rex-milo-garden', 'order'], ['m-rex-drink-water-garden', 'b']]);

  /* ---------- Look-alikes: never offered as a wrong card for each other ---------- */
  Object.assign(C.DOING_GROUP, { 'is skipping': 'move', 'are skipping': 'move', 'is running': 'move', 'are clapping': 'hands', 'is clapping': 'hands', 'are waving': 'hands', 'is waving': 'hands',
    'is hooting': 'mouth', 'are barking': 'mouth', 'are yawning': 'mouth', 'are laughing': 'mouth', 'are sneezing': 'mouth', 'is sitting': 'sit', 'is reading': 'sit', 'is drumming': 'sit', 'are sitting': 'sit', 'are reading': 'sit', 'are sleeping': 'rest', 'is sleeping': 'rest',
    'is crawling': 'move', 'is digging': 'dig' });
  Object.assign(C.PLACE_GROUP, { 'in the bedroom': 'home', 'in the living room': 'home', 'in his bedroom': 'home', 'in her bed': 'home' });
  ['is holding', 'is pointing at', 'is standing', 'is getting wet', 'is flying', 'in the sun', 'The sun', 'is wagging', 'is playing', 'is hiding'].forEach((t) => { if (!C.NO_DISTRACT.includes(t)) C.NO_DISTRACT.push(t); });
  Object.assign(C.ICONS, { 'a banana': '🍌', 'a spoon': '🥄', 'a cup': '🥛', 'a paintbrush': '🖌️', 'a toothbrush': '🪥', 'a bird': '🐦', 'a bee': '🐝', 'a spider': '🕷️',
    'in the living room': '🛋️', 'in the bedroom': '🛏️', 'her teeth': '🦷', 'his hands': '👐', 'in her bed': '🛏️', 'in his bedroom': '🛏️', 'on the table': '🟫', 'under the table': '🟫' });

  const stand = (S, who, where) => put(S, who, still(who), WHERE[where].x, WHERE[where].y);
  window.SB_MAKER = { stand, WHO, WHERE, PLACES, ACT, DO, DOKEY, ORDER, FIT, ALL, KIDS, compose, canAct, orderScene, STORIES, handmade: C.SCENES.length, made };
  C.SCENES.push(...SCENES);
})();
