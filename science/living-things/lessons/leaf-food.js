(() => {
  const lines = [
    ["lf-sun",1,"care","The leaf has water and air. What is *missing*?","The Moon's light is too weak.","Yes! It needs sunlight."],
    ["lf-tag-light",1,"tag","Hang up the word *sunlight*.","It comes down from the Sun.","Yes! That is sunlight."],
    ["lf-holes",1,"open","Where does the *air* go in?","Look closely under the leaf.","Yes! Through tiny holes."],
    ["lf-tag-sugar",1,"tag","Hang up the word *sugar*.","The leaf makes it. It is food.","Yes! The leaf makes sugar."],
    ["lf-three",1,"build","Give the leaf all *three* things.",{"@lightBands":"It shines on the top of the leaf.","drop":"It comes up the stem.","@bubble":"It goes in under the leaf."},"Yes! Now it makes sugar."],
    ["lf-carrot",2,"open","Where does the carrot *keep* its food?","Look under the soil.","Yes! In its big root."],
    ["lf-way",2,"order","Which way does the *sugar* go?","The leaf makes it first.","Yes! From the leaf, down to the root."],
    ["lf-dark",2,"tap","Which plant can't make *food* here?","It stands in the sunlight.","Yes! It is too dark there."],
    ["lf-who",2,"sort","*Who* makes its own food?",{"@oak":"It is a plant. It has leaves.","grass":"It is a plant. It has leaves.","snail":"It is an animal. It eats leaves.","child":"People have to eat."},"Yes! Plants make their own food."],
    ["lf-where",2,"put","Where is the plant's *food* made?",{"soil":"Soil gives water, not food."},"Yes! In the leaf."],
    ["lf-cactus",3,"tap","Which part of the cactus makes *food*?",{"spines":"They are dry and sharp.","roots":"It is dark down there."},"Yes! The green stem."],
    ["lf-green",3,"sort","Can this part make *food*?",{"@beanVeins":"It is green.","@cactus":"It is green.","@carrotCut":"It isn't green.","@veinedPetal":"It isn't green."},"Yes! The green parts make food."],
    ["lf-light",3,"open","A big leaf is in the way. Let the *light* in.","Swing the big leaf away.","Yes! Now both leaves get light."],
    ["lf-next",3,"next","Sunlight, water, air. What comes *next*?","The flower makes seeds, later.","Yes! The leaf makes sugar."],
    ["lf-tag-all",3,"tag","Hang up all three *words*.",{"sunlight":"It comes from the Sun.","sugar":"It is the plant's food.","vein":"It is a line in the leaf."},"Yes! You know how a leaf makes food."],
  ];
  const {piece:p,tag,put,names,tap,open,handle,row,show,free,register}=Book;
  const {motion,wait}=Garden;
  const demo=(n,s,act)=>show(n,'garden',s,act,'@lawn');
  const stem=p('stem',[186,504,63,219],'@stemTubes');
  const leaf=p('leaf',[478,286,600,300],'@sideLeaf');
  const door=p('door',[449,296,179,111],'@leafDoor');
  const sun=p('sky',[361,74,104],'sun'),light=p('light',[409,187,309,231],'@lightBands');
  const base=[stem,leaf],closed=[...base,door],bright=[...base,sun,light];
  const grains=[[398,307],[436,285],[476,305],[508,271]].map(([x,y],i)=>p('grain'+i,[x,y,38],'@sugar'));
  const made=[...bright,...grains];
  const sunlight=tag(393,165,159,100),sugar=tag(456,304,656,446),vein=tag(613,222,738,91);
  const tags={sunlight,sugar};
  const path=[[186,590],[186,409],[254,365],[364,328],[514,268],[665,193]];
  const water=b=>Moves.rise(b.world,path).play(1850);
  const lens=handle('lens',[144,200],[494,368],{start:[144,200],radius:104,patches:[{at:[494,368,135],art:'@leafHoles'}]});
  const flap=handle('flap',[446,323],[446,161],{layers:['door'],paint:(b,t)=>{
    const el=b.world.get('door');delete el.dataset.sign;
    el.style.transformOrigin='top';el.style.transform='perspective(900px) rotateX('+93*t+'deg)';
  }});
  async function air(b){
    for(let i=0;i<3;i++){
      const el=b.add('air'+i,[479+i*24,463,34],'@bubble');
      await motion(el,[{translate:'0 180%',opacity:0},{translate:'-22% 0',opacity:1},{translate:'0 -240%',opacity:0}],620);
      el.remove();
    }
  }
  async function shine(b){
    b.add('sky',sun.at,sun.art);
    const rays=b.add('light',light.at,light.art);rays.style.transformOrigin='top';
    const el=b.world.get('leaf');delete el.dataset.sign;
    await Promise.all([motion(rays,[{scale:'1 0'},{scale:'1 1'}],900),motion(el,[{filter:'none'},{filter:'sepia(.2) brightness(1.17)'}],900)]);
    el.style.filter='sepia(.2) brightness(1.17)';
  }
  async function make(b){
    const parts=['sun','drop','@bubble'].map((key,i)=>b.add('part'+i,[450,295,43],key));
    await Promise.all(parts.map((el,i)=>motion(el,Array.from({length:17},(_,j)=>{
      const a=Math.PI*(i*2/3+j/8),r=108*Math.min(1,(16-j)/5);
      return {translate:r*Math.cos(a)+'% '+r*Math.sin(a)+'%',opacity:j===16?0:1};
    }),1560)));
    parts.forEach(el=>el.remove());
    for(const part of grains)await b.grow(part.id,part.at,{art:part.art,ms:310});
  }
  async function down(b){
    const route=Moves.rise(b.world,[[441,301],...path.slice(0,4).reverse()],{grain:true,colour:'#fff5ca'});
    for(const part of grains.slice(0,3))b.world.get(part.id)?.remove();
    await route.play(2040);
    const el=b.add('new',[186,369,153,161],'@beanVeins');
    el.style.transformOrigin='50% 96%';el.style.rotate='-52deg';
    await motion(el,[{scale:'0'},{scale:'1.04'},{scale:'1'}],950);
  }
  async function reveal(o,b,id,h){
    b.clearSpots();b.setTray([]);b.handles({[id]:h});await o.open(id);b.clearSpots();
  }
  const placeSun=put(closed,{sun:'sky'},{sky:sun.at},[],{land:shine});
  const carrot=[p('earth',[450,456,934,307],'@soil',{objectFit:'fill'}),p('carrot',[450,305,415,550],'@carrot')];
  const keep=b=>Moves.rise(b.world,[[376,174],[432,243],[451,291],[451,462]],{grain:true,colour:'#fff0ca'}).play(1600);
  const cactus=[p('earth',[450,509,943,233],'@soil',{objectFit:'fill'}),p('roots',[450,473,412,154],'@cactusRoots'),
    p('cactus',[450,224,322,387],'@cactus'),p('sky',[730,108,129],'sun')];
  const bean=x=>[p('b'+x,[x,x===151?408:216,130,112],'seedling'),p('p'+x,[x,x===151?491:299,106,98],'@pot')];
  const sill=[...bean(151),...bean(443),p('door',[151,423,289,222],'@door',{objectFit:'fill',opacity:.25,filter:'brightness(.12)'})];
  const openCupboard=async b=>{
    b.clearSpots();const el=b.world.get('door');delete el.dataset.sign;
    el.style.transformOrigin='left';await motion(el,[{transform:'rotateY(0deg)'},{transform:'rotateY(90deg)'}],720);el.remove();
    await Field.light(b.world.get('b151'));b.world.get('b151').style.filter='brightness(1.18)';
  };
  const soil=p('soil',[450,529,950,165],'@soil',{objectFit:'fill'});
  const food=[soil,p('roots',[181,530,152,122],'root'),p('stem',[186,439,26,91],'@stemTubes'),leaf];
  const shade=p('shade',[477,237,467,405],'@beanVeins',{rotate:'32deg'});
  const swing=handle('swing',[553,204],[227,204],{layers:['shade'],paint:(b,t)=>{
    const el=b.world.get('shade');delete el.dataset.sign;
    el.style.transformOrigin='50% 93%';el.style.left='-2%';el.style.rotate=(32-49*t)+'deg';
  }});
  register('leaf-food',lines,{
    painting:'@lawn',words:['sunlight','sugar'],known:['vein'],
    art:['@leafHoles','@lightBands','@bubble','@sugar','drop','@sideLeaf','@leafDoor','@beanVeins'],
    drop:{sun:shine},
    show:demo(4,closed,async(o,b)=>{
      b.setSpots(placeSun.spots);b.setTray(['sun']);await o.put('sun','sky');b.clearSpots();
      await Book.name(o,b,'sunlight',sunlight,'The leaf takes in *sunlight*.');o.bead();
      b.clearSpots();await Promise.all([o.say('Water comes up from the *roots*.'),water(b)]);o.bead();
      await reveal(o,b,'holes',lens);
      await Promise.all([air(b),o.say('Air goes in through tiny *holes*.')]);o.bead();
      b.world.pieces.querySelector('.glass')?.remove();await reveal(o,b,'leaf',flap);
      await make(b);await Book.name(o,b,'sugar',sugar,'Now the leaf makes *sugar*.');
      await o.say("It is the plant's *food*.");o.bead();
    }),
    yours:[free('Put the *Sun* in the sky.',placeSun),
      free('Open the *leaf*.',open([...bright,door],{leaf:flap},{win:async b=>{await water(b);await air(b);await make(b)}})),
      free('Hang up the word *sugar*.',names(made,{sugar},undefined,[],{win:down}))],
    arrive:{
      2:demo(2,carrot,async(o,b)=>{
        await o.say("The carrot's leaves make *sugar*.");o.bead();
        await Promise.all([keep(b),o.say('Its big root *keeps* some.')]);o.bead();
      }),
      3:demo(2,cactus,async(o,b)=>{
        await o.say('A cactus has no flat *leaves*.');o.bead();
        await Promise.all([o.say('Its green *stem* makes the food.'),Field.light(b.world.get('cactus'))]);o.bead();
      })
    },
    cover(w){
      const el=w.piece('beanTop',[317,283,130,102],'seedling');
      el.style.transformOrigin='bottom';
    }
  },{
    'lf-sun':{...placeSun,scene:[...closed,p('drop',[185,501,49]),p('air',[490,409,46],'@bubble')],tray:['sun','moon']},
    'lf-tag-light':names(made,tags,['sunlight']),
    'lf-holes':open(bright,{leaf:lens},{win:air}),
    'lf-tag-sugar':names(made,tags,['sugar']),
    'lf-three':Book.build(base,{'@lightBands':[382,119,205,159],drop:[186,502,80],'@bubble':[493,432,93]},{win:make}),
    'lf-carrot':open([...carrot,p('flap',[450,459,920,291],'@soil',{objectFit:'fill'})],{flap:handle('flap',[450,355],[450,532],{layers:['flap'],paint:(b,t)=>{
      const el=b.world.get('flap');delete el.dataset.sign;el.style.transformOrigin='bottom';el.style.transform='rotateX('+t*92+'deg)';
    }})},{win:keep}),
    'lf-way':row('@beanVeins','@stemTubes','root'),
    'lf-dark':tap(sill,'cupboard',{cupboard:[151,422,233,191],window:[443,261,204,200]},{painting:'@shed',win:openCupboard}),
    'lf-who':Board.plantSigns({'@oak':'0',grass:'0',snail:'1',child:'1'},'food'),
    'lf-where':put(food,{'@sugar':'leaf'},{leaf:[454,295,172,110],soil:[577,521,188,101]},[],{byPlace:true,land:make}),
    'lf-cactus':tap(cactus,'stem',{stem:[451,254,156,183],spines:[578,248,84,155],roots:[453,489,264,105]}),
    'lf-green':Board.plantSigns({'@beanVeins':'0','@cactus':'0','@carrotCut':'1','@veinedPetal':'1'},'green'),
    'lf-light':open([...bright,shade],{shade:swing},{win:b=>Field.light(b.world.get('leaf'))}),
    'lf-next':put([...bright,p('water',[186,504,56],'drop'),p('air',[480,404,56],'@bubble')],{'@sugar':'leaf'},{leaf:[444,296,145,95]},['seed'],{land:make}),
    'lf-tag-all':names(made,{...tags,vein})
  });
})();
