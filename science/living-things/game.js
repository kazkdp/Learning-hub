(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const chapters = { 'first-look': FirstLook };
  const route = Route.create({ app: 'science/living-things.html', order: Object.keys(chapters), parked: 'y7' });
  const program = route.live(chapters);
  const asked = new URLSearchParams(location.search).get('ch');
  const here = Object.hasOwn(chapters, asked) && program.shown(asked) ? asked : '';
  const open = ch => location.assign(ch ? '?ch=' + encodeURIComponent(ch) : location.pathname);
  const adults = $('adults'), stage = $('stage'), actions = $('actions');
  const strip = Feel.strip({ text: 'feedback' });
  const demo = Turn.show({ curtain: '#42705c', top: '#f3dfb6' });
  const guard = Guard.create({ onCalmReset: g => Guard.showCalmBanner(g.message) });
  const again = demo.againButton($('again'), replay);
  again.id='watchAgain';
  $('again').insertAdjacentHTML('beforeend','<label for="watchAgain">Show me again</label>');
  const blank = () => ({
    activities: {}, answered: 0, recent: [], seen: ['pot'], prints: [], observed: [], oak: false, bud: false
  });
  let job = blank();
  const stages = here && program.open(here);
  const ladder = here && Ladder.create({
    stages, storage: program.storage(here),
    words: { item: 'question', items: 'questions', expert: 'First look' },
    rules: { gateTopNeed: 9 },
    keep: {
      save: () => ({ firstLook: job }),
      load: d => { if (d.firstLook) job = { ...blank(), ...d.firstLook }; }
    }
  });
  let phase = '', generation = 0, timer, cleanup, current, voiceToken = 0;
  let replayModel, demoPart, advance, positionCue = false, replayAfter, timerFn, remaining, dueAt;
  const voiceOn = () => Kit.setting('voice') !== false;
  const speak = words => {
    if (voiceOn()) Kit.speak(words);
  };
  const live = () => !adults.open && !document.hidden;
  // One clock per view. A tab switch or an adult visit suspends the whole wait.
  function cancel() { clearTimeout(timer); timerFn = null; }
  function pause() {
    if (timerFn) { clearTimeout(timer); remaining = Math.max(0, dueAt - Date.now()); }
  }
  function resume() {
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
  function journal(method, ...args) {
    try { window.NatureJournal?.[method](...args); } catch { /* the book is optional */ }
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
    $('stageLine').textContent = ladder ? ladder.label() : '';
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
    const el = frame('pot');
    el.setAttribute('role','img');
    el.setAttribute('aria-label','A nasturtium with a round leaf and an orange flower.');
    key('Carry on', () => {
      const to = program.next();
      if (to) open(to.ch);
      else cover();
    });
  }

  function startCard() {
    screen('cover', stages[ladder.stage-1].name);
    stage.innerHTML = front(ladder.stage);
    key('Start', () => {
      program.arrive(here);
      next();
    });
  }

  // Background position selects a single square cut from the 3 by 2 specimen sheet.
  function frame(id, flip = false) {
    const plate = FirstLook.plates[id];
    const el = document.createElement('div');
    el.className = 'frame' + (flip ? ' flip' : '');
    el.dataset.plate = id;
    if (plate.tile) {
      el.classList.add('specimens');
      el.style.backgroundPosition = `${plate.tile[0] * 50}% ${plate.tile[1] * 100}%`;
    }
    stage.append(el);
    return el;
  }
  function targets(el, callback, training = false) {
    const plate = FirstLook.plates[el.dataset.plate];
    const flip = el.classList.contains('flip');
    const nodes = {};
    const order = ['leaf','flower'].sort((a,b) => (plate[a][0] - plate[b][0]) * (flip ? -1 : 1));
    order.forEach((part,index) => {
      const [x,y,w,h] = plate[part];
      const b = document.createElement('button');
      b.className = 'hit';
      b.dataset.part = part;
      const detail = part === 'leaf' ? 'lines spreading across one surface' : 'shapes around a centre';
      b.setAttribute('aria-label', training ? part : (index ? 'Right, ' : 'Left, ') + detail);
      Object.assign(b.style, { left: (x-w/2)+'%', top: (y-h/2)+'%', width:w+'%', height:h+'%' });
      if (!plate.tile) b.innerHTML = `<span class="${part}-stalk"></span>`;
      b.onclick = () => callback(part);
      el.append(b);
      nodes[part] = b;
    });
    return nodes;
  }

  // The enlarged image uses the same coordinates as the source, including after a resize.
  function lens(el, part, x, y) {
    let glass = el.querySelector('.lens');
    if (!glass) {
      glass = document.createElement('span');
      el.append(glass);
    }
    const [cx,cy] = FirstLook.plates.pot[part];
    x = Math.max(21,Math.min(79,x ?? cx));
    y = Math.max(29,Math.min(53,y ?? cy));
    glass.className = 'lens ' + part;
    glass.style.left = x + '%';
    glass.style.top = y + '%';
    const zoom = 2.15, size = el.clientWidth * zoom;
    glass.style.backgroundSize = size + 'px auto';
    glass.style.backgroundPosition = `${glass.clientWidth/2 - size*x/100}px ${glass.clientHeight/2 - el.clientHeight*zoom*y/100}px`;
    glass.dataset.x = x;
    glass.dataset.y = y;
    glass.dataset.part = part;
  }

  // Only exploration uses the lens. A science question has two stationary choices.
  function inspect(wanted) {
    const line = `Tap the ${wanted}.`;
    screen('inspect', line);
    const el = frame('pot');
    again.hidden = false;
    demoPart = wanted;
    replayAfter = () => inspect(wanted);
    let met = false, held = null;
    function inspectPart(part, x, y) {
      cancel();
      if (part !== wanted) {
        el.querySelector('.lens')?.remove();
        actions.replaceChildren();
        met = false;
        setLine(`That’s the ${part}. ${line}`);
        return;
      }
      lens(el, part, x, y);
      const label = job.prints.includes(part) ? 'Next' : 'Make a print';
      const message = part === 'leaf' ? 'This leaf has veins.' : 'This flower has petals.';
      setLine(`${message} Tap “${label}”.`);
      if (met) return;
      met = true;
      if (!job.observed.includes(part)) job.observed.push(part);
      ladder.save();
      key(label, () => {
        if (job.prints.includes(part)) return next();
        job.prints.push(part);
        ladder.save();
        Feel.snap();
        printPage(part);
      });
    }
    el.classList.add('inspect');
    targets(el, part => inspectPart(part), true);
    const observer = new ResizeObserver(() => {
      const g = el.querySelector('.lens')?.dataset;
      if (g) lens(el, g.part, +g.x, +g.y);
    });
    observer.observe(el);
    cleanup = () => observer.disconnect();
    el.onpointerdown = e => {
      if (!e.isPrimary || !e.target.closest('.lens,.hit')) return;
      const handle = e.target.closest('.lens,.hit');
      handle.setPointerCapture(e.pointerId);
      held = { id: e.pointerId, x: e.clientX, y: e.clientY, handle };
    };
    function track(e, commit) {
      if (held?.id !== e.pointerId) return;
      if (!held.dragging && Math.hypot(e.clientX-held.x, e.clientY-held.y)<7) return;
      held.dragging = true;

      const rect = el.getBoundingClientRect();
      const x = (e.clientX-rect.left)/rect.width*100, y = (e.clientY-rect.top)/rect.height*100;
      const part = x < 48 ? 'leaf' : 'flower';
      if (!commit) lens(el, part, x, y);
      else if (x >= 0 && x <= 100 && y >= 0 && y <= 72) inspectPart(part,x,y);
      else restoreLens();
    }
    el.onpointermove = e => track(e,false);
    el.onpointerup = e => {
      track(e,true);
      if (held?.dragging) swallowDragClick(held.handle);
      held = null;
    };
    function restoreLens() {
      if (met) lens(el, wanted);
      else el.querySelector('.lens')?.remove();
    }
    el.onpointercancel = () => { restoreLens(); held = null; };
    speak(line);
    after(12000, () => {
      el.classList.add('look');
      speak(line);
    });
  }
  function drawPrint(part,prints) {
    stage.innerHTML = `<div class="mat">${GardenArt.pair()}</div>`;
    stage.querySelectorAll('svg').forEach((node,i) => {
      const kind = i ? 'flower' : 'leaf';
      node.classList.toggle('empty',!prints.includes(kind));
      node.classList.toggle('stamped',kind === part);
    });
    const stamp = document.createElement('div');
    stamp.className = 'paper-stamp '+part;
    stamp.setAttribute('aria-hidden','true');
    stamp.innerHTML = GardenArt.pair();
    stage.querySelector('.mat').append(stamp);
  }
  function printPage(part) {
    const complete = job.prints.length === 2;
    screen('print', complete ? 'A leaf and a flower. Tap Next.' : 'A flower print. Tap Next.');
    drawPrint(part,job.prints);
    speak($('line').textContent);
    key('Next', next);
    if (complete) {
      journal('keep');
      if (!Kit.getPlan()?.lockToPlan) journal('offer', actions);
    }
  }

  function oak(done) {
    screen('oak','Tap the leaf to turn it over.');
    stage.innerHTML = `<div class="mat"><button class="oak" aria-label="Turn the leaf over">${GardenArt.oak()}</button></div>`;
    const leaf = stage.querySelector('.oak');
    const turn = key('Turn over', flip);
    let finished = false;
    function flip() {
      const back = leaf.classList.toggle('flipped');
      leaf.setAttribute('aria-pressed', String(back));
      turn.textContent = back ? 'Turn back' : 'Turn over';
      setLine(back ? 'It is the same leaf. Tap Next.' : 'Here is the top again. Tap Next.');
      if (!finished) {
        finished = true;
        job.oak = true;
        ladder.save();
        key('Next', done);
      }
    }
    leaf.onclick = flip;
    speak($('line').textContent);
  }
  function bud(done) {
    const days = ['This is a bud. Tap “Next day”.', 'The petals are opening. Tap “Next day”.',
      'The flower opened over several days. Tap Next.'];
    screen('bud',days[0]);
    stage.innerHTML = `<div class="mat" data-day="0">${GardenArt.tulip()}<span class="date">Day 1</span></div>`;
    let day = 0;
    const tab = key('Next day', () => {
      day = (day+1)%3;
      stage.firstChild.dataset.day = day;
      stage.querySelector('.date').textContent = 'Day ' + (day+1);
      tab.textContent = day === 2 ? 'See again' : 'Next day';
      setLine(days[day]);
      if (day === 2 && actions.children.length === 1) {
        job.bud = true;
        ladder.save();
        key('Next', done);
      }
    });
    speak(days[0]);
  }

  // First look shares a ladder, but partial practical work belongs to one stable stage ID.
  const smallKey = 'living-things:small-visitors';
  const small = () => Kit.setting(smallKey) !== false;
  function record(n) {
    const id=stages[n-1].id;
    return job.activities[id] ||= {count:0,steps:[0,0,0],met:[],positions:[]};
  }
  function front(n) {
    if(n===1) return `<div class="mat">${GardenArt.pair()}</div>`;
    if(n===2) return FieldArt.tile(FieldArt.picture('robin'),'single');
    if(n===3) return FieldArt.bird('beak');
    if(n===4) return FieldArt.tile(FieldArt.seedling(2),'single');
    if(n===5) return FieldArt.tile(FieldArt.branch(1),'single');
    return Fieldwork.page(n);
  }
  function chooseVisitors(plan) {
    screen('visitors','Tap a set of animals.');
    stage.innerHTML=front(2);
    const choose=value=>{ Kit.setting(smallKey,value); startDemo(plan); };
    key('All seven',()=>choose(true));
    key('Bird, fish and rabbit',()=>choose(false),actions,false);
    setLine('Tap one button to choose the animals.');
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
    const first=scene||Fieldwork.demo(n,small());
    const items=[first];
    if(n===3 && !scene) items.push(Fieldwork.fit('beak',[]));
    screen('demo');
    const token=generation;
    let target;
    demo.run({
      again:!plan||plan.card==='again',parts:items.reduce((sum,i)=>sum+i.model.length,0),
      set(){ target=drawAction(first,()=>{}); },
      async act(hand) {
        for(const item of items) {
          if(item!==first) target=drawAction(item,()=>{});
          for(const words of item.model) {
            setLine(words,false);
            await hand.tell(words);
            if(words.startsWith('I tap')) {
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
    const {scenes,question}=Fieldwork.lesson(plan,state,small());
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
        if(item.finish) {
          journal('keep',n,item.finish);
          if(!Kit.getPlan()?.lockToPlan) journal('offer',actions,n);
        }
      }
      function act() {
        if(token!==generation || adults.open || phase!=='activity') return;
        phase='observed';
        reveal(item);
        remember();
        again.hidden=true;
        setLine(item.result+' Tap Next.');
        finish();
      }
      const b=drawAction(item,act);
      if(!b) finish();
      else {
        again.hidden=false;
        replayAfter=show;
        replayModel=item;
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
    note.textContent=ladder.label().split(':')[0]+'. Watch me do the first one.';
    box.append(note);
    speak('Here’s a new puzzle.');
    after(2000,()=>plan.stage===1?demonstrate(plan):fieldDemo(plan.stage,plan,next));
  }


  // Replay the actual still question, including its arrangement, without awarding a result.
  function modelAnswer(q) {
    screen('demo');
    const token=generation;
    demo.run({
      again:true,parts:2,
      set(){stage.innerHTML=q.html;},
      async act(hand) {
        const b=stage.querySelector('[data-part="'+q.target+'"]');
        const say=async line=>{setLine(line,false);await hand.tell(line);hand.bead();};
        await say(q.line.replace(/^Tap /,'I tap '));
        await hand.tap(b);
        b.classList.add('found');
        if(q.done) stage.innerHTML=q.done;
        await say(q.shown);
      },
      yours(){if(token===generation) ask(q,true);}
    });
  }
  function replay() {
    if (demo.on || !ladder) return;
    if (phase === 'question') {
      current.support = 'assisted';
      guard.noteHint();
    }
    const n = phase === 'question' ? current.plan.stage : phase === 'inspect' ? 1 : ladder.stage;
    if (phase==='question' && current.kind==='field') return modelAnswer(current);
    if (n > 1) return fieldDemo(n,null,again.hidden ? next : replayAfter,replayModel);
    if (again.hidden) return demonstrate(null, next);
    demonstrate(null, replayAfter, demoPart);
  }
  function demonstrate(plan, resumeLesson, part = 'flower') {
    const other = part === 'flower' ? 'leaf' : 'flower';
    const repeat = !plan || plan.card === 'again';
    let board, parts;
    screen('demo');
    const token = generation;
    demo.run({
      again: repeat, parts: 5,
      set() {
        board = frame('pot');
        parts = targets(board, () => {}, true);
        setLine('A plant with a leaf and a flower.', false);
      },
      async act(hand) {
        const tell = async words => { setLine(words,false); await hand.tell(words); hand.bead(); };
        await hand.go(parts[other], { low: .52 });
        await tell(`I can see a ${other}.`);
        await tell(`I tap the ${part} to look closer.`);
        await hand.tap(parts[part], { low: .5 });
        lens(board,part);
        await tell(part === 'flower' ? 'I can see its petals.' : 'I can see its veins.');
        const stamp = key('Make a print', () => {});
        await tell('I tap “Make a print”.');
        await hand.tap(stamp);
        actions.replaceChildren();
        drawPrint(part,[part]);
        await hand.wait(900);
        await tell(`I made a ${part} print on paper.`);
      },
      yours() {
        if (token !== generation) return;
        if (plan) ladder.shown(plan);
        if (resumeLesson) resumeLesson();
        else inspect('flower');
      }
    });
  }

  // Keep the exact outline and colour on the paper press. Do not substitute
  // the round nasturtium print for a maple or beech leaf.
  function specimen(el, part) {
    const plate = FirstLook.plates[el.dataset.plate];
    const [x,y] = plate[part];
    const [column, row] = plate.tile;
    const w = .48, h = .73;
    const crop = document.createElement('span');
    crop.className = 'sample';
    crop.style.backgroundSize = `${300/w}% ${200/h}%`;
    crop.style.backgroundPosition =
      `${100*(column + x/100 - w/2)/(3-w)}% ${100*(row + .5 - h/2)/(2-h)}%`;
    if (el.classList.contains('flip')) crop.style.transform = 'scaleX(-1)';
    return crop;
  }

  // Pointer capture keeps a fast drag on its piece even if the first move
  // is already beyond the edge. The release must not also count as a tap.
  function swallowDragClick(node) {
    const swallow = event => event.stopImmediatePropagation();
    node.addEventListener('click',swallow,{once:true,capture:true});
    setTimeout(() => node.removeEventListener('click',swallow,true),0);
  }

  // A deliberate tap and a drop in the press have identical science value.
  function benchDrag(el, nodes, press, answer) {
    let drag = null;
    const clear = () => { drag?.ghost?.remove(); drag = null; };
    cleanup = clear;
    for (const [part, node] of Object.entries(nodes)) {
      node.style.touchAction = 'none';
      node.onpointerdown = e => {
        if (!e.isPrimary || node.disabled) return;
        node.setPointerCapture(e.pointerId);
        drag = { x:e.clientX, y:e.clientY, id:e.pointerId };
      };
      node.onpointermove = e => {
        if (drag?.id !== e.pointerId) return;
        if (!drag.ghost) {
          if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9) return;
          const ghost = document.createElement('span');
          ghost.className = 'drag-copy';
          ghost.style.width = press.offsetWidth + 'px';
          ghost.append(specimen(el,part));
          document.body.append(ghost);
          drag.ghost = ghost;
        }
        const r = press.getBoundingClientRect();
        drag.near = e.clientX > r.left-18 && e.clientX < r.right+18 && e.clientY > r.top-18 && e.clientY < r.bottom+18;
        drag.ghost.style.left = (drag.near ? r.left+r.width/2 : e.clientX)+'px';
        drag.ghost.style.top = (drag.near ? r.top+r.height/2 : e.clientY)+'px';
      };
      node.onpointerup = e => {
        if (drag?.id !== e.pointerId) return;
        if (drag.ghost) {
          swallowDragClick(node);
          if (drag.near) answer(part, true);
        }
        clear();
      };
      node.onpointercancel = clear;
    }
  }

  function introduce(q) {
    // Keep the same colour on both sides. Remove all labels before the check.
    const plate = FirstLook.plates[q.id];
    const description = plate.colour ? `A ${plate.colour} leaf and a ${plate.colour} flower.` :
      q.id === 'apple' ? 'A flower on this tree is called blossom.' : 'Another plant with a leaf and a flower.';
    const message = description + ' Tap Next.';
    screen('meet',message);
    const el = frame(q.id, q.flip);
    const labels = targets(el, describe, true);
    function describe(part) {
      for (const node of Object.values(labels)) node.classList.remove('examined');
      labels[part].classList.add('examined');
      setLine(`This is a ${part}. Tap Next.`);
    }
    speak(message);
    key('Next', () => {
      job.seen.push(q.id);
      ladder.save();
      ask(q);
    });
  }

  function ask(q, returning = false) {
    screen('question', q.line);
    current = q;
    const field=q.kind==='field';
    let el,nodes;
    if(field) {
      stage.innerHTML=q.html;
      el=stage.firstElementChild;
      nodes={};
      for(const node of el.querySelectorAll('[data-part]')) {
        const part=node.dataset.part;
        nodes[part]=node;
        node.onclick=()=>answer(part);
        if(!node.hasAttribute('aria-label')) {
          const neutral={young:'June',large:'August',blossom:'April',bud:'March',three:'Three leaves',two:'Two leaves',
            fish:'Fins and a tail',rabbit:'Two long ears',robin:'Feathers and a beak',ladybird:'Spotted back',
            snail:'Spiral shell',earthworm:'Long ringed body',butterfly:'Patterned wings',leaf:'A blade with veins',
            stone:'Smooth grey object',beak:'Pointed bill',wing:'Folded feathers',feet:'Toes'};
          node.setAttribute('aria-label',neutral[part]||part);
        }
      }
    } else {
      el=frame(q.id,q.flip);
      nodes=targets(el,part=>answer(part));
    }
    if(q.plan.stage!==ladder.stage) $('stageLine').textContent='Practice · '+stages[q.plan.stage-1].name;
    const right = nodes[q.target];
    let press;
    if (q.kind === 'bench') {
      press = document.createElement('div');
      press.className = 'press';
      press.setAttribute('aria-hidden','true');
      actions.append(press);
      benchDrag(el,nodes,press,answer);
    }
    again.hidden = false;
    demoPart = q.target;
    replayAfter = () => ask(q,true);
    if (!returning) {
      guard.startItem();
      q.support = 'none';
      q.missed = false;
      q.used = [];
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
      after(12000, () => settle(true));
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
      const first = field ? q.labels[part] : part === 'leaf' ? 'This is a leaf.' : 'This is a flower.';
      setLine(first+' '+q.line,false);
      if (voiceOn()) Kit.speakThen(first, 3200).then(() => {
        if (token === voiceToken && phase === 'question') speak(q.hint);
      });
      after(5000,cue);
    }
    function answer(part,dropped = false) {
      if (phase !== 'question' || nodes[part].disabled || adults.open) return;
      const slot = field ? Object.keys(nodes).indexOf(part) : (part === q.target) === q.left ? 'left' : 'right';
      if (!guard.checkTap(slot).allow) return;
      if (part === q.target) { q.dropped = dropped; return settle(false); }
      q.missed = true;
      q.used.push(part);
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
      if(q.done) {
        stage.innerHTML=q.done;
        stage.firstElementChild.classList.add('fitted');
        Feel.snap();
      }
      if (press) {
        press.append(specimen(el,q.target));
        const from = right.getBoundingClientRect(), to = press.getBoundingClientRect();
        if (!Feel.calm() && !q.dropped) {
          const x = from.left+from.width/2-to.left-to.width/2;
          const y = from.top+from.height/2-to.top-to.height/2;
          press.firstChild.animate([{translate:`${x}px ${y}px`},{translate:'0px 0px'}],
            { duration:530, easing:'ease-in-out' });
        }
        press.classList.add('filled');
        Feel.snap();
      }
      const clean = !q.missed && !shown;
      const g = guard.finishItem(clean);
      positionCue = g.positionBias;
      const st = stages[q.plan.stage-1];
      const meta = { stageId: st.id, branch: st.branch, band: st.band, step: q.plan.step,
        ms: g.ms, impulsive:g.impulsive, hints:g.hints,
        support: shown ? 'assisted' : q.support, prompt:q.line + ' · ' + (field ? st.name : FirstLook.plates[q.id].name) };
      const skill = field ? (q.skill || st.skill) : q.kind === 'bench' ? 'Matching plant prints' :
        q.target === 'leaf' ? 'Finding leaves' : 'Finding flowers';
      const id = [st.id,q.id,q.target].join('/');
      if (clean) Stars.win(skill,id,meta);
      else Stars.miss(skill,id,meta);
      if (!g.impulsive && field) {
        const state=record(q.plan.stage);
        delete state.pending;
        state.count++;
        state.steps[q.plan.step]++;
        state.last=q.target;
        state.positions=[...state.positions.slice(-8),Object.keys(nodes).indexOf(q.target)];
      } else if (!g.impulsive) {
        job.answered++;
        job.recent.push({id:q.id,target:q.target,left:q.left,met:q.met});
        job.recent = job.recent.slice(-9);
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
    if (q.missed) {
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
      speak(q.line);
    });
  }


  function blocked() {
    return !program.shown(here) || !!HubCore.checkPlanAccess(Kit.getPlan(), Kit.activity())?.locked;
  }

  function end(expert) {
    if (!expert) Stars.done({ kind:'sitting', fullSitting:true, quiet:true });
    const words = expert ? 'First look expert!' : `That’s ${ladder.sitting()} questions!`;
    const choice = 'Tap Next to keep going or tap Home to stop.';
    const box = card(words + (expert ? ' 🏆' : ' 🎉'),choice);
    const buttons = document.createElement('div');
    buttons.className = 'end-choice';
    box.append(buttons);
    key('🏠 Home', () => location.assign('../index.html'), buttons, false);
    key('Next', () => {
      const to = program.onward(here);
      if (to) return open(to.ch);
      if (!expert) ladder.newSitting();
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
    if (ladder.sitting() >= ladder.RULES.sitting) return end(false);
    if (ladder.stage===1 && ladder.state.seen.includes(1)) {
      if (!job.prints.includes('flower')) return inspect('flower');
      if (job.answered >= 1 && !job.prints.includes('leaf')) return inspect('leaf');
    }
    let plan = ladder.next();
    // Consume the paired review request without opening a skipped stage.
    if(plan.card==='review' && !ladder.state.seen.includes(plan.stage)) plan=ladder.next();
    if (plan.card === 'end' || plan.card === 'expert') return end(plan.card === 'expert');
    if (plan.card) {
      if(plan.stage===2 && Kit.setting(smallKey)==null) return chooseVisitors(plan);
      return startDemo(plan);
    }
    // A parent can start at any stage. Never test earlier material skipped by that choice.
    const copying=ladder.stage>1 && record(ladder.stage).count===0;
    if((plan.review || plan.warm) && (!ladder.state.seen.includes(plan.stage) || copying)) {
      plan={stage:ladder.stage,step:ladder.step,warm:true};
    }
    if(plan.stage>1) return teachField(plan);
    function play() {
      const q = FirstLook.choose(plan,job);
      if (q.met) introduce(q);
      else ask(q);
    }
    if (ladder.stage===1 && job.answered >= 2 && !job.oak) return oak(play);
    if (ladder.stage===1 && job.answered >= 4 && !job.bud) return bud(play);
    play();
  }

  function soundLabels() {
    const sound = Kit.soundsOn(), voice = voiceOn(), on = sound || voice;
    $('soundBtn').firstElementChild.textContent = on ? '🔔' : '🔕';
    $('soundBtn').lastElementChild.textContent = on ? 'Sound on' : 'Sound off';
    $('soundBtn').setAttribute('aria-pressed',String(on));
    $('sounds').textContent = sound ? 'Sounds on' : 'Sounds off';
    $('voice').textContent = voice ? 'Voice on' : 'Voice off';
    if (!voice) Kit.stopSpeaking();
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
    for (const start of route.STARTS) {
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
        () => program.choose(t.ch));
    }
  }
  function panel() {
    if (here && blocked()) return open('');
    pause();
    routePanel();
    journal('settings',$('journalSettings'));
    const visitorButton=$('visitorMode');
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
      const p = ladder.panel();
      $('place').textContent = p.where;
      $('rule').textContent = p.rule;
      $('record').textContent = p.skills.map(k => `${k.name} · ${k.f} of ${k.t} right first time`).join(' · ');
      $('jump').replaceChildren(...p.stages.map(s => new Option(`${s.n}. ${s.name}`,s.n,s.current,s.current)));
      $('reset').textContent = 'Start this topic again';
      $('easier').disabled = ladder.step === 0;
      $('harder').disabled = ladder.step === ladder.topStep(ladder.stage);
      const looks = $('lookAgain');
      looks.replaceChildren();
      // Optional activities interrupt neither a scored turn nor the current sitting.
      if (phase === 'cover' && ladder.stage===1 && (job.oak || job.bud)) {
        if (job.oak) key('Turn a leaf', () => { adults.close(); oak(startCard); }, looks, false);
        if (job.bud) key('Open a flower', () => { adults.close(); bud(startCard); }, looks, false);
      }
      if (!Kit.getPlan()?.lockToPlan && phase !== 'question') journal('offer',looks);
    }
    adults.showModal();
  }
  function change(act) {
    adults.close();
    demo.stop();
    screen('changing');
    if (ladder.sitting() >= ladder.RULES.sitting) ladder.newSitting();
    act();
    next();
  }
  $('go').onclick = () => change(() => {
    // Moving back from a completed chapter must resume here on reload.
    if(+$('jump').value < stages.length && ladder.state.expert) {
      ladder.state.expert=false;
      ladder.state.expertAt='';
      ladder.state.checkedAt='';
    }
    ladder.moveTo(+$('jump').value);
  });
  $('easier').onclick = () => change(() => ladder.easier());
  $('harder').onclick = () => change(() => ladder.harder());
  $('show').onclick = () => {
    adults.close();
    if (phase === 'cover' || !ladder.state.seen.includes(ladder.stage)) change(() => program.arrive(here));
    else if (!again.hidden) replay();
    else {
      demo.stop();
      if(ladder.stage===1) demonstrate(null,next);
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
  Feel.keys('.pp-key,.hit,.spot,.activity-tap,#hear');
  window.LivingThingsGame = { ladder, route, program, demo, get phase(){ return phase; },
    get question(){ return phase === 'question' ? current : null; }, get job(){ return job; } };
  if (here && blocked()) return open('');
  if (asked && !here) return location.replace(location.pathname);
  if (!here) return cover();
  startCard();
})();
