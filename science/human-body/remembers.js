/* My Body: "the body remembers". The figure on the front page starts plain. Each chapter he finishes adds a paper layer
   to it: names, bones down one side, muscles down the other, food's path, the heart. Tapping a layer watches one of that
   chapter's scenes again (game.js, home).

   Everything here is a picture that the app already has, put in its place on the front figure ('front' in body-art.js,
   whose coordinates these are). */
(function () {
  'use strict';
  const A = window.BodyArt, P = window.BodyPaper, BOX = [-45, 0, 660, 916];
  const img = (src, x, y, w, h, extra) => '<image href="' + src + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (extra || '') + '/>';

  // one side's pieces of a cut-up plate (art/parts.js), moved to where this figure's arms and legs are
  function pieces(plate, side, ids, shift) {
    const P = (window.BodyParts || {})[plate]; if (!P) return '';
    return P.parts.filter((p) => p.half === side && ids.indexOf(p.id) >= 0)
      .map((p) => { const s = (shift || {})[p.id] || [0, 0, 0]; return img(p.src, p.x + s[0], p.y + s[1], p.w, p.h, s[2] ? ' transform="rotate(' + s[2] + ' ' + (p.x + s[0] + p.w / 2) + ' ' + (p.y + s[1] + p.h / 2) + ')"' : ''); }).join('');
  }
  // a loose cut-out, by its middle and its width
  function cut(name, cx, cy, w) {
    const C = (window.BodyCutouts || {})[name]; if (!C || !C.src) return '';
    const h = w * C.px[1] / C.px[0];
    return img(C.src, cx - w / 2, cy - h / 2, w, h);
  }

  const DRAW = {
    bones: () => pieces('skeleton', -1, ['humerus', 'forearm', 'handBones', 'femur', 'patella', 'tibia', 'fibula', 'footBones']),
    muscles: () => pieces('muscles', 1, ['shoulderMuscle', 'biceps', 'forearmMuscles', 'thighMuscle', 'shinMuscle'], { shoulderMuscle: [-9, 4, 0], biceps: [-5, 2, 0], forearmMuscles: [-2, 0, 0], thighMuscle: [-3, 12, 0], shinMuscle: [-1, 4, 0] }),
    breathing: () => cut('lungs', 250, 262, 112),
    heart: () => cut('heart', 256, 280, 44),
    food: () => cut('liver', 226, 338, 74) + cut('stomach', 272, 346, 56) + cut('largeIntestine', 250, 424, 98) + cut('smallIntestine', 250, 424, 62),
    senses: () => cut('brain', 250, 41, 60),
    teeth: () => cut('molar', 408, 498, 30),                // a tooth in the open hand (teeth on this small face look fierce)
    growing: () => cut('baby', 30, 846, 110) + cut('child', 530, 728, 160),
    care: () => cut('foam', 64, 448, 84),                 // clean hands: soap on the other hand
    outside: () => [['head', 'R', 330, 60], ['elbow', 'R', 430, 300], ['hand', 'L', -40, 430]].map(([id, side, x, y]) => {
      const w = P.widthOf(id, 1), at = id === 'head' ? [288, 92] : A.anchor('front', id), mine = side === 'L' ? [500 - at[0], at[1]] : at;
      return P.tag({ id, side, at: mine, tx: side === 'L' ? x : x + w, ty: y }, id, 1, w, '');
    }).join(''),
  };
  const ORDER = ['growing', 'bones', 'muscles', 'breathing', 'food', 'heart', 'teeth', 'senses', 'care', 'outside'];

  // done: the finished chapters. Returns the whole picture; each layer is <g class="mem" data-ch="bones">.
  function svg(done, fresh) {
    const inner = A.svg('front', { tone: 0 }).replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    return '<svg class="body-svg mem-body" viewBox="' + BOX.join(' ') + '" preserveAspectRatio="xMidYMax meet">' + inner +
      ORDER.filter((ch) => done.indexOf(ch) >= 0).map((ch) => '<g class="mem' + (fresh === ch ? ' is-new' : '') + '" data-ch="' + ch + '" role="button" tabindex="0" aria-label="' + window.BodyChapters[ch].title + ': watch again">' + DRAW[ch]() + '</g>').join('') + '</svg>';
  }
  window.BodyRemembers = { svg, ORDER, BOX };
})();
