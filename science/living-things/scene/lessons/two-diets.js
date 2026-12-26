LivingScene.lessons['two-diets']=(()=>{
  const A=LivingScene.animals,F=LivingScene.wild,P=LivingScene.pond,Y=LivingScene.year;
  const files=P.files('heron tortoise frog','fish leaf worm','cow-body cow-front cow-back cow-head cow-tail sheep-front sheep-back sheep-body sheep-head horse-front horse-back horse-body horse-head seal-body seal-head seal-flipper penguin dinnerRock sheaf hamper dish rabbit-rest rabbit-tail pool');
  Object.assign(files,Y.files('carrot lettuce tuft1 tuft2 caterpillar hay'),{coast:'scene/sea-band.svg',bank:'scene/bank.svg',hedgerow:'scene/hedgerow.svg'});
  const Tabby=LivingScene.tabby;
  LivingScene.paper.meadows={files,prepare(box){
    P.prepare(box);Tabby.prepare(box);
    Y.paint(box,'nibbler',115,145,(g,f)=>{
      f('#935932','M39 94C12 71 8 11 24 8Q43 5 55 78Z');
      f('#cf9763','M51 83C22 29 42 -9 56 3Q70 18 67 78Z');
      f('#efa886','M52 65Q37 19 51 13Q62 19 59 65Z');
      f('#c58954','M8 116Q6 80 42 69C80 56 86 84 108 103Q121 119 90 131C68 149 23 150 8 116');
      f('#dea873','M26 77Q58 51 82 79Q60 67 26 83');
      f('#f6daba','M40 142Q72 133 83 112Q94 104 110 111Q114 125 85 134Q68 147 40 142');
      f('#925037','M99 106Q119 101 110 114Q105 117 99 106');
      f('#885133','M90 121Q99 126 106 115Q101 129 90 121');
      for(const y of [114,119,124])f('#fff3dc','M91 '+y+'l-36 '+(y-120)+' 36 1');
    });
  }};
  const sizes={rabbit:1.22,heron:.92,cow:1.13,cat:1.03,tortoise:1.07,sheep:1.04,seal:1.12};
  const reach={rabbit:111,heron:198,cow:82,cat:124,tortoise:92,sheep:73,seal:93,horse:62};
  const floor=65;
  function diner(n,side=1){
    const size=sizes[n]||1;
    const a=A.animal(n,-side*size*reach[n],floor+(n==='heron'?26:0),size);
    return Object.assign(a,{dining:true,side,lower:0});
  }
  function rabbit(g,d,a,t){
    const p=LivingScene.motion.follow(a,t,{head:.94*a.lower+.013*Math.sin(t*2)},{head:11});
    g.save();g.translate(0,a.y);g.scale(a.size,a.size);
    d('rabbit-tail',-85,-35,33);
    d('rabbit-rest',-10,0,177,{ay:1,sx:-1});
    g.translate(45,-56);g.rotate(p.head);
    d('nibbler',-24,-87,94,{ax:0,ay:0});
    const blink=Math.max(a.shut||0,Math.max(0,1-10*Math.abs(t%4.3-2)));
    g.fillStyle='#382218';g.beginPath();g.ellipse(31,-8,5,Math.max(1,6*(1-blink)),0,0,7);g.fill();
    if(blink<.6){g.fillStyle='white';g.beginPath();g.arc(33,-10,1.6,0,7);g.fill();}
    g.restore();
  }
  function animal(g,d,a,t){
    g.save();g.translate(a.x,0);g.scale(a.side,1);
    a.springs||={};
    const actor={...a,x:0};
    // Reach forward over the edge of the stone, keeping both feet planted.
    if(a.name==='cow')actor.nod=-.32*a.lower;
    if(a.name==='cat')Tabby.draw(g,d,actor,t);
    else if(a.name==='rabbit')rabbit(g,d,actor,t);
    else if(a.name==='heron'){
      // The shared painter is in head coordinates here. Carry the intact
      // fish behind the upper bill until the swallow reaches the neck.
      A.paint(g,(part,...args)=>{
        if(part==='heron-head'&&a.carry!=null){
          const k=a.carry;
          d('fish',-282+238*k,-71+15*k,286*(1-.52*k),{rot:-.12,sx:-a.side});
        }
        d(part,...args);
        if(part==='heron-head'&&a.shut>.6){
          g.fillStyle='#e9e6dc';g.beginPath();g.ellipse(-94,-109,17,16,0,0,7);g.fill();
          g.strokeStyle='#807d73';g.beginPath();g.moveTo(-109,-106);g.lineTo(-79,-106);g.stroke();
        }
      },actor,t);
    }else if(a.name==='sheep'||a.name==='seal'){
      // Hold the resting pose throughout dinner, including the feet.
      A.paint(g,(part,...args)=>{
        d(part,...args);
        if(part.endsWith('-head')&&a.shut>.6){
          const sheep=a.name==='sheep';
          g.save();g.translate(...args.slice(0,2));g.translate(sheep?34:31,sheep?-26:-27);
          g.fillStyle=sheep?'#e7ba82':'#a58271';g.beginPath();g.arc(0,0,4,0,7);g.fill();
          g.strokeStyle='#563928';g.beginPath();g.moveTo(-4,0);g.lineTo(4,0);g.stroke();g.restore();
        }
      },actor,0);
    }else A.paint(g,d,actor,t);
    g.restore();
  }
  function food(g,d,n,x,y,b,left=1){
    if(n==='fish'){
      d('dish',x,y,b);
      if(left>0)d('fish',x,y-b*.07,b*.56*left);
    }else if(left>0){
      if(n==='leaf'||n==='carrot')d(n,x,y-5,b*.68*left,{rot:1.39});
      else d(n==='grass'?'sheaf':n,x,y,b*left,{ay:.84});
    }
  }
  const spacing=760;
  function place(g,d,a,t,plate,light){
    d('dinnerRock',0,68,184);
    if(plate.meal)food(g,d,plate.meal,0,47,98,plate.left);
    if(light){
      const halo=g.createRadialGradient(a.x,0,5,a.x,0,178);
      halo.addColorStop(0,'#fff496');halo.addColorStop(1,'#fff49600');
      g.save();g.globalAlpha=light;g.fillStyle=halo;g.fillRect(a.x-180,-180,360,360);g.restore();
    }
    animal(g,d,a,t);
  }
  function meadow(g,d,s,t){
    const {pan,zoom}=s;
    g.save();g.scale(zoom,zoom);g.translate(-pan,0);
    for(const a of s.cast){
      g.save();g.translate(a.station*spacing,0);
      if(a.screenX!=null){
        g.translate((a.screenX+pan*zoom)/zoom-a.station*spacing,0);
        g.scale(a.screenSize/(a.size*zoom),a.screenSize/(a.size*zoom));
        g.translate(0,a.screenY*a.size/a.screenSize-a.y);
      }
      if(a.name==='heron'){
        d('pool',187,87,426);
        d('reeds',320,70,109,{ay:1});
      }
      d('tuft1',-270,128,95,{ay:1});
      d('tuft2',229,35,83,{ay:1});
      place(g,d,a,t,a,a.light);g.restore();
    }
    g.restore();
  }
  function field(g,d,s,t,W,H){
    if(s.sea){
      d('coast',0,-101,1000,{ay:0,sy:1.5});
      g.save();g.beginPath();g.moveTo(-640,-380);g.lineTo(73,-380);
      g.bezierCurveTo(58,-103,41,-29,99,5);
      g.bezierCurveTo(212,71,68,151,195,325);
      g.lineTo(-640,325);g.closePath();g.clip();
      LivingScene.places.garden(d);g.restore();
    }else{
      g.save();g.translate(-.043*(s.pan||0),0);LivingScene.places.garden(d);g.restore();
    }
    // The same bank, water and torn edge run down the right side.
    const k=s.split||0;
    const top=19,left=(238+(s.dry||0)*142)*(1-k)-(s.wideWater?73:12)*k;
    const slope=.35-.19*k,right=left+219-(s.wideWater?73:195)*k;
    if(!s.sea&&(s.pan==null||k)){
      g.save();g.beginPath();g.moveTo(left,top);g.lineTo(right,top);
      g.lineTo(right+320*.16,top+320);g.lineTo(left-320*slope,top+320);g.closePath();g.clip();
      d('deep',0,top-9,1210,{ay:0});
      for(const [x,angle] of [[left,-Math.PI/2+Math.atan(slope)],[right,Math.PI/2-Math.atan(.16)]]){
        d('surface',x,top,780,{rot:angle,ay:0,sy:.54});
      }
      d('surface',6*Math.sin(t),top-7,1120,{ay:0,sy:.55});
      g.restore();
    }
    d('tuft1',s.sea?74:167+88*k,35,64,{ay:1});
    d('tuft2',s.sea?101:114+175*k,167,68,{ay:1});
    d('tuft1',-276,148,81,{ay:1});
    if(s.pan!=null)meadow(g,d,s,t);
    if(s.rock)d('dinnerRock',0,68,184);
    if(s.meal)food(g,d,s.meal,0,47,98,s.left);
    s.back?.(g,d);
    if(s.pan==null)for(const a of s.cast)animal(g,d,a,t);
    if(s.basket){
      const b=s.basket.length===3?343:232;
      d('hamper',0,157,b,{sy:197/b});
      for(const a of s.basket)if(!a.held)food(g,d,a.n,a.x,a.y,a.b);
      for(const a of s.basket)if(a.held)food(g,d,a.n,a.x,a.y,a.b);
    }
    s.overlay?.(g,d,t,s);
  }
  function scene(cast=[],extra={}){return LivingScene.places.scene(cast,{outside:field,rock:true,left:1,...extra});}
  function start(api,extra){return LivingScene.places.start(api,[],scene([],extra));}
  async function swallow(w,a,plate){
    a.pose='look';await w.wait(.9);
    a.pose='over';await w.wait(.95);
    a.pose='take';a.bite=.55;await w.wait(1.05);
    a.bite=.2;await w.wait(.16);
    plate.left=0;a.carry=0;
    a.pose='lift';await w.wait(1.25);
    a.pose='up';await w.wait(.75);
    a.bite=.62;await w.tween(.95,k=>a.carry=k);
    a.carry=null;a.bite=0;
    await w.tween(1.35,k=>{a.gulp=1.02-k;if(k>.36)a.pose='rest';});
    a.gulp=null;
  }
  async function taste(w,a,right=true,plate=w.S){
    if(!right){
      if(a.name==='heron')a.pose='look';
      await w.wait(.39);
      await w.tween(.32,k=>a.shut=Math.sin(Math.PI*k));
      await w.wait(.52);a.pose='rest';return;
    }
    if(a.name==='heron')return swallow(w,a,plate);
    const still=['seal','sheep'].includes(a.name);
    const from=a.lower;
    if(!still)await w.tween(1.11,k=>a.lower=w.mix(from,1,k));
    const count=plate.meal==='fish'?3:5;
    for(let i=0;i<count;i++){
      await w.tween(.51,(k,p)=>{
        if(!still)a.lower=1-.068*Math.sin(k*Math.PI);
        plate.left=1-(i+w.part(p,.41,.68))/count;
      });
    }
    if(!still)await w.tween(.86,k=>a.lower=1-k);
  }
  async function serve(api,q,result,n,side){
    const {w}=api,s=w.S,a=n&&(s.cast.find(v=>v.name===n)||diner(n,side));
    if(a&&!s.cast.includes(a))s.cast.push(a);
    const plate=s.pan==null?s:a;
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
      p.held=false;p.x=800;plate.meal=t.name;plate.left=1;
    };
    await Y.carry(api,items,[spot],{
      line:q.ask,result:{...result,wrong(t){t.refused=true;}},select:t=>t.piece.held=true,
      fit:t=>t.name===q.choices[0],move(t,p){
        Object.assign(t.piece,p);
        if(a?.name==='heron')a.pose=p.y<114?'look':'rest';
        if(a&&['rabbit','cow','cat'].includes(n))a.lower=.13*w.clamp((146-p.y)/99);
      },
      async home(t){
        const p=t.piece;
        if(t.refused){
          t.refused=false;
          await table(t);if(a&&!q.read)await taste(w,a,false);result.wrong(t);
          plate.meal=null;p.x=0;p.y=43;
        }
        if(a){a.pose='rest';a.lower=0;}
        const {x,y}=p;await w.tween(.44,k=>{p.x=w.mix(x,t.x,k);p.y=w.mix(y,t.y,k);});p.held=false;
      },
      async land(t){
        help.remove();spot.hidden=true;
        await table(t);if(a)await taste(w,a,t.name!=='carrot'||n!=='cat',plate);
      },done:()=>true
    });
    help.remove();ui.clear();s.basket=null;return a;
  }
  function offer(n){return {ask:'drag',choices:[n],order:[n]};}
  const show={parts:2,set(api){
    start(api,{cast:[diner('tortoise')],basket:[{n:'leaf',x:0,y:157,b:79}]});
  },async act(api,hand){
    const {w}=api,s=w.S,d=LivingScene.field(api).demo(hand,0,150),a=s.cast[0];
    await d.go(0,150);hand.hold(true);
    await Promise.all([d.tell('I put a *leaf* down for my tortoise.'),
      d.go(0,47,1410,(x,y)=>Object.assign(s.basket[0],w.toWorld(x,y)))]);
    hand.hold(false);hand.bead();s.meal='leaf';s.basket=[];
    await Promise.all([d.tell('Look, it eats the *leaf*!'),taste(w,a)]);
    hand.bead();d.clear();
  }};
  const herb='A herbivore eats plants.',carn='A carnivore eats other animals.';
  const clues={herbivore:herb,carnivore:carn,fin:'A fish uses its fins to swim.'};
  async function turn(api){
    const {w,c}=api,f=LivingScene.field(api);
    const cast=['rabbit','cow','cat','heron'].map((n,i)=>Object.assign(diner(n,i%2?-1:1),{station:[1,0,3,2][i]}));
    const s=start(api,{cast,pan:spacing,zoom:1,rock:false});
    async function view(index,zoom=1){
      const x=s.pan,z=s.zoom;
      await w.tween(1.55,k=>{s.pan=w.mix(x,index*spacing,k);s.zoom=w.mix(z,zoom,k);});
    }
    async function give(i,food,line){
      if(s.pan!==cast[i].station*spacing)await view(cast[i].station);
      c.write('*drag*');
      await serve(api,offer(food),{},cast[i].name);
      await f.say(line);
    }
    async function pair(i,line){
      await view(i+.5,.48);
      await Promise.all([f.say(line),w.tween(2.25,(k,p)=>{
        for(const a of cast.slice(i,i+2)){
          a.light=Math.sin(k*Math.PI);
          if(!i)a.lower=a.light*(.74+.06*Math.sin(p*22));
        }
      })]);
    }
    await give(0,'grass','The rabbit eats *grass*.');
    await give(1,'grass','The cow eats *grass* too.');
    await pair(0,'A *herbivore* eats plants.');
    await give(3,'fish','The heron eats *fish*. A fish is an animal.');
    await give(2,'carrot','The cat doesn’t want a *carrot*.');
    cast[2].meal=null;
    await give(2,'fish','The cat eats *fish*.');
    await pair(2,'A *carnivore* eats other animals.');
    const ask='Herbivore. Carnivore.';c.write(ask);
    await labels(api,{ask,order:['carnivore','herbivore'],turn:true},{wrong:t=>c.say(clues[t.name])});
    await c.say(ask);
  }
  async function labels(api,q,result){
    const {w}=api,s=q.turn?w.S:start(api,{rock:false,sea:q.day});
    const pair=q.day?['sheep','seal']:q.turn?['rabbit','heron']:['cow','heron'];
    const actors=pair.map((n,i)=>{
      const a=diner(n,i?-1:1);a.size=n==='heron'?.7:.93;a.y=47;a.x=i?190:-184;return a;
    });
    const words=['herbivore','carnivore'];
    if(q.turn){
      // Bring the two original stations into view without moving the animals.
      const old=s.cast;
      await w.tween(1.8,k=>{
        s.split=k;
        for(const a of old){
          const i=a.station,from=(i-2.5)*spacing*.48;
          a.screenX=w.mix(from,[-711,-184+111*.93,190-198*.7,711][i],k);
          a.screenSize=w.mix(a.size*.48,i===2?.7:.93,k);
          a.screenY=w.mix(a.y*.48,47,k);
        }
      });
      delete s.pan;
    }else s.split=1;
    s.cast=actors;
    s.back=(g,d)=>{
      for(const [i,a] of actors.entries()){
        const k=Math.sin((s.react[words[i]]||0)*Math.PI);
        if(!q.day)a.lower=.15+.85*k;
        if(a.name==='heron')a.pose=k>.1?'up':'rest';
        const x=a.x+a.side*reach[a.name]*a.size;
        d('dinnerRock',x,55,118);
        food(g,d,i?'fish':'grass',x,33,65,1-.43*k);
      }
    };
    await LivingScene.hang(api,q,result,words.map((n,i)=>[n,actors[i].x,-2,132]));
  }
  const {rows:questions,go}=Y.questions('meadows','eat');
  async function hungry(api,q,result){
    start(api,{sea:q.day});await serve(api,q,result,q.who,['rabbit','sheep'].includes(q.who)?1:-1);
  }
  go(1,'rabbit',hungry,'The rabbit is *hungry*. What does it eat?','A rabbit eats plants.',['grass','fish'],{who:'rabbit'});
  go(1,'heron',hungry,'The heron is *hungry*. What does it eat?','A heron eats other animals.',['fish','grass'],{who:'heron'});
  // A small cream print keeps animals from different places apart.
  const menus={cow:'grass',rabbit:'grass',horse:'hay',cat:'fish',heron:'fish',penguin:'fish',frog:'worm',caterpillar:'leaf',tortoise:'leaf'};
  function print(g,d,n,x,y,k,t,meal,lower=.2,left=1,actor){
    if(n==='frog'||n==='penguin'||n==='caterpillar'){
      if(n==='caterpillar'){
        d('leaf',x,y+24*k,105*k,{rot:1.31});
        d(n,x,y,120*k,{rot:.08*Math.sin(t*2)});
      }else{
        const a=F.centred(n,x-24*k,y-8*k,k*.85);
        A.paint(g,d,a,t);
        if(meal)food(g,d,meal,x+76*k,y+41*k,83*k,left);
      }
      return;
    }
    const a=actor||diner(n);
    const tall=n==='heron';
    a.size=k*(tall?.63:n==='cat'?.78:1);
    a.x=x-(meal?(tall?42:n==='cat'?4:19)*k:n==='cat'?-35*k:0);
    a.y=y+(tall?82:n==='tortoise'?47:n==='horse'?86:n==='cat'?76:65)*k;
    a.lower=lower;
    if(meal){
      const fx=a.x+reach[n]*a.size,fy=a.y-(tall?22:11)*k;
      if(meal==='empty')d('dish',fx,fy,80*k);
      else{
        if(meal==='carrot')d('dish',fx,fy,80*k);
        food(g,d,meal,fx,fy,79*k,left);
      }
    }
    animal(g,d,a,t);
  }
  async function comes(api,q,result){
    const {w}=api,s=start(api,{rock:false}),rows=F.row(q.order,65);
    const a=diner(q.choices[0]);
    let x=0,y=-97;
    s.overlay=(g,d,t)=>{
      F.cards(g,rows);
      for(const [n,u,v] of rows){
        const actor=n===a.name?a:null;
        print(g,d,n,u,v,.62,t,'empty',actor?.lower,1,actor);
      }
      food(g,d,q.food,x,y,85,s.left);
    };
    await F.touch(api,q,result,rows,'card');
    const target=a.x+reach[a.name]*a.size;
    await w.tween(.92,k=>{x=k*target;y=w.mix(-97,a.y-(a.name==='heron'?16:8),k);});
    await taste(w,a);
  }
  const grid=order=>order.map((n,i)=>[n,i%2?144:-144,i<2?-35:119,260,142]);
  async function cards(api,q,result){
    const s=start(api,{rock:false}),both=q.step===3,rows=both?grid(q.order):F.row(q.order,36);
    const picked=new Set();
    let pulse=0;
    s.overlay=(g,d,t)=>{
      F.cards(g,rows);
      for(const [n,x,y,b] of rows){
        const m=n==='heron'?'grass':menus[n];
        const k=Math.min(b/258,n==='heron'||both?.66:.83);
        print(g,d,n,x,y-(picked.has(n)?7:0),k,t,m,.18+(picked.has(n)?pulse*.65:0));
      }
    };
    if(both){
      const {spots,clear}=F.targets(api,rows,'card'),help=F.cue(api,'tap');
      await F.findAll(api,q,result,spots,n=>n==='horse'||n==='caterpillar',picked);
      clear();help.remove();
    }else picked.add(await F.touch(api,q,result,rows,'card'));
    await api.w.tween(1.16,k=>pulse=Math.sin(k*Math.PI));
  }
  async function word(api,q,result){
    const {w}=api,s=start(api,{rock:false});
    const penguin=q.who==='penguin';
    let left=1;
    s.overlay=(g,d,t)=>{
      if(penguin)F.cards(g,[['',0,31,428,240]]);
      else d('dinnerRock',110,109,187);
      print(g,d,q.who,-12,18,1.69,t,menus[q.who],.91+.13*Math.sin(t*6),left);
    };
    const cue=F.cue(api,'tap');
    const items=q.order.map(n=>api.c.thing(n,164,55,n,{tag:true,action:'tap'}));
    for(const t of items)t.el.classList.add('long-word');
    await api.choose(items,q,result);api.c.clearTray();cue.remove();
    for(let i=0;i<3;i++)await w.tween(.48,k=>left=1-(i+w.part(k,.22,.74))/3);
  }
  async function dinners(api,q,result){
    const {w}=api,s=start(api,{rock:false});
    const rows=grid(['cow','rabbit','cat','heron']),plates={};
    s.overlay=(g,d,t)=>{
      F.cards(g,rows);
      for(const [n,x,y] of rows){
        const plate=plates[n];
        print(g,d,n,x,y,n==='heron'?.66:.77,t,plate?.food||'empty',plate?.lower,plate?.left,plate);
      }
    };
    const items=q.order.map(n=>F.print(api,n,F.size(api,4),(g,d)=>food(g,d,n,0,8,264)));
    const {spots,clear}=F.targets(api,rows,'card'),help=F.cue(api,'drag');
    F.fit(api,items,spots);
    await api.match(items,spots,(t,el)=>(t.name==='fish')===(menus[el.dataset.part]==='fish'),q.ask,{
      ...result,get misses(){return result.misses;},
      async land(t,el){
        t.el.hidden=true;
        const plate=plates[el.dataset.part]=Object.assign(diner(el.dataset.part),{food:t.name,left:1,lower:.2});
        await taste(w,plate,true,plate);
      }
    });
    clear();help.remove();
  }
  async function dish(api,q,result){
    start(api);await serve(api,q,result,q.read?'heron':null,-1);
  }
  async function sortDiet(api,q,result){
    const s=start(api,{rock:false}),groups={herbivore:['rabbit','tortoise'],carnivore:['cat','heron']};
    const rows=Object.keys(groups).map((n,i)=>[n,i?146:-146,40,275,190]);
    const items=q.order.map(n=>F.print(api,n,F.size(api,4),(g,d)=>print(g,d,n,0,0,1.31,0)));
    const {spots,clear}=F.targets(api,rows,'card'),help=F.cue(api,'drag'),piles=[[],[]];
    F.fit(api,items,spots);
    const letters='700 25px '+getComputedStyle(api.pic).fontFamily;
    s.overlay=(g,d,t)=>{
      F.cards(g,rows);
      for(const [i,[n,x]] of rows.entries()){
        g.textAlign='center';g.font=letters;g.fillStyle='#433621';g.fillText(n,x,-12);
        piles[i].forEach((a,j)=>print(g,d,a,x-61+j*122,62,.54,t));
      }
    };
    await api.match(items,spots,(t,el)=>groups[el.dataset.part].includes(t.name),q.ask,{
      ...result,reuse:true,get misses(){return result.misses;},
      land(t,el){piles[spots.indexOf(el)].push(t.name);}
    });
    clear();help.remove();await api.w.wait(.58);
  }
  async function three(api,q,result){
    const s=start(api,{rock:false,split:1,wideWater:true});
    s.overlay=(g,d,t)=>{
      print(g,d,'horse',-201,-2,.8,t,'hay',.44+.52*(s.react.herbivore||0));
      print(g,d,'cat',197,4,.91,t,'fish',.55+.45*(s.react.carnivore||0));
      d('fish',0,76,115,{rot:.08*Math.sin(3*t)});
    };
    await LivingScene.hang(api,q,result,[['herbivore',-191,1,146],['fin',8,63,-98],['carnivore',192,3,146]]);
  }
  const words=['herbivore','carnivore'],hang='Hang up the *words*.';
  const plant='It eats plants.',meat='It eats other animals.',fish='A fish is an animal.';
  go(1,'grass',comes,'Here is some *grass*. Who eats it?','The heron eats fish.',['cow','heron'],{food:'grass'});
  go(1,'cat',cards,'Which one is a *carnivore*?',carn,['cat','cow']);
  go(1,'names',labels,hang,clues,words);
  go(2,'fish',comes,'Here is some *fish*. Who eats it?','That one eats plants.',['heron','rabbit','cow'],{food:'fish'});
  go(2,'leaves',word,'The tortoise is eating leaves. Which *word* is right?','Leaves are part of a plant.',words,{who:'tortoise'});
  go(2,'four',dinners,'Give each animal its *dinner*.','',['carrot','fish','carrot','fish'],{
    clue:(n,el)=>['cow','rabbit'].includes(el.dataset.part)?plant:meat
  });
  go(2,'which',dish,'Which dinner is for a *carnivore*?',carn,['fish','carrot','lettuce']);
  go(2,'wrong',cards,'One animal has the wrong *dinner*. Find it.','Look at the grass. Who doesn’t eat it?',['heron','cow','cat']);
  go(3,'penguin',word,'The penguin eats fish. Which *word* is right?',fish,['carnivore','herbivore'],{who:'penguin'});
  go(3,'read',dish,'Read the word. Which food is it?','It says fish.',['fish','grass','carrot'],{read:'fish'});
  go(3,'both',cards,'Find both *herbivores*.','Look at what it is eating.',['horse','caterpillar','frog','penguin']);
  go(3,'sort',sortDiet,'Put each animal on its *card*.',{rabbit:plant,tortoise:plant,cat:meat,heron:meat},['rabbit','tortoise','cat','heron']);
  go(3,'all',three,'Hang up all three *words*.',clues,[...words,'fin']);
  go(1,'sheep',hungry,'The sheep is *hungry*. What does it eat?','A sheep eats plants.',['grass','fish'],{day:true,who:'sheep'});
  go(1,'seal',hungry,'The seal is *hungry*. What does it eat?','A seal eats other animals.',['fish','grass'],{day:true,who:'seal'});
  go(1,'review',labels,hang,clues,words,{day:true});
  function cover(){
    const a=diner('rabbit');a.lower=.87;return scene([a],{meal:'grass'});
  }
  return {title:'Dinner time',guided:true,outside:'meadows',cover,show,turn,questions};
})();
