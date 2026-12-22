/* Learning Hub – the coach (kit/coach.js): the hub frame for a game on the ladder, written once.
   RULES.md §2, §5, §10: every game starts, shows how, helps and ends the same way. The game draws its
   puzzles and plays its own demo steps; the coach does the rest:
     - cards: Start, "✨ New kind of puzzle!" / "⬆️ Next stage!" / "👀 Let's watch it again", end of sitting, Expert
     - the Watch-me / Your-turn banner, the pretend finger and the demo's timing (stopped cleanly at any moment)
     - the 👪 panel from ladder.panel() (press-and-hold via kit.js), with stages, easier/harder, undo the jump,
       show how, sounds, voice and "start again" (tap twice)
     - the one hub voice (Kit.voice()), and what Enter / Space does
   Made from Addition and Taking Away (28 Nov 2026), so they and More or Less stop being copies of each other.

   The page needs these ids: startCard startBtn · newKindCard newKindBadge newKindTitle newKindLine newKindSmall ·
   endCard endTitle endLine keepGoingBtn · turnBtn · demoBanner · finger · grownupsDock grownupsBtn gpStatus gpRule
   gpJump gpUndoJump gpStages gpEasier gpHarder gpShow gpSounds gpVoice gpSkills gpReset. (kit/nightsky.css styles them.)
   The 👪 corner (grownupsDock with grownupsBtn) sits in the game's top bar (kit/topbar.css), with a soundBtn beside it.

   const coach = Coach.create({
     ladder: () => ladder,                 // the game's Ladder (a function: it may be made later)
     stages: STAGES, top: 12,              // STAGES[n] = { name, line, same } for n = 1..top
     words: { items: 'sums', expert: 'Addition expert', expertLine: 'You can do all 12 kinds of adding sums.' },
     shell: '.app-shell',                  // the pretend finger moves inside this element
     voice: { rate: 0.95, pitch: 1.05 },   // optional
     onPause: () => { state.paused = true; },   // a card is showing
     onStart, onTurn, onKeepGoing,         // the Start, Your turn and (on the end card) Next buttons (each starts the next item)
     canNext, onNext,                      // Enter/Space moves on only when canNext() is true
     onRestart,                            // a grown-up changed the stage or step: show a fresh item
     onShowHow,                            // "Show how to play" in the 👪 panel
     onStopDemo,                           // the game's own clean-up when a demo stops (balls held by the finger…)
     turn: { curtain: '#3E6BC4', top: '#F8EBCF' }   // optional: the paper stage and the hand (kit/turn.js) in place of the
                                           // blue banner and the white dot. The demo then goes:
                                           //   await coach.stageIn(tok);  set the puzzle up;  await coach.stageOpen(4, tok);
                                           //   …coach.tell / point / fingerTo / press, and coach.bead() after each part…
                                           //   coach.handOver(tok);       (it calls onTurn when the child takes the hand)
   });
   coach.bind() once the page is ready. */
