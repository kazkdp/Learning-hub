(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const main = document.querySelector('main');
  const { program, here } = Topics;
  if (!here) return home();
  // Once a day, three questions from the other topics come first.
  const recall = program.remember(here).map(x => ({ remember:x, review:true, step:1 }));
  // What he has met (pictures, gardens, the last questions) belongs to all the topics, so it is kept with the program.
  Weather.keep.load(program.program().kept || {});
  const stages = program.open(here);
  const ladder = Ladder.create({
    stages, storage: program.storage(here), rules: { warmups:recall.length ? 0 : 2 },
    keep: { save() { program.save({ kept:Weather.keep.save() }); return {}; } },
    words: { item:'question', items:'questions', expert:Topics.title(here) + ' expert' }
  });
  window.livingEarthGame = { ladder, recall };
  // The lesson a plan is about: the ladder counts the stages of this topic, the lessons have their own numbers.
  const stageOf = plan => plan.remember ? Topics.stage(plan.remember) : ladder.S(plan.stage);
  const label = plan => plan.remember ? 'Remember: ' + Topics.title(plan.remember.ch)
    : Topics.title(here) + ': ' + ladder.S(plan.stage || ladder.stage).name;
  const guard = Guard.create({ onCalmReset: cue => guard.showCalmBanner(cue.message, cue.pauseMs) });
  const show = Turn.show({ curtain:'#6096b8', top:'#fae8c7' });
  const warmups = [];
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const answer = key => $('answers').querySelector('[data-key="' + key + '"]');
  const voiceOn = () => Kit.setting('voice') !== false;
  let current, reading = 0, idle, round = 0, bias = false;
  // "Show me again": Ollie in the corner shows this lesson once more, the child copies it, and then comes a
  // question like the one he left. It counts as helped, and a first answer already given is not counted twice.
  let comeBack = null;
  const again = show.againButton(main, () => {
    const item = current;
    if (!item || item.busy && !item.open || show.on || $('panel').open) return;
    demonstrate(item.plan, item.q.example ? comeBack : { plan:item.plan, scored:item.scored || item.missed.size > 0 }, true);
  });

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
    again.hidden = true;
    if (current?.q.stage>12 || current?.q.game || Field.desk.classList.contains('y-work')) Field.leave();
    current?.q.dispose?.();
    Garden.close();
    Hands.stop(); Motion.reset();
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
    Feel.clear();
    Feel.fits = false;
    Seasons.reset();
    Field.reset();
    Skies.stop();
    document.querySelectorAll('.flying').forEach(el => el.remove());
    resetDrag();
  }
  function card(content) {
    $('cover').hidden = false;
    $('card').innerHTML = content;
    $('card').querySelector('button')?.focus({ preventScroll:true });
  }
  function start() {
    Earth.cover();
    card(picture(here) + `<h2>${Topics.title(here)}</h2><button class="pp-key is-lead" id="start">Start</button>`);
    $('start').onclick = () => { program.arrive(here); next(); };
  }
  function next() {
    present(recall.shift() || warmups.shift() || ladder.next());
  }
  function present(plan, fixed = false) {
    clear();
    comeBack = null;
    $('stageLine').textContent = label(plan);
    if (plan.card === 'end' || plan.card === 'expert') {
      const end = plan.card === 'end';
      if (end) Stars.done({ kind:'sitting', fullSitting:true, quiet:true });
      const all = !end && program.allDone(), to = program.onward(here);
      const title = end ? 'That’s ' + ladder.sitting() + ' questions! 🎉' : all ? 'Living Earth expert! 🏆' : 'You finished this part! 🏆';
      card(`<h2>${title}</h2>${to ? '<p>Next: ' + Topics.title(to.ch) + '.</p>' : ''}<p>Shall we keep going?</p>
        <button class="pp-key" id="home">🏠 Home</button><button class="pp-key is-lead" id="next">Next</button>`);
      $('home').onclick = () => location.href = '../index.html';
      $('next').onclick = () => {
        if (to) return Topics.open(to.ch);
        if (end) { ladder.newSitting(); Hands.newSitting(); }
        next();
      };
      if (end) Field.offers($('card'), ladder, openGame, true);
      else if (all) {
        const game=Field.games.find(g=>g.id==='whole-world');
        const button=document.createElement('button');
        button.className='pp-key';button.textContent=game.name;
        button.onclick=()=>openGame(game);$('card').append(button);
        Ending.button($('card'),watchAgain);
      }
      return;
    }
    if (plan.card) return demonstrate(plan);
    play(plan, false, fixed);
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
    // The key goes down before its card leaves for the picture.
    await wait(260);
    if (!btn.isConnected) return;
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
    const target = Motion.destination(key,current?.q || {place:'world'});
    copy ||= lift(token);
    btn.style.visibility = 'hidden';
    if (hand && Paper.still()) {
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
    await Motion.travel({place:Motion.place,weather:effects[key],placed:true,alternate:current?.q.alternate},true);
  }
  async function returnPiece(key) {
    const btn = answer(key);
    const target = Motion.destination(key,current.q);
    const copy = lift(btn.firstChild);
    const r = target.getBoundingClientRect();
    copy.style.visibility = 'visible';
    copy.style.left = r.left + (r.width - copy.offsetWidth)/2 + 'px';
    copy.style.top = r.top + (r.height - copy.offsetHeight)/2 + 'px';
    await Motion.travel({place:Motion.place,weather:'still',ice:current.q.stage===4?'ice':null},true);
    await Paper.glide(copy, btn.firstChild);
    copy.remove();
    btn.style.visibility = '';
  }

  async function demonstrate(plan, back = null, asked = false) {
    clear();
    comeBack = back;
    const token = round;
    const stage = stageOf(plan), n = stage.n;
    const q = Weather.question({ stage:n, step:0 }, false, true);
    if(n>=42)Field.view(q,true);
    const seen = asked || plan.card === 'again';
    if (!seen) {
      card(`<h2>✨ New kind of puzzle!</h2><strong>${stage.name}</strong><p>${stage.line}</p>
        <p>Watch me do the first one.</p>`);
      await say(stage.line, 3400);
      if (token !== round) return;
    }
    show.run({
      again:seen, parts:stage.parts+Number(n<33&&Worlds.first(q.place)),
      set() {
        $('cover').hidden = true;
        $('hear').hidden = true;
        Motion.prepare(n);
      },
      act: s => scene(s, q, {side,answer,make,pin,lift}),
      yours() {
        if (token !== round) return;
        clear();
        play(plan, true);
      }
    });
  }

  async function play(plan, example = false, fixed = false, back = null) {
    const token = round;
    const { steps, n } = stageOf(plan);
    const q = Weather.question({ stage:n, step:Math.min(plan.step || 0, steps.length - 1) }, fixed, example);
    Motion.loadStage(q.stage);
    if (q.stage>12) await Worlds.travel(q,Field.view(q),null,say);
    else await Motion.travel(q.stage<=3?q:Seasons.plan(q));
    if (token !== round) return;
    if (q.meet?.length) {
      await Garden.introduce(q.meet,say,()=>token===round);
      if(token!==round)return;
    }
    if (q.stage<=3) side(q);
    else if (q.stage<=12) await Boards.draw(q);
    else await Field.draw(q);
    if (example) await wait(1100); // curtains
    if (token !== round) return;
    current = { q, plan, missed:new Set(), prompted:!!back, counted:!!back?.scored, busy:false };
    again.hidden = !!(q.game || q.movement);
    main.dataset.question = example ? 'example' : q.id;
    main.dataset.place = q.place;
    main.inert = false;
    if (q.movement) return Hands.run(q.movement,current,{say,wait,feedback,finish});
    if (q.slide) return Hands.run('tip',current,{say,wait,feedback,async finish(item) {
      await Bird.above(q);
      if (item!==current) return;
      item.busy=false;
      guard.startItem(); read(); armIdle();
    }});
    guard.startItem();
    if(q.readAll){
      const item=current;
      Water.help(item,()=>item===current,guard);
    }
    read();
    if (bias) pulse();
    armIdle();
  }
  function pulse() {
    if (!Paper.still()) $('frame').animate([{scale:1},{scale:1.014},{scale:1}], 1000);
  }
  function armIdle() {
    clearTimeout(idle);
    const item = current;
    if (item.missed?.size && !item.busy && !item.tried) Feel.put('miss');
    if (item.q.game || item.prompted || item.missed.size) return;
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
    await say(q.press ? 'Press the storm cloud.' : q.line);
    if (q.press || !['word','sort','label'].includes(q.kind) || promptOnly || seq !== reading) return;
    if (!q.readAll && q.step && q.kind === 'word' && !repeat) await wait(5000);
    for (const key of q.choices) {
      if (seq !== reading) return;
      const btn = answer(key);
      if (!btn) return;
      if (!Paper.still()) btn.classList.add('reading');
      await say(key, 840);
      btn.classList.remove('reading');
    }
  }
  let pressTimer;
  $('answers').addEventListener('pointerdown',e=>{
    const btn=e.target.closest('[data-key]');
    if(!current?.q.readAll||!btn)return;
    pressTimer=setTimeout(()=>{
      if(!btn.isConnected)return;
      reading++;Kit.stopSpeaking();say(btn.dataset.key);
      const skip=ev=>ev.stopPropagation();
      btn.addEventListener('click',skip,{once:true});
      btn.addEventListener('pointerup',()=>setTimeout(()=>btn.removeEventListener('click',skip),350),{once:true});
    },480);
  });
  for(const name of ['pointerup','pointercancel','pointermove'])
    $('answers').addEventListener(name,e=>{if(name!=='pointermove'||Math.abs(e.movementX)+Math.abs(e.movementY)>3)clearTimeout(pressTimer);});
  $('hear').onclick = () => {
    if (current?.busy) return Hands.repeat();
    if (!current) return;
    armIdle();
    current.q.replay?.();
    read(true);
  };
  function spent({ q, missed }) {
    if (q.game || !q.choices || !q.right) return false;
    const options = q.kind === 'find' && q.step === 2 && q.targets || q.choices;
    return options.every(k => q.right.includes(k) || missed.has(k));
  }
  function feedback(text = '', duration) {
    const item = current, q = item?.q;
    const yes = !item?.shown && (text === q?.yes || text.startsWith('Yes') || q?.game && !item.wrong && text === q.answer);
    const miss = !yes && !item?.shown && (text === q?.tip || q?.game && item.wrong);
    const shown = item?.shown && text === q.shown;
    // Short lines in the middle of a longer task carry on by themselves, and so
    // does a clue when only the answer is left: the lesson shows it next.
    if (miss ? spent(item) : !((yes || shown) && duration >= 2000)) {
      Feel.put(miss ? 'look' : yes ? 'yes' : 'clue', text);
      return say(text, duration);
    }
    return new Promise(resolve => {
      const done = () => { if (item) item.open = null; resolve(); };
      const cut = () => { reading++; Kit.stopSpeaking(); done(); };
      if (miss) item.open = cut;
      Feel.put(yes ? 'yes' : miss ? 'miss' : 'clue', text, () => { item.tried = miss; cut(); });
      say(text, miss ? duration : 5000).then(done);
    });
  }
  function mark(q, key, state) {
    if (state === 'is-right') Feel.fits = true;
    if (q.kind === 'find' && !q.garden) Motion.mark(key, state);
    else {
      const btn = Boards.button(key);
      btn.classList.remove('is-hint');
      btn.classList.add(state);
      if (state === 'is-off') btn.disabled = true;
    }
  }
  // Stars records every first answer. Explain its daily limit only once per
  // page, leaving other notices (including slow-down prompts) untouched.
  let explained=false;
  function dailyNotice() {
    const fx=document.querySelector('lh-stars-fx')?.shadowRoot;
    const toast=fx?.querySelector('.toast');
    const text=toast?.textContent;
    if (!text?.startsWith('You already won a star for this one today')) return;
    if (!explained) { explained=true; return; }
    toast.remove();
    const live=fx.querySelector('.sr');
    if (!live) return;
    const observer=new MutationObserver(()=>{
      if (live.textContent===text) live.textContent='';
      observer.disconnect();
    });
    observer.observe(live,{childList:true});
    setTimeout(()=>observer.disconnect(),500);
  }
  function score(item, right) {
    const { q, plan } = item;
    const g = guard.finishItem(right);
    bias = g.positionBias;
    if (q.example || item.counted) return;
    Water.remember(item,right);
    Hands.scored();
    const stage = stageOf(plan);
    const meta = { stageId:stage.id, band:stage.band, step:q.step, prompt:q.line,
      support:item.prompted ? 'prompted' : 'none', ms:g.ms, impulsive:g.impulsive, hints:g.hints };
    const skill = stage.skills?.[q.kind] || stage.skill;
    if (plan.remember) {
      // The other topic's own record: its ladder is not running.
      delete meta.stageId;
      if (right) { if (!Stars.win(skill,q.id,{ ...meta, mode:'review' })) dailyNotice(); }
      if (!g.impulsive && (!right || meta.support==='none')) program.remembered(plan.remember,right);
      return;
    }
    // The very last lesson of the whole app plays the ending before its star.
    const final=right&&!ladder.state.expert&&Topics.last(here);
    const award=()=>{ if (!Stars.win(skill,q.id,meta)) dailyNotice(); };
    if(!right)Stars.miss(skill,q.id,meta);
    else if(!final)award();
    ladder.result(plan,right,meta);
    if(final){
      if(ladder.state.expert&&program.allDone())item.ending=award;
      else award();
    }
  }
  async function choose(key, copy) {
    const item = current;
    // He may answer again while the clue is still being read out.
    if (item?.busy && item.open) { item.open(); await wait(0); }
    if (!item || item !== current || item.busy || $('panel').open) { copy?.remove(); return; }
    const { q, missed } = item;
    item.tried = false;
    if (q.game) {
      item.wrong = q.answer !== undefined && key !== q.answer;
      Feel.fits = !item.wrong;
    }
    if (q.game) return (q.play || Dress.play)(item,key,copy,{
      active:() => current === item, lift, wait, feedback, say, end:item.end || gameEnd
    });
    if(q.pair)key=q.pair(item,key,copy);
    if(!key||item.missed?.has(key)){copy?.remove();return;}
    const slot = q.kind === 'find' ? key : q.choices.indexOf(key);
    if (!guard.checkTap(slot).allow) { copy?.remove(); return; }
    item.busy = true;
    reading++;
    clearTimeout(idle);
    Kit.stopSpeaking();
    Feel.clear();
    const right = q.right.includes(key);
    Feel.fits = right;
    if (!right && !q.press && !q.before) guard.recordMiss(slot);
    if (q.stage > 3) return (q.stage > 12 ? Field : Boards).respond(item,key,copy,{
      active:() => current === item, guard, score, mark, feedback, wait, lift, pin, returnPiece, finish:after, read, armIdle
    });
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
      } else if (!Paper.still()) {
        const el = answer(key) || Motion.pieces[key]?.node;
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
        ? q.targets : q.choices;
      const exhausted = choices.every(k => q.right.includes(k) || missed.has(k));
      if (!exhausted && missed.size < 4) {
        item.busy = false;
        armIdle();
        return;
      }
      if (missed.size === 2) await wait(850);
      if (current !== item) return;
      item.shown = true;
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
    else if (right) Motion.reward(key);
    if (current !== item) return;
    await feedback(right ? q.yes : q.shown, q.kind === 'make' || q.example && q.stage === 1 ? 3000 : 2050);
    if (current !== item) return;
    after(item);
  }
  function after(item) {
    if(item.ending){
      const award=item.ending;
      item.ending=null;
      return Ending.play(say).then(()=>{award();if(current===item)next();});
    }
    const movement=!item.plan.remember&&Hands.due(item);
    if (movement) return Hands.run(movement,item,{say,wait,feedback,finish});
    finish(item);
  }
  function finish(item) {
    const tree=item.q.example && Dress.lesson(item.q.stage);
    if (tree) {
      // Keep the original plan until the child has finished the guided tree.
      return openGame({id:'dress',stage:item.q.stage,name:label(item.plan),start:()=>tree},()=>advance(item));
    }
    advance(item);
  }
  function advance(item) {
    if (item.q.example && comeBack) {
      const back = comeBack;
      clear();
      comeBack = null;
      play(back.plan, false, false, back);
      return;
    }
    if (item.q.example) {
      ladder.shown(item.plan);
      if (item.plan.card === 'new' || item.q.stage > 3 && ['challenge','review'].includes(item.plan.card)) {
        // A return visit may have older warm-ups queued. The new example
        // and its fixed first practice question always stay together.
        let opening = ladder.next();
        while (opening.warm) {
          warmups.push(opening);
          opening = ladder.next();
        }
        present(opening, true);
        return;
      }
    }
    next();
  }
  Feel.busy = () => current?.busy && !current.open;
  const resetDrag = controls(main, () => current, choose, lift);

  async function openGame(game,end) {
    panel.close();
    show.stop();
    clear();
    Motion.loadStage(game.stage);
    if (game.id!=='dress' && game.stage<42) {
      const token=round;
      await Motion.travel({place:'world',weather:'still',puzzle:game.id==='mixed',noBoat:game.id==='mixed'});
      if (token!==round) return;
    }
    const q = game.start();
    if(game.id==="build-river")q.again=()=>openGame(game,end);
    current = { q, busy:false, end };
    $('stageLine').textContent = game.name;
    main.dataset.question = game.id;
    if (game.id === 'dress') { await Dress.tree(q); if (current?.q!==q) return; }
    else Field.ask(q);
    main.inert = false;
    if (q.movement) return Hands.run(q.movement,current,{say,wait,feedback,finish(item) {
      item.busy=false; q.digDone(item,{say,wait,active:()=>current===item});
    }});
    say(q.line);
    q.begin?.(current,{say,active:()=>current?.q===q});
  }
  function gameEnd(line = 'The tree is dressed. Well done.') {
    clear();
    card(`<h2>${line}</h2><button class="pp-key" id="home">Home</button><button class="pp-key is-lead" id="next">Next</button>`);
    say(line);
    $('home').onclick = () => location.href = '../index.html';
    $('next').onclick = () => {
      if (ladder.sitting() >= ladder.RULES.sitting) { ladder.newSitting(); Hands.newSitting(); }
      next();
    };
  }
  function watchAgain(){
    Kit.stopSpeaking();
    return Ending.play(say);
  }
  const panel = setupPanel({
    watchAgain,
    ladder, show, warmups, voiceOn, openGame, next, demonstrate,
    pause() { clearTimeout(idle); Hands.pause(); },
    resume() { Hands.resume(); if (current && !current.busy) armIdle(); }
  });
  // Leaving in the middle of a new puzzle's scene must not skip it next time.
  const peek = ladder.state.chal;
  if (peek && !peek.ok) peek.demo = false;
  $('stageLine').textContent = label({});
  start();
  function picture(id) { return '<span class="token">' + Earth.img(Topics.icon(id)) + '</span>'; }

  // The front page: one big "Carry on", and nothing else for the child to choose.
  function home() {
    const go = program.next();
    main.classList.add('is-home');
    Earth.cover();
    $('cover').hidden = false;
    $('card').innerHTML = (go ? picture(go.ch) : '') + '<h2>Living Earth</h2>' + (go
      ? `<p>${Topics.title(go.ch)}</p><button class="pp-key is-lead" id="start">${program.begun() ? 'Carry on' : 'Start'}</button>`
      : '<p>All the topics are hidden just now.</p>');
    if (go) $('start').onclick = () => Topics.open(go.ch);
    setupPanel({ voiceOn:() => Kit.setting('voice') !== false });
  }
})();
