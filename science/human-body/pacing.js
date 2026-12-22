/* A single inactivity clock per interactive question, also used by the theatre.
   Reading the prompt or the visible words never supplies a science answer. */
(function (root) {
  'use strict';
  const speaking = () => !!root.Kit?.isSpeaking?.();
  function hush() { root.Kit?.stopSpeaking?.(); }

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
      if (!force && lastLine === line && Date.now() - lastTime < 6500) return;
      lastLine = line; lastTime = Date.now();
      coach.say(line);
    }
    function begin(it, say, learn) {
      stop();
      prompt = say.voice || say.text;
      choices = say.options;
      const fixed = ['label', 'place', 'sort', 'order', 'mixed', 'wrong', 'missing', 'name', 'job', 'follow'].includes(it.kind);
      const key = it.kind + '|' + prompt;
      const same = fixed && key === lastTask && !learn;
      repeats = same ? repeats + 1 : 0;
      lastTask = key;
      const justShown = it.kind === demonstrated && !learn;
      demonstrated = null;
      if (!justShown) {
        if (!same) speak((learn ? learn + ' ' : '') + prompt, true);
        else if (repeats === 1 && !S.plan?.review) speak('Let’s do another one.');
        else if (repeats % 5 === 4) speak('Your turn.');
      }
      const steps = [];
      if (choices) steps.push({ ms: 5000, run: () => { if (choices && !S.misses) speak(choices); } });
      steps.push({ ms: 10000, run: pulse });
      steps.push({ ms: 12000, run: () => { if (!S.misses) clue(it); } });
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
  root.BodyPacing = { create, watch, hush };
})(window);
