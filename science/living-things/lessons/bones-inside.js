(() => {
  const lines = [
    ["bi-frame",1,"open","What is *inside* the cat?","Slide the frame over the cat.","Yes! A skeleton."],
    ["bi-tag-skeleton",1,"tag","Hang up the word *skeleton*.","It is all the bones together.","Yes! That is a skeleton."],
    ["bi-tag-skull",1,"tag","Hang up the word *skull*.","It is the bone in the head.","Yes! That is the skull."],
    ["bi-tag-ribs",1,"tag","Hang up the word *ribs*.","They are thin, curved bones in the chest.","Yes! Those are the ribs."],
    ["bi-brain",1,"put","What keeps the *brain* safe?","Ribs go round the heart.","Yes! The skull goes round it."],
    ["bi-tag-back",2,"tag","Hang up the word *backbone*.","It is long, all along its back.","Yes! That is the backbone."],
    ["bi-whose",2,"put","Whose *skeleton* is this?",{"cat":"A cat has four legs.","fish":"A fish has no legs."},"Yes! It is the robin's."],
    ["bi-you",2,"build","You have these *bones* too.",{"@childSkull":"It goes in the head.","@childRibs":"They go in the chest.","@childBack":"It goes down the back."},"Yes! The same bones, a different shape."],
    ["bi-wing",2,"tap","Which bones are in its *wing*?",{"leg bones":"It stands on these.","skull":"That is in its head."},"Yes! It flies with them."],
    ["bi-cat-bird",2,"sort","Cat or *bird*?",{"@catSkullCard":"A bird has no teeth.","@pawCard":"They are for walking.","@beakCard":"A cat has no beak.","@wingCard":"They are for flying."},"Yes! Their bones fit how they live."],
    ["bi-crab",3,"open","Does the crab have *bones* inside?","Slide the frame over the crab.","Yes! No bones. Its shell is hard."],
    ["bi-snake",3,"open","A snake has no legs. Does it have *bones*?","Slide the frame over the snake.","Yes! A long backbone, and many ribs."],
    ["bi-none",3,"tap","Which one has no *skeleton* inside?",{"robin":"It has bones in its wings.","snake":"It has a long backbone."},"Yes! The worm is soft all over."],
    ["bi-where",3,"sort","Where is its *hard* part?",{"fish":"It has a backbone.","crab":"Its shell is hard.","beetle":"Its back is hard.","worm":"It is soft all over."},"Yes! Inside, outside, or none."],
    ["bi-tag-all",3,"tag","Hang up all three *words*.",{"skull":"In the head.","ribs":"In the chest.","backbone":"Along the back."},"Yes! You know the bones inside."],
  ];
  const {piece:p,tag,put,names,tap,open,handle,row,show,free,register,name}=Book;
  const {motion,wait,box}=Garden;
  const demo=(n,s,f,bg='@lawn')=>show(n,'garden',s,f,bg);
  const mat=p('mat',[445,475,946,221],'@doorstep',{objectFit:'fill'});
  const catAt=[450,302,628,344],cat=Board.seeInside('cat','@tabby','@tabbyInside',catAt,[450,294,680,382]);
  const bird=Board.seeInside('bird','@wingRobin','@wingRobinInside',[453,302,501,422],[453,294,554,461]);
  const fish=Board.seeInside('fish','@riverFish','@riverFishInside',[450,292,706,285],[450,292,755,340]);
  const crab=Board.seeInside('shell','crab','crab',[253,401,360,225],[253,401,424,290]);
  const worm=Board.seeInside('worm','worm','worm',[451,378,541,197],[451,378,586,236]);
  const snake=Board.seeInside('snake','@grassSnake','@grassSnakeInside',[450,363,752,120],[450,364,791,191]);
  for(const scan of [crab,worm])for(const scene of [scan.scene,scan.closed])
    scene[1].style.filter='saturate(.25) brightness(1.35) contrast(.67)';
  const framed=[mat,...cat.scene],closed=[mat,...cat.closed];
  const skull=tag(211,202,166,60),ribs=tag(361,308,414,545);
  const skeleton=tag(498,255,682,544),backbone=tag(483,258,698,64);
  const pet=p('pet',[682,356,384,210],'@tabby');
  const toys=[mat,pet];
  const toy=put(toys,{'@clothCat':'step'},{step:[234,343,358,231]});
  const childAt=[451,296,182,520];
  const child=[p('child',childAt,'@standingChild'),p('frame',[451,296,267,576],'@viewFrame',{objectFit:'fill'})];
  const waters=[p('pool',[-260,-150,2400,1600],'pond',{objectFit:'fill'})];
  function tail(b){
    if(Paper.still())return;
    // Both layers pivot at the tail root, inside the stationary frame.
    const el=b.world.get('catInside');
    const part=Actors.joint(el,'68% 36%,72% 36%,91% 18%,100% 18%,100% 69%,74% 63%,69% 52%','68% 40%');
    for(const id of ['cat','catInside']){
      const image=b.world.get(id);delete image.dataset.sign;
      image.style.clipPath='polygon(0 0,68% 0,68% 40%,70% 54%,75% 63%,100% 70%,100% 100%,0 100%)';
    }
    part.animate([{rotate:'0deg'},{rotate:'-7deg'},{rotate:'0deg'}],{duration:3600,easing:'ease-in-out',iterations:Infinity});
  }
  const sweep=(b,scan)=>Moves.returnHome(b,t=>scan.paint(b,1-t),1310);
  async function slide(o,b,scan){
    b.clearSpots();b.setTray([]);b.handles({frame:scan.tab});await o.open('frame');b.clearSpots();
  }
  async function flop(b,sleep=false){
    const doll=b.add('toy',[228,344,354,221],'@clothCat');
    doll.style.transformOrigin='bottom';
    const soft=b.add('soft',[232,409,362,129],'@flopCat');
    soft.style.transformOrigin='bottom';
    await Promise.all([motion(doll,[{scale:'1'},{scale:'1 .95'},{scale:'1.09 .54',opacity:0}],1050),
      motion(soft,[{opacity:0,scale:'.9 1.3'},{opacity:0},{opacity:1,scale:'1.06 .85'},{scale:'1'}],1280)]);
    doll.remove();
    if(sleep){
      const pet=b.world.get('pet'),rest=b.add('rest',[613,365,322,227],'@curledCat');
      pet.style.transformOrigin='bottom';
      await Promise.all([motion(pet,[{scale:'1'},{scale:'1 .75'},{opacity:0,scale:'.94 .59'}],1330),
        motion(rest,[{scale:'1 .69',opacity:0},{opacity:0},{opacity:1,scale:'1'}],1410)]);pet.remove();
    }
  }
  function focus(b,cx,width){
    const el=b.world.get('catInside'),frame=b.world.get('catFrame');
    const cut='inset(0 '+Math.max(0,(764-cx-width/2)/6.28)+'% 0 '+Math.max(0,(cx-width/2-136)/6.28)+'%)';
    delete frame.dataset.sign;delete el.dataset.sign;
    const target=[cx,296,width+20,385];
    const left=(cx-width/2-10)/9+'%',w=(width+20)/9+'%';
    return Promise.all([motion(el,[{clipPath:el.style.clipPath},{clipPath:cut}],960),
      motion(frame,[{left:frame.style.left,width:frame.style.width},{left,width:w}],960)]).then(()=>{
      el.style.clipPath=cut;box(frame,target);
    });
  }
  const brain=[mat,...Board.seeInside('head','@tabby','@tabbyInside',[450,310,778,426],[450,310,818,468]).scene,
    p('brain',[157,178,85,55],'@catBrain')];
  // The head is still covered. The right framed card completes the scan.
  brain[2].style.clipPath='inset(0 0 0 21%)';
  const body={'@childSkull':'head','@childRibs':'chest','@childBack':'back'};
  const where={head:[451,118,116,113],chest:[451,224,106,82],back:[451,296,90,58]};
  register('bones-inside',lines,{
    painting:'@lawn',words:['skeleton','skull','ribs'],known:['backbone'],later:{2:['backbone']},
    art:['@doorstep','@tabby','@tabbyInside','@viewFrame','@clothCat','@flopCat','@curledCat'],
    drop:{'@clothCat':b=>flop(b)},
    show:demo(4,closed,async(o,b)=>{
      await slide(o,b,cat);await name(o,b,'skeleton',skeleton,'Inside the cat is a *skeleton*.');o.bead();
      b.clearSpots();await focus(b,214,159);
      await name(o,b,'skull',skull,'The *skull* keeps its brain safe.');o.bead();
      b.clearSpots();await focus(b,367,167);
      await name(o,b,'ribs',ribs,'The *ribs* keep its heart safe.');o.bead();
      b.clearSpots();await b.draw(toys);b.setSpots(toy.spots);b.setTray(['@clothCat']);
      await Promise.all([o.put('@clothCat','step'),o.say('A toy has no bones. It *flops*.')]);
      b.clearSpots();await Promise.all([o.say('Bones hold the cat *up*.'),
        motion(b.world.get('pet'),[{scale:'1'},{scale:'1 1.025'},{scale:'1'}],1950)]);o.bead();
    }),
    yours:[free('Slide the *frame* over the cat.',open(closed,{frame:cat.tab})),
      free('Hang up the word *skull*.',names(framed,{skull})),
      free('Stand the *toy* up.',{...toy,land:b=>flop(b,true)})],
    arrive:{
      2:demo(2,[...waters,...fish.closed],async(o,b)=>{
        await Promise.all([sweep(b,fish),o.say('A fish has a *backbone*.')]);o.bead();
        await o.wait(690);await b.scene('garden','@lawn',bird.closed,350);
        await Promise.all([sweep(b,bird),o.say('A bird has one *too*.')]);o.bead();
      },'pond'),
      3:demo(2,crab.closed,async(o,b)=>{
        await Promise.all([sweep(b,crab),o.say("The crab's *hard* part is outside.")]);o.bead();
        await b.scene('garden','@lawn',worm.closed,310);await Promise.all([sweep(b,worm),o.say('A worm has no bones at *all*.')]);o.bead();
      },'@beach')
    },
    cover(w){w.piece('catPicture',[281,375,61,48],'@catCard').style.rotate='-9deg'}
  },{
    'bi-frame':open(closed,{frame:cat.tab},{win:tail}),
    'bi-tag-skeleton':names(framed,{skeleton,skull},['skeleton']),
    'bi-tag-skull':names(framed,{skull,ribs},['skull']),
    'bi-tag-ribs':names(framed,{ribs,skull},['ribs']),
    'bi-brain':put(brain,{'@catSkullCard':'brain'},{brain:[157,193,135,114]},['@ribCard'],{land:async b=>{
      const el=b.world.get('brain'),scan=b.world.get('headInside');delete scan.dataset.sign;
      await Promise.all([motion(el,[{opacity:1},{opacity:.24}],800),
        motion(scan,[{clipPath:'inset(0 0 0 21%)'},{clipPath:'inset(0)'}],810)]);
      el.style.opacity=.24;scan.style.clipPath='inset(0)';
    }}),
    'bi-tag-back':names([...waters,...fish.scene],{backbone:tag(511,288,669,514),skull:tag(177,304,170,68)},['backbone'],[],{painting:'pond'}),
    'bi-whose':put(Board.seeInside('bird','@wingRobin','@wingRobinInside',[282,275,433,365],[282,275,461,398]).scene,
      {robin:'ring'},{ring:[713,358,242,216]},['cat','fish']),
    'bi-you':put(child,body,where,[],{land:(b,id)=>{
      const el=b.add(id,childAt,id+'Layer');return motion(el,[{opacity:0},{opacity:1}],567);
    }}),
    'bi-wing':tap(bird.scene,'wing',{wing:[541,191,207,143],'leg bones':[349,453,191,116],skull:[286,215,127,104]}),
    'bi-cat-bird':Board.pictureSigns({'@catSkullCard':'0','@pawCard':'0','@beakCard':'1','@wingCard':'1'},['cat','bird']),
    'bi-crab':open(crab.closed,{frame:crab.tab},{painting:'@beach'}),
    'bi-snake':open(snake.closed,{frame:snake.tab}),
    'bi-none':tap([p('worm',[185,406,295,103]),p('robin',[667,291,255,228]),p('snake',[590,497,489,78],'@grassSnake')],'worm',
      {worm:[185,406,309,122],robin:[667,291,234,211],snake:[590,497,493,91]}),
    'bi-where':Board.pictureSigns({fish:'0',crab:'1',beetle:'1',worm:'2'},['bones inside','shell outside','no bones']),
    'bi-tag-all':names(framed,{skull,ribs,backbone})
  });
})();
