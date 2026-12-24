(() => {
  const lines = [
    ["l2-tag-bee", 1, "tag", "Hang up the word *bee*.", "It has wings. It can fly.", "Yes! That is the bee."],
    ["l2-tag-leaf", 1, "tag", "Hang up the word *leaf*.", "A leaf is flat and green.", "Yes! That is a leaf."],
    ["l2-sun", 1, "care", "Help the *leaves* open.", "That is a stone. Leaves open in the light.", "Yes! The leaves opened in the light."],
    ["l2-bee", 1, "put", "Here is the bee. Where does it *drink*?", "It drinks from a flower.", "Yes! It drinks from the flower."],
    ["l2-tag-flower", 1, "tag", "Hang up the word *flower*.", "The bee drinks from it.", "Yes! That is the flower."],
    ["l2-tap-leaf", 1, "tap", "Tap a *leaf*.", "It is flat and green.", "Yes! That is a leaf."],
    ["l2-next-leaves", 2, "next", "Here is a shoot. What comes *next*?", {"flower": "The flower comes later.", "seed": "The seed came first."}, "Yes! Now it has leaves."],
    ["l2-dry", 2, "care", "The soil is dry. What does it *need*?", {"Sun": "It has light. Look at the soil.", "stone": "A stone does not help it."}, "Yes! It needed water."],
    ["l2-dark", 2, "care", "It is dark here. What does it *need*?", {"can": "It has water. Look how dark it is.", "stone": "A stone does not help it."}, "Yes! It needed light."],
    ["l2-build", 2, "build", "Put the *leaf* and the *flower* in place.", {"leaf": "Leaves grow all the way up the stem.", "flower": "The flower is near the top."}, "Yes! Leaves and a flower."],
    ["l2-next-flower", 2, "next", "It has lots of leaves. What comes *next*?", {"seed": "The seed came first.", "shoot": "The shoot came before the leaves."}, "Yes! Now a flower opens."],
    ["l2-order", 3, "order", "Put them in *order*.", "First the shoot, then leaves, then the flower.", "Yes! Shoot, leaves, flower."],
    ["l2-daisy", 3, "tag", "This is a daisy. Hang up *leaf* and *flower*.", {"leaf": "The leaves are down low.", "flower": "The flower has petals."}, "Yes! A daisy has them too."],
    ["l2-sunflower", 3, "care", "This is a sunflower shoot. Help it get *leaves*.", {"stone": "A stone does not help it.", "flower": "The flower comes later."}, "Yes! Leaves open in the light."],
    ["l2-rose", 3, "tap", "Tap a *red leaf*.", {"red flower": "That is the flower. A leaf is flat.", "green leaf": "That leaf is green."}, "Yes! A leaf can be red."],
    ["l2-tag-all", 3, "tag", "Hang up all three *words*.", {"root": "It is in the soil.", "leaf": "It is flat and green.", "flower": "The bee drinks from it."}, "Yes! Root, leaf and flower."]
  ];
  const {piece,tag,put,names,tap,build,order,free,show,name,give,register}=Book;
  const {parts,pair,climb,bloom}=Bean;
  const sky=[612,95,143],shoot=parts('plant','shoot'),top=parts('top'),bee=parts('top','bee');
  const leafTag=tag(348,478,155,385),flowerTag=tag(379,176,243,76),beeTag=tag(526,196,740,78);
  const pairTag=tag(594,135,750,60);
  const flowerAt=[540,190,145],leafAt=[330,454,160];
  const dim=b=>b.world.frame.classList.add('dusk');
  async function light(b){
    b.clearSpots();
    b.world.frame.classList.remove('dusk');
    await b.days(1.85,{from:sky});
    await Nature.camera(b.world,'ground',1150);
    b.world.home='';
    b.world.pieces.style.transform='';
    b.world.pieces.replaceChildren();
    for(const p of parts('ground','shoot')) b.add(p.id,p.at,p.art);
  }
  const visit=b=>Actors.bee.arrive(b,[526,196,131]);
  const leaves=async b=>{await light(b);await pair(b);};
  const tall=async b=>{b.clearSpots();await b.days(2.1);await climb(b);await bloom(b);};
  const sun=(wrong=[])=>put(shoot,{sun:'sky'},{sky},wrong,{view:'plant',before:dim,land:leaves});
  const dry=parts('plant','pair',true);
  dry.push(piece('rays',sky),piece('sun',[612,95,99]));
  dry.find(p=>p.id==='pair').style={rotate:'24deg',transformOrigin:'bottom'};
  async function drink(b){
    b.clearSpots();
    await b.water({x:548,top:535,to:586,async soak(){
      const wet=b.add('watered',dry[0].at,'wet');
      b.world.get('bed').after(wet);
      await Garden.motion(wet,[{opacity:0},{opacity:1}],1250);
      b.world.remove('bed');
    }});
    const el=b.world.get('pair');
    el.style.rotate='0deg';
    await Garden.motion(el,[{rotate:'24deg'},{rotate:'-4deg'},{rotate:'0deg'}],1580);
  }
  const both={leaf:leafTag,flower:flowerTag};
  const flower=top.find(p=>p.id==='flower').at;
  const daisy=[piece('daisy',[450,310,496])];
  const tagBee=names(bee,{bee:beeTag,flower:flowerTag},['bee']);
  const sunflower=shoot.map(p=>p.id==='shoot'?piece('shoot',p.at,'sunShoot'):p.id==='seed'?piece('seed',p.at,'sunflowerSeed'):p);
  register('leaf-flower',lines,{
    view:'top',words:['leaf','flower','bee'],known:['root','shoot','seed'],art:['sunLeaves','petal','bud','vine','trio','bee','drink','rays','sun'],days:true,water:true,
    cards:{first:[['shoot',50,50,70,80]],second:[['seedling',50,50,88]],third:[['flower',50,50,84]]},
    demoDrop:{sun:light,bee:visit},
    cover:w=>Bean.cover(w),
    show:{...show(4,'plant',shoot,async(o,b)=>{
      await o.say('This plant has a shoot.');
      await give(o,b,'sun',sky,'I put the *Sun* in the sky.');
      o.bead();
      await Promise.all([o.say('The *leaves* open.'),pair(b)]);
      await name(o,b,'leaf',pairTag,'*Leaf*.');o.bead();
      b.clearSpots();
      await b.days(2.1);
      await Promise.all([climb(b),o.say('It climbs up the cane.')]);
      await Promise.all([bloom(b),o.say('A *flower* opens.')]);
      await name(o,b,'flower',flowerTag,'*Flower*.');o.bead();
      await give(o,b,'bee',flowerAt,'This is a *bee*.');
      await o.say('It drinks from the flower.');
      b.hang({flower:flowerTag});
      await name(o,b,'bee',beeTag,null,true);o.bead();
    }),set:async b=>{dim(b);await b.scene('plant','garden',shoot,0);}},
    yours:[
      free('Put the *Sun* in the sky.',sun()),
      free('Hang up its name: *leaf*.',names(null,{leaf:pairTag},['leaf'],[],{view:'ground',win:tall})),
      free('Hang up its name: *flower*.',names(null,{flower:flowerTag})),
      free('Take the *bee* to the flower.',put(null,{bee:'flower'},{flower:flowerAt},[],{land:visit,win:b=>b.say('Your plant has a *flower*.')}))
    ]
  },{
    'l2-tag-bee':tagBee,
    'l2-tag-leaf':names(top,both,['leaf']),
    'l2-sun':sun(['stone']),
    'l2-bee':put(top,{bee:'flower'},{flower:flowerAt,leaf:leafAt},[],{land:visit}),
    'l2-tag-flower':names(top,both,['flower']),
    'l2-tap-leaf':tap(top,'leaf',{leaf:[305,358,242,372],flower:[456,161,120,226],cane:[422,355,76,255],other:[625,345,236,235]},{also:['other']}),
    'l2-next-leaves':put(parts('ground','shoot'),{seedling:'tip'},{tip:[499,136,192]},['flower','seed'],{view:'ground',land:b=>pair(b)}),
    'l2-dry':put(dry,{can:'soil'},{soil:[535,550,128,86]},['sun','stone'],{view:'plant',land:drink}),
    'l2-dark':sun(['can','stone']),
    'l2-build':build(parts('top','tall').filter(p=>p.id!=='trio3'),{leaf:[476,401,120,162],flower}),
    'l2-next-flower':put(parts('top','tall'),{flower:'top'},{top:[425,154,180]},['seed','shoot'],{land:b=>bloom(b)}),
    'l2-order':order('first','second','third'),
    'l2-daisy':names(daisy,{leaf:tag(368,475,153,425),flower:tag(466,134,710,87)}),
    'l2-sunflower':put(sunflower,{sun:'sky'},{sky},['stone','flower'],{view:'plant',before:dim,async land(b){
      await light(b);b.world.get('seed').src=Garden.url('sunflowerSeed');b.world.get('shoot').src=Garden.url('sunShoot');await pair(b,true);
    }}),
    'l2-rose':tap([piece('rose',[450,300,510])],'red leaf',{'red leaf':[335,283,171,175],'red flower':[537,154,265,208],'green leaf':[590,357,188,174]}),
    'l2-tag-all':names(parts('garden'),{root:tag(423,531,220,518),leaf:tag(489,287,707,341),flower:tag(369,104,167,60)},['leaf','root','flower'],[],{view:'garden'})
  });
})();
