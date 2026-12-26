(() => {
  const lines = [
    ["mx-worm", 1, "care", "Give the robin a *worm*.", "A robin does not eat stones.", "Yes! It eats worms."],
    ["mx-berry", 1, "care", "Now give it a *berry*.", "A robin does not eat stones.", "Yes! It eats berries too."],
    ["mx-tag", 1, "tag", "Hang up the word *omnivore*.", "It eats plants and animals.", "Yes! The robin is an omnivore."],
    ["mx-both", 1, "sort", "What does the robin *eat*?", {"berry": "It grew on a plant.", "seed": "It grew on a plant.", "worm": "It is a small animal.", "beetle": "It is a small animal."}, "Yes! It eats both kinds."],
    ["mx-who", 1, "tap", "Who eats *both*?", "The rabbit eats only plants.", "Yes! The robin eats both."],
    ["mx-three", 2, "sort", "Which *word* is it?", {"rabbit": "Only plants.", "heron": "Only animals.", "robin": "Both."}, "Yes! Three ways to eat."],
    ["mx-rabbit", 2, "care", "Feed the *rabbit*.", "It turns away. It eats only plants.", "Yes! A herbivore."],
    ["mx-heron", 2, "care", "Feed the *heron*.", "It turns away. It eats only animals.", "Yes! A carnivore."],
    ["mx-dinner", 2, "build", "Make the robin's *dinner*.", {"stone": "Nobody eats stones."}, "Yes! Plants and animals."],
    ["mx-tag-all", 2, "tag", "Hang up all three *words*.", {"herbivore": "Only plants.", "carnivore": "Only animals.", "omnivore": "Both."}, "Yes! You know all three."],
    ["mx-tag-badger", 3, "tag", "Hang up the word *badger*.", "It has a black and white face.", "Yes! That is the badger."],
    ["mx-find", 3, "open", "The badger is hungry. Where are the *worms*?", "Pull a tab and look.", "Yes! Worms in the soil."],
    ["mx-badger", 3, "build", "Make the badger's *dinner*.", {"stone": "Nobody eats stones."}, "Yes! It is an omnivore too."],
    ["mx-only", 3, "tap", "Who eats *only* plants?", {"robin": "It eats animals too.", "badger": "It eats animals too."}, "Yes! The rabbit is a herbivore."],
    ["mx-sort-big", 3, "sort", "Which *word* is it?", {"rabbit": "Only plants.", "cat": "Only meat.", "robin": "Both.", "badger": "Both."}, "Yes! You sorted them all."]
  ];
  const {piece:p,tag,names,put,tap,open,handle,name,give,show,free,register}=Book;
  const {motion,wait,box,url}=Garden;
  const {dinner,grazer,fisher,pair}=Field;
  const hedge=p('hedge',[450,302,999,304]);
  const project=(u,v,k=.44)=>([x,y,w,h=w])=>[u+(x-396)*k,v+(y-517)*k,w*k,h*k];
  const bird=where=>Actors.robin.parts.map(s=>({...s,at:where(s.at)}));
  const branch=project(524,207),start=project(678,534),landing=project(383,534);
  const lawn=[hedge,...bird(start)],perch=[hedge,...bird(branch)];
  const worm=[293,519,147,103],berry=[432,196,105];
  const omnivore=tag(569,116,728,297);
  function group(b,els){
    const wrap=box(document.createElement('div'),[450,300,900,600]);
    b.world.pieces.append(wrap);
    wrap.append(...els);
    return wrap;
  }
  async function carryWorm(b,s){
    s.el.classList.add('is-done');
    const food=b.add('worm',[291,521,97,43]);
    await Actors.robin.rest(b);
    const arrival=bird(landing);
    const hop=group(b,arrival.map(a=>b.world.get(a.id)));
    await Promise.all([Actors.worm.rest(food),motion(hop,[[0,0],[-1,.9],[-8,-9],[-15,0],[-16,1],[-24,-7],[-32.8,0]]
      .map(([x,y])=>({translate:x+'% '+y+'%'})),1330)]);
    for(const a of arrival)box(b.world.get(a.id),a.at);
    hop.replaceWith(...hop.children);
    await Actors.robin.rest(b);
    const bent=b.add('bend',landing([440,318,529,448]));
    await bent.decode();
    for(const a of arrival)b.world.get(a.id).remove();
    await motion(bent,[{rotate:'6deg'},{rotate:'0deg'}],290);
    bent.remove();
    const flight=b.add('flight',[398,423,254,217]);
    box(food,[324,402,82,37]);
    const flock=group(b,[flight,food]);
    flock.style.transformOrigin='43% 70%';
    // Drop behind the near leaves with the worm before perching.
    const leaves=b.world.get('hedge');
    await Promise.all([motion(flock,[{translate:'0 0'},{translate:'-5% -7%',rotate:'9deg'},
      {translate:'-14% -22%',rotate:'14deg',scale:'.76'},{translate:'-21% -26%',scale:'.61'}],860),
      (async()=>{await wait(Paper.still()?130:475);leaves.before(flock);})(),
      (async()=>{for(let i=0;i<5;i++){flight.src=url(i%2?'wings':'flight');await wait(Paper.still()?24:155);}})()]);
    flock.remove();
    const birdIn=b.add('flight',[565,116,245,210]);
    await motion(birdIn,[{translate:'79% -120%'},{translate:'22% -17%'},{translate:'0 0'}],880);
    birdIn.remove();
    await b.draw(perch);
    await motion(b.world.get('hedge'),[{translate:'0 0'},{translate:'0 1.5%'},{translate:'0 0'}],570);
  }
  async function pickBerry(b){
    await Actors.robin.bend(b,branch);
  }
  async function sing(b){
    const call=new Audio('living-things/robin.mp3');
    if(Kit.soundsOn())call.play().catch(()=>{});
    const head=b.world.get('head');
    await motion(head,[0,15,11,16,12,16,0].map(r=>({rotate:r+'deg'})),2020);
    call.pause();
  }
  const feed=(scene,id,where,at,act)=>put(scene,{[id]:where},{[where]:at},[],{refuse:{head:'head',origin:'55% 68%',angle:24},land:(b,k,s)=>act(b,s)});
  const giveWorm=feed(lawn,'worm','lawn',worm,carryWorm),giveBerry=feed(perch,'berry','hedge',berry,pickBerry);
  const rabbit=p('rabbit',[198,353,260]),robin=p('robin',[498,341,232]);
  const badger=p('badger',[570,369,492,247]);
  const setDusk=b=>b.world.frame.classList.add('dusk');
  async function emerge(b){
    setDusk(b);
    const el=b.world.get('badger');
    el.style.transformOrigin='68% 96%';
    const stride=Array.from({length:13},(_,i)=>({
      translate:(12-i)*4+'% '+((i%2?-3:0)-(12-i)*2.5)+'%',scale:String(.45+.55*i/12),rotate:(i%2?2:0)+'deg'
    }));
    const legs=Actors.joint(el,'0 69%,100% 69%,100% 100%,0 100%','68% 96%');
    el.style.clipPath='inset(0 0 29% 0)';
    await Promise.all([motion(el,stride,1920),motion(legs,stride.map((k,i)=>{
      const tilt=13*Math.sin(i*Math.PI/2);
      return {...k,transform:'translateY(-27%) skewX('+tilt+'deg) translateY(27%)'};
    }),1920)]);
    legs.remove();el.style.clipPath='';
    await motion(el,[0,-4,-2,-5,0].map(a=>({rotate:a+'deg'})),760);
  }
  async function dig(b){
    const el=b.world.get('badger');
    el.src=url('digging');
    box(el,[560,369,443,247]);
    await el.decode();
    const paw=Actors.joint(el,'15% 93%,33% 69%,46% 72%,33% 100%,15% 100%','37% 75%');
    el.style.clipPath='polygon(0 0,100% 0,100% 100%,33% 100%,46% 71%,33% 68%,15% 92%,15% 100%,0 100%)';
    for(let i=0;i<3;i++){
      b.crumbs(432,489);
      await motion(paw,[0,10,-11,0].map(n=>({rotate:n+'deg'})),447);
    }
    el.style.clipPath='';paw.remove();
    const food=b.add('worm',[375,480,105,47]);
    await Actors.worm.rest(food);
    el.src=url('badger');box(el,badger.at);
    box(food,[340,431,105,47]);
    const home=group(b,[el,food]);
    home.style.transformOrigin='63% 75%';
    await motion(home,[{scale:'1 1'},{scale:'.1 1'},{scale:'-1 1'},{translate:'23% -4%',scale:'-.85 .85'},
      {translate:'49% -14%',scale:'-.6 .6'},{translate:'78% -16%',scale:'-.5 .5'}],1150);
    home.remove();
  }
  async function reach(b){
    b.clearSpots();
    await b.draw([hedge,badger,p('blackberry',[305,318,117])]);
    setDusk(b);
    const el=b.world.get('badger');
    el.style.transformOrigin='83% 90%';
    await motion(el,[0,16,14,17,0].map(n=>({rotate:n+'deg'})),1660);
  }
  const signs={herbivore:'herbivore',carnivore:'carnivore',omnivore:'omnivore'};
  const diets=items=>Field.sort(items,signs,['leaf','fish','berry']);
  const find=open([hedge,badger,p('worm',[255,484,129]),p('second',[311,511,114],'worm'),
    p('soil',[265,499,362,147],'soilFront',{objectFit:'fill'}),p('path',[657,499,346,148],'@path',{objectFit:'fill'})],{
    soil:handle('flap',[270,455],[270,554]),path:handle('flap',[671,455],[671,554],{required:false})
  },{before:setDusk});
  const trio=[...pair,p('robin',[433,204,153])];
  const herbivore=tag(240,177,182,397),carnivore=tag(667,167,732,397);
  register('mixed-diet',lines,{
    view:'lawn',words:['omnivore'],known:['herbivore','carnivore'],later:{3:['badger']},
    visitors:[['robin',[547,344,65]],['tracks',[310,368,54,38],'fourFeet',{scenery:true,style:{rotate:'-32deg',opacity:'.79'}}]],
    demoDrop:{worm:carryWorm,berry:pickBerry},
    show:show(3,'lawn',lawn,async(o,b)=>{
      await give(o,b,'worm',worm,'The robin eats *worms*.');o.bead();
      await give(o,b,'berry',berry,'It eats *berries* too.');o.bead();
      await o.say('Plants and animals.');
      await name(o,b,'omnivore',omnivore,'An *omnivore*.');o.bead();
    }),
    arrive:{3:show(1,'lawn',[hedge,badger],async(o,b)=>{
      await Promise.all([o.say('This is a *badger*.'),emerge(b)]);
      await Promise.all([o.say('It eats worms and blackberries.'),dig(b)]);o.bead();
    })},
    yours:[free('Give the robin a *worm*.',giveWorm),free('Give it a *berry*.',giveBerry),
      free('Hang up the word *omnivore*.',names(perch,{omnivore},['omnivore'],[],{win:sing}))],
  },{
    'mx-worm':{...giveWorm,tray:['worm','stone']},
    'mx-berry':{...giveBerry,tray:['berry','stone']},
    'mx-tag':names([hedge,rabbit,robin],{omnivore:tag(493,320,657,142),herbivore:tag(244,345,209,143)},['omnivore']),
    'mx-both':Field.sort({berry:'plants',seed:'plants',worm:'animals',beetle:'animals'},{plants:'plants',animals:'animals'},['leaf','worm']),
    'mx-who':tap([hedge,rabbit,robin],'robin',{robin:robin.at,rabbit:rabbit.at}),
    'mx-three':diets({rabbit:'herbivore',heron:'carnivore',robin:'omnivore'}),
    'mx-rabbit':{...grazer,tray:['bunch','worm']},
    'mx-heron':{...fisher,tray:['fish','berry']},
    'mx-dinner':dinner('worm','berry','stone'),
    'mx-tag-all':names(trio,{herbivore,carnivore,omnivore:tag(431,186,451,529)},undefined,[],{view:'pond'}),
    'mx-tag-badger':names([hedge,rabbit,badger],{badger:tag(409,359,658,143),rabbit:tag(203,342,205,144)},['badger'],[],{before:setDusk}),
    'mx-find':find,
    'mx-badger':{...dinner('worm','blackberry','stone'),win:reach},
    'mx-only':tap([hedge,p('robin',[462,144,177]),rabbit,badger],'rabbit',{rabbit:rabbit.at,robin:[462,144,177],badger:badger.at}),
    'mx-sort-big':diets({rabbit:'herbivore',cat:'carnivore',robin:'omnivore',badger:'omnivore'})
  });
})();
