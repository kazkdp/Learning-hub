(() => {
  const lines = [
    ["wu-water",1,"care","The soil is *dry*. Help the plant.","The Sun makes the soil drier.","Yes! The roots take in the water."],
    ["wu-tag-hairs",1,"tag","Hang up the words *root hairs*.","They are tiny, on the root.","Yes! They take in water."],
    ["wu-stem",1,"open","What is *inside* the stem?","Open the little door.","Yes! Thin tubes."],
    ["wu-tag-tube",1,"tag","Hang up the word *tube*.","It is long and thin, inside the stem.","Yes! Water goes up it."],
    ["wu-way",1,"order","Which *way* does the water go?","It starts under the ground.","Yes! Roots, stem, leaf."],
    ["wu-jar",2,"care","Turn the white flower *blue*.","Clear water has no colour.","Yes! The blue water went up."],
    ["wu-red",2,"next","This one is in *red* water. What comes next?",{"@whiteBloom":"The red water goes up to it.","@blueBloom":"There is no blue water here."},"Yes! The red water went up."],
    ["wu-wind",2,"tap","The wind blows. Which one *stays*?","It has no roots. It falls over.","Yes! Its roots hold on."],
    ["wu-where",2,"put","Where does the water go *in*?",{"flower":"Water runs off the petals."},"Yes! In through the roots."],
    ["wu-job",2,"sort","What does it *do*?",{"@rootHairs":"It is down in the soil.","root":"It is down in the soil.","@stemTubes":"The water is on its way up.","@tube":"The water is on its way up."},"Yes! In, then up."],
    ["wu-tag-vein",3,"tag","Hang up the word *vein*.","It is a thin line in the leaf.","Yes! Water goes along it."],
    ["wu-petal",3,"open","Find the *veins* in the petal.","Move the lens over the petal.","Yes! Petals have them too."],
    ["wu-tree",3,"put","Water for the tall *tree*. Where does it go in?",{"top of the tree":"Its roots are down in the soil."},"Yes! Up the trunk, to every leaf."],
    ["wu-slow",3,"order","Put the flower's day in *order*.","The blue goes up slowly.","Yes! A little at a time."],
    ["wu-tag-all",3,"tag","Hang up all three *words*.",{"root hairs":"They take the water in.","tube":"It is inside the stem.","vein":"It is in the leaf."},"Yes! You know how water goes up."],
  ];
  const {piece:p,tag,put,names,tap,open,handle,row,show,free,register}=Book;
  const {motion}=Garden;
  const demo=(n,scene,act)=>show(n,'garden',scene,act,'@lawn');
  const soil=p('earth',[450,498,940,233],'@soil',{objectFit:'fill'});
  const hairs=p('hairs',[321,490,209,184],'@rootHairs',{scale:'-1 1'});
  const stem=p('stem',[450,235,100,350],'@stemTubes');
  const door=p('door',[450,236,88,196],'@stemDoor');
  const leaves=[[313,195,-57],[587,129,57]].map(([x,y,a],i)=>
    p('leaf'+i,[x,y,211,224],'@beanVeins',{rotate:a+'deg'}));
  const plant=[soil,p('roots',[450,482,245,185],'root'),stem,...leaves];
  const dry=[...plant,door],inside=[...plant,hairs];
  const rootTag=tag(299,448,131,384),tube=tag(451,214,715,355),vein=tag(609,118,750,244);
  const tags={'root hairs':rootTag,tube};
  const flap=handle('flap',[450,299],[450,110],{layers:['door'],paint:(b,t)=>{
    const el=b.world.get('door');delete el.dataset.sign;
    el.style.transformOrigin='top';el.style.transform='perspective(900px) rotateX('+t*94+'deg)';
  }});
  const lens=(x,y,art)=>(handle('lens',[144,160],[x,y],{start:[144,160],radius:111,patches:[{at:[x,y,128],art}]}));
  async function demonstrate(o,b,key,tab){
    b.clearSpots();b.setTray([]);b.handles({[key]:tab});await o.open(key);b.clearSpots();
  }
  const water=b=>b.water({x:358,top:311,to:412,soak:()=>b.add('wet',[358,414,142,59],'wet')});
  const up=b=>Moves.rise(b.world,[[320,492],[421,487],[450,404],[450,270],[450,143]],{width:10}).play(1950);
  async function lift(b,bud=false){
    for(const [i,a] of [-57,57].entries()){
      const el=b.world.get('leaf'+i);delete el.dataset.sign;
      const frames=[1,.5,.62].map(f=>{
        const dx=105*(Math.sin(f*a*Math.PI/180)-Math.sin(a*Math.PI/180));
        const dy=105*(Math.cos(a*Math.PI/180)-Math.cos(f*a*Math.PI/180));
        return {rotate:a*f+'deg',translate:dx/2.11+'% '+dy/2.24+'%'};
      });
      await motion(el,frames,770);Object.assign(el.style,frames.at(-1));
    }
    if(bud){
      await b.grow('bud',[450,56,58,108],{art:'bud',ms:840});
      const petals=b.add('petals',[450,82,99,178],'@whiteBloom');
      petals.style.clipPath='inset(0 0 47% 0)';petals.style.transformOrigin='50% 26%';
      await motion(petals,[{scale:'0'},{scale:'1'}],800);
    }
  }
  const give=put(dry,{can:'soil'},{soil:[352,405,168,106]},[],{land:water});
  const look=open([...dry,hairs],{stem:flap},{win:up});
  const jar=[p('step',[450,530,509,111],'@doorstep',{objectFit:'fill'}),
    p('white',[450,269,252,455],'@whiteBloom'),p('jar',[450,425,174,210],'@glassJar')];
  const liquid=(b,red)=>{
    const el=document.createElement('div');
    Garden.box(el,[450,455,146,117]);el.style.cssText+=';position:absolute;border-radius:50% 50% 38% 38% / 12% 12% 19% 19%;background:'+ (red?'#c8293bc9':'#2164cbe6');
    b.world.get('jar').before(el);return el;
  };
  async function dye(b,red=false){
    const colour=red?'#b91a36':'#2862db';
    const bloom=b.add('colour',jar[1].at,red?'@redBloom':'@blueBloom');
    b.world.get('white').after(bloom);bloom.style.clipPath='circle(0% at 50% 26%)';
    await Moves.rise(b.world,[[450,483],[450,161]],{colour,width:8,size:8}).play(1600);
    await Promise.all(Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5;
      return Moves.rise(b.world,[[450,161],[450+92*Math.sin(a),161-92*Math.cos(a)]],
        {colour,width:4,size:4,count:1}).play(820);
    }));
    await motion(bloom,[0,16,34].map(r=>({clipPath:'circle('+r+'% at 50% 26%)'})),960);
    bloom.style.clipPath='circle(34% at 50% 26%)';
  }
  async function pour(b){
    const jug=b.add('jug',[627,228,168,153],'@blueJug');
    await motion(jug,[{rotate:'0deg'},{rotate:'-38deg'}],590);
    const fill=liquid(b);fill.style.transformOrigin='bottom';
    const stream=Moves.rise(b.world,[[522,222],[487,244],[469,291],[463,398]],{width:14});
    await Promise.all([stream.play(900),motion(fill,[{scale:'1 0'},{scale:'1 1'}],1140)]);
    stream.remove();jug.remove();
    await Promise.all([dye(b),motion(b.world.frame,[{filter:'brightness(1)'},{filter:'brightness(.57) sepia(.4)'},{filter:'none'}],3720)]);
  }
  const pourTask=put(jar,{'@blueJug':'jar'},{jar:[450,413,185,189]},['@jug'],{land:pour});
  const bigLeaf=[p('veins',[503,274,414,441],'@beanVeins'),p('stem',[245,386,76,266],'@stemTubes')];
  const redJar=[...jar.slice(0,2),p('red',[450,455,145,116],'@glassJar',{background:'#c9233a',objectFit:'fill',borderRadius:'20%',opacity:.86}),jar[2]];
  const rooted=[soil,...[225,663].map((x,i)=>p('bloom'+i,[x,238,199,358],'@whiteBloom')),
    p('roots',[225,481,235,162],'root')];
  const tree=[soil,p('tree',[450,285,420,533],'@appleTree')];
  const takeIn=async b=>{b.clearSpots();await up(b);await lift(b)};
  register('water-up',lines,{
    painting:'@lawn',words:['root hairs','tube'],known:['vein'],
    art:['@rootHairs','@stemTubes','@stemDoor','@beanVeins','@blueBloom','@glassJar','@veinedPetal','bud'],
    drop:{can:water,'@blueJug':pour},
    show:demo(3,dry,async(o,b)=>{
      b.setSpots(give.spots);b.setTray(['can']);
      await Promise.all([o.put('can','soil'),o.say('Roots hold it in the *soil*.')]);
      await demonstrate(o,b,'hairs',lens(322,471,'@rootHairs'));
      b.add('hairs',hairs.at,hairs.art).style.scale='-1 1';
      await Moves.rise(b.world,[[289,531],[310,496],[380,489]]).play(980);
      await Book.name(o,b,'root hairs',rootTag,'The *root hairs* take in water.');o.bead();
      await demonstrate(o,b,'stem',flap);await up(b);
      await Book.name(o,b,'tube',tube,'Water goes up this *tube*.');o.bead();
      b.clearSpots();await Promise.all([o.say('It goes to every *leaf*.'),lift(b)]);o.bead();
    }),
    yours:[free('Water the *soil*.',give),free('Open the *stem*.',look),
      free('Hang up the word *tube*.',names(inside,{tube},undefined,[],{win:b=>lift(b,true)}))],
    arrive:{
      2:demo(2,jar,async(o,b)=>{
        b.setSpots(pourTask.spots);b.setTray(['@blueJug']);
        await Promise.all([o.put('@blueJug','jar'),(async()=>{
          await o.say('A white flower, in *blue* water.');o.bead();
          await o.wait(2800);await o.say('The water went *up*.');
        })()]);o.bead();
      }),
      3:demo(2,bigLeaf,async(o,b)=>{
        await Promise.all([o.say('Look closely at the *leaf*.'),demonstrate(o,b,'vein',lens(504,262,'@beanVeins'))]);o.bead();
        await o.say('A *vein*. It carries water too.');o.bead();
      })
    },
    cover(w){
      w.piece('cutBloom',[530,302,55,99],'@blueBloom');
      w.piece('littleJar',[530,335,37,45],'@glassJar');
    }
  },{
    'wu-water':{...give,tray:['can','sun'],win:takeIn},
    'wu-tag-hairs':names(inside,tags,['root hairs']),
    'wu-stem':look,
    'wu-tag-tube':names(inside,tags,['tube']),
    'wu-way':row('root','@stemTubes','@beanVeins'),
    'wu-jar':pourTask,
    'wu-red':put(redJar,{'@redBloom':'ring'},{ring:[744,291,201,263]},['@whiteBloom','@blueBloom'],{land:b=>dye(b,true)}),
    'wu-wind':tap(rooted,'roots',{roots:[225,282,250,420],cut:[663,247,236,370]},{win:async b=>{
      const el=b.world.get('bloom1');b.clearSpots();el.style.opacity=1;el.style.transformOrigin='50% 100%';delete el.dataset.sign;
      await motion(el,[{rotate:'0deg'},{rotate:'-15deg'},{rotate:'-85deg'},{rotate:'-81deg'}],1450);el.style.rotate='-81deg';
    }}),
    'wu-where':put([...plant,p('flower',[450,89,105,189],'@whiteBloom',{clipPath:'inset(0 0 47% 0)'})],{drop:'roots'},{roots:[450,494,200,130],flower:[450,77,126]},[],{byPlace:true,land:takeIn}),
    'wu-job':Board.plantSigns({'@rootHairs':'0',root:'0','@stemTubes':'1','@tube':'1'},'water'),
    'wu-tag-vein':names(bigLeaf,{vein:tag(498,223,753,73),tube:tag(242,382,149,186)},['vein']),
    'wu-petal':open([p('petal',[489,291,316,455],'@veinedPetal')],{petal:lens(492,303,'@veinedPetal')}),
    'wu-tree':put(tree,{can:'soil'},{soil:[426,458,222,125],'top of the tree':[450,132,207,152]},[],{byPlace:true,land:async b=>{
      await water(b);await Moves.rise(b.world,[[361,493],[446,429],[450,304],[489,209],[502,116]]).play();
    }}),
    'wu-slow':{...row('@whiteBloom','@halfBlueBloom','@blueBloom'),win:b=>{
      [165,450,735].forEach((x,i)=>{
        const glass=b.add('water'+i,[x,402,72,89],'@glassJar');
        glass.style.background='linear-gradient(transparent 40%,#3185d8b8 40%)';glass.style.borderRadius='20%';
      });
    }},
    'wu-tag-all':names(inside,{...tags,vein})
  });
})();
