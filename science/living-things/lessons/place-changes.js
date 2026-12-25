(() => {
  const lines = [
    ["pc-wheel", 1, "open", "Turn the wheel to *winter*. What changes?", "Turn the wheel until the tree is bare.", "Yes! It is cold, with few insects."],
    ["pc-tag-swallow", 1, "tag", "Hang up the word *swallow*.", "It has a long tail with two points.", "Yes! That is a swallow."],
    ["pc-tag-migrate", 1, "tag", "Hang up the word *migrate*.", "They fly far away for the winter.", "Yes! They fly to a warm place."],
    ["pc-tag-hib", 1, "tag", "Hang up the word *hibernate*.", "It is in a very deep sleep.", "Yes! It wakes up in spring."],
    ["pc-nest", 1, "put", "Where can the hedgehog *hibernate*?", "It is too cold out there.", "Yes! The leaves keep it safe."],
    ["pc-rain", 2, "care", "The pond is very *small*. What does it need?", "The Sun dries it up even more.", "Yes! The rain fills it up."],
    ["pc-newt", 2, "put", "The pond is dry. Where can the *newt* go?", "Its skin dries out there.", "Yes! It is cool and damp there."],
    ["pc-winter", 2, "sort", "What does it do in *winter*?", {"@perched": "It eats flying insects. There are few here.", "@hedgehog": "It has a thick nest of leaves.", "robin": "It finds berries and seeds here."}, "Yes! Three ways to live through winter."],
    ["pc-dry", 2, "order", "The pond dries up. Put it in *order*.", "First there is a lot of water.", "Yes! Then rain fills it again."],
    ["pc-feed", 2, "tap", "It is winter. Who comes for our *seeds*?", {"sleep": "It is in a deep sleep.", "away": "They are far away from here."}, "Yes! The robin stays all winter."],
    ["pc-light", 3, "next", "Now there is light here. What comes *next*?", "An oak needs many, many years.", "Yes! Flowers grow in the light."],
    ["pc-bark", 3, "open", "Who lives in the *fallen* tree now?", "Lift the bark.", "Yes! Beetles and woodlice."],
    ["pc-fly", 3, "care", "It is spring. Feed the *swallow*.", "It eats flying insects, not seeds.", "Yes! It catches them in the air."],
    ["pc-year", 3, "order", "Put the swallow's *year* in order.", "It starts here, in summer.", "Yes! And in spring they fly back."],
    ["pc-tag-all", 3, "tag", "Hang up all three *words*.", {"swallow": "It is on the branch.", "migrate": "They fly over the hills.", "hibernate": "It is asleep in the leaves."}, "Yes! You know what they do."]
  ];
  const {piece:p,tag,put,names,tap,open,handle,show,free,register,row}=Book;
  const {motion}=Garden;
  const perched='@perched',swallow='@skySwallow',hog='@hedgehog',sea='@crossSea',warm='@warmSky';
  const demo=(n,s,act,bg='@lawn')=>show(n,'garden',s,act,bg);
  const sleep=(x,y,k=1)=>[p('winterBed',[x,y,334*k,216*k],'@winterBed'),p('winterSleeper',[x,y+14*k,176*k,140*k],'@curled')];
  const bough=[p('low',[202,282,451,311],'@oakBranch'),p('perch',[206,193,241,159],perched)];
  const hedge=p('hedge',[442,317,925,246],'hedge');
  const frame={borderRadius:'9%',boxShadow:'0 4px 6px #4027114a'};
  const windows=[p('across',[222,267,406,288],sea,frame),...sleep(679,373,1.14)];
  const pairTags={migrate:tag(225,261,218,510),hibernate:tag(687,369,673,152)};
  const year=Year.year({pair:true}),base=year.open.wheel;
  const winter=sleep(737,430,.94);
  const scene=[hedge,...year.scene.filter(s=>s.id!=='holly'),...winter,
    p('leaves',[736,434,343,225],'@leafPile',{objectFit:'fill'}),
    p('perch',[290,144,197,130],perched),p('flies',[481,140,147,87],'@insects'),
    p('swarm',[517,231,136,84],'@insects'),p('journey',[684,124,286,198],sea,{...frame,opacity:0})];
  const clip=t=>Math.max(0,Math.min(1,t));
  const wheel={...base,paint(b,t){
    base.paint(b,t);
    const get=b.world.get;
    const autumn=clip(t)*clip(4-t),cold=clip(t-1)*clip(4-t);
    get('flies').style.opacity=1-autumn;
    get('swarm').style.opacity=1-cold;
    get('perch').style.opacity=1-cold;
    get('journey').style.opacity=cold;
    get('leaves').style.translate='0 '+(cold*-86)+'%';
    get('leaves').style.opacity=1-cold;
  }};
  const winterTurn=open(scene,{wheel});
  const springTurn=open(scene,{wheel:{...base,start:2,to:3,after:(b,n)=>n===3,
    paint(b,t){
      base.paint(b,t);
      for(const id of ['perch','swarm','flies','leaves'])b.world.get(id).style.opacity=0;
      b.world.get('journey').style.opacity=clip(3-t);
    }
  }},{win:b=>spring(b)});
  const flyAway=async b=>{
    const el=b.world.get('perch');if(el)el.style.visibility='hidden';
    const bird=b.add('traveller',[304,136,191,132],swallow);
    await motion(bird,[{scale:'-1 1'},{translate:'95% -48%',scale:'-.82 .82'},{translate:'202% -19%',scale:'-.15 .15'}],1560);
    bird.remove();
    const window=b.world.get('journey');window.style.opacity=1;
    await motion(window,[{opacity:0},{opacity:1}],630);
  };
  async function spring(b){
    b.world.get('winterSleeper')?.remove();
    b.world.get('journey').style.opacity=0;
    const awake=b.add('waking',[713,448,169,104],hog);
    await motion(awake,[{scale:'.72'},{translate:'-30% -6%'},{translate:'-58% 0'}],1490);
    awake.style.translate='-58% 0';
    const bird=b.add('return',[283,128,189,131],swallow);
    await motion(bird,[{translate:'230% -45%',scale:'.22'},{translate:'72% -40%'},{translate:'0 0'}],1450);
  }
  const mud=p('mud',[453,428,626,280],'@pondMud');
  const pool=scale=>[mud,p('pool',mud.at,'@pondSurface',{scale:String(scale)})];
  const log=p('damp',[169,356,294,116],'@oldLog');
  const rain=Board.fillPond;
  const fallen=[p('trunk',[443,400,711,256],'@windfall'),p('beetle',[307,390,157,109],'@groundBeetle'),
    p('woodlouse',[497,393,166,91],'@woodlouse'),p('bark',[418,399,461,180],'@looseBark')];
  const bark=handle('flap',[420,473],[420,171],{ms:1350});
  const ground=[p('trunk',[255,388,468,168],'@windfall'),p('bark',[238,387,310,122],'@looseBark')];
  const walk=async b=>{
    const el=b.world.get('newt');
    await motion(el,[0,1,2,3,4,5,6].map(i=>({translate:(i*-24)+'% '+(-Math.sin(i*1.6)*9)+'%',rotate:(i%2?-4:2)+'deg'})),1720);
    el.style.translate='-144% 0';
  };
  const landing=async b=>{
    const bird=b.world.get('air'),flies=b.add('meal',[292,204,129,94],'@insects');
    await motion(bird,[{translate:'0 0'},{translate:'-40% -23%'},{translate:'-63% -5%'}],1010);
    flies.remove();bird.style.translate='-63% -5%';
  };
  register('place-changes',lines,{
    painting:'@lawn',words:['swallow','migrate','hibernate'],art:[perched,swallow,sea,'@curled','@winterBed','drop',...Year.art('oak')],
    show:demo(5,scene,async(o,b)=>{
      const bird=b.world.get('perch');
      bird.style.visibility='hidden';
      const flight=b.add('flight',[282,130,204,142],swallow);
      await motion(flight,[{translate:'205% -32%'},{translate:'104% 0'},{translate:'0 0'}],1320);
      flight.remove();bird.style.visibility='';
      await Book.name(o,b,'swallow',tag(291,141,169,55),'A *swallow*. It eats flying insects.');o.bead();
      b.clearSpots();b.setTray([]);
      await Promise.all([Year.turn(o,b,winterTurn,0),o.say('It gets cold. There are *fewer* insects.')]);o.bead();
      await flyAway(b);
      await Book.name(o,b,'migrate',tag(687,123,647,278),'Swallows *migrate* to a warm place.');o.bead();
      b.clearSpots();b.setTray([]);
      await Year.turn(o,b,year,1);b.world.get('swarm').style.opacity=0;
      b.handles({leaves:handle('flap',[730,504],[730,280],{ms:960})});await o.open('leaves');
      b.world.get('leaves').style.opacity=0;
      await Book.name(o,b,'hibernate',tag(727,443,684,303),'Hedgehogs *hibernate*.');
      await o.say('It is a very deep *sleep*.');o.bead();
      b.clearSpots();b.setTray([]);await Year.turn(o,b,year,2);
      b.world.get('journey').style.opacity=0;
      await Promise.all([spring(b),o.say('In spring they *both* come back.')]);o.bead();
    }),
    yours:[free('Turn the wheel to *winter*.',winterTurn),
      free('Hang up the word *hibernate*.',names([hedge,...winter],{hibernate:tag(730,419,518,233)})),
      free('Help the swallow *migrate*.',put([hedge,...winter,p('journey',[680,148,349,248],sea,{opacity:0})],
        {[swallow]:'sky'},{sky:[683,140,287,179]},[],{land:flyAway})),
      free('In spring they *both* come back.',springTurn)],
    arrive:{
      2:demo(2,[...pool(1),log,p('sun',[693,115,154]),p('newt',[528,421,222,79])],async(o,b)=>{
        const water=b.world.get('pool');
        await Promise.all([motion(water,[{scale:'1'},{scale:'.25'}],1820),o.say('It is hot. The *pond* gets smaller.')]);water.style.scale='.25';o.bead();
        await Promise.all([walk(b),o.say('The newt walks to a *damp* place.')]);o.bead();
      }),
      3:demo(2,ground,async(o,b)=>{
        await o.say('A big old tree fell *down*.');o.bead();
        const sun=b.add('light',[633,112,159],'sun');
        await Promise.all([Field.light(sun),o.say('Now *light* comes in.')]);o.bead();
      },'@sunGlade')
    },
    cover(w){w.piece('highSwallow',[575,64,71,49],swallow)}
  },{
    'pc-wheel':open(scene,{wheel:{...wheel,start:1,to:2}}),
    'pc-tag-swallow':names([...bough,...sleep(660,405)],{swallow:tag(206,184,386,82),hibernate:pairTags.hibernate},['swallow']),
    'pc-tag-migrate':names(windows,pairTags,['migrate']),
    'pc-tag-hib':names(windows,pairTags,['hibernate']),
    'pc-nest':put([hedge,p('pile',[230,437,381,188],'@leafPile')],{[hog]:'pile'},{pile:[221,428,266,161],grass:[670,444,267,164]},[],
      {byPlace:true,land:async b=>{
        const el=b.add('sniff',[225,428,199,119],hog);
        await motion(el,[{scale:'1'},{scale:'.67'}],610);el.remove();
        for(const s of sleep(227,426))b.add(s.id,s.at,s.art);
      }}),
    'pc-rain':put(pool(.22),{'@rainCloud':'sky'},{sky:[450,116,299,169]},['sun'],{land:rain}),
    'pc-newt':put([mud,log,p('stone',[738,378,243,145]),p('sun',[718,116,158])],
      {newt:'log'},{log:[177,452,253,94],stone:[738,450,246,97]},[],{byPlace:true,restore:b=>{b.world.get('sun').remove();b.add('pool',mud.at,'@pondSurface').style.scale='0';return rain(b)},land:async b=>{
        b.add('newt',[500,446,218,84],'newt');await walk(b);
      }}),
    'pc-winter':Board.groupSigns({'flies away':[swallow],'deep sleep':[hog],'stays here':['robin']}),
    'pc-dry':{...row('@poolFull','@poolHalf','@poolLow'),restore:b=>{b.add('pool',[735,315,249,113],'@pondSurface').style.scale='.22';return rain(b)}},
    'pc-feed':tap([p('warm',[717,161,337,239],warm,frame),...sleep(716,453,.91),p('feeder',[220,126,268,255],'@feeder'),
      p('robin',[213,397,196,171]),p('food',[232,493,132,67],'@grain')],'robin',{robin:[217,399,215,182],sleep:[716,451,262,179],away:[720,161,308,218]}),
    'pc-light':put(ground,{'@woodBlooms':'gap'},{gap:[660,401,273,187]},['@oak'],{painting:'@sunGlade',land:b=>b.grow('flowers',[660,401,273,187],{art:'@woodBlooms'})}),
    'pc-bark':open(fallen,{bark},{painting:'@sunGlade'}),
    'pc-fly':put([hedge,p('air',[584,193,301,212],swallow)],{'@insects':'air'},{air:[358,201,196,136]},['@grain'],{land:landing}),
    'pc-year':row('@mudNest',sea,warm),
    'pc-tag-all':names([...bough,p('small',[628,122,140,98],swallow),p('further',[782,97,108,76],swallow),...sleep(625,443)],
      {swallow:tag(178,151,173,55),migrate:tag(689,126,721,234),hibernate:tag(619,461,338,514)})
  });
})();
