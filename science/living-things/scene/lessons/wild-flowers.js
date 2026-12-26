LivingScene.lessons['wild-flowers'] = (() => {
  const {x,floor,knob,scene} = LivingScene.press, lawn=LivingScene.lawn;
  const names=['daisy','dandelion','buttercup'], beds=[42,184,-16];
  const facts=['A *daisy* has white petals and a yellow middle.',
    'A *dandelion* has lots of thin yellow petals.','A *buttercup* has five shiny yellow petals.'];
  const clues={daisy:'A daisy has white petals.',dandelion:'A dandelion has lots of thin petals.',
    buttercup:'A buttercup has five shiny petals.'};
  const lay='Lay it in the *press*.';
  function start(api,name) {
    const s=LivingScene.places.start(api,[],scene(name,beds[0]));
    s.parted=0;
    s.walker={step:dt=>lawn.spring(s.grass,dt,s.finger?.x,s.finger?.y,s.parted)};
    return s;
  }
  async function reveal(w) {
    const s=w.S, f=s.f;
    s.finger=null;w.rustle();
    await w.tween(.86,(k,t)=>{
      s.parted=.87*k; f.y=6-57*w.pop(t); f.nod=Math.sin(t*10)*.25*(1-t);
      f.glint=t;
    });
    w.look(79,636,420);
  }
  async function brush(api,line) {
    const {w,c,pic}=api,s=w.S,ui=LivingScene.gestures(api);
    const point=dx=>w.toPic(s.f.x+dx,-16);
    const tuft=ui.mark('grass',()=>point(0),'walker');
    tuft.dataset.brush='grass';tuft.style.cssText+=';width:36%;height:34%';
    const hint=ui.cue('brush',()=>point((s.finger?.x??s.f.x)-s.f.x),()=>point(120),
      k=>s.finger=k?{x:s.f.x+k*40,y:-22}:null,[0,-94]);
    await new Promise(done=>{
      let held,busy;
      async function finish(auto) {
        if(busy)return;
        busy=true;hint.clear();ui.clear();
        if(auto) await w.tween(.62,k=>s.finger={x:s.f.x-65+130*k,y:-10});
        await reveal(w);done();
      }
      for(const el of [tuft,hint.tag]){
        el.onpointerdown=e=>{
          hint.finish();c.stir();el.setPointerCapture(e.pointerId);
          held={x:e.clientX,y:e.clientY};s.finger=w.toWorld(e.clientX,e.clientY);
        };
        el.onpointermove=e=>{
          if(!held)return;
          c.stir();s.finger=w.toWorld(e.clientX,e.clientY);
          held.moved ||= Math.hypot(e.clientX-held.x,e.clientY-held.y)>17;
        };
        el.onpointerup=()=>{if(held)finish(!held.moved);held=null;};
        el.onpointercancel=()=>{s.finger=held=null;};
        el.onclick=e=>{if(!e.detail)finish(true);};
      }
      c.ready(line,()=>tuft,null,()=>finish(true));
    }).then(w.live(w.run));
  }
  async function lower(w) {
    const s=w.S,f=s.f,from={...f};
    f.held=true;
    await w.tween(.67,k=>{
      f.x=w.mix(from.x,x,k); f.y=w.mix(from.y,floor,k)-35*Math.sin(k*Math.PI);
      f.lay=k; s.parted=.87*(1-k);
    });
    f.held=false;w.look(153,636,420);w.rustle(450);
  }
  async function drag(api) {
    const {w}=api,s=w.S,f=s.f,ui=LivingScene.gestures(api);
    const here=()=>w.toPic(f.x,f.y),origin={...f},there=()=>w.toPic(x,floor);
    const el=ui.mark(f.name,here,'walker'),bed=ui.mark('press',there,'repair');
    el.dataset.item=f.name;el.style.width=el.style.height='20cqh';
    bed.dataset.part='press';bed.style.width='29%';bed.style.height='19%';
    const cue=ui.cue('drag',here,there,k=>{f.x=origin.x-19*k;f.y=origin.y+21*k;},[0,-69]);
    await LivingScene.year.carry(api,[{name:f.name,el}],[bed],{
      line:lay,cue,select(){f.held=true;},
      move(t,p){Object.assign(f,p);},fit:()=>true,
      land(){cue.clear();ui.clear();return lower(w);},done:()=>true,
      async home(){
        const a={...f};await w.tween(.45,k=>{f.x=w.mix(a.x,origin.x,k);f.y=w.mix(a.y,origin.y,k);});
        f.held=false;
      }
    });
  }
  function screw(s,p,turns) {
    s.turn=turns*p;s.depth=p;
    // The leading edge catches the petals first. Their new thickness is
    // permanent even if the child backs the screw out.
    s.f.flat=Math.max(s.f.flat||0,Math.min(1,Math.max(0,(p-.45)/.55)));
  }
  async function tighten(api,turns,line) {
    const {w,c}=api,ui=LivingScene.gestures(api),s=w.S;
    const here=()=>w.toPic(x,knob(s.depth)),handle=ui.mark('screw',here,'walker');
    handle.dataset.turn='screw';handle.style.width='22%';handle.style.height='17%';
    const cue=ui.cue('turn',here,()=>w.toPic(x+55,knob(s.depth)+38),k=>screw(s,k*.14,turns),[116,0]);
    cue.tag.querySelector('i').outerHTML='<strong>↻</strong>';
    await new Promise(done=>{
      let h,busy=false;
      async function finish(){
        if(busy)return;
        busy=true;cue.clear();c.quiet();
        const start=s.depth;w.rustle(420,.55);
        await w.tween(.12+(1-start)*turns*1.15,k=>screw(s,w.mix(start,1,k),turns));
        ui.clear();done();
      }
      for(const el of [cue.tag,handle]){
        el.onpointerdown=e=>{
          if(busy || h)return;
          cue.finish();c.stir();el.setPointerCapture(e.pointerId);
          const p=c.inPage(here());
          h={x:p.x,y:p.y,down:e.clientX,start:s.depth,a:Math.atan2(e.clientY-p.y,e.clientX-p.x),
            slide:el===cue.tag||Math.hypot(e.clientX-p.x,e.clientY-p.y)<16};
        };
        el.onpointermove=e=>{
          if(!h)return;
          c.stir();
          const a=Math.atan2(e.clientY-h.y,e.clientX-h.x),d=a-h.a;
          const p=h.slide?h.start+(e.clientX-h.down)/(120*w.cam.s*turns):
            s.depth+Math.atan2(Math.sin(d),Math.cos(d))/(w.TAU*turns);
          h.a=a;
          h.drag ||= Math.abs(p-h.start)>.008;
          if(h.drag)screw(s,w.clamp(p),turns);
        };
        el.onpointerup=()=>{if(h && (!h.drag||s.depth>=.999))finish();h=null;};
        el.onpointercancel=()=>{h=null;};
        el.onclick=e=>{if(!e.detail)finish();};
      }
      c.ready(line,()=>handle,null,finish);
    }).then(w.live(w.run));
  }
  async function release(w) {
    const s=w.S,f=s.f,turn=s.turn;
    w.note(170);await w.wait(.38);
    await w.tween(.94,k=>screw(s,1-k,turn));
    await w.tween(1.22,k=>{
      f.x=w.mix(x,13+s.pages.length*109,k);f.y=floor-26*Math.sin(k*Math.PI);
      f.width=w.mix(88,72,k);f.lay=1-k;
    });
    s.pages.push(f);s.f=null;w.rustle();
  }
  const show={parts:2,set(api){start(api,'poppy');},
    async act(api,hand) {
      const {w}=api,s=w.S,demo=LivingScene.field(api).demo(hand,0,0);
      await demo.go(-10,-28);
      hand.hold(true);
      await Promise.all([demo.tell('I find a *poppy* in the grass.'),
        demo.go(135,-28,1050,(x,y)=>s.finger=w.toWorld(x,y)).then(()=>reveal(w))]);
      hand.bead();await demo.go(s.f.x,s.f.y);s.f.held=true;
      await Promise.all([demo.tell('I press it flat for my *flower book*.'),
        demo.go(x,floor,1220,(x,y)=>Object.assign(s.f,w.toWorld(x,y))).then(()=>lower(w))]);
      await demo.go(x,knob(0));
      await Promise.all([demo.go(x,knob(1),1500),w.tween(1.5,k=>screw(s,k,1))]);
      hand.hold(false);hand.bead();await release(w);demo.clear();
    }};
  async function turn(api) {
    const {w,c}=api,s=start(api,names[0]);
    for(const [i,name] of names.entries()){
      if(i){
        w.look(0,636,420);
        const old=s.grass,grass=lawn.patch(beds[i],53,1.32);
        s.grass=grass;s.f={name,x:beds[i],y:6,width:88};
        await w.tween(1.12,k=>{
          const offset=(i===1?1:-1)*540*(1-k);
          grass.forEach((a,j)=>a.x=beds[i]+a.side*(j<2?42:19)*1.32+offset);
          s.f.x=beds[i]+offset;
          s.back=old;
          old.forEach((a,j)=>a.x=beds[i-1]+a.side*(j<2?42:19)*1.32-(i===1?1:-1)*540*k);
        });
        s.back=null;
      }
      c.write('*brush*');await brush(api,facts[i]);await LivingScene.field(api).say(facts[i]);
      c.write(lay);if(!i)c.say(lay);
      await drag(api);
      c.write('*turn*');await tighten(api,i?1:2,lay);
      await release(w);
      await LivingScene.field(api).say('Your *'+name+'* is in your book.');
    }
    w.look(254,399,272);await w.tween(1.32,k=>s.shift=122*k);
    const line='Daisy. Dandelion. Buttercup.';
    c.write(line);
    await LivingScene.field(api).labels({ask:line,order:[names[2],names[0],names[1]]},
      {wrong:t=>c.say(clues[t.name])},Object.fromEntries(names.map((n,i)=>
        [n,{x:(i-1)*109,y:326,px:(i-1)*109,py:254}])));
    await c.say(line);
  }
  function cover() {
    const s=scene('daisy',50);s.y=89;s.f.y=-47;
    s.grass.forEach(a=>a.angle=.92*a.side);
    s.pages=[{name:'poppy',x:13,y:223,width:72,flat:1}];return s;
  }
  const {rows:questions,go}=LivingScene.year.questions('press','press');
  return {title:'My flower book',outside:'press',guided:true,show,turn,cover,questions};
})();
