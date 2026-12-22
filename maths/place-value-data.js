/* ============================================================
   Learning Hub – Place Value & Bar Models data & generators
   Pure module (works in browser as window.PlaceValueData and in Node via require).
   Covers Y2–Y4: Base-10 blocks (ones, tens, hundreds), comparing to 100,
   and Singapore part-part-whole bar models.
   ============================================================ */
(function (root) {
  'use strict';

  function defaultRng() { return Math.random(); }
  function randInt(min, max, rng) {
    var r = typeof rng === 'function' ? rng : defaultRng;
    return min + Math.floor(r() * (max - min + 1));
  }
  function pick(arr, rng) {
    var r = typeof rng === 'function' ? rng : defaultRng;
    return arr[Math.floor(r() * arr.length)];
  }
  function shuffle(arr, rng) {
    var r = typeof rng === 'function' ? rng : defaultRng;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- Stages (exact IDs match kit/curriculum.js) ---------- */
  var STAGES = [
    {
      id: 'read-tens',
      name: 'Read tens and ones',
      skill: 'Place value: tens and ones',
      kind: 'read-tens',
      intro: 'Count the long ten-rods first, then the small ones.',
      effort: 55,
      steps: [
        { note: 'numbers 11 to 39', minT: 1, maxT: 3, minO: 1, maxO: 9 },
        { note: 'numbers 20 to 69', minT: 2, maxT: 6, minO: 0, maxO: 9 },
        { note: 'numbers 30 to 99', minT: 3, maxT: 9, minO: 0, maxO: 9 }
      ]
    },
    {
      id: 'build-tens',
      name: 'Build with Base-10',
      skill: 'Building tens and ones',
      kind: 'build-tens',
      intro: 'Tap the ten-rods and one-cubes to build the target number.',
      effort: 70,
      steps: [
        { note: 'build numbers up to 39', minT: 1, maxT: 3, minO: 1, maxO: 9 },
        { note: 'build numbers up to 69', minT: 2, maxT: 6, minO: 0, maxO: 9 },
        { note: 'build numbers up to 99', minT: 3, maxT: 9, minO: 0, maxO: 9 }
      ]
    },
    {
      id: 'compare-100',
      name: 'Compare 2-digit numbers',
      skill: 'Comparing to 100',
      kind: 'compare-100',
      intro: 'Check the tens first. Which number is larger or smaller?',
      noJump: true,
      effort: 65,
      steps: [
        { note: 'clearly different tens', mode: 'far' },
        { note: 'close tens (like 42 and 51)', mode: 'close-tens' },
        { note: 'same tens, compare ones', mode: 'same-tens' }
      ]
    },
    {
      id: 'hundreds',
      name: 'Hundreds, tens and ones',
      skill: 'Place value: to 1000',
      kind: 'hundreds',
      intro: 'Each big square flat is 100. Count hundreds, then tens, then ones.',
      noJump: true,
      effort: 80,
      steps: [
        { note: 'hundreds and tens (to 490)', maxH: 4, allowOnes: false },
        { note: '3-digit numbers up to 499', maxH: 4, allowOnes: true },
        { note: '3-digit numbers up to 999', maxH: 9, allowOnes: true }
      ]
    },
    {
      id: 'bar-whole',
      name: 'Bar models: find whole',
      skill: 'Bar models: combining',
      kind: 'bar-whole',
      intro: 'Two parts join side by side to make the whole bar on top.',
      noJump: true,
      effort: 90,
      steps: [
        { note: 'friendly tens (like 20 + 30)', mode: 'tens' },
        { note: '2-digit plus ones (no regrouping)', mode: 'no-bridge' },
        { note: 'two 2-digit numbers up to 100', mode: 'two-digit' }
      ]
    },
    {
      id: 'bar-missing',
      name: 'Bar models: missing part',
      skill: 'Bar models: missing part',
      kind: 'bar-missing',
      intro: 'You know the whole bar and one part. Find the missing part.',
      fluent: true,
      noJump: true,
      effort: 100,
      steps: [
        { note: 'wholes up to 20', maxWhole: 20, mode: 'small' },
        { note: 'wholes in tens up to 60', maxWhole: 60, mode: 'tens' },
        { note: 'wholes up to 100', maxWhole: 100, mode: 'full' }
      ]
    }
  ];

  /* ---------- Distinct plausible distractors ---------- */
  function uniqueChoices(answer, candidates, count, rng) {
    var seen = {};
    seen[String(answer)] = true;
    var out = [answer];
    var list = shuffle(candidates, rng);
    for (var i = 0; i < list.length && out.length < count; i++) {
      var v = list[i];
      if (typeof v !== 'number' || v < 0 || !isFinite(v)) continue;
      var k = String(v);
      if (seen[k]) continue;
      seen[k] = true;
      out.push(v);
    }
    var delta = 1;
    while (out.length < count) {
      var cand = answer + delta;
      if (cand >= 0 && !seen[String(cand)]) {
        seen[String(cand)] = true;
        out.push(cand);
      }
      delta = delta > 0 ? -delta : -delta + 1;
    }
    return shuffle(out, rng);
  }

  /* ---------- Item generator ---------- */
  function makeItem(stageIndex, stepIndex, rng) {
    var r = typeof rng === 'function' ? rng : defaultRng;
    var st = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIndex | 0))];
    var sp = st.steps[Math.max(0, Math.min(st.steps.length - 1, stepIndex | 0))];

    if (st.kind === 'read-tens') {
      var t = randInt(sp.minT, sp.maxT, r);
      var o = randInt(sp.minO, sp.maxO, r);
      var n = t * 10 + o;
      var swapped = o * 10 + t;
      var cands = [n + 10, n - 10, n + 1, n - 1, n + 2, n - 2];
      if (o > 0 && swapped !== n) cands.unshift(swapped);
      return {
        stageId: st.id,
        kind: 'read-tens',
        skill: st.skill,
        effort: st.effort,
        hundreds: 0,
        tens: t,
        ones: o,
        answer: n,
        choices: uniqueChoices(n, cands, 4, r),
        prompt: 'What number do these blocks show?',
        tip: 'Count the tall tens first (' + (t * 10) + '), then add ' + o + ' ' + (o === 1 ? 'one' : 'ones') + '.',
        id: 'pv-rt-' + n
      };
    }

    if (st.kind === 'build-tens') {
      var bt = randInt(sp.minT, sp.maxT, r);
      var bo = randInt(sp.minO, sp.maxO, r);
      var bn = bt * 10 + bo;
      return {
        stageId: st.id,
        kind: 'build-tens',
        skill: st.skill,
        effort: st.effort,
        target: bn,
        targetHundreds: 0,
        targetTens: bt,
        targetOnes: bo,
        answer: bn,
        prompt: 'Build ' + bn + ' with tens and ones.',
        say: 'Build ' + bn + '.',
        tip: bn + ' has ' + bt + ' ' + (bt === 1 ? 'ten' : 'tens') + ' and ' + bo + ' ' + (bo === 1 ? 'one' : 'ones') + '.',
        id: 'pv-bt-' + bn
      };
    }

    if (st.kind === 'compare-100') {
      var askMore = r() < 0.55;
      var a, b;
      if (sp.mode === 'far') {
        var t1 = randInt(1, 6, r);
        var t2 = Math.min(9, t1 + randInt(2, 3, r));
        a = t1 * 10 + randInt(0, 9, r);
        b = t2 * 10 + randInt(0, 9, r);
      } else if (sp.mode === 'close-tens') {
        var ct = randInt(2, 8, r);
        a = ct * 10 + randInt(1, 8, r);
        b = (ct + 1) * 10 + randInt(0, 5, r);
      } else {
        var stT = randInt(2, 9, r);
        var o1 = randInt(0, 7, r);
        var o2 = o1 + randInt(1, Math.min(3, 9 - o1), r);
        a = stT * 10 + o1;
        b = stT * 10 + o2;
      }
      var pair = r() < 0.5 ? [a, b] : [b, a];
      var ans = askMore ? Math.max(a, b) : Math.min(a, b);
      var promptText = askMore ? 'Which number is greater?' : 'Which number is smaller?';
      return {
        stageId: st.id,
        kind: 'compare-100',
        skill: st.skill,
        effort: st.effort,
        askMore: askMore,
        left: pair[0],
        right: pair[1],
        answer: ans,
        choices: pair,
        prompt: promptText,
        tip: 'Look at the tens column first: ' + Math.floor(pair[0] / 10) + ' tens vs ' + Math.floor(pair[1] / 10) + ' tens.',
        id: 'pv-cmp-' + (askMore ? 'gt-' : 'lt-') + pair[0] + '-' + pair[1]
      };
    }

    if (st.kind === 'hundreds') {
      var hh = randInt(1, sp.maxH, r);
      var ht = randInt(0, 9, r);
      var ho = sp.allowOnes ? randInt(0, 9, r) : 0;
      if (ht === 0 && ho === 0) ht = randInt(1, 5, r);
      var hn = hh * 100 + ht * 10 + ho;
      var hcands = [
        hn + 100, hn - 100, hn + 10, hn - 10,
        hh * 100 + ho * 10 + ht,
        ht * 100 + hh * 10 + ho,
        hn + 1, hn - 1
      ].filter(function (v) { return v >= 100 && v <= 999 && v !== hn; });
      return {
        stageId: st.id,
        kind: 'hundreds',
        skill: st.skill,
        effort: st.effort,
        hundreds: hh,
        tens: ht,
        ones: ho,
        answer: hn,
        choices: uniqueChoices(hn, hcands, 4, r),
        prompt: 'What 3-digit number do these blocks make?',
        tip: hh + ' hundred' + (hh === 1 ? '' : 's') + ', ' + ht + ' ten' + (ht === 1 ? '' : 's') + ', and ' + ho + ' one' + (ho === 1 ? '' : 's') + '.',
        id: 'pv-h-' + hn
      };
    }

    if (st.kind === 'bar-whole') {
      var p1, p2;
      if (sp.mode === 'tens') {
        p1 = randInt(1, 5, r) * 10;
        p2 = randInt(1, 4, r) * 10;
      } else if (sp.mode === 'no-bridge') {
        var baseT = randInt(1, 7, r) * 10;
        var u1 = randInt(1, 5, r);
        var u2 = randInt(1, 9 - u1, r);
        p1 = baseT + u1;
        p2 = u2;
      } else {
        p1 = randInt(12, 48, r);
        p2 = randInt(11, Math.min(48, 99 - p1), r);
      }
      var whole = p1 + p2;
      var wcands = [whole + 10, whole - 10, whole + 1, whole - 1, whole + 2, whole - 2, Math.abs(p1 - p2)];
      return {
        stageId: st.id,
        kind: 'bar-whole',
        skill: st.skill,
        effort: st.effort,
        whole: whole,
        partA: p1,
        partB: p2,
        missing: 'whole',
        answer: whole,
        choices: uniqueChoices(whole, wcands, 4, r),
        prompt: 'Find the whole bar.',
        tip: 'Add the two parts together: ' + p1 + ' + ' + p2 + '.',
        id: 'pv-bw-' + p1 + '-' + p2
      };
    }

    // bar-missing
    var mw, known, missingVal;
    if (sp.mode === 'small') {
      mw = randInt(10, 20, r);
      known = randInt(3, mw - 3, r);
    } else if (sp.mode === 'tens') {
      mw = randInt(3, 6, r) * 10;
      known = randInt(1, (mw / 10) - 1, r) * 10;
    } else {
      mw = randInt(30, 95, r);
      known = randInt(10, mw - 8, r);
    }
    missingVal = mw - known;
    var mcands = [missingVal + 10, missingVal - 10, missingVal + 1, missingVal - 1, missingVal + 2, missingVal - 2, mw + known];
    return {
      stageId: st.id,
      kind: 'bar-missing',
      skill: st.skill,
      effort: st.effort,
      whole: mw,
      partA: known,
      partB: missingVal,
      missing: 'partB',
      answer: missingVal,
      choices: uniqueChoices(missingVal, mcands, 4, r),
      prompt: 'Find the missing part.',
      tip: 'Count on from ' + known + ' to ' + mw + ' (or work out ' + mw + ' − ' + known + ').',
      id: 'pv-bm-' + mw + '-' + known
    };
  }

  /* ---------- Crisp SVG Visuals: Base-10 & Singapore Bar Models ---------- */
  function base10SVG(hundreds, tens, ones) {
    var h = Math.max(0, Math.min(9, hundreds | 0));
    var t = Math.max(0, Math.min(9, tens | 0));
    var o = Math.max(0, Math.min(9, ones | 0));
    var parts = [];
    var x = 16;

    // Hundreds flats (slate-indigo 5x5 visual grid representing 100)
    if (h > 0) {
      var hCols = h > 4 ? 3 : Math.min(h, 2);
      var hRows = Math.ceil(h / hCols);
      for (var i = 0; i < h; i++) {
        var col = i % hCols;
        var row = Math.floor(i / hCols);
        var bx = x + col * 58;
        var by = 22 + row * 58;
        parts.push('<g class="pv-hun" transform="translate(' + bx + ',' + by + ')">');
        parts.push('<rect width="50" height="50" rx="6" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>');
        for (var g = 1; g < 5; g++) {
          var p = g * 10;
          parts.push('<line x1="' + p + '" y1="0" x2="' + p + '" y2="50" stroke="#a5b4fc" stroke-width="1"/>');
          parts.push('<line x1="0" y1="' + p + '" x2="50" y2="' + p + '" stroke="#a5b4fc" stroke-width="1"/>');
        }
        parts.push('<text x="25" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#312e81">100</text>');
        parts.push('</g>');
      }
      x += hCols * 58 + 22;
    }

    // Tens rods (emerald vertical bars segmented into 10)
    if (t > 0) {
      for (var ti = 0; ti < t; ti++) {
        var tx = x + ti * 22;
        parts.push('<g class="pv-ten" transform="translate(' + tx + ',22)">');
        parts.push('<rect width="16" height="120" rx="4" fill="#d1fae5" stroke="#0f766e" stroke-width="2"/>');
        for (var s = 1; s < 10; s++) {
          var sy = s * 12;
          parts.push('<line x1="1" y1="' + sy + '" x2="15" y2="' + sy + '" stroke="#6ee7b7" stroke-width="1"/>');
        }
        parts.push('</g>');
      }
      x += t * 22 + 24;
    }

    // Ones cubes (warm amber squares in neat 2-column grid)
    if (o > 0) {
      for (var oi = 0; oi < o; oi++) {
        var oCol = oi % 2;
        var oRow = Math.floor(oi / 2);
        var ox = x + oCol * 24;
        var oy = 122 - oRow * 24;
        parts.push('<rect class="pv-one" x="' + ox + '" y="' + oy + '" width="18" height="18" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>');
      }
      x += 58;
    }

    var width = Math.max(260, x + 12);
    var height = h > 6 ? 210 : 164;
    return '<svg viewBox="0 0 ' + width + ' ' + height + '" class="pv-svg" role="img" aria-label="' +
      (h ? h + ' hundreds, ' : '') + t + ' tens and ' + o + ' ones">' + parts.join('') + '</svg>';
  }

  function barModelSVG(whole, partA, partB, missing, revealed) {
    var W = 440;
    var pad = 20;
    var inner = W - pad * 2;
    var ratioA = whole > 0 ? Math.max(0.24, Math.min(0.76, partA / whole)) : 0.5;
    var wA = Math.round(inner * ratioA);
    var wB = inner - wA;
    var topText = (missing === 'whole' && !revealed) ? '?' : String(whole);
    var aText = String(partA);
    var bText = (missing === 'partB' && !revealed) ? '?' : String(partB);
    var topFill = (missing === 'whole' && !revealed) ? '#fef3c7' : '#e0f2fe';
    var topStroke = (missing === 'whole' && !revealed) ? '#d97706' : '#0284c7';
    var bFill = (missing === 'partB' && !revealed) ? '#fef3c7' : '#dcfce7';
    var bStroke = (missing === 'partB' && !revealed) ? '#d97706' : '#16a34a';

    return '<svg viewBox="0 0 ' + W + ' 164" class="bar-svg" role="img" aria-label="Bar model with whole ' +
      topText + ' and parts ' + aText + ' and ' + bText + '">' +
      // Whole bar on top
      '<rect class="bar-whole" x="' + pad + '" y="16" width="' + inner + '" height="54" rx="12" fill="' + topFill + '" stroke="' + topStroke + '" stroke-width="3"/>' +
      '<text x="' + (W / 2) + '" y="51" text-anchor="middle" font-size="24" font-weight="800" fill="#0f172a">' + topText + '</text>' +
      // Connector tick
      '<line x1="' + pad + '" y1="78" x2="' + (pad + inner) + '" y2="78" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="5 5"/>' +
      // Part A (left)
      '<rect class="bar-a" x="' + pad + '" y="88" width="' + (wA - 3) + '" height="56" rx="12" fill="#ede9fe" stroke="#6366f1" stroke-width="3"/>' +
      '<text x="' + (pad + (wA - 3) / 2) + '" y="124" text-anchor="middle" font-size="22" font-weight="800" fill="#1e1b4b">' + aText + '</text>' +
      // Part B (right)
      '<rect class="bar-b" x="' + (pad + wA + 3) + '" y="88" width="' + (wB - 3) + '" height="56" rx="12" fill="' + bFill + '" stroke="' + bStroke + '" stroke-width="3"/>' +
      '<text x="' + (pad + wA + 3 + (wB - 3) / 2) + '" y="124" text-anchor="middle" font-size="22" font-weight="800" fill="#0f172a">' + bText + '</text>' +
    '</svg>';
  }

  var api = {
    STAGES: STAGES,
    makeItem: makeItem,
    base10SVG: base10SVG,
    barModelSVG: barModelSVG
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PlaceValueData = api;
})(typeof window !== 'undefined' ? window : globalThis);
