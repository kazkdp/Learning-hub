(() => {
  const lines = [
    ["ma-tag-fur", 1, "tag", "Hang up the word *fur*.", "It is soft, all over the rabbit.", "Yes! The rabbit has fur."],
    ["ma-burrow", 1, "open", "Find the *babies*. Open the burrow.", "Pull the tab.", "Yes! They live in the burrow."],
    ["ma-mother", 1, "put", "Take the baby to its *mother*.", "Look for the one with fur.", "Yes! It drinks her milk."],
    ["ma-tag-mammal", 1, "tag", "Hang up the word *mammal*.", "It has fur. Its babies drink milk.", "Yes! A rabbit is a mammal."],
    ["ma-milk", 1, "tap", "Who feeds her babies *milk*?", "The duck's babies don't drink milk.", "Yes! The rabbit gives milk."],
    ["ma-tag-pet", 2, "tag", "Hang up the word *pet*.", "It lives with people.", "Yes! The cat is a pet."],
    ["ma-families", 2, "sort", "Take each baby to its *mother*.", {"kitten": "It has fur like the cat.", "baby rabbit": "Look for long ears.", "duckling": "Look for feathers."}, "Yes! Everybody found its mother."],
    ["ma-coat", 2, "put", "What is the *cat* covered in?", {"feathers": "Birds have feathers.", "scales": "Fish have scales."}, "Yes! Fur, like the rabbit."],
    ["ma-sort", 2, "sort", "Is it a *mammal* or a bird?", {"cat": "It has fur.", "rabbit": "It has fur.", "duck": "It has feathers.", "robin": "It has feathers."}, "Yes! Fur for mammals, feathers for birds."],
    ["ma-odd", 2, "tap", "Which one is *not* a mammal?", "It has feathers.", "Yes! The robin is a bird."],
    ["ma-tag-hair", 3, "tag", "Hang up the word *hair*.", "People have hair.", "Yes! You have hair."],
    ["ma-you", 3, "put", "Which *group* are you in?", "You have hair, not feathers or fins.", "Yes! You are a mammal."],
    ["ma-groups", 3, "sort", "Which *group* is it in?", {"cat": "It has fur.", "rabbit": "It has fur.", "goldfish": "It has fins.", "robin": "It has feathers."}, "Yes! You know four groups."],
    ["ma-fur", 3, "tap", "Tap the animal with *fur*.", {"lizard": "It has dry scales.", "goldfish": "It has wet scales."}, "Yes! The cat has fur."],
    ["ma-tag-all", 3, "tag", "Hang up all three *words*.", {"fur": "It is soft.", "milk": "The babies drink it.", "mammal": "Fur and milk."}, "Yes! The rabbit is a mammal."]
  ];
  const {piece:p,tag,names,put,tap,open,handle,name,show,free,register}=Book;
  const {motion,box}=Garden;
  const {sort}=Field;
  Garden.views.burrow=[658,589,390,260];
  const grass=p('grass',[595,256,126,100]);
  const top=p('rabbit',[715,190,268,206]), mum=p('rabbit',[409,397,285,219]);
  const cave=p('burrow',[438,439,760,309],'soilFront',{
    objectFit:'fill',clipPath:'ellipse(48% 47% at 50% 50%)',filter:'brightness(.54)'
  });
  const bed=p('nest',[409,503,325,165]), kits=[
    p('kit1',[375,488,103,69],'baby',{scale:'-1 1'}),
    p('kit2',[453,489,100,67],'baby'),
    p('kit3',[414,511,96,64],'baby')
  ];
  const family=[cave,grass,bed,mum,...kits];
  const fur=tag(482,386,687,251), milk=tag(416,489,160,524), mammal=tag(327,420,168,238);
  const cover=p('soilFront',[450,455,912,318],'soilFront',{objectFit:'fill'});
  const closed=open([cave,grass,bed,...kits,cover,top],{soilFront:handle('flap',[703,355],[703,550])},{view:'burrow'});

  // Split off a small hinged piece in place. Keep the join under the upper layer.
  function joint(el,edge,origin){
    const part=el.cloneNode();
    delete part.dataset.piece;
    part.style.clipPath='polygon('+edge+')';
    part.style.transformOrigin=origin;
    el.after(part);
    return part;
  }
  async function twitch(el,sleep=false){
    const ears=joint(el,'13% 47%,13% 0,51% 0,51% 21%,30% 54%','25% 49%');
    el.style.clipPath='polygon(0 0,13% 0,13% 46%,29% 52%,51% 20%,51% 0,100% 0,100% 100%,0 100%)';
    const angles=sleep?[0,5,14,21,19]:[0,-6,3,-2,0];
    await motion(ears,angles.map(a=>({rotate:a+'deg'})),1100);
    if(sleep){
      ears.style.rotate='19deg';
      delete el.dataset.sign;
    }else{
      el.style.clipPath='';
      ears.remove();
    }
  }
  async function nibble(el){
    el.style.transformOrigin='71% 97%';
    await Promise.all([twitch(el),motion(el,[0,-2,0,-2.5,0,-1.8,0].map(n=>({rotate:n+'deg',scale:'1 '+(1+n*.009)})),1280)]);
  }
  async function hop(el,to){
    const [x,y,w,h]=to;
    const start=['left','top','width','height'].map(k=>parseFloat(el.style[k]));
    const end=[(x-w/2)/9,(y-h/2)/6,w/9,h/6];
    const arc=[[0,0,0],[.04,7,-3],[.24,-60,8],[.46,-14,-8],[.5,5,0],[.54,7,-2],[.75,-49,9],[.96,-12,-7],[1,4,-2],[1,0,0]];
    const frames=arc.map(([t,dy,r])=>{
      const [a,b,c,d]=start.map((v,i)=>v+(end[i]-v)*t);
      return {left:a+'%',top:b+dy/6+'%',width:c+'%',height:d+'%',rotate:r+'deg'};
    });
    const flight=motion(el,frames,1840);
    box(el,to);
    await flight;
  }
  Object.assign(Actors,{joint,nibble,hop});
  async function drink(b){
    await Promise.all(kits.map(({id},i)=>motion(b.world.get(id),
      [0,1,.6,1,.7,1,0].map(t=>({translate:(1-i)*t*14+'% '+(-t*(9+i*3))+'%',rotate:t*(i-1)*9+'deg'})),1370+i*130)));
  }
  async function descend(b){
    const rabbit=b.world.get('rabbit');
    b.world.get('kit1').before(rabbit);
    await hop(rabbit,mum.at);
    await b.draw(family);
    await drink(b);
  }
  const find={...closed,win:descend};
  const cat=p('cat',[225,286,326,284]), rabbit=p('rabbit',[650,319,288,221]);
  const duck=p('duck',[231,315,315,207]), robin=p('robin',[453,345,187]);
  const pair=[duck,rabbit], pets=[cat,rabbit];
  const child=p('child',[204,393,300,414]);
  const putBaby=put(family.slice(0,-1),{baby:'mother'},{mother:[410,495,154,116]},[],{
    view:'burrow',async land(b){await b.draw(family);await drink(b);}
  });
  const groups={mammal:'mammal',bird:'bird',fish:'fish'};
  const signs=['fur','feather','tailFin'];
  const wall=[p('cat',[362,269,253,220]),p('kitten',[600,333,146,93])];
  async function walk(el,dx,end){
    const stride=Array.from({length:13},(_,i)=>({
      translate:dx*(1-i/12)+'% '+(i%2?-3:0)+'%',rotate:(i%2?1:0)+'deg'
    }));
    if(end)stride.forEach((frame,i)=>frame.left=(parseFloat(el.style.left)*(1-i/12)+end*i/12)+'%');
    // Opposite paws swing together, hinged just below the belly.
    const legs=[joint(el,'0 69%,21% 69%,21% 100%,0 100%,0 69%,45% 69%,58% 69%,58% 100%,40% 100%,45% 69%','36% 69%'),
      joint(el,'21% 69%,45% 69%,40% 100%,21% 100%,21% 69%,58% 69%,100% 69%,100% 100%,58% 100%,58% 69%','45% 69%')];
    el.style.clipPath='inset(0 0 29% 0)';
    await Promise.all([motion(el,stride,2210),...legs.map((leg,i)=>motion(leg,stride.map((k,j)=>({
      ...k,transform:'skewX('+Math.sin(j*Math.PI/2)*(i?21:-21)+'deg)'
    })),2210))]);
    el.style.clipPath='';
    legs.forEach(leg=>leg.remove());
  }
  async function wash(el){
    const head=joint(el,'0 0,39% 0,36% 34%,17% 44%,0 44%','26% 34%');
    el.style.clipPath='polygon(0 44%,17% 44%,36% 33%,39% 0,100% 0,100% 100%,0 100%)';
    const paw=joint(el,'0 77%,20% 77%,18% 100%,0 100%','18% 77%');
    el.style.clipPath='polygon(0 44%,17% 44%,36% 33%,39% 0,100% 0,100% 100%,18% 100%,20% 78%,0 78%)';
    await Promise.all([motion(head,[0,-29,-23,-31,0].map(a=>({rotate:a+'deg'})),1660),
      motion(paw,[0,1,1,1,0].map(t=>({translate:-4*t+'% '+(-34*t)+'%',rotate:49*t+'deg'})),1660)]);
    head.remove();paw.remove();el.style.clipPath='';
  }
  Actors.wash=wash;
  register('mammals',lines,{
    view:'lawn',words:['fur','milk','mammal'],later:{2:['pet'],3:['hair']},
    visitors:[['burrow',[426,412,89,32],'soilFront',{scenery:true,style:{
      objectFit:'fill',clipPath:'ellipse(48% 44%)',filter:'brightness(.48)'
    }}],['rabbit',[429,377,87]]],
    show:show(4,'burrow',closed.scene,async(o,b)=>{
      await Promise.all([o.say('This rabbit has soft *fur*.'),nibble(b.world.get('rabbit')),Field.wind(b.world.get('grass'))]);
      await name(o,b,'fur',tag(773,158,443,82),'*Fur*.');o.bead();
      b.clearSpots();b.setTray([]);b.handles(closed.open);
      await o.say('I open the *burrow*.');
      await o.open('soilFront');
      await Promise.all([o.say('Baby rabbits!'),descend(b)]);o.bead();
      b.hang({fur});
      await Promise.all([o.say("They drink their mother's *milk*."),drink(b)]);
      await name(o,b,'milk',milk,null,true);o.bead();
      await o.say('Fur, and milk for the babies.');
      await name(o,b,'mammal',mammal,'A *mammal*.',true);o.bead();
    }),
    arrive:{
      2:show(1,'wall',[p('cat',[362,292,302,174],'walkingCat'),wall[1]],async(o,b)=>{
        await Promise.all([o.say('This cat is a *pet*.'),walk(b.world.get('cat'),160),walk(b.world.get('kitten'),330)]);
        await b.draw(wall);
        const little=b.world.get('kitten');
        await Promise.all([o.say('It has fur. It is a mammal too.'),walk(little,0,36)]);
        little.style.left='36%';
        await Promise.all([wash(b.world.get('cat')),motion(little,[0,-4,0,-3,0].map(r=>({rotate:r+'deg'})),1660)]);
        o.bead();
      }),
      3:show(1,'lawn',[rabbit,child],async(o,b)=>{
        await Promise.all([Field.spotlight(b,[209,286,202]),o.say('You have *hair*.')]);
        await o.say('You are a mammal too.');o.bead();
      })
    },
    yours:[free('Open the *burrow*.',{...find,scene:closed.scene.filter(p=>p.id!=='kit3'),win:b=>hop(b.world.get('rabbit'),mum.at)}),
      free('Take the baby to its *mother*.',putBaby),
      free("They drink their mother's *milk*.",names(family,{milk},['milk'],[],{view:'burrow'})),
      free('Hang up the word *mammal*.',names(family,{mammal},['mammal'],[],{view:'burrow',async win(b){
        await Promise.all([drink(b),twitch(b.world.get('rabbit'),true)]);
      }}))],
  },{
    'ma-tag-fur':names(family,{fur,milk},['fur'],[],{view:'burrow'}),
    'ma-burrow':find,
    'ma-mother':put(pair,{baby:'rabbit'},{rabbit:[630,449,162,112],duck:[226,449,162,112]}),
    'ma-tag-mammal':names(pair,{mammal:tag(650,302,661,116),bird:tag(251,306,227,116)},['mammal']),
    'ma-milk':tap(pair,'rabbit',{rabbit:rabbit.at,duck:duck.at}),
    'ma-tag-pet':names(pets,{pet:tag(196,265,229,99),rabbit:tag(641,324,658,99)},['pet']),
    'ma-families':put([p('cat',[154,266,232]),p('rabbit',[450,283,247]),p('duck',[746,298,257])],
      {kitten:'cat',baby:'rabbit',duckling:'duck'},{cat:[154,434,162,115],rabbit:[450,434,162,115],duck:[746,434,162,115]}),
    'ma-coat':put([p('cat',[450,310,459])],{fur:'cat'},{cat:[471,368,158]},['feathers','scale']),
    'ma-sort':sort({cat:'mammal',rabbit:'mammal',duck:'bird',robin:'bird'},{mammal:'mammal',bird:'bird'},signs),
    'ma-odd':tap([...pets,robin],'robin',{cat:[181,288,220,273],rabbit:[675,313,249,211],robin:robin.at}),
    'ma-tag-hair':names([child,rabbit],{hair:tag(188,267,202,111),fur:tag(698,301,665,111)},['hair']),
    'ma-you':sort({child:'mammal'},groups,signs),
    'ma-groups':sort({cat:'mammal',rabbit:'mammal',goldfish:'fish',robin:'bird'},groups,signs),
    'ma-fur':tap([p('cat',[165,210,240]),p('lizard',[551,185,337]),p('goldfish',[560,438,286])],'cat',
      {cat:[165,210,240],lizard:[551,185,337,120],goldfish:[560,438,286,160]},{view:'pond'}),
    'ma-tag-all':names(family,{fur,milk,mammal},undefined,[],{view:'burrow'})
  });
})();
