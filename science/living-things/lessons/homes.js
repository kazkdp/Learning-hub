(() => {
  const lines = [
    ["l4-tag-snail", 1, "tag", "Hang up the word *snail*.", "It has a shell.", "Yes! That is the snail."],
    ["l4-find-worm", 1, "open", "Find the *worm*. Open the soil.", "Pull the tab.", "Yes! The worm lives in the soil."],
    ["l4-tag-worm", 1, "tag", "Hang up the word *worm*.", "It is long and thin.", "Yes! That is the worm."],
    ["l4-tag-lady", 1, "tag", "Hang up the word *ladybird*.", "It is small and red, with spots.", "Yes! That is the ladybird."],
    ["l4-snail-home", 1, "put", "Take the *snail* home.", "It lives where it is cool, under a leaf.", "Yes! It lives under the leaf."],
    ["l4-worm-home", 2, "put", "Take the *worm* home.", "It makes tunnels.", "Yes! It lives in the soil."],
    ["l4-lady-home", 2, "put", "Take the *ladybird* home.", "It looks for greenfly on the plant.", "Yes! It lives on the plant."],
    ["l4-trail", 2, "open", "Follow the *shiny trail*. Find the snail.", "Look where the shiny line goes.", "Yes! The trail goes to the snail."],
    ["l4-snail-eats", 2, "care", "What does the snail *eat*?", {"stone": "A snail does not eat stones.", "greenfly": "The ladybird eats those."}, "Yes! The snail eats the leaf."],
    ["l4-lady-eats", 2, "care", "What does the ladybird *eat*?", {"leaf": "The snail eats leaves.", "stone": "A ladybird does not eat stones."}, "Yes! It eats greenfly."],
    ["l4-all-home", 3, "sort", "Take them all *home*.", {"snail": "It lives where it is cool.", "worm": "It makes tunnels.", "ladybird": "It looks for greenfly."}, "Yes! Everybody is home."],
    ["l4-tunnel", 3, "put", "Who made this *tunnel*?", {"snail": "The snail leaves a shiny trail.", "ladybird": "The ladybird walks on the plant."}, "Yes! The worm made it."],
    ["l4-hide", 3, "put", "The robin eats worms. *Hide* the worm.", "The robin can see it there.", "Yes! It is safe in the soil."],
    ["l4-tag-all", 3, "tag", "Hang up all three *names*.", {"snail": "It has a shell.", "worm": "It is long and thin.", "ladybird": "It has spots."}, "Yes! Snail, worm, ladybird."],
    ["l4-who-plant", 3, "tap", "Who lives on the *plant*?", {"snail": "The snail lives under the leaf.", "worm": "The worm lives in the soil."}, "Yes! The ladybird."]
  ];
  const {piece:p,tag,put,names,tap,open,handle,free,show,name,give,register}=Book;
  const {motion}=Garden;
  const {snail,worm,ladybird}=Actors;
  const fill={objectFit:'fill'};
  const floor=[450,438,900,310],under=[175,209,341,200];
  const base=[...Bean.parts('low','tall').filter(p=>['vine','trio0'].includes(p.id)),p('tunnel',floor,'tunnel',fill),p('right',[574,127,350,225])];
  const low=p('low',under,'low',{transformOrigin:'left',...fill});
  const soil=p('soilFront',floor,'soilFront',fill);
  const swing=p('swingLeaf',[586,120,242,251],'swingLeaf',{transformOrigin:'bottom',...fill});
  const aphids=p('greenfly',[644,83,76]);
  const places={snail:[169,263,167,117],worm:[402,465,258,101],ladybird:[565,124,105]};
  const animals=Object.entries(places).map(([id,at])=>p(id,at));
  const all=[...base,aphids,...animals];
  const snailTag=tag(165,249,173,101),wormTag=tag(414,464,695,500),ladyTag=tag(568,134,724,263);
  const leaf=handle('swing',[242,249],[95,74],{angle:-48,after:b=>snail.arrive(b)});
  const ground=handle('flap',[593,325],[593,534],{after:b=>worm.arrive(b)});
  const find=handle('swing',[608,115],[791,224],{angle:71,after:b=>ladybird.arrive(b)});
  const shade=[...base,low];
  const destinations={leaf:[171,281,190,114],tunnel:[405,463,281,118],plant:[565,134,170]};
  async function home(b,id){
    b.add(id,places[id]);
    if(id==='snail')await snail.do(b);
    else await Actors[id].arrive(b);
  }
  const back=put(shade,{snail:'leaf'},{leaf:destinations.leaf},[],{land:home});
  const hidden=[...base,p('shell',[210,246,116],'tucked'),low,soil,swing];
  const trail=[0,1,2].map(i=>p('leaf'+i,[152+298*i,220,282,199],i===1?'left':'low',fill));
  const lift=i=>handle('swing',[207+298*i,253],[99+298*i,72],{angle:-70,required:i===2,after:i===2?b=>snail.arrive(b,[740,255,161]):null});
  const log=p('robin',[639,174,166]);
  register('garden-animals',lines,{
    view:'low',words:['snail','worm','ladybird'],art:['tucked','flying','loose','snail','worm','ladybird','sun','rays'],
    demoDrop:{snail:b=>home(b,'snail')},
    show:show(4,'low',hidden,async(o,b)=>{
      b.handles({low:leaf});await o.say('Who is under the *leaf*?');await o.open('low');await snail.arrive(b);
      await name(o,b,'snail',snailTag,'A *snail*.');o.bead();
      b.clearSpots();b.add('worm',places.worm);b.world.get('soilFront').before(b.world.get('worm'));
      b.handles({soilFront:ground});await o.say('Who is in the *soil*?');await o.open('soilFront');await worm.arrive(b);
      await name(o,b,'worm',wormTag,'A *worm*.');o.bead();
      b.clearSpots();
      const cover=b.world.get('swingLeaf');
      cover.before(b.add('greenfly',aphids.at),b.add('ladybird',places.ladybird));
      b.handles({swingLeaf:find});await o.say('Who is on the *plant*?');await o.open('swingLeaf');await ladybird.arrive(b);
      await name(o,b,'ladybird',ladyTag,'A *ladybird*.');o.bead();
      await b.scene('low','garden',shade);
      b.add('rays',[731,96,150]);b.add('sun',[731,96,104]);
      await give(o,b,'snail',destinations.leaf,'The Sun is hot. I take the snail *home*.');o.bead();
    }),
    yours:[
      free('Lift the *leaf*.',open(hidden,{low:leaf})),
      free('Hang up its name: *snail*.',names(null,{snail:snailTag})),
      free('Take the *snail* home.',{...back,win:b=>b.say('It lives under the *leaf*.')})
    ]
  },{
    'l4-tag-snail':names(all,{snail:snailTag,ladybird:ladyTag},['snail']),
    'l4-find-worm':open([...base,animals[1],soil],{soilFront:ground}),
    'l4-tag-worm':names(all,{worm:wormTag,snail:snailTag},['worm']),
    'l4-tag-lady':names(all,{snail:snailTag,ladybird:ladyTag},['ladybird']),
    'l4-snail-home':{...back,spots:{...back.spots,tunnel:{at:destinations.tunnel}}},
    'l4-worm-home':put(shade,{worm:'tunnel'},destinations,[],{land:home}),
    'l4-lady-home':put([...shade,aphids],{ladybird:'plant'},destinations,[],{land:home}),
    'l4-trail':open([p('shell',[769,247,103],'tucked'),...trail,soil],{leaf0:lift(0),leaf1:lift(1),leaf2:lift(2)},{before:b=>Actors.trail(b,[580,300,479,92])}),
    'l4-snail-eats':put([...base,p('snail',[439,222,320])],{leaf:'mouth'},{mouth:[277,217,136]},['stone','greenfly'],{async land(b){b.add('leaf',[255,203,132]);await Actors.eat(b,'snail','leaf');}}),
    'l4-lady-eats':put([...base,animals[2]],{greenfly:'mouth'},{mouth:[573,86,140]},['leaf','stone'],{async land(b){b.add('greenfly',[586,78,89]);await ladybird.do(b);}}),
    'l4-all-home':put(shade,{snail:'leaf',worm:'tunnel',ladybird:'plant'},destinations,[],{land:home}),
    'l4-tunnel':put(shade,{worm:'tunnel'},{tunnel:destinations.tunnel},['snail','ladybird'],{land:home}),
    'l4-hide':put([...shade,log],{worm:'tunnel'},{leaf:[169,153,178,100],grass:[389,215,151,94],tunnel:destinations.tunnel},[],{
      before:b=>motion(b.world.get('robin'),[{rotate:'0deg'},{rotate:'-9deg'},{rotate:'0deg'}],650),
      async land(b){await home(b,'worm');const el=b.world.get('robin');await motion(el,[{translate:'0 0'},{translate:'90% -55%'},{translate:'210% -12%'}],1020);el.remove();}
    }),
    'l4-tag-all':names(all,{snail:snailTag,worm:wormTag,ladybird:ladyTag}),
    'l4-who-plant':tap(all,'ladybird',places)
  });
})();
