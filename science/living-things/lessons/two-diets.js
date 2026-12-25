(() => {
  const lines = [
    ["di-rabbit", 1, "care", "Feed the *rabbit*.", "It turns away. It eats plants.", "Yes! It eats plants."],
    ["di-tag-herb", 1, "tag", "Hang up the word *herbivore*.", "It eats only plants.", "Yes! The rabbit is a herbivore."],
    ["di-heron", 1, "care", "Feed the *heron*.", "It turns away. It eats fish.", "Yes! It eats animals."],
    ["di-tag-carn", 1, "tag", "Hang up the word *carnivore*.", "It eats only animals.", "Yes! The heron is a carnivore."],
    ["di-plants", 1, "tap", "Who eats *plants*?", "The heron eats fish.", "Yes! The rabbit eats plants."],
    ["di-snail", 2, "care", "Feed the *snail*.", "It turns away. It eats leaves.", "Yes! The snail is a herbivore."],
    ["di-ladybird", 2, "care", "Feed the *ladybird*.", "It turns away. It eats greenfly.", "Yes! The ladybird is a carnivore."],
    ["di-food", 2, "sort", "Is it a *plant* or an animal?", {"grass": "It grows in the soil.", "leaf": "It grows in the soil.", "fish": "It swims.", "greenfly": "Greenfly are tiny animals."}, "Yes! Two plants, two animals."],
    ["di-dinner", 2, "build", "Make the rabbit's *dinner*.", {"fish": "The rabbit eats only plants."}, "Yes! Only plants."],
    ["di-sort", 2, "sort", "*Herbivore* or carnivore?", {"rabbit": "It eats plants.", "snail": "It eats plants.", "heron": "It eats animals.", "ladybird": "It eats animals."}, "Yes! Plant eaters and meat eaters."],
    ["di-cat", 3, "care", "Feed the *cat*.", "It turns away. A cat eats meat.", "Yes! A cat is a carnivore."],
    ["di-tag-both", 3, "tag", "Hang up both *words*.", {"herbivore": "It eats only plants.", "carnivore": "It eats only animals."}, "Yes! Now you know both."],
    ["di-who", 3, "tap", "Who is a *herbivore*?", "The cat and the heron eat animals.", "Yes! The rabbit eats plants."],
    ["di-find", 3, "open", "Who eats this *fish*? Look behind the reeds.", "Look for a long beak.", "Yes! The heron eats fish."],
    ["di-sort-big", 3, "sort", "*Herbivore* or carnivore?", {"snail": "It eats plants.", "rabbit": "It eats plants.", "cat": "It eats animals.", "ladybird": "It eats animals."}, "Yes! You sorted them all."]
  ];
  const {piece:p,tag,names,put,tap,open,handle,name,show,free,register}=Book;
  const {motion,url,box}=Garden;
  const rabbit=p('rabbit',[222,187,245,188]),heron=p('heron',[661,178,219,316]);
  const pair=[rabbit,heron];
  const grass=[125,265,160,104],pool=[529,351,158,105];
  const herbivore=tag(256,181,212,404),carnivore=tag(699,161,693,489);
  const snail=p('snail',[530,310,391,226]),lady=p('ladybird',[533,294,244,257]);
  const cat=p('cat',[603,270,354,308]);
  const bowl=[365,402,198,117],leaf=[316,388,163],fly=[417,220,101];
  // A second cut from the same painting lets just the head turn at the neck.
  function offer(animal,at,food,other,edge,body,origin,angle,land){
    const {id}=animal;
    const head=id+'Head';
    return put([p(id,animal.at,id,{clipPath:'polygon('+body+')'}),
      p(head,animal.at,id,{clipPath:'polygon('+edge+')',transformOrigin:origin})],
      {[food]:id},{[id]:at},[other],{view:['rabbit','heron'].includes(id)?'pond':'lawn',
        refuse:{head,origin,angle},async land(b,key,s){
          s.el.classList.add('is-done');
          await b.draw([animal]);
          await land(b,s);
        }});
  }
  async function graze(b,s){
    s.el.classList.add('is-done');
    const tuft=b.add('bunch',[120,266,127,71]);
    tuft.style.transformOrigin='left bottom';
    await Promise.all([Actors.nibble(b.world.get('rabbit')),motion(tuft,
      [1,.86,.92,.65,.71,.54,.56].map(k=>({scale:k+' '+k,rotate:(1-k)*13+'deg'})),1280)]);
    tuft.style.scale='.56';
  }
  // The beak meets the water. The whole fish travels with it behind the reeds.
  async function dip(b,s){
    s.el.classList.add('is-done');
    const bird=b.world.get('heron'),fish=b.add('fish',[529,351,107,42]);
    const pose=new Image();pose.src=url('dip');await pose.decode();
    bird.style.transformOrigin='57% 96%';
    await motion(bird,[{rotate:'0deg'},{rotate:'-9deg',scale:'1 .86'}],285);
    bird.src=pose.src;
    box(bird,[632,225,276,264]);
    await motion(bird,[{rotate:'17deg'},{rotate:'0deg'}],275);
    const splash=Actors.rings(b,529,350,144);
    // Hinge both pieces around the same point at the feet.
    const bundle=carry(b,bird,fish,[651,345]);
    await motion(bundle,[{rotate:'0deg'},{rotate:'28deg'}],260);
    bird.src=url('heron');box(bird,heron.at);
    box(fish,[554,59,107,42]);
    await motion(bundle,[{rotate:'-6deg',scale:'1 .28'},{rotate:'0deg',scale:'1'}],240);
    await depart(bundle,397,670,true);
    bundle.replaceWith(bird);
    await splash;
    await motion(bird,[{translate:'183% 0'},{translate:'87% -3%'},{translate:'44% 0'},{translate:'17% -3%'},{translate:'0 0'}],1300);
  }
  function carry(b,animal,food,[x,y]){
    const group=box(document.createElement('div'),[450,300,900,600]);
    group.style.transformOrigin=x/9+'% '+y/6+'%';
    b.world.pieces.append(group);
    group.append(animal,food);
    return group;
  }
  async function depart(group,dx,ms,turn=false){
    const frames=[0,.015,.05,.25,.5,.76,1].map((t,i)=>({
      translate:dx*t/9+'% '+(i%2?-1.2:0)+'%',scale:(turn?[1,.18,-1,-1,-1,-1,-1][i]:1)+' 1'
    }));
    await motion(group,frames,ms);
  }
  const grazer=offer(rabbit,grass,'bunch','fish','0 0,50% 0,31% 55%,29% 100%,0 100%',
    '50% 0,100% 0,100% 100%,28% 100%,30% 54%','29% 60%',33,graze);
  const fisher=offer(heron,pool,'fish','bunch','0 0,100% 0,100% 20%,0 20%',
    '0 19%,100% 19%,100% 100%,0 100%','52% 15%',32,dip);
  function dinner(a,c,wrong){
    return put([p('plate',[450,301,516],'@plate')],{[a]:'plate',[c]:'plate'},
      {plate:{shape:'ring',at:[450,304,411,271],holds:2}},[wrong],{view:'lawn'});
  }
  Object.assign(Field,{grazer,fisher,dinner,pair});
  const leaves=offer(snail,leaf,'leaf','greenfly','0 0,27% 0,26% 100%,0 100%',
    '26% 0,100% 0,100% 100%,25% 100%','25% 82%',24,async b=>{
      const food=b.add('leaf',leaf);
      const el=b.world.get('snail');
      for(let i=0;i<3;i++){
        await motion(el,[{translate:'0 0'},{translate:'-5% 1%'},{translate:'0 0'}],520);
        food.style.maskImage='radial-gradient(circle at 77% 40%,transparent '+(12+i*6)+'%,black '+(13+i*6)+'%)';
        Feel.snap();
      }
    });
  const aphid=offer(lady,fly,'greenfly','leaf','0 0,100% 0,100% 27%,0 27%',
    '0 26%,100% 26%,100% 100%,0 100%','47% 24%',33,async b=>{
      const el=b.world.get('ladybird'),bug=b.add('greenfly',[435,213,69,59]);
      await motion(el,[{rotate:'0deg'},{rotate:'-28deg'}],500);
      el.style.rotate='-28deg';
      const bundle=carry(b,el,bug,[533,294]);
      await depart(bundle,-705,1040);
      bundle.replaceWith(el);el.style.rotate='';
      await motion(el,[{translate:'-290% 0'},{translate:'0 0'}],1100);
    });
  const supper=offer(cat,bowl,'catFood','bunch','0 0,40% 0,36% 34%,17% 44%,0 44%',
    '40% 0,100% 0,100% 100%,0 100%,0 43%,17% 43%,35% 33%','27% 34%',26,async b=>{
      const el=b.world.get('cat');
      b.add('catFood',bowl);
      el.style.transformOrigin='43% 98%';
      await motion(el,[0,-19,-23,-19,-23,0].map((n,i)=>({rotate:n+'deg',scale:'1 '+(i&&i<5?.6:1)})),1720);
      await Actors.wash(el);
    });
  const diets=(a,c,d,e)=>Field.sort({[a]:'herbivore',[c]:'herbivore',[d]:'carnivore',[e]:'carnivore'},
    {herbivore:'herbivore',carnivore:'carnivore'},['leaf','fish']);
  // Cut out the log in the garden painting, without making another bitmap.
  const log=p('log',[272,47,2250,1500],'garden',{
    clipPath:'polygon(54% 65%,55% 62%,64% 62%,65.3% 64%,65% 68%,63% 69%,55% 68%)'
  });
  const find=open([p('fish',[578,478,169]),p('heron',[730,202,149]),p('rabbit',[485,276,116]),
    p('snail',[136,232,120]),p('reeds',[730,178,263,323],'reeds',{objectFit:'fill'}),
    log,p('leaf',[133,228,249])],{
    reeds:handle('swing',[702,201],[818,123],{angle:78}),
    log:handle('tab',[481,276],[481,115],{required:false,travel:-14}),
    leaf:handle('swing',[134,221],[90,118],{required:false})
  });
  register('two-diets',lines,{
    view:'pond',words:['herbivore','carnivore'],visitors:[['heron',[832,357,94,132]]],
    demoDrop:{bunch:graze,fish:dip},
    show:show(4,'pond',pair,async(o,b)=>{
      b.setTray(['bunch','fish']);b.setSpots({rabbit:{at:grass}});
      await o.say('The rabbit eats *plants*.');await o.put('bunch','rabbit');o.bead();
      b.setTray(['fish']);b.setSpots({heron:{at:pool}});
      await o.say('The heron eats *animals*.');await o.put('fish','heron');
      await o.say('It eats fish.');o.bead();
      b.setTray([]);b.clearSpots();
      await o.say('It eats only plants.');
      await name(o,b,'herbivore',herbivore,'A *herbivore*.');o.bead();
      await o.say('It eats only animals.');
      await name(o,b,'carnivore',carnivore,'A *carnivore*.',true);o.bead();
    }),
    yours:[free('Feed the *rabbit*.',put(pair,{bunch:'rabbit'},{rabbit:grass},[],{land:(b,k,s)=>graze(b,s)})),
      free('Feed the *heron*.',put(pair,{fish:'heron'},{heron:pool},[],{land:(b,k,s)=>dip(b,s)})),
      free('Hang up the word *herbivore*.',names(pair,{herbivore},['herbivore'],[],{win:b=>motion(b.world.get('rabbit'),[{scale:'1'},{scale:'1 .96'},{scale:'1'}],1400)}))],
  },{
    'di-rabbit':grazer,
    'di-tag-herb':names(pair,{herbivore,carnivore},['herbivore']),
    'di-heron':fisher,
    'di-tag-carn':names(pair,{herbivore,carnivore},['carnivore']),
    'di-plants':tap(pair,'rabbit',{rabbit:rabbit.at,heron:heron.at}),
    'di-snail':leaves,
    'di-ladybird':aphid,
    'di-food':Field.sort({bunch:'plant',leaf:'plant',fish:'animal',greenfly:'animal'},{plant:'plant',animal:'animal'},['leaf','fish']),
    'di-dinner':dinner('bunch','@zigzag','fish'),
    'di-sort':diets('rabbit','snail','heron','ladybird'),
    'di-cat':supper,
    'di-tag-both':names([p('snail',[205,321,294]),cat],{herbivore:tag(210,310,230,113),carnivore:tag(605,284,653,526)},undefined,[],{view:'lawn'}),
    'di-who':tap([rabbit,p('cat',[441,196,180]),heron],'rabbit',{rabbit:rabbit.at,cat:[441,196,180],heron:heron.at}),
    'di-find':find,
    'di-sort-big':diets('snail','rabbit','cat','ladybird')
  });
})();
