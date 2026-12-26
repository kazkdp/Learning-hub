function Reception({
  route,
  program,
  here,
  open,
  chapters,
  asked,
  stage,
  strip,
  guard,
  adults
}) {
  const $ = id => document.getElementById(id);
  const world = Garden.create(stage),
    ollie = Turn.show({
      curtain: '#42705c',
      top: '#f3dfb6'
    });
  // "Show me again": one Ollie, in the corner. He is there whenever there is something to show.
  let showAgain;
  const corner = ollie.againButton($('room'), () => showAgain?.());
  const helper = fn => {
    showAgain = fn;
    corner.hidden = !fn;
  };
  const player = LessonPlayer.create(world, strip, helper),
    board = Board.create({
      world,
      strip,
      guard,
      player,
      ollie,
      helper
    });
  const scene = LivingScene.create({ stage, strip, guard, ollie, helper });
  const stages = here && program.open(here),
    params = new URLSearchParams(location.search);
  const plants = here === 'plants', animals = here === 'animals';
  const topic = chapters[here]?.title || 'First look';
  const stageId = n => stages[n - 1].id;
  const paperLesson = n => LivingScene.lessons[stageId(n)];
  const rows = n => paperLesson(n)?.questions || Lessons.questions[stageId(n)];
  const blank = () => ({
    seen: [],
    met: [],
    turns: 0,
    history: [],
    counts: {}
  });
  let state = blank(),
    current, phase;
  const ladder = here && Ladder.create({
    stages,
    storage: program.storage(here),
    rules: {
      gateTopNeed: 9
    },
    words: {
      item: 'question',
      items: 'questions',
      expert: topic
    },
    keep: {
      save: () => ({
        reception: state
      }),
      load: d => {
        state = {
          ...blank(),
          ...d.reception
        }
      }
    }
  });
  const save = () => ladder.save();
  const blocked = () => here && (!program.shown(here) || HubCore.checkPlanAccess(Kit.getPlan(), Kit
      .activity())
    ?.locked);
  const lead = (label, fn) => {
    const b = player.key(label, fn);
    b.classList.add('is-lead');
    return b
  };
  const speak = text => {
    if (Kit.setting('voice') !== false) Kit.speak(text)
  };

  function reset(name) {
    phase = name;
    current = null;
    Keepsakes.stop();
    scene.stop();
    board.stop();
    world.clear();
    $('room').dataset.screen = name;
    $('line').textContent = '';
    $('stageLine').textContent = ladder ? ladder.label() : '';
  }
  async function home() {
    reset('cover');
    await world.look('garden','garden',0);
    Keepsakes.draw(world, Math.max(0,program.program().garden || 0), program.program());
    $('line').textContent = 'Living Things';
    lead('Carry on', () => open(program.next()?.ch || 'first-look'));
  }

  function start() {
    reset('cover');
    $('line').textContent = paperLesson(ladder.stage)?.title || stages[ladder.stage - 1].name;
    cover();
    const go = () => {
      program.arrive(here);
      next();
    };
    // He pressed Next in the topic before this one: carry straight on.
    if (params.has('go')) {
      history.replaceState(null, '', '?ch=' + here);
      go();
    } else lead('Start', go);
  }

  // The garden as he has grown it so far.
  async function cover() {
    const paper = paperLesson(ladder.stage);
    if (paper) return scene.cover(stage.querySelector('.window'), paper);
    const first = !animals && !plants && ladder.stage === 1;
    await world.look('garden', 'garden', 0);
    if (phase !== 'cover') return;
    const n = Math.max(first && state.seen.includes(1) ? 1 : 0, program.program().garden || 0, plants || animals ? 6 : ladder.stage-1);
    Keepsakes.draw(world,n,program.program());
  }

  // A lesson on the board: Ollie shows it, then he does the same thing himself, then the questions.
  function story(n, replay = false) {
    const paper = paperLesson(n);
    const lesson = paper || Lessons.board[stageId(n)],
      done = state.seen.includes(n);
    const last = replay && state.lastShow?.[stageId(n)];
    const demo = last && lesson.arrive?.[last];
    scene.stop();
    if (paper) board.stop();
    const presenter = paper ? scene : board;
    presenter.show(lesson, {
      demo: demo || lesson.show,
      again: done,
      async yours() {
        if (demo && !state.pending) return next();
        if (replay && state.pending) return ask();
        if (!paper) for (const task of lesson.yours) await new Promise(resolve => board.question({...task}, {
          free: true,
          done: resolve
        }));
        if (!done) state.seen.push(n);
        (state.lastShow ||= {})[stageId(n)] = 1;
        ladder.shown({
          stage: n,
          card: 'new'
        });
        state.history = [];
        save();
        next(true);
      }
    });
  }
  async function end(finished, completed = 0) {
    reset('cover');
    const count = state.turns;
    state.turns = 0;
    ladder.newSitting();
    save();
    Stars.done({
      kind: 'sitting',
      fullSitting: true,
      quiet: true
    });
    const closing=animals && finished && completed===Animals.STAGES.length;
    if(closing){
      await Keepsakes.finale(board,program.program());
      if(phase!=='cover')return;
    }else{
      const line = (finished ? topic + ' expert!' : 'That’s ' + count + ' questions!') +
        ' Shall we keep going?';
      $('line').textContent = line;
      speak(line);
      player.key('🏠 Home', () => location.assign('../index.html'));
    }
    // One press and the next lesson begins.
    lead('Next', () => {
      const to = finished && program.next()?.ch;
      if (to && to !== here) location.assign('?ch=' + to + '&go=1');
      else if(closing) open('');
      else next();
    });
    if(closing)return;
    const progress = Math.max(program.program().garden || 0, completed || ladder.stage-1);
    if (paperLesson(ladder.stage)) cover();
    else world.look('garden','garden',0).then(()=>phase==='cover' && Keepsakes.draw(world,progress,program.program()));
  }
  async function next(first = false) {
    if (blocked()) return open('');
    if (state.newStage && !first) {
      const n = state.newStage;
      if (animals) program.save({ wildlife: Math.max(n, program.program().wildlife || 0) });
      if (plants) {
        const page = Lessons.board[stageId(n)];
        program.save({
          plots: [...new Set([...(program.program().plots || []), stageId(n)])]
        });
        if (!paperLesson(n) && page?.gift) {
          board.lesson = page;
          await new Promise(done => board.question({
            ...page.gift,
            chosen: (id,x) => program.save({flower:{id:id.replace('@','').replace('Root',''),x}})
          }, {free:true,done}));
        }
      }
      delete state.newStage;
      program.save({
        garden: Math.max(plants || animals ? 6 : n, program.program().garden || 0)
      });
      if (here === "habitats" && stageId(n) === "people-help") await Keepsakes.evening(board,program.program());
      else if (plants && stageId(n) === "seeds-travel") await Keepsakes.breeze(board,program.program());
      else if (plants && n === 8) await Keepsakes.finish(board,program.program(),8);
      else if (here === 'habitats' && n === 6) await Keepsakes.finish(board,program.program(),6);
      return end(n === chapters[here].STAGES.length, n);
    }
    if (state.turns >= Math.min(9,ladder.RULES.sitting) && !first) return end(false);
    if (state.pending && !first) {
      const {plan,id} = state.pending;
      if (state.pending.board && plan && stages[plan.stage-1] && rows(plan.stage).some(q => q.id === id && !!q.day === !!(paperLesson(plan.stage) && plan.review))) return ask();
      delete state.pending;
    }
    let plan = first ? {
      stage: ladder.stage,
      step: 0,
      warm: ladder.step > 0
    } : ladder.next();
    if (plan.card === 'end' || plan.card === 'expert') return end(plan.card === 'expert');
    if (plan.card === 'review') plan = ladder.next();
    if (!state.seen.includes(ladder.stage) || plan.card === 'again') return story(ladder.stage);
    if (plan.card || !state.seen.includes(plan.stage)) plan = {
      stage: ladder.stage,
      step: ladder.step
    };
    const paper = paperLesson(plan.stage);
    if (paper) {
      // Reviews have their own pool, independent of the current practice step.
      const item = LivingScene.pick(paper,plan,state,first);
      state.pending = {board:true,...item,plan};
      save();
      return ask();
    }
    let list = Lessons.questions[stageId(plan.stage)];
    let item = LessonPlayer.pick(list, plan.step + 1, state, first);
    if (!item) {
      // A review can have fewer legal alternatives than the current step.
      plan = {
        stage: ladder.stage,
        step: ladder.step,
        warm: true
      };
      list = Lessons.questions[stageId(plan.stage)];
      item = LessonPlayer.pick(list, ladder.step + 1, {...state,history:[]});
    }
    const activeLesson = Lessons.board[stageId(plan.stage)];
    const arrival = Object.keys(activeLesson?.arrive || {}).find(step => +step <= plan.step+1 && !state.met.includes(stageId(plan.stage)+'/'+step));
    // First practice makes room for each name he did not hang in his unmarked go.
    if (activeLesson?.known && plan.step === 0) {
      const tags = list.filter(q => q.step === 1 && q.kind === 'tag');
      const named = [...activeLesson.yours, ...tags.filter(q => state.counts[q.id])]
        .filter(q => q.kind === 'tag').flatMap(q => Object.keys(q.put));
      const needed = tags.find(q => Object.keys(q.put).some(key => !named.includes(key)) && q.id !== state.history.at(-1)?.id);
      if (needed) item = {id:needed.id, order:needed.tray};
    }
    if (arrival) {
      // Some arrivals show a new example without introducing a new name.
      const intro = activeLesson.later?.[arrival]?.length
        ? list.find(q => q.step === +arrival && q.kind === 'tag' && q.tray.includes(activeLesson.later[arrival][0]))
        : list.find(q => q.step === Number(arrival));
      item = {id:intro.id, order:intro.tray};
    }
    const row = Lessons.questions[stageId(plan.stage)].find(q => q.id === item.id);
    if (row.step !== plan.step + 1) plan = {
      ...plan,
      step: row.step - 1,
      warm: true
    };
    state.pending = {board:true,...item,plan};
    save();
    ask();
  }
  async function ask() {
    const q = {
        ...rows(state.pending.plan.stage).find(row => row.id === state.pending.id),
        ...state.pending
      },
      {
        plan
      } = q,
      paper = paperLesson(plan.stage),
      lesson = paper || Lessons.board[stageId(plan.stage)];
    if (paper) board.stop();
    else scene.stop();
    if(q.deal){
      const set=q.deal((state.counts[q.id]||0)%5);
      Object.assign(q,set,{tip:set.clues,order:q.order.map(id=>set.tray[q.tray.indexOf(id)])});
    }
    const step = q.step, key = stageId(plan.stage)+'/'+step;
    if (lesson.arrive?.[step] && !state.met.includes(key)) {
      return board.show(lesson,{demo:lesson.arrive[step],yours(){
        state.met.push(key);
        (state.lastShow ||= {})[stageId(plan.stage)] = step;
        save();
        ask();
      }});
    }
    phase = 'question';
    current = q;
    $('stageLine').textContent = ladder.label();
    q.save = () => {
      Object.assign(state.pending, {
        prompted: q.prompted,
        misses: q.misses,
        used: q.used,
        progress: q.progress
      });
      save()
    };
    q.record = (clean, g) => {
      const st = stages[plan.stage - 1];
      const meta = {
        stageId: st.id,
        branch: st.branch,
        band: st.band,
        step: plan.step,
        ms: g.ms,
        impulsive: g.impulsive,
        hints: g.hints,
        support: g.support,
        prompt: q.ask
      };
      if (clean) Stars.win(st.skill, q.id, meta);
      else Stars.miss(st.skill, q.id, meta);
      LessonPlayer.remember(state, {
        id: q.id,
        kind: q.kind,
        place: q.place,
        view: q.view
      });
      state.turns++;
      delete state.pending;
      const before = ladder.stage,
        expert = ladder.state.expert;
      ladder.result(plan, clean, meta);
      if (ladder.stage > before || (!expert && ladder.state.expert)) {
        state.newStage = before;
        program.save({
          garden: Math.max(plants || animals ? 6 : before, program.program().garden || 0)
        });
      }
      save();
    };
    const presenter = paper ? scene : board;
    if (!paper) board.lesson = lesson;
    presenter.question(q, {
      done: () => next(),
      again: () => story(plan.stage, true)
    });
  }

  function change(fn) {
    adults.close();
    Keepsakes.stop();
    scene.stop();
    board.stop();
    delete state.pending;
    delete state.newStage;
    state.turns = 0;
    ladder.newSitting();
    fn();
    save();
    start();
  }

  function move(n) {
    if (n > stages.length) {
      program.choose(here);
      return location.assign('?ch=' + here + '&move=' + n)
    }
    change(() => {
      ladder.state.expert = false;
      ladder.moveTo(n);
      state.seen = state.seen.filter(i => i !== n)
    });
  }

  function soundLabels() {
    const sound = Kit.soundsOn(),
      voice = Kit.setting("voice") !== false,
      on = sound || voice;
    $('soundBtn').firstElementChild.textContent = on ? '🔔' : '🔕';
    $('soundBtn').lastElementChild.textContent = on ? 'Sound on' : 'Sound off';
    $('soundBtn').setAttribute('aria-pressed', String(on));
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
      const b = key(text, () => {
        act();
        routePanel();
      }, box, selected);
      b.setAttribute('aria-pressed', String(selected));
    }
    heading('Start around');
    for (const start of route.STARTS) {
      if (Object.values(chapters).some(ch => ch.STAGES.some(st => st.band === start.id))) {
        option(start.name, (program.program().startAt || 'eyfs') === start.id, () => program.startAround(start
          .id));
      }
    }
    heading('Work on one topic');
    const topics = program.topics();
    option('Let the app choose', !topics.some(t => t.chosen), () => program.choose(''));
    for (const t of topics) {
      if (t.year === null) key(t.title + ' · Practise again', () => open(t.ch), box, false);
      else option(`${t.title} · ${Route.yearName(t.year)} · ${t.stage} of ${t.of} done`, t.chosen,
        () => {
          program.choose(t.ch);
          if (here && here !== t.ch) open(t.ch);
        });
    }
  }
  const key = (label, fn, host, selected) => {
    const b = player.key(label, fn, host);
    if (selected) b.classList.add('is-lead');
    return b
  };
  const voiceOn = () => Kit.setting('voice') !== false;


  function panel() {
    $('eggTip').hidden = !animals || stageId(ladder.stage) !== 'right-food';
    if (here && blocked()) return open('');
    routePanel();
    $('lessonControls').hidden = !ladder;
    if (ladder) {
      document.querySelector('#lessonControls h3').textContent = topic;
      const p = ladder.panel();
      $('place').textContent = p.where;
      $('rule').textContent = p.rule;
      $('record').textContent = p.skills.map(k => `${k.name} · ${k.f} of ${k.t} right first time`).join(
        ' · ');
      $('jump').replaceChildren(...chapters[here].STAGES.map((s, i) => new Option(
        `${s.ref || i+1}. ${s.name}`,
        i + 1, i + 1 === ladder.stage, i + 1 === ladder.stage)));
      $('reset').textContent = 'Start this topic again';
      $('easier').disabled = ladder.step === 0;
      $('harder').disabled = ladder.step === ladder.topStep(ladder.stage);
    }
    adults.showModal();
  }
  $('easier').onclick = () => change(() => ladder.easier());
  $('harder').onclick = () => change(() => ladder.harder());
  $('soundBtn').onclick = () => {
    const on = !Kit.soundsOn() && !voiceOn();
    Kit.setting('sounds', on);
    Kit.setting('voice', on);
    soundLabels();
  };
  $('sounds').onclick = () => {
    Kit.setting('sounds', !Kit.soundsOn());
    soundLabels();
  };
  $('voice').onclick = () => {
    Kit.setting('voice', !voiceOn());
    soundLabels();
  };
  $('hear').onclick = () => scene.hear() || speak($('line').textContent);
  $('gpBtn').onclick = panel;
  $('go').onclick = () => move(+$('jump').value);
  $('show').onclick = () => {
    adults.close();
    story(ladder.stage, true)
  };
  $('reset').onclick = () => {
    if ($('reset').textContent.startsWith('Tap again')) change(() => {
      state = blank();
      ladder.restart();
      program.save({
        ...(animals ? {wildlife: 0} : plants ? {
          plots: [],
          flower: null
        } : {
          garden: -1
        })
      })
    });
    else $('reset').textContent = 'Tap again to start over'
  };
  soundLabels();
  Feel.keys('.pp-key,.thing,.targets button,#hear');
  window.LivingThingsGame = {
    ladder,
    route,
    program,
    board,
    scene,
    get phase() {
      return phase
    },
    get job() {
      return state
    },
    get question() {
      return current
    }
  };
  if (asked && (!here || blocked())) return open('');
  if (!here || blocked()) return home();
  if (+params.get('move') > 0 && +params.get('move') <= stages.length) {
    history.replaceState(null, '', '?ch=' + here);
    return move(+params.get('move'));
  }
  start();
}
