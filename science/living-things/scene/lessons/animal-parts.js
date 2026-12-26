LivingScene.lessons['animal-parts']=(()=>{
  const A=LivingScene.animals,F=LivingScene.wild,L=LivingScene.glass,Y=LivingScene.year;
  const groups=['fish','amphibian','reptile','bird','mammal'];
  const members=[['goldfish','fish','trout'],['frog','newt'],['sand-lizard','tortoise','snake','crocodile'],
    ['duck','pigeon','robin','swan','penguin'],['cat','dog','squirrel','rabbit','bat']];
  const group=n=>groups[members.findIndex(list=>list.includes(n))];
  const samples=['fishScales','wetSkin','dryScales','feathers','fur'];
  const skin=n=>({frog:'frog-skin',tortoise:'tortoiseLeg',snake:'snake-skin',crocodile:'crocSkin',
    penguin:'penguin-feathers',swan:'swan-feathers',trout:'troutScales',cat:'catFur',dog:'dogFur',
    squirrel:'squirrelFur',bat:'batFur'}[n]||samples[groups.indexOf(group(n))]);
  const files=LivingScene.pond.files('cat rabbit frog robin duck tortoise',
    'fishScales wetSkin dryScales feathers fur catFur tortoiseLeg sideFin tailFin backFin fish newt pigeon',
    'goldfish-body frog-skin snake snake-skin crocodile penguin penguin-feathers trout swan bat batFur crocSkin swan-feathers troutScales dogFur squirrelFur dog-body dog-head dog-front dog-back dog-tail sand-lizard-body sand-lizard-front sand-lizard-back sand-lizard-tail study cabinet drawer drawerSide deskTop');
  const paper={};
  LivingScene.paper.study={files:{...files,...Y.files('squirrel')},prepare(box){
    A.bind(box.art);L.prepare(box);
    for(const n of ['drawerSide','robin-body','duck-leg','rabbit-body','tortoise-shell'])paper[n]=box.art[n];
  }};
  const lessons=members.map(m=>m[0]);
  const facts=['A *fish* has scales and fins.','An *amphibian* has smooth, wet skin.',
    'A *reptile* has dry, scaly skin.','A *bird* has feathers.','A *mammal* has fur or hair.'];
  function creature(g,d,n,x,y,k,t){
    if(n==='bat'||n==='squirrel'||n==='newt')d(n,x,y,k*(n==='squirrel'?153:196));
    else{
      const h={cat:65,dog:68,rabbit:72,'sand-lizard':23,crocodile:19,snake:41};
      if(h[n])A.paint(g,d,A.animal(n,x,y+h[n]*k,k),t);
      else F.creature(g,d,n,x,y,k,t);
    }
  }
  function card(g,d,a,t){
    const {x,y,n,b}=a;
    g.save();g.translate(x,y);g.rotate(a.tilt||0);g.scale(b/200,b/200);
    F.cards(g,[['',0,0,200,155]]);
    if(n==='patch')F.close(g,d,'wetSkin',0,0,61,t);
    else creature(g,d,n,0,0,n==='robin'?.76:.85,t);
    if(a.light){
      const glow=g.createRadialGradient(0,45,1,0,45,53);
      glow.addColorStop(0,'#ffde55cd');glow.addColorStop(1,'#ffca3000');
      g.globalAlpha=a.light;g.fillStyle=glow;g.scale(1.39,.68);g.fillRect(-60,13,120,107);
    }
    g.restore();
  }
  const centre=144,travel=80,depth=57;
  const base=i=>-119+54*i;
  function front(s,i){
    const k=s.drawers[i];
    return {x:centre-travel*k,y:base(i)+depth*k};
  }
  function knob(w,s,i){
    const {x,y}=front(s,i);return w.toPic(x+90,y);
  }
  function drawer(g,d,s,i,t){
    const {x,y}=front(s,i),k=s.drawers[i],name=groups[i];
    if(k>0){
      // The two rails span the entire distance between the moving front
      // and its socket. The front and the lip clip the bottom of the cards.
      const plank=paper.drawerSide;
      g.save();g.translate(centre,base(i)-21);
      g.transform(1,0,-travel/depth,1,0,0);g.drawImage(plank,-111,0,222,depth*k);
      g.fillStyle='rgba(63,29,6,.48)';g.fillRect(-111,0,222,depth*k);g.restore();
      for(const side of [-1,1]){
        g.save();g.translate(centre+side*110,base(i)-24);
        g.transform(-travel*k,depth*k,0,1,0,0);
        g.drawImage(plank,0,0,1,46);g.restore();
      }
      g.save();g.beginPath();g.rect(x-109,y-24-depth*k,218,depth*k+9);g.clip();
      for(const [j,n] of s.stacks[i].entries()){
        card(g,d,{n,x:x+52-j*53,y:y-42-j*6,b:66},t);
      }
      g.restore();
    }
    if(s.flying?.index===i)card(g,d,s.flying,t);
    d('drawer',x,y,224,{sy:1.01});
    if(!s.active.includes(name))return;
    if(!s.words)F.close(g,d,samples[i],x-85,y,18,t);
    g.font='700 21px '+s.font;g.fillStyle='#44250f';g.textAlign='center';
    g.fillText(name,x+(s.words?-14:2),y+7);
  }
  function room(g,d,s,t,W,H){
    const b=Math.max(W+120,790);
    d('study',0,-H/2,b,{ay:0,sy:H/(b*.41)+.03});
    d('deskTop',0,H/2+12,b,{ay:1,sy:(H/2+15)/(b*.179)});
    if(!s.table){
      g.save();g.translate(s.shift,0);
      d('cabinet',centre,-11,294,{sy:1.61});
      for(let i=4;i>=0;i--)if(!s.drawers[i])drawer(g,d,s,i,t);
      for(let i=4;i>=0;i--)if(s.drawers[i])drawer(g,d,s,i,t);
      g.restore();
    }
    s.back?.(g,d,t);
    for(const a of s.cards)if(a!==s.picked)card(g,d,a,t);
    if(s.picked)card(g,d,s.picked,t);
    s.overlay?.(g,d,t);
    L.paint(g,d,s.lens,t);
  }
  const tile=(n,x=-160,y=91,b=184)=>({n,x,y,b});
  function scene(active=groups,cards=[]){
    return LivingScene.places.scene([],{outside:room,active,cards,font:'sans-serif',shift:0,
      drawers:groups.map(()=>0),stacks:groups.map(()=>[])});
  }
  function start(api,active,cards){
    const s=LivingScene.places.start(api,[],scene(active,cards));
    s.font=getComputedStyle(api.pic).fontFamily;return s;
  }
  function cover(){
    const s=scene(groups,[tile('rabbit')]);s.drawers[2]=1;s.stacks[2].push('tortoise');
    s.lens={key:'fur',x:-184,y:-77};return s;
  }
  const target=a=>[skin(a.n),a.x,a.y,a.b*.49,a.b*.39];
  function glass(api,cards,goal,home=[-204,-100]){
    const targets=cards.map(target);
    return L.mount(api,targets,targets[goal],null,{home,offset:[107*api.w.cam.s,-13],park:goal==null});
  }
  async function look(api,cards,index,line){
    api.c.write('*look*');
    const lens=glass(api,cards,index);
    await lens.done;
    if(line)await LivingScene.field(api).say(line);else await api.w.wait(.55);
    lens.clear();
  }
  function slide(w,i,end){
    const s=w.S,from=s.drawers[i];w.rustle(480,.32,.045);
    return w.tween(.17+.68*Math.abs(end-from),k=>s.drawers[i]=w.mix(from,end,k));
  }
  async function file(api,a,i){
    const {w}=api,s=w.S;
    if(s.drawers[i]<1)await slide(w,i,1);
    const {x,y}=front(s,i),u=x+52-s.stacks[i].length*53;
    const from={...a},top=y-99;
    s.picked=a;
    await w.tween(.76,k=>{
      a.x=w.mix(from.x,u,k);a.y=w.mix(from.y,top,k)-40*Math.sin(k*Math.PI);
      a.b=w.mix(from.b,66,k);a.tilt=-.16*Math.sin(k*Math.PI);
    });
    s.cards.splice(s.cards.indexOf(a),1);s.picked=null;
    s.flying=a;a.index=i;
    await w.tween(.56,k=>{
      a.y=w.mix(top,y-42-s.stacks[i].length*6,w.pop(k));a.tilt=.12*Math.sin(k*Math.PI);
    });
    s.stacks[i].push(a.n);s.flying=null;
    w.rustle(1100,.23);await w.wait(.56);await slide(w,i,0);
  }
  async function bring(w,n){
    const a=tile(n);w.S.cards.push(a);
    await w.tween(.81,k=>{a.y=w.mix(307,91,k);a.tilt=-.14*(1-k);});
    return a;
  }
  const show={parts:2,set(api){
    start(api,groups,[tile('robin')]).lens={x:-195,y:-98};
  },async act(api,hand){
    const {w}=api,s=w.S,d=LivingScene.field(api).demo(hand,-195,-98),a=s.cards[0];
    await d.go(-195,-98);hand.hold(true);
    await Promise.all([d.tell('I look closely at my *robin*.'),d.go(a.x,a.y,1420,(x,y)=>{
      const p=w.toWorld(x,y);Object.assign(s.lens,p,{key:p.y>24?'feathers':null});
    })]);hand.hold(false);hand.bead();await hand.wait(520);
    await d.go(-195,-98,820,(x,y)=>{const p=w.toWorld(x,y);Object.assign(s.lens,p,{key:p.y>24?'feathers':null});});
    await slide(w,3,1);await d.go(a.x,a.y);hand.hold(true);
    await Promise.all([d.tell('It has *feathers*, so it goes in here.'),d.go(108,14,1420,(x,y)=>Object.assign(a,w.toWorld(x,y)))]);
    hand.hold(false);await file(api,a,3);hand.bead();d.clear();
  }};
  // Each card and its hit area share the same position while it is carried.
  async function carry(api,q,result,indices,inspect=false){
    const {w,c}=api,s=w.S,ui=LivingScene.gestures(api);
    const items=s.cards.map(a=>{
      const el=ui.mark(a.n,()=>w.toPic(a.x,a.y),'field-spot');el.dataset.item=a.n;
      return {name:a.n,el,a,home:{...a}};
    });
    const spots=indices.map(i=>{
      const el=ui.mark(groups[i],()=>{
        const {x,y}=front(s,i);return w.toPic(x-12,y-s.drawers[i]*22);
      },'field-spot');
      el.dataset.part=groups[i];return el;
    });
    const cue=F.cue(api,'drag');cue.style.left='4%';
    const lens=inspect?glass(api,s.cards):null;
    const layout=()=>{
      ui.layout();lens?.layout();
      for(const {a,el} of items){
        el.style.width=a.b*w.cam.s+'px';el.style.height=a.b*.78*w.cam.s+'px';
      }
      spots.forEach((el,j)=>{
        el.style.width=202*w.cam.s+'px';el.style.height=(52+43*s.drawers[indices[j]])*w.cam.s+'px';
      });
    };
    w.frame.layout=layout;layout();
    const destination=el=>indices[spots.indexOf(el)];
    await Y.carry(api,items,spots,{
      line:q.ask,result,select:t=>s.picked=t.a,
      move(t,p){Object.assign(t.a,p);},
      async home(t){
        const {x,y}=t.a;
        await w.tween(.37,k=>{t.a.x=w.mix(x,t.home.x,k);t.a.y=w.mix(y,t.home.y,k);});
        if(s.picked===t.a)s.picked=null;
      },
      fit:(t,el)=>group(t.name)===el.dataset.part,
      async land(t,el){
        t.el.disabled=true;ui.remove(t.el);await file(api,t.a,destination(el));
      },
      done:()=>!s.cards.length||q.one
    });
    lens?.clear();cue.remove();ui.clear();w.frame.layout=null;
  }
  async function turn(api){
    const {w,c}=api,s=start(api),f=LivingScene.field(api);
    for(const [i,n] of lessons.entries()){
      const a=await bring(w,n);
      await look(api,[a],0);await slide(w,i,1);c.write('*drag*');
      await carry(api,{ask:'drag'},{},[i]);
      await f.say(facts[i]);
    }
    for(const i of [3,4]){
      const name=groups[i];c.write('*pull*');
      await LivingScene.stroke(api,{name,line:'pull',point:k=>w.toPic(centre+90-travel*k,base(i)+depth*k),
        set:k=>s.drawers[i]=k,offset:[-218,0],size:59});
      const {x,y}=front(s,i),a=tile(s.stacks[i].pop(),x+52,y-42,66);
      s.cards.push(a);
      await w.tween(1.25,k=>{
        a.x=w.mix(x+52,i===3?-218:-59,k);a.y=w.mix(y-42,97,k)-110*Math.sin(k*Math.PI);
        a.b=66+81*k;s.drawers[i]=1-w.part(k,.48,1);
      });
    }
    await w.tween(.82,k=>{
      s.shift=k*360;s.cards.forEach((a,j)=>{a.x=w.mix(j?-59:-218,j?121:-127,k);a.b=147+67*k;});
    });
    await Promise.all([f.say('They both have *legs*.'),w.tween(2.15,k=>s.cards.forEach(a=>a.light=Math.sin(k*Math.PI)**2))]);
    await look(api,s.cards,0);await look(api,s.cards,1,'But *feathers* and *fur* are different.');
  }
  const {rows:questions,go}=Y.questions('study','drawer');
  return {title:'Five drawers',guided:true,outside:'study',cover,show,turn,questions};
})();
