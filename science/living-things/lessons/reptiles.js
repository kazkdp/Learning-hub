(() => {
  const lines = [
    ["re-tag-lizard", 1, "tag", "Hang up the word *lizard*.", "Its skin is dry.", "Yes! That is the lizard."],
    ["re-sun", 1, "care", "The lizard is *cold*. What does it need?", {"can": "Water does not warm it.", "leaf": "It needs to get warm."}, "Yes! The Sun warms it up."],
    ["re-lens", 1, "open", "Look *closely* at its skin.", "Move the lens over its back.", "Yes! Little dry scales."],
    ["re-tag-reptile", 1, "tag", "Hang up the word *reptile*.", "It has dry skin with scales.", "Yes! A lizard is a reptile."],
    ["re-fast", 1, "tap", "Which lizard can run *fast*?", "It has to be warm first.", "Yes! It is warm in the Sun."],
    ["re-skin", 2, "open", "Look closely. Which one has *dry* skin?", "Move the lens. Look for scales.", "Yes! The lizard's skin is dry."],
    ["re-patch", 2, "put", "Which skin is from the *lizard*?", {"smooth wet skin": "That is like a frog.", "feathers": "Birds have feathers."}, "Yes! Dry scales."],
    ["re-home", 2, "sort", "Take them *home*.", {"lizard": "It likes warm, dry stones.", "newt": "Its skin must stay wet."}, "Yes! Warm for one, wet for the other."],
    ["re-order", 2, "order", "Put them in *order*.", "First it gets warm.", "Yes! Cold, warm, quick."],
    ["re-sort", 2, "sort", "*Reptile* or amphibian?", {"lizard": "Dry skin with scales.", "newt": "Smooth, wet skin.", "frog": "Smooth, wet skin."}, "Yes! Dry, or smooth and wet."],
    ["re-tag-tortoise", 3, "tag", "Hang up the word *tortoise*.", "It has a shell.", "Yes! That is the tortoise."],
    ["re-legs", 3, "open", "Look closely at the tortoise's *legs*.", "Move the lens over its legs.", "Yes! Scales, like the lizard."],
    ["re-slow", 3, "care", "The tortoise is cold and *slow*. Help it.", {"lettuce": "It is cold, not hungry.", "can": "Water does not warm it."}, "Yes! Now it is warm."],
    ["re-groups", 3, "sort", "Which *group* is it in?", {"tortoise": "Dry scales.", "lizard": "Dry scales.", "newt": "Smooth, wet skin.", "goldfish": "It has fins."}, "Yes! You sorted them all."],
    ["re-tag-all", 3, "tag", "Hang up all three *words*.", {"lizard": "It runs on the wall.", "tortoise": "It has a shell.", "reptile": "Dry skin with scales."}, "Yes! Two reptiles."]
  ];
  const {piece:p,tag,names,put,tap,open,name,show,give,free,register,order}=Book;
  const {motion,box}=Garden;
  const sky=[742,108,171],sun=p('sun',sky),rays=p('rays',[742,108,220]);
  const still=p('lizard',[312,327,516,111]),warm=p('lizard',[460,327,516,111]);
  const tortoise=p('tortoise',[452,418,461,245]);
  const light=[rays,sun],wall=[...light,warm],grass=[...light,tortoise];
  const lizard=tag(426,313,236,154),reptile=tag(648,309,690,485);
  const cold='grayscale(.73) brightness(.82) contrast(.94)';
  function grey(b){b.world.land.style.filter=cold;}
  async function sunshine(b){
    const glow=b.add('rays',rays.at),orb=b.add('sun',sky);
    await Promise.all([motion(orb,[{scale:'.35'},{scale:'1.08'},{scale:'1'}],720),
      motion(glow,[{scale:'.25',rotate:'-65deg'},{scale:'1',rotate:'0deg'}],1600),
      motion(b.world.land,[{filter:cold},{filter:'sepia(.22) brightness(1.1)'},{filter:'none'}],1850)]);
    b.world.land.style.filter='';
  }
  async function throat(b){
    const el=b.world.get('lizard');
    const [x,y,w,h]=still.at;
    const patch=b.add('throat',[x,y,w,h],'lizard');
    patch.style.clipPath='polygon(81% 48%,96% 30%,93% 59%,83% 68%)';
    patch.style.transformOrigin='88% 40%';
    await motion(patch,[1,1.23,1,1.19,1].map(n=>({scale:'1 '+n})),1320);
    patch.remove();
    el.style.transformOrigin='center';
  }
  async function run(b,hide=false){
    const el=b.world.get('lizard');
    delete el.dataset.sign;
    const crack=box(document.createElement('i'),[786,382,135,48]);
    if(hide){
      crack.style.cssText+=';background:#472a1a;clip-path:polygon(0 52%,28% 18%,59% 33%,95% 3%,81% 56%,72% 99%,32% 86%)';
      el.before(crack);
    }
    const start=hide?warm.at:still.at;
    let x=start[0];
    for(const end of (hide?[526,614,1078]:[377,460])){
      const vanish=end>900;
      el.src=Garden.url('running');
      const stride=Array.from({length:vanish?14:7},(_,i)=>{
        const t=i/(vanish?13:6),u=x+(end-x)*t;
        return {left:(u-258)/9+'%',rotate:(vanish?8:0)+Math.sin(i*2)*2+'deg',
          clipPath:'inset(0 '+Math.max(0,(u+258-790)/5.16)+'% 0 0)'};
      });
      await Actors.walk(el,start,[[51,23,54],[73,67,80],[81,78,100]],58,vanish?5:2,stride,vanish?730:360);
      if(vanish){el.remove();break;}
      x=end;
      el.src=Garden.url('lizard');
      box(el,[x,...start.slice(1)]);
      await b.rest(210);
    }
  }
  async function heat(b){
    await sunshine(b);
    const el=b.world.get('lizard');
    await Promise.all([throat(b),motion(el,[{rotate:'0deg'},{rotate:'-5deg',scale:'1 .89'},{rotate:'0deg'}],1320)]);
    await run(b);
  }
  async function emerge(b){
    const shell=b.world.get('hiddenHead');
    const el=b.add('tortoise',tortoise.at);
    el.style.transformOrigin='74% 54%';
    // Extend only the head, keeping the rim of the shell and both feet still.
    const neck='polygon(74% 29%,100% 29%,100% 63%,83% 63%,74% 57%)';
    await motion(el,[{clipPath:neck,scale:'.06 .8',rotate:'24deg'},
      {clipPath:neck,scale:'.65 .95',rotate:'13deg'},{clipPath:neck,scale:'1',rotate:'0deg'}],1550);
    shell.remove();
    const lid=box(document.createElement('i'),[645,394,23,18]);
    lid.style.cssText+=';background:#97622e;border-radius:50%;transform-origin:top';
    if(!Paper.still())b.world.pieces.append(lid);
    await motion(lid,[0,1,0].map(y=>({scale:'1 '+y})),420);
    lid.remove();
  }
  async function walk(b){
    const el=b.world.get('tortoise');
    await Actors.walk(el,tortoise.at,[[14,0,17],[21,17,34],[64,54,68],[74,68,84]],79,3,
      Array.from({length:13},(_,i)=>({translate:i*2+'% '+(i%2)*-2+'%',rotate:Math.sin(i*Math.PI/2)*2+'deg'})),3500);
    box(el,[563,418,461,245]);
  }
  const back={at:[517,311,118],art:'dryScales'},leg={at:[565,478,97],art:'tortoiseLeg'};
  function lens(scene,patches,extra={}){
    const rail=[[239,185],...patches.map(p=>p.at)];
    return open(scene,{lens:{move:'lens',layers:[],start:rail[0],rail,patches,inspectAll:patches.length>1}},extra);
  }
  const inspect=lens(wall,[back]);
  const legs=lens(grass,[leg],{view:'lawn'});
  const pair=[p('lizard',[385,158,461]),p('newt',[513,469,425])];
  const dry=tag(471,146,701,73),wet=tag(588,459,215,371);
  const twins=[p('lizard',[246,338,396]),p('shade',[672,338,396],'lizard',{filter:cold}),p('sun',[224,116,176])];
  const both=[p('lizard',[283,162,423]),p('tortoise',[617,456,323])];
  const shell=tag(602,427,723,268);
  const sunTask=put([still],{sun:'sky'},{sky},[],{before:grey,land:heat});
  register('reptiles',lines,{
    view:'wall',words:['lizard','reptile'],known:['newt','amphibian'],later:{3:['tortoise']},
    visitors:[['lizard',[687,219,106]]],
    cards:{cold:[['lizard',50,67,97]],sunny:[['sun',53,30,47],['lizard',50,67,97]],quick:[['running',50,67,97]]},
    demoDrop:{sun:heat},
    show:show(4,'wall',[still],async(o,b)=>{
      grey(b);
      await o.say('This is a *lizard*.');
      await name(o,b,'lizard',lizard,'It is cold. It is very slow.');o.bead();
      await give(o,b,'sun',sky,'I put the *Sun* in the sky.');
      await o.say('Now it is warm. It is quick!');o.bead();
      b.handles(inspect.open);
      await o.say('I look *closely*.');
      await o.open('lens');
      await o.say('Dry skin with little *scales*.');o.bead();
      await name(o,b,'reptile',reptile);o.bead();
      await o.say('Dry scales. It is a *reptile*.');
    }),
    yours:[free('Put the *Sun* in the sky.',sunTask),free('Look closely with the *lens*.',{...inspect,win:b=>b.rest(1300)}),
      free('Hang up the word *reptile*.',names(wall,{reptile},['reptile'],[],{async win(b){b.clearSpots();await run(b,true);}}))],
    arrive:{3:show(1,'lawn',[...light,p('hiddenHead',[413,418,383,245])],async(o,b)=>{
      await Promise.all([o.say('This *tortoise* is a pet.'),emerge(b)]);
      b.handles(legs.open);await o.open('lens');await o.say('It is a reptile too.');o.bead();
    })},
  },{
    're-tag-lizard':names(pair,{lizard:dry,newt:wet},['lizard'],[],{view:'bed'}),
    're-sun':{...sunTask,tray:['sun','can','leaf']},
    're-lens':inspect,
    're-tag-reptile':names(pair,{reptile:dry,amphibian:wet},['reptile'],[],{view:'bed'}),
    're-fast':tap(twins,'lizard',{lizard:[246,330,394,174],shade:[672,330,394,174]},{
      before(b){b.world.land.style.filter='';const shade=box(document.createElement('i'),[684,300,465,600]);
        shade.style.background='linear-gradient(100deg, transparent,#364b6988 23%)';b.world.pieces.prepend(shade);}
    }),
    're-skin':lens(pair,[{at:[455,143,115],art:'dryScales'},{at:[556,465,110],art:'wetSkin'}],
      tap(pair,'lizard',{lizard:[385,162,456,163],newt:[513,470,425,156]},{view:'bed'})),
    're-patch':put(wall,{dryScales:'back'},{back:[517,317,126,81]},['wetSkin','feathers'],{land:async b=>{
      const el=b.add('patch',[517,317,112,52],'dryScales');
      Object.assign(el.style,{borderRadius:'50%',objectFit:'cover'});
      await motion(el,[{scale:'1.6'},{scale:'1'},{opacity:0}],850);el.remove();
    }}),
    're-home':Field.sort({lizard:'wall',newt:'pond'},{pond:'the pond',wall:'the warm wall'},['pond','stone']),
    're-order':order('cold','sunny','quick'),
    're-sort':Field.sort({lizard:'reptile',newt:'amphibian',frog:'amphibian'},{reptile:'reptile',amphibian:'amphibian'},['scale','frogFoot']),
    're-tag-tortoise':names(both,{tortoise:shell,lizard:tag(351,162,194,74)},['tortoise'],[],{view:'bed'}),
    're-legs':legs,
    're-slow':put([tortoise],{sun:'sky'},{sky},['@lettuce','can'],{view:'lawn',before:grey,async land(b){await sunshine(b);await walk(b);}}),
    're-groups':Field.sort({tortoise:'reptile',lizard:'reptile',newt:'amphibian',goldfish:'fish'},{fish:'fish',reptile:'reptile',amphibian:'amphibian'},['tailFin','scale','frogFoot']),
    're-tag-all':names(both,{lizard:tag(385,163,216,75),tortoise:shell,reptile:tag(537,479,197,417)},undefined,[],{view:'bed'})
  });
})();
