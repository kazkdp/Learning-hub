/* My Body – the five senses (sense.js): my face with something to see, hear, smell or taste beside it, a box with a secret, and my hand
   with something to feel (Year 1, lessons 12 to 15). It works like person.js and face.js: one small set of numbers is the truth and
   everything is drawn from it. The face is face.js's own, so eyes, mouth, tongue, nose, ears, smile, sour and lick work here too.
     night (0 to 1: how dark it is; it follows the eyelids when he pulls them)   hands (0 away, 0.3 waiting, 1 over the ears)
     ball, bell, drum, kite, wall, bag, rainbow, pot, room, box, win, spoon, orange, lolly (0 or 1: that thing is there), with bellR (degrees), drumY,
     kiteX, kiteY, bird, phone (0 hidden, 1 up), lid (the pot's: 0 on, 1 off), door (0 nearly shut, 1 open), shake (the box, from side to side),
     open (the box's lid), reach (my hand: 0 below the box, 1 in the hole), what (which thing is in the box: BodySense.at('bell'))
     steam (0 to 1: how far the smell has come; it starts at the pot, the box, the door or the orange)   wave (0 to 2: rings of sound on their way to my ear)
     food (which one my hand holds: BodySense.at('lemon')), bring (0 low, 1 on my tongue), eaten (0 to 1)
   The hand ('feelHand'): thing (which one), go (0 beside, 1 in my palm), curl (my fingers close), back (my hand pulls back), warm
     BodySense.of(root)   { set, to, rest, play, point }   BodySense.PULLS (theatre.js { pull })   BodySense.VIEWS: the numbers each picture starts with
   A sound is always seen as well: the thing moves, and rings go from it to my ear. */
