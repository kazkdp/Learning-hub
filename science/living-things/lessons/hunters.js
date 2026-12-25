(() => {
  const lines = [
    ["hp-tag-producer", 1, "tag", "Hang up the word *producer*.", "It makes its own food.", "Yes! Plants are producers."],
    ["hp-tag-predator", 1, "tag", "Hang up the word *predator*.", "It hunts other animals.", "Yes! The blue tit hunts."],
    ["hp-tag-prey", 1, "tag", "Hang up the word *prey*.", "Another animal eats it.", "Yes! The blue tit eats it."],
    ["hp-pages", 1, "open", "Who eats *whom*? Lift the pages.", "Start with the leaf.", "Yes! Leaf, caterpillar, blue tit."],
    ["hp-hide", 1, "put", "The blue tit is coming. Where can the caterpillar *hide*?", "It is green. The bird can see it there.", "Yes! Green on green is hard to see."],
    ["hp-chain", 2, "order", "Make a *food chain*.", "Start with the producer.", "Yes! The hedgehog is the predator."],
    ["hp-roles", 2, "sort", "What *is* it in this food chain?", {"@lettuce": "It is a plant. It makes its food.", "snail": "The hedgehog eats it.", "@hedgehog": "It hunts snails at night."}, "Yes! Producer, prey, predator."],
    ["hp-both", 2, "tap", "Which one hunts, and is *hunted* too?", {"tadpole": "It eats weed. It doesn't hunt.", "heron": "It hunts. Nothing in this pond hunts it."}, "Yes! It is predator and prey."],
    ["hp-start", 2, "put", "This chain has no *producer*. Put one in.", "A worm can't make its own food.", "Yes! Now the chain can start."],
    ["hp-who", 2, "tag", "The ladybird eats greenfly. Who is the *prey*?", "It is the one that gets eaten.", "Yes! The greenfly is the prey."],
    ["hp-tag-owl", 3, "tag", "Hang up the word *owl*.", "It is the bird on the post.", "Yes! That is an owl."],
    ["hp-eyes", 3, "tap", "Which one has eyes that look *forward*?", "Its eyes are at the sides. It sees behind it.", "Yes! That helps it hunt."],
    ["hp-hole", 3, "open", "The owl is coming. Take the mouse *home*.", "Pull the mouse to its hole.", "Yes! It is safe inside."],
    ["hp-sort", 3, "sort", "*Predator* or prey?", {"@nightOwl": "It hunts at night.", "heron": "It hunts fish.", "@barnMouse": "The owl hunts it.", "tadpole": "The stickleback hunts it."}, "Yes! Two and two."],
    ["hp-tag-all", 3, "tag", "Hang up all three *words*.", {"producer": "It is a plant.", "prey": "It eats the grain. The owl hunts it.", "predator": "It is the hunter."}, "Yes! You know who hunts."]
  ];
  const {piece:p,tag,put,names,tap,open,handle,show,free,register}=Book;
  const {motion}=Garden;
  const leaf='@oakLeaf',cat='@caterpillar',tit='@blueTit',owl='@nightOwl',mouse='@barnMouse';
  const oak=[p('tree',[306,243,674,608],'@oakHole'),p('bough',[773,75,373,287],'@oakBranch')];
  const meal=p('meal',[433,326,272,117],'@bitten'),grub=p('grub',[404,276,137,73],cat);
  const branch=[...oak,meal,grub,p('bird',[633,189,233,198],tit)];
  const roles={producer:tag(435,354,291,485),prey:tag(401,254,341,127),predator:tag(640,227,736,349)};
  const pages=Board.stepped([leaf,cat,tit]);
  const pond=[p('tadpole',[379,451,153,90]),p('stickleback',[558,363,192,86]),p('heron',[760,197,213,329])];
  const perch=p('owl',[670,181,180,234],owl),den=p('hole',[152,421,200,129],'@mouseDen');
  const barn=[den,perch,p('mouse',[335,457,197,125],mouse,{scale:'-1 1'})];
  const chain=['@lettuce','snail','@hedgehog'],start=Board.chain(['rose','greenfly','ladybird'],[0]);
  const sort=Board.groupSigns({producer:[chain[0]],prey:[chain[1]],predator:[chain[2]]});
  sort.scene.push(...Board.chain(chain).scene.map(s=>({...s,at:[s.at[0],s.at[1]*.68-225,s.at[2]*.68,s.at[3]*.68]})));
  const demo=(n,s,act,bg='@lawn')=>show(n,'garden',s,act,bg);
  const turn=b=>motion(b.world.get('owl'),[{rotate:'0deg'},{rotate:'-7deg'},{rotate:'5deg'},{rotate:'0deg'}],1680);
  async function hide(b){
    const bug=b.world.get('grub'),bird=b.world.get('bird');
    delete bug.dataset.sign;
    b.world.get('meal').before(bug);
    await motion(bug,[{translate:'0 0'},{translate:'23% 22%',scale:'.85 1.1'},{translate:'45% 68%',scale:'.76'}],1100);
    bird.remove();
    const fly=b.add('leaving',[633,176,223,210],'@titFlight');
    await motion(fly,[{translate:'0 0'},{translate:'-135% -47%'},{translate:'-355% -76%'}],1530);
  }
  async function glide(b){
    b.world.get('runner').style.visibility='hidden';
    const bird=b.world.get('owl');bird.style.visibility='hidden';
    const wings=b.add('wings',[670,179,380,153],'@glideOwl');
    await motion(wings,[{scale:'.42'},{translate:'-34% 0',scale:'1'},{translate:'-120% 92%'},{translate:'-201% 28%'}],1150);
    await motion(wings,[{translate:'130% -42%'},{translate:'26% -3%'},{translate:'0 0',scale:'.44'}],840);
    wings.remove();bird.style.visibility='';await motion(bird,[{rotate:'-6deg'},{rotate:'0deg'}],580);
  }
  const trail=[[750,486],[153,452]];
  const hole=open([den,perch,p('runner',[750,486,159,101],'@scurry',{scale:'-1 1'})],{
    runner:{move:'path',rail:trail.map(([x,y])=>[x,y-92]),path:trail,ms:1250,paint(b,t){
      b.world.get('runner').style.scale=(-1+t*.43)+' '+(1+Math.sin(t*21)*.06-t*.43);
    }}
  },{painting:'@barnDusk',win:glide});
  const tags=(a,c)=>names(branch,{[a]:roles[a],[c]:roles[c]},[a]);
  register('hunters',lines,{
    painting:'@lawn',words:['producer','predator','prey'],later:{3:['owl']},art:[...pages.scene.map(s=>s.art),'@titFlight','@glideOwl','@owlHome'],
    show:demo(5,[...oak,meal],async(o,b)=>{
      await Promise.all([Field.light(b.world.get('meal')),o.say('The oak makes its own *food*.')]);
      await Book.name(o,b,'producer',roles.producer,'It is a *producer*.');o.bead();
      const bug=b.add(grub.id,grub.at,cat);
      await Promise.all([o.say('The caterpillar eats the *leaf*.'),motion(bug,[0,1,2,3,4].map(i=>({rotate:i%2?'10deg':'0deg',translate:(i-4)*6+'% 0'})),1840)]);o.bead();
      const fly=b.add('landing',[633,170,221,204],'@titFlight');
      await motion(fly,[{translate:'190% -64%'},{translate:'43% -31%'},{translate:'0 0'}],1280);fly.remove();
      const bird=b.add('bird',branch[4].at,tit);
      await Promise.all([o.say('The blue tit *hunts*.'),motion(bird,[0,6,-5,0].map(x=>({rotate:x+'deg'})),870)]);
      await Book.name(o,b,'predator',roles.predator,'It is a *predator*.');o.bead();
      await Book.name(o,b,'prey',roles.prey,'The caterpillar is its *prey*.');o.bead();
      b.clearSpots();b.setTray([]);
      for(const s of pages.scene)b.add(s.id,s.at,s.art);
      b.handles(pages.open);await o.open('lift0');await o.open('lift1');
      await o.say('Producer, prey, *predator*.');o.bead();
    }),
    yours:[free('Lift the *pages*, one by one.',{...pages,scene:[...oak,...pages.scene]}),
      free('Hang up the word *predator*.',names(branch,{predator:roles.predator})),
      free('Hang up the word *prey*.',names(branch,{prey:roles.prey},undefined,[],{win:hide}))],
    arrive:{
      2:demo(2,pond,async(o,b)=>{
        await Promise.all([Field.light(b.world.get('stickleback')),o.say('The stickleback hunts the *tadpole*.')]);o.bead();
        await Promise.all([Field.light(b.world.get('heron')),o.say('The heron hunts the *stickleback*.')]);o.bead();
      },'pond'),
      3:demo(2,barn,async(o,b)=>{
        await Promise.all([turn(b),o.say('An *owl*. It hunts at night.')]);o.bead();
        await o.say('Its eyes look *forward*.');o.bead();
      },'@barnDusk')
    },
    cover(w){w.piece('owlBox',[154,122,57,64],'@owlHome')}
  },{
    'hp-tag-producer':tags('producer','predator'),
    'hp-tag-predator':tags('predator','prey'),
    'hp-tag-prey':tags('prey','producer'),
    'hp-pages':pages,
    'hp-hide':put([p('green',[256,409,323,242],leaf,{rotate:'80deg'}),p('stone',[683,437,260,176])],
      {[cat]:'green'},{green:[256,406,175,102],stone:[683,424,175,102]},[],{byPlace:true}),
    'hp-chain':Board.chain(chain,[0,1,2]).order,
    'hp-roles':sort,
    'hp-both':tap(pond,'stickleback',Object.fromEntries(pond.map(s=>[s.id,s.at])),{painting:'pond'}),
    'hp-start':{...start.order,put:{rose:'0'},tray:['rose','worm']},
    'hp-who':names([p('rose',[321,282,424,363]),p('flies',[441,260,153,110],'greenfly'),p('ladybird',[658,298,170])],
      {prey:tag(449,233,412,102),predator:tag(652,326,680,476)},['prey']),
    'hp-tag-owl':names(barn,{owl:tag(628,129,435,92),prey:tag(348,457,428,325)},['owl'],[],{painting:'@barnDusk'}),
    'hp-eyes':tap([p('front',[238,294,378,242],'@owlFace'),p('side',[672,294,360,220],'@mouseFace')],'owl',{owl:[238,294,390,299],mouse:[672,294,378,288]}),
    'hp-hole':hole,
    'hp-sort':Board.groupSigns({predator:[owl,'heron'],prey:[mouse,'tadpole']}),
    'hp-tag-all':names([perch,p('crop',[141,406,189,237],'@wheatHeads'),p('mouse',[409,444,203,129],mouse)],
      {producer:tag(149,302,158,166),prey:tag(426,415,413,281),predator:tag(715,225,736,411)},undefined,[],{painting:'@barnDusk'})
  });
})();
