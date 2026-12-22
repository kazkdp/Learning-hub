/* A single inactivity clock per interactive question, also used by the theatre.
   Reading the prompt or the visible words never supplies a science answer. */
(function (root) {
  'use strict';
  const speaking = () => !!root.Kit?.isSpeaking?.();
  let saying = 0;
  function hush() { saying++; root.Kit?.stopSpeaking?.(); }
  // Says one line, or a list of lines one after another (a question, then its clue; the names on the cards). Each is a
  // line of its own, so each can be one recording. Anything said later, or hush(), ends the list.
  async function say(lines) {
    if (root.Kit?.setting?.('readAloud') === false || !root.Kit?.speakThen) return;
    const mine = ++saying;
    for (const line of [].concat(lines).filter(Boolean)) {
      if (mine !== saying) return;
      await root.Kit.speakThen(line, 1500 + line.length * 110, { rate: 0.95, pitch: 1.05 });
    }
  }

  function watch(element, steps, blocked) {
    let timer, x, y, pos = 0, stopped = false;
    const held = new Set();
    const events = new AbortController();
    function arm() {
      clearTimeout(timer);
      if (stopped || held.size || pos >= steps.length || document.hidden) return;
      const step = steps[pos];
      // Start the full quiet interval after speech and any movement have ended.
      if (speaking() || blocked?.()) { timer = setTimeout(arm, 200); return; }
      timer = setTimeout(() => {
        if (document.hidden || held.size || speaking() || blocked?.()) { arm(); return; }
        pos++;
        step.run();
        arm();
      }, step.ms);
    }
    function activity(e) {
      if (e.type === 'pointermove') {
        if (Math.hypot(x - e.clientX, y - e.clientY) < 6) return;
        x = e.clientX; y = e.clientY;
      }
      if (e.type === 'pointerdown') held.add(e.pointerId);
      if (e.type === 'pointerup' || e.type === 'pointercancel') held.delete(e.pointerId);
      if (e.type === 'blur') held.clear();
      arm();
    }
    function listen(target, names) {
      for (const name of names.split(' ')) target.addEventListener(name, activity, { capture: true, signal: events.signal });
    }
    listen(element, 'pointerdown pointermove keydown click');
    listen(window, 'pointerup pointercancel blur focus');
    listen(document, 'visibilitychange');
    arm();
    return { activity: arm, stop() { stopped = true; clearTimeout(timer); events.abort(); } };
  }

  function create(coach, S, pulse, clue) {
    let clock, demonstrated, lastTask, repeats = 0, lastLine, lastTime = 0, successes = 0, prompt, choices;
    const live = () => !S.paused && !S.solved && !S.demo;
    function stop() {
      clock?.stop(); clock = null;
      if (prompt) hush();
      prompt = choices = '';
    }
    function speak(line, force) {
      if (!line || !coach.voiceOn()) return;
      if (!force && String(lastLine) === String(line) && Date.now() - lastTime < 6500) return;
      lastLine = line; lastTime = Date.now();
      say(line);
    }
    function begin(it, ask, learn) {
      stop();
      prompt = ask.voice || ask.text;
      choices = ask.options;
      const fixed = ['label', 'place', 'sort', 'order', 'mixed', 'wrong', 'missing', 'name', 'job', 'follow'].includes(it.kind);
      const key = it.kind + '|' + prompt;
      const same = fixed && key === lastTask && !learn;
      repeats = same ? repeats + 1 : 0;
      lastTask = key;
      const justShown = it.kind === demonstrated && !learn;
      demonstrated = null;
      if (!justShown) {
        if (!same) speak([].concat(learn || [], prompt), true);
        else if (repeats === 1 && !S.plan?.review) speak('Let’s do another one.');
        else if (repeats % 5 === 4) speak('Your turn.');
      }
      const steps = [];
      if (choices) steps.push({ ms: 5000, run: () => { if (choices && !S.misses) speak(choices); } });
      // A harder one is there to see what he knows, so he gets twice as long to think before any help.
      const slow = S.plan?.peek ? 2 : 1;
      steps.push({ ms: 10000 * slow, run: pulse });
      steps.push({ ms: 12000 * slow, run: () => { if (!S.misses) clue(it); } });
      clock = watch(document.querySelector('.app-shell'), steps, () =>
        !live() || it.busy || document.getElementById('grownupsBtn').getAttribute('aria-expanded') === 'true');
    }
    function feedback(line) {
      if (!live()) return;
      choices = '';
      speak(line);
      clock?.activity();
    }
    function progress() {
      if (!live()) return;
      choices = '';
      hush();
      clock?.activity();
    }
    function success(lesson, words) {
      stop();
      if (lesson) speak(lesson);
      else if (++successes % 3 === 1) speak(words);
    }
    return { stop, begin, progress, feedback, success,
      replay() { if (live() && prompt && !speaking()) { speak(prompt, true); clock?.activity(); } },
      phase(text) { prompt = text; feedback(text); },
      demonstrated(kind) { demonstrated = kind; },
      reset() { stop(); lastTask = ''; demonstrated = null; } };
  }
  root.BodyPacing = { create, watch, hush, say };
})(window);