(function (root) {
  'use strict';
  const A = root.BodyArt, C = root.BodyCutouts || {}, N = root.BodyPerson && BodyPerson.numbers, FACE = (root.BodyFaceArt || {}).me, CLOSE = root.BodyCloseArt;
  if (!A || !N || !FACE || !CLOSE || !C.box) return;
  const clamp = (v, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, v)), n1 = (v) => v.toFixed(1), mix = (a, b, k) => a + (b - a) * k;
  const IN = ['bell', 'bread', 'ball', 'feather', 'strawberry', 'drum', 'orange', 'kite', 'sponge', 'lemon', 'crisps', 'ice', 'stone', 'bark', 'mug', 'cat'], at = (n) => IN.indexOf(n);
  const src = (n) => C[n === 'bell' ? 'bell-ribbon' : n], tallOf = (n, w) => w * src(n).px[1] / src(n).px[0];
  const PAPER = '#F5F0E4';
  // a cut-out with its middle at 0, 0
  const mid = (n, w, more) => { const h = tallOf(n, w); return '<image href="' + src(n).src + '" x="' + n1(-w / 2) + '" y="' + n1(-h / 2) + '" width="' + w + '" height="' + n1(h) + '"' + (more || '') + '/>'; };
  const g = (id, inner, more) => '<g data-s="' + id + '"' + (more || '') + '>' + inner + '</g>';
  const put = (x, y, r, s) => 'translate(' + n1(x) + ' ' + n1(y) + ')' + (r ? ' rotate(' + n1(r) + ')' : '') + (s != null && s !== 1 ? ' scale(' + (Array.isArray(s) ? s.map((v) => v.toFixed(3)).join(' ') : s.toFixed(3)) + ')' : '');
  // the arm goes on as far as it has to: a plain strip of the same paper, with its cut edges
  const forearm = (R, long, y) => { const x0 = R.x + 14, x1 = R.x + R.w - 14, h = R.h * long; return '<path d="M' + n1(x0) + ' ' + y + 'V' + n1(y + h) + 'H' + n1(x1) + 'V' + y + 'Z" fill="#E8C7A5"/><path d="M' + n1(x0) + ' ' + y + 'V' + n1(y + h) + 'M' + n1(x1) + ' ' + y + 'V' + n1(y + h) + '" stroke="#FBF4E6" stroke-width="5" fill="none"/><path d="M' + n1(x1 - 15) + ' ' + y + 'V' + n1(y + h) + '" stroke="#C99E74" stroke-width="24" opacity=".16" fill="none"/>'; };
  // the back of my hand and its arm, its middle at 0, 0 and its fingers up. long: how far the arm goes on
  function hand(long) {
    const P = CLOSE.back.parts, H = P.hand, R = P.arm;
    return '<g transform="translate(-225 -290)" style="filter:saturate(.82) brightness(1.03)">' + forearm(R, long, 418) + '<image href="' + H.src + '" x="' + H.x + '" y="' + H.y + '" width="' + H.w + '" height="' + H.h + '"/></g>';
  }

  /* ---------- my face, and the things beside it ---------- */
  const BOX = [0, 0, 1160, 692], K = 4.2, X = (x) => 110 + (x - 186) * K, Y = (y) => 70 + (y - 22) * K, P = (p) => [X(p[0]), Y(p[1])];
  const EAR = P(FACE.parts.earL.at), NOSE = [X(FACE.parts.nose.at[0]) + 14, Y(FACE.parts.nose.at[1]) + 26], TONGUE = [X(FACE.mouth.at[0]), Y(FACE.mouth.at[1]) + 44];
  const POT = { x: 905, y: 548, w: 330 }, MB = { x: 900, y: 478, w: 380 }, BELL = { x: 900, y: 18, w: 176 }, WIN = [792, 392, 216, 212];
  // the bottom edge of the curtain, from left to right (parts of the box): my hand goes in under it
  const HEM = [[0, 0.79], [0.16, 0.79], [0.28, 0.87], [0.34, 0.88], [0.42, 0.9], [0.5, 0.94], [0.58, 0.925], [0.65, 0.86], [0.73, 0.885], [0.83, 0.8], [1, 0.8]];
  let count = 0;
  // in the dark he can still see the parts he may tap
  const holes = () => ['eye', 'ear'].flatMap((q) => moved(A.hits('myFace')[q])).map((h) => 'M' + n1(h.c[0] - h.r) + ' ' + n1(h.c[1]) + 'a' + n1(h.r) + ' ' + n1(h.r) + ' 0 1 0 ' + n1(2 * h.r) + ' 0a' + n1(h.r) + ' ' + n1(h.r) + ' 0 1 0 ' + n1(-2 * h.r) + ' 0Z').join('');
  function draw(set) {
    const id = 'sense' + ++count, fade = (n, x1, x2) => '<linearGradient id="' + id + n + '" x1="' + x1 + '" x2="' + x2 + '"><stop offset="0" stop-color="' + PAPER + '" stop-opacity="0"/><stop offset="1" stop-color="' + PAPER + '"/></linearGradient>';
    const boxH = tallOf('box', MB.w), top = MB.y - boxH / 2, lidW = MB.w * 1.09;
    return '<defs><clipPath id="' + id + 'page"><rect width="' + BOX[2] + '" height="' + BOX[3] + '"/></clipPath>' + fade('r', 0, 1) + fade('l', 1, 0) +
      '<clipPath id="' + id + 'b"><rect x="600" y="-200" width="560" height="' + n1(200 + top + boxH * 0.13) + '"/></clipPath><clipPath id="' + id + 'w"><rect x="' + WIN[0] + '" y="' + WIN[1] + '" width="' + WIN[2] + '" height="' + WIN[3] + '"/></clipPath>' +
      '<clipPath id="' + id + 'h"><path d="M' + HEM.map(([x, y]) => n1(MB.x + (x - 0.5) * MB.w) + ' ' + n1(top + y * boxH)).join('L') + 'V1000H600Z"/></clipPath><clipPath id="' + id + 'm"><rect x="0" y="' + n1(Y(FACE.mouth.at[1]) + 2) + '" width="1160" height="500"/></clipPath>' +
      // behind my head: everywhere but inside it
      '<clipPath id="' + id + 'o"><path clip-rule="evenodd" d="M-50 -50H1300V800H-50ZM' + [[196, 91], [198, 62], [212, 34], [250, 24], [288, 34], [302, 62], [312, 78], [310, 104], [300, 112], [290, 140], [250, 152]].map((p) => P(p).map(n1).join(' ')).join('L') + 'Z"/></clipPath></defs>' +
      '<g class="sense" data-sense="face" data-bright="' + (!set ? '' : set.night ? 'all' : set.lolly ? '400 520 230 160' : set.orange ? '590 60 200 300' : '690 0 470 692') + '" data-set=\'' + JSON.stringify(set || {}) + "' clip-path=\"url(#" + id + 'page)"><rect x="-20" y="-20" width="1200" height="740" fill="' + PAPER + '"/>' +
      '<g transform="translate(' + n1(110 - 186 * K) + ' ' + n1(70 - 22 * K) + ') scale(' + K + ')">' + BodyFace.svg('me') + '</g>' +
      '<rect x="616" y="60" width="34" height="650" fill="url(#' + id + 'r)"/><rect x="108" y="60" width="26" height="650" fill="url(#' + id + 'l)"/><rect x="100" y="50" width="560" height="24" fill="' + PAPER + '"/>' +
      g('rainbow', mid('rainbow', 430)) + g('ball', mid('ball', 230)) + g('drum', mid('drum', 270)) + g('kite', mid('kite', 200)) +
      g('birdUp', mid('bird', 170)) + g('wall', mid('wall', 440)) + g('phoneUp', mid('phone', 200)) + g('bag', mid('bag', 290)) +
      g('bell', '<image href="' + src('bell').src + '" x="' + -BELL.w / 2 + '" y="0" width="' + BELL.w + '" height="' + n1(tallOf('bell', BELL.w)) + '"/>') +
      g('room', '<rect x="700" y="-20" width="480" height="740" fill="#C9D3BC"/><rect x="782" y="150" width="250" height="560" fill="#EFE3C8"/>' + '<rect x="782" y="640" width="250" height="70" fill="#D9C39A"/>') +
      g('pot', g('potLid2', '') + mid('soup-pot', POT.w)) + g('potLid', mid('pot-lid', 254)) +
      g('door', '<path data-s="leaf" fill="#D2AE7E" stroke="#B08B5C" stroke-width="3"/><path data-s="panels" fill="#C49C69" stroke="#E6CDA3" stroke-width="4"/><circle data-s="knob" r="9" fill="#8A6A45" stroke="#F0E0BE" stroke-width="2"/><path d="M782 710V150H1032V710" fill="none" stroke="#F4EEDD" stroke-width="18"/>') +
      '<g clip-path="url(#' + id + 'o)">' + g('orange', mid('orange', 190)) + '</g>' +
      g('boxAll', g('boxPlain', mid('box', MB.w)) + g('boxWin', mid('box-window', MB.w))) +
      '<g clip-path="url(#' + id + 'w)">' + g('seen', '<g data-s="seenIn"></g><path d="M800 520L900 392H940L800 570ZM860 604L1008 420V470L900 604Z" fill="#fff" opacity=".28"/>') + '</g>' +
      '<g clip-path="url(#' + id + 'b)">' + g('risen', '') + '</g>' +
      g('boxLid', '<g transform="scale(1 .58)"><image href="' + C['box-lid'].src + '" x="' + -lidW / 2 + '" y="' + n1(-tallOf('box-lid', lidW) / 2) + '" width="' + lidW + '" height="' + n1(tallOf('box-lid', lidW)) + '"/><path d="M' + [[-0.44, -0.44], [0.44, -0.44], [0.49, 0.1], [-0.49, 0.1]].map(([x, y]) => n1(x * lidW) + ' ' + n1(y * tallOf('box-lid', lidW))).join('L') + 'Z" fill="#CDA777"/></g>') +
      '<g clip-path="url(#' + id + 'h)">' + g('reach', hand(3)) + '</g>' +
      g('handR', '<g transform="scale(-.7 .7)">' + hand(5) + '</g>') + g('handL', '<g transform="scale(.7)">' + hand(5) + '</g>') +
      g('steam', '') + g('wave', '') +
      '<g clip-path="url(#' + id + 'm)">' + g('spoon', '<image href="' + C.spoon.src + '" x="-34" y="-46" width="68" height="' + n1(68 * C.spoon.px[1] / C.spoon.px[0]) + '"/>') + g('lolly', '<image href="' + C['ice-lolly'].src + '" x="-52" y="-30" width="104" height="' + n1(104 * C['ice-lolly'].px[1] / C['ice-lolly'].px[0]) + '"/>') + '</g>' +
      g('carry', '<g transform="translate(34 44) rotate(-46) scale(.62)"><g transform="translate(0 96)">' + hand(5) + '</g></g>' + g('foodPic', '')) +
      g('night', '<path fill="#1F2A3A" fill-rule="evenodd" d="' + (set && set.night ? 'M18 0H1142Q1160 0 1160 18V674Q1160 692 1142 692H18Q0 692 0 674V18Q0 0 18 0Z' + holes() : 'M-20 -20H1180V720H-20Z') + '"/>') + '</g>';
  }
  const FOOD = { strawberry: 104, lemon: 122, crisps: 136 }, SIZE = { bell: 104, bread: 150, ball: 150, feather: 96, drum: 150, orange: 150, kite: 104, sponge: 160, strawberry: 116 };
  function control(el) {
    const e = {}, all = el.querySelectorAll('[data-s]'), F = BodyFace.of(el), seen = {};
    all.forEach((x) => { e[x.dataset.s] = x; });
    const show = (n, k) => { const x = e[n], v = clamp(k || 0); if (v > 0.005) { x.removeAttribute('display'); x.setAttribute('opacity', v.toFixed(2)); } else x.setAttribute('display', 'none'); return v > 0.005; };
    const place = (n, ...q) => e[n].setAttribute('transform', put(...q));
    const swap = (n, i, w) => { const name = IN[Math.round(i || 0)]; if (seen[n] === name) return; seen[n] = name; e[n].innerHTML = mid(name, w[name] || 140); };
    let ME = null, flowing = 0;
    const from = (a) => (a.orange ? [606, 190] : a.room ? [mix(812, 880, a.door || 0), 440] : a.box ? [MB.x - 40, 322] : [POT.x - 20, 436]);
    // the smell curls its way to my nose: three soft lines, drawn as far as it has come, and always moving
    function steam(a, time) {
      const k = clamp(a.steam || 0); if (!show('steam', k * 6)) return;
      const s = from(a), up = a.orange ? -10 : 130, b = [[s[0], s[1]], [s[0] - 20, s[1] - up], [NOSE[0] + 170, NOSE[1] - 20], [NOSE[0], NOSE[1]]];
      e.steam.innerHTML = [0, 1, 2].map((i) => {
        const n = 40, d = [];
        for (let j = 0; j <= n * k; j++) {
          const t = j / n, u = 1 - t, q = [0, 1].map((m) => u * u * u * b[0][m] + 3 * u * u * t * b[1][m] + 3 * u * t * t * b[2][m] + t * t * t * b[3][m]);
          const w = Math.sin(t * 13 + i * 2.1 - time * 0.0022) * 24 * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.15)), wide = (i - 1) * 46 * (1 - t);
          d.push(n1(q[0] + w * 0.7 + wide) + ' ' + n1(q[1] + w));
        }
        return d.length > 1 ? [[30, 0.16], [17, 0.24], [7, 0.4]].map(([w, o]) => '<path d="M' + d.join('L') + '" fill="none" stroke="#9DB5BE" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + o + '"/>').join('') : '';
      }).join('');
    }
    function flow() {
      if (flowing || BodyPerson.lessMotion()) return;
      flowing = requestAnimationFrame(function step(now) { flowing = 0; if (!el.isConnected || !ME || !(ME.a.steam > 0.01)) return; steam(ME.a, now); flowing = requestAnimationFrame(step); });
    }
    const heard = (a) => (a.drum ? [810, 500] : a.wall ? [860, 400] : a.bag ? [830, 420] : a.box ? [MB.x - 130, 330] : [BELL.x - 70, 200]);
    function waves(a) {
      const w = a.wave || 0; if (!show('wave', w > 0.01 && w < 1.99 ? 1 : 0)) return;
      const s = heard(a), shut = (a.hands || 0) > 0.7, end = shut ? [EAR[0] + 118, EAR[1]] : [EAR[0] + 6, EAR[1]], D = Math.hypot(end[0] - s[0], end[1] - s[1]), to = Math.atan2(end[1] - s[1], end[0] - s[0]);
      e.wave.innerHTML = [0, 1, 2, 3].map((i) => {
        const r = w * D - i * 46 + 30; if (r < 34 || r > D) return '';
        const h = 0.42 - 0.2 * r / D, p = [-h, h].map((q) => n1(s[0] + r * Math.cos(to + q)) + ' ' + n1(s[1] + r * Math.sin(to + q)));
        return '<path d="M' + p[0] + 'A' + n1(r) + ' ' + n1(r) + ' 0 0 1 ' + p[1] + '" fill="none" stroke="#5E7C93" stroke-width="' + (shut ? 4 : 8) + '" stroke-linecap="round" opacity="' + ((shut ? 0.4 : 0.85) * Math.min(1, (D - r) / 40 + 0.2)).toFixed(2) + '"/>';
      }).join('');
    }
    const foodAt = (v) => [mix(900, TONGUE[0] + 34, v), mix(500, TONGUE[1] + 22, v) + 60 * Math.sin(Math.PI * v)];
    const lidAt = (v) => [POT.x + 60 * v, POT.y - 122 - 210 * v], openAt = (v) => [MB.x + 20 * v, MB.y - 142 - 250 * v];
    function show1(a) {
      F.set({ eyes: a.eyes || 0, mouth: a.mouth || 0, tongue: a.tongue || 0, lick: a.lick || 0, smile: a.smile || 0, sour: a.sour || 0, nose: a.nose || 0, ears: a.ears || 0 });
      show('night', (a.night || 0) * 0.86);
      if (show('ball', a.ball)) place('ball', 900, 480);
      if (show('rainbow', a.rainbow)) place('rainbow', 905, 330, 0, 1 + 0.12 * (a.grow || 0));
      if (show('bell', a.bell)) place('bell', BELL.x, BELL.y, a.bellR);
      if (show('drum', a.drum)) place('drum', 910, 500 + (a.drumY || 0), 0, [1, 1 - 0.004 * (a.drumY || 0)]);
      if (show('kite', a.kite)) place('kite', 900 + (a.kiteX || 0), 330 + (a.kiteY || 0), 12 * Math.sin((a.kiteX || 0) / 40) + 6);
      if (show('wall', a.wall)) place('wall', 915, 570);
      if (show('birdUp', a.wall && a.bird > 0.01 ? 1 : 0)) place('birdUp', 960, 590 - 176 * a.bird);
      if (show('bag', a.bag)) place('bag', 910, 500, 0, [1, 1 + 0.03 * (a.jump || 0)]);
      if (show('phoneUp', a.bag && a.phone > 0.01 ? 1 : 0)) place('phoneUp', 910, 520 - 265 * a.phone);
      show('room', a.room); if (show('door', a.room)) {
        const w = 250 * (1 - 0.18 - 0.7 * (a.door || 0)), x = 1032 - w, s = 26 * (a.door || 0) + 6; e.leaf.setAttribute('d', 'M1032 150L' + n1(x) + ' ' + (150 - s) + 'V' + (710 + s) + 'L1032 710Z'); const l = x + w * 0.24, r = x + w * 0.86; e.panels.setAttribute('d', [[196, 390], [440, 660]].map(([t, b]) => 'M' + n1(l) + ' ' + t + 'H' + n1(r) + 'V' + b + 'H' + n1(l) + 'Z').join('')); e.knob.setAttribute('transform', 'translate(' + n1(x + w * 0.11) + ' 430)');
      }
      const pot = show('pot', a.pot), small = a.room ? 0.62 : 1; if (pot) place('pot', a.room ? 900 : POT.x, a.room ? 570 : POT.y, 0, small);
      if (show('potLid', a.pot && !a.room ? 1 : 0)) place('potLid', ...lidAt(a.lid || 0), 16 * (a.lid || 0));
      if (show('orange', a.orange)) place('orange', mix(606, 890, a.round || 0), mix(210, 420, a.round || 0));
      const sh = a.shake || 0, box = show('boxAll', a.box); show('boxLid', a.box); show('boxPlain', a.win ? 0 : 1); show('boxWin', a.win); show('risen', a.box ? a.open * 5 : 0); show('seen', a.win && a.box ? 1 : 0); show('reach', a.reach > 0.01 && a.box ? 1 : 0);
      if (box) {
        const o = a.open || 0; place('boxAll', MB.x + sh, MB.y); place('boxLid', openAt(o)[0] + sh, openAt(o)[1], 12 * o);
        swap('risen', a.what, SIZE); place('risen', MB.x + sh, mix(440, 236, o));
        if (a.win) { swap('seenIn', a.what, SIZE); place('seenIn', MB.x + sh * 0.6, 500 - 12 * (a.jump || 0), 0, 1.05); }
        place('reach', MB.x + 6, mix(900, 536, a.reach || 0), 0, 0.72);
      }
      const h = a.hands || 0, y = EAR[1] + 8 + (1 - h) * 540;
      if (show('handL', h > 0.01 ? 1 : 0)) place('handL', EAR[0] + 26 + (1 - h) * 40, y, -8);
      if (show('handR', h > 0.01 ? 1 : 0)) place('handR', 2 * X(250) - EAR[0] - 26 - (1 - h) * 40, y, 8);
      if (show('spoon', a.spoon)) place('spoon', TONGUE[0] + mix(8, 260, a.away || 0), TONGUE[1] - 34 + 160 * (a.away || 0), -48);
      if (show('lolly', a.lolly)) place('lolly', TONGUE[0] + mix(34, 260, a.away || 0), TONGUE[1] + 14, -52);
      if (show('carry', a.carry)) { swap('foodPic', a.food, FOOD); const p = foodAt(a.bring || 0); place('carry', p[0], p[1]); e.foodPic.setAttribute('opacity', 1 - (a.eaten || 0)); e.foodPic.setAttribute('transform', 'scale(' + (1 - 0.45 * (a.eaten || 0)).toFixed(3) + ')'); }
      steam(a, 0); if (a.steam > 0.01) flow(); waves(a);
    }
    const POINT = { eyes: (a) => { const q = FACE.eyes[1]; return P([q.at[0], q.at[1] - q.up + (a.eyes || 0) * (q.up + q.down)]); }, bell: (a) => { const r = (a.bellR || 0) * Math.PI / 180, L = tallOf('bell', BELL.w) - 40; return [BELL.x - L * Math.sin(r), BELL.y + L * Math.cos(r)]; },
      hand: (a) => [EAR[0] + 40 + (1 - (a.hands || 0)) * 40, EAR[1] - 40 + (1 - (a.hands || 0)) * 540], lid: (a) => { const p = lidAt(a.lid || 0); return [p[0], p[1] - 44]; }, food: (a) => foodAt(a.bring || 0),
      box: (a) => [MB.x + (a.shake || 0) + 150, MB.y + 40], reach: (a) => [MB.x + 6, Math.min(660, mix(900, 536, a.reach || 0) + 40)], boxLid: (a) => openAt(a.open || 0) };
    ME = N(el, show1, MOVES, { sense: true, PULLS, point(n, o) { return (POINT[n] || POINT.food)(Object.assign({}, this.a, o)); } });
    return ME;
  }

  /* ---------- my hand, and something to feel ---------- */
  const HBOX = [0, 0, 960, 640], HK = 1.24, HAT = [380, 400], FB = 226;   // FB: where the fingers begin, in the hand's own units
  function drawFeel(set) {
    const id = 'feel' + ++count, Q = CLOSE.palm.parts, B = CLOSE.back.parts, im = (o, more) => '<image href="' + o.src + '" x="' + o.x + '" y="' + o.y + '" width="' + o.w + '" height="' + o.h + '"' + (more || '') + '/>';
    return '<defs><clipPath id="' + id + 'page"><rect width="' + HBOX[2] + '" height="' + HBOX[3] + '"/></clipPath><clipPath id="' + id + 'f"><path d="M112 0H420V' + FB + 'H112Z"/></clipPath><clipPath id="' + id + 'p"><path d="M0 0H112V' + (FB - 2) + 'H420V600H0Z"/></clipPath><filter id="' + id + 's" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs>' +
      '<g class="sense" data-sense="feel" data-set=\'' + JSON.stringify(set || {}) + "' clip-path=\"url(#" + id + 'page)"><rect x="-20" y="-20" width="1000" height="680" fill="' + PAPER + '"/>' +
      g('hand', '<g transform="scale(' + HK + ') translate(-190 -300)">' + forearm(Q.arm, 3, 418) + '<g clip-path="url(#' + id + 'p)">' + im(Q.hand) + '</g>' + g('under', '<g clip-path="url(#' + id + 'f)">' + im(Q.hand) + '</g>') + '</g>') +
      g('shade', '<ellipse fill="#6B4A2E" opacity=".28" filter="url(#' + id + 's)"/>') + g('it', '') +
      g('over', '<g transform="scale(' + HK + ') translate(-190 -300)">' + g('fold', '<g clip-path="url(#' + id + 'f)"><g transform="translate(420 0) scale(-1 1)">' + im(B.hand) + '</g></g>' + [156, 200, 241, 281].map((x) => '<ellipse cx="' + x + '" cy="' + FB + '" rx="21" ry="13" fill="#FBF4E6"/><ellipse cx="' + x + '" cy="' + FB + '" rx="18" ry="11" fill="#E8C7A5"/>').join('')) + '</g>') + g('marks2', '') + '</g>';
  }
  const HSIZE = { ice: 176, stone: 200, bark: 170, mug: 190, feather: 128, cat: 250, sponge: 210, bell: 130 };
  function feelControl(el) {
    const e = {}; el.querySelectorAll('[data-s]').forEach((x) => { e[x.dataset.s] = x; });
    let was = null;
    const itAt = (a) => { const v = a.go || 0; return [mix(740, HAT[0] + 14, v) + (a.sway || 0), mix(330, HAT[1] - 10, v) - 60 * Math.sin(Math.PI * v)]; };
    function show1(a) {
      const n = IN[Math.round(a.thing == null ? -1 : a.thing)], b = a.back || 0, c = a.curl || 0, p = itAt(a);
      const hand = put(HAT[0] - 70 * b, HAT[1] + 60 * b, -7 * b); e.hand.setAttribute('transform', hand); e.over.setAttribute('transform', hand);
      if (n !== was) { was = n; e.it.innerHTML = n ? mid(n, HSIZE[n]) : ''; if (n) { const q = e.shade.firstChild; q.setAttribute('rx', n1(HSIZE[n] * 0.44)); q.setAttribute('ry', n1(tallOf(n, HSIZE[n]) * 0.42)); } }
      e.it.setAttribute('transform', put(...p, a.turn)); e.shade.setAttribute('transform', put(p[0] + 6, p[1] + 16)); e.shade.setAttribute('opacity', n ? (0.35 + 0.65 * (a.go || 0)).toFixed(2) : 0);
      // my fingers fold towards you: they get shorter, and then their backs come down over the thing
      const s = 1 - 1.62 * c, fold = (k) => 'translate(0 ' + FB + ') scale(1 ' + k.toFixed(3) + ') translate(0 ' + -FB + ')';
      e.under.setAttribute('display', s > 0.02 ? '' : 'none'); e.under.setAttribute('transform', fold(Math.max(0.02, s))); e.fold.setAttribute('display', s < -0.02 ? '' : 'none'); e.fold.firstChild.setAttribute('transform', fold(Math.min(-0.02, s)));
      const m = a.marks || 0; e.marks2.setAttribute('opacity', m.toFixed(2)); if (m) e.marks2.innerHTML = [0, 1, 2].map((i) => '<ellipse cx="' + HAT[0] + '" cy="' + (HAT[1] - 10) + '" rx="' + n1(70 + (i * 34 + 30) * m) + '" ry="' + n1(54 + (i * 28 + 24) * m) + '" fill="none" stroke="#C98A5E" stroke-width="5" opacity="' + (0.5 - i * 0.13) + '"/>').join('');
    }
    return N(el, show1, MOVES, { sense: true, PULLS, point(n, o) { return itAt(Object.assign({}, this.a, o)); } });
  }
  function of(root2) { const x = root2 && root2.querySelector && (root2.matches('.sense') ? root2 : root2.querySelector('.sense')); return x ? x.bodySense || (x.bodySense = x.dataset.sense === 'feel' ? feelControl(x) : control(x)) : null; }

  /* ---------- moves that play by themselves ---------- */
  const stay = (L) => Object.assign(L, { stay: true }), play = (n, loud) => { if (root.BodySounds) BodySounds.play(n, loud); }, wait = (ms) => new Promise((r) => setTimeout(r, ms)), even = (t) => t;
  const ears = [[{ ears: 1 }, 260], [{ ears: 0 }, 300]], still1 = (still, L, o) => (still ? [[Object.assign({ wave: 1 }, o), 220, undefined, L]] : null);
  const ring = [[{ wave: 0.02 }, 1], [{ bellR: 15, wave: 0.3 }, 170, undefined, 'bell'], [{ bellR: -12, wave: 0.8 }, 300], [{ bellR: 8, wave: 1.25 }, 280], [{ bellR: -4, wave: 1.7 }, 260], [{ bellR: 0, wave: 2 }, 220]];
  const boxShakes = (sound) => [[{ wave: 0.02 }, 1], [{ shake: -16, wave: 0.3 }, 150, undefined, sound], [{ shake: 16, wave: 0.8 }, 240], [{ shake: -10, wave: 1.3 }, 240], [{ shake: 6, wave: 1.7 }, 220], [{ shake: 0, wave: 2 }, 200]];
  const openBox = [[{ open: 1 }, 800], [{ open: 1 }, 300]];
  const taste = (look) => [[{ bring: 1 }, 900], [{ eaten: 1 }, 260], [{ tongue: 0, carry: 0 }, 360], [{ mouth: 0 }, 200], ...look];
  const LOOK = { strawberry: [[{ smile: 1, eyes: 0.25 }, 420], [{ smile: 1, eyes: 0.25 }, 900]], lemon: [[{ sour: 1, eyes: 1 }, 260], [{ sour: 1, eyes: 1 }, 1100], [{ sour: 0.25, eyes: 0 }, 420]],
    crisps: [[{ mouth: 0.32, tongue: 0.42, lick: -1 }, 320], [{ lick: 1 }, 700], [{ lick: -0.6 }, 500], [{ mouth: 0, tongue: 0, lick: 0 }, 260], [{ smile: 0.8 }, 300]] };
  const gentle = (n) => (n === 'feather' || n === 'cat'), touch = (n, more) => [[{ thing: at(n), go: 0, curl: 0, back: 0 }, 1], [{ go: 1 }, 800], ...more];
  const FEEL = {
    ice: [[{ back: 1 }, 170], [{ back: 1 }, 260], [{ go: 0.25 }, 420], [{ back: 0 }, 500]], stone: [[{ curl: 1 }, 620], [{ curl: 1 }, 600]],
    bark: [[{ go: 1, turn: 6 }, 200], [{ back: 1 }, 200], [{ go: 0 }, 520], [{ back: 0, turn: 0 }, 500]], mug: [[{ marks: 1 }, 700], [{ marks: 0.5 }, 500], [{ marks: 1 }, 500]],
    feather: [[{ sway: -44, marks: 1 }, 460], [{ sway: 44 }, 620], [{ sway: 0, marks: 0 }, 460]], cat: [[{ sway: -26, marks: 1 }, 460], [{ sway: 26 }, 620], [{ sway: 0, marks: 0 }, 460]], sponge: [[{ curl: 1 }, 520], [{ curl: 0.84 }, 320], [{ curl: 1 }, 320]],
  };
  const MOVES = {
    // seeing and hearing
    blinkNow: () => [[{ eyes: 1 }, 260], [{ eyes: 0 }, 300]], earsNow: () => ears.concat(ears), noseNow: () => [[{ nose: 1 }, 260], [{ nose: 0 }, 260], [{ nose: 1 }, 260]],
    peek: (still) => stay([[{ eyes: 1, night: 1 }, 520], [{ eyes: 1, night: 1 }, 700], [{ eyes: 0, night: 0 }, 520]]),
    toBell: (still, Q) => { Q.base = { bell: 1 }; return stay([[{ ball: 0 }, 300], [{ bell: 1 }, 400]]); },
    handsUp: (still, Q) => { Q.base = { bell: 1, hands: 0.34 }; return stay([[{ hands: 0.34 }, 700]]); }, handsOff: (still, Q) => { Q.base = { bell: 1 }; return stay([[{ hands: 0 }, 700]]); },
    cover: () => [[{ hands: 1 }, 900], [{ hands: 1 }, 900], [{ hands: 0 }, 700]],
    ring: (still) => stay((still1(still, 'bell') || ring).concat(ears)),
    drum: (still) => stay((still1(still, 'drum') || [[{ wave: 0.02 }, 1], [{ drumY: 10, wave: 0.3 }, 110, undefined, 'drum'], [{ drumY: 0, wave: 0.8 }, 420], [{ drumY: 8, wave: 1.1 }, 110, undefined, 'drum'], [{ drumY: 0, wave: 2 }, 700]]).concat(ears)),
    fly: () => stay([[{ kiteX: -90, kiteY: -110 }, 620], [{ kiteX: 90, kiteY: -160 }, 760], [{ kiteX: 120, kiteY: 20 }, 620], [{ kiteX: 0, kiteY: 0 }, 620]]),
    sing: (still) => stay((still1(still, 'bird') || [[{ wave: 0.02 }, 1], [{ wave: 2 }, 1300, even, 'bird']]).concat(ears, [[{ bird: 1 }, 600]])),
    phone: (still) => stay((still1(still, 'phone') || [[{ wave: 0.02 }, 1], [{ jump: 1, wave: 0.6 }, 300, undefined, 'phone'], [{ jump: 0, wave: 1.2 }, 300], [{ jump: 1, wave: 1.6 }, 300], [{ jump: 0, wave: 2 }, 300]]).concat(ears, [[{ phone: 1 }, 700]])),
    grow: () => stay([[{ grow: 1 }, 700], [{ grow: 0 }, 700]]),
    // smelling and tasting
    sniff: () => stay([[{ nose: 1 }, 300], [{ nose: 0 }, 300], [{ nose: 1 }, 300], [{ nose: 0 }, 300]]),
    toFood: () => stay([[{ pot: 0, steam: 0 }, 400], [{ mouth: 0.5, tongue: 1 }, 500]]), tongueOut: () => stay([[{ smile: 0, sour: 0, eyes: 0 }, 200], [{ mouth: 0.5, tongue: 1 }, 460]]),
    sweet: () => stay([[{ food: at('strawberry'), bring: 0, eaten: 0, carry: 1 }, 1], ...taste(LOOK.strawberry)]), sour: () => stay([[{ food: at('lemon'), bring: 0, eaten: 0, carry: 1 }, 1], ...taste(LOOK.lemon)]), salty: () => stay([[{ food: at('crisps'), carry: 1 }, 1], ...taste(LOOK.crisps)]),
    dinner: () => stay([[{ nose: 1 }, 300], [{ nose: 0 }, 300], [{ door: 1 }, 800]]), orangeHere: () => stay([[{ nose: 1 }, 300], [{ nose: 0 }, 300], [{ round: 1, steam: 0 }, 900]]),
    lolly: () => stay([[{ away: 0.25 }, 500], [{ tongue: 0 }, 300], [{ mouth: 0 }, 200], [{ smile: 1, eyes: 0.25 }, 420]]),
    // the box
    boxRing: (still) => stay((still1(still, 'bell') || boxShakes('bell')).concat(ears)), hearBell: (still) => stay((still1(still, 'bell') || boxShakes('bell')).concat(ears, openBox)), hearDrum: (still) => stay((still1(still, 'drum') || boxShakes('drum')).concat(ears, openBox)),
    smellBox: () => stay([[{ nose: 1 }, 300], [{ nose: 0 }, 300], [{ steam: 0 }, 400], ...openBox]), seeBox: () => stay([[{ jump: 1 }, 200], [{ jump: 0 }, 200], [{ jump: 1 }, 200], [{ jump: 0 }, 200], ...openBox]),
    feelBox: () => stay([[{ reach: 0.9 }, 260], [{ reach: 1 }, 260], [{ reach: 0 }, 600], ...openBox]),
    tasteSpoon: () => stay([[{ away: 1 }, 600], [{ spoon: 0, mouth: 0 }, 260], [{ eyes: 0 }, 300], [{ smile: 1, eyes: 0.2 }, 300], [{ what: at('strawberry'), box: 1 }, 1], ...openBox]), sourSpoon: () => stay([[{ away: 1 }, 600], [{ spoon: 0, mouth: 0 }, 260], [{ sour: 1 }, 260], [{ sour: 1 }, 700], [{ sour: 0.2, eyes: 0 }, 300], [{ what: at('lemon'), box: 1 }, 1], ...openBox]),
    // feeling
    ...Object.fromEntries(Object.keys(FEEL).map((n) => ['feel' + n[0].toUpperCase() + n.slice(1), () => stay(touch(n, FEEL[n]))])),
  };
  const run = async (Q, L) => { for (const [o, ms, ez, s] of L) { if (s) play(s, (Q.a.hands || 0) > 0.7 ? 0.22 : 1); if (!await Q.to(o, ms, ez)) return false; } if (Q.a.wave) Q.set({ wave: 0 }); return true; };
  const keep = (Q, o) => { Q.base = Object.assign({}, Q.base, o); };
  const PULLS = {
    lids: { from: 0, to: 1, goal: 0.7, point: 'eyes', hang: [1.2, -0.6], at: (v) => { const q = FACE.eyes[1]; return P([q.at[0], q.at[1] - q.up + v * 26]); }, set: (v) => ({ eyes: v, night: v }), after: (Q) => { keep(Q, { eyes: 1, night: 1 }); return Q.to({ eyes: 1, night: 1 }, 200); } },
    lidsOpen: { from: 1, to: 0, goal: 0.7, point: 'eyes', hang: [1.2, -0.6], at: (v) => { const q = FACE.eyes[1]; return P([q.at[0], q.at[1] - q.up + v * 26]); }, set: (v) => ({ eyes: v, night: v }), after: (Q) => { keep(Q, { eyes: 0, night: 0 }); return Q.to({ eyes: 0, night: 0 }, 200); } },
    ribbon: { from: 0, to: 24, goal: 9, point: 'bell', hang: [1.1, 0.4], set: (v) => ({ bellR: v }), after: (Q) => run(Q, BodyPerson.lessMotion() ? [[{ bellR: 0, wave: 1 }, 220, undefined, 'bell'], [{ wave: 2 }, 220]] : (Q.a.hands || 0) > 0.7 ? ring : ring.concat(ears)) },
    cover: { from: 0.34, to: 1, goal: 0.45, point: 'hand', hang: [1.1, 0.2], set: (v) => ({ hands: v }), after: (Q) => { keep(Q, { hands: 1 }); return Q.to({ hands: 1 }, 220); } },
    lidUp: { from: 0, to: 1, goal: 0.7, point: 'lid', hang: [1.1, 0], set: (v) => ({ lid: v, steam: clamp((v - 0.08) * 1.2) }), after: async (Q) => { keep(Q, { lid: 1, steam: 1 }); await Q.to({ lid: 1, steam: 1 }, 700); return run(Q, [[{ nose: 1 }, 260], [{ nose: 0 }, 260]]); } },
    lidBack: { from: 1, to: 0, goal: 0.7, point: 'lid', hang: [1.1, 0], set: (v) => ({ lid: v, steam: v }), after: (Q) => { keep(Q, { lid: 0, steam: 0 }); return Q.to({ lid: 0, steam: 0 }, 300); } },
    taste: (Q, b) => { const base = { food: at(b.food), carry: 1, eaten: 0, mouth: 0.5, tongue: 1, smile: 0, sour: 0, eyes: 0 };
      return { from: 0, to: 1, goal: 0.8, point: 'food', hang: [1.1, -0.5], set: (v) => Object.assign({ bring: v }, base), after: async (W) => { const L = taste(LOOK[b.food]); L[0] = [{ bring: 1 }, 260]; W.base = {}; return run(W, L); } }; },
    shakeBox: { from: -46, to: 46, start: 0, goal: 20, point: 'box', hang: [-1.6, 0.6], set: (v) => ({ shake: v }), after: (Q) => run(Q, BodyPerson.lessMotion() ? [[{ shake: 0, wave: 1 }, 220, undefined, 'bell'], [{ wave: 2 }, 220]] : boxShakes('bell')) },
    handIn: { from: 0.55, to: 1, goal: 0.32, point: 'reach', hang: [-1.6, 0], set: (v) => ({ reach: v }), at: (v) => [MB.x + 6, mix(680, 560, (v - 0.55) / 0.45)], after: async (Q) => { await Q.to({ reach: 1 }, 200); await run(Q, [[{ reach: 0.94 }, 220], [{ reach: 1 }, 220]]); await wait(500); await Q.to({ reach: 0 }, 600); return true; } },
    lidOff: { from: 0, to: 1, goal: 0.65, point: 'boxLid', hang: [1.1, 0], set: (v) => ({ open: v }), after: async (Q) => { keep(Q, { open: 1 }); await Q.to({ open: 1 }, 300); return true; } },
    touch: (Q, b) => ({ from: 0, to: 1, goal: 0.8, point: 'it', hang: [1.1, -0.5], set: (v) => ({ thing: at(b.thing), go: v }), after: (W) => { W.base = { thing: at(b.thing) }; return run(W, FEEL[b.thing]); } }),
  };

  /* ---------- the pictures: the numbers each one starts with ---------- */
  const VIEWS = {
    senseSee: { ball: 1 }, senseBell: { bell: 1, wave: 0.55 }, senseDrum: { drum: 1, eyes: 1, wave: 0.55 }, senseKite: { kite: 1 }, senseDark: { bell: 1, night: 0.8, wave: 0.55 }, senseWall: { wall: 1, wave: 0.55 }, sensePhone: { bag: 1, wave: 0.55 }, senseRainbow: { rainbow: 1 },
    sensePot: { pot: 1 }, senseSoup: { pot: 1, lid: 1, steam: 1 }, senseTongue: { mouth: 0.5, tongue: 1, food: at('strawberry'), carry: 1 }, senseTongueOnly: { mouth: 0.5, tongue: 1 }, senseRoom: { room: 1, pot: 1, steam: 1, mouth: 0.5, tongue: 1 }, senseCrisp: { mouth: 0.5, tongue: 1, food: at('crisps'), carry: 1, bring: 0.25 }, senseOrange: { orange: 1, steam: 1, mouth: 0.5, tongue: 1 }, senseLolly: { lolly: 1, mouth: 0.5, tongue: 1 },
    boxShut: { box: 1, what: at('bell') }, boxRing: { box: 1, what: at('bell'), wave: 0.55 }, boxSteam: { box: 1, what: at('bread'), steam: 1 }, boxWindow: { box: 1, win: 1, what: at('ball') }, boxHand: { box: 1, reach: 1, what: at('feather') }, boxSpoon: { eyes: 1, mouth: 0.35, spoon: 1 },
    boxDrum: { box: 1, what: at('drum'), wave: 0.55 }, boxOrange: { box: 1, what: at('orange'), steam: 1 }, boxKite: { box: 1, win: 1, what: at('kite') }, boxSponge: { box: 1, reach: 1, what: at('sponge') },
  };
  const drawn = (s) => { const t = document.createElementNS('http://www.w3.org/2000/svg', 'g'); t.innerHTML = s; of(t); return t.innerHTML; };
  const moved = (list) => list.map((sh) => (sh.c ? { c: P(sh.c), r: sh.r * K } : { p: sh.p.map(P) }));
  Object.entries(VIEWS).forEach(([name, set]) => {
    const hits = {}, anchors = {};
    ['eye', 'nose', 'ear', 'mouth'].forEach((q) => { hits[q] = moved(A.hits('myFace')[q]); anchors[q] = P(A.anchor('myFace', q)); });
    if (set.tongue) { delete hits.mouth; delete anchors.mouth; hits.tongue = [{ c: TONGUE, r: 44 }]; anchors.tongue = TONGUE; }
    if (name === 'senseCrisp') { hits.hand = [{ c: [900, 590], r: 74 }]; anchors.hand = [900, 590]; }
    A.addView(name, { box: BOX, hits, anchors, draw: () => drawn(draw(set)) });
  });
  A.addView('feelHand', { box: HBOX, hits: { hand: [{ c: HAT, r: 120 }] }, anchors: { hand: HAT }, draw: () => drawn(drawFeel({ thing: -1 })) });
  A.addWhere(Object.keys(VIEWS).join(' '), [250, 80], 78); A.addWhere('feelHand', [408, 502], 52);

  /* The answer cards. Skin is a bare arm with a feather on it, never a hand, so it can't be mixed up with hands. */
  const M = A.props = A.props || {}, ARM = C['side-arm'];
  if (ARM) A.addView('skinArm', { box: [0, 0, 300, 190], draw: () => '<rect width="300" height="190" fill="' + PAPER + '"/><clipPath id="skinArm"><rect x="0" y="0" width="153" height="560"/></clipPath><g transform="translate(6 132) rotate(-90) scale(.52)"><g clip-path="url(#skinArm)"><image href="' + ARM.src + '" width="153" height="816"/></g></g><g transform="translate(168 72) rotate(24)">' + mid('feather', 78) + '</g>' });
  const pot = (off) => [400, 400, '<g transform="translate(200 250)">' + mid('soup-pot', 330) + '</g><g transform="' + (off ? 'translate(300 70) rotate(18)' : 'translate(200 128)') + '">' + mid('pot-lid', 254) + '</g>' + (off ? [[150, 0], [195, 1], [235, 0]].map(([x, k]) => '<path d="M' + x + ' 150c-24 -30 24 -50 0 -82s' + (k ? 20 : -20) + ' -40 0 -62" fill="none" stroke="#9DB5BE" stroke-width="13" stroke-linecap="round" opacity=".7"/>').join('') : '')];
  M['pot-off'] = pot(true); M['pot-on'] = pot(false);
  root.BodySense = { of, at, MOVES, PULLS, VIEWS, TONGUE };
})(window);
