LivingScene.lessons.reptiles=(()=>{
  const A=LivingScene.animals,L=LivingScene.glass,P=LivingScene.pond,F=LivingScene.wild;
  const lizard='sand-lizard',green='green-lizard',frog='brown';
  const files=P.files('robin tortoise snail','dryScales wetSkin tortoiseLeg newt stone leaf sideFin tailFin backFin',
    'brown-head brown-body brown-tail brown-back brown-front frog-skin goldfish-body bush pool');
  for(const name of Object.keys(A.runners))for(const part of ['body','tail','front','back']){
    const id=name+'-'+part;files[id]='scene/'+id+'.webp';
  }
  LivingScene.paper.wall={files,prepare(box){
    A.bind(box.art);L.prepare(box);P.prepare(box);
    // Two paper prints of exactly the same courses of stone. Reveal the
    // warmer print up to the moving edge instead of tinting a whole frame.
    LivingScene.lawn.edges({...box,cutout(id,im,size){
      if(id!=='wall')return;
      for(const [key,tint] of [['warm-wall','#ffc84860'],['cool-wall','#3d7db2ac']]){
        const sheet=box.sheet(im.width,im.height),g=sheet.getContext('2d');
        g.drawImage(im,0,0);g.globalCompositeOperation='source-atop';
        g.fillStyle=tint;g.fillRect(0,0,im.width,im.height);
        box.cutout(key,sheet,size);
      }
    }});
  }};
  const clues={reptile:'A reptile has dry, scaly skin.',amphibian:'It lives in water, then on land.',feather:'Only birds have feathers.'};
  const lines=['The lizard is *cold*. It moves slowly.','The *Sun* warms the lizard.',
    'Now it is *warm* and fast.',clues.reptile,'A frog has smooth, wet skin.'];
  const sunX=18,way=234,cloudY=-132;
  function sunshine(d,x,y,t,r=71){
    d('rays',x,y,r*1.45,{rot:t*.1});d('sun',x,y,r);
  }
  function stones(g,d,edge){
    d('warm-wall',0,-52,831,{ay:0,sy:1.64});
    g.save();g.beginPath();g.rect(-500,-80,500+edge,360);g.clip();
    d('cool-wall',0,-52,831,{ay:0,sy:1.64});g.restore();
  }
  function wall(g,d,s,t){
    const x=sunX-way*s.cloud;
    sunshine(d,sunX,cloudY-8,t);
    if(!s.clearSky)d('wind',x,cloudY,182);
    stones(g,d,x);
    d('pool',315,186,345,{sy:1.8});d('grass',293,171,86,{ay:1});
    s.behind?.(g,d,t);
    for(const a of s.cast)A.paint(g,d,a,t);
    s.overlay?.(g,d,t,s);L.paint(g,d,s.lens,t);
  }
  function scene(cast,extra={}){
    return LivingScene.places.scene(cast,{outside:wall,cloud:0,heat:0,...extra});
  }
  function start(api,cast,extra){return LivingScene.places.start(api,cast,scene(cast,extra));}
  const cold=()=>A.animal(lizard,-133,62,1.51);
  const cover=()=>scene([cold()],{cloud:.61});
  function warming(s,a,dt){
    // The head lifts before the torso stretches. Shadow can cool him again,
    // including mid-stride. Temperature is independent of the cloud handle.
    const lit=sunX-way*s.cloud<a.x+8;
    s.heat=Math.max(0,Math.min(1,s.heat+dt*(lit?.39:-.93)));
    const smooth=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
    a.lift=smooth(s.heat*2.3);a.stretch=smooth((s.heat-.42)/.58);
  }
  async function run(w,a,x,temperature=()=>1){
    const start=a.x;
    a.distance=(x-start)/a.size;
    let p=0;
    const recent=w.S.walker;
    w.S.walker={step(dt){
      recent?.step(dt);
      const speed=.09+.91*temperature()**2;
      p=Math.min(1,p+dt*speed/(.38+a.distance/172));
      const k=p*p*(3-2*p);
      a.x=w.mix(start,x,k);a.stride=k*a.distance;
      a.running=Math.sin(p*Math.PI)**.53;
    }};
    await w.until(()=>p===1);
    a.stride=a.distance=a.running=0;w.S.walker=recent;
  }
  async function foot(w,a){await w.tween(1.95,k=>a.cold=Math.sin(Math.PI*k)**2);}
  const show={parts:2,set(api){start(api,[cold()]);},async act(api,hand){
    const {w}=api,s=w.S,d=LivingScene.field(api).demo(hand,0,0);
    await Promise.all([d.tell('My lizard is *cold* in the shade.'),foot(w,s.cast[0])]);hand.bead();
    await d.go(sunX,cloudY);hand.hold(true);
    await Promise.all([d.tell('I pull the *cloud*, and here is the Sun!'),
      d.go(sunX-way,cloudY,2170,(x,y)=>s.cloud=w.clamp((sunX-w.toWorld(x,y).x)/way))]);
    hand.hold(false);hand.bead();await hand.wait(500);d.clear();
  }};
  async function tap(api,a){
    const {c,w}=api;
    c.write('*tap*');
    const {spots,clear}=LivingScene.field(api).targets([['lizard',a.x,a.y-41,289,93]],'ring');
    const help=F.cue(api,'tap'),el=spots[0];el.dataset.move='lizard';
    await new Promise(done=>{el.onclick=done;c.ready('tap',()=>el,null,done);}).then(w.live(w.run));
    help.remove();clear();
  }
  async function names(api,q,result,tags){
    const {w}=api,s=w.S;
    s.nameTag={w:160,h:54};
    const played=new Set(),moves=[];
    const prior=s.walker;
    s.walker={step(dt){
      prior?.step(dt);
      for(const n of q.order)if(!played.has(n)&&s.react[n]){
        played.add(n);
        const a=s.cast[Object.keys(tags).indexOf(n)];
        if(a.name===frog)moves.push(A.leap(w,a,a.x+28,a.y));
        else if(a.name===lizard)moves.push(run(w,a,a.x+67));
        else moves.push(w.tween(.92,k=>{a.flap=a.wiggle=.53*Math.sin(k*Math.PI*2)}));
      }
    }};
    await F.labels(api,q,result,tags);await Promise.all(moves);
  }
  function pairTags([a,b]){
    return {reptile:{x:-178,y:146,px:a.x+44,py:a.y-41},amphibian:{x:177,y:-105,px:b.x,py:b.y-53}};
  }
  async function turn(api){
    const {w,c}=api,a=cold(),s=start(api,[a]),f=LivingScene.field(api);
    await tap(api,a);await Promise.all([foot(w,a),f.say(lines[0])]);
    const rail=LivingScene.rail(api,{name:'cloud',from:[sunX,cloudY],to:[sunX-way,cloudY],
      read:()=>s.cloud,set:k=>s.cloud=k,size:116,offset:[0,68]});
    s.walker={step(dt){rail.layout();warming(s,a,dt);}};
    do{
      await rail.pull(1);
      await Promise.all([f.say(lines[1]),w.until(()=>s.heat===1||s.cloud<.7)]);
      if(s.heat<1)continue;
      await tap(api,a);
      if(s.heat>.85&&s.cloud>.65)break;
      await foot(w,a);
    }while(true);
    await Promise.all([run(w,a,46,()=>s.heat),f.say(lines[2])]);
    rail.clear();s.walker=null;
    const targets=[['dryScales',a.x+20,17,131,56]];
    await L.inspect(api,targets,0,lines[3]);
    const b=A.animal(frog,401,149,.86);s.cast.push(b);
    await A.leap(w,b,192,149);
    targets.push(['frog-skin',192,97,89,60]);
    await L.inspect(api,targets,1,lines[4]);
    const ask='Reptile. Amphibian.';c.write(ask);
    await names(api,{ask,order:['amphibian','reptile']},{wrong:t=>c.say(clues[t.name])},pairTags(s.cast));
    await c.say(ask);
  }
  const {rows:questions,go}=LivingScene.year.questions('wall','sun');
  return {title:'The lizard warms up',outside:'wall',guided:true,cover,show,turn,questions};
})();
