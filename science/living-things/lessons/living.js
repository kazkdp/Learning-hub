(() => {
  const lines = [
    ["v-tag-not", 1, "tag", "Hang up the words *not living*.", "It did not grow.", "Yes! A stone is not living."],
    ["v-water", 1, "care", "One will *grow*. Give it water.", "A stone does not grow.", "Yes! The seed is growing."],
    ["v-tag-living", 1, "tag", "Hang up the word *living*.", "It grew.", "Yes! The plant is living."],
    ["v-next", 1, "next", "Both had water. What does the *seed* look like now?", {"seed": "It had water. It did not stay the same.", "stone": "A seed does not turn into a stone."}, "Yes! It grew."],
    ["v-grew", 1, "tap", "Which one *grew*?", "The stone is still the same.", "Yes! Living things grow."],
    ["v-snail", 2, "care", "Who *eats* the leaf?", {"stone": "A stone does not eat.", "toy car": "A toy does not eat."}, "Yes! The snail eats. It is living."],
    ["v-car", 2, "open", "Push the car. Does it *move* by itself?", "Push it with the tab.", "Yes! You pushed it. It is not living."],
    ["v-tag-two", 2, "tag", "Hang up *living* and *not living*.", {"living": "It eats and grows.", "not living": "It does not eat or grow."}, "Yes! You know why."],
    ["v-still", 2, "tap", "They are both still. Which one is *living*?", "Wait and watch. Who comes out?", "Yes! It was only resting."],
    ["v-sort", 2, "sort", "Is it *living*?", {"plant": "It grows.", "snail": "It eats and grows.", "stone": "It does not grow.", "toy car": "It moves when you push it."}, "Yes! Living things grow."],
    ["v-oak", 3, "turn", "No leaves! Is the oak *living*? Turn the wheel.", "Keep turning and watch the branches.", "Yes! New leaves grow. It is living."],
    ["v-robins", 3, "care", "Which *robin* eats the berry?", {"tin robin": "It is made of tin.", "plastic bird": "It is a toy with wheels."}, "Yes! This robin is living."],
    ["v-tag-robins", 3, "tag", "Hang up *living* and *not living*.", {"living": "It eats and grows.", "not living": "It has a key. It is a toy."}, "Yes! One is living. One is a toy."],
    ["v-garden", 3, "tap", "Find something *not living* in the garden.", {"snail": "The snail eats and grows.", "sunflower": "The sunflower grows."}, "Yes! The can is not living."],
    ["v-sort-big", 3, "sort", "Is it *living*?", {"living": "It grows.", "not living": "It does not eat or grow."}, "Yes! You sorted them all."]
  ];
  const {piece:p,tag,put,names,tap,open,handle,free,show,name,give,register}=Book;
  const {plant:a,sort}=Field;
  const {motion,wait}=Garden;
  const pots='@pots',seed=[237,396,64],stone=[658,396,91];
  const bare=[p('seed',seed),p('stone',stone)];
  const plant=[p('root',[237,441,89,90]),...bare,p('seedling',[237,306,234,184])];
  const words={living:tag(241,265,203,104),'not living':tag(661,394,690,172)};
  const seedPot=[238,364,163,106],stonePot=[657,364,163,106];
  async function pour(b,x){
    b.clearSpots();
    await b.water({x,top:357,to:442,async soak(){
      const wet=b.add('wet'+x,[x,360,140,34],'wet');
      await motion(wet,[{scale:'.1'},{scale:'1'}],1500);
    }});
  }
  async function both(b){
    await pour(b,238);await pour(b,656);
  }
  async function grow(b){
    b.clearSpots();
    await b.grow('root',plant[0].at,{from:'top',ms:1510});
    const stem=b.add('shoot',[238,327,91,153]);
    stem.style.transformOrigin='bottom';
    await motion(stem,[{scale:'.3 .04',rotate:'-19deg'},{scale:'.83 .6',rotate:'4deg'},{scale:'1',rotate:'0deg'}],1670);
    await leaves(b);
  }
  async function leaves(b){
    const el=b.add('seedling',plant[3].at);
    el.style.transformOrigin='bottom';
    await Promise.all([
      motion(el,[{scale:'.03 .65'},{scale:'.17 1.04'},{scale:'.81 .98',rotate:'-3deg'},{scale:'1.04 1'},{scale:'1'}],2170),
      motion(b.world.get('shoot'),[{scale:'1'},{scale:'.5 .9'},{opacity:0}],1100).then(()=>b.world.remove('shoot'))
    ]);
  }
  async function drink(b){await pour(b,238);await b.days(2.65);await grow(b);}
  const garden={view:'garden',painting:'garden'};
  const gift=put([],{seed:'seed',stone:'stone'},{seed:{at:seedPot,shape:'part',art:'seed'},stone:{at:stonePot,shape:'part',art:'stone'}},[],{land:(b,id)=>b.add(id,id==='seed'?seed:stone)});
  const water=put(bare,{can:'both'},{both:[446,357,593,112]},[],{async land(b){
    await both(b);await b.days(2.35);await grow(b);
  }});
  const still=[p('shell',[274,324,220],'tucked'),p('stone',[651,326,236])];
  const toys=[p('snail',[222,340,245]),a('car',[675,341,233])];
  const bins={alive:'living',other:'not living'},signs=['seedling','stone'];
  async function live(b,id,s){
    const at=b.seat(s);
    if(s.id==='other'){b.add(id,at);return;}
    if(id==='snail')return Actors.snail.arrive(b,at);
    if(id==='@oakBare'){
      const oak=b.add(id,at);
      await wait(430);await b.grow('leaves',at,{art:'@oakNew'});oak.remove();return;
    }
    if(id==='seedling'||id==='@daisy')return b.grow(id,at);
    const el=b.add(id,at);
    if(Actors[id]?.rest && id!=='robin')await Actors[id].rest(el);
    else await motion(el,[{translate:'0 0'},{translate:'6% -27%',rotate:'-4deg'},{translate:'11% 0',rotate:'3deg'},{translate:'0 0'}],1100);
  }
  const things=['robin','@oakBare','@daisy','ladybird','frog','@tin','can','@pot','stone','@car'];
  function deal(i){
    const group=[0,2,5,8].map(pos=>things[5*Math.floor(pos/5)+(pos+i)%5]);
    const put=Object.fromEntries(group.map((id,j)=>[id,j<2?'alive':'other']));
    const clues=Object.fromEntries(group.map((id,j)=>[id,j<2?lines.at(-1)[4].living:lines.at(-1)[4]['not living']]));
    return sort(put,bins,signs,live,{...garden,clues});
  }
  const car=open([a('car',[687,375,242])],{car:handle('tab',[712,425],[247,425],{travel:0,
    paint(b,n){
      const el=b.world.get('car');el.style.translate=(-190*n)+'% '+(-Math.abs(Math.sin(n*15))*2)+'%';
      el.style.rotate=(Math.sin(n*12)*2)+'deg';
    }
  })},garden);
  const birds=[a('tin',[156,305,219]),p('robin',[475,315,268]),a('plastic',[761,308,225])];
  const big=deal(0);
  register('living-or-not',lines,{
    painting:pots,words:['living','not living'],days:true,water:true,
    art:['shoot','snail',...things,...Year.art('oak')],
    demoDrop:{can:both},
    show:show(4,'garden',[],async(o,b)=>{
      await o.say('A seed here. A stone here.');
      await give(o,b,'seed',seed);await give(o,b,'stone',stone);o.bead();
      await give(o,b,'can',seedPot,'I give *both* water.');
      await o.say('The days go by.');for(let i=0;i<3;i++)await b.days(2.6);o.bead();
      await grow(b);await o.say('The plant *grew*.');
      await name(o,b,'living',words.living,'It is *living*.');o.bead();
      await o.wait(2000);await o.say('The stone did not grow.');
      await name(o,b,'not living',words['not living'],'It is *not living*.',true);o.bead();
    },pots),
    yours:[free('Put the *seed* and the *stone* in.',gift),free('Give *both* water.',water),free('Hang up the word *living*.',names(plant,{living:words.living},['living'],[],{win:b=>Field.wind(b.world.get('seedling'))}))]
  },{
    'v-tag-not':names(plant,words,['not living']),
    'v-water':put(bare,{can:'seed'},{seed:seedPot,stone:stonePot},[],{land:drink}),
    'v-tag-living':names(plant,words,['living']),
    'v-next':put([bare[1],plant[0]],{seedling:'plant'},{plant:plant[3].at},['seed','stone'],{land:Field.grow}),
    'v-grew':tap(plant,'plant',{plant:plant[3].at,stone:stonePot}),
    'v-snail':put([p('snail',[468,323,237]),p('stone',[160,327,200]),a('car',[748,330,208])],{leaf:'snail'},{snail:[392,355,141],stone:[155,332,152],car:[737,335,135]},[],{...garden,byPlace:{stone:lines[5][4].stone,car:lines[5][4]['toy car']},async land(b){
      b.add('food',[371,362,96],'leaf');await Actors.eat(b,'snail','food');
    }}),
    'v-car':car,
    'v-tag-two':names(toys,{living:tag(216,356,202,117),'not living':tag(644,352,685,139)},undefined,[],garden),
    'v-still':tap(still,'shell',{shell:still[0].at,stone:still[1].at},{...garden,before:()=>wait(2000),win(b){
      b.clearSpots();b.world.remove('shell');return Actors.snail.arrive(b,[256,327,271]);
    }}),
    'v-sort':sort({seedling:'alive',snail:'alive',stone:'other','@car':'other'},bins,signs,live,garden),
    'v-oak':{...Year.year({start:2,until:3}),...garden},
    'v-robins':put(birds,{berry:'robin'},{tin:[141,327,131],robin:[376,275,118],plastic:[713,310,123]},[],{...garden,byPlace:{tin:lines[11][4]['tin robin'],plastic:lines[11][4]['plastic bird']},async land(b){
      b.add('berry',[378,281,57]);await Actors.eat(b,'robin','berry');
    }}),
    'v-tag-robins':names([a('tin',[243,322,254]),p('robin',[647,322,284])],{living:tag(663,316,651,108),'not living':tag(253,314,224,118)},undefined,[],garden),
    'v-garden':tap([p('can',[716,393,135]),p('snail',[335,395,91]),p('sunflower',[225,278,189,227])],'can',{can:[716,393,135],snail:[336,395,101],sunflower:[219,264,178,201]},garden),
    'v-sort-big':{...big,deal}
  });
})();
