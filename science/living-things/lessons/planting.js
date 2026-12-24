(() => {
  const lines = [
    ["g-tag-lavender", 1, "tag", "Hang up the word *lavender*.", "It has lots of tiny purple flowers.", "Yes! That is lavender."],
    ["g-open", 1, "open", "Look for the *plants*. Open the doors.", "Pull the tab.", "Yes! They grow in the greenhouse."],
    ["g-plant", 1, "put", "*Plant* the lavender. Where does it go?", "Its roots grow in the soil.", "Yes! Its roots are in the soil."],
    ["g-water", 1, "care", "You planted it. What does it *need* now?", "A stone does not help it.", "Yes! It needs water."],
    ["g-tag-house", 1, "tag", "Hang up the word *greenhouse*.", "It is made of glass.", "Yes! That is the greenhouse."],
    ["g-tag-rose", 2, "tag", "Hang up the word *rose*.", "It has thorns.", "Yes! That is the rose."],
    ["g-stem", 2, "put", "Which stem is from the *rose*?", {"sunflower stem": "This one is smooth.", "lavender stem": "Those are thin, with purple flowers."}, "Yes! The rose has thorns."],
    ["g-order", 2, "order", "How do we *plant* it? Put them in order.", "First make a hole. Then the plant.", "Yes! Hole, plant, water."],
    ["g-dry", 2, "care", "The rose hangs its head. What does it *need*?", {"Sun": "The Sun is out. Look at the soil.", "stone": "A stone does not help it."}, "Yes! Now it stands up."],
    ["g-find", 2, "open", "Find the *rose*. Look inside.", "Pull a tab and look.", "Yes! There is the rose."],
    ["g-wild", 3, "tap", "We did not plant this one. Which one grew by *itself*?", {"lavender": "We planted the lavender.", "rose": "We planted the rose."}, "Yes! Its seed flew here."],
    ["g-how", 3, "put", "How did the *dandelion* get here?", {"can": "Nobody planted it.", "pot": "It did not come in a pot."}, "Yes! Its seed flew here."],
    ["g-sort", 3, "sort", "Who *planted* it?", {"lavender": "You planted it.", "rose": "It came from the greenhouse.", "dandelion": "Its seed flew here.", "daisy": "It grows in the grass."}, "Yes! People plant some. Some just grow."],
    ["g-two", 3, "build", "Plant the flower bed. Put *both* in.", "A stone does not grow.", "Yes! What a good garden."],
    ["g-tag-all", 3, "tag", "Hang up both *names*.", {"rose": "It has thorns.", "lavender": "It has tiny purple flowers."}, "Yes! Rose and lavender."]
  ];
  const {piece:p,tag,put,names,tap,order,open,handle,free,show,name,give,register}=Book;
  const {plant:a,sort,light,wind}=Field;
  const {motion}=Garden;
  const house={painting:'@house'},bed={view:'flowerBed',painting:'garden'};
  const lavender=tag(302,298,151,112),rose=tag(604,307,726,136),greenhouse=tag(453,114,678,60);
  const pots=[a('lavender',[298,323,209,258]),a('sunflower',[609,311,184,280])];
  const doors=[a('leftDoor',[301,329,177,306],'door'),a('rightDoor',[602,329,177,306],'door')];
  const slide=handle('doors',[478,354],[682,354],{layers:['leftDoor','rightDoor'],travel:1.16*100,after:b=>light(b.world.get('lavender')||b.world.get('rose'))});
  const enter=open([...pots,...doors],{greenhouse:slide},house);
  const soil=[456,472,168,55],hole=a('hole',soil);
  const rooted=(key,x=456,r=0)=>a(key,[x,405,258,331],key+'Root',{clipPath:'inset(0 0 29%)',transformOrigin:'50% 70%',rotate:r+'deg'});
  async function plant(b,id,s){
    const x=s.at[0],art=id.replace('@','').replace('Root','');
    const el=b.add(art,[x,405,258,331],'@'+art+'Root');
    el.style.clipPath='inset(0 0 29%)';
    await motion(el,[{translate:'0 -48%',rotate:'-9deg',clipPath:'inset(0)'},{translate:'0 -10%',rotate:'1deg',clipPath:'inset(0)'},{translate:'0 0',rotate:'0deg',clipPath:'inset(0 0 29%)'}],1030);
    b.crumbs(x,467);
    const pit=b.world.get('hole')||b.world.get('hole'+x);
    if(pit){
      await motion(pit,[{scale:'1'},{scale:'0 1'}],490);
      pit.remove();
    }
  }
  async function water(b){
    b.clearSpots();
    const el=b.world.get('lavender')||b.world.get('rose');
    await b.water({x:490,top:464,to:505,async soak(){
      const soil=b.add('wet',[467,476,167,42]);
      await motion(soil,[{scale:'0'},{scale:'1'}],1300);
    }});
    el.style.rotate='0deg';
    await motion(el,[{rotate:'20deg',scale:'1 .82'},{rotate:'-5deg',scale:'1 1.03'},{rotate:'0deg',scale:'1'}],1450);
  }
  const plantIt=put([hole],{'@lavenderRoot':'soil'},{soil},[],{...bed,land:plant});
  const waterIt=put([rooted('lavender',456,20)],{can:'soil'},{soil},[],{...bed,land:water});
  const red=[pots[0],a('rose',[605,319,228,260])];
  const gift=free('Choose one for *your* garden.',put([286,461,632].map(x=>a('hole'+x,[x,471,134,54],'hole')),{'@lavenderRoot':'*','@roseRoot':'*','@sunflowerRoot':'*'},[[286,471,134,54],[461,471,134,54],[632,471,134,54]],[],{...bed,chooseOne:true,land:plant}));
  register('garden-flowers',lines,{
    ...house,words:['greenhouse','lavender'],later:{2:['rose']},known:['dandelion','daisy','sunflower'],gift,water:true,
    art:['bee','drink','@sunflowerRoot','@dandelion'],demoDrop:{'@lavenderRoot':(b,s)=>plant(b,'@lavenderRoot',s),can:water},
    cards:{hole:[['@hole',50,67,84]],inSoil:[['@hole',50,77,62],['@lavenderRoot',50,46,79]],watered:[['@lavenderRoot',50,50,86],['can',79,47,38],['wet',50,83,66]]},
    show:show(4,'garden',enter.scene,async(o,b)=>{
      b.handles(enter.open);await o.say('I open the *greenhouse*.');await o.open('greenhouse');
      await name(o,b,'greenhouse',greenhouse,'People grow plants in here.');o.bead();
      await Actors.bee.arrive(b,[356,223,66],'lavender');
      await name(o,b,'lavender',lavender,'This is *lavender*.');o.bead();
      await b.scene('flowerBed','garden',[hole]);
      await give(o,b,'@lavenderRoot',soil,'I *plant* it in the garden.');o.bead();
      await give(o,b,'can',soil,'I give it *water*.');o.bead();
    },'@house'),
    arrive:{2:show(1,'garden',red,async(o,b)=>{
      await Promise.all([o.say('This is a *rose*. It has sharp thorns.'),(async()=>{for(const y of [361,322,290])await Field.spotlight(b,[598,y,51]);})()]);o.bead();
    },'@house')},
    yours:[free('Open the *greenhouse*.',enter),free('Hang up its name: *lavender*.',names(pots,{lavender})),free('*Plant* the lavender.',plantIt),free('Give it *water*.',{...waterIt,win:b=>b.say('You *planted* it.')})]
  },{
    'g-tag-lavender':names(pots,{lavender,sunflower:rose},['lavender']),
    'g-open':enter,'g-plant':{...plantIt,spots:{...plantIt.spots,wall:{at:[290,355,186,93]}}},
    'g-water':{...waterIt,tray:['can','stone']},
    'g-tag-house':names([a('tree',[140,380,222],'appleTree')],{greenhouse,tree:tag(136,362,176,175)},['greenhouse']),
    'g-tag-rose':names(red,{rose,lavender},['rose']),
    'g-stem':put([a('rose',[445,342,387,484],'roseRoot',{clipPath:'inset(0 0 63%)'})],{'@roseStem':'stem'},{stem:[445,388,158,256]},['@sunflowerStem','@lavenderStem']),
    'g-order':order('hole','inSoil','watered'),
    'g-dry':put([rooted('rose',456,22),p('sun',[657,97,125]),p('dry',[474,475,164,42])],{can:'soil'},{soil},['sun','stone'],{...bed,land:water}),
    'g-find':open([red[1],...doors,a('pot',[159,463,151],'pot',{rotate:'180deg'}),a('grass',[764,462,162],'tuft2')],{greenhouse:slide,pot:handle('swing',[150,473],[74,359],{required:false}),grass:handle('swing',[769,495],[659,355],{required:false})},house),
    'g-wild':tap([rooted('lavender',298),rooted('rose',625)],'dandelion',{dandelion:[460,424,128],lavender:[291,359,173,265],rose:[625,359,173,265]},{...bed,async before(b){
      const seed=b.add('seed',[461,461,78],'@parachute');await motion(seed,[{translate:'-420% -380%',rotate:'-20deg'},{translate:'-117% -310%',rotate:'52deg'},{translate:'0 0'}],1980);seed.remove();await b.grow('dandelion',[459,404,126],{art:'@dandelion'});
    }}),
    'g-how':put([a('dandelion',[467,332,292])],{'@parachute':'dandelion'},{dandelion:[446,375,163]},['can','@pot'],bed),
    'g-sort':sort({'@lavender':'people','@rose':'people','@dandelion':'wild','@daisy':'wild'},{people:'people',wild:'by itself'},['@gardener','@flyingSeed'],Field.grow,bed),
    'g-two':put([305,581].map(x=>a('hole'+x,[x,473,163,54],'hole')),{'@lavenderRoot':'*','@roseRoot':'*'},{one:[305,473,163,54],two:[581,473,163,54]},['stone'],{...bed,land:plant}),
    'g-tag-all':names(red,{rose,lavender})
  });
})();
