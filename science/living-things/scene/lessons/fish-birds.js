LivingScene.lessons['fish-birds']=(()=>{
  const A=LivingScene.animals,P=LivingScene.pond,L=LivingScene.glass;
  const files=P.files('robin duck frog heron snail','feather feathers fishScales sideFin tailFin backFin fish pigeon',
    'goldfish-body penguin penguin-feathers swan trout');
  LivingScene.paper.pond={files,prepare(box){P.prepare(box);L.prepare(box);}};
  const clues={feather:'Only birds have feathers.',fin:'A fin sticks out from the fish.',scales:'Scales cover a fish’s skin.'};
  function pair(bird='duck',fish='goldfish'){
    return [A.animal(bird,-62,-39,.99),A.animal(fish,30,121,1.21)];
  }
  function cover(){return P.scene(pair(),{line:-62});}
  const show={parts:2,set(api){
    P.start(api,[A.animal('robin',45,69,1.37)],{line:75,lens:{x:-188,y:12}});
  },async act(api,hand){
    const {w}=api,d=LivingScene.field(api).demo(hand,0,0),l=w.S.lens;
    await Promise.all([d.tell('I look closely at my *robin*.'),d.go(l.x,l.y)]);
    hand.hold(true);
    await d.go(24,-47,1370,(x,y)=>{
      Object.assign(l,w.toWorld(x,y));if(l.x>-43)l.key='feathers';
    });
    hand.hold(false);hand.bead();l.key='feathers';
    await d.tell('I can see its *feathers*!');hand.bead();await hand.wait(600);d.clear();
  }};
  // Integrate the impulse from each change of direction and exponential drag.
  // The release is independent of how often pointermove fires.
  async function swim(api,a){
    const {w,c}=api,ui=LivingScene.gestures(api);
    const at=()=>w.toPic(a.x-72*a.size,a.y-44*a.size);
    const el=ui.mark('tail',at,'walker');el.dataset.swish='';
    el.style.width=el.style.height=86*w.cam.s*a.size+'px';
    const hint=ui.cue('swish',at,()=>({x:at().x+60,y:at().y}),k=>a.wiggle=k*.64,[0,61*w.cam.s*a.size]);
    let velocity=0,phase=0,dir=1,held,started=false,elapsed=0;
    const previous=w.S.walker;
    function push(d){
      hint.finish();c.stir();started=true;dir=d;phase=1;elapsed=0;
      velocity=Math.min(240,velocity+118);
    }
    const limit=295-110*a.size;
    w.S.walker={step(dt){
      previous?.step(dt);if(!started)return;
      elapsed+=dt;
      const drag=Math.exp(-2.32*dt);
      a.x=Math.min(limit,a.x+velocity*(1-drag)/2.32);velocity*=drag;
      phase=Math.max(0,phase-dt*1.83);
      a.wiggle=dir*Math.sin((1-phase)*Math.PI*2)*phase*1.34;
    }};
    for(const b of [el,hint.tag]){
      b.onpointerdown=e=>{
        hint.finish();c.stir();b.setPointerCapture(e.pointerId);held={id:e.pointerId,x:e.clientX};
      };
      b.onpointermove=e=>{
        if(held?.id!==e.pointerId)return;
        const delta=e.clientX-held.x;
        if(Math.abs(delta)>11){
          const d=Math.sign(delta);
          if(d!==held.dir)push(d);
          held.x=e.clientX;held.dir=d;
        }
      };
      b.onpointerup=e=>{if(held?.id===e.pointerId){if(!held.dir)push(1);held=null;}};
      b.onpointercancel=()=>held=null;
      b.onclick=e=>{if(!e.detail)push(1);};
    }
    c.write('*swish*');c.ready('swish',()=>el,null,()=>push(1));
    await w.until(()=>started&&!held&&elapsed>1.48);
    hint.clear();ui.clear();w.S.walker=previous;
  }
  function tags([b,a]){
    const silver=a.name==='fish';
    return {feather:{x:205,y:-112,px:b.x-18,py:b.y-64},
      fin:{x:-152,y:27,px:a.x+(silver?0:22)*a.size,py:a.y-(silver?73:86)*a.size},
      scales:{x:200,y:158,px:a.x+10,py:a.y-40*a.size}};
  }
  function respond(s){
    const [b,a]=s.cast;
    const pulse=n=>Math.sin((s.react[n]||0)*10)*(s.react[n]||0);
    b.flap=pulse('feather')*.63;b.wiggle=pulse('feather');
    a.wiggle=pulse('fin')+pulse('scales')*.5;
  }
  async function turn(api){
    const {w,c,pic}=api,f=LivingScene.field(api),cast=pair(),[b,a]=cast;
    const s=P.start(api,cast,{depth:0,overlay(g,draw){
      g.strokeStyle='#fff2c7';g.lineWidth=5;g.beginPath();g.moveTo(-260,-300);g.lineTo(-260,-74+s.depth*146);g.stroke();
      draw('porthole',-260,-74+s.depth*146,86);
    }});
    a.x=-9;
    function sink(k){s.depth=k;s.line=83-146*k;b.y=s.line+23;a.y=s.line+184;}
    sink(0);
    const rail=LivingScene.rail(api,{name:'window',axis:'y',from:[-260,-74],to:[-260,72],
      read:()=>s.depth,set:sink,offset:[85,0]});
    s.walker={step(){rail.layout();if(s.threads)respond(s);}};
    await rail.pull(1);
    await f.say('A *duck* swims on top. A *goldfish* swims under the water.');
    const targets=[['feathers',b.x,0,101,65],['fishScales',a.x,0,125,64]];
    for(const [i,line] of [clues.feather,clues.scales].entries()){
      Object.defineProperty(targets[0],2,{configurable:true,get:()=>b.y-68});
      Object.defineProperty(targets[1],2,{configurable:true,get:()=>a.y-54});
      await L.inspect(api,targets,i,line);
    }
    await swim(api,a);await f.say('A fish uses its *fins* to swim.');
    if(s.depth<.93)await rail.pull(1);
    rail.handle.hidden=true;
    const ask='Feather. Fin. Scales.';c.write(ask);
    await f.labels({ask,order:['fin','scales','feather']},{wrong:t=>c.say(clues[t.name])},tags(cast));
    await c.say(ask);
    await w.tween(.45,k=>{s.threads=1-k;for(const el of pic.querySelectorAll('.label-slot'))el.style.scale=1-k;});
    pic.querySelectorAll('.label-slot').forEach(el=>el.remove());
    rail.handle.hidden=false;await rail.pull(0);rail.clear();
    await Promise.all([f.say('Birds have *feathers*. Fish have *fins* and *scales*.'),
      w.tween(1.65,k=>{a.wiggle=b.flap=Math.sin(k*22)*.62*Math.sin(k*Math.PI);})]);
  }
  const {rows:questions,go}=LivingScene.year.questions('pond','pond');
  return {title:'Above and below',outside:'pond',guided:true,cover,show,turn,questions};
})();
