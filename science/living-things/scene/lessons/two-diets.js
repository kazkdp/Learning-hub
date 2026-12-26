LivingScene.lessons['two-diets']=(()=>{
  const A=LivingScene.animals,F=LivingScene.wild,P=LivingScene.pond,Y=LivingScene.year;
  const files=P.files('rabbit heron cat tortoise frog','fish leaf worm','cow-body cow-front cow-back cow-head cow-tail sheep-front sheep-back sheep-body sheep-head horse-front horse-back horse-body horse-head seal-body seal-head seal-flipper penguin dinnerRock sheaf hamper fishDish dish');
  Object.assign(files,Y.files('carrot lettuce tuft1 tuft2 caterpillar hay'),{bank:'scene/bank.svg',hedgerow:'scene/hedgerow.svg'});
  LivingScene.paper.meadows={files,prepare:P.prepare};
  const sizes={rabbit:.94,heron:.92,cow:1.13,cat:1.03,tortoise:1.07,sheep:1.04,seal:1.12};
  const reach={rabbit:99,heron:108,cow:69,cat:86,tortoise:92,sheep:67,seal:93,horse:62};
  const floor=65;
  function diner(n,side=1){
    const a=A.animal(n,-side*448,floor,sizes[n]);
    return Object.assign(a,{dining:true,side,lower:0,away:0});
  }
  function animal(g,d,a,t){
    g.save();g.translate(a.x,0);g.scale(a.side*(a.turn??1),1);A.paint(g,d,{...a,x:0},t);g.restore();
  }
  function food(g,d,n,x,y,b,left=1){
    if(n==='fish'){
      if(left===1)d('fishDish',x,y,b);
      else{
        d('dish',x,y,b);
        if(left>0){
          g.save();g.beginPath();g.ellipse(x,y-b*.024,b*.435*left,b*.112*left,0,0,Math.PI*2);g.clip();
          d('fishDish',x,y,b*left);g.restore();
        }
      }
    }else if(left>0){
      if(n==='leaf'||n==='carrot')d(n,x,y-5,b*.68*left,{rot:1.39,sy:.96});
      else d(n==='grass'?'sheaf':n,x,y,b*left,{ay:.84});
    }
  }
  function field(g,d,s,t,W,H){
    LivingScene.places.garden(d);
    // The same bank, water and torn edge run down the right side.
    const k=s.split||0;
    const top=19,left=(238+(s.dry||0)*142)*(1-k)-12*k;
    const slope=.35-.19*k,right=left+219-195*k;
    g.save();g.beginPath();g.moveTo(left,top);g.lineTo(right,top);
    g.lineTo(right+320*.16,top+320);g.lineTo(left-320*slope,top+320);g.closePath();g.clip();
    d('deep',0,top-9,1210,{ay:0});
    for(const [x,angle] of [[left,-Math.PI/2+Math.atan(slope)],[right,Math.PI/2-Math.atan(.16)]]){
      d('surface',x,top,780,{rot:angle,ay:0,sy:.54});
    }
    d('surface',6*Math.sin(t),top-7,1120,{ay:0,sy:.55});
    g.restore();
    d('tuft1',167+88*k,35,64,{ay:1});d('tuft2',114+175*k,167,68,{ay:1});
    d('tuft1',-276,148,81,{ay:1});
    if(s.rock)d('dinnerRock',0,68+k*224,184,{sy:.9});
    if(s.meal)food(g,d,s.meal,0,47,98,s.left);
    s.back?.(g,d);
    for(const a of s.cast)animal(g,d,a,t);
    if(s.basket){
      d('hamper',0,157,232,{sy:.85});
      for(const a of s.basket)if(!a.held)food(g,d,a.n,a.x,a.y,a.b);
      for(const a of s.basket)if(a.held)food(g,d,a.n,a.x,a.y,a.b);
    }
    s.overlay?.(g,d,t,s);
  }
  function scene(cast=[],extra={}){return LivingScene.places.scene(cast,{outside:field,rock:true,left:1,...extra});}
  function start(api,extra){return LivingScene.places.start(api,[],scene([],extra));}
  const goal=a=>-a.side*a.size*reach[a.name];
  async function stride(w,a,end,seconds=3.31){
    const from=a.x;
    a.distance=Math.abs(end-from)/a.size;
    await w.tween(seconds,k=>{
      a.x=w.mix(from,end,k);a.stride=a.distance*k;
    });
    a.stride=a.distance=0;
  }
  async function arrive(w,a){
    w.S.cast.push(a);
    if(a.name==='rabbit'){
      for(let i=0;i<2;i++)await A.leap(w,a,w.mix(a.x,goal(a),1/(2-i)),floor);
    }else if(a.name==='seal'){
      for(let j=4;j>0;j--){
        const from=a.x;
        await w.tween(.97,k=>{
          a.press=Math.sin(k*Math.PI);
          a.x=w.mix(from,goal(a),w.part(k,.23,.92)/j);
        });
      }
    }else await stride(w,a,goal(a));
  }
  async function taste(w,a,right=true){
    const s=w.S;
    await w.tween(.92,k=>{a.away*=1-k;a.lower=.92*k;});
    await w.tween(.72,k=>a.lower=.92+.052*Math.sin(k*Math.PI*4));
    if(!right){
      await w.tween(.67,k=>{a.lower=.92*(1-k);a.away=k;});
      await w.wait(.6);return;
    }
    const count=s.meal==='fish'?3:5;
    for(let i=0;i<count;i++){
      await w.tween(.47,(k,p)=>{
        a.lower=.92+.11*Math.sin(k*Math.PI);
        s.left=1-(i+w.part(p,.41,.68))/count;
      });
    }
    await w.tween(.61,k=>a.lower=.92-.65*k);
    if(a.name==='cat')await w.tween(1.82,(k,p)=>{
      a.lick=Math.sin(Math.PI*k);
      a.lower=.27+a.lick*(.37+.067*Math.sin(p*24));
    });
  }
  async function serve(api,q,result,n,side){
    const {w}=api,s=w.S,a=s.cast.find(v=>v.name===n)||diner(n,side);
    s.basket=q.order.map((n,i)=>({n,x:(i-(q.order.length-1)/2)*101,y:146,b:91}));
    const ui=LivingScene.gestures(api),help=F.cue(api,'drag');
    const spot=ui.mark('stone',()=>w.toPic(0,63),'field-spot ring');spot.dataset.part='stone';
    spot.style.cssText+=';width:26%;height:17%';
    const items=s.basket.map(piece=>{
      const el=ui.mark(piece.n,()=>w.toPic(piece.x,piece.y),'field-spot');
      el.dataset.item=piece.n;el.style.width='14%';el.style.height='17%';
      return {el,name:piece.n,piece,x:piece.x,y:piece.y};
    });
    const table=async t=>{
      const p=t.piece,{x,y}=p;
      await w.tween(.56,k=>{p.x=w.mix(x,0,k);p.y=w.mix(y,47,k);});
      p.held=false;p.x=800;s.meal=t.name;s.left=1;
      if(!s.cast.includes(a))await arrive(w,a);
    };
    await Y.carry(api,items,[spot],{
      line:q.ask,result:{...result,wrong(t){t.refused=true;}},select:t=>t.piece.held=true,
      fit:t=>t.name===q.choices[0],move(t,p){Object.assign(t.piece,p);},
      async home(t){
        const p=t.piece;
        if(t.refused){
          t.refused=false;
          await table(t);await taste(w,a,false);result.wrong(t);
          s.meal=null;p.x=0;p.y=43;
        }
        const {x,y}=p;await w.tween(.44,k=>{p.x=w.mix(x,t.x,k);p.y=w.mix(y,t.y,k);});p.held=false;
      },
      async land(t){
        help.remove();spot.hidden=true;
        await table(t);await taste(w,a,t.name!=='carrot'||n!=='cat');
      },done:()=>true
    });
    help.remove();ui.clear();s.basket=null;return a;
  }
  function offer(n){return {ask:'drag',choices:[n],order:[n]};}
  const show={parts:2,set(api){
    start(api,{basket:[{n:'leaf',x:0,y:157,b:79}]});
  },async act(api,hand){
    const {w}=api,s=w.S,d=LivingScene.field(api).demo(hand,0,150),a=diner('tortoise');
    await d.go(0,150);hand.hold(true);
    await Promise.all([d.tell('I put a *leaf* down for my tortoise.'),
      d.go(0,47,1410,(x,y)=>Object.assign(s.basket[0],w.toWorld(x,y)))]);
    hand.hold(false);hand.bead();s.meal='leaf';s.basket=[];
    await Promise.all([d.tell('Look, it comes and eats the *leaf*!'),arrive(w,a).then(()=>taste(w,a))]);
    hand.bead();d.clear();
  }};
  const herb='A herbivore eats plants.',carn='A carnivore eats other animals.';
  const clues={herbivore:herb,carnivore:carn,fin:'A fish uses its fins to swim.'};
  async function pair(api,line){
    const {w,c}=api,s=w.S,f=LivingScene.field(api);
    c.write('*tap*');
    const {spots,clear}=F.targets(api,s.cast.map(a=>[a.name,a.x,floor-(a.name==='heron'?105:65),181,a.name==='heron'?214:140]),'ring');
    const help=F.cue(api,'tap');help.style.left='7%';
    await new Promise(done=>{
      for(const el of spots){el.dataset.move=el.dataset.part;el.onclick=done;}
      c.ready('tap',()=>spots[0],null,done);
    }).then(w.live(w.run));
    clear();help.remove();
    await Promise.all([f.say(line),w.tween(2.1,(k,p)=>{
      for(const a of s.cast)a.lower=.27*(1-w.part(p,0,.33))+.05*Math.sin(22*p)**2;
    })]);
  }
  async function leave(w){
    const s=w.S;
    await Promise.all(s.cast.map(async a=>{
      await w.tween(.65,k=>a.turn=Math.cos(k*Math.PI));
      a.side*=-1;a.turn=1;
      if(a.name==='rabbit')await A.leap(w,a,-431,floor);
      else await stride(w,a,451*a.side,2.43);
    }));
    s.cast=[];s.meal=null;
  }
  async function turn(api){
    const {w,c}=api,f=LivingScene.field(api),s=start(api,{dry:1});
    async function give(n,food,side,line){
      c.write('*drag*');
      await serve(api,offer(food),{},n,side);
      await f.say(line);
    }
    await give('rabbit','grass',1,'The rabbit eats *grass*.');
    await A.leap(w,s.cast[0],-165,floor);
    await give('cow','grass',-1,'The cow eats *grass* too.');
    await pair(api,'A *herbivore* eats plants.');
    await leave(w);
    await w.tween(1,k=>s.dry=1-k);
    await give('heron','fish',-1,'The heron eats *fish*. A fish is an animal.');
    await give('cat','carrot',1,'The cat doesn’t want a *carrot*.');
    s.meal=null;
    await give('cat','fish',1,'The cat eats *fish*.');
    await pair(api,'A *carnivore* eats other animals.');
    await leave(w);
    const ask='Herbivore. Carnivore.';c.write(ask);
    await labels(api,{ask,order:['carnivore','herbivore'],turn:true},{wrong:t=>c.say(clues[t.name])});
    await c.say(ask);
  }
  async function labels(api,q,result){
    const {w}=api,s=q.turn?w.S:start(api,{rock:false});
    const pair=q.day?['sheep','seal']:q.turn?['rabbit','heron']:['cow','heron'];
    const actors=pair.map((n,i)=>{
      const a=diner(n,i?-1:1);a.size=n==='heron'?.71:.93;a.y=47;return a;
    });
    const words=['herbivore','carnivore'];
    if(q.turn)await w.tween(1.1,k=>s.split=k);
    else s.split=1;
    if(q.turn)await Promise.all(actors.map(async(a,i)=>{
      s.cast.push(a);
      if(i)await stride(w,a,172,2.04);else await A.leap(w,a,-172,47);
    }));
    else {actors[0].x=-172;actors[1].x=172;s.cast=actors;}
    s.back=(g,d)=>{
      for(const [i,a] of actors.entries()){
        const k=s.react[words[i]]||0;
        a.lower=.15+.86*Math.sin(k*Math.PI);
        food(g,d,i?'fish':'grass',a.x+a.side*reach[a.name]*a.size,33,65,1-.43*Math.sin(k*Math.PI));
      }
    };
    await LivingScene.hang(api,q,result,words.map((n,i)=>[n,actors[i].x,-2,132]));
  }
  const {rows:questions,go}=Y.questions('meadows','eat');
  async function hungry(api,q,result){start(api);await serve(api,q,result,q.who,q.who==='rabbit'?1:-1);}
  go(1,'rabbit',hungry,'The rabbit is *hungry*. What does it eat?','A rabbit eats plants.',['grass','fish'],{who:'rabbit'});
  go(1,'heron',hungry,'The heron is *hungry*. What does it eat?','A heron eats other animals.',['fish','grass'],{who:'heron'});
  function cover(){
    const a=diner('rabbit');a.x=goal(a);a.lower=.87;return scene([a],{meal:'grass'});
  }
  return {title:'Dinner time',guided:true,outside:'meadows',cover,show,turn,questions};
})();
