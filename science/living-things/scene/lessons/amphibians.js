LivingScene.lessons.amphibians=(()=>{
  const P=LivingScene.pond,A=LivingScene.animals,F=LivingScene.wild;
  const files=P.files('robin','frogspawn stone fish newt nest sideFin tailFin backFin',
    'brown-head brown-body brown-tail brown-front brown-back goldfish-body toad-tadpole toad-eggs toad-back toad-frog');
  LivingScene.paper.life={files,prepare(box){P.prepare(box);LivingScene.lawn.edges(box);
    for(const id of ['toad-tadpole','toad-back'])box.cutout(id,box.art[id],520,'rgba(8,10,14,.7)');}};
  const steps=['eggs','tadpole','back','four','frog'];
  const clues={tadpole:'A tadpole has a long tail.',amphibian:'It lives in water, then on land.',leg:'A frog hops with its legs.'};
  const lines=['These eggs are called *frogspawn*.','A *tadpole* grows into a frog.',
    'First it grows *back legs*.','Then it grows *front legs*.','Now it can live on *land*.',
    'An *amphibian* starts life in water. Later it can live on land.'];
  const ease=(x,lo,hi)=>{const k=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return k*k*(3-2*k);};
  function eggs(g,d,x,y,w,t){
    if(!w)return;
    d('frogspawn',x,y,w,{rot:.035*Math.sin(t*2)});
    if(!t)return;
    // Wriggle the dark centres inside the original transparent eggs.
    for(const [u,v] of [[.31,.38],[.53,.17],[.72,.4],[.43,.62],[.69,.69]]){
      const dx=(u-.5)*w,dy=(v-.5)*w*.81;
      g.save();g.beginPath();g.arc(x+dx,y+dy,.069*w,0,Math.PI*2);g.clip();
      d('frogspawn',x+w*.009*Math.sin(6*t+u*14),y+w*.009*Math.cos(5*t+v*15),w,{rot:.035*Math.sin(t*2)});
      g.restore();
    }
  }
  function sample(g,d,stage,x,y,k,t=0){
    if(stage===1)return eggs(g,d,x,y,143*k,t);
    A.paint(g,d,{...A.animal('brown',x+(stage<4?12:0)*k,y+59*k,k),age:stage},t);
  }
  const end=i=>-265+i*106;
  function strip(g,d,s,t){
    const y=131-163*s.lift,n=s.open;
    g.save();g.translate(0,y);
    for(let i=0;i<5;i++){
      const fold=Math.min(1,Math.max(0,n-i));
      if(!fold)break;
      g.save();g.translate(end(i),0);g.scale(fold,1);
      g.transform(1,(i%2?-1:1)*.14*Math.sin(Math.PI*fold),0,1,0,0);
      g.fillStyle='#83634a';g.fillRect(1,-40,106,89);
      g.fillStyle=i%2?'#f6ebcd':'#fff8df';g.fillRect(0,-44,106,88);
      const light=g.createLinearGradient(0,0,106,0);
      light.addColorStop(0,'#764a2444');light.addColorStop(.13,'#764a2400');
      light.addColorStop(1,'rgba(100,65,30,'+(.04+.35*(1-fold))+')');
      g.fillStyle=light;g.fillRect(0,-44,106,88);
      sample(g,d,i+1,53,0,.444,i===1&&s.react?.tadpole?t:0);
      g.restore();
    }
    if(n<5){
      const x=end(n);
      for(let j=3;j>=0;j--){
        g.fillStyle=j%2?'#c9a67b':'#fff1c1';g.fillRect(x+j*4,-44,14,88);
      }
    }else if(!s.lift){
      g.strokeStyle='#f8bd3f';g.lineWidth=6;g.beginPath();g.roundRect(end(s.age-1),-44,106,88,6);g.stroke();
    }
    if(s.lift){
      const k=s.lift;
      g.fillStyle=s.react.amphibian?'#ffcf58':'#308373';g.fillRect(-265*k,57,530*k,18);
    }
    g.restore();
  }
  // One continuous timeline for hatch, growth, climb, rest and leap.
  function life(g,d,t,s){
    const age=s.age,hatch=ease(age,1,2),land=ease(age,4,4.49),leap=ease(age,4.59,5);
    const hop=4*leap*(1-leap),fold=ease(age,4.5,4.6)-ease(age,4.6,4.7);
    d('grass',237,-50,129,{ay:1});
    if(s.stone)d('stone',111,-38,119*s.stone,{sy:.83});
    g.save();g.translate(0,-245*s.lift);
    eggs(g,d,-130-277*hatch,-7,128*ease(age,0,.97),t);
    if(hatch){
      const x=-132+65*hatch+178*land+114*leap;
      const y=-9+63*hatch-116*land-44*hop;
      const k=(.09+1.09*hatch-.42*land);
      const a=A.animal('brown',x,y,k);
      Object.assign(a,{age,hop,fold,stretch:hop*.64});
      A.paint(g,d,a,t);
    }
    g.restore();
    strip(g,d,s,t);
  }
  function picture(age=0){return P.scene([],{line:-65,age,open:age,stone:0,lift:0,overlay:life});}
  const start=(api,n)=>LivingScene.places.start(api,[],picture(n));
  const show={parts:2,set(api){start(api,0);},async act(api,hand){
    const {w}=api,s=w.S,d=LivingScene.field(api).demo(hand,0,0);
    await Promise.all([d.tell('I pull my paper *strip*.'),d.go(end(0),131)]);
    hand.hold(true);
    await d.go(end(1),131,1410,(x,y)=>{s.age=s.open=w.clamp((w.toWorld(x,y).x-end(0))/106);});
    hand.hold(false);s.age=s.open=1;hand.bead();
    await d.tell('I can see tiny *eggs* in the pond.');hand.bead();d.clear();
  }};
  async function stone(api){
    const {w,c}=api,s=w.S;
    const [place]=LivingScene.field(api).targets([['stone',111,-38,120,84]],'socket').spots;
    const piece=c.thing('stone',110,76,'<img alt="" src="'+w.ART.stone+'">',{});
    c.write('*drag*');const help=F.cue(api,'drag');
    await c.carry(piece,place,'drag');c.clearTray();help.remove();s.stone=1;
    await w.tween(2.83,(_,p)=>s.age=s.open=4+p);
    w.rustle(500,.24);
  }
  async function slide(api){
    const {w,c}=api,s=w.S,ui=LivingScene.gestures(api);
    const at=()=>w.toPic(end(s.age-.5),131);
    const track=ui.mark('slide',()=>w.toPic(0,131),'walker');
    track.dataset.slide='';track.style.width=530*w.cam.s+'px';track.style.height=90*w.cam.s+'px';
    c.write('*slide*');
    const hint=ui.cue('slide',at,()=>w.toPic(-212,131),k=>s.age=5-.52*k,[0,-70*w.cam.s]);
    await new Promise(done=>{
      let held,busy=false;
      function set(x,y){s.age=w.clamp((w.toWorld(x,y).x+265)/106+.5,1,5);}
      function finish(){hint.clear();c.quiet();done();}
      async function replay(){
        if(busy)return;busy=true;hint.finish();c.quiet();
        const from=s.age;await w.tween(2,k=>s.age=w.mix(from,1,k));
        await w.tween(3.5,k=>s.age=1+4*k);busy=false;finish();
      }
      for(const el of [track,hint.tag]){
        el.onpointerdown=e=>{
          if(held||busy)return;hint.finish();c.stir();el.setPointerCapture(e.pointerId);
          held=e.pointerId;set(e.clientX,e.clientY);
        };
        el.onpointermove=e=>{if(e.pointerId===held){c.stir();set(e.clientX,e.clientY);}};
        el.onpointerup=e=>{if(e.pointerId===held){held=null;if(el===hint.tag&&s.age===5)replay();else finish();}};
        el.onpointercancel=()=>held=null;
        el.onclick=e=>{if(!e.detail)replay();};
      }
      c.ready('slide',()=>track,null,replay);
    }).then(w.live(w.run));
    await LivingScene.field(api).say(lines[5]);await api.next(lines[5]);ui.clear();
  }
  async function nameLife(api,q,result){
    const s=api.w.S;
    s.nameTag={w:160,h:54};
    await F.labels(api,q,result,{
      tadpole:{px:-106,py:-30,x:-106,y:-146},
      amphibian:{px:0,py:35,x:0,y:134},
      leg:{px:195,py:-20,x:204,y:-146}
    });
  }
  async function turn(api){
    const {w,c}=api,s=start(api,0),f=LivingScene.field(api);
    for(let i=0;i<4;i++){
      // A long stroke can unfold several panels. Keep the strip where the
      // hand left it and tell the story of each completed panel in order.
      if(s.open<i+1-.045){
        const rail=LivingScene.rail(api,{name:'strip',from:[end(0),131],to:[end(4),131],
          read:()=>s.open/4,set:k=>s.age=s.open=4*k,offset:[0,-70*w.cam.s],
          reached:(at,goal)=>at>=goal-.011});
        await rail.pull((i+1)/4);rail.clear();
      }
      if(s.open<i+1){
        const from=s.open;await w.tween(.13,k=>s.age=s.open=w.mix(from,i+1,k));
      }
      await f.say(lines[i]);
    }
    await stone(api);await f.say(lines[4]);await slide(api);
    await w.tween(1,k=>s.lift=k);
    const ask='Tadpole. Amphibian.';c.write(ask);
    await nameLife(api,{ask,order:['amphibian','tadpole']},{wrong:t=>c.say(clues[t.name])});
    await c.say(ask);
  }
  const {rows:questions,go}=LivingScene.year.questions('life','life');
  async function lifeWords(api,q,result){
    const s=start(api,5);s.lift=1;
    await nameLife(api,q,result);
  }
  function animal(g,d,n,x,y,k,t){
    if(steps.includes(n))sample(g,d,steps.indexOf(n)+1,x,y,k,t);
    else F.creature(g,d,n,x,y,k,t);
  }
  async function findLife(api,q,result){
    const s=P.start(api,[],{line:q.before?-148:-45,other:q.step===3});
    const rows=F.row(q.order,q.before?82:42,q.choices.length===2?518:586);
    const cards=q.order.includes('robin');
    let chosen,scale=0;
    s.overlay=(g,d,t)=>{
      if(cards)F.cards(g,rows);
      if(q.before)animal(g,d,q.before,-24,-80,.8,t);
      for(const [n,x,y] of rows){
        const k=n===chosen?scale:0;
        animal(g,d,n,x,y-26*k,(q.order.length===2?1:.76)+.09*k,t);
      }
    };
    chosen=await F.touch(api,q,result,rows,cards?'card':q.before?'ring':undefined);
    await api.w.tween(.85,k=>scale=Math.sin(k*Math.PI));
    if(q.climb){
      const x=rows.find(r=>r[0]===chosen)[1];
      // Bring the selected frog and its strip to the bank.
      await api.w.tween(.87,k=>{
        s.line=-45-20*k;
        s.overlay=(g,d,t)=>{
          sample(g,d,4,api.w.mix(x,-67,k),api.w.mix(42,-15.62,k),1+.18*k,t);
          const other=rows.find(r=>r[0]!==chosen);
          sample(g,d,2,other[1]+Math.sign(other[1])*365*k,42,1,t);
          strip(g,d,{age:4,open:4*k,lift:0,react:{}},t);
        };
      });
      Object.assign(s,{overlay:life,age:4,open:4,lift:0});await stone(api);
    }
  }
  async function whereEggs(api,q,result){
    const s=P.start(api,[],{line:-43}),rows=F.row(q.order,58,574);
    let over,fall=0;
    s.overlay=(g,d,t)=>{
      if(q.step===3)sample(g,d,5,-14,-93,.85,t);
      else if(!over)eggs(g,d,-14,-93,108,t);
      F.cards(g,rows);
      for(const [name,x,y,width] of rows){
        const b=width-26;
        g.save();g.translate(x,y);
        g.beginPath();g.roundRect(-b/2,-64,b,128,14);g.clip();
        if(name==='pond'){
          P.water(g,d,-19,t,false,700,420);
          d('reeds',b/2-15,-14,32,{ay:1});
        }
        if(name==='grass'){d('pond-bank',0,83,821,{ay:1,sy:1.9});d('grass',0,48,96,{ay:1});}
        if(name==='nest')d('nest',0,0,b-4);
        if(name==='wall'){d('wall',0,27,485);d('sun',-29,-37,49);}
        g.restore();
      }
      if(over)eggs(g,d,api.w.mix(-14,over[1],fall),api.w.mix(-93,60,fall),95,t);
    };
    await F.touch(api,q,result,rows,'card');over=rows.find(r=>r[0]==='pond');
    await api.w.tween(.94,k=>fall=k);
  }
  async function orderLife(api,q,result){
    const {w,c,add,pic}=api,field=LivingScene.field(api),order=q.sequence;
    P.start(api);const rows=F.row(order,38,578);
    const {spots}=field.targets(rows.map(([n,x,y,b])=>[n,x,y,b,112]),'socket photo-slot');
    function draw(g,d,n){
      if(q.day)d('toad-'+n,0,0,270);
      else animal(g,d,n,0,0,1.32,0);
    }
    function photo(el,name){
      const im=add(el,'field-print','canvas');im.width=im.height=320;
      const g=im.getContext('2d');g.translate(160,160);draw(g,w.stamp(g),name);
    }
    spots.forEach((el,i)=>{
      el.dataset.index=i;
      if(q.gap!=null&&i!==q.gap){el.disabled=true;photo(el,order[i]);}
    });
    const items=q.order.map(n=>F.print(api,n,F.size(api,q.order.length),draw));
    F.fit(api,items,spots);
    const help=F.cue(api,'drag');
    if(q.gap==null)q.clue=(n,el)=>order.indexOf(n)>+el.dataset.index?'That one comes later.':'That one comes sooner.';
    await api.match(items,spots,(t,el)=>t.name===el.dataset.part,q.ask,{
      ...result,single:q.gap!=null,get misses(){return result.misses;},
      land(t,el){photo(el,t.name);}
    });
    help.remove();
    for(const el of spots)await w.tween(.32,k=>el.style.translate='-50% '+(-50-9*Math.sin(k*Math.PI))+'%');
  }
  async function pointLife(api,q,result){
    const s=P.start(api,[],{line:-122});
    s.overlay=(g,d,t)=>sample(g,d,2,0,22,2.37,t);
    await F.touch(api,q,result,[['tail',-129,36,165,91],['eyes',190,-6,52,48],['mouth',222,49,50,46]]);
    await api.w.tween(.95,k=>s.overlay=(g,d,t)=>sample(g,d,2,k*53,22,2.37,t));
  }
  async function shoal(api,q,result){
    const s=P.start(api,[],{line:-133,other:true}),f=LivingScene.field(api);
    const rows=q.order.map((n,i)=>[n,(i%3-1)*192,i<3?-53:96,165,117]);
    const {spots,clear}=f.targets(rows,'ring'),help=F.cue(api,'tap');
    const selected=new Set();
    s.overlay=(g,d,t)=>{
      for(const [name,x,y] of rows){
        const n=name.split('-')[0];
        animal(g,d,n,x+4*Math.sin(t+x),y-8*selected.has(name),.69,t);
      }
    };
    await F.findAll(api,q,result,spots,n=>n.startsWith('tadpole'),selected);
    clear();help.remove();await api.w.wait(.6);
  }
  async function newt(api,q,result){
    const s=P.start(api,[A.animal('newt',0,78,2.28)],{line:-43});
    await api.w.wait(3.7);await api.w.until(()=>!Kit.isSpeaking(),6500);await LivingScene.field(api).say('Which *word* is right?');
    await F.words(api,q,result);
    await api.w.tween(1,k=>s.cast[0].x=72*k);
  }
  const four=['eggs','tadpole','back','frog'],later='That one comes later.',water='Tadpoles need water to swim.';
  go(1,'tail',findLife,'Find the *tadpole*.','Look for a long tail.',['tadpole','frog']);
  go(1,'next',findLife,'First come the eggs. What comes *next*?','Something tiny comes out of the egg.',['tadpole','frog'],{before:'eggs'});
  go(1,'eggs',whereEggs,'Where do the frog’s *eggs* go?',water,['pond','grass']);
  go(1,'climb',findLife,'Who is ready to *climb out*?','It needs legs to climb.',['four','tadpole'],{climb:true});
  go(1,'words',lifeWords,'Hang up the *words*.',clues,['tadpole','amphibian']);
  go(2,'back',findLife,'Here is a tadpole. What comes *next*?','Its back legs grow first.',['back','frog','eggs'],{before:'tadpole'});
  go(2,'order',orderLife,'Put the pictures in *order*.',later,four,{sequence:four});
  go(2,'missing',orderLife,'One picture is *missing*. Find it.','It has a tail and no legs yet.',['tadpole','frog','eggs'],{sequence:four,gap:1});
  go(2,'has',pointLife,'What does a *tadpole* have that a frog doesn’t?','A frog has that too.',['tail','eyes','mouth']);
  go(2,'which',findLife,'Which one is an *amphibian*?',{goldfish:'A goldfish always stays in the water.',robin:'A robin starts life in a nest.'},['frog','goldfish','robin']);
  go(3,'pond',shoal,'A new pond. Find all three *tadpoles*.',
    {'fish-1':'That one has fins and scales.','fish-2':'That one has fins and scales.',frog:'That one has four legs.'},
    ['tadpole-1','fish-1','tadpole-2','frog','tadpole-3','fish-2']);
  go(3,'read',findLife,'Read the word. Which one is it?','It says tadpole.',['tadpole','fish','frog'],{read:'tadpole'});
  go(3,'five',orderLife,'Put all five pictures in *order*.',later,steps,{sequence:steps});
  go(3,'lay',whereEggs,'Where will this frog lay her *eggs*?',water,['pond','nest','wall']);
  go(3,'all',lifeWords,'Hang up all three *words*.',clues,['tadpole','leg','amphibian']);
  go(1,'toad',orderLife,'Put the pictures in *order*.',later,four,{sequence:four,day:true});
  go(1,'newt',newt,'A newt starts life in *water*. Later it can live on *land*.',clues.amphibian,['amphibian','bird','fish'],{day:true});
  return {title:'A frog grows up',outside:'life',guided:true,cover:()=>picture(3.7),show,turn,questions};
})();
