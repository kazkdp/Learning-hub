(() => {
  const lines = [
    ["l3-tag-pod", 1, "tag", "Hang up the word *pod*.", "It is long and green.", "Yes! That is the pod."],
    ["l3-open", 1, "open", "Find the *seeds*. Open the pod.", "Pull the tab.", "Yes! The seeds are inside."],
    ["l3-tag-petal", 1, "tag", "Hang up the word *petal*.", "It is red. It fell from the flower.", "Yes! That is a petal."],
    ["l3-bee", 1, "care", "Help a *pod* grow.", "A stone does not help. First the bee comes.", "Yes! The bee came. A pod grew."],
    ["l3-tap-seed", 1, "tap", "Tap a *seed*.", "The seeds lie in a row.", "Yes! That is a seed."],
    ["l3-tag-pip", 2, "tag", "Hang up the word *pip*.", "It is small and brown, in the middle.", "Yes! A pip is a seed."],
    ["l3-next-pod", 2, "next", "The petals fell. What comes *next*?", {"seed": "The seeds grow inside the pod.", "flower": "The flower was here before."}, "Yes! A tiny pod."],
    ["l3-gap", 2, "put", "One is missing. What goes *inside* the pod?", {"pip": "A pip is from an apple.", "petal": "Petals are on the flower."}, "Yes! A bean seed."],
    ["l3-apple-gap", 2, "put", "One is missing. What goes *inside* the apple?", {"bean seed": "That seed is from the pod.", "petal": "Petals are on the flower."}, "Yes! A pip."],
    ["l3-look", 2, "open", "Look for *seeds*. What can you open?", "Pull a tab.", "Yes! Seeds in both."],
    ["l3-order", 3, "order", "Put them in *order*.", "First the flower, then the pod grows.", "Yes! The flower became a pod."],
    ["l3-order-new", 3, "order", "What happens after that? Put them in *order*.", "First open the pod. Then plant the seed.", "Yes! Pod, seed, new plant."],
    ["l3-plant", 3, "care", "Grow a *new plant*. What goes in the soil?", {"petal": "A petal does not grow.", "empty pod": "There is no seed in it."}, "Yes! A seed grows into a plant."],
    ["l3-from", 3, "put", "What did this *apple* grow from?", {"leaf": "The pod did not grow from a leaf.", "pod": "A pod is from the bean plant."}, "Yes! From a flower, like the pod."],
    ["l3-tag-all", 3, "tag", "Hang up all three *words*.", {"flower": "The bee drinks here.", "pod": "It is long and green.", "seed": "It is inside the pod."}, "Yes! Flower, pod and seed."]
  ];
  const {piece:p,tag,put,names,tap,order,open,free,show,name,give,register}=Book;
  const {motion,wait}=Garden;
  const top=Bean.parts('top'), vine=Bean.parts('top','tall');
  const flower=[519,195,150],petal=tag(630,527,753,430),pod=tag(534,404,709,310);
  const podAt=[453,407,119,304];
  const spent={clipPath:'polygon(0 0,100% 0,100% 54%,48% 54%,55% 73%,65% 74%,57% 81%,44% 83%,44% 100%,0 100%)',transformOrigin:'bottom'};
  const podStyle={transformOrigin:'top',transform:'rotate(-27deg)',objectFit:'fill'};
  const stem=top.map(el=>el.id==='flower'?{...el,style:spent}:el);

  const petals=[[631,531],[241,535],[715,546]].map(([x,y],i)=>p('fallen'+i,[x,y,84,52],'petal',{rotate:[15,-24,38][i]+'deg'}));
  const ripe=[...stem,...petals,p('hanging',podAt,'hanging',podStyle)];
  const closed=Cut.pod(),apple=Cut.halves();
  const split=[p('inside',[450,300,410],'half')];
  const pip=tag(484,344,722,363);
  const spread=[p('open',[450,300,808,260])];
  const hole=[287,282,157,102];
  const garden=Bean.parts('ground','tall');
  const visit=b=>Actors.bee.arrive(b,[526,196,131]);
  async function fall(b){
    b.clearSpots();
    await Actors.bee.do(b);
    const head=b.world.get('flower');
    Object.assign(head.style,spent);
    head.dataset.sign=['flower',...top.find(p=>p.id==='flower').at,JSON.stringify(spent)].join();
    await Promise.all(petals.map(async({id,at,style},i)=>{
      await wait(540*i);
      const el=b.add(id,at,'petal');
      Object.assign(el.style,style);
      const dx=(450-at[0])/84*100;
      await motion(el,[
        {translate:dx+'% -540%',rotate:'-30deg',scale:'.7'},
        {translate:dx*.68+40+'% -403%',rotate:'34deg',scale:'1 .66'},
        {translate:dx*.54-60+'% -278%',rotate:'132deg',scale:'.95 .26'},
        {translate:dx*.22+'% -144%',rotate:'251deg',scale:'1 .91'},
        {translate:'0 0',rotate:360+parseInt(style.rotate)+'deg'}
      ],2370);
    }));
  }
  async function grow(b){
    b.clearSpots();
    await b.grow('tiny',[459,275,65,117],{from:'top',ms:830});
    await b.days(2.2);
    b.world.remove('tiny');
    const pod=b.add('hanging',podAt);
    Object.assign(pod.style,podStyle);
    await motion(pod,[{scale:'.18',rotate:'16deg'},{scale:'.56',rotate:'-7deg'},{scale:'1',rotate:'4deg'},{scale:'1',rotate:'0deg'}],2120);
  }
  async function closeUp(b){
    b.clearSpots();
    const el=b.world.get('hanging');
    if(el){
      await motion(el,[{rotate:'0deg'},{rotate:'-28deg',scale:'1.2'},{rotate:'-90deg',scale:'2.45',translate:'-18% -8%'}],1280);
    }
    await b.draw(closed.scene);
  }
  async function sow(b){
    b.clearSpots();
    b.crumbs(287,220);
    const seed=b.add('newSeed',[287,281,75],'seed');
    await motion(seed,[{translate:'0 -95%',rotate:'26deg'},{translate:'0 0',rotate:'0deg'}],520);
    if(!b.ollie)await b.days(2.4);
    await b.grow('newRoot',[287,395,190],{art:'root',from:'top',ms:1120});
    b.crumbs(287,206);
    await b.grow('newShoot',[287,202,68,160],{art:'shoot',ms:1060});
    b.world.remove('newShoot');
    await b.grow('newLeaves',[287,180,235,201],{art:'seedling',ms:1300});
  }
  const bean=Cut.pod(229,300,413),fruit=Cut.halves(666,300,204);
  const row=[p('empty',[450,300,800,256]),...[0,1,2,4,5,6].map(i=>p('bean'+i,[204+88*i,361,83],'seed'))];
  const small=[p('twig',[440,340,486])];
  const seedGap=[450,360,88];
  const firstPlant=put(garden,{seed:'bed'},{bed:hole},['petal','empty'],{view:'ground',land:sow});
  const visitAndGrow=async b=>{await visit(b);await fall(b);await grow(b);};
  register('apple-branch',lines,{
    view:'top',words:['petal','pod'],known:['seed','flower','bee'],later:{2:['pip']},days:true,
    art:['bee','drink','tiny','seedling','shoot'],demoDrop:{bee:visit,seed:sow},
    cards:{bloom:[['flower',50,50,86]],baby:[['tiny',50,50,63]],long:[['hanging',50,50,88]],row:[['open',50,50,96]],soil:[['wet',50,65,93],['seed',50,57,36]],up:[['shoot',50,43,73],['seed',50,77,27]]},
    cover(w){Bean.cover(w,'tall');w.piece('hanging',[394,182,42,145]);w.piece('little',[329,392,99],'seedling');w.piece('newRoot',[329,470,88],'root');},
    show:show(5,'top',top,async(o,b)=>{
      await give(o,b,'bee',flower,'The *bee* comes to the flower.');o.bead();
      await Promise.all([o.say('The *petals* fall.'),fall(b)]);
      await name(o,b,'petal',petal,'*Petal*.');o.bead();
      await Promise.all([o.say('A *pod* grows.'),grow(b)]);
      await name(o,b,'pod',pod,'*Pod*.');o.bead();
      await closeUp(b);b.handles({lid:closed.tab});
      await o.say('I *open* the pod.');await o.open('lid');
      await o.say('There are *seeds* inside.');o.bead();
      b.setTray(['seed']);
      const seed=b.add('taken',seedGap,'seed');
      await Paper.glide(seed,document.querySelector('.thing'),{ms:1080});seed.remove();
      await b.scene('ground','garden',garden);
      await give(o,b,'seed',hole,'I plant a *seed*.');await o.say('A new plant!');o.bead();
    }),
    arrive:{2:show(1,'top',apple.scene,async(o,b)=>{
      b.handles({apple:apple.tab});await o.say('This is an apple.');await o.open('apple');
      await o.say('A seed in an apple is a *pip*.');o.bead();
    })},
    yours:[
      free('Take the *bee* to the flower.',put(top,{bee:'flower'},{flower},[],{land:visitAndGrow})),
      free('Hang up its name: *pod*.',names(null,{pod},['pod'],[],{win:closeUp})),
      free('Open the *pod*.',open(null,{lid:closed.tab})),
      free('Plant a new *seed*.',{...firstPlant,tray:['seed'],win:b=>b.say('Your plant made a *new plant*.')})
    ]
  },{
    'l3-tag-pod':names(ripe,{pod,flower:tag(375,170,173,100)},['pod']),
    'l3-open':open(closed.scene,{lid:closed.tab}),
    'l3-tag-petal':names(ripe,{petal,pod},['petal']),
    'l3-bee':put(top,{bee:'flower'},{flower},['stone'],{land:visitAndGrow}),
    'l3-tap-seed':tap(spread,'seed',{pod:[450,235,680,103],seed:[450,365,650,93]}),
    'l3-tag-pip':names(split,{pip,stalk:tag(461,126,178,81)},['pip']),
    'l3-next-pod':put([...stem,...petals],{tiny:'place'},{place:[472,306,120]},['seed','flower'],{land:b=>b.grow('tiny',[469,302,92,162],{from:'top'})}),
    'l3-gap':put(row,{seed:'gap'},{gap:seedGap},['pip','petal']),
    'l3-apple-gap':put([p('inside',[450,300,410],'half',{maskImage:'radial-gradient(ellipse 9% 13% at 60% 60%,transparent 78%,black 85%)'})],{pip:'gap'},{gap:[489,343,74,99]},['seed','petal']),
    'l3-look':open([...bean.scene,...fruit.scene],{lid:bean.tab,apple:fruit.tab}),
    'l3-order':order('bloom','baby','long'),
    'l3-order-new':order('row','soil','up'),
    'l3-plant':firstPlant,
    'l3-from':put([...small,p('apple',[420,398,271])],{blossom:'twig'},{twig:[589,188,200]},['leaf','pod']),
    'l3-tag-all':names([p('flower',[310,212,200,336]),p('open',[526,393,577,193])],{flower:tag(356,244,148,115),pod:tag(579,347,745,224),seed:tag(465,439,253,538)})
  });
})();
