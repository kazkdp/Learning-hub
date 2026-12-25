(() => {
  const lines = [
    ["sb-tag-bulb",1,"tag","Hang up the word *bulb*.","It is round and brown.","Yes! That is a bulb."],
    ["sb-plant",1,"put","Plant the *bulb*, pointy end up.","The shoot comes out of the point.","Yes! Pointy end up."],
    ["sb-open",1,"open","What is happening under the *soil*?","Pull the tab.","Yes! Roots and a shoot."],
    ["sb-roots",1,"put","Where do the *roots* grow?","The shoot grows there.","Yes! Roots grow down."],
    ["sb-tag-tulip",1,"tag","Hang up the word *tulip*.","It grew from the bulb.","Yes! That is a tulip."],
    ["sb-next",2,"next","The shoot is up. What comes *next*?",{"@tulip":"Leaves come before the flower.","@bulb":"That was first."},"Yes! Leaves, then a bud."],
    ["sb-order",2,"order","Put them in *order*.","First the bulb, then the shoot, then the flower.","Yes! Bulb, shoot, tulip."],
    ["sb-which",2,"sort","Seed or *bulb*?",{"seed":"It is small and flat.","sunflowerSeed":"It is small and flat.","@bulb":"It is round, with a point.","@daffBulb":"It is round, with a point."},"Yes! Two seeds and two bulbs."],
    ["sb-from",2,"put","What did the *tulip* grow from?","The sunflower grew from a seed.","Yes! A tulip grows from a bulb."],
    ["sb-need-soil",2,"tap","Where does the bulb *grow*?",{"path":"It is hard.","pond":"It is wet water, not soil."},"Yes! In the soil."],
    ["sb-tag-daffodil",3,"tag","Hang up the word *daffodil*.","It is yellow, with a trumpet.","Yes! That is a daffodil."],
    ["sb-daff-from",3,"put","What did the *daffodil* grow from?","It is like the tulip.","Yes! A bulb."],
    ["sb-tag-onion",3,"tag","Hang up the word *onion*.","We eat it.","Yes! An onion is a bulb."],
    ["sb-sort",3,"sort","What does it grow *from*?",{"@tulip":"They grow from bulbs.","@daffodil":"They grow from bulbs.","sunflower":"They grow from seeds.","seedling":"They grow from seeds."},"Yes! Bulbs and seeds."],
    ["sb-tag-all",3,"tag","Hang up all three *words*.",{"bulb":"It is round, with a point.","tulip":"It is a red cup.","daffodil":"It has a trumpet."},"Yes! You know bulbs."]
  ];
  const {piece:p,tag,put,names,tap,order,open,handle,free,show,name,register}=Book;
  const {motion}=Garden;
  const pot=[450,430,405,316], hole=[450,407,139,125];
  const bulb=p('bulb',[450,404,99,113],'@bulb');
  const roots=p('roots',[450,492,172,93],'root');
  const shoot=p('shoot',[450,298,54,130],'shoot');
  const front=p('front',pot,'@pot');
  const soil=[p('pot',pot,'@pot'),p('earth',[450,398,306,320],'@soil',{
    objectFit:'fill',clipPath:'polygon(6% 22%,94% 22%,78% 92%,66% 95%,34% 95%,22% 92%)'
  })];
  const planted=[...soil,bulb,front];
  const flap=handle('flap',[597,432],[245,432],{ms:1200,paint(b,t){
    const panel=b.world.get('front');
    panel.style.transformOrigin='15% center';
    panel.style.transform='perspective(900px) rotateY('+(-118*t)+'deg)';
  }});
  const look=open(planted,{front:flap});
  const stalk=p('leaves',[450,277,188,191],'@bulbLeaves');
  const bloom=p('tulip',[450,126,155,143],'@tulip');
  const grown=[...soil,roots,stalk,bulb,bloom];
  const tags={bulb:tag(468,415,706,444),tulip:tag(489,135,707,103)};
  const flower=(x,id)=>[p(id+'Leaves',[x,313,189,253],'@bulbLeaves'),p(id,[x,141,158,151],'@'+id)];
  const pair=[...flower(268,'tulip'),...flower(627,'daffodil')];
  const garden=[...pair,p('onion',[456,417,124,154],'@onion')];
  const two={tulip:tag(273,131,154,290),daffodil:tag(633,125,744,290)};
  const hold=[450,173,123,153];
  function add(b,piece){
    const el=b.add(piece.id,piece.at,piece.art);
    Object.assign(el.style,piece.style);
    return el;
  }
  async function plant(b){
    b.clearSpots();
    b.world.remove('bulb');
    await motion(add(b,bulb),[{translate:'0 -196%'},{translate:'0 3%'},{translate:'0 0'}],890);
    b.crumbs(450,315);
    await motion(add(b,front),[{transformOrigin:'left',transform:'rotateY(-94deg)'},{transformOrigin:'left',transform:'rotateY(0deg)'}],630);
  }
  async function sprout(b,o){
    await Moves.days(b,2.6);
    await Promise.all([o?.say('Roots grow *down*.'),b.grow('roots',roots.at,{art:'root',from:'top',ms:1650})]);
    b.crumbs(450,313);
    await Promise.all([o?.say('The shoot grows *up*.'),b.grow('shoot',shoot.at,{ms:1490})]);
  }
  async function bud(b){
    const stem=add(b,stalk);
    stem.style.transformOrigin='bottom';
    await motion(stem,[{scale:'.08 .15'},{scale:'.32 .72'},{scale:'1 1'}],1520);
    b.world.remove('shoot');
    const head=add(b,bloom);
    Object.assign(head.style,{transformOrigin:'bottom',scale:'.48 .72'});
    await motion(head,[{scale:'.05'},{scale:'.48 .72'}],700);
  }
  async function unfold(el){
    el.style.transformOrigin='bottom';
    el.style.scale='1';
    await motion(el,[{scale:'.48 .72'},{scale:'.78 1'},{scale:'1.04 1'},{scale:'1'}],1380);
  }
  async function grow(b){await sprout(b);await bud(b);}
  const budScene=grown.map(a=>a===bloom?{...a,style:{scale:'.48 .72',transformOrigin:'bottom'}}:a);
  const seeds=[p('sunflowerSeed',[255,288,140]),p('bulb',[646,287,156],'@bulb')];
  const boxes={seed:{at:[226,370,396,302],shape:'bin',holds:2},bulb:{at:[675,370,396,302],shape:'bin',holds:2}};
  const sort=map=>put([p('seed',[226,125,105]),p('bulb',[675,125,105],'@bulb')],map,boxes,[],{land:Field.grow});
  const under=(id,art)=>put([ ...soil,stalk,p(id,bloom.at,'@'+id)],{[art]:'hole'},{hole},['sunflowerSeed'],{land:async b=>{await b.grow('bulb',bulb.at,{art});}});
  const card=art=>[['@bulbLeaves',50,65,54,64],[art,50,24,42,41]];
  const seedCard=[['@bulb',50,58,41,49]];
  register('seeds-bulbs',lines,{
    // The board accepts one later word per step. Both are shown and named in step 3.
    words:['bulb','tulip'],known:['onion'],later:{3:['daffodil']},art:['@bulb','@pot','@soil','@bulbLeaves','@tulip','root','shoot','bee','drink'],
    cards:{up:seedCard,down:seedCard,first:seedCard,second:[['shoot',50,35,17,38],['@bulb',50,72,36,44]],
      red:card('@tulip'),bud:[['@bulbLeaves',50,65,54,65],['@tulip',50,26,22,31]]},
    drop:{'@bulb':(b,s)=>s.at[1]===hold[1]?motion(b.add('bulb',hold,'@bulb'),[{translate:'52% 35%'},{translate:'0 0'}],620):plant(b)},
    show:show(4,'garden',soil,async(o,b)=>{
      b.setTray(['@bulb']);b.setSpots({here:{shape:'ring',at:hold}});
      await Promise.all([o.put('@bulb','here'),o.say('This is a *bulb*.')]);
      await name(o,b,'bulb',tag(458,168,691,144),'It is not a seed.');o.bead();
      b.clearSpots();b.world.remove('bulb');b.setTray(['@bulb']);b.setSpots({hole:{at:hole,shape:'ring'}});
      await Promise.all([o.put('@bulb','hole'),o.say('The *pointy* end goes up.')]);
      b.clearSpots();b.setTray([]);b.handles({front:flap});await o.open('front');o.bead();
      b.clearSpots();await sprout(b,o);o.bead();
      await bud(b);await unfold(b.world.get('tulip'));
      b.hang({bulb:tags.bulb});b.setSpots({tulip:tags.tulip},true);b.setTray(['tulip'],'tag');
      await o.say('It is a *tulip*.');await o.put('tulip','tulip','tag');o.bead();
      await o.wait(720);
    }),
    arrive:{
      2:show(1,'garden',[],async(o,b)=>{
        b.setTray(['sunflowerSeed','@bulb']);await o.say('A *seed* and a *bulb*.');
        await o.say('Both grow into plants.');o.bead();
      }),
      3:show(2,'garden',garden,async(o,b)=>{
        await Promise.all([o.say('A *daffodil* grows from a bulb too.'),unfold(b.world.get('daffodil'))]);o.bead();
        await Promise.all([o.say('An *onion* is a bulb we eat.'),Field.light(b.world.get('onion'))]);o.bead();
      })
    },
    yours:[
      free('Plant the *bulb*. Pointy end up.',put(soil,{'@bulb':'hole'},{hole},[],{land:plant})),
      free('Open the side of the *pot*.',{...look,win:grow}),
      free('Hang up its name: *tulip*.',names(budScene,{tulip:tags.tulip},['tulip'],[],{win:async b=>{
        await unfold(b.world.get('tulip'));await Actors.bee.arrive(b,[371,70,95],'tulip');
      }}))
    ],
    cover(w){
      for(const x of [596,680,763]){
        w.piece('stem'+x,[x,269,67,94],'@bulbLeaves');
        w.piece('head'+x,[x,205,56,53],'@tulip');
      }
    }
  },{
    'sb-tag-bulb':names(seeds,{bulb:tag(650,289,660,117),seed:tag(246,292,235,117)},['bulb']),
    'sb-plant':put(soil,{up:'hole'},{hole},['down'],{land:plant}),
    'sb-open':{...look,win:b=>sprout(b)},
    'sb-roots':put([...soil,bulb],{root:'below'},{below:roots.at,above:[450,275,202,124]},[],{land:async b=>{
      await Moves.days(b);await b.grow('roots',roots.at,{art:'root',from:'top'});
    }}),
    'sb-tag-tulip':names(grown,tags,['tulip']),
    'sb-next':put([...soil,roots,shoot,bulb],{bud:'ring'},{ring:[450,166,171]},['@tulip','@bulb'],{land:async b=>{await Moves.days(b);await bud(b);}}),
    'sb-order':order('first','second','red'),
    'sb-which':sort({sunflowerSeed:'seed',seed:'seed','@bulb':'bulb','@daffBulb':'bulb'}),
    'sb-from':under('tulip','@bulb'),
    'sb-need-soil':tap([p('path',[364,363,166,85],'@path')],'soil',{soil:[446,497,173,114],path:[364,363,166,85],pond:[765,495,162,108]}),
    'sb-tag-daffodil':names(pair,two,['daffodil']),
    'sb-daff-from':under('daffodil','@daffBulb'),
    'sb-tag-onion':names(garden,{onion:tag(450,415,650,495),tulip:two.tulip},['onion']),
    'sb-sort':sort({'@tulip':'bulb','@daffodil':'bulb',sunflower:'seed',seedling:'seed'}),
    'sb-tag-all':names([...pair,p('bulb',[451,435,105,121],'@bulb')],{...two,bulb:tag(451,448,453,548)})
  });
})();
