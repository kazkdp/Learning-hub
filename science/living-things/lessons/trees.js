(() => {
  const lines = [
    ["t-tag-acorn", 1, "tag", "Hang up the word *acorn*.", "It sits in a little cup.", "Yes! That is an acorn."],
    ["t-look", 1, "open", "Find the *acorn*. Move the leaves.", "Pull the tab.", "Yes! It grows on the oak."],
    ["t-tag-oak", 1, "tag", "Hang up the word *oak*.", "The oak is the big tree.", "Yes! That is the oak."],
    ["t-edge", 1, "put", "Which *leaf* is from the oak?", "Look for the wavy edge.", "Yes! It has a wavy edge."],
    ["t-plant", 1, "care", "Grow a new *oak*. What goes in the soil?", "A leaf does not grow into a tree.", "Yes! A tiny oak is growing."],
    ["t-tag-chestnut", 2, "tag", "Hang up the words *horse chestnut*.", "One leaf has five long parts.", "Yes! That is the horse chestnut."],
    ["t-conker", 2, "open", "Find the *conker*. Open the green case.", "Pull a tab and look.", "Yes! A shiny brown conker."],
    ["t-home", 2, "sort", "Which tree is it *from*?", {"oak leaf": "It has wavy edges.", "acorn": "It grows on the oak.", "big leaf": "It has five parts.", "conker": "It was in the green case."}, "Yes! All back on their trees."],
    ["t-next", 2, "next", "The acorn has a root. What comes *next*?", {"big oak": "That takes many, many years.", "conker": "That is from the other tree."}, "Yes! It grows up slowly."],
    ["t-five", 2, "put", "Which leaf has *five* parts?", "Count the long parts.", "Yes! One, two, three, four, five."],
    ["t-tag-holly", 3, "tag", "Hang up the word *holly*.", "Its leaves have sharp points.", "Yes! That is the holly."],
    ["t-leaves", 3, "sort", "Put each *leaf* back on its tree.", {"oak leaf": "It has wavy edges.", "big leaf": "It has five parts.", "holly leaf": "It has sharp points."}, "Yes! Three trees, three leaves."],
    ["t-seed", 3, "put", "What grows on the *holly*?", {"acorn": "That grows on the oak.", "conker": "That grows on the horse chestnut."}, "Yes! Red berries. They are not for eating."],
    ["t-shadow", 3, "tap", "Which leaf has *sharp points*?", {"oak leaf": "Its edges are round and wavy.", "apple leaf": "That one is smooth."}, "Yes! The holly leaf."],
    ["t-tag-all", 3, "tag", "Hang up all three *names*.", {"oak": "Look for wavy leaves.", "horse chestnut": "Look for five parts.", "holly": "Look for sharp points."}, "Yes! You know three trees."]
  ];
  const {tag,put,names,tap,open,handle,free,show,name,give,register}=Book;
  const {plant:a,light,spotlight}=Field;
  const {motion}=Garden;
  const wood='@wood',bed={painting:'garden',view:'low'};
  const twig=a('twig',[422,262,537,384],'oakBranch',{transformOrigin:'9% 78%'});
  const nut=a('nut',[438,332,169,236],'acorn',{transformOrigin:'50% 10%'});
  const pin=a('pin',[208,369,42],'rivet');
  const behind=[nut,twig,pin];
  function sway(b){return motion(b.world.get('nut'),[0,-22,17,-13,9,-5,2,0].map(n=>({rotate:n+'deg'})),2070);}
  const move=open(behind,{twig:handle('swing',[619,281],[393,68],{angle:-39,after:sway})});
  const oak=tag(136,222,127,67),acorn=tag(415,383,636,499);
  const treeTags={oak,'horse chestnut':tag(450,223,447,474),holly:tag(757,213,770,67)};
  const soil=[451,351,165,78],hole=a('hole',soil);
  const planted=[451,349,383,445];
  async function sprout(b){
    b.clearSpots();
    const seed=b.add('seed',[450,356,105,135],'@acorn');
    await motion(seed,[{rotate:'-48deg',translate:'0 -86%'},{rotate:'17deg',translate:'0 3%'},{rotate:'0deg'}],795);
    b.crumbs(455,361);
    const el=b.add('sprout',planted,'@oakShoot');
    await el.decode().catch(()=>{});
    const reveal='inset(42% 0 0)';
    el.style.clipPath=reveal;
    b.world.remove('seed');b.world.remove('hole');
    await motion(el,[{clipPath:'inset(42% 0 37%)'},{clipPath:reveal}],1710);
    el.style.clipPath='';
    el.style.transformOrigin='50% 53%';
    await motion(el,[{clipPath:reveal},{clipPath:'inset(23% 0 0)'},{clipPath:'inset(0)'}],1960);
    await motion(el,[{rotate:'-5deg'},{rotate:'4deg'},{rotate:'-1deg'},{rotate:'0deg'}],1160);
  }
  const plant=put([hole],{'@acorn':'soil'},{soil},[],{...bed,land:sprout});
  const leaf=(art,other)=>put([],{['@'+art]:'outline'},{outline:{shape:'part',at:[450,305,452],art:'@'+art}},other);
  const home=(x,holds=1)=>({at:[x,226,253,224],holds});
  const conker=open([a('twig',[209,283,352],'oakBranch'),a('nut',[637,293,290],'openCase'),a('shell',[637,293,303],'case')],{
    shell:handle('swing',[704,373],[823,184],{angle:-119,paint(b,n){b.world.get('shell').style.transformOrigin='90% 10%';},after:b=>light(b.world.get('nut'))}),
    twig:handle('swing',[252,338],[145,123],{required:false})
  });
  const leafScene=['oakLeaf','hollyLeaf','appleLeaf'].map((k,i)=>a(k,[152+i*298,305,254]));
  register('tree-names',lines,{
    painting:wood,art:['@hollyTwig'],words:['oak','acorn'],later:{2:['horse chestnut'],3:['holly']},demoDrop:{'@acorn':sprout},
    show:show(3,'garden',[],async(o,b)=>{
      await o.say('This is an *oak*.');
      await name(o,b,'oak',oak);b.clearSpots();
      await b.draw(behind);
      await Promise.all([o.say('Its leaves have *wavy* edges.'),(async()=>{
        for(const [x,y] of [[421,184],[454,122],[506,147],[551,107],[608,114]])await spotlight(b,[x,y,61]);
      })()]);o.bead();
      b.handles(move.open);
      await o.say('I move the leaves.');await o.open('twig');
      await Promise.all([sway(b),o.say('An *acorn*.')]);
      await name(o,b,'acorn',acorn);o.bead();b.clearSpots();
      const el=b.world.get('nut');
      await motion(el,[
        {transform:'translate(0,0)'},{transform:'translate(0,64%) rotate(30deg)',offset:.44},
        {transform:'translate(18%,56%) rotate(56deg)'},{transform:'translate(43%,68%) rotate(82deg)'},
        {transform:'translate(76%,65%) rotate(95deg)'}
      ],1540);
      await b.scene('low','garden',[hole]);
      await give(o,b,'@acorn',soil,'I *plant* it.');await o.say('A tiny oak!');o.bead();
    },wood),
    arrive:{
      2:show(1,'garden',[a('leaf',[450,299,474],'chestnutLeaf')],async(o,b)=>{
        await o.say('This is a *horse chestnut*.');
        await Promise.all([o.say('One leaf has five parts.'),(async()=>{
          for(const [x,y] of [[315,384],[299,265],[450,168],[584,253],[579,389]]) await spotlight(b,[x,y,85]);
        })()]);o.bead();
      },wood),
      3:show(1,'garden',[a('holly',[450,300,439],'hollyTwig')],async(o,b)=>{
        await Promise.all([light(b.world.get('holly')),o.say('This is a *holly*. Its leaves have sharp points.')]);o.bead();
      },wood)
    },
    yours:[free('Move the *leaves*.',move),free('Hang up its name: *acorn*.',names([nut],{acorn})),free('*Plant* the acorn.',{...plant,win:b=>b.say('Your own little *oak*.')})]
  },{
    't-tag-acorn':names([nut],{acorn,oak},['acorn']),
    't-look':move,
    't-tag-oak':names([nut],{oak,acorn},['oak']),
    't-edge':{...leaf('oakLeaf',['@appleLeaf']),scene:[a('branch',[279,400,310],'branch')]},
    't-plant':{...plant,tray:['@acorn','@oakLeaf']},
    't-tag-chestnut':names([],{oak,'horse chestnut':treeTags['horse chestnut']},['horse chestnut']),
    't-conker':conker,
    't-home':put([],{'@oakLeaf':'oak','@acorn':'oak','@chestnutLeaf':'big','@conker':'big'},{oak:home(144,2),big:home(450,2)}),
    't-next':put([a('rooted',[197,318,280],'oakShoot',{clipPath:'inset(45% 0 0)'})],{'@oakShoot':'next'},{next:[632,317,325]},['@oak','@conker']),
    't-five':leaf('chestnutLeaf',['@oakLeaf','@appleLeaf']),
    't-tag-holly':names([],{holly:treeTags.holly,oak},['holly']),
    't-leaves':put([],{'@oakLeaf':'oak','@chestnutLeaf':'big','@hollyLeaf':'holly'},{oak:home(144),big:home(450),holly:home(750)}),
    't-seed':put([a('branch',[435,305,492],'hollyBranch')],{'@hollyFruit':'branch'},{branch:[469,324,193]},['@acorn','@conker']),
    't-shadow':tap(leafScene,'hollyLeaf',Object.fromEntries(leafScene.map(p=>[p.id,p.at]))),
    't-tag-all':names([],treeTags)
  });
})();
