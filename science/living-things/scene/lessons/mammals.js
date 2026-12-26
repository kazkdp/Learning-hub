// One sitting tabby for the basket and the meadow, painted in five parts.
// Tail and neck are straight strips, laid along a curve. Nothing is folded.
LivingScene.tabby=(()=>{
  const files={};
  for(const n of ['body','head','neck','tail','tuft'])files['tabby-'+n]='scene/cat-sit-'+n+'.webp';
  let art;
  // Along the back, from the shoulder down to the tail.
  const back=[[-22,-100],[-30,-96],[-37,-93],[-43,-86],[-49,-78],[-54,-70],[-57,-61],[-60,-51],[-61,-41],[-61,-31]];
  function draw(g,d,a,t){
    const {strip,follow}=LivingScene.motion,k=a.lower||0,h=a.fluff||0;
    const p=follow(a,t,{base:.1+1.02*k,middle:.12+1.95*k,top:.08+2.55*k,face:.95*k,lean:.08*k,fluff:h,
      tip:-.51+.17*Math.sin(t*1.47)},{base:12,middle:10,top:9,face:8,lean:9,fluff:11,tip:6});
    const breath=.013*Math.sin(t*2);
    g.save();g.translate(a.x,a.y);g.scale(a.size,a.size);
    strip(g,art['tabby-tail'],-42,-13,132,19,[-1.95,-1.67,-1.35,-1.13,p.tip]);
    g.translate(30,0);g.rotate(p.lean);g.translate(-30,0);
    // Her fur lies flat behind the body until the wind lifts it.
    back.forEach(([x,y],i)=>{
      const out=-.5-1.05*i/(back.length-1);
      const up=9*p.fluff-16;
      d('tabby-tuft',x+Math.sin(out)*up,y-Math.cos(out)*up,17+3*p.fluff,{ay:1,rot:out-.5*(1-p.fluff)});
    });
    d('tabby-body',-62,0,110,{ax:0,ay:1});
    const end=strip(g,art['tabby-neck'],13,-86,58,47,[p.base,p.middle+breath,p.top]);
    g.translate(end.x,end.y);g.rotate(p.face+breath);
    d('tabby-head',-35,-59,73,{ax:0,ay:0});
    const shut=Math.max(a.shut||0,Math.max(0,1-Math.abs(t%4.6-3.9)*9));
    if(shut>.45){
      g.translate(19.5,-16.5);
      g.fillStyle='#e3a053';g.beginPath();g.ellipse(0,0,5.6,6.4,.2,0,7);g.fill();
      g.strokeStyle='#7a4322';g.lineWidth=1.6;g.lineCap='round';
      g.beginPath();g.moveTo(-5,0);g.quadraticCurveTo(0,4,5,1);g.stroke();
    }
    g.restore();
  }
  return {draw,files,prepare(box){art=box.art;}};
})();
LivingScene.lessons.mammals=(()=>{
  const A=LivingScene.animals,F=LivingScene.wild,L=LivingScene.glass;
  const parts=(list,keys)=>Object.keys(list).flatMap(n=>keys.split(' ').map(k=>n+'-'+k));
  const room='barnWall straw cradle pool portrait';
  const farm=parts(A.farm,'body head front back tail'),rest=parts(A.mothers,'rest mother young');
  LivingScene.paper.barn={files:{wind:'scene/wind.svg',...LivingScene.year.files('hen chick polarBear squirrel barnMouse',[room,...farm,...rest,'badgerFur dogFur squirrelFur puppy bearCub robinChick swan goldfish-body'].join(' ')),...LivingScene.pond.files('cat rabbit frog robin duck tortoise','catFur fur feathers sideFin tailFin backFin kitten baby duckling pigeon badger child','sand-lizard-body sand-lizard-front sand-lizard-back sand-lizard-tail'),...LivingScene.tabby.files},prepare(box){
    L.prepare(box);A.bind(box.art);
    Tabby.prepare(box);
  }};

  function mother(name,x=0,y=0,size=1){
    return {...A.animal(name,x,y,size),rest:true,chin:0,watch:0};
  }
  function young(g,d,a,t,count=3,settle=1){
    if(!count)return;
    g.save();g.translate(a.x,a.y);g.scale(a.size,a.size);
    for(let i=0;i<count;i++){
      const x=3+(i-(count-1)/2)*36,y=13+3*Math.cos(i*3)+17*(1-settle);
      const sip=Math.sin(t*3.1+i*2)*settle;
      d(a.name+'-young',x,y,38,{ay:1,rot:(i-(count-1)/2)*.14+.02*sip});
    }
    g.restore();
  }
  function milk(g,d,t,k=1,tail=0){
    const cow=A.animal('cow',0,0);cow.wiggle=tail;
    cow.nod=.25*k;A.paint(g,d,cow,t);
    g.save();g.translate(41+32*(1-k),5);g.scale(-1,1);
    const calf=A.animal('calf',0,0,.56);calf.nod=-.26*k+.032*k*Math.sin(t*3);
    A.paint(g,d,calf,t);g.restore();
  }
  function barn(g,d,s,t,W,H){
    const p=s.pan||0,width=Math.max(820,W+10),h=Math.max(360,H/2+72);
    for(let i=-1;i<=5;i++){
      const x=i*width-p*.69;
      if(Math.abs(x)<width)d('barnWall',x,96,width+1,{ay:1,sy:h/((width+1)*429/1213)});
    }
    const floor=Math.max(200,H/2-24);
    for(let i=-1;i<=6;i++){
      const x=i*width-p;
      if(Math.abs(x)>=width)continue;
      // Every other piece is a mirror image, so the edges meet without a seam.
      g.save();g.translate(x,26);g.scale(i%2?-1:1,1);
      d('straw',0,0,width+2,{ay:0,sy:floor/((width+2)*166/1226)});g.restore();
    }
    s.inside?.(g,d,s,t,W);
    s.overlay?.(g,d,t,s);L.paint(g,d,s.lens,t);
  }
  const gap=880,Tabby=LivingScene.tabby;
  function roomScene(demo=false){
    const cast=demo?[mother('dog',-36,80,1.5)]:[A.animal('cat',-62,92,1.24),A.animal('cow',-63,103,1.57),A.animal('duck',-68,83,1.36)];
    const babies=(demo?['puppy']:['kitten','calf','duckling']).map(name=>({name,x:201,y:99,drink:0}));
    return LivingScene.places.scene(cast,{outside:barn,pan:0,wind:0,inside:stations,babies,demo,lit:new Set()});
  }
  // The near side of the basket, in front of whoever is lying in it.
  function basketFront(g,d){
    g.save();g.beginPath();
    for(const [x,y] of [[-20,80],[25,96],[60,125],[130,146],[230,153],[330,146],[410,121],[442,92],[490,80],[490,240],[-20,240]])
      g.lineTo(-49+(x/467-.5)*389,68+(y/235-.5)*196);
    g.closePath();g.clip();d('cradle',-49,68,389);g.restore();
  }
  function family(g,d,s,i,t){
    const a=s.cast[i],b=s.babies[i],k=b.drink;
    if(i===0)d('cradle',-49,68,389);
    if(i===2){
      d('pool',0,98,417);
      if(k<1)d('weed',-5,110,56*(1-k),{ay:1});
    }
    if(s.demo){a.watch=k;A.paint(g,d,a,t);}
    else if(!i){
      a.fluff=s.wind;a.shut=Math.max(0,(s.wind-.64)/.36)*(1-k);a.lower=.57*k;
      Tabby.draw(g,d,a,t);
    }else{
      a.nod=.29*k;A.paint(g,d,a,t);
    }
    if(i===1){
      g.save();g.translate(b.x,b.y);g.scale(-1,1);
      const calf=A.animal('calf',0,0,.86);
      calf.nod=-.26*k+.034*k*Math.sin(t*3);A.paint(g,d,calf,t);g.restore();
    }else{
      const dip=i===2?Math.sin(Math.PI*k):0;
      d(b.name,b.x,b.y+dip*24,s.demo?89:i===2?82:112,{ay:1,rot:-.88*dip+.024*k*Math.sin(t*3)});
    }
    if(!i)basketFront(g,d);
    if(!i&&s.wind<1){
      const x=-239+493*s.wind;
      d('wind',x,-36,126);
      for(let j=0;j<12;j++){
        const u=(s.wind+j/12)%1;
        g.save();g.translate(x-155+u*197,68+36*Math.sin(j*37+5*u));
        g.rotate(j+5*u);g.fillStyle='#d49135';g.fillRect(-11,-2,22,4);g.restore();
      }
    }
  }
  const rows=F.row(['cat','cow','duck'],17);
  function stations(g,d,s,t,W){
    for(let i=0;i<6;i++){
      const x=i*gap-s.pan;if(Math.abs(x)>W/2+360)continue;
      g.save();g.translate(x,0);
      if(i<s.cast.length)family(g,d,s,i,t);
      if(i===3){
        F.cards(g,rows);
        for(const [j,[name,u,y]] of rows.entries()){
          g.save();g.translate(u,y);
          if(s.lit.has(name)){
            g.fillStyle='#ffe182';g.beginPath();g.roundRect(-92,-77,184,154,22);g.fill();
          }
          g.scale(.4,.4);family(g,d,s,j,t);g.restore();
        }
      }
      if(i===4)d('portrait',0,-13,299);
      if(i===5)s.display?.(g,d,t);
      g.restore();
    }
  }
  function setup(api,demo=false){return LivingScene.places.start(api,[],roomScene(demo));}
  function cover(){return roomScene();}
  const show={parts:2,set(api){setup(api,true);},async act(api,hand){
    const {w}=api,s=w.S,b=s.babies[0],demo=LivingScene.field(api).demo(hand,-239,-36);
    await demo.go(-239,-36);hand.hold(true);
    await Promise.all([demo.tell('The wind is cold. My dog’s *fur* keeps her warm.'),
      demo.go(254,-36,1700,(x,y)=>s.wind=w.clamp((w.toWorld(x,y).x+239)/493))]);
    s.wind=1;hand.hold(false);hand.bead();await demo.go(b.x,53);hand.hold(true);
    await Promise.all([demo.tell('Her puppy is hungry. I take it to her.'),
      demo.go(34,54,1350,(x,y)=>b.x=w.toWorld(x,y).x)]);
    hand.hold(false);await w.tween(.8,k=>b.drink=k);hand.bead();demo.clear();
  }};
  async function bring(api,i){
    const {w,c}=api,s=w.S,b=s.babies[i],a=s.cast[i],ui=LivingScene.gestures(api);
    const el=ui.mark(b.name,()=>w.toPic(b.x,b.y-42),'field-spot');
    el.dataset.item=b.name;el.style.width='21%';el.style.height='27%';
    const spot=ui.mark(a.name,()=>w.toPic(a.x,12),'field-spot ring');
    spot.dataset.part=a.name;spot.style.width='42%';spot.style.height='50%';
    const help=F.cue(api,'drag');c.write('*drag*');
    function glide(u,v){
      const {x,y}=b;
      return w.tween(.57,k=>{b.x=w.mix(x,u,k);b.y=w.mix(y,v,k);});
    }
    await LivingScene.year.carry(api,[{name:b.name,el}],[spot],{
      line:'drag',fit:()=>true,done:()=>true,home:()=>glide(201,99),
      move(_,p){b.x=p.x;b.y=p.y+42;},
      async land(){
        help.remove();ui.clear();
        await glide([24,20,58][i],[104,112,107][i]);
        await w.tween(i===2?1.75:.87,k=>b.drink=k);
      }
    });
  }
  async function turn(api){
    const {w,c}=api,s=setup(api),f=LivingScene.field(api);
    const pan=i=>w.tween(1.48,k=>s.pan=(i-1+k)*gap);
    c.write('*pull*');
    await LivingScene.stroke(api,{name:'wind',line:'pull',point:k=>w.toPic(-239+493*k,-36),
      offset:[0,-85],size:113,set:k=>s.wind=k});
    await f.say('*Fur* keeps an animal warm.');
    for(const [i,line] of ['The kitten drinks its mother’s *milk*.','The calf drinks *milk* too.',
      'A duckling doesn’t drink milk. It eats *weed*.'].entries()){
      if(i)await pan(i);
      await bring(api,i);await f.say(line);
    }
    await pan(3);
    const ask='*tap*';c.write(ask);
    const {spots,clear}=F.targets(api,rows,'card'),help=F.cue(api,'tap');
    await F.findAll(api,{ask,choices:['cat','cow','duck']},{allow:()=>true,wrong:()=>{},assist:()=>{}},
      spots,n=>n!=='duck',s.lit);
    clear();help.remove();await f.say('A *mammal* feeds its babies milk.');
    await pan(4);await f.say('People are *mammals* too.');
    c.write('Fur. Mammal.');
    await names(api,{ask:'Fur. Mammal.',order:['mammal','fur'],turn:true},{wrong:t=>c.say(clues[t.name])});
    await c.say('Fur. Mammal.');
  }
  const {rows:questions,go}=LivingScene.year.questions('barn','milk');
  function paint(g,d,n,x,y,k,t){
    if(['child','squirrel','polarBear','badger','hen','pigeon','duckling','robinChick','bearCub'].includes(n)){
      d(n,x,y,({child:91,squirrel:141,hen:131,duckling:131,bearCub:122,robinChick:137}[n]||196)*k);
    }else{
      const h={rabbit:71,dog:71,cat:64,cow:76,'sand-lizard':24};
      if(h[n])A.paint(g,d,A.animal(n,x,y+h[n]*k,k),t);
      else F.creature(g,d,n,x,y,k,t);
    }
  }
  async function pick(api,q,result){
    const s=start(api),rows=F.row(q.order,q.patch?79:23);
    let chosen,pulse=0;
    s.overlay=(g,d,t)=>{
      F.cards(g,rows);
      if(q.patch)F.close(g,d,'fur',0,-96,69,t);
      for(const [n,x,y] of rows){
        const k=(rows.length===2?.91:.78)*(1+(chosen===n?.07*pulse:0));
        if(!q.pair)paint(g,d,n,x,y,k,t);
        else if(n==='cow'){
          g.save();g.translate(x,y+58);g.scale(.82,.82);milk(g,d,t,1,pulse);g.restore();
        }else{
          paint(g,d,n,x-22,y,k*.78,t);
          paint(g,d,{duck:'duckling',robin:'robinChick',polarBear:'bearCub'}[n],x+48,y+25,k*.43,t);
        }
      }
    };
    chosen=await F.touch(api,q,result,rows,'card');
    await api.w.tween(.85,k=>pulse=Math.sin(Math.PI*k));
  }
  function start(api){return LivingScene.places.start(api,[],{outside:barn});}
  const clues={fur:'Fur is soft, thin hair.',mammal:'A mammal feeds its babies milk.',feather:'Only birds have feathers.'};
  async function coats(api,q,result){
    start(api);await F.compare(api,q,result,{fur:'fur',feather:'feathers'});
  }
  async function babies(api,q,result){
    const {w}=api,s=start(api),rows=F.row(['dog','cat','cow'],26);
    const baby={puppy:'dog',kitten:'cat',calf:'cow'},settled={};
    s.overlay=(g,d,t)=>{
      F.cards(g,rows);
      for(const [n,x,y] of rows){
        g.save();g.translate(x,y+34);
        if(n==='cow'){
          g.scale(.74,.74);
          if(settled.cow==null)A.paint(g,d,A.animal('cow'),t);
          else milk(g,d,t,settled.cow);
        }else{
          const a=mother(n,0,0,.77);a.watch=settled[n]||0;A.paint(g,d,a,t);
          if(settled[n]!=null)young(g,d,a,t,1,settled[n]);
        }
        g.restore();
      }
    };
    const items=q.order.map(n=>F.print(api,n,F.size(api,3),(g,d)=>{
      if(n==='calf')A.paint(g,d,A.animal(n,0,94,1.33));
      else d(n,0,0,n==='puppy'?199:271);
    }));
    const {spots,clear}=F.targets(api,rows,'card'),help=F.cue(api,'drag');
    F.fit(api,items,spots);
    await api.match(items,spots,(t,el)=>baby[t.name]===el.dataset.part,q.ask,{
      ...result,get misses(){return result.misses;},async land(t,el){
        t.el.hidden=true;await w.tween(.71,k=>settled[el.dataset.part]=k);
      }
    });
    clear();help.remove();await w.wait(.7);
  }
  async function pointDog(api,q,result){
    const s=start(api),dog=A.animal('dog',-7,161,2.1);
    s.overlay=(g,d,t)=>A.paint(g,d,dog,t);
    await F.touch(api,q,result,[['fur',-35,-17,121,85],['legs',71,123,94,66],['eye',158,-94,53,54]],'ring');
    await api.w.tween(1,k=>dog.wiggle=Math.sin(k*6.28));
  }
  async function sortFur(api,q,result){
    start(api);
    await F.sort(api,q,result,{fur:['rabbit','dog'],feather:['robin','duck']},paint,
      {fur:'fur',dog:'dogFur',feather:'feathers'});
  }
  async function find(api,q,result){
    const s=start(api),chosen=new Set(),rows=q.order.map((n,i)=>[n,i%2?136:-136,i<2?-28:121,239,135]);
    s.overlay=(g,d,t)=>{
      F.cards(g,rows);
      for(const [n,x,y] of rows)paint(g,d,n,x,y-6*chosen.has(n),.76,t);
    };
    const {spots,clear}=F.targets(api,rows,'card'),help=F.cue(api,'tap');
    const previous=s.walker;
    let clue;
    s.walker={step(){
      if(chosen.has('badger')&&!chosen.has('child')&&!clue){
        clue=true;api.c.say('People are mammals too.');
      }
    }};
    await F.findAll(api,q,result,spots,n=>n==='badger'||n==='child',chosen);
    s.walker=previous;clear();help.remove();
  }
  async function litter(api,q,result){
    const s=start(api),rows=F.row(q.order,65);
    let k=0;
    s.overlay=(g,d,t)=>{
      for(const [n,x] of rows){
        if(n==='hen'){
          d('hen',x,113,141,{ay:1});
          for(const i of [-1,1])d('chick',x+83*i,134,45,{ay:1,sx:i});
        }else{
          const a=mother(n,x,121,.96);
          // Lower her chest towards the litter, pivoting on the haunches.
          const up=1-k;
          a.watch=k;a.chin=up*1.8;
          g.save();g.translate(x+23,121);g.rotate(up*.67);g.translate(-x-23,-121);
          A.paint(g,d,a,t);g.restore();young(g,d,a,t,3,k);
        }
      }
    };
    await F.touch(api,q,result,rows,'ring');await api.w.tween(1.24,v=>k=v);await api.w.wait(.8);
  }
  const mammal='Which one is a *mammal*?',feeds='Who feeds her baby *milk*?',words=['fur','mammal'];
  const look='Look for the one with fur.',dry='Its skin is dry and scaly.';
  go(1,'cat',pick,'Which one has *fur*?','The duck has feathers.',['cat','duck']);
  go(1,'fur',coats,'Look closely. Which one is *fur*?','Look for lots of soft, thin hairs.',['fur','feather']);
  go(1,'calf',pick,feeds,'Look for a baby that is drinking.',['cow','duck'],{pair:true});
  go(1,'dog',pick,mammal,'Look for fur.',['dog','goldfish']);
  go(1,'tags',names,'Hang up the *words*.',clues,words);
  go(2,'rabbit',pick,mammal,{frog:'A frog has smooth, wet skin.',robin:'A robin has feathers.'},['rabbit','frog','robin']);
  go(2,'coat',pick,'Look closely. Whose *coat* is this?','It is soft fur.',['rabbit','duck','sand-lizard'],{patch:true});
  go(2,'babies',babies,'Take each baby to its *mother*.','Look for the mother with the same fur.',['kitten','calf','puppy']);
  go(2,'shows',pointDog,'What shows us the dog is a *mammal*?','A frog has that too.',['fur','legs','eye']);
  const soft='It has soft fur.',feathers='It has feathers.';
  go(2,'sort',sortFur,'Put each animal on its *card*.',{rabbit:soft,dog:soft,robin:feathers,duck:feathers},['rabbit','dog','robin','duck']);
  go(3,'squirrel',pick,mammal,{'sand-lizard':dry,pigeon:'A pigeon has feathers.'},['squirrel','sand-lizard','pigeon']);
  go(3,'cub',pick,feeds,look,['polarBear','duck','robin'],{pair:true});
  go(3,'read',pick,'Read the word. Which one is it?','It says mammal.',['cow','goldfish','tortoise'],{read:'mammal'});
  go(3,'both',find,'Find both *mammals*.',{tortoise:dry,swan:'A swan has feathers.'},['badger','child','tortoise','swan']);
  go(3,'all',names,'Hang up all three *words*.',clues,[...words,'feather']);
  go(1,'mouse',litter,'Who feeds her babies *milk*?',look,['mouse','hen'],{day:true});
  go(1,'review',names,'Hang up the *words*.',clues,['mammal','feather'],{day:true});
  async function names(api,q,result){
    const {w}=api,s=q.turn?w.S:start(api);
    const cat=A.animal('cat',-29,54,.63);
    const list=q.day?['mammal','feather']:q.step===3?['fur','mammal','feather']:['fur','mammal'];
    const rows=F.row(list,-19);
    const a=mother(q.day?'mouse':'dog',0,11,.83);
    const display=(g,d,t)=>{
      F.cards(g,rows);
      for(const [name,x,y] of rows){
        g.save();g.translate(x,y);
        const move=Math.sin((s.react[name]||0)*Math.PI);
        if(name==='fur'&&q.turn){
          cat.fluff=move;Tabby.draw(g,d,cat,t);
          F.close(g,d,'catFur',69,-6,49,t);
        }else if(name==='fur')F.close(g,d,q.step===3?'badgerFur':'fur',0,0,61+move*3,t);
        else if(name==='feather')d(q.day?'hen':'pigeon',0,0,q.day?118:163,{rot:move*.08});
        else if(q.step===1||q.day){A.paint(g,d,a,t);young(g,d,a,t);}
        else {g.translate(0,54);g.scale(.77,.77);milk(g,d,t,1,move);}
        g.restore();
      }
    };
    if(q.turn){s.display=display;await w.tween(1.4,k=>s.pan=(4+k)*gap);}
    else s.overlay=display;
    const tags=rows.map(([n,x])=>[n,x,n==='mammal'?9:-12,128]);
    if(q.turn)tags[0][1]+=69;
    await LivingScene.hang(api,q,result,tags);
  }
  return {title:'Fur and milk',guided:true,outside:'barn',show,cover,turn,questions};
})();
