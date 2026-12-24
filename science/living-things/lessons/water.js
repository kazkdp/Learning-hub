(() => {
  const lines = [
    ["l6-tag-shore", 1, "tag", "Hang up the word *seashore*.", "Look for the waves.", "Yes! That is the seashore."],
    ["l6-crab-home", 1, "put", "Take the *crab* home.", "It lives where the waves are.", "Yes! The crab lives at the seashore."],
    ["l6-tag-pond", 1, "tag", "Hang up the word *pond*.", "It is small and still, in the garden.", "Yes! That is the pond."],
    ["l6-frog-home", 1, "put", "Take the *frog* home.", "It lives where the water is still.", "Yes! The frog lives by the pond."],
    ["l6-waves", 1, "tap", "Which one has *waves*?", "Watch the water.", "Yes! The sea has waves."],
    ["l6-reeds", 2, "put", "Where do the *reeds* grow?", "They grow in still water.", "Yes! At the edge of the pond."],
    ["l6-weed", 2, "put", "Where does the *seaweed* grow?", "The crab hides under it.", "Yes! It grows in the sea."],
    ["l6-find", 2, "open", "Find the *crab*. What can you lift?", "Pull a tab and look.", "Yes! It was under there."],
    ["l6-tag-crab", 2, "tag", "Hang up the word *crab*.", "It has claws.", "Yes! That is the crab."],
    ["l6-duck", 2, "put", "The duck swims on *still water*. Where does it go?", "Waves are not still.", "Yes! The pond is still."],
    ["l6-park", 3, "tag", "A new place! Hang up its *name*.", "Look at the water. It is still, with trees.", "Yes! This is a pond too."],
    ["l6-rocky", 3, "tag", "A new place! Hang up its *name*.", "Look at the water. It has waves.", "Yes! This is a seashore too."],
    ["l6-sort", 3, "sort", "Take them all *home*.", {"frog": "It lives in still water.", "reeds": "They grow at a pond.", "crab": "It hides under seaweed.", "seaweed": "It grows in the sea."}, "Yes! Everybody is home."],
    ["l6-lost", 3, "tap", "Who is *lost* here?", {"frog": "The frog lives here.", "duck": "The duck lives here."}, "Yes! The crab goes home now."],
    ["l6-make", 3, "build", "Make a *seashore*.", {"sea": "It goes behind the sand.", "shell": "It lies on the sand.", "seaweed": "It lies on the sand.", "reeds": "Reeds grow at a pond."}, "Yes! You made a seashore."]
  ];
  const {piece:p,tag,put,names,tap,build,open,handle,free,show,name,give,register}=Book;
  const {frog,crab,wave,rings}=Actors;
  const pond=tag(514,407,235,195),seashore=tag(540,311,696,124),crabTag=tag(446,435,684,517);
  const pair=['pond','shore'],wide=typeof matchMedia==='undefined'||!matchMedia('(max-width:540px)').matches;
  const boxes=wide?{pond:[220,331,401,406],seashore:[680,331,401,406]}:{pond:[450,152,790,254],seashore:[450,453,790,254]};
  const windows=Object.fromEntries(Object.entries(boxes).map(([k,at])=>[k,{at,shape:'bin'}]));
  const labels=wide?{pond:tag(234,395,212,172),seashore:tag(691,355,688,148)}:{pond:tag(510,207,234,97),seashore:tag(484,529,691,399)};
  const coast={painting:'shore'};
  const wildlife=[p('frog',[139,241,180,145])];
  const rock=[430,432,225],weed=p('seaweed',[436,411,350,248]);
  const hidden=[p('crab',rock),weed];
  const lift=handle('swing',[541,457],[712,298],{angle:66,paint(b){b.world.get('seaweed').style.transformOrigin='right';},after:b=>crab.arrive(b,rock)});
  const find=open(hidden,{seaweed:lift},coast);
  async function land(b,id,s){
    const [x,y,w,h]=s.holds?b.seat(s):s.at;
    const at=[x,y+(wide?91:53),Math.min(w*.74,182),Math.min(h*.59,169)];
    if(id==='crab'){
      await crab.arrive(b,at);await crab.do(b,[at[0],at[1]-18,195,154]);
    }else{
      const el=b.add(id,at);
      el.style.transformOrigin='bottom';
      if(id==='frog'||id==='duck')await Promise.all([rings(b,x,at[1]+37),Actors[id].rest(el)]);
      else await Garden.motion(el,[{scale:'.25 .05'},{scale:'1 1.04',rotate:'6deg'},{scale:'1'}],1210);
    }
  }
  const home=(id,dest)=>put([],{[id]:dest},windows,[],{painting:pair,land});
  const compare={painting:pair,before:b=>Promise.all([wave(b,wide?[680,299,440,137]:[450,427,890,93]),rings(b,wide?211:443,wide?374:177)])};
  const location=(id,painting)=>put([],{[id]:'name'},{name:tag(454,355,453,148)},[id==='pond'?'seashore':'pond'],{painting});
  const make=build([p('sand',[450,459,900,282],'sand',{objectFit:'fill'})],{sea:[450,254,900,172],shell:[260,454,158],seaweed:[622,452,262,179]});
  register('pond-shore',lines,{
    words:['pond','seashore','crab'],art:['jump','drop','pond','sea','seaweed'],
    demoDrop:{crab:(b,s)=>land(b,'crab',s)},
    show:show(4,'garden',[],async(o,b)=>{
      await b.scene('pond','garden',wildlife);await o.say('This is the *pond*.');await o.point(b.world.get('frog'));
      await Promise.all([o.rest(),frog.arrive(b)]);await name(o,b,'pond',pond,'*Pond*.');o.bead();
      await b.scene('garden','shore',[]);await o.say('This is the *seashore*.');
      await Promise.all([wave(b),o.say('The sea has *waves*.')]);await name(o,b,'seashore',seashore);o.bead();
      b.clearSpots();await b.draw(hidden);b.handles({seaweed:lift});await o.say('Who is under the *seaweed*?');await o.open('seaweed');
      await crab.arrive(b,rock);await name(o,b,'crab',crabTag,'A *crab*.');o.bead();
      await b.scene('garden',pair,[]);await give(o,b,'crab',windows.seashore,'I take the crab *home*.');o.bead();
    }),
    yours:[
      free('Lift the *seaweed*.',find),free('Hang up its name: *crab*.',names(null,{crab:crabTag},['crab'],[],coast)),
      free('Take the *crab* home.',put([],{crab:'seashore'},{seashore:windows.seashore},[],{painting:pair,land,win:b=>b.say('It lives at the *seashore*.')}))
    ]
  },{
    'l6-tag-shore':names([],labels,['seashore'],[],compare),
    'l6-crab-home':home('crab','seashore'),
    'l6-tag-pond':names([],labels,['pond'],[],{painting:pair}),
    'l6-frog-home':home('frog','pond'),
    'l6-waves':tap([],'seashore',boxes,compare),
    'l6-reeds':home('reeds','pond'),'l6-weed':home('seaweed','seashore'),
    'l6-find':open([...hidden,p('shell',[144,411,162]),p('stone',[746,415,166])],{seaweed:lift,shell:handle('swing',[162,469],[85,305],{required:false}),stone:handle('swing',[759,465],[689,327],{required:false})},coast),
    'l6-tag-crab':names([hidden[0],p('seaweed',[209,353,231])],{crab:crabTag,seaweed:tag(195,330,208,152)},['crab'],[],coast),
    'l6-duck':home('duck','pond'),
    'l6-park':location('pond','park'),'l6-rocky':location('seashore','rocky'),
    'l6-sort':put([],{frog:'pond',reeds:'pond',crab:'seashore',seaweed:'seashore'},Object.fromEntries(Object.entries(windows).map(([id,s])=>[id,{...s,holds:2}])),[],{painting:pair,land}),
    'l6-lost':tap([...wildlife,p('crab',[527,466,195]),p('duck',[714,307,224])],'crab',{crab:[527,466,195],frog:[139,241,180],duck:[714,307,224]},{view:'pond',async win(b){await b.scene('garden','shore',[]);await crab.arrive(b,rock);}}),
    'l6-make':{...make,tray:[...make.tray,'reeds'],painting:'shore',win:b=>wave(b)}
  });
})();
