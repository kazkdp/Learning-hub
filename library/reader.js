/* The Library's book: opens books/<slug>/ (?book=<slug>) as a hardback with pages that turn.
   The format of a book is in books/LIBRARY-RULES.md; the look is reader.css.

   The book is a row of openings: -1 the closed cover, 0 the title page, 1..N the story, N+1 the end.
   On a wide screen an opening is two pages; on an upright one it is one page. The story can be seen two ways:
     Picture view  one painting across the opening, with the words in its quiet part. Each page says how
                   ("layout" in book.json); the look is picture.css, and small changes for one book are in book-styles/.
     Classic view  picture left (or above), words right (or below). Books without layouts have only this one.
   Nothing speaks or moves until the child asks. Sound is Web Audio only (LIBRARY-RULES §4). */
(function () {
  'use strict';

  var $ = function (q) { return document.querySelector(q); };
  var all = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };
  var esc = Kit.esc;
  var reader = $('#reader'), desk = $('#desk'), bookEl = $('#book');

  var book = null, talk = null, base = '', wordsMap = {}, N = 0;
  var at = -1, one = false, turning = false, pageW = 0, pageH = 0, settledAt = 0;
  var easy = false;          // reading the easier words
  var talking = false;       // upright screens: the end page shows Talk about it
  var finished = false;      // this read-through has been counted
  var listened = {}, tapped = {}, tappedThisRead = {};
  var look = { view: 'picture', letters: 'story', size: 'regular' };   // what he chose under Aa
  var asked = 0, answers = [];   // Talk about it: the question on show, and what has been tapped for each

  /* ---------- Small helpers ---------- */

  function icon(path, fill) {
    return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" ' + (fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"') + '>' + path + '</svg>';
  }
  var BACK = icon('<path d="M15 4 7 12l8 8"/>');
  var NEXT = icon('<path d="M9 4l8 8-8 8"/>');
  var SPEAKER = icon('<path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', true);
  var STOP = icon('<rect x="5" y="5" width="14" height="14" rx="2.5"/>', true);

  var CLASSIC = icon('<path d="M3 5h18v14H3zM12 5v14M15 9h3M15 13h3" stroke-width="2"/>');
  var PICTURE = icon('<path d="M3 5h18v14H3zM3 17l5-5 4 4 4-5 5 6" stroke-width="2"/>');

  function keyOf(raw) { return String(raw || '').toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ''); }
  function url(path) { return base + String(path || '').replace(/^\/+/, ''); }
  function still() {
    return document.documentElement.getAttribute('data-calm') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function ollie(opts) {
    return window.Ollie && Ollie.still ? '<svg class="ollie" viewBox="-60 -118 120 124" aria-hidden="true">' + Ollie.still(opts) + '</svg>' : '';
  }
  function hasEasy() { return book.pages.every(function (p) { return p.easy && p.easy.words; }); }
  /* What page i says: the fuller words, or the easier ones if the book has them and he chose them. */
  function textOf(i) { var p = book.pages[i - 1]; return easy && p.easy ? p.easy : p; }

  /* ---------- What is on each page ---------- */

  var LAYOUTS = ['left', 'right', 'inset', 'inset-right', 'corner-left', 'corner-right', 'centre', 'sky', 'classic'];
  var STYLED = ['how-trains-stay-on-the-track', 'pips-cosy-basket', 'pips-little-red-mitten', 'who-ate-the-cake'];   // books with a file in book-styles/
  function layoutOf(i) { var l = book.pages[i - 1].layout; return LAYOUTS.indexOf(l) < 0 ? 'classic' : l; }
  function hasPictures() { return book.pages.some(function (p, n) { return layoutOf(n + 1) !== 'classic'; }); }
  function inPictures() { return look.view === 'picture' && hasPictures(); }

  function artOf(i) { return '<div class="art"' + (one ? '' : ' style="height:100%"') + '><img src="' + esc(url(book.pages[i - 1].image)) + '" alt=""></div>'; }

  /* Books for beginners put each sentence on its own line. Older ones run on, as in any book, and start a new
     line only where the story does ("br"). In a play each speaker's name ("by") stands at the front of the line. */
  var RULER = '<div class="ruler" aria-hidden="true"></div>', STOPS = /[.!?]["'’”]?$/;
  function linesOf(i, pictures) {      // each line: { from, to (not included), by }
    var words = textOf(i).words, lines = [];
    var short = ['eyfs', 'y1', 'y2'].indexOf(book.band) >= 0 || (easy && !words[0].by);
    words.forEach(function (w, n) {
      var stop = n > 0 && STOPS.test(words[n - 1].t);
      /* Picture view prints the first sentence larger, so it always has a line of its own. */
      if (n === 0 || w.by || w.br || (stop && (short || (pictures && lines.length === 1 && !words[0].by)))) lines.push({ from: n, by: w.by });
      lines[lines.length - 1].to = n + 1;
    });
    return lines;
  }
  function printed(i, lines, lead) {
    return RULER + lines.map(function (line, k) {
      return '<p' + (lead && k === 0 ? ' class="lead"' : '') + '>' + (line.by ? '<b class="who">' + esc(line.by) + '</b> ' : '') +
        textOf(i).words.slice(line.from, line.to).map(function (w, n) {
          return '<button type="button" class="word-btn" data-word-idx="' + (line.from + n) + '" data-word-key="' + esc(keyOf(w.k || w.t)) + '">' + esc(w.t) + '</button> ';
        }).join('') + '</p>';
    }).join('');
  }
  function wordsOf(i) { return printed(i, linesOf(i), false); }

  /* ---------- Picture view: one opening as one painting ---------- */

  var SPRIG = '<div class="sprig" aria-hidden="true"><svg viewBox="0 0 42 24"><path fill="none" d="M1 20Q14 9 40 12"/><path d="M10 15Q7 9 1 9Q2 15 10 15M19 12Q16 3 10 3Q11 11 19 12M28 12Q32 4 40 4Q36 11 28 12M23 12Q16 13 14 22Q20 20 23 12M29 12Q35 20 41 18Q37 12 29 12"/></svg></div>';

  /* Words on both sides of the picture: where the left side stops. The two sides come out about even, but an
     opening question stands alone. One sentence is shared at a comma; with none, it can't be shared (null). */
  function share(i) {
    var words = textOf(i).words, lines = linesOf(i, true), n = lines.length;
    var length = function (l) { return words.slice(l.from, l.to).reduce(function (sum, w) { return sum + w.t.length + 1; }, 0); };
    if (n === 1) {
      for (var c = 1; c < words.length; c++) {
        if (/,$/.test(words[c - 1].t)) return [[{ from: 0, to: c, by: lines[0].by }], [{ from: c, to: words.length }]];
      }
      return null;
    }
    var cut = 1, best = Infinity;
    for (var k = 1; k < n && !/\?["'’”]?$/.test(words[lines[0].to - 1].t); k++) {
      var left = lines.slice(0, k).reduce(function (sum, l, j) { return sum + length(l) * (j ? 1 : 1.22); }, 0);
      var right = lines.slice(k).reduce(function (sum, l) { return sum + length(l); }, 0);
      if (Math.abs(left - right) < best) { best = Math.abs(left - right); cut = k; }
    }
    return [lines.slice(0, cut), lines.slice(cut)];
  }

  function spread(i, layout, copy) {
    var lines = linesOf(i, true), words = textOf(i).words;
    var lead = look.letters === 'story' && layout !== 'classic' && !lines[0].by && lines[0].to <= 16;
    var sides = !one && (layout === 'centre' || layout === 'sky') ? share(i) : null;
    var beside = !one && /^(left|right|inset|inset-right)$/.test(layout);
    return '<div class="spread" data-page="' + i + '" data-layout="' + layout + '" data-format="' + (one ? 'upright' : 'wide') + '"' + (copy ? ' inert aria-hidden="true"' : '') + '>' +
      '<img class="scene" src="' + esc(url(book.pages[i - 1].image)) + '" alt="" draggable="false">' +
      (sides ? '<div class="copy a">' + printed(i, sides[0], lead) + '</div><div class="copy b">' + printed(i, sides[1], false) + '</div>'
        : '<div class="copy">' + (beside ? SPRIG : '') + printed(i, lines, lead) + '</div>') +
      (beside ? '<span class="folio" aria-hidden="true">' + i + '</span>' : '') +
      (one ? '<div class="foot"><span>Page ' + i + ' of ' + N + '</span></div>' : '') + '</div>';
  }

  /* Works out how every page of the book is set: which layout, and how big its words are.
     A layout with too little room for the words gives way to a simpler one, and at last to picture beside words,
     before the words get smaller than comfortable. One size serves the whole book; the layouts with little room
     (words above or either side of the picture) may be a touch smaller, never larger. */
  var plans = {};
  function settings() { return [one, easy, Math.round(pageW), Math.round(pageH), look.view, look.letters, look.size, document.documentElement.getAttribute('data-spacious')].join('|'); }
  function plan() {
    var key = settings();
    if (plans[key]) return plans[key];
    var wide = pageW * 2, big = look.size === 'larger' ? 1.22 : 1;
    var target = big * (one ? Math.min(34, pageW * .064, pageH * .042) : Math.min(36, Math.max(16, wide * .026))), floor = Math.max(14, target * .8);
    var probe = document.createElement('div');
    probe.className = 'probe';
    bookEl.appendChild(probe);

    function fits() {
      return all('.probe .copy').every(function (box) {
        var room = box.getBoundingClientRect(), ps = box.querySelectorAll('p');
        var top = (box.querySelector('.sprig') || ps[0]).getBoundingClientRect().top;
        return ps[ps.length - 1].getBoundingClientRect().bottom - top <= room.height + 1 &&
          Array.prototype.every.call(box.querySelectorAll('.word-btn'), function (w) { return w.offsetWidth <= room.width + 1; });
      });
    }
    function sizeFor(i, layout) {
      probe.innerHTML = spread(i, layout, true);
      var size = target, box = probe.firstChild;
      box.style.setProperty('--size', size + 'px');
      while (size > 13 && !fits()) box.style.setProperty('--size', (size -= .5) + 'px');
      return size;
    }
    var pages = book.pages.map(function (p, n) {
      var i = n + 1, want = layoutOf(i), tries = [want], best = null;
      if (!one) {
        if ((want === 'centre' || want === 'sky') && !share(i)) tries = [];
        if (want !== 'classic') tries.push(/left$/.test(want) || want === 'inset' ? 'left' : 'right', 'classic');
      }
      tries.some(function (layout) {
        var size = sizeFor(i, layout);
        if (!best || size > best.size) best = { layout: layout, size: size };
        return size >= floor;
      });
      return best;
    });
    probe.remove();
    var tight = function (p) { return !one && /^(centre|sky|corner)/.test(p.layout) ? .87 : 1; };
    var all_ = pages.reduce(function (min, p) { return Math.min(min, p.size / tight(p)); }, target);
    pages.forEach(function (p) { p.size = Math.min(p.size, all_); });
    return (plans[key] = pages);
  }

  function footOf(i) {
    return '<div class="foot"><span>Page ' + i + ' of ' + N + '</span></div>';
  }

  function coverFace() { return ['cover', '<h1>' + esc(book.title) + '</h1><img src="' + esc(url('cover.webp')) + '" alt="">']; }

  function titleFace() {
    return ['sheet', '<h1>' + esc(book.title) + '</h1><img class="plate" src="' + esc(url('cover.webp')) + '" alt="">' +
      (hasEasy() ? '<div class="pick" role="group" aria-label="Which words?">' +
        '<button type="button" data-easy="1" aria-pressed="' + easy + '">Fewer words</button>' +
        '<button type="button" data-easy="" aria-pressed="' + !easy + '">More words</button></div>' : '') +
      '<button type="button" class="big" data-do="next">Start reading</button>'];
  }

  function endFace() {
    if (talking) return talkFace();
    return ['sheet', ollie({ eyes: 'happy', mouth: 'open', wings: 'up' }) + '<h1>The End</h1><p>You read all ' + N + ' pages.</p>' +
      '<div class="row">' + (one && talk ? '<button type="button" class="big quiet" data-do="talk">Talk about it</button>' : '') +
      '<button type="button" class="big quiet" data-do="again">Read it again</button>' +
      '<a class="big" href="index.html">Back to the shelf</a></div>'];
  }

  /* Talk about it: optional and never scored. Question 1 puts three pictures in order; the others have three
     answers to tap. One question shows at a time, and every one has its own place to answer. */
  function mixed(list) {      // never in the right order, and not the same way in every book
    var n = 0, ways = [[1, 2, 0], [2, 0, 1], [1, 0, 2], [0, 2, 1], [2, 1, 0]];
    for (var i = 0; i < book.id.length; i++) n = (n * 31 + book.id.charCodeAt(i)) % 9973;
    return ways[n % ways.length].map(function (k) { return list[k]; });
  }
  function picture(n) { return '<img src="' + esc(url(book.pages[n - 1].image)) + '" alt="Picture from page ' + n + '">'; }
  function isDone(k) {
    var a = answers[k];
    return !!a && (k === 0 ? a.picked.length === talk.order.length : a.picked.indexOf(talk.questions[k - 1].right) >= 0);
  }

  function talkFace() {
    var total = talk.questions.length + 1, now = answers[asked] = answers[asked] || { picked: [], miss: false };
    var done = isDone(asked), ask, hint, body, tabs = '';
    for (var k = 0; k < total; k++) {
      tabs += '<button type="button" data-ask="' + k + '" aria-label="Question ' + (k + 1) + (isDone(k) ? ', done' : '') + '" aria-pressed="' + (k === asked) + '">' + (isDone(k) ? '✓' : k + 1) + '</button>';
    }
    if (asked === 0) {
      ask = 'Which picture came first in the book? Tap them in order.';
      hint = done ? 'Yes, that is the story!' : now.miss ? 'Have another look. Which one comes next?' : '';
      body = '<div class="order">' + mixed(talk.order).map(function (n) {
        var place = now.picked.indexOf(n);
        return '<button type="button" data-order="' + n + '">' + picture(n) + (place < 0 ? '' : '<b>' + (place + 1) + '</b>') + '</button>';
      }).join('') + '</div>';
    } else {
      var q = talk.questions[asked - 1], pictures = typeof q.choices[0] === 'number';
      ask = q.ask;
      hint = done ? 'Yes, that is right!' : now.miss ? 'Not that one. Try another.' : '';
      body = '<div class="' + (pictures ? 'order' : 'choices') + '">' + q.choices.map(function (c, n) {
        var right = done && n === q.right, out = !right && (done || now.picked.indexOf(n) >= 0);
        return '<button type="button" data-choice="' + n + '"' + (right ? ' class="right"' : out ? ' class="out" disabled' : '') + '>' +
          (pictures ? picture(c) : esc(c)) + (right ? '<b>✓</b>' : '') + '</button>';
      }).join('') + '</div>';
    }
    return ['sheet talk', '<h2>Talk about it</h2><div class="asks" role="group" aria-label="Questions">' + tabs + '</div>' +
      '<div class="question"><button type="button" class="hear" aria-label="Read the question to me">' + SPEAKER + '</button><p>' + esc(ask) + '</p></div>' + body +
      '<p class="hint" role="status">' + hint + '</p>' +
      '<div class="row">' + (one ? '<button type="button" class="big quiet" data-do="untalk">Back</button>' : '') +
      (done && asked < total - 1 ? '<button type="button" class="big" data-ask="' + (asked + 1) + '">Next question</button>' : '') + '</div>'];
  }

  function hearQuestion() {
    hush();
    var q = talk.questions[asked - 1];
    play(q ? url(q.audio) : 'audio/order.mp3', $('.question p').textContent, null, function () {});
  }

  var LINING = ['lining', ''];
  function half(n, side) { return ['painted ' + side, spread(n, plan()[n - 1].layout, true)]; }      // while a page turns
  function leftOf(n) { return n >= 1 && n <= N && inPictures() ? half(n, 'half-l') : n >= 1 && n <= N ? ['art', '<img src="' + esc(url(book.pages[n - 1].image)) + '" alt="">'] : n > N && talk ? talkFace() : LINING; }
  function rightOf(n) {
    if (n < 0) return coverFace();
    if (n === 0) return titleFace();
    if (n > N) return endFace();
    if (inPictures()) return one ? ['painted', spread(n, plan()[n - 1].layout, false)] : half(n, 'half-r');
    if (one) return ['both', artOf(n) + '<div class="words">' + wordsOf(n) + '</div>' + footOf(n)];
    return ['words', wordsOf(n) + footOf(n)];
  }
  function face(f, side, extra) {
    return '<div class="pg pg-' + side + ' ' + f[0] + ' ' + (extra || '') + '" style="width:' + pageW + 'px">' + f[1] + (extra !== undefined ? '<i class="shade"></i>' : '') + '</div>';
  }
  var SHELL = '<div class="board"></div><div class="edge edge-l"></div><div class="edge edge-r"></div>';

  /* ---------- Drawing the book ---------- */

  function measure() {
    one = innerWidth < innerHeight * 1.12 || innerWidth < 700;
    reader.classList.toggle('upright', one);
    reader.classList.toggle('low', !one && innerHeight < 520);      // a phone on its side: buttons at the sides
    reader.dataset.view = inPictures() ? 'picture' : 'classic';
    var d = desk.getBoundingClientRect(), wide = d.width - (reader.classList.contains('low') ? 168 : 48);
    if (one) {
      pageW = Math.min(d.width - 40, (d.height - 34) * .86);
      pageH = Math.min(d.height - 34, pageW * 2.05);
    } else if (inPictures()) {
      pageH = Math.min(d.height - (d.height < 400 ? 24 : 34), wide / 1.86);
      pageW = pageH * .93;
    } else {
      /* Wide pages on a laptop; on an iPad held sideways they grow taller, so the words can stay big. */
      pageW = Math.min((d.height - 40) * 1.17, wide / 2);
      pageH = Math.min(d.height - 40, pageW * 1.22);
    }
  }

  /* One text size for the whole book: the largest that fits its fullest page. */
  var sizes = {};
  function textSize() {
    var key = settings();
    if (sizes[key]) return sizes[key];
    var box = document.createElement('div');
    box.className = one ? 'one' : '';
    box.style.cssText = 'position:absolute;visibility:hidden;width:' + pageW + 'px;height:' + pageH + 'px;--p:' + pageW / 100 + 'px';
    desk.appendChild(box);
    var size = (one ? Math.min(32, pageW * .066) : pageW * .054) * (look.size === 'larger' ? 1.22 : 1);
    for (var i = 1; i <= N; i++) {
      box.innerHTML = face(one ? ['both', '<div class="art"></div><div class="words">' + wordsOf(i) + '</div>'] : ['words', wordsOf(i)], 'r');
      var words = box.querySelector('.words');
      words.style.fontSize = size + 'px';
      while (words.scrollHeight > words.clientHeight + 1 && size > 13) words.style.fontSize = (size -= .5) + 'px';
    }
    box.remove();
    return (sizes[key] = size);
  }

  function dress(opening) {
    all('#book .spread').forEach(function (s) { s.style.setProperty('--size', plan()[s.dataset.page - 1].size + 'px'); });
    all('#book .words').forEach(function (w) { w.style.fontSize = textSize() + 'px'; });
    thickness(opening);
  }
  function thickness(opening) {
    var l = $('.edge-l'), r = $('.edge-r');
    if (!l) return;
    var k = Math.max(0, Math.min(N, opening)) / N;
    l.style.width = one ? '0' : 2 + 7 * k + 'px';
    r.style.width = 9 - 7 * k + 'px';
  }

  function draw() {
    measure();
    var shut = at === -1, story = at >= 1 && at <= N;
    bookEl.className = 'cloth-' + (book.cloth || 'sage') + (one ? ' one' : '') + (shut ? ' shut' : '') + (pageH > pageW ? ' tall' : '');
    bookEl.style.cssText = '--p:' + pageW / 100 + 'px;width:' + (one ? pageW : pageW * 2) + 'px;height:' + pageH + 'px;' + (shut && !one ? 'transform:translateX(' + -pageW / 2 + 'px)' : '');
    bookEl.dataset.view = reader.dataset.view;
    bookEl.dataset.letters = look.letters;
    bookEl.innerHTML = (shut ? '' : SHELL) + (story && !one && inPictures() ? face(['painted open', spread(at, plan()[at - 1].layout, false)], 'l') : (one || shut ? '' : face(leftOf(at), 'l')) + face(rightOf(at), 'r'));
    dress(at);
    buttons();
    ruler($('#book .word-btn'));
  }

  function buttons() {
    var story = at >= 1 && at <= N;
    $('#bar .prev').classList.toggle('off', at < 0);
    $('#bar .next').classList.toggle('off', at > N);
    $('#bar .say').classList.toggle('off', !story);
    $('#bar .where').textContent = story ? 'Page ' + at + ' of ' + N : '';
    $('#bar .aa').classList.toggle('off', at < 0 || at > N);
    $('#bar .view').classList.toggle('off', !story || !hasPictures());
    $('#bar .view').innerHTML = (inPictures() ? CLASSIC : PICTURE) + '<span>' + (inPictures() ? 'Classic view' : 'Picture view') + '</span>';
    label(false);
    [at + 1, at + 2].forEach(function (n) { if (n >= 1 && n <= N) new Image().src = url(book.pages[n - 1].image); });
  }

  function turn(by) {
    var to = at + by;
    if (!book || turning || to < -1 || to > N + 1 || Date.now() - settledAt < 250) return;
    hush();
    if (by > 0 && to <= N) save(false);
    if (still()) return arrive(to);

    turning = true;
    var fwd = by > 0, early = Math.min(at, to), late = Math.max(at, to);   // the two openings either side of the leaf
    if (late > N) { talking = false; }
    bookEl.classList.remove('shut');
    bookEl.style.transform = early === -1 && !fwd && !one ? 'translateX(' + -pageW / 2 + 'px)' : '';
    bookEl.innerHTML = (early === -1 ? '' : SHELL) + (one || early === -1 ? '' : face(leftOf(early), 'l')) + face(rightOf(late), 'r') +
      '<div class="leaf" style="width:' + pageW + 'px">' + face(rightOf(early), 'r', '') + face(one ? LINING : leftOf(late), 'l', 'back') + '</div>';
    dress(at);
    requestAnimationFrame(function () { thickness(to); });

    var how = { duration: early === -1 ? 1100 : 900, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both', direction: fwd ? 'normal' : 'reverse' };
    var leaf = $('.leaf'), move = leaf.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(-180deg)' }], how);
    if (one) leaf.animate([{ opacity: 1 }, { opacity: 1, offset: .45 }, { opacity: 0, offset: .6 }, { opacity: 0 }], how);
    all('.shade').forEach(function (s) { s.animate([{ opacity: 0 }, { opacity: .2 }, { opacity: 0 }], how); });
    move.onfinish = function () { turning = false; arrive(to); };
  }

  function arrive(to) {
    at = to;
    settledAt = Date.now();
    if (at > N) finish();
    if (at === 0) { finished = false; listened = {}; tappedThisRead = {}; asked = 0; answers = []; talking = false; }
    draw();
  }

  /* ---------- Sound ---------- */

  var ctx = null, source = null, frame = 0, token = 0, reading = false, lastTap = -1, clips = {};

  function clip(path) {
    if (!clips[path]) {
      clips[path] = fetch(path).then(function (r) {
        if (!r.ok) throw new Error('Audio HTTP ' + r.status);
        return r.arrayBuffer();
      }).then(function (data) {
        return new Promise(function (ok, no) { ctx.decodeAudioData(data, ok, no); });
      });
      clips[path].catch(function () { delete clips[path]; });
    }
    return clips[path];
  }

  function label(on) {
    all('.say').forEach(function (b) { b.innerHTML = on ? STOP + '<span>Stop</span>' : SPEAKER + '<span>Read it to me</span>'; b.setAttribute('aria-label', on ? 'Stop' : 'Read it to me'); b.setAttribute('aria-pressed', on); });
  }
  function light(idx) {
    all('#book .word-btn').forEach(function (w, n) {
      w.classList.toggle('is-active', n === idx);
      w.classList.toggle('is-spoken', reading && n < idx);
      if (n === idx) ruler(w);
    });
  }
  function ruler(word) {
    if (!word) return;
    var bar = word.closest('.words, .copy').querySelector('.ruler');      // the ruler follows the word to its side of the page
    all('#book .ruler').forEach(function (b) { if (b !== bar) b.classList.remove('is-on'); });
    var top = word.getBoundingClientRect(), box = bar.parentNode.getBoundingClientRect();
    bar.style.top = top.top - box.top - 3 + 'px';
    bar.style.height = top.height + 6 + 'px';
    bar.classList.add('is-on');
  }
  function noPill() {
    var pill = $('.phonics-pill');
    if (pill) pill.remove();
    all('.is-help').forEach(function (w) { w.classList.remove('is-help'); });
  }
  function hush() {
    token++;
    reading = false;
    lastTap = -1;
    cancelAnimationFrame(frame);
    if (source) { source.onended = null; try { source.stop(); } catch (e) {} source = null; }
    try { if (Kit.stopSpeaking) Kit.stopSpeaking(); } catch (e) {}
    noPill();
    light(-1);
    label(false);
  }

  /* Plays a clip at the Sensory Profile's speed; if it can't, the hub's fallback voice says the words. */
  function play(path, words, onTime, onEnd) {
    var mine = token, rate = 1;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    try { rate = Kit.sensory().voiceRate; } catch (e) {}
    if (!ctx && Ctx) ctx = new Ctx();
    var over = function () { if (mine === token) { cancelAnimationFrame(frame); onEnd(); } };
    var spoken = function () { if (mine === token) Kit.playVoice(words, { preferAudio: false, onend: over }); };
    if (!ctx || !path) return spoken();
    Promise.resolve(ctx.state === 'suspended' ? ctx.resume() : null).then(function () { return clip(path); }).then(function (sound) {
      if (mine !== token) return;
      source = ctx.createBufferSource();
      source.buffer = sound;
      source.playbackRate.value = rate;
      source.connect(ctx.destination);
      source.onended = over;
      source.start(0);
      if (!onTime) return;
      var from = ctx.currentTime;
      (function tick() {
        if (mine !== token) return;
        onTime((ctx.currentTime - from) * 1000 * rate);
        frame = requestAnimationFrame(tick);
      })();
    }).catch(spoken);
  }

  function readPage() {
    if (reading) return hush();
    hush();
    var page = textOf(at);
    reading = true;
    listened[at] = true;
    label(true);
    play(page.audio && url(page.audio), page.text, function (ms) {
      var now = -1;
      for (var i = 0; i < page.words.length && page.words[i].s <= ms; i++) now = i;
      light(now);
    }, hush);
  }

  function tapWord(btn) {
    var idx = +btn.dataset.wordIdx, key = btn.dataset.wordKey, entry = wordsMap[key], second = lastTap === idx;
    var plain = btn.textContent.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '');
    hush();
    lastTap = idx;
    light(idx);
    if (key) { tapped[key] = (tapped[key] || 0) + 1; tappedThisRead[key] = 1; }
    if (second) {
      btn.classList.add('is-help');
      var pill = document.createElement('div'), r = btn.getBoundingClientRect();
      pill.className = 'phonics-pill';
      pill.textContent = (entry && entry.phonics && entry.phonics.length ? entry.phonics : [plain.toLowerCase()]).join(' · ');
      document.body.appendChild(pill);
      var half = pill.offsetWidth / 2 + 8;
      pill.style.left = Math.max(half, Math.min(innerWidth - half, r.left + r.width / 2)) + 'px';
      var under = r.top < pill.offsetHeight + 10;
      pill.classList.toggle('under', under);
      pill.style.top = (under ? r.bottom + 4 : r.top - 4) + 'px';
    }
    play(entry && entry.audio ? '../' + entry.audio.replace(/^\/+/, '') : '', plain, null, function () {
      all('#book .is-active').forEach(function (w) { w.classList.remove('is-active'); });
    });
  }

  /* ---------- Saving (the grown-ups' record; the child never sees it) ---------- */

  function saved() {
    var d = null;
    try { d = Stars.load(); } catch (e) {}
    return d && typeof d === 'object' ? d : {};
  }

  function save(readToEnd) {
    if (!readToEnd && !Object.keys(tapped).length) return;
    var data = saved(), books = Object.assign({}, data.booksRead), tricky = Object.assign({}, data.trickyWords);
    Object.keys(tapped).forEach(function (k) {
      var was = tricky[k] || {};
      tricky[k] = { count: (Number(was.count) || 0) + tapped[k], lastAt: today(), band: was.band || book.band };
    });
    tapped = {};
    if (readToEnd) {
      var mode = Object.keys(listened).length >= Math.ceil(N / 2) ? 'listen' : 'self';
      var was = books[book.id] || {}, modes = was.modes || {};
      books[book.id] = {
        title: String(book.title).slice(0, 80), band: book.band, reads: (Number(was.reads) || 0) + 1, lastAt: today(), lastMode: mode,
        modes: { self: (Number(modes.self) || 0) + (mode === 'self' ? 1 : 0), listen: (Number(modes.listen) || 0) + (mode === 'listen' ? 1 : 0) }
      };
    }
    var count = Object.keys(books).length;
    write({ booksRead: books, trickyWords: tricky, level: count, label: count + (count === 1 ? ' book read' : ' books read') });
  }
  function write(change) {
    try { Stars.save(Object.assign({ booksRead: {}, trickyWords: {}, level: 0, label: '0 books read' }, saved(), change, { kind: 'library' })); } catch (e) {}
  }

  function finish() {
    if (finished) return;
    finished = true;
    save(true);
    /* More than about 1 word in 10 needed help: next time this kind of book opens at the easier words. */
    if (hasEasy() && !easy) {
      var different = {};
      book.pages.forEach(function (p) { p.words.forEach(function (w) { different[w.k] = 1; }); });
      if (Object.keys(tappedThisRead).length > Object.keys(different).length / 10) write({ easyWords: true });
    }
    try { Stars.done({ kind: 'story', storyId: book.id, tried: N, fullSitting: true }); } catch (e) {}
  }

  /* ---------- Aa: how the book looks ---------- */

  function choice(name, title, options) {      // options: [value, words]
    var now = name === 'words' ? (easy ? 'fewer' : 'more') : look[name];
    return '<div class="pick-row"><span id="pick-' + name + '">' + title + '</span><div class="pick" role="group" aria-labelledby="pick-' + name + '">' + options.map(function (o) {
      return '<button type="button" data-pick="' + name + '" data-value="' + o[0] + '" aria-pressed="' + (now === o[0]) + '">' + o[1] + '</button>';
    }).join('') + '</div></div>';
  }
  function fillLooks() {
    $('#looks .picks').innerHTML =
      (hasPictures() ? choice('view', 'Pages', [['picture', 'Picture view'], ['classic', 'Classic view']]) : '') +
      (inPictures() ? choice('letters', 'Letters', [['story', '<span class="story">Storybook</span>'], ['andika', 'Andika']]) : '') +
      choice('size', 'Size', [['regular', 'Regular'], ['larger', 'Larger']]) +
      (hasEasy() ? choice('words', 'Story', [['fewer', 'Fewer words'], ['more', 'More words']]) : '');
  }
  function pick(name, value) {      // the same page stays open, and nothing is counted again
    hush();
    if (name === 'words') { easy = value === 'fewer'; write({ easyWords: easy }); }
    else { look[name] = value; write({ bookLook: look }); }
    draw();
  }
  $('#looks').addEventListener('click', function (e) {
    var b = e.target.closest('[data-pick]');
    if (b) {
      pick(b.dataset.pick, b.dataset.value);
      fillLooks();
      $('#looks [data-pick="' + b.dataset.pick + '"][data-value="' + b.dataset.value + '"]').focus();
    } else if (e.target === this || e.target.closest('.done')) this.close();
  });

  /* ---------- Taps, keys and swipes ---------- */

  reader.addEventListener('click', function (e) {
    var hit = function (q) { return e.target.closest(q); }, el;
    if (!book || turning) return;
    if (hit('.next') || hit('[data-do="next"]') || hit('.shut')) return turn(1);
    if (hit('.prev')) return turn(-1);
    if (hit('.say')) return readPage();
    if (hit('.view')) return pick('view', inPictures() ? 'classic' : 'picture');
    if (hit('.aa')) { hush(); fillLooks(); return $('#looks').showModal(); }
    if ((el = hit('.word-btn'))) return tapWord(el);
    if ((el = hit('[data-easy]'))) { easy = !!el.dataset.easy; write({ easyWords: easy }); return draw(); }
    if (hit('[data-do="again"]')) return arrive(0);
    if (hit('[data-do="talk"]')) { talking = true; return draw(); }
    if (hit('[data-do="untalk"]')) { talking = false; return draw(); }
    if (hit('.hear')) return hearQuestion();
    if ((el = hit('[data-ask]'))) { hush(); asked = +el.dataset.ask; return draw(); }
    if ((el = hit('[data-order]'))) {
      var n = +el.dataset.order, a = answers[0];
      if (a.picked.indexOf(n) >= 0) return;
      a.miss = n !== talk.order[a.picked.length];
      if (!a.miss) a.picked.push(n);
      return draw();
    }
    if ((el = hit('[data-choice]')) && !isDone(asked)) {
      var choice = +el.dataset.choice;
      answers[asked].picked.push(choice);
      answers[asked].miss = choice !== talk.questions[asked - 1].right;
      draw();
    }
  });
  reader.addEventListener('focusin', function (e) { if (e.target.classList.contains('word-btn')) ruler(e.target); });
  document.addEventListener('keydown', function (e) {
    if (!book || e.altKey || e.ctrlKey || e.metaKey || $('#looks').open) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1); }
  });
  var touchX = null;
  desk.addEventListener('touchstart', function (e) { touchX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  desk.addEventListener('touchend', function (e) {
    var moved = touchX === null ? 0 : e.changedTouches[0].clientX - touchX;
    if (Math.abs(moved) > 60) turn(moved < 0 ? 1 : -1);
  });
  window.addEventListener('resize', function () { if (book && !turning) { hush(); draw(); } });
  window.addEventListener('pagehide', function () { if (book) { hush(); save(false); } });

  /* ---------- Opening the book ---------- */

  function message(title, text) {
    desk.innerHTML = '<section class="sheet message">' + ollie({ eyes: 'happy', mouth: 'smile', wings: 'down' }) +
      '<h2>' + esc(title) + '</h2><p>' + esc(text) + '</p><a class="big" href="index.html">Back to the shelf</a></section>';
  }

  all('.prev').forEach(function (b) { b.innerHTML = BACK; });
  all('.next').forEach(function (b) { b.innerHTML = NEXT; });

  var slug = String(new URLSearchParams(location.search).get('book') || '');
  if (!/^[a-z0-9-]+$/.test(slug)) return message('Pick a book from the shelf', 'Choose any book in the Library to start reading.');
  base = '../books/' + slug + '/';
  function json(path) { return fetch(path, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(path); return r.json(); }); }

  /* A book's own small changes. Without the file, or if it won't load, the shared look is complete. */
  function ownStyle() {
    if (STYLED.indexOf(slug) < 0) return null;
    return new Promise(function (ok) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'book-styles/' + slug + '.css?v=1';
      link.onload = link.onerror = ok;
      setTimeout(ok, 1500);
      document.head.appendChild(link);
    });
  }
  function letters() {
    if (!document.fonts) return null;
    var wanted = ['400 20px Andika', '700 20px Andika', '475 20px Literata'].map(function (f) { return document.fonts.load(f); });
    return Promise.race([Promise.all(wanted), new Promise(function (ok) { setTimeout(ok, 1500); })]).catch(function () {});
  }
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', function () {      // letters that came late have other widths: set the pages again
      if (book && !turning && !reading) { plans = {}; sizes = {}; draw(); }
    });
  }

  Promise.all([
    json(base + 'book.json'),
    json('../books/_words/words-map.json').catch(function () { return {}; }),
    json(base + 'talk.json').catch(function () { return null; }),
    letters(),
    ownStyle()
  ]).then(function (got) {
    if (!got[0].pages || !got[0].pages.length) throw new Error('empty book');
    book = got[0];
    wordsMap = got[1];
    talk = got[2];
    N = book.pages.length;
    bookEl.dataset.book = book.id;
    easy = hasEasy() && !!saved().easyWords;
    look = Object.assign(look, saved().bookLook);
    $('#barTitle').textContent = book.title;
    document.title = book.title + ' – Learning Hub';
    draw();
  }).catch(function () {
    book = null;
    message('That book is not on the shelf', 'Go back to the Library and choose another one.');
  });
})();