(function () {
  'use strict';

  function create(o) {
    var $ = function (id) { return document.getElementById(id); };
    var L = function () { return typeof o.ladder === 'function' ? o.ladder() : o.ladder; };
    var stage = function (n) { return o.stages[n] || {}; };
    var demo = { token: 0, timers: [], speed: 1, running: false, plan: null, fx: 0, fy: 0 };
    var words = o.words || {};
    var turn = o.turn && window.Turn ? Turn.create({
      curtain: o.turn.curtain, top: o.turn.top, soundsOn: soundsOn, speed: function () { return demo.speed; },
      say: function (t) { return speak(t); }, quiet: function () { return quiet(2600); }
    }) : null;

    /* ---------- voice and sounds (the hub's shared settings) ---------- */
    function setting(k) { return window.Kit ? Kit.setting(k) : undefined; }
    function soundsOn() { return setting('sounds') !== false; }
    function voiceOn() { return setting('readAloud') !== false; }
    function say(text, force) {
      if (!text) return;
      if (!voiceOn() && !force) return;
      if (window.Kit && typeof Kit.speak === 'function') {
        Kit.speak(String(text), {
          rate: (o.voice && o.voice.rate) || 0.95,
          pitch: (o.voice && o.voice.pitch) || 1.05
        });
        return;
      }
      if (!('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(String(text));
        var v = window.Kit && Kit.voice ? Kit.voice() : null;
        u.lang = (v && v.lang) || 'en-GB';
        if (v) u.voice = v;
        u.rate = (o.voice && o.voice.rate) || 0.95;
        u.pitch = (o.voice && o.voice.pitch) || 1.05;
        window.speechSynthesis.speak(u);
      } catch (e) { /* no voice: carry on */ }
    }

    // Says it and waits until it has been said (or as long as it would take, with the voice off or stuck).
    function speak(text) {
      var guess = (700 + String(text).length * 62) / demo.speed;
      if (!voiceOn() || !window.Kit || typeof Kit.speak !== 'function' || demo.speed > 1) {
        say(text);
        return new Promise(function (r) { setTimeout(r, guess); });
      }
      return new Promise(function (r) {
        var t = setTimeout(r, guess * 1.7 + 1500), t0 = Date.now();
        Kit.speak(String(text), { rate: (o.voice && o.voice.rate) || 0.95, pitch: (o.voice && o.voice.pitch) || 1.05,
          onend: function () { clearTimeout(t); setTimeout(r, Date.now() - t0 < 120 ? guess : 120); } });
      });
    }
    // Waits for whatever is being said to finish, so nothing is cut off.
    function quiet(maxMs) {
      var t0 = Date.now();
      return new Promise(function (r) {
        (function look() {
          if (!(window.Kit && Kit.isSpeaking && Kit.isSpeaking()) || Date.now() - t0 > maxMs) r(); else setTimeout(look, 60);
        })();
      });
    }

    /* ---------- cards and the banner ---------- */
    function showCard(id) { if (o.onPause) o.onPause(); $(id).classList.add('show'); }
    function hideCard(id) { $(id).classList.remove('show'); }
    function hideAllCards() { ['startCard', 'newKindCard', 'endCard'].forEach(hideCard); }
    function cardShowing(id) { return $(id).classList.contains('show'); }
    function showBanner(kind, text, small) {
      var el = $('demoBanner');
      el.className = 'demo-banner show ' + kind;
      el.textContent = '';
      var main = document.createElement('span');
      main.textContent = text;
      el.appendChild(main);
      if (small) { var sub = document.createElement('small'); sub.textContent = small; el.appendChild(sub); }
    }
    function hideBanner() { $('demoBanner').className = 'demo-banner'; }

    // The big card: mode 'new' | 'challenge' | 'again' | 'next'
    function kindCard(n, mode) {
      var top = o.top;
      $('newKindTitle').textContent = stage(n).name;
      $('newKindLine').textContent = stage(n).line;
      if (mode === 'again') {
        $('newKindBadge').textContent = '\u{1F440} Let’s watch it again';
        $('newKindSmall').textContent = 'Watch me, then it’s your turn.';
      } else if (mode === 'next') {
        $('newKindBadge').textContent = '⬆️ Next stage!';
        $('newKindSmall').textContent = 'Stage ' + n + ' of ' + top + '.';
      } else {
        $('newKindBadge').textContent = '✨ New kind of puzzle!';
        $('newKindSmall').textContent = mode === 'challenge'
          ? 'A ⬆️ challenge from stage ' + n + ' of ' + top + '. Watch me do the first one.'
          : 'Stage ' + n + ' of ' + top + '. Watch me do the first one.';
      }
    }

    // End of a sitting, or the Expert card (once)
    function endCard(mode, title) {   // title: what he just finished, when it isn't a number of items
      var said;
      hideBanner();
      if (mode === 'expert') {
        $('endTitle').textContent = (words.expert || 'Expert') + '! \u{1F3C6}';
        $('endLine').textContent = (words.expertLine || 'You can do every kind.') + ' Shall we keep going?';
        said = (words.expert || 'Expert') + '! ' + (words.expertLine || '');
      } else {
        var n = L() && L().RULES ? L().RULES.sitting : 10;
        $('endTitle').textContent = title || 'That’s ' + n + ' ' + (words.items || 'questions') + '! \u{1F389}';
        $('endLine').textContent = 'Shall we keep going?';
        said = title || 'That’s ' + (n === 10 ? 'ten' : n) + ' ' + (words.items || 'questions') + '! Well done.';
      }
      showCard('endCard');
      speak(said).then(function () { if (cardShowing('endCard')) say('Shall we keep going?'); });
    }
    function endSitting() {
      var n = L() && L().RULES ? L().RULES.sitting : 10;
      if (window.Stars) Stars.done({ kind: 'sitting', fullSitting: true, targetSitting: n });
      if (L()) L().newSitting();   // the next item starts a new sitting
      endCard('sitting');
    }

    /* ---------- the demo's timing and the pretend finger ---------- */
    function wait(ms, tok) {
      return new Promise(function (resolve) {
        var t = setTimeout(function () {
          if (tok !== demo.token) return;
          if (turn) turn.ready().then(function () { if (tok === demo.token) resolve(); });   // Ollie may be answering an early tap
          else resolve();
        }, ms / demo.speed);
        demo.timers.push(t);
      });
    }
    // The demo says something and goes on when it has been said.
    function tell(text, tok) {
      return wait(0, tok).then(function () { return quiet(2000); }).then(function () { return tok === demo.token ? speak(text) : null; }).then(function () { return wait(180, tok); });
    }
    function until(cond, tok, maxMs) {
      var t0 = Date.now();
      return (function loop() {
        if (cond() || Date.now() - t0 >= maxMs) return Promise.resolve();
        return wait(100, tok).then(loop);
      })();
    }
    function stopDemo() {
      demo.token++;
      demo.plan = null;
      demo.timers.forEach(clearTimeout);
      demo.timers = [];
      demo.running = false;
      hideFinger();
      if (turn) turn.stop();
      hideCard('newKindCard');
      document.querySelectorAll('.key-btn.key-show').forEach(function (k) { k.classList.remove('key-show'); });
      if (o.onStopDemo) o.onStopDemo();
    }
    function shellRect() { return document.querySelector(o.shell || '.app-shell').getBoundingClientRect(); }
    function centre(el) {
      var r = el.getBoundingClientRect(), s = shellRect();
      return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
    }
    function placeFinger(x, y) {
      demo.fx = x; demo.fy = y;
      if (turn) { var s = shellRect(); turn.place(x + s.left, y + s.top); return; }
      $('finger').style.transform = 'translate(' + x + 'px, ' + y + 'px)';
    }
    function showFinger(x, y) { placeFinger(x, y); if (!turn) $('finger').classList.add('show'); }
    function hideFinger() { if (turn) turn.hold(false); else $('finger').classList.remove('show', 'press'); }
    function holdFinger(on) { if (turn) turn.hold(on); else $('finger').classList.toggle('press', !!on); }   // while it carries something
    // Moves the pretend finger smoothly to target() (a point in the shell); onMove(x, y) follows it (a held ball).
    function fingerTo(target, ms, tok, onMove) {
      return new Promise(function (resolve) {
        var sx = demo.fx, sy = demo.fy, t0 = performance.now();
        function step(now) {
          if (tok !== demo.token) return;
          var k = Math.min(1, (now - t0) * demo.speed / ms);
          var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          var p = target();
          var x = sx + (p.x - sx) * e, y = sy + (p.y - sy) * e;
          placeFinger(x, y);
          if (onMove) onMove(x, y);
          if (k < 1) requestAnimationFrame(step); else resolve();
        }
        requestAnimationFrame(step);
      });
    }
    function press(tok) {
      if (turn) return turn.press().then(function () { return wait(0, tok); });
      var f = $('finger');
      f.classList.add('press');
      return wait(170, tok).then(function () { f.classList.remove('press'); });
    }
    function pulse(el) { el.classList.remove('hint-pulse'); void el.offsetWidth; el.classList.add('hint-pulse'); }
    // The finger goes to an element, presses it, it pulses, and the voice says something.
    function point(el, tok, words2) {
      return fingerTo(function () { var c = centre(el); if (turn) c.y += el.getBoundingClientRect().height * 0.26; return c; }, 650, tok).then(function () { return press(tok); }).then(function () {
        pulse(el);
        if (words2 != null) say(words2);
      });
    }

    /* ---------- the paper stage (kit/turn.js) ---------- */
    function stageIn(tok) { return turn.close().then(function () { hideCard('newKindCard'); return wait(0, tok); }); }
    function stageOpen(parts, tok, again) {
      turn.beads(parts);
      return turn.open().then(function () {
        var s = shellRect(), p = turn.point; demo.fx = p.x - s.left; demo.fy = p.y - s.top;
        return tell(again ? 'Let’s watch how to do it.' : 'Watch me do the first one.', tok);
      });
    }
    function bead() { if (turn) turn.bead(); }
    function handOver(tok) {
      return wait(0, tok).then(function () { return turn.handOver(); }).then(function () {
        if (tok !== demo.token) return;
        demo.running = false;
        if (o.onTurn) o.onTurn();
        turn.leave();
      });
    }

    // A stage done the same way as the one before: just the "⬆️ Next stage!" card, then on.
    function stageCard(p) {
      stopDemo();
      var tok = demo.token;
      kindCard(p.stage, 'next');
      showCard('newKindCard');
      say('Next stage! ' + stage(p.stage).line);
      return wait(4200, tok).then(function () {
        hideCard('newKindCard');
        if (L()) L().shown(p);
        return true;
      });
    }

    /* ---------- calm input guard & curriculum metadata ---------- */
    var guard = window.Guard ? window.Guard.create({
      onCalmReset: function (info) {
        if (window.Guard && Guard.showCalmBanner) Guard.showCalmBanner(info.message);
        else showBanner('note', info.message);
      }
    }) : null;

    function activityPath() {
      if (window.Kit && typeof Kit.activity === 'function') return Kit.activity();
      if (typeof location === 'undefined') return '';
      var p = String(location.pathname || '').replace(/^\/+/, '').replace(/^Learning-hub\//i, '');
      if (!p || /\/$/.test(p)) p += 'index.html';
      else if (!/\.[a-z0-9]+$/i.test(p)) p += '.html';
      return p;
    }
    function metaFor(stageNum, extra) {
      var stg = stage(stageNum);
      var out = Object.assign({
        stageId: stg.id || '',
        mode: stg.mode || ''
      }, extra || {});
      var act = activityPath();
      if (window.Curriculum && act && stg.id) {
        var game = Curriculum.game(act);
        if (game && game.stages) {
          for (var i = 0; i < game.stages.length; i++) {
            if (game.stages[i].id === stg.id) {
              out.band = game.stages[i].band;
              if (!out.branch && game.stages[i].branch) out.branch = game.stages[i].branch;
              break;
            }
          }
        }
      }
      return out;
    }

    /* ---------- the 👪 panel ---------- */
    function closePanel() {
      $('grownupsDock').classList.remove('open');
      $('grownupsBtn').setAttribute('aria-expanded', 'false');
    }
    function ensureReportLink() {
      var panel = $('grownupsPanel');
      if (!panel || $('gpReportLink')) return;
      var act = activityPath();
      var href = '../parent-report.html' + (act ? '?game=' + encodeURIComponent(act) : '');
      var wrap = document.createElement('div');
      wrap.className = 'gp-row';
      wrap.style.marginTop = '8px';
      var a = document.createElement('a');
      a.id = 'gpReportLink';
      a.className = 'gp-btn';
      a.href = href;
      a.style.textDecoration = 'none';
      a.style.display = 'inline-block';
      a.textContent = '📊 Open full parent report →';
      wrap.appendChild(a);
      var reset = $('gpReset');
      if (reset && reset.parentNode) panel.insertBefore(wrap, reset.parentNode);
      else panel.appendChild(wrap);
    }
    /* The top bar's sound button (kit/topbar.css, id soundBtn): one switch for sounds and voice together,
       the same as in every other game. The 👪 panel can still switch them one at a time. */
    function drawSoundBtn() {
      var btn = document.getElementById('soundBtn');
      if (!btn) return;
      var on = soundsOn() || voiceOn();
      btn.innerHTML = '<span class="ico" aria-hidden="true">' + (on ? '🔔' : '🔕') + '</span><span class="tool-text">' + (on ? 'Sound on' : 'Sound off') + '</span>';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    function updatePanel() {
      var lad = L();
      if (!lad) return;
      ensureReportLink();
      var g = lad.panel();
      var act = activityPath();
      var bandSuffix = '';
      if (window.Curriculum && act) {
        var stg = stage(lad.stage);
        var game = Curriculum.game(act);
        if (game && game.stages && stg && stg.id) {
          for (var i = 0; i < game.stages.length; i++) {
            if (game.stages[i].id === stg.id) {
              var b = Curriculum.band(game.stages[i].band);
              if (b) bandSuffix = ' · UK ' + b.short;
              break;
            }
          }
        }
      }
      $('gpStatus').textContent = g.where + bandSuffix;
      $('gpRule').textContent = g.rule;
      var notes = [];
      if (g.chal) notes.push(g.chal);
      if (g.stuckAlert) {
        notes.push('Coaching note: holding on ' + g.stuckAlert.name + ' with full visual support so this foundational step feels secure before moving on.');
      }
      if (g.focusAreas && g.focusAreas.length) {
        notes.push('Focus areas being practised alongside progress: ' + g.focusAreas.map(function (f) { return f.name; }).join(', ') + '.');
      }
      $('gpJump').textContent = notes.join(' ');
      $('gpUndoJump').hidden = true;
      document.querySelectorAll('#gpStages .gp-btn').forEach(function (btn) {
        btn.classList.toggle('active', Number(btn.dataset.stage) === lad.stage);
      });
      drawSoundBtn();
      var stageLine = document.getElementById('stageLine');
      if (stageLine && L() && L().label) stageLine.textContent = L().label();
      $('gpSounds').textContent = 'Sounds: ' + (soundsOn() ? 'on' : 'off');
      $('gpSounds').classList.toggle('active', soundsOn());
      $('gpVoice').textContent = 'Voice: ' + (voiceOn() ? 'on' : 'off');
      $('gpVoice').classList.toggle('active', voiceOn());
      $('gpSkills').innerHTML = g.skills.map(function (k) {
        return '<li><b>' + k.name + ':</b> ' + (k.t ? k.f + ' of ' + k.t + ' right first time' : 'not tried yet') + '</li>';
      }).join('');
    }
    function restart() { updatePanel(); if (o.onRestart) o.onRestart(); }

    // What Enter or Space does right now (keyboard players)
    function action() {
      if (cardShowing('startCard')) return o.onStart;
      if (cardShowing('endCard')) return o.onKeepGoing;
      if ($('turnBtn').classList.contains('visible')) return o.onTurn;
      if (o.canNext && o.canNext()) return o.onNext;
      return null;
    }

    function bind() {
      $('startBtn').addEventListener('click', function () { o.onStart(); });
      $('turnBtn').addEventListener('click', function () { o.onTurn(); });
      $('keepGoingBtn').addEventListener('click', function () { o.onKeepGoing(); });
      // Enter / Space press the one button that matters (capture, so a game's own keys come after)
      window.addEventListener('keydown', function (e) {
        var onButton = document.activeElement && document.activeElement.tagName === 'BUTTON';
        if ((e.key === 'Enter' || e.key === ' ') && !onButton) {
          var a = action();
          if (a) { e.preventDefault(); e.stopImmediatePropagation(); a(); }
        }
      }, true);

      var dock = $('grownupsDock'), dockBtn = $('grownupsBtn');
      dockBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = !dock.classList.contains('open');
        dock.classList.toggle('open', open);
        dockBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) updatePanel();
      });
      document.addEventListener('click', function (e) { if (!dock.contains(e.target)) closePanel(); });

      var row = $('gpStages');
      for (var n = 1; n <= o.top; n++) {
        (function (n) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'gp-btn';
          b.dataset.stage = String(n);
          b.textContent = n + '. ' + stage(n).name;
          b.addEventListener('click', function () { L().moveTo(n); closePanel(); restart(); });
          row.appendChild(b);
        })(n);
      }
      $('gpEasier').addEventListener('click', function () { L().easier(); restart(); });
      $('gpHarder').addEventListener('click', function () { L().harder(); restart(); });
      $('gpUndoJump').addEventListener('click', function () { L().undoJump(); restart(); });
      $('gpShow').addEventListener('click', function () { closePanel(); hideAllCards(); if (o.onShowHow) o.onShowHow(L().stage); });
      $('gpSounds').addEventListener('click', function () { if (window.Kit) Kit.setting('sounds', !soundsOn()); updatePanel(); });
      var soundBtn = document.getElementById('soundBtn');
      if (soundBtn) {
        soundBtn.addEventListener('click', function () {
          var on = !(soundsOn() || voiceOn());
          if (window.Kit) { Kit.setting('sounds', on); Kit.setting('readAloud', on); }
          if (!on && window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) {} }
          if (!on && window.Kit && Kit.stopSpeaking) { try { Kit.stopSpeaking(); } catch (e) {} }
          updatePanel();
        });
        drawSoundBtn();
      }
      $('gpVoice').addEventListener('click', function () {
        if (window.Kit) Kit.setting('readAloud', !voiceOn());
        if (!voiceOn()) {
          if (window.Kit && Kit.stopSpeaking) Kit.stopSpeaking();
          else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        }
        updatePanel();
      });
      // Start again: tap twice (stars are kept)
      var reset = $('gpReset'), resetTimer = null;
      reset.addEventListener('click', function () {
        if (!reset.classList.contains('armed')) {
          reset.classList.add('armed');
          reset.textContent = 'Tap again to start again from stage 1';
          resetTimer = setTimeout(function () { reset.classList.remove('armed'); reset.textContent = 'Start again from stage 1'; }, 4000);
          return;
        }
        clearTimeout(resetTimer);
        reset.classList.remove('armed');
        reset.textContent = 'Start again from stage 1';
        L().restart();
        closePanel();
        restart();
      });
    }

    return {
      demo: demo, guard: guard, metaFor: metaFor, say: say, soundsOn: soundsOn, voiceOn: voiceOn,
      showCard: showCard, hideCard: hideCard, hideAllCards: hideAllCards, cardShowing: cardShowing,
      showBanner: showBanner, hideBanner: hideBanner, kindCard: kindCard, endCard: endCard, endSitting: endSitting,
      stageCard: stageCard, wait: wait, until: until, stopDemo: stopDemo, shellRect: shellRect, centre: centre,
      placeFinger: placeFinger, showFinger: showFinger, hideFinger: hideFinger, fingerTo: fingerTo, press: press,
      pulse: pulse, point: point, tell: tell, holdFinger: holdFinger, turn: turn, stageIn: stageIn, stageOpen: stageOpen, bead: bead, handOver: handOver, closePanel: closePanel, updatePanel: updatePanel, action: action, bind: bind
    };
  }

  window.Coach = { create: create };
})();
