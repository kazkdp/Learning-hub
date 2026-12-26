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
    const hint=ui.cue('swish',at,()=>({x:at().x+60,y:at().y}),k=>a.wiggle=k*.64,[0,Math.min(80,61*w.cam.s*a.size)]);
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
      fin:{x:-152,y:27,px:a.x+(silver?3:a.name==='trout'?-9:22)*a.size,py:a.y-(silver?63:a.name==='trout'?69:86)*a.size},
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
      g.strokeStyle='#fff2c7';g.lineWidth=5;g.beginPath();g.moveTo(-260,-300);g.lineTo(-260,-111+s.depth*146);g.stroke();
      draw('porthole',-260,-74+s.depth*146,86);
    }});
    a.x=-9;
    function sink(k){s.depth=k;s.line=61-146*k;b.y=s.line+23;a.y=s.line+142;}
    sink(0);
    const rail=LivingScene.rail(api,{name:'window',axis:'y',from:[-260,-74],to:[-260,72],
      read:()=>s.depth,set:sink,offset:[85,0]});
    s.walker={step(){rail.layout();if(s.threads)respond(s);}};
    await rail.pull(1);
    await f.say('A *duck* swims on top. A *goldfish* swims under the water.');
    const targets=[['feathers',b.x,0,101,65],['fishScales',a.x,0,125,64]];
    Object.defineProperty(targets[0],2,{get:()=>b.y-68});
    Object.defineProperty(targets[1],2,{get:()=>a.y-54});
    for(const [i,line] of [clues.feather,clues.scales].entries()){
      await L.inspect(api,targets,i,line);
    }
    await swim(api,a);await f.say('A fish uses its *fins* to swim.');
    if(s.depth<.93)await rail.pull(1);
    rail.handle.hidden=true;
    const ask='Feather. Fin. Scales.';c.write(ask);
    await F.labels(api,{ask,order:['fin','scales','feather']},{wrong:t=>c.say(clues[t.name])},tags(cast));
    await c.say(ask);
    await w.tween(.45,k=>{s.threads=1-k;for(const el of pic.querySelectorAll('.label-slot'))el.style.scale=1-k;});
    pic.querySelectorAll('.label-slot').forEach(el=>el.remove());
    rail.handle.hidden=false;await rail.pull(0);rail.clear();
    await Promise.all([f.say('Birds have *feathers*. Fish have *fins* and *scales*.'),
      w.tween(1.65,k=>{a.wiggle=b.flap=Math.sin(k*22)*.62*Math.sin(k*Math.PI);})]);
  }
  const {rows:questions,go}=LivingScene.year.questions('pond','pond');
  const F=LivingScene.wild;
  async function pondNames(api,q,result){
    const cast=pair(...(q.pair||[])),s=P.start(api,cast,{line:-62,other:q.day});
    s.walker={step:()=>respond(s)};
    await F.labels(api,q,result,tags(cast));
  }
  async function loose(api,q,result){
    const s=P.start(api),rows=F.row(q.order,0,485);
    s.overlay=(g,d,t)=>rows.forEach(([n,x])=>d(n==='fin'?'sideFin':n,x,0,143,{rot:.04*Math.sin(t*2)}));
    await F.touch(api,q,result,rows);
    const x=rows.find(r=>r[0]==='feather')[1];
    await api.w.tween(1,k=>s.overlay=(g,d)=>d('feather',x,-60*Math.sin(k*Math.PI),150,{rot:k*.45}));
  }
  async function patches(api,q,result){
    P.start(api);await F.compare(api,q,result,{scales:'fishScales',feathers:'feathers'});
  }
  async function pointFish(api,q,result){
    const a=A.animal(q.read?'fish':'goldfish',0,130,2.24);
    P.start(api,[a],{line:-120});
    const parts=q.read?{fin:[13,-16],eye:[-177,45],mouth:[-214,78]}:
      {fin:[43,-68],eye:[195,27],mouth:[226,48],tail:[-147,32],scales:[44,32],water:[-173,-77]};
    const rows=q.order.map(n=>[n,...parts[n],n==='tail'?143:n==='fin'?99:49,n==='tail'?142:n==='fin'?70:46]);
    await F.touch(api,q,result,rows);
    if(q.choices[0]==='tail')await swim(api,a);
    else await api.w.tween(1.1,k=>a.wiggle=Math.sin(k*12)*Math.sin(k*Math.PI));
  }
  async function pondFind(api,q,result){
    const rows=F.row(q.order,0,585);
    const cast=rows.map(r=>{
      const [name,x]=r,water=['goldfish','fish','trout'].includes(name);
      r[2]=water?90:name==='heron'?-82:-47;
      r[4]=name==='heron'?191:140;
      return A.animal(name,x,water?127:16,name==='heron'?.79:.83);
    });
    const s=P.start(api,q.patch?[]:cast,{other:q.day||q.step===3});
    if(q.patch){
      rows.forEach((r,i)=>{
        r[2]=67;
        const a=cast[i];
        a.y=r[2]+a.size*(a.name==='duck'?66:a.name==='snail'?51:44);
      });
      s.overlay=(g,d,t)=>{
        F.close(g,d,'feathers',0,-110,70,t);
        F.cards(g,rows);
        for(const a of cast)A.paint(g,d,a,t);
      };
    }
    const n=await F.touch(api,q,result,rows),a=cast.find(v=>v.name===n);
    await api.w.tween(1.22,k=>{
      a.flap=a.wiggle=.62*Math.sin(k*12)*Math.sin(k*Math.PI);
    });
  }
  async function missingFin(api,q,result){
    const {w}=api,a=A.animal('goldfish',0,121,2.15);a.missing='fin';
    P.start(api,[a],{line:-127});
    const {spots,clear}=LivingScene.field(api).targets([['fin',53,-57,145,80]],'socket');
    const help=F.cue(api,'drag'),pieces={fin:'backFin',wing:'robin-wing',leg:'frog-arm'};
    const items=q.order.map(n=>F.print(api,n,F.size(api,3),(g,d)=>d(pieces[n],0,0,233)));
    await api.match(items,spots,t=>t.name==='fin',q.ask,{...result,single:true,get misses(){return result.misses;},
      land(){a.missing=null;}});
    help.remove();clear();await w.tween(1,k=>a.wiggle=Math.sin(k*12)*Math.sin(k*Math.PI));
  }
  async function sortFish(api,q,result){
    P.start(api,[],{line:-72});
    await F.sort(api,q,result,{bird:['heron','pigeon'],fish:['fish','goldfish']},F.creature);
  }
  async function penguin(api,q,result){
    const a=A.animal('penguin',50,85,1.8);
    P.start(api,[a],{line:-128});
    const lens=L.mount(api,[['penguin-feathers',50,18,165,65]]);
    await F.words(api,q,result);lens.clear();
    await api.w.tween(1,k=>{a.x=50+63*k;a.wiggle=Math.sin(k*6);});
  }
  const labels='Hang up the *words*.',all='Hang up all three *words*.',bird='Which one is a *bird*?',fish='Which one is a *fish*?';
  const feathers='Look for feathers.',fins='Look for fins and scales.',three=['feather','fin','scales'];
  go(1,'feather',loose,'Find the *feather*.','A feather is long and soft.',['feather','fin']);
  go(1,'fin',pointFish,'Find a *fin* on the goldfish.',clues.fin,['fin','eye']);
  go(1,'scales',patches,'Look closely. Which one shows *scales*?','Scales are small and shiny.',['scales','feathers']);
  go(1,'words',pondNames,labels,clues,['feather','scales']);
  go(1,'swim',pointFish,'What does the goldfish use to *swim*?','Look for the part that pushes the water.',['tail','mouth']);
  go(2,'bird',pondFind,bird,feathers,['duck','goldfish','frog']);
  go(2,'fish',pondFind,fish,fins,['goldfish','duck','frog']);
  go(2,'who',pondFind,'Look closely. *Who* is this?',clues.feather,['duck','goldfish','snail'],{patch:true});
  go(2,'missing',missingFin,'One part of this fish is *missing*. Find it.',{wing:'A wing is for flying.',leg:'A fish has no legs.'},['fin','wing','leg']);
  go(2,'shows',pointFish,'What shows us it is a *fish*?',{eye:'A duck has eyes too.',water:'A duck goes in the water too.'},['scales','eye','water']);
  go(3,'new',pondFind,'A new pond. '+fish,fins,['fish','heron','frog']);
  go(3,'read',pointFish,'Read the word. Find it on the *silver fish*.','It says fin.',['fin','eye','mouth'],{read:'fin'});
  go(3,'sort',sortFish,'Put the *birds* and the *fish* on their cards.',
    {heron:'It has feathers.',pigeon:'It has feathers.',fish:'It has fins.',goldfish:'It has fins.'},['heron','pigeon','fish','goldfish']);
  go(3,'penguin',penguin,'A penguin swims under water. Is it a *bird* or a *fish*?','Look closely. It has feathers.',['bird','fish']);
  go(3,'all',pondNames,all,clues,three,{pair:['pigeon','fish']});
  go(1,'river-bird',pondFind,bird,feathers,['swan','trout'],{day:true});
  go(1,'river-fish',pondFind,fish,fins,['trout','swan','frog'],{day:true});
  go(1,'river-words',pondNames,all,clues,three,{day:true,pair:['swan','trout']});
  return {title:'Above and below',outside:'pond',guided:true,cover,show,turn,questions};
})();
