/* The Library's book: opens books/<slug>/ (?book=<slug>) as a hardback with pages that turn.
   The format of a book is in books/LIBRARY-RULES.md; the look is reader.css.

   The book is a row of openings: -1 the closed cover, 0 the title page, 1..N the story, N+1 the end.
   On a wide screen an opening is two pages (picture left, words right); on an upright one it is one page.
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
  var asked = 0, answers = [];   // Talk about it: the question on show, and what has been tapped for each

  /* ---------- Small helpers ---------- */

  function icon(path, fill) {
    return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" ' + (fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"') + '>' + path + '</svg>';
  }
  var BACK = icon('<path d="M15 4 7 12l8 8"/>');
  var NEXT = icon('<path d="M9 4l8 8-8 8"/>');
  var SPEAKER = icon('<path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', true);
  var STOP = icon('<rect x="5" y="5" width="14" height="14" rx="2.5"/>', true);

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

  function artOf(i) { return '<div class="art"' + (one ? '' : ' style="height:100%"') + '><img src="' + esc(url(book.pages[i - 1].image)) + '" alt=""></div>'; }

  /* Books for beginners put each sentence on its own line. Older ones run on, as in any book, and start a new
     line only where the story does ("br"). In a play each speaker's name ("by") stands at the front of the line. */
  function wordsOf(i) {
    var words = textOf(i).words, out = '';
    var short = ['eyfs', 'y1', 'y2'].indexOf(book.band) >= 0 || (easy && !words[0].by);
    words.forEach(function (w, n) {
      var line = n === 0 || w.by || w.br || (short && /[.!?]["'’”]?$/.test(words[n - 1].t));
      if (line) out += (n ? '</p>' : '') + '<p>' + (w.by ? '<b class="who">' + esc(w.by) + '</b> ' : '');
      out += '<button type="button" class="word-btn" data-word-idx="' + n + '" data-word-key="' + esc(keyOf(w.k || w.t)) + '">' + esc(w.t) + '</button> ';
    });
    return '<div class="ruler" aria-hidden="true"></div>' + out + '</p>';
  }

  function footOf(i) {
    return '<div class="foot"><span>Page ' + i + ' of ' + N + '</span><button type="button" class="say">' + SPEAKER + 'Read it to me</button></div>';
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
  function leftOf(n) { return n >= 1 && n <= N ? ['art', '<img src="' + esc(url(book.pages[n - 1].image)) + '" alt="">'] : n > N && talk ? talkFace() : LINING; }
  function rightOf(n) {
    if (n < 0) return coverFace();
    if (n === 0) return titleFace();
    if (n > N) return endFace();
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
    var d = desk.getBoundingClientRect();
    if (one) {
      pageW = Math.min(d.width - 40, (d.height - 34) * .86);
      pageH = Math.min(d.height - 34, pageW * 2.05);
    } else {
      /* Wide pages on a laptop; on an iPad held sideways they grow taller, so the words can stay big. */
      pageW = Math.min((d.height - 40) * 1.17, (d.width - (d.width < 1100 ? 156 : 172)) / 2);
      pageH = Math.min(d.height - 40, pageW * 1.22);
    }
  }

  /* One text size for the whole book: the largest that fits its fullest page. */
  var sizes = {};
  function textSize() {
    var key = [one, easy, Math.round(pageW), Math.round(pageH), document.documentElement.getAttribute('data-spacious')].join('|');
    if (sizes[key]) return sizes[key];
    var box = document.createElement('div');
    box.className = one ? 'one' : '';
    box.style.cssText = 'position:absolute;visibility:hidden;width:' + pageW + 'px;height:' + pageH + 'px;--p:' + pageW / 100 + 'px';
    desk.appendChild(box);
    var size = one ? Math.min(32, pageW * .066) : pageW * .054;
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
    var shut = at === -1;
    bookEl.className = 'cloth-' + (book.cloth || 'sage') + (one ? ' one' : '') + (shut ? ' shut' : '') + (pageH > pageW ? ' tall' : '');
    bookEl.style.cssText = '--p:' + pageW / 100 + 'px;width:' + (one ? pageW : pageW * 2) + 'px;height:' + pageH + 'px;' + (shut && !one ? 'transform:translateX(' + -pageW / 2 + 'px)' : '');
    bookEl.innerHTML = (shut ? '' : SHELL) + (one || shut ? '' : face(leftOf(at), 'l')) + face(rightOf(at), 'r');
    dress(at);
    buttons();
    ruler($('#book .word-btn'));
  }

  function buttons() {
    var story = at >= 1 && at <= N;
    $('.nav.prev').hidden = at < 0;
    $('.nav.next').hidden = at > N;
    $('#bar .prev').classList.toggle('off', at < 0);
    $('#bar .next').classList.toggle('off', at > N);
    $('#bar .say').classList.toggle('off', !story);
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
    all('.say').forEach(function (b) { b.innerHTML = on ? STOP + 'Stop' : SPEAKER + 'Read it to me'; b.setAttribute('aria-pressed', on); });
  }
  function light(idx) {
    all('#book .word-btn').forEach(function (w, n) {
      w.classList.toggle('is-active', n === idx);
      w.classList.toggle('is-spoken', reading && n < idx);
      if (n === idx) ruler(w);
    });
  }
  function ruler(word) {
    var bar = $('#book .ruler');
    if (!bar || !word) return;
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
      pill.style.top = r.top - 4 + 'px';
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

  /* ---------- Taps, keys and swipes ---------- */

  reader.addEventListener('click', function (e) {
    var hit = function (q) { return e.target.closest(q); }, el;
    if (!book || turning) return;
    if (hit('.next') || hit('[data-do="next"]') || hit('.shut')) return turn(1);
    if (hit('.prev')) return turn(-1);
    if (hit('.say')) return readPage();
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
    if (!book || e.altKey || e.ctrlKey || e.metaKey) return;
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

  Promise.all([
    json(base + 'book.json'),
    json('../books/_words/words-map.json').catch(function () { return {}; }),
    json(base + 'talk.json').catch(function () { return null; }),
    document.fonts ? Promise.race([Promise.all([document.fonts.load('400 20px Andika'), document.fonts.load('700 20px Andika')]), new Promise(function (ok) { setTimeout(ok, 1500); })]).catch(function () {}) : null
  ]).then(function (got) {
    if (!got[0].pages || !got[0].pages.length) throw new Error('empty book');
    book = got[0];
    wordsMap = got[1];
    talk = got[2];
    N = book.pages.length;
    easy = hasEasy() && !!saved().easyWords;
    $('#barTitle').textContent = book.title;
    document.title = book.title + ' – Learning Hub';
    draw();
  }).catch(function () {
    book = null;
    message('That book is not on the shelf', 'Go back to the Library and choose another one.');
  });
})();
