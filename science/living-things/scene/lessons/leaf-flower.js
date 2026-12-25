LivingScene.lessons['leaf-flower'] = (() => {
  const stem = 'The *stem* holds the plant up.';
  const leaf = 'A *leaf* is flat, and it grows from the stem.';
  const flower = 'This is the *flower*.';
  function start({w},species = 'sunflower') {
    const plant = Object.assign(w.S,w.adult(species));
    w.look(plant.y,480,plant.span); w.moveCam(0,true);
    return plant.walker = LivingScene.ladybird(w,plant);
  }
  function screen(w,point) { return w.toPic(point.x,point.y); }
  const show = {
    parts:2,
    set(api) { start(api); },
    async act(api,s) {
      const {w,c} = api, lady = w.S.walker;
      const ui = LivingScene.gestures(api);
      const bug = ui.mark('ladybird',() => screen(w,lady.position()));
      await s.go(bug,{low:.5}); s.hold(true);
      for (const [i,text] of [[0,'I take my ladybird up the *stem*.'],[4,'Now she’s on a *leaf*.']]) {
        const to = lady.parts()[i];
        const goal = ui.mark(to.name,() => screen(w,lady.point(to)));
        c.write(text);
        await Promise.all([s.tell(text.replaceAll('*','')),s.go(goal,{low:.5,ms:1350,move:()=>lady.follow(to)})]);
        await lady.walk(to); s.bead();
      }
      s.hold(false); await s.wait(650); ui.clear();
    }
  };

  async function walk(api,name,line,result = {},plant = api.w.S) {
    const {w,c,pic} = api, lady = plant.walker, ui = LivingScene.gestures(api);
    const project = p => w.toPic(p.x+(plant.x || 0),p.y);
    const here = () => project(lady.position());
    const handle = ui.mark('ladybird',here,'walker');
    const parts = lady.parts(), goal = parts.find(t => t.name === name && (name !== 'leaf' || t.branch === 3));
    const buttons = parts.map(t => {
      const el = ui.mark(t.name,() => project(lady.point(t)));
      el.dataset.walk = t.name;
      return el;
    });
    // Pointer positions use the veins, even where the bigger touch areas overlap.
    const spot = e => {
      const p = w.toWorld(e.clientX,e.clientY); p.x -= plant.x || 0;
      return lady.nearest(p);
    };
    const to = () => project(lady.point(goal));
    const b = lady.bug, initial = b.s, origin = b.d;
    const hint = ui.cue('drag',here,to,k => {
      if (b.branch == null) b.s = w.clamp(initial+Math.sign(goal.s-initial)*k*31,0,plant.len);
      else b.d = Math.max(0,origin-k*29);
    },[Math.sign(here().x-w.width/2 || 1)*(145*w.cam.s+54),0]);
    let hold, busy = false;
    await new Promise(done => {
      const arm = () => c.ready(line,()=>handle,()=>buttons[parts.indexOf(goal)],()=>take(goal,true),result.noteHelp);
      async function take(t,shown = false) {
        if (busy || (!shown && result.allow && !result.allow(t))) return;
        busy = true; hint.finish(); c.quiet();
        if (shown) result.assist?.();
        if (t.name !== name) {
          if (!result.wrong) await lady.walk(t);
          else { result.wrong(t); await w.wait(.7); }
          busy = false; arm();
          if (result.misses >= 2) buttons[parts.indexOf(goal)].classList.add('scene-glow');
          if (result.misses >= 4) take(goal,true);
          return;
        }
        hint.clear(); await lady.walk(t);
        w.note(660,0,.21,.045); ui.clear(); done();
      }
      buttons.forEach((el,i) => { el.onclick = e => { if (!e.detail) take(parts[i]); }; });
      handle.onclick = hint.tag.onclick = e => { if (!e.detail) take(goal); };
      pic.onpointerdown = e => {
        if (busy || hold) return;
        c.stir(); hint.finish(); lady.stop(); pic.setPointerCapture(e.pointerId);
        const tag = e.target.closest('.paper-cue'), a = c.inPage(here());
        hold = {x:e.clientX,y:e.clientY,tag,id:e.pointerId,dx:tag?a.x-e.clientX:0,dy:tag?a.y-e.clientY:0};
      };
      pic.onpointermove = e => {
        if (hold?.id !== e.pointerId) return;
        c.stir();
        if (Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>6) hold.drag = true;
        if (hold.drag) lady.follow(spot({clientX:e.clientX+hold.dx,clientY:e.clientY+hold.dy}));
      };
      pic.onpointerup = pic.onpointercancel = e => {
        if (hold?.id !== e.pointerId) return;
        const {drag,tag,dx,dy} = hold; hold = null; lady.stop();
        if (e.type === 'pointercancel') return;
        const t = spot({clientX:e.clientX+dx,clientY:e.clientY+dy}), p = project(lady.point(t)), a = here(), end = c.inPage(p);
        if (!drag && tag) return take(goal);
        if (Math.hypot(end.x-e.clientX-dx,end.y-e.clientY-dy)>Math.max(44,w.cam.s*108)) return;
        // Releasing part way along a route is a pause, never a teleport.
        if (drag) {
          if (Math.hypot(p.x-a.x,p.y-a.y)>32 || (t.branch != null && b.branch !== t.branch)) return;
          if (t.name === 'stem' && b.s < plant.len*.21) return;
          take({...t,s:b.s,branch:b.branch,d:b.d});
        } else take(t);
      };
      arm();
    }).then(w.live(w.run));
  }
  async function turn(api) {
    const {w,c} = api;
    const lady = start(api);
    for (const [name,line] of [['stem',stem],['leaf',leaf],['flower',flower]]) {
      c.write(line);
      await walk(api,name,line);
      await c.say(line);
    }
    await lady.fly({x:135,y:-12});
    const garden = LivingScene.garden(api);
    const neighbour = garden.pair('marigold');
    neighbour.root = 0;
    await w.tween(1.3,k=>{
      w.S.x = -208*k; neighbour.x = w.mix(850,208,k);
    });
    const missing = 'This one has no *roots*.';
    await garden.wind(missing); await c.say(missing);
    const roots = 'The *root* holds the plant in the ground.';
    c.write(roots);
    await garden.repair(neighbour,['root'],roots); await c.say(roots);
    const stays = 'Now it *stays up*.';
    await garden.wind(stays); await c.say(stays);
    await w.tween(1.35,k=>{
      w.S.x = -208*(1-k); neighbour.x = w.mix(208,920,k);
      w.look(-115,900,840);
    });
    w.S.neighbours = [];
    const line = 'Root. Stem. Leaf. Flower.';
    c.write(line);
    await words(api,{ask:line,order:['leaf','root','flower','stem']},{wrong:t=>c.say(clues[t.name])},true);
    await c.say(line);
  }

  const clues = {root:'It’s under the ground.',leaf:'A leaf is flat and green.',
    stem:'The stem is long and straight.',flower:'The flower is at the top.'};
  const all = ['root','stem','leaf','flower'];
  const parts = ['leaf','stem','flower'];
  async function words(api,q,result,keep = false) {
    const {w} = api, {S} = w;
    if (!keep) LivingScene.garden(api).display(q.species);
    const h = S.len;
    if (q.where) {
      const lady = S.walker = LivingScene.ladybird(w,S);
      Object.assign(lady.bug,lady.parts().find(t=>t.name === q.where));
    }
    const tags = {
      root:{x:220,y:105,px:0,py:72},stem:{x:-226,y:-h*.23,px:0,py:-h*.36},
      leaf:{x:230,y:-h*.55,px:56,py:-h*.44-49},flower:{x:-230,y:-h,px:0,py:-h}
    };
    const names = q.single ? [q.where || 'root'] : q.order;
    return LivingScene.labels(api,q,result,Object.fromEntries(names.map(n=>[n,tags[n]])));
  }
  async function soil(api,q,result) {
    const garden = LivingScene.garden(api);
    if (!q.day) garden.display(q.species);
    await garden.lift(q.ask,result);
    await words(api,{...q,order:q.order.filter(t=>t!=='stem' && t!=='flower'),single:true},result,true);
  }
  async function visit(api,q,result) {
    const {w} = api;
    start(api,q.species);
    for (const name of q.route) {
      if (q.day) {
        q.ask = {stem:'Take her up the *stem*.',leaf:'Take the ladybird to a *leaf*.',flower:'Take her to the *flower*.'}[name];
        q.tip = clues[name]; api.c.write(q.ask); if (name !== 'stem') api.c.say(q.ask);
      }
      await walk(api,name,q.ask,result);
      w.S.react[name] = name === 'leaf' ? 0:1;
      await w.wait(.55);
    }
    if (q.day) {
      q.ask = 'Lift the *soil*. What is under there? Hang up its word.';
      q.tip = clues.root; api.c.write(q.ask); api.c.say(q.ask);
      await soil(api,q,result);
    }
  }
  async function both(api,q,result) {
    const {w} = api;
    const lady = start(api,'sunflower'), other = LivingScene.garden(api).pair('marigold',true);
    await walk(api,'leaf',q.ask,result);
    await lady.fly({x:other.x-w.S.x,y:-16});
    delete w.S.bug; delete w.S.walker;
    other.walker = LivingScene.ladybird(w,other);
    await walk(api,'leaf',q.ask,result,other);
    await w.wait(.62);
  }
  async function fallen(api,q,result) {
    const garden = LivingScene.garden(api), {w} = api;
    garden.display(q.species);
    w.S.x = -170; w.S.root = 0; w.S.tilt = 1.28;
    w.look(-168,850,806); w.moveCam(0,true);
    await garden.repair(w.S,q.order,q.ask,result);
  }
  async function predict(api,q,result) {
    const garden = LivingScene.garden(api), {w,choose} = api, ui = LivingScene.gestures(api);
    garden.display(q.species);
    const other = garden.pair('marigold',true);
    const items = q.order.map((name,i)=>{
      const plant = i ? other:w.S;
      plant.root = name === 'root' ? 1:0;
      const el = ui.mark(i?'right':'left',()=>w.toPic(plant.x,-125));
      el.dataset.item = name; el.style.width = '34%'; el.style.height = '78%';
      const t = {name,el}; el.onclick = ()=>t.tap(); return t;
    });
    await choose(items,q,result); ui.clear();
    const down = other.root ? w.S:other;
    const direction = Math.sign(down.x);
    w.look(-115,1560,840);
    await w.tween(2.35,k=>{ garden.gust(k); down.tilt *= direction; });
    await w.wait(.55);
  }
  async function build(api,q,result) {
    const {w,c,add,pic,match} = api, garden = LivingScene.garden(api);
    garden.display(q.species);
    const {S} = w, h = S.len;
    const missing = q.missing ? [q.missing] : all;
    S.growing = {};
    S.hiddenParts = Object.fromEntries(missing.map(n=>[n,true]));
    if (S.hiddenParts.root) S.root = 0;
    const places = {root:[0,95],stem:[0,-h*.27],leaf:[84,-h*.47-40],flower:[0,-h]};
    const spots = missing.map(name=>{
      const el = add(pic,'joint socket','button');
      el.dataset.part = name; el.setAttribute('aria-label',name);
      const ghost = add(el,'plant-piece','canvas'); ghost.width = ghost.height = 180;
      w.print(ghost,{...w.adult(q.species),sample:name});
      return el;
    });
    w.frame.layout = () => spots.forEach(el=>{
      const p = w.toPic(...places[el.dataset.part]);
      el.style.left = p.x+'px'; el.style.top = p.y+'px';
    });
    const items = q.order.map(n=>garden.piece(n,q.species,garden.sizes(q.order.length)));
    await match(items,spots,(t,el)=>t.name===el.dataset.part,q.ask,{...result,
      get misses(){return result.misses;},single:!!q.missing,
      wrong(t,el) {
        q.clue = () => q.missing ? q.tip : places[t.name][1]<places[el.dataset.part][1]
          ? 'That part goes higher up.' : 'That part goes lower down.';
        result.wrong(t,el);
      },
      async land(t,el) {
        el.hidden = t.el.hidden = true;
        S.hiddenParts[t.name] = false; S.react[t.name] = 1;
        if (t.name==='root') await w.tween(1,k=>S.root=k);
        else await w.tween(.52,k=>S.growing[t.name]=w.pop(k));
      }
    });
  }
  const questions = [];
  function go(step,id,play,ask,tip,choices,extra={}) {
    questions.push({id:'walk-'+id,step,play,kind:play.name,ask,tip,choices,yes:'Yes!',guided:true,
      species:step===3?'marigold':'sunflower',...extra});
  }
  go(1,'leaf',visit,'Take the ladybird to a *leaf*.',clues.leaf,parts,{route:['leaf']});
  go(1,'flower',visit,'Take her to the *flower*.',clues.flower,parts,{route:['flower']});
  go(1,'stem',visit,'Take her up the *stem*.',clues.stem,parts,{route:['stem']});
  go(1,'roots',fallen,'This plant fell over. What does it *need*?','A leaf can’t hold it in the ground.',['root','leaf']);
  go(1,'words',words,'Hang up the *words*.',clues,['stem','leaf']);
  go(2,'first',visit,'First a *leaf*, then the *flower*.','The leaf comes first.',parts,{route:['leaf','flower']});
  go(2,'where',words,'Where is she? Hang up the *word*.',clues,parts,
    {single:true,where:'leaf',variant:n=>({where:parts[n%3]})});
  const gaps = ['flower','root','leaf'];
  go(2,'missing',build,'One part is *missing*. Put it back.','Look at the top.',gaps,
    {missing:'flower',variant:n=>({missing:gaps[n%3],tip:['Look at the top.','Look under the ground.',clues.leaf][n%3]})});
  go(2,'soil',soil,'Lift the *soil*. What is under there? Hang up its word.',clues.root,['root','leaf']);
  go(2,'wind',predict,'The wind is coming. Which plant will *stay up*?','Look under the ground.',['root','bare']);
  go(3,'marigold',visit,'Take her to a *leaf* on the marigold.',clues.leaf,parts,{route:['leaf']});
  go(3,'return',visit,'Take her to its *flower*, then its *stem*.','The flower comes first.',parts,{route:['flower','stem']});
  go(3,'build',build,'Build the *marigold* from its four parts.','That part goes higher up.',all);
  go(3,'four',words,'Hang up all four *words* on the marigold.',clues,all);
  go(3,'both',both,'Two different plants. Take her to a *leaf* on each one.',clues.leaf,parts);
  go(1,'poppy',visit,'Take her up the *stem*.',clues.stem,all,{day:true,species:'poppy',route:['stem','leaf','flower']});
  return {guided:true,title:'The ladybird walk',cover:w=>({...w.adult(),y:-279,span:578,
    bug:{s:301,angle:.12,wings:0,stride:1,size:74}}),show,turn,questions};
})();
