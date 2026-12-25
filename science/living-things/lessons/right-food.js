(() => {
  const lines = [
    ["rf-rabbit",1,"care","Feed the *rabbit*.","It turns away. It eats plants.","Yes! It eats hay and grass."],
    ["rf-cat",1,"care","Feed the *cat*.","It turns away. It needs meat.","Yes! It eats meat."],
    ["rf-tag-diet",1,"tag","Hang up the word *diet*.","It is what an animal eats.","Yes! That is its diet."],
    ["rf-scoop",1,"put","Give the cat the right *amount*.","That is far too much for one cat.","Yes! Just enough."],
    ["rf-tag-energy",1,"tag","Hang up the word *energy*.","It gets it from food, and runs.","Yes! Food gives it energy."],
    ["rf-match",2,"sort","Which *diet* fits?",{"rabbit":"It eats only plants.","cat":"It needs meat.","@hen":"It picks up seeds with its beak."},"Yes! Each one has its own diet."],
    ["rf-from",2,"order","Where does the rabbit's *energy* come from?","It starts with the Sun.","Yes! Sun, grass, rabbit."],
    ["rf-uses",2,"tap","Which cat uses the most *energy*?","It is resting.","Yes! Running uses a lot."],
    ["rf-most",2,"put","What does a rabbit eat *most*?","A carrot is only a small treat.","Yes! Mostly hay and grass."],
    ["rf-kitten",2,"care","The *kitten* is small. How much does it need?","That is too much for a small tummy.","Yes! A small meal for a small cat."],
    ["rf-plate",3,"build","Make a *meal*.",{"@bread":"It gives energy.","@boiledEgg":"It helps you grow.","@tomato":"It helps keep you well."},"Yes! Three foods, three jobs."],
    ["rf-jobs",3,"sort","What does it *do* for you?",{"@bread":"You run and play with it.","@rice":"You run and play with it.","@boiledEgg":"Your body grows with it.","@beans":"Your body grows with it."},"Yes! Two and two."],
    ["rf-glass",3,"care","The *glass* is empty. What goes in it?","Bread goes on the plate.","Yes! You need water every day."],
    ["rf-makes",3,"tap","Who makes its *own* food?",{"rabbit":"It is an animal. It has to eat.","child":"People have to eat."},"Yes! Only the plant."],
    ["rf-tag-all",3,"tag","Hang up both *words*.",{"diet":"What it eats.","energy":"It runs with it."},"Yes! You know about food."],
  ];
  const {piece:p,tag,put,names,tap,open,handle,row,show,free,register,name}=Book;
  const {motion,wait,box}=Garden;
  const demo=(n,s,f,bg='@lawn')=>show(n,'garden',s,f,bg);
  const run=p('run',[189,298,375,259],'@run');
  const bunny=p('rabbit',[238,347,266,203]);
  const rack=p('rack',[93,440,173,145],'@rack');
  const step=p('step',[636,461,502,192],'@doorstep',{objectFit:'fill'});
  const cat=p('cat',[665,296,339,293]);
  const meal=p('meal',[506,464,189,112],'catFood');
  const ready=[run,rack,bunny,step,cat,meal];
  const dash=p('dash',[623,302,436,244],'@runningCat');
  const moving=[p('step',[449,457,892,185],'@doorstep',{objectFit:'fill'}),dash,p('meal',[237,416,255,155],'catFood')];
  const tags={diet:tag(241,405,207,187),energy:tag(619,357,660,514)};
  const bean=p('bean',[194,339,225,235],'seedling');
  const sun=p('sun',[161,97,123,123]);
  const plant=[bean,sun,p('rabbit',[606,345,323,250])];
  const table=[p('child',[450,188,248,313],'@atTable')];
  const plate=p('plate',[450,458,530,251],'@plate',{objectFit:'fill'});
  async function chew(b){
    const a=b.world.get('rabbit'),hay=b.add('hay',[97,416,156,101],'@hay');
    await motion(hay,[{scale:'.7',translate:'0 -43%'},{scale:'1'}],490);
    const stalk=b.add('stalk',[108,427,28,103],'@blade');
    Object.assign(stalk.style,{rotate:'-108deg',transformOrigin:'50% 0',filter:'sepia(1)'});
    const ticks=Array.from({length:11},(_,i)=>({rotate:(i%2?-3:0)+'deg'}));
    a.style.transformOrigin='75% 90%';
    await Promise.all([motion(a,ticks,1860),motion(stalk,ticks.map((_,i)=>({scale:'1 '+(1-i/10)})),1860)]);
    stalk.remove();
  }
  async function scoop(b,small=false){
    const [x,y,w,h]=small?[309,452,139,84]:meal.at;
    const ladle=b.add('ladle',[x+57,y-133,small?135:195,125],small?'@smallScoop':'@scoopful');
    ladle.style.transformOrigin='17% 66%';
    await motion(ladle,[{translate:'25% -29%'},{translate:'0 0',rotate:'-48deg'}],711);
    ladle.style.rotate='-48deg';
    const food=b.world.get('meal');
    await Promise.all([motion(food,[{scale:'1'},{scale:'1.06 1.11'},{scale:'1'}],757),
      ...Array.from({length:6},async(_,i)=>{
        await wait(i*70);
        const bit=b.add('bite'+i,[x-21+9*i,y-105,18,17],'catFood');
        Object.assign(bit.style,{clipPath:'circle(28% at 50% 31%)',scale:'2'});
        await motion(bit,[{translate:'0 0'},{translate:'0 519%'}],410);bit.remove();
      })]);
    ladle.src=Garden.url('@scoop');
    await motion(ladle,[{rotate:'-48deg'},{rotate:'0deg',translate:'37% -27%'}],438);ladle.remove();
    const a=b.world.get(small?'kitten':'cat');
    a.style.transformOrigin='75% 99%';
    await motion(a,[0,-24,-20,-25,-20,-25,0].map(n=>({rotate:n+'deg'})),1730);
  }
  const hay=put(ready,{'@hay':'rabbit'},{rabbit:[106,408,155,128]},[],{land:chew});
  const give=put([step,cat,meal],{'@scoopful':'dish'},{dish:meal.at},[],{land:b=>scoop(b)});
  // Use the same positions as lesson 28 so the mouth meets the bowl.
  const supper=[p('mat',[451,441,940,345],'@doorstep',{objectFit:'fill'}),
    p('cat',[570,223,400,348]),p('meal',[271,433,222,132],'catFood')];
  const feed=b=>{b.world.remove('meal');return Lessons.board['animal-needs'].drop.catFood(b)};
  const meat=put(supper,{catFood:'dish'},{dish:supper[2].at},['@hay'],{
    reaction:Board.turnAway('cat'),land:feed});
  const glass=p('glass',[619,438,134,182],'@milkGlass',{opacity:.36,filter:'grayscale(1)'});
  const pieces={bread:[308,453,123,108],egg:[454,455,110,98],tomato:[594,454,110,100]};
  const foods={'@bread':'bread','@boiledEgg':'egg','@tomato':'tomato'};
  const outlines=Object.fromEntries(Object.entries(foods).map(([art,k])=>[k,{shape:'part',art,at:pieces[k]}]));
  async function leap(b){
    const el=b.world.get('rabbit');delete el.dataset.sign;el.style.transformOrigin='50% 100%';
    const f=[{scale:'1'},{scale:'1.07 .86'},{translate:'27% -58%',scale:'.78 1.07'},
      {translate:'55% -79%',scale:'.05 1'},{translate:'80% -61%',scale:'-.96 1.07'},
      {translate:'77% 5%',scale:'-1.1 .8'},{translate:'77% 5%',scale:'-1 1'}];
    await motion(el,f,1600);Object.assign(el.style,f.at(-1));
  }
  async function offer(o,b,q,item,spot,line){
    b.clearSpots();b.setSpots(q.spots);b.setTray([item]);
    await Promise.all([o.put(item,spot),o.say(line)]);b.clearSpots();
  }
  register('right-food',lines,{
    painting:'@lawn',words:['diet','energy'],known:[],
    art:['@run','@rack','@hay','@doorstep','cat','rabbit','catFood','@scoopful','@runningCat','@blade','@scoop','walkingCat'],
    drop:{'@hay':chew,catFood:feed,'@scoopful':b=>scoop(b)},
    show:demo(4,ready,async(o,b)=>{
      await offer(o,b,hay,'@hay','rabbit','A rabbit eats mostly *hay* and grass.');o.bead();
      await b.draw(supper);
      await offer(o,b,meat,'catFood','dish','A cat needs *meat*.');
      await name(o,b,'diet',tag(271,433,495,534),'What it eats is its *diet*.');o.bead();
      b.clearSpots();await b.draw(give.scene);
      await offer(o,b,give,'@scoopful','dish','One scoop is the right *amount*.');o.bead();
      await b.scene('garden','garden',[],410);
      const a=b.add('dash',[694,347,257,133],'@runningCat');
      const jump=[{translate:'0 0'},{translate:'-37% 0'},{translate:'-74% 1%'},{translate:'-61% -69%',scale:'-1 1'},
        {translate:'-23% -152%',scale:'-1 1'},{translate:'14% -119%',scale:'-1 .88'},{translate:'14% -119%',scale:'-1 1'}];
      await motion(a,jump,1940);Object.assign(a.style,jump.at(-1));delete a.dataset.sign;
      await name(o,b,'energy',tag(704,228,444,128),'Food gives it *energy*.');o.bead();
    }),
    yours:[free('Give the rabbit *hay*.',hay),free('Give the cat one *scoop*.',give),
      free('Hang up the word *energy*.',names([p('rabbit',[153,389,202,151]),p('cat',[660,326,422,220],'@runningCat'),p('meal',[575,478,149,88],'catFood')],
        {energy:tag(648,307,636,108)},undefined,[],{win:leap}))],
    arrive:{
      2:demo(2,plant,async(o,b)=>{
        await Promise.all([Field.light(b.world.get('bean')),o.say('A plant *makes* its food.')]);o.bead();
        b.add('hay',[433,433,169,106],'@hay');await o.say('An animal has to *eat*.');o.bead();
      }),
      3:demo(2,[...table,plate],async(o,b)=>{
        await o.say('People eat many *different* foods.');o.bead();
        await Promise.all(Object.entries(foods).map(([food,id])=>Field.light(b.add(id,pieces[id],food))));
        await o.say('Each one helps in its own *way*.');o.bead();
      },'@kitchen')
    },
    cover(w){w.piece('feeder',[208,266,53,104],'@feeder')}
  },{
    'rf-rabbit':{...hay,tray:['@hay','catFood'],reaction:Board.turnAway('rabbit')},
    'rf-cat':meat,
    'rf-tag-diet':names(moving,tags,['diet']),
    'rf-scoop':{...give,tray:['@scoopful','@heap']},
    'rf-tag-energy':names(moving,tags,['energy']),
    'rf-match':Board.pictureSigns({rabbit:'0',cat:'1','@hen':'2'},['hay','meat','grain']),
    'rf-from':row('sun','grass','rabbit'),
    'rf-uses':tap([p('sit',[162,327,271,236],'cat'),p('sleep',[727,366,281,167],'@curledCat'),
      p('run',[448,354,281,184],'@runningCat')],'run',{run:[448,354,274,174],sleep:[727,366,272,170],sit:[162,327,263,232]}),
    'rf-most':put([p('rack',[251,393,372,247],'@rack'),p('rabbit',[636,342,352,270])],{'@hay':'rack'},{rack:[249,326,245,135]},['@carrot'],
      {land:b=>Field.light(b.add('hay',[249,321,248,142],'@hay'))}),
    'rf-kitten':put([step,p('kitten',[506,338,285,199]),p('meal',[309,452,139,84],'catFood')],
      {'@smallScoop':'dish'},{dish:[309,452,147,108]},['@scoopful'],{land:b=>scoop(b,true)}),
    'rf-plate':put([...table,plate],foods,pieces,[],{painting:'@kitchen',spots:outlines}),
    'rf-jobs':Board.pictureSigns({'@bread':'0','@rice':'0','@boiledEgg':'1','@beans':'1'},['gives energy','helps you grow']),
    'rf-glass':put([...table,p('plate',[318,456,338,190],'@plate'),glass],{'@jug':'glass'},{glass:glass.at},['@bread'],{painting:'@kitchen',land:async b=>{
      const jug=b.add('jug',[747,259,211,172],'@jug');jug.style.transformOrigin='5% 14%';
      await motion(jug,[{rotate:'0deg'},{rotate:'-51deg'}],620);jug.style.rotate='-51deg';
      const stream=Moves.rise(b.world,[[648,209],[627,244],[620,306],[618,475]],{width:10});
      const fill=document.createElement('div');b.world.pieces.append(fill);box(fill,[618,459,108,121]);
      Object.assign(fill.style,{clipPath:'polygon(0 0,100% 0,88% 98%,12% 98%)',position:'absolute',background:'linear-gradient(#abebef,#58bbd5)',borderRadius:'10% 10% 22% 22%',opacity:.73,transformOrigin:'bottom'});
      await Promise.all([motion(fill,[{scale:'1 0'},{scale:'1'}],1480),stream.play(1230)]);
      stream.remove();jug.remove();
    }}),
    'rf-makes':tap([p('rabbit',[156,369,264,206]),p('bean',[449,353,206,235],'seedling'),
      p('desk',[745,352,301,272],'@kitchen',{objectFit:'fill',clipPath:'inset(59% 0 0 0)'}),p('child',[741,248,219,267],'@atTable')],
      'bean',{bean:[449,353,229,228],rabbit:[156,369,257,205],child:[741,248,222,270]}),
    'rf-tag-all':names([p('eat',[244,345,341,197],'walkingCat',{rotate:'-24deg'}),
      p('meal',[132,439,184,114],'catFood'),dash],{diet:tag(131,444,205,138),energy:tags.energy})
  });
})();
