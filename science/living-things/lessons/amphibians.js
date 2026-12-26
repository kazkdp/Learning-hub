(() => {
  const lines = [
    ["am-tag-spawn", 1, "tag", "Hang up the word *frogspawn*.", "It is jelly with eggs in it.", "Yes! That is frogspawn."],
    ["am-fold", 1, "open", "Help the frogspawn *grow*. Open the fold.", "Pull the tab.", "Yes! Tadpoles came out."],
    ["am-tag-tadpole", 1, "tag", "Hang up the word *tadpole*.", "It swims with its tail.", "Yes! That is a tadpole."],
    ["am-home", 1, "put", "Where does the *tadpole* live?", "It swims. It needs water.", "Yes! It lives in the water."],
    ["am-tail", 1, "tap", "What does the tadpole *swim* with?", "It swings from side to side.", "Yes! It swims with its tail."],
    ["am-next-legs", 2, "next", "The tadpole is big. What comes *next*?", {"little frog": "That comes later.", "frogspawn": "That came first."}, "Yes! Back legs grow first."],
    ["am-next-frog", 2, "next", "It has four legs. What comes *next*?", {"frogspawn": "That came first.", "tadpole": "It was a tadpole before."}, "Yes! A little frog!"],
    ["am-order", 2, "order", "Put them in *order*.", "First the jelly, then a tail, then legs.", "Yes! Frogspawn, tadpole, frog."],
    ["am-tag-amph", 2, "tag", "Hang up the word *amphibian*.", "It lives in water and on land.", "Yes! A frog is an amphibian."],
    ["am-wet", 2, "put", "Its skin must stay *wet*. Where does the frog go?", "The path is hot and dry.", "Yes! Its skin stays wet here."],
    ["am-tag-newt", 3, "tag", "Hang up the word *newt*.", "It has a long tail.", "Yes! That is a newt."],
    ["am-newt-next", 3, "next", "A young newt grows up. Does it keep its *tail*?", {"frog": "A newt grows up differently.", "tadpole": "That is a young frog."}, "Yes! A newt keeps its tail."],
    ["am-young", 3, "sort", "Who grows up to be *who*?", {"tadpole": "It loses its tail.", "young newt": "It keeps its tail."}, "Yes! Each one to its grown-up."],
    ["am-sort", 3, "sort", "Which *group* is it in?", {"frog": "Smooth skin, water and land.", "newt": "Smooth skin, water and land.", "goldfish": "It has fins.", "duck": "It has feathers."}, "Yes! Two amphibians, a fish and a bird."],
    ["am-tag-all", 3, "tag", "Hang up all three *words*.", {"frogspawn": "It is jelly.", "tadpole": "It has a tail.", "amphibian": "It lives in water and on land."}, "Yes! You know how a frog grows."]
  ];
  const {piece:p,tag,names,put,tap,open,name,show,free,register,order}=Book;
  const {motion,box,wait}=Garden;
  const panels=['frogspawn','tadpole','hind','froglet','littleFrog'];
  const stone=p('stone',[199,261,283,140]);
  const spawn=p('frogspawn',[772,366,163,132]);
  const little=p('littleFrog',[216,166,153,126]);
  const duck=p('duck',[598,216,295]);
  const newt=p('newt',[563,227,422,103]);
  const stages=[spawn,p('tadpole',[514,364,309,99],'tadpole',{scale:'-1 1'}),
    p('hind',[514,385,310,136],'hind',{scale:'-1 1'}),
    p('froglet',[459,382,216,125],'froglet',{scale:'-1 1'}),little];
  const pond=n=>[stone,spawn,...(n?[stages[n]]:[])];
  const frogspawn=tag(752,365,724,155),tadpole=tag(420,365,366,235),amphibian=tag(207,161,224,62);
  function add(b,n){
    const {id,at,style}=stages[n];
    const el=b.add(id,at);
    Object.assign(el.style,style);
    return el;
  }
  async function hatch(b){
    const jelly=b.world.get('frogspawn');
    await Promise.all([motion(jelly,[1,.94,1.07,.97,1].map(n=>({scale:n+' '+(2-n)})),1040),
      ...[[738,351],[783,384],[816,348]].map(async([x,y],i)=>{
        const egg=box(document.createElement('i'),[x,y,11]);
        egg.style.cssText+=';background:#433421;border-radius:50%';
        b.world.pieces.append(egg);
        await motion(egg,[0,1,-1,1,-1,0].map((n,j)=>({rotate:n*24+'deg',scale:(1+j*.45)+' 1',translate:-j*55+'% '+i*j*4+'%'})),1090);
        egg.remove();
      })]);
    const baby=add(b,1);
    baby.style.clipPath='inset(0 0 0 56%)';
    const tail=b.add('wriggle',stages[1].at,'tadpole');
    tail.style.clipPath='inset(0 41% 0 0)';
    const body=box(document.createElement('div'),stages[1].at);
    b.world.pieces.append(body);
    for(const piece of [baby,tail]){
      Object.assign(piece.style,{inset:'0',width:'100%',height:'100%',scale:'1'});
      body.append(piece);
    }
    tail.style.transformOrigin='56% 56%';
    const swim=[['65% 0',.11],['41% 18%',.35],['17% -10%',.69],['0 0',1]]
      .map(([translate,n])=>({translate,scale:-n+' '+n}));
    await Promise.all([motion(body,swim,1800),
      motion(tail,Array.from({length:23},(_,i)=>({transform:'skewY('+Math.sin(i*Math.PI/2)*13+'deg)'})),1800)]);
    body.remove();
    add(b,1);
  }
  async function legs(b,n){
    const old=b.world.get(panels[n-1]),el=add(b,n);
    const join=n===2?'55% 43%':'74% 49%';
    el.style.transformOrigin=join;
    // First unfold the legs from the belly. The older tail recedes towards its root.
    old.style.transformOrigin='85% 50%';
    await Promise.all([
      motion(old,[{clipPath:'inset(0)'},{clipPath:n===3?'inset(0 0 0 43%)':'inset(0)'},{clipPath:'inset(0 0 0 100%)'}],1440),
      motion(el,[{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0 0 44%)'},{clipPath:'inset(0)'}],1440)
    ]);
    old.remove();
  }
  async function breathe(b){
    const el=b.world.get('littleFrog');
    el.style.transformOrigin='bottom';
    const lid=box(document.createElement('i'),[262,125,21,19]);
    lid.style.cssText+=';border-radius:50%;background:#ae843d;transform-origin:top';
    const throat=box(document.createElement('i'),[273,154,23,13]);
    throat.style.cssText+=';background:#dfb66e;border-radius:50%;transform-origin:top';
    if(!Paper.still())b.world.pieces.append(lid,throat);
    await Promise.all([motion(lid,[0,0,1,0,0,0,0].map(y=>({scale:'1 '+y})),1040),
      motion(throat,[.6,1.3,.6,1.1,.6].map(y=>({scale:'1 '+y})),1040)]);
    lid.remove();throat.remove();
  }
  async function climb(b){
    const old=b.world.get('froglet');
    if(old){
      await motion(old,[{translate:'0 0'},{translate:'-28% -23%',rotate:'18deg'},{translate:'-48% -51%',rotate:'31deg',clipPath:'inset(0 0 0 32%)'}],960);
      old.remove();
    }
    const el=add(b,4);
    await motion(el,[{translate:'77% 108%',scale:'-.79 .79',rotate:'32deg'},
      {translate:'50% 45%',scale:'-.92 1',rotate:'18deg'},{translate:'35% 40%',scale:'-1 .86'},
      {translate:'9% -3%',scale:'-.92 1'},{translate:'0 0',scale:'.15 1'},{translate:'0 0',scale:'1'}],1650);
    await breathe(b);
  }
  async function jump(b,out){
    const el=b.world.get('littleFrog');
    await motion(el,[{scale:'1'},{scale:'1.12 .75'}],290);
    el.src=Garden.url('jump');
    await motion(el,Array.from({length:15},(_,i)=>{
      const t=i/14;
      return {left:(139.5+284*t)/9+'%',top:(103+226*t-650*t*(1-t))/6+'%',rotate:(-34+91*t)+'deg'};
    }),980);
    el.remove();
    await Actors.frog.do(b);
    if(out){
      b.world.remove('eyes');
      await climb(b);
    }
  }
  async function change(b,n,from){
    if(n<from){
      b.world.remove(panels[from]);
      if(n)await motion(add(b,n),[{opacity:.4},{opacity:1}],420);
      return;
    }
    const thumb=b.world.targets.querySelector('[data-move=fold]');
    if(thumb)thumb.hidden=true;
    await b.days(3);
    if(thumb)thumb.hidden=false;
    if(n===1)await hatch(b);
    else if(n<4)await legs(b,n);
    else await climb(b);
  }
  function folds(start,end,prompt){
    return open(pond(start),{strip:{move:'fold',layers:[],rail:panels.map((_,i)=>[208+152*i,516]),panels,start,to:end,
      async after(b,n,previous){
        await change(b,n,previous);
        if(n===3 && prompt)await b.say(prompt);
        return n===end;
      }}});
  }
  const both=pond(1);
  const wet=[231,200,166,119],pool=[561,375,283,128];
  register('amphibians',lines,{
    view:'pond',words:['frogspawn','tadpole','amphibian'],later:{3:['newt']},
    visitors:[['tadpole',[808,519,61]],['bank',[625,411,76],'stone',{scenery:true}],['littleFrog',[630,380,53]]],
    cards:{eggs:[['frogspawn',50,50,84]],swimmer:[['tadpole',50,50,93]],adult:[['littleFrog',50,50,81]]},
    show:show(5,'pond',[stone,spawn,p('frog',[217,163,163])],async(o,b)=>{
      const old=b.world.get('frog');
      await motion(old,[{translate:'0 0'},{translate:'49% 22%',rotate:'15deg'},{translate:'97% 118%',rotate:'51deg'}],950);
      old.remove();
      await Actors.rings(b,375,313);
      await o.say('This is *frogspawn*.');
      await name(o,b,'frogspawn',frogspawn,'There are eggs in the jelly.');o.bead();
      b.clearSpots();
      b.handles(folds(0,4).open);
      async function pull(n){
        await o.open('strip',n);
        await change(b,n,n-1);
      }
      await pull(1);
      await o.say('A *tadpole* comes out.');
      await name(o,b,'tadpole',tadpole,'It swims with its tail.',true);o.bead();
      b.world.labels.replaceChildren();
      await pull(2);await o.say('*Legs* grow.');
      await pull(3);await o.say('The tail gets shorter.');o.bead();
      await pull(4);await o.say('Now it is a little *frog*.');o.bead();
      await jump(b,true);
      await o.say('It lives in water and on land.');
      await name(o,b,'amphibian',amphibian);o.bead();await o.say('An *amphibian*.');
    }),
    arrive:{3:show(1,'pond',[newt,stone],async(o,b)=>{
      const el=b.world.get('newt');
      await Promise.all([o.say('This is a *newt*. It is an amphibian too.'),
        Actors.walk(el,newt.at,[[43,35,49],[52,49,61],[75,70,81],[84,81,93]],58,5,Array.from({length:11},(_,i)=>({translate:(i-10)*9+'% '+(i%2)*-5+'%',rotate:Math.sin(i*Math.PI/2)*3+'deg'})),2200)]);
      await o.say('It keeps its tail.');o.bead();
    })},
    yours:[free('Open the *folds*.',folds(0,1)),free('Hang up its name: *tadpole*.',names(both,{tadpole})),
      free('Open the *folds*.',folds(1,4,'Help the little frog *out* of the water.')),
      free('Hang up the word *amphibian*.',names(pond(4),{amphibian},['amphibian'],[],{win:b=>{b.clearSpots();return jump(b,false);}}))]
  },{
    'am-tag-spawn':names(both,{frogspawn,tadpole},['frogspawn']),
    'am-fold':folds(0,1),
    'am-tag-tadpole':names(both,{tadpole,frogspawn},['tadpole']),
    'am-home':put([stone],{tadpole:'pool'},{pool,stone:wet}),
    'am-tail':tap([p('tadpole',[568,409,562])],'tail',{tail:[442,427,296,149],eye:[794,374,68],head:[680,416,134,138]}),
    'am-next-legs':put(both,{backLegs:'belly'},{belly:[502,430,129,111]},['littleFrog','frogspawn'],{land:b=>legs(b,2)}),
    'am-next-frog':put(pond(3),{littleFrog:'top'},{top:wet},['frogspawn','tadpole'],{land:climb}),
    'am-order':order('eggs','swimmer','adult'),
    'am-tag-amph':names([stone,little,duck],{amphibian,duck:tag(604,211,690,87)},['amphibian']),
    'am-wet':put([stone,p('path',[659,139,414],'@path')],{frog:'stone'},{stone:wet,path:[661,108,178,126]}),
    'am-tag-newt':names([stone,little,newt],{newt:tag(602,218,679,85),frog:amphibian},['newt']),
    'am-newt-next':put([p('youngNewt',[615,392,298])],{newt:'edge'},{edge:newt.at},['frog','tadpole']),
    'am-young':Field.sort({tadpole:'frog',youngNewt:'newt'},{newt:'newt',frog:'frog'},['newt','frog']),
    'am-sort':Field.sort({frog:'amphibian',newt:'amphibian',goldfish:'fish',duck:'bird'},{fish:'fish',amphibian:'amphibian',bird:'bird'},['tailFin','frogFoot','feather']),
    'am-tag-all':names([...both,little],{frogspawn,tadpole,amphibian})
  });
})();
