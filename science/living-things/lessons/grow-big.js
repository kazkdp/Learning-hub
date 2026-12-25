(() => {
  const lines = [
    ["gb-plant",1,"put","Plant the sunflower *seed*.","It is hard.","Yes! In the soil."],
    ["gb-cane",1,"open","Help it *grow*. Pull it up the cane.","Pull the tab up.","Yes! A seedling."],
    ["gb-tag-seedling",1,"tag","Hang up the word *seedling*.","It has two small leaves.","Yes! That is a seedling."],
    ["gb-tag-grown",1,"tag","Hang up the word *grown*.","It is taller than the fence.","Yes! A grown sunflower."],
    ["gb-seeds",1,"tap","Where are the new *seeds*?","Look at the big flower.","Yes! In the flower head."],
    ["gb-order",2,"order","Put them in *order*.","First the seed. Last the big flower.","Yes! From seed to grown plant."],
    ["gb-next",2,"next","It is a seedling. What comes *next*?",{"sunflower":"It must grow more first.","sunflowerSeed":"That came first."},"Yes! It grows taller."],
    ["gb-next-2",2,"next","The flower is full of seeds. What comes *next*?","It falls down to the soil.","Yes! A new seed in the soil."],
    ["gb-bean",2,"put","Your bean plant is *grown*. What does it make?","That is the sunflower's.","Yes! Pods, with beans inside."],
    ["gb-sort",2,"sort","Young or *grown*?",{"sunLeaves":"It is still small.","@sunflowerStem":"It is still small.","sunflower":"It makes seeds.","beans":"It makes seeds."},"Yes! Young and grown."],
    ["gb-tulip",3,"next","The tulip bulb is in the soil. What comes *next*?",{"@tulip":"The shoot comes first.","sunLeaves":"That is from a seed."},"Yes! A shoot comes up."],
    ["gb-match",3,"sort","What does it grow *into*?","Each one grows into its own plant.","Yes! The same kind of plant."],
    ["gb-tallest",3,"tap","Which one is *grown*?","It has a flower and seeds.","Yes! It is grown."],
    ["gb-circle",3,"order","Put them *round* the circle.","It ends with seeds, and starts again.","Yes! It goes round and round."],
    ["gb-tag-all",3,"tag","Hang up all three *words*.",{"seed":"It is small.","seedling":"Two little leaves.","grown":"Taller than the fence."},"Yes! You know how a plant grows."]
  ];
  const {piece:p,tag,put,names,tap,order,open,free,show,register}=Book;
  const {motion}=Garden;
  const X=501,base=425,top=65,cane=373;
  const marks=Array.from({length:5},(_,i)=>p(i?'mark'+i:'cane',[cane,base-72*(i+1),28,11],'@rivet',{objectFit:'fill'}));
  const soil=p('soil',[X,443,175,86],'wet');
  const seed=p('seed',[X,450,40,56],'sunflowerSeed');
  const hole=[X,442,139,95],baby=[X,389,92,77];
  const head=[X,137,252,155];
  const stem=n=>[X,base-36*Math.min(n,4),[0,0,115,177,229,229][n],72*Math.min(n,4)];
  const small=p('small',[256,373,140,108],'sunLeaves');
  const littleSeed=p('seed',[229,489,59,86],'sunflowerSeed');
  const planted=[...marks,soil,seed],young=[...marks,soil,p('baby',baby,'sunLeaves')];
  const grown=[...marks,soil,p('stem',stem(5),'@sunflowerStem',{objectFit:'fill'}),p('head',head,'@sunPlantTop')];
  const beans=[p('bean',[196,329,236,198],'seedling'),p('pods',[137,363,141,42],'pod',{rotate:'-48deg'})];
  const grains=Array.from({length:17},(_,i)=>{
    const r=6.5*Math.sqrt(i),angle=i*2.4;
    return p('grain'+i,[X+r*Math.cos(angle),136+r*Math.sin(angle),8,12],'sunflowerSeed',{rotate:angle+'rad'});
  });
  const full=[...grown,...grains];
  const stages=[...full,small,littleSeed];
  const tags={seedling:tag(257,369,155,255),seed:tag(236,490,121,547),grown:tag(548,126,739,80)};
  const first=Book.handle('tab',[cane,base],[cane,base-72],{travel:0,ms:720});
  const pull=open(planted,{cane:first});
  const seedling=(b,at=baby)=>b.grow('baby',at,{art:'sunLeaves',ms:1260});
  async function sow(b){
    b.clearSpots();b.crumbs(X,422);
    const el=b.add('seed',seed.at,seed.art);
    await motion(el,[{translate:'0 -140%'},{translate:'0 0'}],660);
  }
  async function water(b){
    await b.water({x:X,top:420,to:453,async soak(){
      const bed=b.add('soil',soil.at,'wet');
      b.world.pieces.prepend(bed);await motion(bed,[{opacity:0},{opacity:1}],850);
    }});
  }
  async function change(b,n,previous){
    await Moves.days(b,3.7);
    const w=b.world;
    if(n<previous){
      if(n<=1)w.remove('stem');
      if(n===0){w.remove('baby');b.add('seed',seed.at,seed.art);return;}
      if(n===1){await seedling(b);return;}
    }
    if(n===1){
      w.remove('seed');b.crumbs(X,421);await seedling(b);return;
    }
    if(n===5){
      const el=b.add('head',head,'@sunPlantTop');
      el.style.transformOrigin='50% 64%';
      await motion(el,[{scale:'0',rotate:'-35deg'},{scale:'.46 .83',rotate:'-14deg'},{scale:'1.04',rotate:'5deg'},{scale:'1',rotate:'0deg'}],1690);
      return;
    }
    const el=w.get('stem')||b.add('stem',stem(4),'@sunflowerStem');
    const scale=k=>k<2?'.06 .05':stem(k)[2]/229+' '+k/4;
    Object.assign(el.style,{objectFit:'fill',transformOrigin:'bottom',scale:scale(n)});
    const grow=motion(el,[{scale:scale(previous)},{scale:scale(n)}],1230);
    const babyPlant=w.get('baby');
    if(babyPlant){
      babyPlant.style.transformOrigin='bottom';
      await motion(babyPlant,[{scale:'1'},{scale:'0'}],900);babyPlant.remove();
    }
    await grow;
  }
  async function fill(b){
    await Moves.days(b);
    await Promise.all(grains.map(async({id,at,art,style},i)=>{
      await Garden.wait(48*i);
      const grain=b.add(id,at,art);Object.assign(grain.style,style);
      await motion(grain,[{scale:'.01'},{scale:'1'}],460);
    }));
  }
  async function fall(b){
    b.world.remove('grain16');
    const seed=b.add('fallen',[262,441,25,38],'sunflowerSeed');
    await motion(seed,[{translate:'940% -800%',rotate:'-12deg',scale:'.4'},
      {translate:'530% -772%',rotate:'60deg',scale:'.65',offset:.35},
      {translate:'0 0',rotate:'166deg',offset:.92},{translate:'0 0',rotate:'183deg'}],1680);
    b.crumbs(262,429);
  }
  async function harvest(b){
    await fill(b);await fall(b);
    const bird=b.add('visitor',[605,167,146,132],'robin');
    await motion(bird,[{translate:'226% -145%'},{translate:'74% -89%'},{translate:'0 0'}],1280);
    await motion(bird,[{rotate:'0deg'},{rotate:'-13deg'},{rotate:'0deg'}],470);
    b.world.remove('grain14');
    const snack=b.add('snack',[534,141,11,15],'sunflowerSeed');
    const flight=[{translate:'0 0'},{translate:'70px -54px'},{translate:'386px -221px'}];
    await Promise.all([bird,snack].map(el=>motion(el,flight,1130)));
    snack.remove();bird.remove();
  }
  const cycle=order('one','two','four','many');
  cycle.before=b=>{
    const ring=document.createElement('div');
    Object.assign(ring.style,{position:'absolute',inset:'18% 21%',border:'5px dashed #fff5c5',
      borderRadius:'50%',filter:'drop-shadow(0 2px 2px #57310b88)'});
    b.world.pieces.prepend(ring);
  };
  const row=order('one','two','three','four');
  [[450,111],[708,302],[450,489],[192,302]].forEach(([x,y],i)=>{
    cycle.spots[i].at=[x,y,181];row.spots[i].at=[120+i*220,318,197];
  });
  const beanCard=[['seedling',50,46,82,70],['pod',37,71,51,15]];
  const family=[p('tulipStem',[292,333,141,199],'@bulbLeaves'),p('tulip',[292,191,121,113],'@tulip'),
    p('yellowStem',[592,333,141,199],'@bulbLeaves'),p('daffodil',[592,191,121,113],'@daffodil')];
  const sort=Field.sort({sunLeaves:'0','@sunflowerStem':'0',sunflower:'1',beans:'1'},['young','grown'],['sunLeaves','sunflower'],
    (b,key,spot)=>{
      if(key!=='beans')return Field.grow(b,key,spot);
      const x=spot.at[0]+(spot.filled.length===1?-78:78);
      b.add('beanPlant',[x,349,125],'seedling');b.add('pod',[x-13,386,83,22],'pod');
    });
  register('grow-big',lines,{
    words:['seedling','grown'],known:['seed'],art:['@rivet','@sunflowerStem','@sunPlantTop','wet','robin','sunLeaves','sunflowerSeed','can'],
    cards:{one:[['sunflowerSeed',50,53,28,48]],two:[['sunLeaves',50,54,76,64]],three:[['@sunflowerStem',50,50,69,77]],
      four:[['sunflower',50,50,55,94]],many:[['@sunPlantTop',50,50,130,81],...grains.slice(0,10).map(({at})=>['sunflowerSeed',50+(at[0]-X)*.58,50+(at[1]-136)*.58,6,8])],
      beans:beanCard,fall:[['@sunPlantTop',50,22,68,42],['sunflowerSeed',46,71,18,28],['wet',49,91,72,18]],
      sky:[['sun',23,21,31],['sunLeaves',56,31,46,37],['wet',49,91,72,18]]},
    drop:{sunflowerSeed:sow,can:water},
    show:show(4,'garden',marks,async(o,b)=>{
      b.setTray(['sunflowerSeed']);b.setSpots({bed:{at:hole,shape:'ring'}});await o.put('sunflowerSeed','bed');
      b.setTray(['can']);b.setSpots({bed:{at:hole,shape:'ring'}});await o.put('can','bed');
      b.setTray([]);b.clearSpots();
      async function pull(mark){
        b.handles({cane:Moves.cane('cane',cane,base,top,mark-1)});
        await o.open('cane');b.clearSpots();await change(b,mark,mark-1);
      }
      await pull(1);
      await Book.name(o,b,'seedling',tag(X,381,720,361),'A baby plant. A *seedling*.');o.bead();
      b.clearSpots();await Promise.all([o.say('It grows *taller*.'),pull(2)]);
      await pull(3);await pull(4);o.bead();
      await pull(5);
      await Book.name(o,b,'grown',tags.grown,'Now it is a *grown* sunflower.');o.bead();
      await Promise.all([o.say('It makes new *seeds*.'),harvest(b)]);
      b.hang({grown:tags.grown});await o.say('And it starts again.');o.bead();await o.wait(740);
    }),
    yours:[
      free('Plant the *seed*.',put(marks,{sunflowerSeed:'soil'},{soil:hole},[],{land:sow,win:water})),
      free('Help it grow. Pull it up the *cane*.',{...pull,async win(b){
        await Moves.climb(b,'cane',cane,base,top,(n,prev)=>change(b,n,prev));
        await harvest(b);await Moves.days(b);b.world.remove('fallen');await seedling(b,small.at);
      }}),
      free('Hang up the word *seedling*.',names([...full,small],{seedling:tags.seedling}))
    ],
    arrive:{
      2:show(1,'garden',[...grown,...beans],async(o,b)=>{await Promise.all([o.say('Your bean plant is *grown* too.'),Field.light(b.world.get('pods'))]);o.bead();}),
      3:show(1,'garden',family,async o=>{await o.say('Every plant grows *up* and makes something new.');o.bead();})
    },
    cover(w){w.piece('sunflower',[504,239,245,384],'sunflower');}
  },{
    'gb-plant':put([...marks,p('path',[228,374,229,91],'@path')],{sunflowerSeed:'soil'},{soil:hole,path:[228,374,160,88]},[],{land:sow}),
    'gb-cane':{...pull,win:b=>change(b,1,0)},
    'gb-tag-seedling':names([small,littleSeed],{seedling:tags.seedling,seed:tags.seed},['seedling']),
    'gb-tag-grown':names([...grown,small],{grown:tags.grown,seedling:tags.seedling},['grown']),
    'gb-seeds':tap(full,'head',{head:[X,137,166],leaves:[574,302,107,99],stem:[X,383,74,88]}),
    'gb-order':row,
    'gb-next':put(young,{'@sunflowerStem':'next'},{next:[X,256,134]},['sunflower','sunflowerSeed'],{land:b=>change(b,2,1)}),
    'gb-next-2':put(full,{fall:'soil'},{soil:[262,441,136,102]},['sky'],{land:fall}),
    'gb-bean':put([beans[0]],{pod:'pods'},{pods:beans[1].at},['@sunPlantTop'],{land:async b=>{await Moves.days(b);await b.grow('pods',beans[1].at,{art:'pod'});}}),
    'gb-sort':sort,
    'gb-tulip':put([p('bulb',[X,474,86,104],'@bulb')],{shoot:'up'},{up:[X,355,101,176]},['@tulip','sunLeaves'],{land:async b=>{
      await Moves.days(b);b.crumbs(X,422);await b.grow('shoot',[X,354,73,154]);
    }}),
    'gb-match':Field.sort({sunflowerSeed:'0',seed:'1','@bulb':'2'},['sunflower','bean plant','tulip'],['sunflower','seedling','@tulip'],Field.grow),
    'gb-tallest':tap(stages,'grown',{grown:[X,232,213,353],seedling:small.at,seed:littleSeed.at}),
    'gb-circle':cycle,
    'gb-tag-all':names(stages,tags)
  });
})();
