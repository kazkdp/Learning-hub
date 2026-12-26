// One sitting tabby for the basket and the meadow. The strips are printed
// straight, with their roots at the bottom and their ends under the next joint.
LivingScene.tabby=(()=>{
  const cream='#fff0ce',ginger='#e59443',stripe='#ad5125';
  let neck,tail;
  function prepare(box){
    const paint=(name,w,h,fn)=>LivingScene.year.paint(box,'tabby-'+name,w,h,fn);
    function strip(w,h,fn){
      const c=box.sheet(w*4,h*4),g=c.getContext('2d');g.scale(4,4);
      fn((colour,path)=>{g.fillStyle=box.paper(colour,box.art.grain);g.fill(new Path2D(path));});
      return c;
    }
    tail=strip(22,124,f=>{
      f(ginger,'M0 124L2 10C2 -2 20 -2 20 10L22 124Z');
      for(let y=24;y<115;y+=24)f(stripe,'M2 '+y+'q9 4 18 0v10q-9 5 -18 0Z');
      f(cream,'M2 17C0 -6 22 -6 20 17Q10 21 2 17');
    });
    neck=strip(51,78,f=>{
      f(ginger,'M0 78L5 0H45L51 78Z');
      f(cream,'M32 0H45L51 78H21Q36 52 32 0');
      f(stripe,'M3 28Q11 36 23 33Q15 41 2 39Z');
    });
    paint('body',126,116,(g,f)=>{
      f('#b45929','M83 49H108L115 100Q132 112 117 114H87Z');
      f(ginger,'M5 105C-11 61 19 58 43 21C60 -6 109 -9 110 31Q111 56 89 86L49 111Z');
      f(cream,'M103 13Q114 51 90 80L73 70Q94 36 103 13');
      f(stripe,'M31 38Q45 36 58 56L24 46ZM49 15Q55 32 72 39L60 6Z');
      f('#ed9f4b','M4 105C-17 48 76 33 60 100Q83 110 63 115H22Q8 114 4 105');
      f(stripe,'M4 76Q21 69 31 80L2 84ZM14 65Q31 58 43 72Z');
      f('#f2aa53','M66 46Q76 35 90 48L89 102Q112 114 92 115H73Z');
      f(cream,'M72 102Q103 98 100 113Q96 116 73 115Z');
      f('#ffd795','M9 74Q21 52 44 61Q25 47 9 74');
    });
    paint('head',90,86,(g,f)=>{
      f(stripe,'M48 30Q64 -3 70 2L73 41Z');
      f('#f5ac55','M12 34L5 2Q8 -2 37 21C68 15 74 36 79 50L88 55C87 85 23 97 7 62Q1 46 12 34');
      f('#cf6942','M13 12L30 25L18 34Z');
      f(stripe,'M40 21L49 20L45 36ZM53 20L62 22L56 34ZM7 43L30 48L6 51ZM8 57L31 55L13 65');
      f(cream,'M34 78Q52 69 59 55Q67 51 86 55Q90 81 49 83Z');
      f('#703822','M76 54Q95 49 85 60Q80 61 76 54');
      f('#774126','M68 65Q78 69 82 59Q80 72 68 65');
      for(const y of [60,65,70])f('#fff9e9','M65 '+y+'l-35 '+(y-65)+' 35 2');
    });
    paint('tuft',19,30,(g,f)=>{
      f(ginger,'M1 30Q6 14 1 0L11 11L13 4Q22 17 16 30Z');
      f('#fac071','M1 0L10 11L6 10Z');
    });
  }
  function draw(g,d,a,t){
    const {strip,follow}=LivingScene.motion,k=a.lower||0,h=a.fluff||0;
    const p=follow(a,t,{base:.18+.97*k,middle:.34+1.58*k,top:.31+2.33*k,face:.85*k,
      tip:-.51+.17*Math.sin(t*1.47)},{base:12,middle:10,top:9,face:8,tip:6});
    g.save();g.translate(a.x,a.y);g.scale(a.size,a.size);
    strip(g,tail,-45,-23,124,22,[-1.95,-1.67,-1.35,-1.13,p.tip]);
    for(let i=0;i<12;i++){
      const r=i/11;
      d('tabby-tuft',-57+61*r,-29-61*r+3*Math.sin(r*6),24,{ay:1,rot:-1.43+.62*r+1.46*(1-h)});
    }
    const breath=.016*Math.sin(t*2);
    const end=strip(g,neck,16,-79,65,51,[p.base,p.middle+breath,p.top]);
    d('tabby-body',-72,0,126,{ax:0,ay:1});
    g.translate(end.x,end.y);g.rotate(p.face+breath);
    d('tabby-head',-32,-59,90,{ax:0,ay:0});
    const blink=Math.max(a.shut||0,Math.max(0,1-Math.abs(t%4.6-3.9)*9));
    g.translate(26,-15);
    if(blink<.95){
      g.fillStyle='#442820';g.beginPath();g.ellipse(0,0,6,7*(1-blink),0,0,7);g.fill();
      g.fillStyle='#fff';g.beginPath();g.arc(2,-2,2*(1-blink),0,7);g.fill();
    }else{
      g.strokeStyle='#572d1b';g.lineWidth=2.4;g.beginPath();g.moveTo(-7,0);g.quadraticCurveTo(0,5,7,0);g.stroke();
    }
    g.restore();
  }
  return {draw,prepare};
})();
LivingScene.lessons.mammals=(()=>{
  const A=LivingScene.animals,F=LivingScene.wild,L=LivingScene.glass;
  const parts=(list,keys)=>Object.keys(list).flatMap(n=>keys.split(' ').map(k=>n+'-'+k));
  const room='barnWall straw cradle pool portrait';
  const farm=parts(A.farm,'body head front back tail'),rest=parts(A.mothers,'rest mother young');
  LivingScene.paper.barn={files:{wind:'scene/wind.svg',...LivingScene.year.files('hen chick polarBear squirrel barnMouse',[room,...farm,...rest,'badgerFur dogFur squirrelFur puppy bearCub robinChick swan goldfish-body'].join(' ')),...LivingScene.pond.files('cat rabbit frog robin duck tortoise','catFur fur feathers sideFin tailFin backFin kitten baby duckling pigeon badger child','sand-lizard-body sand-lizard-front sand-lizard-back sand-lizard-tail')},prepare(box){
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
      if(Math.abs(x)<width)d('barnWall',x,72,width+1,{ay:1,sy:h/((width+1)*429/1213)});
    }
    const floor=Math.max(200,H/2-24);
    for(let i=-1;i<=6;i++){
      const x=i*width-p;
      if(Math.abs(x)<width)d('straw',x,26,width+2,{ay:0,sy:floor/((width+2)*166/1226)});
    }
    s.inside?.(g,d,s,t,W);
    s.overlay?.(g,d,t,s);L.paint(g,d,s.lens,t);
  }
  const gap=880,Tabby=LivingScene.tabby;
  function roomScene(demo=false){
    const cast=demo?[mother('dog',-36,80,1.5)]:[A.animal('cat',-51,94,1.32),A.animal('cow',-63,103,1.57),A.animal('duck',-68,83,1.36)];
    const babies=(demo?['puppy']:['kitten','calf','duckling']).map(name=>({name,x:201,y:99,drink:0}));
    return LivingScene.places.scene(cast,{outside:barn,pan:0,wind:0,inside:stations,babies,demo,lit:new Set()});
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
