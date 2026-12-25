(() => {
  const lines = [
    ["ap-peep-fur", 1, "tag", "Fur! Hang up its *group*.", "Fur means a mammal.", "Yes! It is the rabbit."],
    ["ap-peep-fin", 1, "tag", "A fin! Hang up its *group*.", "Fins are for swimming.", "Yes! It is the goldfish."],
    ["ap-tag-tail", 1, "tag", "Hang up the word *tail*.", "It is at the back.", "Yes! That is a tail."],
    ["ap-coat", 1, "build", "Put each *coat* on.", {"feathers": "Birds have feathers.", "fur": "Mammals have fur.", "scales": "Fish have scales."}, "Yes! Feathers, fur and scales."],
    ["ap-wings", 1, "tap", "Which one has *wings*?", "Wings are for flying.", "Yes! Birds have wings."],
    ["ap-same", 2, "tap", "The cat and the lizard. What is the *same*?", "The cat has fur. The lizard has scales.", "Yes! They both have a tail."],
    ["ap-legs", 2, "sort", "How many *legs*?", {"robin": "Count them.", "cat": "Count them.", "lizard": "Count them.", "goldfish": "It has fins, not legs."}, "Yes! Two, four, four and none."],
    ["ap-fix-duck", 2, "put", "Something is wrong! Fix the *duck*.", {"fin": "Fish have fins.", "fur": "Mammals have fur."}, "Yes! A bird has wings."],
    ["ap-peep-dry", 2, "tag", "Dry scales! Hang up its *group*.", "Dry scales mean a reptile.", "Yes! It is the lizard."],
    ["ap-fix-fish", 2, "put", "Something is wrong! Fix the *fish*.", {"leg": "Fish have no legs.", "wing": "Birds have wings."}, "Yes! Fins to swim."],
    ["ap-peep-ollie", 3, "tag", "Feathers again! Hang up its *group*.", "Feathers mean a bird.", "Yes! It is Ollie! He is a bird."],
    ["ap-sort-a", 3, "sort", "Which *group* is it in?", {"robin": "Feathers.", "cat": "Fur.", "lizard": "Dry scales.", "tortoise": "Dry scales."}, "Yes! Bird, mammal, reptiles."],
    ["ap-sort-b", 3, "sort", "Which *group* is it in?", {"goldfish": "Fins.", "frog": "Smooth, wet skin.", "newt": "Smooth, wet skin.", "duck": "Feathers."}, "Yes! Fish, amphibians and a bird."],
    ["ap-tails", 3, "build", "Put the *tails* on.", {"cat's tail": "It is furry.", "lizard's tail": "It has scales.", "tail fin": "It is a fin."}, "Yes! Three different tails."],
    ["ap-tag-groups", 3, "tag", "Hang up three *group* names.", {"bird": "Feathers.", "mammal": "Fur.", "fish": "Fins."}, "Yes! You can tell them apart."]
  ];
  const {piece:p,tag,names,put,tap,build,name,show,free,register}=Book;
  const {motion}=Garden;
  const {missing,sort}=Field;
  const cat=p('cat',[220,283,375,327]), lizard=p('lizard',[649,410,462,100]);
  const both=[cat,lizard], tail=tag(338,423,400,527);
  const card=tag(452,345,448,488);
  const water=p('water',[450,300,900,600],'surface',{objectFit:'fill'});
  const fish=p('goldfish',[450,315,698,358]);
  const rabbit=p('rabbit',[444,294,505,388]);
  const cover=[450,245,123];
  const hide=scene=>scene.map(s=>({...s,style:{...s.style,visibility:'hidden'}}));
  function uncover(b){
    for(const el of b.world.pieces.children)el.style.visibility='';
  }
  function peep(scene,word,wrong,detail,win,view='lawn'){
    // Keep the answer covered even as the board changes questions.
    return names(hide(scene),{[word]:card},[word],wrong?[wrong]:[],{
      view,peep:[...cover,detail],win,before:uncover
    });
  }
  const fur=peep([rabbit],'mammal','bird','fur',b=>Actors.nibble(b.world.get('rabbit')));
  const flick=(b,id)=>motion(b.world.get(id),[0,-5,2,0].map(r=>({rotate:r+'deg'})),920);
  async function reveal(o,b,word,art,line,answer,win){
    const lift=Moves.peep(b.world,[...cover,art]);
    uncover(b);
    await o.say(line);
    await name(o,b,word,card);
    await lift(true);
    await Promise.all([o.say(answer),win()]);
    b.clearSpots();b.setTray([]);o.bead();
  }
  async function tails(b){
    const tips=[[255,423,64],[306,420,67],[371,421,67],[568,417,62],[510,421,60],[454,423,53]];
    for(let i=0;i<3;i++)await Promise.all([i,i+3].map(j=>Field.spotlight(b,tips[j])));
  }
  function owl(b){
    const parts=['body','wing','head','lids'].map(key=>{
      const el=Garden.box(new Image(),[450,294,430,493]);
      el.alt='';el.src='../kit/art/turn/owl-'+key+'.webp';
      b.world.pieces.append(el);
      return el;
    });
    parts[3].style.opacity=0;
    parts[3].className='blink';
  }
  const robin=p('robin',[158,164,221]), bunny=p('rabbit',[472,165,267]), gold=p('goldfish',[610,431,324]);
  const trio=[robin,bunny,gold];
  const coats={feathers:[174,155,106],fur:[523,170,106],fishScales:[642,432,106]};
  const part=(art,at)=>({shape:'part',art,at});
  const duck=p('duck',[450,301,605,398]);
  const wing=part('wing',[489,288,289,182]),fin=part('sideFin',[583,402,125,76]);
  const fix=(scene,body,s,wrong)=>put([...scene,missing(body,[s])],{[s.art]:'gap'},{gap:s},wrong,{view:'pond'});
  const row=[p('robin',[151,168,190]),p('cat',[542,167,228]),p('goldfish',[512,419,258])];
  const tailScene=[p('cat',[222,157,289,252],'cat',{clipPath:'inset(0 38% 0 0)'}),
    p('lizard',[638,225,429,93],'lizard',{clipPath:'inset(0 0 0 40%)'}),
    p('goldfish',[522,428,342,176],'goldfish',{clipPath:'inset(0 0 0 35%)'})];
  register('animal-parts',lines,{
    visitors:[['cat',[750,190,96]]],
    view:'pond',words:['tail'],known:['fish','bird','mammal','reptile','amphibian','fur'],
    show:show(4,'lawn',hide(Actors.robin.parts),async(o,b)=>{
      await reveal(o,b,'bird','feathers','I can see *feathers*.','It is a bird!',()=>Actors.robin.rest(b));
      await b.scene('pond','garden',hide([p('frog',[456,299,407])]));
      await reveal(o,b,'amphibian','wetSkin','Smooth, wet skin.','An *amphibian*!',()=>Actors.frog.rest(b.world.get('frog')));
      await b.scene('lawn','garden',both);
      await Promise.all([o.say('They both have a *tail*.'),tails(b)]);
      await name(o,b,'tail',tail,'That is the same.');o.bead();
      b.setTray([]);
      const glass=async(start,at,art)=>{
        b.handles({lens:{move:'lens',start,patches:[{at,art}],radius:102}});
        await o.open('lens');
      };
      await Promise.all([o.say('Fur here. Scales there.'),(async()=>{
        await glass([437,142],[234,304],'catFur');
        await glass([234,304],[711,389],'dryScales');
      })()]);
      await o.say('That is *different*.');o.bead();
    }),
    yours:[free('Fur! Hang up its *group*.',{...fur,tray:['mammal']}),
      free('Hang up the word *tail*.',names([rabbit],{tail:tag(654,389,705,155)},['tail'],[],{view:'lawn',async win(b){
        b.clearSpots();await Actors.hop(b.world.get('rabbit'),[-189,363,340,261]);
      }}))],
  },{
    'ap-peep-fur':fur,
    'ap-peep-fin':peep([water,fish],'fish','bird','sideFin',b=>flick(b,'goldfish'),'pond'),
    'ap-tag-tail':names([cat],{tail,fur:tag(213,289,590,136)},['tail'],[],{view:'lawn'}),
    'ap-coat':build(trio.map((s,i)=>missing(s,[part(Object.keys(coats)[i],Object.values(coats)[i])])),coats),
    'ap-wings':tap([robin,gold],'robin',{robin:robin.at,gold:gold.at}),
    'ap-same':tap(both,'tail',{tail:[337,419,138,87],tip:[503,420,143,86],fur:[216,292,148],scales:[726,413,178,99]},
      {view:'lawn',also:['tip'],win:tails}),
    'ap-legs':sort({robin:'two',cat:'four',lizard:'four',goldfish:'none'},{two:'two',four:'four',none:'none'},['feet','fourFeet','goldfish']),
    'ap-fix-duck':fix([],duck,wing,['sideFin','fur']),
    'ap-peep-dry':peep([p('lizard',[440,345,754])],'reptile','amphibian','dryScales',b=>flick(b,'lizard'),'wall'),
    'ap-fix-fish':fix([water],fish,fin,['leg','wing']),
    'ap-peep-ollie':{...peep([],'bird','mammal','feathers',b=>motion(b.world.pieces.querySelector('.blink'),
      [0,1,1,0,0,0,1,0].map(opacity=>({opacity})),1170)),before:owl},
    'ap-sort-a':sort({robin:'bird',cat:'mammal',lizard:'reptile',tortoise:'reptile'},{bird:'bird',mammal:'mammal',reptile:'reptile'},['feather','fur','dryScales']),
    'ap-sort-b':sort({goldfish:'fish',frog:'amphibian',newt:'amphibian',duck:'bird'},{fish:'fish',amphibian:'amphibian',bird:'bird'},['tailFin','frogFoot','feather']),
    'ap-tails':build(tailScene,{catTail:[310,256,134,48],lizardTail:[511,233,180,26],tailFin:[415,436,128,135]}),
    'ap-tag-groups':names(row,{bird:tag(155,154,173,330),mammal:tag(504,166,739,87),fish:tag(547,416,703,525)})
  });
})();
