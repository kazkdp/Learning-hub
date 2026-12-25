(() => {
  const lines = [
    ["an-food",1,"care","The cat needs to *eat*. Help it.","A ball is for playing.","Yes! The cat needs food."],
    ["an-tag-food",1,"tag","Hang up the word *food*.","The cat eats it.","Yes! That is food."],
    ["an-water",1,"care","What does the cat *drink*?","Milk can make a cat ill.","Yes! The cat needs water."],
    ["an-tag-water",1,"tag","Hang up the word *water*.","The cat drinks it.","Yes! That is water."],
    ["an-feather",1,"put","Is the cat *breathing*? Hold up the feather.","It breathes with its nose.","Yes! The air moves the feather."],
    ["an-tag-air",1,"tag","Hang up the word *air*.","You can't see it. It moves the feather.","Yes! The cat breathes air."],
    ["an-robin",2,"care","The bird bath is *empty*. Help the robin.","The Sun dries the water up.","Yes! The robin needs water."],
    ["an-need",2,"sort","Does an animal *need* it?",{"catFood":"It must eat.","@jug":"It must drink.","@toyBall":"It can live without it.","@car":"It can live without it."},"Yes! Food and water."],
    ["an-fish",2,"tap","Where does the *fish* breathe?","Look for the part that opens and shuts.","Yes! Its gills."],
    ["an-missing",2,"care","What does the *rabbit* need here?","It has grass. Look at its bowl.","Yes! It needed water."],
    ["an-plants",2,"sort","Does it *eat*, or use light?",{"rabbit":"It is an animal.","robin":"It is an animal.","vine":"It is a plant. It has no mouth.","sunflower":"It is a plant. It has no mouth."},"Yes! Animals eat. Plants use light."],
    ["an-child",3,"build","Give the child what they *need*.",{"@sandwich":"It goes on the plate.","@jug":"It goes in the glass.","feather":"Open the window."},"Yes! Food, water and air."],
    ["an-all",3,"tap","Which cat has *all* it needs?","Look in both bowls.","Yes! Food and water."],
    ["an-bag",3,"put","We are going for a *walk*. What do you need?","You can walk without a toy car.","Yes! Food and water."],
    ["an-both",3,"sort","Who *needs* it?",{"@jug":"Every animal needs it.","feather":"Every animal needs it.","catFood":"It is made for cats.","@sandwich":"It is made for people."},"Yes! All animals need water and air."],
    ["an-tag-all",3,"tag","Hang up all three *words*.",{"food":"You eat it.","water":"You drink it.","air":"You breathe it."},"Yes! You know what animals need."]
  ];
  const {piece:p,tag,names,put,tap,show,free,register,name}=Book;
  const {wait,motion,box}=Garden;
  const mat=p('mat',[451,441,940,345],'@doorstep',{objectFit:'fill'});
  const awake=p('cat',[570,223,400,348]);
  const curled=p('sleep',[556,253,406,315],'@curledCat');
  const food=p('meal',[271,433,222,132],'catFood');
  const dish=p('red',[271,438,181,112],'@foodDish');
  const water=p('drink',[566,438,181,112],'@waterBowl');
  const empty=p('blue',water.at,'@waterDish');
  const quill=p('plume',[225,130,150,154],'feather',{transformOrigin:'3% 97%',rotate:'70deg'});
  const filled=[mat,awake,food,water],sleeping=[mat,curled,food,water],breathing=[...sleeping,quill];
  const tags={food:tag(266,424,162,539),water:tag(578,420,701,539),air:tag(334,284,178,132)};
  const nose=[289,301,164,144];
  const demo=(n,s,act,bg='@lawn')=>show(n,'garden',s,act,bg);

  // The quill stays in the same hand throughout. On exhaling the flank
  // falls first, then the tip curves away. It springs back on the inhale.
  async function breathe(b){
    b.clearSpots();
    const el=b.world.get('sleep'),feather=b.world.get('plume')||b.add('plume',quill.at,'feather');
    Object.assign(feather.style,quill.style);
    const side=Actors.joint(el,'38% 0,100% 0,100% 76%,43% 76%,36% 54%','57% 75%');
    const frames=[0,.12,.53,.9,1,.92,.65,.21,0];
    for(let i=0;i<2;i++){
      await Promise.all([
        motion(side,frames.map(t=>({scale:(1+t*.02)+' '+(1+t*.117)})),3260),
        motion(feather,[0,.05,.15,.12,0,.18,.72,1,0].map((t,j)=>({
          rotate:(70+30*t-frames[j]*2)+'deg',transform:'skewX('+t*9+'deg)'
        })),3260)
      ]);
    }
    side.remove();
  }
  async function wake(b,leave=false){
    const sleep=b.world.get('sleep');
    const stretch=b.add('stretch',[551,277,504,291],'walkingCat');
    stretch.style.transformOrigin='50% 100%';
    if(sleep){
      delete sleep.dataset.sign;
      await Promise.all([motion(sleep,[{opacity:1},{opacity:0}],610),
        motion(stretch,[{opacity:0,scale:'.8 .9'},{opacity:1,scale:'1'}],610)]);
      sleep.remove();
    }
    await motion(stretch,[{scale:'1'},{scale:'1.18 .75',rotate:'-5deg'},{scale:'1.17 .76',rotate:'-5deg'},{scale:'1'}],1630);
    if(leave){
      b.world.remove('plume');
      const steps=Array.from({length:17},(_,i)=>({translate:-5*i+'% '+(-3.6*i-(i%2)*2)+'%',scale:String(1-i*.034)}));
      await motion(stretch,steps,2720);Object.assign(stretch.style,steps.at(-1));
    }else{
      stretch.remove();b.add('cat',awake.at,'cat');
      const feather=b.world.get('plume');box(feather,[288,222,133,137]);feather.style.rotate='0deg';
    }
  }
  async function ripples(b,x,y,w){
    for(let i=0;i<3;i++){
      const r=b.add('ripple',[x,y,w,w*.2],'@paperRing');
      r.style.filter='grayscale(1) brightness(2)';
      await motion(r,[{scale:'.2',opacity:0},{scale:'.56',opacity:.84},{scale:'1',opacity:0}],423);
      r.remove();
    }
  }
  // Lower the head from the neck, keeping the front paws behind the bowl.
  async function taste(b,drink){
    const cat=b.world.get('cat');if(!cat)return;
    const x=drink?567:270;
    const walking=b.add('lean',[x+136,316,403,233],'walkingCat');
    b.world.get('meal').before(walking);
    await Promise.all([motion(cat,[{opacity:1},{opacity:0}],530),
      motion(walking,[{translate:'-12% -10%',opacity:0},{translate:'0 0',opacity:1}],530)]);
    cat.style.visibility='hidden';
    const head=Actors.joint(walking,'0 0,32% 0,31% 30%,20% 58%,0 59%','26% 36%');
    walking.style.clipPath='polygon(0 58%,19% 57%,31% 29%,32% 0,100% 0,100% 100%,0 100%)';
    const bow=angle=>({rotate:angle+'deg',translate:'0 '+(-angle*.16)+'%'});
    await motion(head,[bow(0),bow(-63)],720);
    const dips=drink?[-63,-66,-61,-66,-61,-66,-61,-66,-63]:[-63,-51,-63,-52,-63];
    await Promise.all([motion(head,dips.map(bow),1360),drink?ripples(b,x,409,115):wait(1300)]);
    await motion(head,[bow(-63),bow(0)],540);head.remove();walking.remove();cat.style.visibility='';
  }
  async function feed(b){
    const el=b.add('meal',food.at,food.art);
    await motion(el,[{clipPath:'inset(52% 0 0)'},{clipPath:'inset(0)'}],550);
    b.world.remove('red');await taste(b,false);
  }
  async function pour(b,x=566,y=409,can=false){
    const jug=b.add('pour',[x+85,y-162,175,166],can?'can':'@jug');
    jug.style.transformOrigin='5% 20%';
    await motion(jug,[{translate:'25% -10%'},{rotate:'-44deg'}],630);jug.style.rotate='-44deg';
    const stream=Promise.all(Array.from({length:15},async(_,i)=>{
      await wait(i*63);const d=b.add('water'+i,[x+4,y-118,11,24],'drop');
      await motion(d,[{translate:'0 0'},{translate:'-22% 208%'},{translate:'-46% 469%',scale:'1.7 .47'}],414);d.remove();
    }));
    await wait(380);
    const fill=can?b.add('pool',[x,y+42,332,205],'@waterBowl'):b.add('drink',[x,y+29,181,112],water.art);
    if(can)fill.style.clipPath='ellipse(33% 11% at 50% 29%)';
    await Promise.all([stream,motion(fill,[{opacity:0},{opacity:1}],875)]);
    await motion(jug,[{rotate:'-44deg'},{rotate:'0deg'}],530);jug.remove();
    if(can){await ripples(b,x,y,177);return;}
    b.world.remove('blue');await taste(b,true);
  }
  const fillFood=put([mat,awake,dish,water],{catFood:'bowl'},{bowl:dish.at},['@toyBall'],{land:feed});
  const fillWater=put([mat,awake,food,empty],{'@jug':'bowl'},{bowl:water.at},[],{land:b=>pour(b)});
  const hold=put(sleeping,{feather:'nose'},{nose},[],{land:breathe});
  const bath=p('bath',[454,351,347,319],'@birdBath');
  const fish=p('fish',[445,316,598,308],'goldfish');
  // Only the pond's water, close up, so the whole fish is in it.
  const pool=p('pool',[-260,-150,2400,1600],'pond',{objectFit:'fill'});
  const kid=p('child',[199,301,268,370]);
  const windowFrame=p('window',[654,142,301,216],'@lawn',{objectFit:'cover',border:'7px solid #a76d37',boxShadow:'0 3px 6px #5230194a'});
  const plate=p('plate',[417,432,219,164],'@plate');
  const glass=p('glass',[701,394,117,157],'@milkGlass',{filter:'hue-rotate(155deg) saturate(2)',opacity:.63});
  const child=put([mat,kid,windowFrame,plate,glass],{'@sandwich':'plate','@jug':'glass',feather:'window'},
    {plate:plate.at,glass:glass.at,window:windowFrame.at},[],{land:async(b,item)=>{
      if(item==='@sandwich')return Field.light(b.add('snack',[413,425,137,104],item));
      if(item==='@jug'){
        const drink=b.add('water',[701,414,91,109],'drop');
        Object.assign(drink.style,{clipPath:'polygon(0 0,100% 0,87% 100%,13% 100%)',objectFit:'cover',opacity:.7});
        await motion(drink,[{scale:'1 .1',translate:'0 45%'},{scale:'1'}],850);
      }else{
        const pane=b.world.get('window');delete pane.dataset.sign;pane.style.transformOrigin='left';
        pane.style.transform='perspective(500px) rotateY(-71deg)';
        await motion(pane,[{transform:'perspective(500px) rotateY(0deg)'},{transform:pane.style.transform}],980);
      }
    }});
  const choices=[],cats={};
  // Three little picture cards, with the incomplete settings replenished
  // together as soon as the child answers.
  [153,450,747].forEach((x,i)=>{
    choices.push(p('mat'+i,[x,399,291,167],'@doorstep',{objectFit:'fill'}),
      p('cat'+i,[x+21,272,222,194],'cat'));
    choices.push(p('meal'+i,[x-60,410,116,70],i===2?dish.art:food.art),
      p('drink'+i,[x+59,410,103,64],i===0?empty.art:water.art));
    cats['cat'+i]=[x,312,275,306];
  });
  const bag=p('bag',[422,350,372,456],'@schoolBag');
  async function pack(b,item){
    // Down behind the front pocket, with the top still showing.
    const el=b.add('packed'+item,[item==='@bottle'?355:440,220,120,150],item);
    const front=b.world.get('front')||b.add('front',bag.at,bag.art);
    front.style.clipPath='polygon(0 46%,9% 51%,25% 56%,40% 57%,56% 55%,70% 50%,100% 46%,100% 100%,0 100%)';
    front.before(el);
    await motion(el,[{translate:'0 -89%'},{translate:'0 22%'}],880);
    el.style.translate='0 22%';
  }
  const bathWater={clipPath:'ellipse(33% 11% at 50% 29%)'};
  register('animal-needs',lines,{
    painting:'@lawn',words:['food','water','air'],
    art:['@doorstep','@waterDish','@waterBowl','@foodDish','@jug','@curledCat','cat','catFood','walkingCat','feather'],
    drop:{catFood:feed,'@jug':b=>pour(b),feather:breathe},
    show:demo(4,[mat,awake,dish,empty],async(o,b)=>{
      async function give(q,item,place){
        b.clearSpots();b.setSpots(q.spots);b.setTray([item]);await o.put(item,place);b.clearSpots();
      }
      await give(fillFood,'catFood','bowl');await name(o,b,'food',tags.food,'The cat needs *food*.');o.bead();
      await give(fillWater,'@jug','bowl');await name(o,b,'water',tags.water,'It needs *water*.');o.bead();
      b.clearSpots();await b.draw(sleeping);
      await Promise.all([give(hold,'feather','nose'),o.say('The feather *moves*.')]);
      await name(o,b,'air',tags.air,'The cat breathes *air*.');o.bead();
      b.clearSpots();b.hang({...tags,air:tag(365,153,175,112)});
      await Promise.all([wake(b),o.say('Every animal needs food, water and *air*.')]);o.bead();await o.wait(890);
    }),
    yours:[free('Give the cat *water*.',fillWater),free('Hold the feather by its *nose*.',hold),
      free('Hang up the word *air*.',names(breathing,{air:tags.air},['air'],[],{win:b=>wake(b,true)}))],
    arrive:{
      2:demo(2,[p('robin',[174,213,170,157]),p('rabbit',[464,256,236,180]),p('pond',[689,469,514,311],'pond',{clipPath:'ellipse(49% 47%)'}),p('goldfish',[684,467,192,99])],async(o,b)=>{
        await o.say('Every animal *breathes*.');o.bead();
        await Promise.all([o.say('A fish breathes *under* water.'),Field.light(b.world.get('goldfish'))]);o.bead();
      }),
      3:demo(1,filled,async(o,b)=>{
        const el=b.add('child',kid.at,'child');
        await Promise.all([motion(el,[{translate:'-105% -16%'},{translate:'0 -14%'},{translate:'0 0'}],1820),o.say('You need food, water and *air* too.')]);o.bead();
      })
    },
    cover(w){
      w.piece('bath',[762,365,100,92],'@birdBath');
      const top=w.piece('bathWater',[762,346,97,60],'@waterBowl');
      Object.assign(top.style,bathWater);
    }
  },{
    'an-food':fillFood,
    'an-tag-food':names(filled,{food:tags.food,water:tags.water},['food']),
    'an-water':{...fillWater,tray:['@jug','@milkGlass']},
    'an-tag-water':names(filled,{food:tags.food,water:tags.water},['water']),
    'an-feather':put(sleeping,{feather:'nose'},{nose,tail:[663,349,180,124]},[],{land:breathe,byPlace:{tail:'It breathes with its nose.'}}),
    'an-tag-air':names(breathing,{air:tags.air,water:tags.water},['air']),
    'an-robin':put([bath,p('robin',[239,161,178,156])],{can:'bath'},{bath:[451,227,308,124]},['sun'],{land:b=>pour(b,454,227,true)}),
    'an-need':Board.signs({catFood:'0','@jug':'0','@toyBall':'1','@car':'1'},['needs it','for fun']),
    'an-fish':tap([pool,fish],'gills',{gills:[624,307,114,125],tail:[213,304,144,178],fin:[453,202,138,94]},{painting:'pond',win:b=>Field.light(b.world.get('fish'))}),
    'an-missing':put([p('rabbit',[365,278,369,284]),p('grass',[205,423,163,126]),empty],
      {'@jug':'bowl'},{bowl:water.at},['grass'],{land:b=>pour(b)}),
    'an-plants':Board.signs({rabbit:'0',robin:'0',vine:'1',sunflower:'1'},['eats food','uses light']),
    'an-child':child,
    'an-all':tap(choices,'cat1',cats,{win:async b=>{
      await Promise.all([b.add('freshWater',[212,410,103,64],water.art),b.add('freshFood',[687,410,129,77],food.art)]
        .map(el=>motion(el,[{scale:'.77'},{scale:'1'}],590)));
    }}),
    'an-bag':put([bag],{'@bottle':'bag','@sandwich':'bag'},{bag:[397,247,276,171]},['@car'],{land:pack,spots:{bag:{shape:'ring',at:[397,247,276,171],holds:2}}}),
    'an-both':Board.signs({'@jug':'0',feather:'0',catFood:'1','@sandwich':'2'},['cat and child','only the cat','only the child']),
    'an-tag-all':names(breathing,tags)
  });
})();
