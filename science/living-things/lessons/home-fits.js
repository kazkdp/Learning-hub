(() => {
  const lines = [
    ["hf-roll",1,"open","Who lives under the *log*?","Roll it over.","Yes! Woodlice."],
    ["hf-tag-damp",1,"tag","Hang up the word *damp*.","It is a little wet.","Yes! It is damp."],
    ["hf-home",1,"put","Help the woodlouse find its *home*.","It is dry and sunny.","Yes! Dark and damp."],
    ["hf-tag-habitat",1,"tag","Hang up the word *habitat*.","It is where it lives.","Yes! The log is its habitat."],
    ["hf-back",1,"care","Put the log *back*.","Roll it back gently.","Yes! Now they are safe."],
    ["hf-tag-shelter",2,"tag","Hang up the word *shelter*.","It hides it and keeps it warm.","Yes! The leaves are shelter."],
    ["hf-sort",2,"sort","Damp or *dry*?",{"@oldLog":"It is dark and wet.","@leafPile":"It is dark and wet.","stone":"The sun dries it.","@path":"The sun dries it."},"Yes! Two damp, two dry."],
    ["hf-hedgehog",2,"put","Where does the *hedgehog* sleep in the day?","There is nowhere to hide.","Yes! Under the leaves."],
    ["hf-why",2,"tap","Why does the woodlouse *hurry* off the stone?","It is damp there. The stone is hot and dry.","Yes! It needs damp."],
    ["hf-food",2,"care","The hedgehog wakes up. What does it *eat*?","It eats small animals.","Yes! It finds beetles at night."],
    ["hf-worm",3,"put","Where does the *worm* live?","It is hard and dry.","Yes! It needs damp soil."],
    ["hf-rain",3,"care","Bring the worm *up*.","It dries the soil. Worms come up when it rains.","Yes! It comes up in the rain."],
    ["hf-match",3,"sort","Which home *fits*?",{"@woodlouse":"Dark and damp.","@hedgehog":"A shelter of leaves.","worm":"Damp soil."},"Yes! Each one in its home."],
    ["hf-wrong",3,"tap","Which animal is in the *wrong* home?",{"woodlouse":"It is dark and damp there. It fits.","hedgehog":"The leaves are its shelter. It fits."},"Yes! Let's take it home."],
    ["hf-tag-all",3,"tag","Hang up all three *words*.",{"habitat":"Where it lives.","damp":"A little wet.","shelter":"It keeps it safe."},"Yes! You know what a home gives."]
  ];
  const {piece:p,tag,put,names,tap,open,handle,show,free,register}=Book;
  const {wait,motion}=Garden;
  const lawn='@lawn',hedge=p('hedge',[455,252,935,265]);
  const sun=[p('rays',[760,98,170]),p('sun',[760,98,115])];
  const stone=p('stone',[710,437,250,163]);
  const pile=p('pile',[619,292,318,153],'@leafPile');
  const ground=p('ground',[260,414,326,107],'wet',{objectFit:'fill'});
  const log=p('log',[266,390,398,180],'@oldLog');
  const underside=p('logBack',log.at,'@logBack',{visibility:'hidden'});
  const bug=(id,x,y,width)=>p(id,[x,y,width,width*.47],'@woodlouse');
  const bugs=[bug('first',197,410,86),bug('second',329,405,94),bug('small',247,440,60)];
  const field=[hedge,...sun,pile,stone];
  const garden=[...field,ground,...bugs,underside,log];
  const lifted=garden.map(item=>item===log?{...log,style:{visibility:'hidden'}}:
    item===underside?{...underside,style:{translate:'-7% -110%'}}:item);
  const roll=(b,t)=>Moves.roll(b,'log',t,-7,-110);
  const tab=back=>handle('tab',back?[243,190]:[266,396],back?[266,396]:[243,190],{
    layers:['log'],travel:0,ms:back?1680:1350,paint:(b,t)=>roll(b,back?1-t:t)
  });
  const under=[260,411,239,104];
  const damp=tag(288,416,231,528),habitat=tag(232,337,176,109),shelter=tag(606,292,526,111);
  const place={habitat,damp:tag(274,459,193,538),shelter};
  const sleep=p('sleep',[593,274,147,129],'@curled');
  const nestled=[hedge,sleep,p('leaves',[646,319,332,121],'@leafPile')];
  const wet=p('soil',[309,436,345,154],'wet');
  const path=p('path',[708,401,331,136],'@path');
  const worm=p('worm',[306,389,177,91]);
  const demo=(parts,scene,act)=>show(parts,'garden',scene,act,lawn);

  // Use the feet and feelers from the same painting. Successive pairs lift
  // out of phase, while the body follows the path across the soil.
  async function crawl(b,id,dx,dy,ms=1350,feet=7,edge=66){
    const el=b.world.get(id);
    if(!el)return;
    const parts=[],jobs=[];
    const path=Array.from({length:17},(_,i)=>{
      const t=i/16,step=Math.sin(Math.PI*i/2);
      return {translate:(dx*t)+'% '+(dy*t+2*step)+'%'};
    });
    delete el.dataset.sign;   // it has moved: the next question draws it afresh
    const old=el.style.clipPath;
    function piece(clip,origin,amount,phase){
      const bit=el.cloneNode();bit.removeAttribute('data-piece');
      Object.assign(bit.style,{clipPath:clip,transformOrigin:origin});
      el.after(bit);parts.push(bit);
      jobs.push(motion(bit,path.map((frame,i)=>({...frame,rotate:amount*Math.sin(phase+i*1.57)+'deg'})),ms));
    }
    for(let i=0;i<feet;i++){
      const x=22+78*i/feet;
      if(feet===15)piece('inset(0 '+(100-x-78/feet-.12)+'% 67% '+x+'%)',(x+39/feet)+'% 33%',11,i*2.4+Math.PI);
      piece('inset('+edge+'% '+(100-x-78/feet-.12)+'% 0 '+x+'%)',(x+39/feet)+'% '+edge+'%',13,i*2.4);
    }
    piece('inset(0 78% 0 0)','22% 52%',9,0);
    el.style.clipPath='inset('+(feet===15?33:0)+'% 0 '+(100-edge)+'% 21.9%)';
    await Promise.all([...jobs,motion(el,path,ms)]);
    parts.forEach(bit=>bit.remove());el.style.clipPath=old;el.style.translate=path.at(-1).translate;
  }
  Field.crawl=crawl;
  async function scatter(b){
    await Promise.all([crawl(b,'first',-53,-9,820),crawl(b,'second',-93,-32,1170),crawl(b,'small',-109,-33,1010)]);
  }
  async function replace(b){
    b.clearSpots();await wait(480);await Moves.returnHome(b,t=>roll(b,t),1590);
  }
  async function hurry(b){
    const el=b.add('visitor',[694,403,114,53],'@woodlouse');
    b.world.get('logBack').before(el);
    await wait(350);await crawl(b,'visitor',-322,23,2190);
  }
  async function home(b){
    const el=b.add('visitor',[290,420,124,58],'@woodlouse');
    b.world.get('logBack').before(el);await crawl(b,'visitor',-71,-6);
    await replace(b);
    el.style.translate='-143% 5%';
    await motion(el,[{translate:'-71% -6%'},{translate:'-143% 5%'}],990);
  }
  const run=open(garden,{log:tab(false)});
  const bring=put(lifted,{'@woodlouse':'home'},{home:under,stone:stone.at},[],{land:home});
  async function shelterAtNight(b){
    b.world.frame.classList.add('dusk');
    const ball=b.world.get('sleep');
    const animal=b.add('walk',[553,321,258,156],'@hedgehog');
    animal.style.transformOrigin='right bottom';
    await Promise.all([motion(ball,[{scale:'1'},{scale:'.58'}],840),
      motion(animal,[{clipPath:'inset(0 0 0 99%)',scale:'.65'},{clipPath:'inset(0)',scale:'1'}],1020)]);
    ball.remove();
    const beetle=b.add('food',[182,411,72],'beetle');
    await motion(animal,[{translate:'0 0'},{translate:'-35% 20%',rotate:'-4deg'},{translate:'-60% 32%'},{translate:'-85% 38%',rotate:'-9deg'}],2110);
    await Field.light(beetle);
  }
  async function rain(b){
    b.add('cloud',[295,92,282,152],'@rainCloud');
    await Promise.all(Array.from({length:20},async(_,i)=>{
      await wait(i*91);const drop=b.add('rain'+i,[191+(i*59)%229,139,14,23],'drop');
      await motion(drop,[{translate:'0 0'},{translate:'0 1170%'},{translate:'0 1170%',scale:'1.5 .2'}],690);
      drop.remove();
    }));
    const dark=b.add('wet',wet.at,'wet');
    await motion(dark,[{opacity:0},{opacity:1}],890);b.world.remove('dry');
    const el=b.add('worm',worm.at,'worm');
    el.style.transformOrigin='right';
    await motion(el,[{clipPath:'inset(0 0 0 99%)',scale:'.6'},{clipPath:'inset(0 0 0 12%)',scale:'1.09 .83'},{clipPath:'inset(0)',scale:'1'}],1800);
  }
  const dry=[hedge,p('dry',wet.at,'dry')];
  const match=Field.sort({'@woodlouse':'0','@hedgehog':'1',worm:'2'},['log','leaf pile','soil'],['@oldLog','@leafPile','wet'],Field.grow);
  const hide=async b=>{
    const el=b.add('curl',sleep.at,'@curled');
    b.world.get('pile').before(el);await motion(el,[{translate:'-135% 53%'},{translate:'0 0'}],1370);
  };
  register('home-fits',lines,{
    painting:lawn,words:['damp','habitat'],later:{2:['shelter']},
    art:['@oldLog','@logBack','@leafPile','@woodlouse','stone','wet','hedge','sun','rays'],
    drop:{'@woodlouse':hurry},
    show:demo(4,garden,async(o,b)=>{
      b.handles({log:tab(false)});await o.open('log');b.clearSpots();
      await Promise.all([o.say('*Woodlice* live under here.'),scatter(b)]);o.bead();
      await Field.light(b.world.get('ground'));
      await Book.name(o,b,'damp',damp,'It is dark. It is *damp*.');o.bead();
      b.clearSpots();b.setSpots({stone:{at:stone.at,shape:'ring'}});b.setTray(['@woodlouse']);
      await Promise.all([o.put('@woodlouse','stone'),o.say('The stone is *dry*. It goes back.')]);
      b.clearSpots();await Book.name(o,b,'habitat',tag(252,212,208,71),'The log is its *habitat*.');o.bead();
      b.clearSpots();b.setTray([]);b.handles({log:tab(true)});
      await Promise.all([o.open('log'),o.say('I put the log *back*.')]);b.clearSpots();
      b.hang({habitat});o.bead();await o.wait(850);
    }),
    yours:[
      free('Roll the *log* over.',{...run,win:scatter}),
      free('Hang up the word *damp*.',names(lifted,{damp})),
      free('Help the woodlouse find its *home*.',put(lifted,{'@woodlouse':'home'},{home:under},[],{land:home}))
    ],
    arrive:{
      2:demo(2,nestled,async(o,b)=>{
        await Promise.all([o.say('The *hedgehog* sleeps here in the day.'),motion(b.world.get('sleep'),[{scale:'1'},{scale:'1.04'},{scale:'1'}],2380)]);o.bead();
        await Book.name(o,b,'shelter',shelter,'The leaves are its *shelter*.');o.bead();
      }),
      3:demo(1,dry,async(o,b)=>{await Promise.all([rain(b),o.say('A worm needs damp soil.')]);o.bead();})
    },
    cover(w){
      w.piece('hedge',[703,274,374,117],'hedge');w.piece('leaves',[689,326,160,77],'@leafPile');
      w.piece('bug',[460,419,55,29],'@woodlouse');
    }
  },{
    'hf-roll':{...run,async win(b){await scatter(b);await replace(b);}},
    'hf-tag-damp':names(lifted,{damp,dry:tag(710,422,728,541)},['damp'],[],{win:replace}),
    'hf-home':bring,
    'hf-tag-habitat':names(garden,{habitat,stone:tag(701,430,741,541)},['habitat']),
    'hf-back':open(lifted,{log:tab(true)}),
    'hf-sort':Board.places({'@oldLog':'damp','@leafPile':'damp',stone:'dry','@path':'dry'},['damp','dry']),
    'hf-tag-shelter':names([...nestled,p('beetle',[234,421,115])],{shelter,food:tag(225,409,174,141)},['shelter']),
    'hf-hedgehog':put([hedge,pile],{'@hedgehog':'pile'},{pile:pile.at,lawn:[202,415,256,154]},[],{land:hide}),
    'hf-why':tap(garden,'sun',{sun:sun[0].at,pile:pile.at,log:log.at}),
    'hf-food':put(nestled,{beetle:'animal'},{animal:sleep.at},['@autumnLeaf'],{land:shelterAtNight}),
    'hf-worm':put([hedge,path,wet],{worm:'soil'},{soil:wet.at,path:path.at},[],{land:async b=>{
      const el=b.add('worm',worm.at,'worm');
      await motion(el,[{scale:'.8 1'},{scale:'1.17 .83'},{scale:'1',translate:'-13% 12%'}],1660);
    }}),
    'hf-rain':put(dry,{'@rainCloud':'sky'},{sky:[294,94,259,145]},['sun'],{land:rain}),
    'hf-match':match,
    'hf-wrong':tap([...nestled,...sun,stone,ground,p('log',[237,323,345,150],'@oldLog'),bug('bug',207,402,107),p('worm',[692,412,161,81])],
      'worm',{worm:[692,412,199,101],woodlouse:[207,402,137,108],hedgehog:sleep.at},{win:async b=>{
        const el=b.world.get('worm');el.style.translate='-236% 23%';
        await motion(el,[{translate:'0 0'},{translate:'-117% 37%',scale:'1.15 .84'},{translate:'-236% 23%'}],1650);
      }}),
    'hf-tag-all':names([...garden.slice(0,-1),p('log',[266,356,398,167],'@oldLog')],place)
  });
})();
