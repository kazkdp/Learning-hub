(() => {
  const lines = [
    ["l5-tag-beak", 1, "tag", "Hang up the word *beak*.", "It eats with it.", "Yes! That is the beak."],
    ["l5-berry", 1, "put", "Give it the *berry*. Where does it go?", "It eats with its beak.", "Yes! It eats with its beak."],
    ["l5-tag-feet", 1, "tag", "Hang up the word *feet*.", "They hold on to the log.", "Yes! Those are its feet."],
    ["l5-fly", 1, "open", "Help it *fly*. Open the wing.", "Pull the tab.", "Yes! It flies with its wings."],
    ["l5-hold", 1, "tap", "It is windy. What does it *hold on* with?", "Look where it touches the log.", "Yes! It holds on with its feet."],
    ["l5-tag-duck", 2, "tag", "Hang up the word *duck*.", "It is in the water.", "Yes! That is the duck."],
    ["l5-build", 2, "build", "Put the robin *together*.", {"wing": "It is on its side.", "feet": "They stand on the log.", "beak": "It is on its head."}, "Yes! The robin is whole."],
    ["l5-duck-feet", 2, "put", "Which *feet* are from the duck?", "Those hold on to a log. The duck has wide feet.", "Yes! Wide feet push the water."],
    ["l5-duck-eat", 2, "put", "Feed the duck. Where does the *food* go?", "It eats with its beak.", "Yes! With its beak, like the robin."],
    ["l5-tag-parts", 2, "tag", "Hang up *beak* and *wing*.", {"beak": "It eats with it.", "wing": "It is on its side."}, "Yes! A duck has them too."],
    ["l5-tag-heron", 3, "tag", "Hang up the word *heron*.", "It is tall, with long legs.", "Yes! That is the heron."],
    ["l5-fish", 3, "put", "Give the heron its *fish*.", "It catches fish with its beak.", "Yes! It has a long beak."],
    ["l5-beaks", 3, "sort", "Whose *beak* is it?", {"robin's": "It is small and thin.", "duck's": "It is wide and flat.", "heron's": "It is long and sharp."}, "Yes! Three birds, three beaks."],
    ["l5-feet", 3, "sort", "Whose *feet* are they?", {"robin's": "They hold on to a log.", "duck's": "They are wide, for the water.", "heron's": "They have very long legs."}, "Yes! Three birds, three pairs of feet."],
    ["l5-reeds", 3, "put", "Who is behind the *reeds*?", {"robin": "A robin has short legs.", "duck": "A duck has short legs."}, "Yes! It is the heron."]
  ];
  const {piece:p,tag,put,names,tap,open,handle,free,show,name,give,register}=Book;
  const {motion}=Garden;
  const {robin,duck,heron}=Actors;
  const wing=tag(505,265,727,137),feet=tag(368,504,162,422),beak=tag(221,184,134,76);
  const bird=robin.parts,wingTab=handle('swing',[615,350],[546,95],{angle:-49,after:robin.do});
  const flap=open(bird,{wing:wingTab});
  const berry=put(bird,{berry:'beak'},{beak:[198,213,128]},[],{land:robin.bend});
  const wind=async b=>{
    const frames=[0,-3,2,-2,0].map(r=>({rotate:r+'deg'}));
    await Promise.all([motion(b.world.land,frames,2320),motion(b.world.pieces,frames,2320)]);
  };
  const pond={view:'pond'};
  const swim=[p('duck',[536,351,421,274],'duck',{maskImage:'linear-gradient(black 77%,#0006 78%)'})];
  const tall=[p('heron',[479,300,410,480])];
  const birds=[p('robin',[146,269,230]),p('duck',[449,272,251]),p('heron',[751,227,252,355])];
  function match(part){
    const cards=['robin','duck','heron'].map(k=>k+part);
    const hides=birds.map(({at},i)=>p('hide'+i,[at[0]+(part==='Feet'?0:-64),part==='Feet'?[361,331,337][i]:[206,247,116][i],195,164],'grass'));
    return put([...birds.map(el=>({...el,style:{clipPath:part==='Feet'?'inset(0 0 29%)':'inset(0 0 0 31%)'}})),...hides],Object.fromEntries(cards.map((c,i)=>[c,birds[i].id])),
      Object.fromEntries(birds.map(({id,at})=>[id,[at[0],489,225,171]])),[],{...pond,async land(b,id,s){
        const el=b.world.get('hide'+cards.indexOf(id));
        await motion(el,[{rotate:'0deg'},{rotate:'-72deg',translate:'0 75%',opacity:0}],780);el.remove();b.world.get(s.id).style.clipPath='';b.add(id,s.at);
      }});
  }
  const feed=id=>async b=>{
    const food=b.add(id,id==='fish'?[346,158,118]:[354,354,86]);
    await motion(food,[{rotate:'-20deg'},{rotate:'28deg',scale:'.68'},{scale:'0'}],740);
    food.remove();await (id==='fish'?heron:duck).do(b);
  };
  const head={...bird[2],style:{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%,0 47%,25% 47%,25% 32%,0 32%)'}};
  const wingPlace={shape:'part',art:'wing',at:bird[3].at};
  const toes={shape:'part',art:'feet',at:bird[0].at};
  const bill={shape:'part',art:'beak',at:[228,170,83,75]};
  register('bird-close',lines,{
    view:'perch',words:['wing','feet','beak'],later:{2:['duck'],3:['heron']},
    art:['flight','wings','bend','dip'],demoDrop:{berry:robin.bend},
    show:show(3,'perch',[],async(o,b)=>{
      await robin.arrive(b);b.handles({wing:wingTab});await o.say('This is its *wing*.');await o.open('wing');
      await Promise.all([robin.do(b),o.say('It flies with its wings.')]);await name(o,b,'wing',wing);o.bead();
      b.clearSpots();await Promise.all([o.say('These are its *feet*.'),wind(b)]);await name(o,b,'feet',feet,'They hold on.');o.bead();
      await give(o,b,'berry',[191,483,110],'I give it a *berry*.');
      await name(o,b,'beak',beak,'It eats with its *beak*.');o.bead();
    }),
    arrive:{
      2:show(1,'pond',swim,async(o,b)=>{await Promise.all([o.say('This is a *duck*. Its feet push the water.'),duck.arrive(b)]);o.bead();}),
      3:show(1,'pond',tall,async(o,b)=>{await Promise.all([o.say('This is a *heron*. It catches fish with its beak.'),heron.arrive(b)]);o.bead();})
    },
    yours:[
      free('Open its *wing*.',flap),free('Hang up its name: *wing*.',names(null,{wing})),
      free('Give it the *berry*.',{...berry,async win(b){
        if(Kit.soundsOn()){const chirp=new Audio('living-things/robin.mp3');chirp.volume=.4;chirp.play().catch(()=>{});}
        await robin.rest(b);await b.say('It ate your *berry*.');
      }})
    ]
  },{
    'l5-tag-beak':names(bird,{beak,feet},['beak']),
    'l5-berry':{...berry,spots:{...berry.spots,feet:{at:[398,498,161,113]}}},
    'l5-tag-feet':names(bird,{feet,wing},['feet']),
    'l5-fly':flap,
    'l5-hold':tap(bird,'feet',{feet:[388,488,201,140],wing:[515,285,295,207]},{before:wind}),
    'l5-tag-duck':names([...swim,p('robin',[163,176,165])],{duck:tag(523,321,709,169),robin:tag(154,180,212,56)},['duck'],[],pond),
    'l5-build':put([bird[1],head],{wing:'wing',feet:'feet',beak:'beak'},{wing:wingPlace,feet:toes,beak:bill}),
    'l5-duck-feet':put(swim,{duckFeet:'feet'},{feet:[577,477,210,116]},['feet'],pond),
    'l5-duck-eat':put(swim,{weed:'beak'},{beak:[367,335,119],feet:[556,439,150,100],wing:[609,314,147]},[],{...pond,land:feed('weed')}),
    'l5-tag-parts':names(swim,{beak:tag(357,331,160,253),wing:tag(582,326,730,205)},['beak','wing'],[],pond),
    'l5-tag-heron':names([...tall,p('duck',[733,413,221])],{heron:tag(451,224,173,120),duck:tag(727,379,718,242)},['heron'],[],pond),
    'l5-fish':put(tall,{fish:'beak'},{beak:[361,163,151,107],feet:[483,477,148,95],wing:[555,276,141]},[],{...pond,land:feed('fish')}),
    'l5-beaks':match('Beak'),'l5-feet':match('Feet'),
    'l5-reeds':put([{...tall[0],style:{clipPath:'inset(70% 0 0)'}},p('reeds',[485,203,497,410],'reeds',{objectFit:'fill'})],{heron:'reed'},{reed:[461,297,279,358]},['robin','duck'],{...pond,async land(b){b.world.get('heron').style.clipPath='';const el=b.world.get('reeds');el.style.transformOrigin='bottom';await motion(el,[{rotate:'0deg'},{rotate:'70deg',opacity:0}],1200);el.remove();}})
  });
})();
