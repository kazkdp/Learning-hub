(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const chapters = { 'first-look': FirstLook, plants: Plants, animals: Animals };
  const route = Route.create({ app: 'science/living-things.html', order: Object.keys(chapters), parked: 'y1' });
  const program = route.live(chapters);
  const asked = new URLSearchParams(location.search).get('ch');
  const here = Object.hasOwn(chapters, asked) && program.shown(asked) ? asked : '';
  const yearOne = here === 'plants' || here === 'animals';
  const topic = chapters[here]?.title;
  const open = ch => location.assign(ch ? '?ch=' + encodeURIComponent(ch) : location.pathname);
  const adults = $('adults'), stage = $('stage'), actions = $('actions');
  const strip = Feel.strip({ text: 'feedback' });
  const demo = Turn.show({ curtain: '#42705c', top: '#f3dfb6' });
  const guard = Guard.create({ onCalmReset: g => Guard.showCalmBanner(g.message) });
  if(!yearOne)return Reception({route,program,here,open,chapters,asked,stage,strip,guard,adults});
  const again = demo.againButton($('again'), replay);
  again.id='watchAgain';
  $('again').insertAdjacentHTML('beforeend','<label for="watchAgain">Show me again</label>');
  const blank = () => ({activities:{}});
  let job = blank();
  const stages = here && program.open(here);
  const ladder = here && Ladder.create({
    stages, storage: program.storage(here),
    words: { item: 'question', items: 'questions', expert: topic },
    rules: { gateTopNeed: 9 },
    keep: {
      save: () => yearOne ? { fieldWork: job.activities } : { firstLook: job },
      load: d => {
        if (yearOne) { job.activities = d.fieldWork || {}; return; }
        if (!d.firstLook) return;
        job = {...blank(), ...d.firstLook};
      }
    }
  });
  let phase = '', generation = 0, timer, cleanup, current, voiceToken = 0;
  let replayModel, advance, positionCue = false, replayAfter, timerFn, remaining, dueAt;
  const voiceOn = () => Kit.setting('voice') !== false;
  const speak = words => {
    if (voiceOn()) Kit.speak(words);
  };
  const live = () => !adults.open && !document.hidden;
  // One clock per view. A tab switch or an adult visit suspends the whole wait.
  function cancel() { clearTimeout(timer); timerFn = null; }
  let narration;
  function pause() {
    narration?.pause();
    if (timerFn) { clearTimeout(timer); remaining = Math.max(0, dueAt - Date.now()); }
  }
  function resume() {
    if (live()) narration?.resume();
    if (!timerFn || !live()) return;
    dueAt = Date.now() + remaining;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const fn = timerFn;
      cancel();
      fn?.();
    }, remaining);
  }
  function after(ms, fn) {
    cancel();
    timerFn = fn;
    remaining = ms;
    dueAt = Date.now() + ms;
    resume();
  }
  function key(label, fn, host = actions, lead = true) {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.className = lead ? 'pp-key is-lead' : 'pp-key';
    btn.onclick = fn;
    host.append(btn);
    return btn;
  }
  function setLine(line, read = true) {
    $('line').textContent = line;
    if (read) speak(line);
  }
  function screen(name, line = '') {
    generation++;
    voiceToken++;
    cleanup?.();
    cleanup = null;
    cancel();
    replayModel = null;
    advance = null;
    Kit.stopSpeaking();
    strip.clear();
    stage.replaceChildren();
    actions.replaceChildren();
    again.hidden = true;
    $('room').dataset.screen = phase = name;
    $('room').inert = name === 'demo';
    $('hear').hidden = ['demo','cover','card'].includes(name);
    $('stageLine').textContent = yearOne ? topic + ' · Stage ' + stages[ladder.stage-1].ref + ' · ' + stages[ladder.stage-1].name : ladder ? ladder.label() : '';
    setLine(line, false);
  }
  function card(title, line, badge = '') {
    screen('card');
    const box = document.createElement('section');
    box.className = 'notice pp-sheet';
    box.innerHTML = `<small>${badge}</small><h2 tabindex="-1">${title}</h2><p>${line}</p>`;
    stage.append(box);
    box.querySelector('h2').focus({preventScroll:true});
    return box;
  }
  function cover() {
    if (!program.next()) return card('Living Things', 'A grown-up can choose a topic.');
    screen('cover', 'Living Things');
    stage.innerHTML=GardenWorld.cover();
    key('Carry on', () => {
      const to = program.next();
      if (to) open(to.ch);
      else cover();
    });
  }

  function startCard() {
    screen('cover', stages[ladder.stage-1].name);
    if (yearOne) stage.innerHTML = YearOne.cover(stages[ladder.stage-1].ref);
    else stage.innerHTML=GardenWorld.cover();
    key('Start', () => {
      program.arrive(here);
      next();
    });
  }

  const smallKey = 'living-things:small-visitors';
  const small = () => Kit.setting(smallKey) !== false;
  function record(n) {
    const id=stages[n-1].id;
    return job.activities[id] ||= {count:0,steps:[0,0,0],met:[],positions:[]};
  }
  const gardenStage=()=>here==='first-look';
  const gardenMode=n=>n===2 && !small()?'quiet':'full';
  // Kit.speak notifies us on actual completion. With no working audio,
  // use the silent reading time. Interruptions cannot advance a stale beat.
  function narrate(beat,advanceBeat) {
    let suspended=false;
    function stop() {
      voiceToken++;
      cancel();
      Kit.stopSpeaking();
    }
    function start() {
      stop();
      if(!live()) {suspended=true;return;}
      suspended=false;
      const token=voiceToken;
      let audible=false;
      const silent=()=>after(beat.ms/demo.speed,advanceBeat);
      if(!voiceOn()) return silent();
      Kit.speak(beat.line,{
        onstart:()=>{audible=true;},
        onend:()=>queueMicrotask(()=>{
          if(token!==voiceToken || suspended) return;
          if(!audible) return silent();
          if(live()) advanceBeat();
          else suspended=true;
        })
      });
    }
    narration={pause(){suspended=true;stop();},resume(){if(suspended) start();},start};
    start();
  }
  function gardenStory(plan, complete, extra=false) {
    screen('watch');
    const beats=extra?GardenWorld.sunStory():GardenWorld.story(plan.stage,small());
    cleanup=()=>{narration=null;};
    const mode=gardenMode(plan.stage);
    if(plan.stage!==ladder.stage) $('stageLine').textContent='Practice · '+stages[plan.stage-1].name;
    $('hear').hidden=true;
    const state=record(plan.stage);
    const key=mode+(extra?'-sun':'-story');
    let index=state.story?.key===key && state.story.index<beats.length ? state.story.index : 0;
    function playBeat() {
      narration=null;
      const beat=beats[index++];
      if (!beat) {
        delete state.story;
        if(extra) state.sunSeen=true;
        else state.gardenMode=mode;
        ladder.save();
        if(plan.card) ladder.shown(plan);
        return complete();
      }
      $('room').dataset.screen=phase=beat.act?'garden':'watch';
      $('hear').hidden=!beat.act;
      state.story={key,index:index-1};
      ladder.save();
      GardenWorld.paint(stage,beat);
      setLine(beat.line,!!beat.act);
      if(beat.act) {
        const action=stage.querySelector('.vista:last-child [data-part]');
        action.onclick=()=>{
          if(!live() || phase!=='garden') return;
          action.disabled=true;
          Feel.snap();
          playBeat();
        };
      } else narrate(beat,playBeat);
    }
    playBeat();
  }
  function gardenLesson(plan) {
    const state=record(plan.stage);
    const quiz=()=>{
      if(plan.stage===4 && plan.step===2 && !state.sunSeen) return gardenStory(plan,quiz,true);
      const q=GardenWorld.question(plan,state,small());
      ask(q);
    };
    if(plan.card || state.gardenMode!==gardenMode(plan.stage))
      return gardenStory(plan,plan.card?next:quiz);
    quiz();
  }
  function saveGarden(q) {
    if(!q.garden) return;
    GardenWorld.remember(record(q.plan.stage),q,small());
    job.resume={plan:q.plan,at:ladder.stage,step:ladder.step};
    ladder.save();
  }
  function drawAction(item,fn) {
    stage.innerHTML=item.html;
    actions.replaceChildren();
    if(item.preview) actions.insertAdjacentHTML('beforeend',`<div class="preview">${item.preview}</div>`);
    if(item.key) return key(item.key,fn);
    const target=stage.querySelector('[data-do]');
    if(target) target.onclick=fn;
    return target;
  }
  function reveal(item) {
    actions.replaceChildren();
    if(item.after) stage.innerHTML=item.after;
    if(item.effect) stage.firstElementChild.classList.add(item.effect);
    const b=stage.querySelector('[data-do]');
    if(b) b.disabled=true;
    if(item.fit) {
      stage.firstElementChild.classList.add('fitted');
      Feel.snap();
    }
  }
  function fieldDemo(n,plan,go,scene) {
    const first=scene||YearOne.demo(stages[n-1].ref);
    const items=[first];
    screen('demo');
    const token=generation;
    let target;
    demo.run({
      again:!plan||plan.card==='again',parts:items.reduce((sum,i)=>sum+i.model.length,0),
      set(){ target=drawAction(first,()=>{}); },
      async act(hand) {
        for(const item of items) {
          if(item!==first) target=drawAction(item,()=>{});
          for(const [index,words] of item.model.entries()) {
            setLine(words,false);
            await hand.tell(words);
            if(index===item.actAt) {
              await hand.tap(target);
              reveal(item);
              await hand.wait(950);
            }
            hand.bead();
          }
        }
      },
      yours() {
        if(token!==generation) return;
        if(plan) ladder.shown(plan);
        go();
      }
    });
  }
  function teachField(plan) {
    const n=plan.stage, state=record(n);
    const {scenes,question}=YearOne.lesson(stages[n-1].ref,plan,state);
    let i=0;
    function show() {
      if(i>=scenes.length) return ask(question);
      const item=scenes[i];
      screen('activity',item.line);
      const token=generation;
      if(n!==ladder.stage) $('stageLine').textContent='Practice · '+stages[n-1].name;
      function remember() {
        if(item.portrait) state.pending=item.portrait;
        if(!state.met.includes(item.id)) state.met.push(item.id);
        ladder.save();
      }
      const advanceScene=()=>{
        if(token!==generation) return;
        if(!item.model) remember();
        i++;
        show();
      };
      function finish() {
        key('Next',advanceScene);
      }
      function act() {
        if(token!==generation || adults.open || phase!=='activity') return;
        phase='observed';
        reveal(item);
        remember();
        again.hidden=true;
        setLine(item.result);
        finish();
      }
      const b=drawAction(item,act);
      if(!b) finish();
      else {
        again.hidden=false;
        replayAfter=show;
        replayModel=item;
        if(yearOne) Workshop.bind(stage);
        if(item.fit||item.preview) enablePull(b,act,item.fit);
      }
      speak(item.line);
    }
    show();
  }
  // A short pull on the tab and a drop on the drawing have the same outcome as a tap.
  function enablePull(b,act,fitting) {
    let drag;
    b.style.touchAction='none';
    b.onpointerdown=e=>{
      if(!e.isPrimary) return;
      b.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,id:e.pointerId};
    };
    b.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId) return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(Math.hypot(dx,dy)<10&&!drag.moving) return;
      drag.moving=true;
      if(fitting) {
        const r=stage.querySelector('.drawing').getBoundingClientRect();
        drag.ok=e.clientX>=r.left-18&&e.clientX<=r.right+18&&e.clientY>=r.top-18&&e.clientY<=r.bottom+18;
        b.style.translate=`${dx}px ${dy}px`;
      } else {
        drag.ok=Math.abs(dy)>24;
        b.style.translate=`0 ${Math.max(-36,Math.min(36,dy))}px`;
      }
    };
    b.onpointerup=e=>{
      if(!drag||drag.id!==e.pointerId) return;
      b.style.translate='';
      if(drag.moving) { swallowDragClick(b); if(drag.ok) act(); }
      drag=null;
    };
    b.onpointercancel=()=>{drag=null;b.style.translate='';};
  }
  function startDemo(plan) {
    const box=card(stages[plan.stage-1].name,stages[plan.stage-1].line,
      plan.card==='again'?'Let’s watch it again':'✨ New kind of puzzle!');
    const note=document.createElement('p');
    note.textContent='Watch me do the first one.';
    box.append(note);
    speak('Here’s a new puzzle.');
    after(2000,()=>fieldDemo(plan.stage,plan,next));
  }


  // Replay the actual still question, including its arrangement, without awarding a result.
  function modelAnswer(q) {
    screen('demo');
    const token=generation;
    demo.run({
      again:true,parts:2,
      set(){
        stage.innerHTML=q.html;
        if(q.garden && q.task==='order') GardenWorld.arrange(stage,q.picked||[],false);
      },
      async act(hand) {
        const b=stage.querySelector('[data-part="'+q.target+'"]');
        const say=async line=>{setLine(line,false);await hand.tell(line);hand.bead();};
        const move=yearOne && !Feel.calm() && stage.querySelector('.loose,.carry');
        await say(move ? 'I move this piece here.' : q.model || 'I choose this one.');
        if(move) await Workshop.model(hand,stage,b);
        else await hand.tap(b);
        b.classList.add('found');
        if(q.garden && q.task==='order') GardenWorld.arrange(stage,[...(q.picked||[]),q.target]);
        if(q.garden) GardenWorld.finish(stage,b);
        if(q.done) stage.innerHTML=q.done;
        await say(q.order?.length ? q.labels[q.target] : q.shown);
      },
      yours(){if(token===generation) ask(q,true);}
    });
  }
  function replay() {
    if (demo.on || !ladder) return;
    if (phase === 'question') {
      current.support = 'assisted';
      if(current.garden) saveGarden(current);
      guard.noteHint();
      return modelAnswer(current);
    }
    if (gardenStage()) return gardenStory({stage:ladder.stage},next);
    fieldDemo(ladder.stage,null,again.hidden ? next : replayAfter,replayModel);
  }
  // Pointer capture keeps a fast drag on its piece even if the first move
  // is already beyond the edge. The release must not also count as a tap.
  function swallowDragClick(node) {
    const swallow = event => event.stopImmediatePropagation();
    node.addEventListener('click',swallow,{once:true,capture:true});
    setTimeout(() => node.removeEventListener('click',swallow,true),0);
  }

  function ask(q, returning = false) {
    const previous=q.garden && stage.querySelector('.grove .vista:last-child');
    screen('question', q.line);
    current = q;
    stage.innerHTML=q.html;
    const el=stage.firstElementChild;
    const nodes={};
    for(const node of el.querySelectorAll('[data-part]')) {
      const part=node.dataset.part;
      nodes[part]=node;
      node.onclick=()=>answer(part);
      if(!node.hasAttribute('aria-label')) {
        const neutral={three:'Three leaves',two:'Two leaves',fish:'Fins and a tail',rabbit:'Two long ears',
          robin:'Feathers and a beak',ladybird:'Spotted back',snail:'Spiral shell',earthworm:'Long ringed body',
          butterfly:'Patterned wings',leaf:'A blade with veins',stone:'Smooth grey object',beak:'Pointed bill',
          wing:'Folded feathers',feet:'Toes'};
        node.setAttribute('aria-label',neutral[part]||part);
      }
    }
    if(q.garden) {
      if(q.garden && q.task==='order') GardenWorld.arrange(stage,q.picked||[],false);
      for(const area of el.querySelectorAll('[data-also]')) {
        area.onclick=()=>nodes[area.dataset.also].click();
      }
      GardenWorld.bind(stage);
      GardenWorld.enter(stage,previous);
    }
    if(yearOne) Workshop.bind(stage);
    if(q.plan.stage!==ladder.stage) $('stageLine').textContent='Practice · '+stages[q.plan.stage-1].name;
    let right = nodes[q.target];
    for(const part of q.picked||[]) {
      nodes[part].disabled=true;
      nodes[part].classList.add('picked');
    }
    again.hidden = false;
    replayAfter = () => ask(q,true);
    if (!returning) {
      guard.startItem();
      q.support ||= 'none';
      q.missed ||= false;
      q.used ||= [];
      if(q.garden) saveGarden(q);
      if (positionCue) {
        el.classList.add('look');
        positionCue = false;
      }
    }
    function cue() {
      right.classList.add('hint');
      guard.noteHint();
      strip.put('look',q.hint);
      speak(q.hint);
      after(12000, () => {
        if(q.order?.length) {
          q.support='assisted';
          answer(q.target);
        } else settle(true);
      });
    }
    function missed(part) {
      const b = nodes[part];
      b.disabled = true;
      b.classList.add('used');
      strip.put('miss', q.hint, () => {
        const firstAvailable=Object.values(nodes).find(node=>!node.disabled);
        firstAvailable?.focus({preventScroll:true});
      });
      const token = ++voiceToken;
      const first = q.labels[part];
      setLine(first+' '+q.line,false);
      if (voiceOn()) Kit.speakThen(first, 3200).then(() => {
        if (token === voiceToken && phase === 'question') speak(q.hint);
      });
      after(5000,cue);
    }
    function answer(part) {
      if (phase !== 'question' || nodes[part].disabled || adults.open) return;
      const slot = Object.keys(nodes).indexOf(part);
      if (!guard.checkTap(slot).allow) return;
      if (part===q.target && q.order?.length) {
        cancel();
        voiceToken++;
        strip.clear();
        right.classList.remove('hint');
        right.disabled=true;
        right.classList.add('picked');
        (q.picked ||= []).push(part);
        if(q.garden && q.task==='order') GardenWorld.arrange(stage,q.picked);
        [q.target,q.line,q.hint]=q.order.shift();
        q.model=q.hint;
        right=nodes[q.target];
        for(const id of q.used) {
          nodes[id].disabled=false;
          nodes[id].classList.remove('used');
        }
        q.used=[];
        if(q.garden) saveGarden(q);
        Feel.snap();
        setLine(q.line);
        return;
      }
      if (part === q.target) return settle(false);
      q.missed = true;
      q.used.push(part);
      if(q.garden) saveGarden(q);
      guard.recordMiss(slot);
      guard.noteHint();
      missed(part);
    }
    function settle(shown) {
      if (phase !== 'question') return;
      phase = 'answer';
      voiceToken++;
      cleanup?.();
      cancel();
      again.hidden = true;
      Object.values(nodes).forEach(b => { b.disabled = true; });
      right.classList.remove('hint');
      right.classList.add('found');
      if(q.garden && q.task==='order') GardenWorld.arrange(stage,[...q.picked,q.target]);
      if(q.garden) GardenWorld.finish(stage,right);
      if(q.done) {
        if(yearOne) Workshop.assemble(stage,right,q.done);
        else {
          const last=stage.querySelector('.vista:last-child');
          stage.innerHTML=q.done;
          if(q.task!=='fit'&&q.task!=='match') GardenWorld.enter(stage,last);
        }
        stage.firstElementChild.classList.add('fitted');
        Feel.snap();
      }
      const clean = !q.missed && !shown;
      const g = guard.finishItem(clean);
      positionCue = g.positionBias;
      const st = stages[q.plan.stage-1];
      const meta = { stageId: st.id, branch: st.branch, band: st.band, step: q.plan.step,
        ms: g.ms, impulsive:g.impulsive, hints:g.hints,
        support: shown ? 'assisted' : q.support, prompt:q.line + ' · ' + st.name };
      const skill = q.skill || st.skill;
      const id = [st.id,q.id,q.target].join('/');
      if (clean) Stars.win(skill,id,meta);
      else Stars.miss(skill,id,meta);
      if(q.garden) {
        const state=record(q.plan.stage);
        GardenWorld.remember(state,q,small(),true);
        job.gardenTurns=sitting()+1;
        delete job.resume;
      }
      if (!g.impulsive) {
        const state=record(q.plan.stage);
        delete state.pending;
        state.count++;
        state.steps[q.plan.step]++;
        state.last=q.target;
        state.positions=[...state.positions.slice(-8),Object.keys(nodes).indexOf(q.target)];
      }
      ladder.result(q.plan,clean,meta);
      const words = shown ? q.shown : q.yes;
      advance = next;
      strip.put(shown ? 'clue' : 'yes', words, next);
      setLine(words);
      const started = Date.now();
      const onward = () => {
        if (Date.now()-started < 12000 && Kit.isSpeaking?.()) after(250,onward);
        else next();
      };
      after(5000,onward);
    }

    speak(q.line);
    if (q.used.length) {
      for(const part of q.used) {
        nodes[part].disabled=true;
        nodes[part].classList.add('used');
      }
      missed(q.used.at(-1));
    }
    else after(12000, () => {
      if (q.support === 'none') q.support = 'prompted';
      guard.noteHint();
      el.classList.add('look');
      if(q.garden) saveGarden(q);
      speak(q.line);
    });
  }


  function blocked() {
    return !program.shown(here) || !!HubCore.checkPlanAccess(Kit.getPlan(), Kit.activity())?.locked;
  }

  // The shared ladder counts turns for the current page load. Keep the
  // child's remaining turns too when they return to a saved garden visit.
  const sitting=()=>gardenStage()?(job.gardenTurns||0):ladder.sitting();
  function freshSitting() {
    ladder.newSitting();
    if(gardenStage()) { job.gardenTurns=0; ladder.save(); }
  }
  function end(expert) {
    const finished=sitting();
    if(gardenStage() && !expert) { job.gardenTurns=0; ladder.save(); }
    if (!expert) Stars.done({ kind:'sitting', fullSitting:true, quiet:true });
    const words = expert ? (stages.length < chapters[here].STAGES.length ? 'A good place to pause.' : topic + ' expert!') : `That’s ${finished} questions!`;
    const choice = 'Would you like to keep going?';
    const box = card(words + (expert ? ' 🏆' : ' 🎉'),choice);
    const buttons = document.createElement('div');
    buttons.className = 'end-choice';
    box.append(buttons);
    key('🏠 Home', () => location.assign('../index.html'), buttons, false);
    key('Next', () => {
      const to = program.onward(here);
      if (to) return open(to.ch);
      if (!expert) freshSitting();
      next();
    },buttons);
    if (voiceOn()) {
      const token = generation;
      Kit.speakThen(words,5000).then(() => {
        if (generation === token) speak(choice);
      });
    }
  }
  function next() {
    if (blocked()) return open('');
    if (sitting() >= ladder.RULES.sitting) return end(false);
    if(gardenStage() && job.resume) {
      const {plan,at,step}=job.resume;
      if(at===ladder.stage && step===ladder.step && stages[plan.stage-1] && record(plan.stage).unfinished)
        return gardenLesson(plan);
      delete job.resume;
    }
    let plan = ladder.next();
    // Consume the paired review request without opening a skipped stage.
    if(plan.card==='review' && !ladder.state.seen.includes(plan.stage)) plan=ladder.next();
    if (plan.card === 'end' || plan.card === 'expert') return end(plan.card === 'expert');
    if (plan.card) {
      if(gardenStage()) return gardenLesson(plan);
      return startDemo(plan);
    }
    // A parent can start at any stage. Never test earlier material skipped by that choice.
    const copying=ladder.stage>1 && record(ladder.stage).count===0;
    if((plan.review || plan.warm) && (!ladder.state.seen.includes(plan.stage) || copying)) {
      plan={stage:ladder.stage,step:ladder.step,warm:true};
    }
    if(gardenStage()) return gardenLesson(plan);
    return teachField(plan);
  }

  function soundLabels() {
    const sound = Kit.soundsOn(), voice = voiceOn(), on = sound || voice;
    $('soundBtn').firstElementChild.textContent = on ? '🔔' : '🔕';
    $('soundBtn').lastElementChild.textContent = on ? 'Sound on' : 'Sound off';
    $('soundBtn').setAttribute('aria-pressed',String(on));
    $('sounds').textContent = sound ? 'Sounds on' : 'Sounds off';
    $('voice').textContent = voice ? 'Voice on' : 'Voice off';
    if (narration && live()) narration.start();
    else if (!voice) Kit.stopSpeaking();
  }
  function routePanel() {
    const box = $('routeControls');
    box.replaceChildren();
    function heading(line) {
      const h = document.createElement('h3');
      h.textContent = line;
      box.append(h);
    }
    function option(text, selected, act) {
      const b = key(text, () => { act(); routePanel(); }, box, selected);
      b.setAttribute('aria-pressed',String(selected));
    }
    heading('Start around');
    for (const start of [...route.STARTS, {id:'y1', name:'Year 1'}]) {
      if (Object.values(chapters).some(ch => ch.STAGES.some(st => st.band === start.id))) {
        option(start.name,(program.program().startAt || 'eyfs') === start.id, () => program.startAround(start.id));
      }
    }
    heading('Work on one topic');
    const topics = program.topics();
    option('Let the app choose',!topics.some(t => t.chosen),() => program.choose(''));
    for (const t of topics) {
      if (t.year === null) key(t.title + ' · Practise again', () => open(t.ch),box,false);
      else option(`${t.title} · ${Route.yearName(t.year)} · ${t.stage} of ${t.of} done`, t.chosen,
        () => {
          program.choose(t.ch);
          if(here && here!==t.ch) open(t.ch);
        });
    }
  }
  function panel() {
    if (here && blocked()) return open('');
    pause();
    routePanel();
    const quiet=$('quietAnimals');
    quiet.hidden=here==='plants'||here==='first-look';
    const gentle=Kit.setting('living-things:gentle')===true;
    quiet.textContent=gentle?'Reptiles · Lizard only':'Reptiles · Snake and lizard';
    quiet.setAttribute('aria-pressed',String(gentle));
    quiet.onclick=()=>{
      Kit.setting('living-things:gentle',!gentle);
      if(here==='animals') { adults.close(); location.reload(); }
      else panel();
    };
    const visitorButton=$('visitorMode');
    visitorButton.hidden=yearOne;
    visitorButton.textContent=small()?'Garden animals · All seven':'Garden animals · Bird, fish and rabbit';
    visitorButton.setAttribute('aria-pressed',String(!small()));
    visitorButton.onclick=()=>{
      Kit.setting(smallKey,!small());
      if(ladder && (ladder.stage===2 || (phase==='question' && current.plan.stage===2))) {
        change(()=>{});
      } else panel();
    };
    $('lessonControls').hidden = !ladder;
    if (ladder) {
      document.querySelector('#lessonControls h3').textContent=topic;
      const p = ladder.panel();
      $('place').textContent = yearOne ? p.where.replace(/^Stage \d+ of \d+/, 'Stage '+stages[ladder.stage-1].ref) : p.where;
      $('rule').textContent = p.rule;
      $('record').textContent = p.skills.map(k => `${k.name} · ${k.f} of ${k.t} right first time`).join(' · ');
      $('jump').replaceChildren(...chapters[here].STAGES.map((s,i) => new Option(`${s.ref || i+1}. ${s.name}`,i+1,i+1===ladder.stage,i+1===ladder.stage)));
      $('reset').textContent = 'Start this topic again';
      $('easier').disabled = ladder.step === 0;
      $('harder').disabled = ladder.step === ladder.topStep(ladder.stage);
    }
    adults.showModal();
  }
  function change(act) {
    adults.close();
    demo.stop();
    screen('changing');
    if(gardenStage()) delete job.resume;
    if (Math.max(ladder.sitting(),sitting()) >= ladder.RULES.sitting) freshSitting();
    act();
    next();
  }
  function move(n) {
    // The shared route normally opens a three-stage block. An explicit
    // grown-up jump can open the full topic before the ladder is created.
    if (n > stages.length) {
      program.choose(here);
      location.assign('?ch='+here+'&move='+n);
      return;
    }
    change(() => {
      // Moving back from a completed chapter must resume here on reload.
      if(ladder.state.expert) {
        ladder.state.expert=false;
        ladder.state.expertAt='';
        ladder.state.checkedAt='';
      }
      if(gardenStage()) delete record(n).story;
      ladder.moveTo(n);
    });
  }
  $('go').onclick = () => move(+$('jump').value);
  $('easier').onclick = () => change(() => ladder.easier());
  $('harder').onclick = () => change(() => ladder.harder());
  $('show').onclick = () => {
    adults.close();
    if (phase === 'cover' || !ladder.state.seen.includes(ladder.stage)) change(() => program.arrive(here));
    else if (!again.hidden) replay();
    else {
      demo.stop();
      if(gardenStage()) gardenStory({stage:ladder.stage},next);
      else fieldDemo(ladder.stage,null,next);
    }
  };
  $('reset').onclick = () => {
    const b = $('reset');
    if (!b.textContent.startsWith('Tap again')) {
      b.textContent = 'Tap again to start over';
      setTimeout(() => { b.textContent = 'Start this topic again'; },4000);
    } else change(() => { job = blank(); ladder.restart(); });
  };
  $('soundBtn').onclick = () => {
    const on = !Kit.soundsOn() && !voiceOn();
    Kit.setting('sounds',on);
    Kit.setting('voice',on);
    soundLabels();
  };
  $('sounds').onclick = () => { Kit.setting('sounds',!Kit.soundsOn()); soundLabels(); };
  $('voice').onclick = () => { Kit.setting('voice',!voiceOn()); soundLabels(); };
  $('hear').onclick = () => speak($('line').textContent);
  $('gpBtn').onclick = panel;
  adults.addEventListener('close',resume);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else if (here && blocked()) open('');
    else resume();
  });
  window.addEventListener('pageshow', () => {
    if (here && blocked()) open('');
  });
  document.addEventListener('keydown', e => {
    if (e.repeat || !live() || document.querySelector('dialog[open]')) return;
    if (advance && ['Enter',' '].includes(e.key) && !e.target.closest('button,a,select')) {
      e.preventDefault();
      advance();
    }
  });
  soundLabels();
  Feel.keys('.work button,.pp-key,.hit,.spot,.activity-tap,#hear');
  window.LivingThingsGame = { ladder, route, program, demo, get phase(){ return phase; },
    get question(){ return phase === 'question' ? current : null; }, get job(){ return job; } };
  if (here && blocked()) return open('');
  if (asked && !here) return location.replace(location.pathname);
  if (!here) return cover();
  const destination=Number(new URLSearchParams(location.search).get('move'));
  if(Number.isInteger(destination) && destination>0 && destination<=stages.length) {
    history.replaceState(null,'','?ch='+here);
    program.arrive(here);
    return move(destination);
  }
  startCard();
})();
