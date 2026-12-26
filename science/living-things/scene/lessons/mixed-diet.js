LivingScene.lessons['mixed-diet']=(()=>{
  const L=LivingScene,F=L.wild,Y=L.year,A=L.animals;
  const files=L.pond.files('robin rabbit heron frog duck snail','badger worm sunflowerSeed stone leaf fish',
    'berries penguin tabletop sheaf cow-body cow-front cow-back cow-head cow-tail sheep-front sheep-back sheep-body sheep-head horse-front horse-back horse-body horse-head seal-body seal-head seal-flipper cameraGarden blueDish photoPost robinBerry robinWorm badgerBerry badgerWorm blackbird tomatoPlate fishPlate');
  Object.assign(files,Y.files('hen barnMouse groundBeetle hay'));
  const ratio={};
  L.paper.visitors={files,prepare({art,sheet,cutout}){
    for(const n in files)ratio[n]=art[n].width/art[n].height;
    const c=sheet(269,364),g=c.getContext('2d');
    g.drawImage(art.leaf,0,0,269,364);g.globalCompositeOperation='source-in';
    g.fillStyle='#192a44';g.fillRect(0,0,269,364);cutout('passingShade',c,364);
  }};
  const words=['omnivore','herbivore','carnivore'];
  const clues={omnivore:'An omnivore eats plants and animals.',herbivore:'A herbivore eats only plants.',carnivore:'A carnivore eats only animals.'};
  const diet={robin:['berries','worm'],badger:['berries','worm'],rabbit:['sheaf','leaf'],heron:['fish','fish'],
    cow:['sheaf','sheaf'],duck:['weed','snail'],mouse:['sunflowerSeed','groundBeetle'],horse:['hay','hay'],
    penguin:['fish','fish'],sheep:['sheaf','sheaf'],seal:['fish','fish'],hen:['sunflowerSeed','worm']};
  function picture(d,n,x,y,b,h=b){
    d(n,x,y,Math.min(b,h*ratio[n]));
  }
  // Freeze the shared painters at one pose, even when a print is moving.
  function portrait(g,d,n,x,y,b,h){
    if(n==='mouse')n='barnMouse';
    if(ratio[n])return picture(d,n,x,y,b,h);
    const [width,height,offset]=({heron:[313,275,-33],robin:[227,172,7],rabbit:[230,169,4],
      duck:[220,153,0],frog:[207,144,0],snail:[214,122,6],seal:[235,97,5],horse:[234,203,-3],
      cow:[230,172,-5],sheep:[216,158,-2]})[n];
    const size=Math.min(b/width,h/height);
    const a=A.animal(n,x+offset*size,y+size*height*.48,size);
    a.dining=['cow','sheep','horse','seal'].includes(n);A.paint(g,d,a,0);
  }
  function print(g,d,n,x,y,b,h,lit=false){
    F.cards(g,[[n,x,y,b,h]]);
    if(lit){
      g.fillStyle='#ffe67a';g.beginPath();g.roundRect(x-b/2,y-h/2,b,h,20);g.fill();
    }
    portrait(g,d,n,x,y,b*.88,h*.82);
  }
  function pair(g,d,n,x,y,b,h){
    const gap=8,w=(b-gap)/2;
    if(n==='robin'||n==='badger'){
      print(g,d,n+'Berry',x-(w+gap)/2,y,w,h);
      print(g,d,n+'Worm',x+(w+gap)/2,y,w,h);return;
    }
    print(g,d,n,x-b*.16,y,b*.68,h);
    for(const [i,food] of diet[n].entries())print(g,d,food,x+b*.35,y+(i?1:-1)*h*.26,b*.29,h*.46);
  }
  function food(d,n,x,y,b){
    if(n==='worm'||n==='groundBeetle'||n==='sunflowerSeed'){
      const count=n==='sunflowerSeed'?5:2;
      for(let i=0;i<count;i++){
        const dx=(i-(count-1)/2)*b/count;
        d(n,x+dx,y+(i%2-.5)*b*.1,b/count*.98,{rot:(i%2?1:-1)*.28});
      }
    }else picture(d,n,x,y,b,b*.55);
  }
  function dish(d,n,x,y,b,angle=0){
    d('blueDish',x,y,b,{rot:angle});
    if(n)food(d,n,x,y-b*.17,b*.74);
  }
  const path=k=>[-191+433*k,-139-36*Math.sin(Math.PI*k)];
  const bowls=[['left',-36,126,151,95],['right',170,126,151,95]];
  function garden(g,d,s,t,W,H){
    d('cameraGarden',0,0,Math.max(W+12,H*1.5+12));
    if(s.night){
      g.fillStyle='rgba(23,30,80,'+.72*s.night+')';g.fillRect(-W/2,-H/2,W,H);
      for(let i=0;i<11;i++)d('star',-290+i*57,-195+(i*37%94),9+i%4,{a:s.night});
    }
    if(s.practice){s.practice(g,d);return;}
    const [x,y]=path(s.at);
    d(s.moon?'moon':'sun',x,y,65);
    d('photoPost',-248,67,114,{ay:1});
    for(const [i,[,u,v]] of bowls.entries())dish(d,s.meals[i],u,v,144,s.rock[i]);
    if(s.shade!=null)d('passingShade',s.shade,115,415,{rot:1.23,a:.56});
    if(s.demoFood)for(const a of s.demoFood)if(!a.down)food(d,a.n,a.x,a.y,101);
    if(s.choice)print(g,d,s.choice,-248,128,118,103);
    if(s.options)for(const row of s.options)print(g,d,...row);
    for(const p of s.photos)print(g,d,p.name,p.x,p.y,p.b,p.h,s.lit);
  }
  const scene=(props={})=>L.places.scene([],{wide:680,span:450,outside:garden,
    at:0,night:0,meals:[],rock:[0,0],photos:[],...props});
  const start=(api,props)=>L.places.start(api,[],scene(props));
  function load(w,i,n){
    const s=w.S;s.meals[i]=n;
    return w.tween(.73,(k,p)=>s.rock[i]=.16*Math.sin(p*4*Math.PI)*Math.exp(-4*p));
  }
  function pass(w,k){
    const s=w.S;s.at=k;
    s.shade=k>0&&k<1?-650+1330*k:null;
    for(let i=0;i<2;i++){
      if(!s.meals[i]||k<.46+i*.16)continue;
      w.rustle(2600,.095,.18);w.note(470,.02,.07,.045);s.meals[i]=null;
    }
  }
  async function develop(w,who){
    const s=w.S;
    for(const i of [0,1]){
      const p={x:-248,y:10,b:34,h:22,name:who==='blackbird'?who:who+(i?'Worm':'Berry')};
      s.photos.push(p);
      await w.tween(1.13,k=>{
        p.x=w.mix(-248,i?183:-49,k);p.y=w.mix(10,-20,k)-18*Math.sin(Math.PI*k);
        p.b=34+181*k;p.h=22+132*k;
      });
    }
  }
  const show={parts:2,set(api){
    start(api,{demoFood:[{n:'berries',x:-54,y:-25},{n:'worm',x:167,y:-25}]});
  },async act(api,hand){
    const {w}=api,s=w.S,h=L.field(api).demo(hand,0,0);
    const line=h.tell('I put out *berries* and *worms*.');
    for(const [i,a] of s.demoFood.entries()){
      await h.go(a.x,a.y);hand.hold(true);
      await h.go(bowls[i][1],104,960,(x,y)=>Object.assign(a,w.toWorld(x,y)));
      hand.hold(false);a.down=true;await load(w,i,a.n);
    }
    await line;hand.bead();await h.go(...path(0));hand.hold(true);
    await h.go(...path(1),2090,(x,y)=>pass(w,w.clamp((w.toWorld(x,y).x+191)/433)));
    hand.hold(false);pass(w,1);h.clear();
    await Promise.all([develop(w,'blackbird'),h.tell('Click! Look, a *blackbird* ate both!')]);hand.bead();
  }};
  async function fill(api){
    const {w,c}=api;c.write('*drag*');
    const items=['berries','worm'].map(n=>F.print(api,n,F.size(api,2),(g,d)=>food(d,n,0,0,267)));
    const {spots,clear}=F.targets(api,bowls,'ring'),cue=F.cue(api,'drag');
    F.fit(api,items,spots);
    await api.match(items,spots,()=>true,'drag',{async land(t,el){
      t.el.hidden=true;el.hidden=true;await load(w,spots.indexOf(el),t.name);
    }});
    clear();cue.remove();
  }
  async function guess(api,night,ask){
    const {w}=api,s=w.S,choices=night?['badger','heron']:['robin','rabbit'];
    const order=Math.random()<.5?choices:[...choices].reverse();
    s.options=order.map((n,i)=>[n,i?177:-49,-21,194,145]);
    // The camera, not a correctness check, resolves his prediction.
    s.choice=await F.touch(api,{ask,choices,accept:()=>true},{allow:()=>true,assist(){}},s.options,'card');
    s.options=null;
    if(!night)await L.field(api).say('Let’s look at the *photos*.');
    await develop(w,choices[0]);
  }
  async function turn(api){
    const {w,c}=api,s=start(api),f=L.field(api);
    for(const night of [false,true]){
      if(night){
        await w.tween(1.65,k=>{
          s.night=k;s.at=k<.5?1+k:(k-1);s.moon=k>=.5;
          for(const p of s.photos)p.y=-20-462*k;
        });
        s.photos=[];s.choice=null;s.lit=false;
      }
      await fill(api);
      if(!night)await f.say('Berries are from a *plant*. Worms are *animals*.');
      c.write('*pull*');
      await L.stroke(api,{name:night?'Moon':'Sun',line:'pull',point:k=>w.toPic(...path(k)),
        offset:[80,0],set:k=>pass(w,k),preview:k=>s.at=k});
      const ask=night?'Now it is *night*. Who came?':'Both are *empty*! Who ate it?';
      await f.say(ask);await guess(api,night,ask);
      if(night)await f.say('The *badger* ate both. It is an omnivore too.');
      else{
        await f.say('The *robin* ate the berries and the worms.');
        s.lit=true;await f.say('An *omnivore* eats plants and animals.');
      }
    }
    const ask='Omnivore. Herbivore.';c.write(ask);
    await labels(api,{ask,choices:words.slice(0,2),order:['herbivore','omnivore'],animals:['badger','rabbit'],turn:true},
      {wrong:t=>c.say(clues[t.name])});
    await c.say(ask);
  }
  const {rows:questions,go}=Y.questions('visitors','visitor');
  function grid(order){
    return order.map((n,i)=>[n,i%2?156:-156,i<2?-66:106,293,142]);
  }
  async function find(api,q,result){
    const s=start(api),selected=new Set();
    const list=q.order.length===4?grid(q.order):F.row(q.order,q.empty?-56:q.wrong?53:29,608);
    s.practice=(g,d)=>{
      if(q.empty){
        dish(d,null,-106,111,146);dish(d,q.left,106,111,146);
      }
      if(q.wrong){
        F.cards(g,[['',0,8,636,285]]);
        g.fillStyle='#493922';g.font='bold 28px sans-serif';g.textAlign='center';g.fillText('omnivore',0,-81);
      }
      for(const [n,x,y,b,h] of list){
        const v=y-(selected.has(n)?11:0);
        if(q.empty||q.evidence){
          if(n==='post'){
            F.cards(g,[[n,x,v,b,h]]);
            d('photoPost',x,v+62,54,{ay:1});
            portrait(g,d,'robin',x+3,v-37,88,68);
          }else print(g,d,n,x,v,b,h,selected.has(n));
        }else pair(g,d,n,x,v,b,h);
      }
    };
    if(q.two){
      const {spots,clear}=F.targets(api,list,'card'),cue=F.cue(api,'tap');
      await F.findAll(api,q,result,spots,n=>q.choices.slice(0,2).includes(n),selected);
      clear();cue.remove();
    }else selected.add(await F.touch(api,q,result,list,'card'));
    await api.w.wait(.62);
  }
  async function elseFood(api,q,result){
    const s=start(api),list=F.row(q.order,111,495);
    s.practice=(g,d)=>{
      print(g,d,'badgerBerry',0,-76,239,158);
      for(const row of list)print(g,d,...row);
    };
    await F.touch(api,q,result,list,'card');
  }
  async function word(api,q,result){
    const s=start(api);
    s.practice=(g,d)=>{
      if(q.people){
        d('tabletop',0,-99,1200,{ay:0});
        d('tomatoPlate',-147,35,255);d('fishPlate',147,35,255);
      }else pair(g,d,q.animal,0,22,536,243);
    };
    const cue=F.cue(api,'tap');
    const items=q.order.map(n=>api.c.thing(n,160,55,n,{tag:true,action:'tap'}));
    for(const t of items)t.el.classList.add('long-word');
    await api.choose(items,q,result);cue.remove();api.c.clearTray();
    if(q.people)await L.field(api).say('Some people don’t eat animals.');
  }
  async function labels(api,q,result){
    const s=q.turn?api.w.S:start(api);
    const list=F.row(q.animals,-32,615);
    s.practice=(g,d)=>{
      for(const [i,[n,x,y,b,h]] of list.entries()){
        const lift=12*Math.sin(Math.PI*(s.react[q.choices[i]]||0));
        pair(g,d,n,x,y-lift,b,h);
      }
    };
    await L.hang(api,q,result,list.map(([,x],i)=>[q.choices[i],x,43,132]));
  }
  async function sort(api,q,result){
    const s=start(api),list=F.row(words,27,620),piles=words.map(()=>[]);
    s.practice=(g,d)=>{
      F.cards(g,list.map(([n,x,y,b])=>[n,x,y,b,279]));
      for(const [i,[n,x]] of list.entries()){
        g.textAlign='center';g.fillStyle='#48331b';g.font='bold 25px sans-serif';g.fillText(n,x,-64);
        for(const [j,a] of piles[i].entries())pair(g,d,a,x,7+102*j,167,88);
      }
    };
    const items=q.order.map(n=>F.print(api,n,F.size(api,4),(g,d)=>pair(g,d,n,0,0,300,162)));
    const {spots,clear}=F.targets(api,list.map(([n,x,y,b])=>[n,x,y,b,275]),'card'),cue=F.cue(api,'drag');
    F.fit(api,items,spots);
    const group=n=>n==='rabbit'?1:n==='heron'?2:0;
    await api.match(items,spots,(t,el)=>words[group(t.name)]===el.dataset.part,q.ask,{
      ...result,reuse:true,get misses(){return result.misses;},
      land(t){piles[group(t.name)].push(t.name);}
    });
    cue.remove();clear();await api.w.wait(.65);
  }
  const both='Look for a plant and an animal.',worm='A worm is an animal.',hang='Hang up the *words*.';
  go(1,'both',find,'Who eats both *plants* and *animals*?','Grass and leaves are both plants.',['robin','rabbit']);
  go(1,'badger',elseFood,'The badger is an *omnivore*. It ate the berries. What else does it eat?','An omnivore eats animals too.',['worm','stone']);
  go(1,'robin',word,'The robin eats berries and worms. Which *word* is right?',worm,words.slice(0,2),{animal:'robin'});
  go(1,'which',find,'Which one is an *omnivore*?',both,['badger','heron']);
  go(1,'words',labels,hang,clues,words.slice(0,2),{animals:['robin','cow']});
  go(2,'gone',find,'The berries and the worms are gone. *Who* came?',
    {rabbit:'A rabbit doesn’t eat worms.',heron:'A heron doesn’t eat berries.'},['robin','rabbit','heron'],{empty:true});
  go(2,'leaves',find,'Only the leaves are gone. The worms are still there. *Who* came?',
    'Look for the one that eats plants.',['rabbit','heron','frog'],{empty:true,left:'worm'});
  go(2,'photos',find,'Which two photos show that the robin is an *omnivore*?',
    'Look at what it is eating.',['robinBerry','robinWorm','post'],{two:true,evidence:true});
  go(2,'sort',sort,'Put each animal on its *card*.',{rabbit:'It eats only plants.',heron:'It eats only animals.',
    robin:'It eats plants and animals.',badger:'It eats plants and animals.'},['rabbit','heron','robin','badger']);
  go(2,'wrong',find,'One is on the wrong *card*. Find it.','Look for the one that eats only plants.',['cow','robin','badger'],{wrong:true});
  go(3,'duck',word,'The duck eats weed and snails. Which *word* is right?','Weed is a plant. A snail is an animal.',words,{animal:'duck'});
  go(3,'read',find,'Read the word. Which one is it?','It says omnivore.',['mouse','horse','penguin'],{read:'omnivore'});
  go(3,'seeds',find,'The seeds and the beetles are gone. *Who* came?',
    {cow:'A cow doesn’t eat beetles.',heron:'A heron doesn’t eat seeds.'},['mouse','cow','heron'],{empty:true});
  go(3,'two',find,'Find both *omnivores*.',both,['duck','mouse','sheep','seal'],{two:true});
  go(3,'all',labels,'Hang up all three *words*.',clues,words,{animals:['duck','horse','penguin']});
  go(1,'hen',word,'The hen eats seeds and worms. Which *word* is right?',worm,words,{animal:'hen',day:true});
  go(1,'people',word,'People can eat plants and animals. Which *word* is right?',
    'Look for the word that means both.',words,{people:true,day:true});
  go(1,'review',labels,hang,clues,words.slice(0,2),{animals:['hen','rabbit'],day:true});
  return {title:'Who ate it?',guided:true,outside:'visitors',show,turn,questions,
    cover:()=>scene({at:.62,meals:['berries','worm'],photos:[{name:'robinBerry',x:56,y:-31,b:217,h:160}]})};
})();
