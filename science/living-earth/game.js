(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const main = document.querySelector('main');
  const ladder = Ladder.create({
    stages: Weather.stages, keep: Weather.keep,
    words: { item:'question', items:'questions', expert:'Living Earth expert' }
  });
  window.livingEarthGame = { ladder };
  const guard = Guard.create({ onCalmReset: cue => guard.showCalmBanner(cue.message, cue.pauseMs) });
  const show = Turn.show({ curtain:'#6096b8', top:'#fae8c7' });
  const warmups = [];
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const answer = key => $('answers').querySelector('[data-key="' + key + '"]');
  const voiceOn = () => Kit.setting('readAloud') !== false;
  let current, reading = 0, idle, round = 0, drag, bias = false;

  function say(text, minimum = 0) {
    if (!voiceOn()) return wait(minimum);
    const spoken = new Promise(resolve => {
      const timeout = setTimeout(resolve, 12000);
      Kit.speak(text, { onend() { clearTimeout(timeout); resolve(); } });
    });
    return Promise.all([spoken, wait(minimum)]);
  }

  function clear() {
    round++;
    current = null;
    $('line').textContent = '';
    reading++;
    clearTimeout(idle);
    Kit.stopSpeaking();
    main.inert = true;
    $('cover').hidden = true;
    $('ask').hidden = true;
    $('hear').hidden = false;
    $('answers').className = '';
    $('answers').replaceChildren();
    $('pin').replaceChildren();
    $('pin').style.visibility = '';
    $('feedback').textContent = '';
    Earth.tag();
    document.querySelectorAll('.flying').forEach(el => el.remove());
    drag = null;
  }
  function card(content) {
    $('cover').hidden = false;
    $('card').innerHTML = content;
    $('card').querySelector('button')?.focus({ preventScroll:true });
  }
  function start() {
    Earth.paint('sunny');
    card(Earth.tray('sun') + '<h2>Living Earth</h2><button class="pp-key is-lead" id="start">Start</button>');
    $('start').onclick = next;
  }

  function next() {
    clear();
    const plan = warmups.shift() || ladder.next();
    $('stageLine').textContent = ladder.label();
    if (plan.card === 'end' || plan.card === 'expert') {
      const end = plan.card === 'end';
      if (end) Stars.done({ kind:'sitting', fullSitting:true, quiet:true });
      const title = end ? 'That’s ' + ladder.sitting() + ' questions! 🎉' : 'Living Earth expert! 🏆';
      card(`<h2>${title}</h2><p>Shall we keep going?</p>
        <button class="pp-key" id="home">🏠 Home</button><button class="pp-key is-lead" id="next">Next</button>`);
      $('home').onclick = () => location.href = '../index.html';
      $('next').onclick = () => { if (end) ladder.newSitting(); next(); };
      return;
    }
    if (plan.card) return demonstrate(plan);
    play(plan);
  }

  function side(q) {
    $('ask').hidden = false;
    $('line').textContent = q.line;
    const tray = q.kind === 'make';
    $('answers').className = tray ? 'pp-tray' : '';
    if (q.kind === 'find') return;
    const names = { sun:'Sun', snow:'white cloud with flakes', rain:'rain cloud with drops', wind:'wind' };
    $('answers').innerHTML = q.choices.map(key => tray ?
      `<button class="loose" data-key="${key}" aria-label="${names[key]}">${Earth.tray(key)}</button>` :
      `<button class="pp-card" data-key="${key}">${key}</button>`).join('');
  }

  // A copy in screen coordinates can pass over the edge of the picture.
  function lift(el) {
    const r = el.getBoundingClientRect();
    const copy = el.cloneNode(true);
    copy.classList.add('flying');
    copy.removeAttribute('data-key');
    copy.inert = true;
    Object.assign(copy.style, { position:'fixed', margin:0, zIndex:120, pointerEvents:'none',
      left:r.left+'px', top:r.top+'px', width:r.width+'px', height:r.height+'px' });
    document.body.append(copy);
    return copy;
  }
  async function pin(key) {
    const btn = answer(key);
    btn.classList.add('is-right');
    const copy = lift(btn);
    // Out of #answers it would lose its lettering.
    Object.assign(copy.style, { font:getComputedStyle(btn).font, textAlign:'center' });
    btn.style.visibility = 'hidden';
    $('pin').innerHTML = `<span class="pp-card is-right">${key}<i class="pp-pin"></i></span>`;
    $('pin').style.visibility = 'hidden';
    await Paper.glide(copy, $('pin'), { scale:$('pin').offsetWidth / btn.offsetWidth });
    copy.remove();
    $('pin').style.visibility = '';
  }
  const effects = { sun:'sunny', rain:'rainy', snow:'snowy', wind:'windy' };
  async function make(key, copy, hand) {
    const btn = answer(key), token = btn.firstChild;
    const target = Earth.destination(key);
    copy ||= lift(token);
    btn.style.visibility = 'hidden';
    if (hand && Paper.calm()) {
      await hand.go(target, { low:.5 });
    } else if (hand) {
      hand.hold(true);
      await hand.go(target, { low:.5, ms:1100, move(x,y) {
        copy.style.left = x - copy.offsetWidth/2 + 'px';
        copy.style.top = y - copy.offsetHeight/2 + 'px';
      } });
      hand.hold(false);
    } else {
      await Paper.glide(copy, target, { scale:target.offsetWidth / copy.offsetWidth });
    }
    if (!copy.isConnected) return;
    copy.remove();
    Earth.paint(effects[key], { alternate:current?.q.alternate });
  }
  async function returnPiece(key) {
    const btn = answer(key);
    const target = Earth.destination(key);
    const copy = lift(btn.firstChild);
    const r = target.getBoundingClientRect();
    copy.style.visibility = 'visible';
    copy.style.left = r.left + (r.width - copy.offsetWidth)/2 + 'px';
    copy.style.top = r.top + (r.height - copy.offsetHeight)/2 + 'px';
    Earth.paint('still', { alternate:current.q.alternate, instant:true });
    await Paper.glide(copy, btn.firstChild);
    copy.remove();
    btn.style.visibility = '';
  }

  async function demonstrate(plan) {
    clear();
    const token = round;
    const n = plan.stage, stage = ladder.S(n);
    const q = Weather.question({ stage:n, step:0 }, false, true);
    const again = plan.card === 'again';
    if (!again) {
      card(`<h2>✨ New kind of puzzle!</h2><strong>${stage.name}</strong><p>${stage.line}</p>
        <p>Stage ${n} of 3. Watch me do the first one.</p>`);
      await say(stage.line, 3400);
      if (token !== round) return;
    }
    show.run({
      again, parts:[9,11,7][n-1],
      set() {
        $('cover').hidden = true;
        $('hear').hidden = true;
        Earth.view('world', true);
        Earth.paint('still', { instant:true });
      },
      act: s => scene(s, q),
      yours() {
        if (token !== round) return;
        clear();
        play(plan, true);
      }
    });
  }

  async function scene(s, q) {
    // Leave the line on its card long enough even on a device without speech.
    async function beat(text, duration = 3050, motion) {
      $('ask').hidden = false;
      if (q.stage === 3 && $('answers').children.length === 2) {
        $('feedback').textContent = text;
      } else $('line').textContent = text;
      await Promise.all([s.tell(text), s.wait(duration), motion?.()]);
      s.bead();
    }
    const paint = Earth.paint, slide = Earth.slide, tag = Earth.tag;
    if (q.stage === 1) {
      await beat('This is a world made of paper.');
      paint('sunny');
      await beat('This is the Sun.', 3100, async () => { await slide('sun'); tag('sun'); });
      tag();
      await beat('It is sunny.');
      paint('sun-cloud');
      await beat('This is a cloud.', 3200, async () => { await slide('cloud'); tag('cloud'); });
      paint('sun-rain');
      tag('rain');
      await beat('This is rain.');
      tag();
      const cloud = Earth.part('cloud');
      if (!Paper.calm()) cloud.animate([{top:cloud.style.top},{top:'16.5%'}], {duration:1050,fill:'forwards'});
      await beat('The rain falls from the cloud.', 3800);
      paint('sun-cloud');
      await s.wait(1300);
      s.bead();
      await beat('I tap the cloud.', 2400, () => s.tap(Earth.part('cloud')));
      paint('sun-rain');
      await beat('Now it rains.', 3000);
      paint('sun-cloud');
    } else if (q.stage === 2) {
      await beat('Everything is still.', 3450);
      await slide('wind');
      Earth.fadeWind();
      await s.wait(600);
      paint('still', {wind:['tree']});
      await beat('Now it is windy.', 3400);
      tag('tree');
      await beat('The wind moves the tree.', 3700);
      paint('still', {wind:['tree','washing']});
      tag('tree','washing');
      await beat('It moves the washing.', 3650);
      paint('windy');
      tag('tree','washing','boat');
      await beat('It moves the boat.', 3650);
      paint(); tag();
      await beat('Now everything is still.', 3750);
      paint('overcast');
      await slide('cloud-a');
      paint('snowy');
      tag('snow');
      await beat('This is snow.', 4100);
      await beat('Snow is white. Snow is cold.', 4300);
      tag();
      Earth.part('snow').remove();
      await slide('cloud-a', true);
      paint();
      side(q);
      await beat('I want to make it snow.', 3400);
      await beat('I put the snow cloud in the sky.', 4000, async () => {
        await s.go(answer('snow'), {low:.5});
        await make('snow', null, s);
      });
      await beat('Now it snows.', 3000);
    } else {
      for (const word of ['sunny','cloudy','rainy','windy','snowy']) {
        if (word === 'cloudy') await slide('sun', true);
        if (word === 'rainy') await Promise.all([slide('cloud-a', true), slide('cloud-b', true)]);
        if (word === 'windy') { Earth.part('rain').remove(); await slide('cloud', true); }
        if (word === 'snowy') {
          paint('overcast');
          await slide('cloud-a');
        }
        paint(word);
        $('answers').innerHTML = `<div class="pp-card">${word}</div>`;
        await beat('It is ' + word + '.', 4050, () => {
          if (word === 'sunny') return slide('sun');
          if (word === 'cloudy') return Promise.all(['cloud-a','cloud','cloud-b'].map(key => slide(key)));
        });
      }
      paint('rainy');
      side(q);
      await beat('Drops are falling.', 3850);
      await beat('I pick rainy.', 3700, async () => { await s.tap(answer('rainy')); await pin('rainy'); });
    }
  }

  async function play(plan, example = false, fixed = false) {
    const token = round;
    const q = Weather.question(plan, fixed, example);
    Earth.paint('still', { instant:true });
    await Earth.view(q.place);
    if (token !== round) return;
    const finding = q.kind === 'find';
    Earth.paint(q.weather, { alternate:q.alternate, bright:finding && q.step < 2 ? q.choices : null });
    if (finding) Earth.targets(q);
    side(q);
    if (example) await wait(1100); // curtains
    if (token !== round) return;
    current = { q, plan, missed:new Set(), prompted:false, busy:false };
    main.dataset.question = example ? 'example' : q.id;
    main.dataset.place = q.place;
    main.inert = false;
    guard.startItem();
    read();
    if (bias) pulse();
    armIdle();
  }
  function pulse() {
    if (!Paper.calm()) $('frame').animate([{scale:1},{scale:1.014},{scale:1}], 1000);
  }
  function armIdle() {
    clearTimeout(idle);
    const item = current;
    if (item.prompted || item.missed.size) return;
    idle = setTimeout(() => {
      if (item !== current || item.busy || $('panel').open) return;
      item.prompted = true;
      guard.noteHint();
      pulse();
      read(false, true);
    }, 12000);
  }
  async function read(repeat = false, promptOnly = false) {
    const seq = ++reading, { q } = current;
    await say(q.line);
    if (q.kind !== 'word' || promptOnly || seq !== reading) return;
    if (q.step && !repeat) await wait(5000);
    for (const key of q.choices) {
      if (seq !== reading) return;
      const btn = answer(key);
      if (!Paper.calm()) btn.classList.add('reading');
      await say(key, 840);
      btn.classList.remove('reading');
    }
  }
  $('hear').onclick = () => {
    if (!current || current.busy) return;
    armIdle();
    read(true);
  };
  function feedback(text, duration) {
    $('feedback').textContent = text;
    return say(text, duration);
  }
  function mark(q, key, state) {
    if (q.kind === 'find') Earth.mark(key, state);
    else {
      const btn = answer(key);
      btn.classList.remove('is-hint');
      btn.classList.add(state);
      if (state === 'is-off') btn.disabled = true;
    }
  }
  function score(item, right) {
    const { q, plan } = item;
    const g = guard.finishItem(right);
    bias = g.positionBias;
    if (q.example) return;
    const meta = { stageId:ladder.id(plan.stage), band:'eyfs', step:q.step, prompt:q.line,
      support:item.prompted ? 'prompted' : 'none', ms:g.ms, impulsive:g.impulsive, hints:g.hints };
    const skill = ladder.S({ find:1, make:2, word:3 }[q.kind]).skill;
    if (right) Stars.win(skill, q.id, meta);
    else Stars.miss(skill, q.id, meta);
    ladder.result(plan, right, meta);
  }
  async function choose(key, copy) {
    const item = current;
    if (!item || item.busy || item.missed.has(key) || $('panel').open) { copy?.remove(); return; }
    const { q, missed } = item;
    const slot = q.kind === 'find' ? key : q.choices.indexOf(key);
    if (!guard.checkTap(slot).allow) { copy?.remove(); return; }
    item.busy = true;
    reading++;
    clearTimeout(idle);
    Kit.stopSpeaking();
    $('feedback').textContent = '';
    const right = q.right.includes(key);
    if (!right) guard.recordMiss(slot);
    if (!missed.size) score(item, right);
    if (!right) {
      missed.add(key);
      if (q.kind === 'make') {
        await make(key, copy);
        if (current !== item) return;
        await feedback(Weather.effect(key), 2000);
        if (current !== item) return;
        await returnPiece(key);
        if (current !== item) return;
      } else if (!Paper.calm()) {
        const el = answer(key) || Earth.part(key);
        el?.animate([{rotate:'0deg'},{rotate:'-4deg'},{rotate:'3deg'},{rotate:'0deg'}], 330);
      }
      mark(q, key, 'is-off');
      const target = q.choices.find(k => q.right.includes(k));
      if (missed.size === 1) await feedback(q.tip, 1400);
      if (current !== item) return;
      if (missed.size === 2) {
        guard.noteHint();
        mark(q, target, 'is-hint');
      }
      const choices = q.kind === 'find' && q.step === 2
        ? Array.from($('layers').querySelectorAll('button'), b => b.dataset.key) : q.choices;
      const exhausted = choices.every(k => q.right.includes(k) || missed.has(k));
      if (!exhausted && missed.size < 4) {
        item.busy = false;
        return;
      }
      if (missed.size === 2) await wait(850);
      if (current !== item) return;
      key = target;
      copy = null;
    }
    mark(q, key, 'is-right');
    // Show the green ring before the piece leaves its place in the tray.
    if (!right && q.kind === 'make') {
      await wait(700);
      if (current !== item) return;
    }
    if (q.kind === 'make') await make(key, copy);
    else if (q.kind === 'word') await pin(key);
    else if (right) Earth.reward(key);
    if (current !== item) return;
    await feedback(right ? q.yes : q.shown, q.kind === 'make' || q.example && q.stage === 1 ? 3000 : 2050);
    if (current !== item) return;
    if (q.example) {
      ladder.shown(item.plan);
      if (item.plan.card === 'new') {
        clear();
        // A return visit may have older warm-ups queued. The new example
        // and its fixed first practice question always stay together.
        let opening = ladder.next();
        while (opening.warm) {
          warmups.push(opening);
          opening = ladder.next();
        }
        play(opening, false, true);
        return;
      }
    }
    next();
  }

  main.addEventListener('click', e => {
    const target = e.target.closest('[data-key]');
    if (target && !drag) choose(target.dataset.key);
  });
  const tray = $('answers');
  tray.onpointerdown = e => {
    const btn = e.target.closest('.loose');
    if (!btn || btn.disabled || !current || current.busy || drag || e.button !== 0) return;
    btn.setPointerCapture(e.pointerId);
    drag = { btn, x:e.clientX, y:e.clientY, id:e.pointerId };
  };
  tray.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const { btn, x, y } = drag;
    if (!drag.copy && Math.hypot(e.clientX-x, e.clientY-y) < 9) return;
    if (!drag.copy) {
      drag.copy = lift(btn.firstChild);
      btn.classList.add('is-picked');
      btn.firstChild.style.opacity = .2;
    }
    drag.copy.style.left = e.clientX - drag.copy.offsetWidth/2 + 'px';
    drag.copy.style.top = e.clientY - drag.copy.offsetHeight/2 + 'px';
  };
  tray.onpointerup = tray.onpointercancel = e => {
    if (drag?.id !== e.pointerId) return;
    const { btn, copy } = drag;
    drag = null;
    if (!copy) return;
    btn.classList.remove('is-picked');
    btn.firstChild.style.opacity = '';
    btn.addEventListener('click', suppress, {once:true});
    function suppress(event) { event.stopPropagation(); }
    setTimeout(() => btn.removeEventListener('click', suppress), 350);
    const r = $('frame').getBoundingClientRect();
    if (e.type === 'pointerup' && e.clientX >= r.left && e.clientX <= r.right &&
        e.clientY >= r.top && e.clientY <= r.top + r.height * .6) choose(btn.dataset.key, copy);
    else copy.remove();
  };

  function soundControls() {
    const on = Kit.soundsOn() || voiceOn();
    $('soundBtn').setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
    $('soundBtn').innerHTML = '<span class="ico">' + (on ? '🔔' : '🔕') +
      '</span><span class="tool-text">Sound ' + (on ? 'on' : 'off') + '</span>';
    $('sounds').textContent = 'Sounds ' + (Kit.soundsOn() ? 'on' : 'off');
    $('voice').textContent = 'Voice ' + (voiceOn() ? 'on' : 'off');
    if (!voiceOn()) Kit.stopSpeaking();
  }
  $('soundBtn').onclick = () => {
    const on = !Kit.soundsOn() && !voiceOn();
    Kit.setting('sounds',on);
    Kit.setting('readAloud',on);
    soundControls();
  };
  $('sounds').onclick = () => { Kit.setting('sounds',!Kit.soundsOn()); soundControls(); };
  $('voice').onclick = () => { Kit.setting('readAloud',!voiceOn()); soundControls(); };
  const panel = $('panel');
  $('gpBtn').onclick = () => {
    const p = ladder.panel();
    $('report').innerHTML = '<p>' + Kit.esc(p.where) + '</p>' +
      p.skills.map(k => Kit.esc(k.name) + ' — ' + k.f + ' of ' + k.t).join('<br>') +
      '<p>' + Kit.esc(p.rule) + '</p>';
    $('stage').innerHTML = p.stages.map(st =>
      `<option value="${st.n}" ${st.current ? 'selected' : ''}>${st.n}. ${st.name}</option>`).join('');
    $('restart').textContent = 'Start again from stage 1';
    panel.showModal();
    clearTimeout(idle);
  };
  panel.onclose = () => { if (current && !current.busy) armIdle(); };
  function change(action) {
    panel.close();
    show.stop();
    warmups.length = 0;
    action();
    next();
  }
  $('move').onclick = () => change(() => ladder.moveTo(+$('stage').value));
  $('easier').onclick = () => change(ladder.easier);
  $('harder').onclick = () => change(ladder.harder);
  $('replay').onclick = () => {
    panel.close();
    show.stop();
    demonstrate({card:ladder.state.seen.includes(ladder.stage) ? 'again' : 'new', stage:ladder.stage});
  };
  $('restart').onclick = () => {
    if ($('restart').textContent.startsWith('Tap')) change(() => { Weather.keep.reset(); ladder.restart(); });
    else $('restart').textContent = 'Tap again to restart and keep stars';
  };
  soundControls();
  $('stageLine').textContent = ladder.label();
  if (ladder.state.seen.length) next();
  else start();
})();
