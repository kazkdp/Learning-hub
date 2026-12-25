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

  async function walk(api,name,line,result = {}) {
    const {w,c,pic} = api, lady = w.S.walker, ui = LivingScene.gestures(api);
    const here = () => screen(w,lady.position());
    const handle = ui.mark('ladybird',here,'walker');
    const parts = lady.parts(), goal = parts.find(t => t.name === name && (name !== 'leaf' || t.branch === 3));
    const buttons = parts.map(t => {
      const el = ui.mark(t.name,() => screen(w,lady.point(t)));
      el.dataset.walk = t.name;
      return el;
    });
    // Pointer positions use the veins, even where the bigger touch areas overlap.
    const spot = e => lady.nearest(w.toWorld(e.clientX,e.clientY));
    const to = () => screen(w,lady.point(goal));
    const b = lady.bug, initial = b.s, origin = b.d;
    const hint = ui.cue('drag',here,to,k => {
      if (b.branch == null) b.s = initial+Math.sign(goal.s-initial)*k*31;
      else b.d = Math.max(0,origin-k*29);
    },[-78,0]);
    let hold, busy = false;
    await new Promise(done => {
      const arm = () => c.ready(line,()=>handle,()=>buttons[parts.indexOf(goal)],()=>take(goal,true),result.noteHelp);
      async function take(t,shown = false) {
        if (busy || (!shown && result.allow && !result.allow(t))) return;
        busy = true; hint.finish(); c.quiet();
        if (shown) result.assist?.();
        if (t.name !== name) {
          result.wrong?.(t); await w.wait(.7); busy = false; arm();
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
        hold = {x:e.clientX,y:e.clientY,tag:e.target.closest('.paper-cue'),id:e.pointerId};
      };
      pic.onpointermove = e => {
        if (hold?.id !== e.pointerId) return;
        c.stir();
        if (Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>6) hold.drag = true;
        if (hold.drag) lady.follow(spot(e));
      };
      pic.onpointerup = pic.onpointercancel = e => {
        if (hold?.id !== e.pointerId) return;
        const {drag,tag} = hold; hold = null; lady.stop();
        if (e.type === 'pointercancel') return;
        const t = spot(e), p = screen(w,lady.point(t)), a = here(), end = c.inPage(p);
        if (!drag && tag) return take(goal);
        if (Math.hypot(end.x-e.clientX,end.y-e.clientY)>Math.max(44,w.cam.s*108)) return;
        // Releasing part way along a route is a pause, never a teleport.
        if (drag) {
          if (Math.hypot(p.x-a.x,p.y-a.y)>32 || (t.branch != null && b.branch !== t.branch)) return;
          if (t.name === 'stem' && b.s < w.S.len*.21) return;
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
  }
  return {guided:true,title:'The ladybird walk',cover:w=>({...w.adult(),y:-279,span:578,
    bug:{s:301,angle:.12,wings:0,stride:1,size:74}}),show,turn,questions:[]};
})();
