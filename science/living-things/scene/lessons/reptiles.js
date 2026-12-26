LivingScene.lessons.reptiles=(()=>{
  const A=LivingScene.animals,L=LivingScene.glass,P=LivingScene.pond,F=LivingScene.wild;
  const lizard='sand-lizard',green='green-lizard',frog='brown';
  const files=P.files('robin tortoise snail','dryScales wetSkin tortoiseLeg newt stone leaf sideFin tailFin backFin',
    'brown-head brown-body brown-tail brown-back brown-front frog-skin goldfish-body bush pool snake snake-skin crocodile');
  for(const name of Object.keys(A.runners))for(const part of ['body','tail','front','back']){
    const id=name+'-'+part;files[id]='scene/'+id+'.webp';
  }
  LivingScene.paper.wall={files:{...files,...LivingScene.year.files("tuft1 tuft2 tuft3")},prepare(box){
    A.bind(box.art);L.prepare(box);P.prepare(box);
    LivingScene.year.paint(box,'sun-bank',820,390,(g,fill)=>{
      fill('#92ad57','M0 40Q111 -21 270 24T562 31T820 19V390H0Z');
      fill('#b0bd56','M0 53Q210 96 428 52T820 69V390H0Z');
      fill('#c6cb68','M0 146Q164 71 405 118T820 117V390H0Z');
    });
    // Three courses at the scale of the grass, with light on the top edges.
    LivingScene.year.paint(box,'low-wall',170,80,g=>{
      for(const [row,ends] of [[0,[9,78,161]],[1,[3,46,114,167]],[2,[0,92,170]]]){
        for(let i=1;i<ends.length;i++){
          const x=ends[i-1]+1,y=2+row*26,b=ends[i]-x-1;
          g.save();g.translate(x,y);
          g.fillStyle=box.paper(['#d59975','#cd8761','#de9c76'][(i+row)%3],box.art.grain);
          g.beginPath();g.roundRect(0,0,b,24,4);g.fill();
          g.fillStyle='#ffdc94';g.fillRect(4,1,b-8,3);g.restore();
        }
      }
    });
    LivingScene.year.paint(box,'cool-shade',240,240,g=>{
      const shade=g.createRadialGradient(120,120,0,120,120,120);
      // Dark green, not blue: blue shade on grass looks like a pond.
      shade.addColorStop(0,'#1d3b2cb8');shade.addColorStop(.55,'#1d3b2ca0');
      shade.addColorStop(1,'#1d3b2c00');
      g.fillStyle=shade;g.fillRect(0,0,240,240);
    });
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
  function bank(d,y=-96){
    d('sun-bank',0,y,820,{ay:0});
    d('tuft1',-307,y+117,85,{ay:1});d('tuft3',298,y+152,93,{ay:1});
    d('tuft2',-253,234,123,{ay:1});d('tuft1',279,240,103,{ay:1});
  }
  function verge(g,d){bank(d,5);}
  function wall(g,d,s,t,width){
    s.edge=width/2;
    if(s.place)s.place(g,d,t);
    else{
      const x=sunX-way*s.cloud;
      sunshine(d,sunX,cloudY-8,t);
      if(!s.clearSky)d('wind',x,cloudY,182);
      // Follow the wall to the pond after the runner has left the frame.
      g.save();g.translate(s.pan||0,0);
      if(s.pan){
        g.save();g.translate(-824,0);stones(g,d,x);g.restore();
      }
      if(s.pan==null)stones(g,d,x);
      else d('warm-wall',0,-52,831,{ay:0,sy:1.64});
      if(!s.followWall||s.pan!=null){
        d('pool',315,186,345,{sy:1.8});d('grass',293,171,86,{ay:1});
      }
      g.restore();
    }
    s.behind?.(g,d,t);
    g.save();g.translate(s.pan||0,0);
    for(const a of s.cast)A.paint(g,d,a,t);
    g.restore();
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
  async function run(w,a,temperature=()=>1){
    const x=(w.S.edge||420)+114*a.size;
    const start=a.x;
    a.distance=Math.abs(x-start)/a.size;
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
        else if(a.name===lizard)moves.push(run(w,a));
        else if(a.name==="newt"){
          const from=a.x;moves.push(w.tween(.93,k=>a.x=from+16*Math.sin(k*Math.PI)));
        }else moves.push(w.tween(.92,k=>{a.flap=a.wiggle=.53*Math.sin(k*Math.PI*2);}));
      }
    }};
    await F.labels(api,q,result,tags);await Promise.all(moves);
  }
  function pairTags([a,b]){
    return {reptile:{x:-178,y:146,px:a.x+44,py:a.y-41},amphibian:{x:177,y:-105,px:b.x,py:b.y-53}};
  }
  async function turn(api){
    const {w,c}=api,a=cold(),s=start(api,[a],{followWall:true}),f=LivingScene.field(api);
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
    await Promise.all([run(w,a,()=>s.heat),f.say(lines[2])]);
    rail.clear();s.walker=null;
    const travel=824;
    a.x=46;s.pan=travel;
    await w.tween(1.46,k=>s.pan=travel*(1-k));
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
  function paint(g,d,n,x,y,k,t){
    if(n===frog||n===lizard||n===green||n==='crocodile'){
      const h=n===frog?60:n==='crocodile'?18:22;
      A.paint(g,d,A.animal(n,x,y+h*k,k),t);
    }else F.creature(g,d,n,x,y,k,t);
  }
  async function heat(api,q,result){
    const a=cold(),s=start(api,[a],{clearSky:true});
    await F.touch(api,q,result,[['Sun',sunX,cloudY-8,98,97],['pond',237,166,135,66]]);
    await api.w.tween(2.6,(k,p)=>{s.cloud=k;a.lift=api.w.part(p,.59,.83);a.stretch=api.w.part(p,.82,1);});
  }
  async function skin(api,q,result){
    start(api,[],{cloud:1,clearSky:true});
    await F.compare(api,q,result,{[lizard]:'dryScales',[frog]:'frog-skin'});
  }
  function riverBank(order){
    let left=-300;
    return order.map(name=>{
      const span=name==='crocodile'?304:148;
      const x=left+span/2;left+=span;
      return [name,x,14,span-10,119];
    });
  }
  async function reptiles(api,q,result){
    const river=q.day,rows=river?riverBank(q.order):F.row(q.order,48,590);
    const s=river?P.start(api,[],{line:100,other:true}):start(api,[],{clearSky:true,cloud:1.5,cueLeft:q.patch?'8%':null});
    let pick,move=0;
    s.overlay=(g,d,t)=>{
      if(river)sunshine(d,-226,-136,t);
      else F.cards(g,rows);
      if(q.patch)F.close(g,d,'dryScales',142,-116,72,t);
      for(const [name,x,y] of rows){
        const lift=pick===name?18*move:0;
        if(river){
          const size=name==='crocodile'?1.43:.62;
          A.paint(g,d,A.animal(name,x,53-lift,size),t);
        }else paint(g,d,name,x,y-lift,rows.length===2?1.06:.78,t);
      }
    };
    pick=await F.touch(api,q,result,rows,river?'ring':'card');
    await api.w.tween(.88,k=>move=Math.sin(k*Math.PI));
  }
  async function sunny(api,q,result){
    const tort=q.step===3,a=A.animal(tort?'tortoise':lizard,-191,-4,.95);
    const rows=F.row(q.order,110,566);
    const sun=rows.find(r=>r[0]==='sun')[1];
    // Centre the instruction in the gap between possible Sun positions.
    const s=start(api,[a],{cueLeft:tort?'calc(65% - 39px)':'calc(50% - 39px)'});
    s.place=(g,d,t)=>{
      sunshine(d,sun,-123,t);bank(d);
      for(const [name,x,y,b] of rows){
        if(name==='bush'||name==='shade')d('bush',x,y-47,b*.91);
        if(name==='wall')d('low-wall',x,y-35,b*.88);
        if(tort)d('grass',x,y+49,78,{ay:1});
        else d('stone',x,y,158);
        if(name!=='sun')d('cool-shade',x,y+(tort?17:0),b*1.14,{sy:tort?.54:.49,a:.75});
      }
    };
    await F.touch(api,q,result,rows,'ring');
    const from=a.x;
    a.distance=(sun-from)/a.size;
    await api.w.tween(1.5,k=>{
      a.x=api.w.mix(from,sun,k);a.y=api.w.mix(-4,tort?148:69,k);
      a.stride=a.distance*k;a.running=Math.sin(Math.PI*k);
    });
    a.stride=a.distance=0;
  }
  async function wallWords(api,q,result){
    if(q.step===1){
      const cast=[A.animal(lizard,-102,40,1.38),A.animal(frog,186,145,.92)];
      start(api,cast,{cloud:1,behind:verge});await names(api,q,result,pairTags(cast));
    }else{
      const cast=[A.animal('tortoise',-189,100,.89),A.animal('newt',-2,107,.9),A.animal('robin',192,-52,.74)];
      start(api,cast,{cloud:1.45,clearSky:true,behind:verge});
      await names(api,q,result,{
        reptile:{x:-194,y:158,px:-198,py:55},amphibian:{x:0,y:-22,px:8,py:82},
        feather:{x:192,y:118,px:192,py:-119}
      });
    }
  }
  async function fast(api,q,result){
    const rows=F.row(q.order,51,585);
    const cast=rows.map((row,i)=>{
      // Leave the sunny course clear for the run, whichever way the choices shuffle.
      row[2]=row[0]==='sun'?0:107;row[4]=107;
      const a=A.animal(lizard,row[1],row[2]+20,.8);
      return a;
    });
    const runner=cast[q.order.indexOf('sun')],sun=runner.x;
    const s=start(api,cast,{cueLeft:'calc(65% - 39px)'});
    s.place=(g,d,t)=>{
      sunshine(d,sun,-123,t);bank(d);
      d('stone',sun,39,185,{sy:.53});
      for(const [name,x,y] of rows){
        if(name!=='sun')d('cool-shade',x,y+7,220,{sy:.51});
      }
    };
    s.overlay=(g,d)=>{
      for(const [i,[name,x,y]] of rows.entries()){
        if(name==='stone')d('stone',x-42,y+6,106);
        if(name==='leaf')d('leaf',x-33,y-24,107,{rot:.88});
      }
    };
    await F.touch(api,q,result,rows,'ring');
    await api.w.tween(.65,k=>{runner.lift=runner.stretch=k;});
    await run(api.w,runner);
  }
  async function pointSkin(api,q,result){
    const a=A.animal(lizard,-7,121,2.64);
    start(api,[a],{clearSky:true,cloud:1.5});
    await F.touch(api,q,result,[['skin',67,52,88,56],['legs',-42,112,95,57],['eye',230,25,48,48]]);
    await api.w.tween(1.1,k=>a.lift=k);
  }
  async function sortSkin(api,q,result){
    start(api,[],{cloud:1,clearSky:true,cueLeft:'70%'});
    await F.sort(api,q,result,{reptile:[lizard,green],amphibian:[frog,'newt']},paint,
      {reptile:'dryScales',amphibian:'frog-skin',newt:'wetSkin'});
  }
  async function whichWord(api,q,result){
    const a=A.animal(q.day?'snake':'tortoise',78,128,1.83);
    const s=start(api,[a],{cloud:1,clearSky:true,behind:verge});
    s.overlay=(g,d,t)=>F.close(g,d,q.day?'snake-skin':'tortoiseLeg',-195,19,93,t);
    if(q.day){
      await api.w.wait(3.2);await api.w.until(()=>!Kit.isSpeaking(),6500);
      await LivingScene.field(api).say('Which *word* is right?');
    }
    await F.words(api,q,result);await api.w.tween(.92,k=>a.wiggle=Math.sin(k*6.28));
  }
  async function both(api,q,result){
    const rows=q.order.map((n,i)=>[n,i%2?136:-136,i<2?-20:129,229,129]);
    const s=start(api,[],{cloud:1.5,clearSky:true}),chosen=new Set();
    s.overlay=(g,d,t)=>{
      F.cards(g,rows);
      for(const [n,x,y] of rows)paint(g,d,n,x,y-10*chosen.has(n),.94,t);
    };
    const {spots,clear}=F.targets(api,rows,'card'),help=F.cue(api,'tap');
    await F.findAll(api,q,result,spots,n=>n==='tortoise'||n===green,chosen);
    clear();help.remove();
  }
  const which='Which one is a *reptile*?',dry='Look for dry, scaly skin.',sun='Look for the sunshine.';
  const wet='Its skin is smooth and wet.',scaly='Its skin is dry and scaly.',fish='A fish is wet, and it has fins.';
  const words=['reptile','amphibian'];
  go(1,'warm',heat,'The lizard is cold. What will *warm* it up?','The pond is cold.',['Sun','pond']);
  go(1,'skin',skin,'Look closely. Which skin is *dry and scaly*?','Look for rows of little scales.',[lizard,frog]);
  go(1,'reptile',reptiles,which,dry,[lizard,frog]);
  go(1,'stone',sunny,'The lizard wants to get *warm*. Where does it go?',sun,['sun','shade']);
  go(1,'words',wallWords,'Hang up the *words*.',clues,words);
  go(2,'fast',fast,'Which lizard will run *fast*?','Look for the warm one.',['sun','leaf','stone']);
  go(2,'which',reptiles,which,{goldfish:fish,brown:'A frog has smooth, wet skin.'},[lizard,'goldfish',frog]);
  go(2,'whose',reptiles,'Look closely. Whose *skin* is this?','It is dry and scaly.',[lizard,frog,'snail'],{patch:true});
  go(2,'shows',pointSkin,'What shows us the lizard is a *reptile*?','A frog has that too.',['skin','legs','eye']);
  go(2,'sort',sortSkin,'Put each animal on its *card*.',{[lizard]:scaly,[green]:scaly,brown:wet,newt:wet},[lizard,green,frog,'newt']);
  go(3,'tortoise',whichWord,'Look closely at the tortoise’s *leg*. Which word is right?',scaly,words);
  go(3,'read',reptiles,'Read the word. Which one is it?','It says reptile.',['tortoise',frog,'goldfish'],{read:'reptile'});
  go(3,'both',both,'Find both *reptiles*.',{newt:wet,goldfish:fish},['tortoise','newt',green,'goldfish']);
  go(3,'grass',sunny,'The tortoise is cold. Where can it *warm up*?',sun,['sun','bush','wall']);
  go(3,'all',wallWords,'Hang up all three *words*.',clues,[...words,'feather']);
  go(1,'snake',whichWord,'It has no legs. Look closely at its *skin*.',scaly,words,{day:true});
  go(1,'river',reptiles,which,dry,['crocodile',frog,'newt'],{day:true});
  return {title:'The lizard warms up',outside:'wall',guided:true,cover,show,turn,questions};
})();
