(() => {
  const lines = [
    ["ph-bin", 1, "put", "What goes in the *bin*?", "A leaf rots. It can stay on the grass.", "Yes! Now the grass is clean."],
    ["ph-tag-litter", 1, "tag", "Hang up the word *litter*.", "People dropped it here.", "Yes! That is litter."],
    ["ph-tag-poll", 1, "tag", "Hang up the word *pollution*.", "It makes the stream dirty.", "Yes! The water is dirty."],
    ["ph-pipe", 1, "open", "*Stop* the dirty water.", "Close the pipe.", "Yes! The stream gets clean again."],
    ["ph-sort", 1, "sort", "*Litter*, or from nature?", {"@drinkCan": "It is made of metal.", "@emptyBottle": "It is made of plastic.", "@autumnLeaf": "It fell from a tree.", "feather": "It came from a bird."}, "Yes! People made two of them."],
    ["ph-tag-gap", 2, "tag", "Hang up the word *gap*.", "It is a small way through the fence.", "Yes! That is a gap."],
    ["ph-fence", 2, "open", "Help the *hedgehog* get to the next garden.", "Slide the little board up.", "Yes! Now it can walk through."],
    ["ph-hedge", 2, "care", "The hedge is gone. What can we *plant*?", "A fence has no leaves and no berries.", "Yes! A new hedge can grow."],
    ["ph-pond", 2, "care", "The new *pond* is empty. What goes in?", "Soil fills the hole up again.", "Yes! Rain water is best."],
    ["ph-out", 2, "tap", "Where can a hedgehog climb *out* of the pond?", "It is too steep on that side.", "Yes! It walks up the stones."],
    ["ph-tag-nr", 3, "tag", "Hang up the words *nature reserve*.", "People look after plants and animals here.", "Yes! That is a nature reserve."],
    ["ph-bees", 3, "build", "Make a *home* for wild bees.", {"@beeBlock": "It is the big block at the bottom.", "@beeStems": "They lie on top of the wood.", "@beeRoof": "It keeps the rain out."}, "Yes! Bees can nest in the holes."],
    ["ph-path", 3, "put", "Where can people *walk* here?", "A bird has its nest there.", "Yes! The nest is left in peace."],
    ["ph-help", 3, "sort", "Does it *help* animals, or harm them?", {"@bushes": "Birds can nest in it.", "@beeHouse": "Bees can nest in it.", "@drinkCan": "Animals can't eat it or live in it.", "@dirtyBand": "Fish need clean water."}, "Yes! People can help a lot."],
    ["ph-tag-all", 3, "tag", "Hang up all three *words*.", {"litter": "It belongs in the bin.", "pollution": "It is in the water.", "nature reserve": "People look after this place."}, "Yes! You know how people can help."]
  ];
  const {piece:p,tag,put,names,tap,build,open,handle,show,free,register}=Book;
  const {motion}=Garden;
  const can='@drinkCan',bottle='@emptyBottle',bin='@parkBin',band='@dirtyBand',bush='@bushes';
  const bank='@brookBank',meadow='@reserveField',fence='@parkFence',hog='@hedgehog';
  const demo=(n,s,act,bg=bank)=>show(n,'garden',s,act,bg);
  const trash=[p('can',[319,325,69,108],can,{rotate:'67deg'}),p('bottle',[449,324,72,132],bottle,{rotate:'-65deg'})];
  const basket=p('bin',[228,171,133,167],bin);
  const pipe=[p('pipe',[650,297,181,156],'@outPipe'),p('cap',[665,343,98,58],'@pipeCap',{rotate:'-58deg'})];
  const pollution=p('brown',[318,445,636,160],band,{clipPath:'inset(0 0 0 27%)'});
  const fish=x=>p('brookFish',[x,463,149,68],'stickleback');
  const clean=[basket,fish(350),...pipe],dirty=[basket,fish(793),...pipe,pollution];
  const tags={litter:tag(386,311,490,132),pollution:tag(488,487,653,545)};
  const shut=(b,t)=>{
    const el=b.world.get('cap');delete el.dataset.sign;
    el.style.rotate=(-58+58*t)+'deg';el.style.translate=(-70*t)+'% '+(56*t)+'%';
  };
  const lid=handle('tab',[731,304],[588,390],{layers:['cap'],travel:0,ms:870,paint:shut});
  async function flush(b){
    const el=b.world.get('brown');if(!el)return;
    await motion(el,[{clipPath:'inset(0 0 0 27%)'},{clipPath:'inset(0 10% 0 27%)'},{clipPath:'inset(0 73% 0 27%)'}],1370);
    el.remove();
  }
  async function swim(b){
    const el=b.world.get('brookFish');delete el.dataset.sign;
    el.style.scale='-1 1';
    await motion(el,[{translate:'0 0'},{translate:'-130% -41%'},{translate:'-293% 0'}],1060);
    el.style.translate='-293% 0';
  }
  async function clear(b){await flush(b);await swim(b)}
  async function tidy(b){
    // The words leave with the things they name, so no pin is left pointing at nothing.
    for(const word of ['litter','pollution']){
      const el=b.world.labels.querySelector('[data-id="'+word+'"]');
      if(el)motion(el,[{opacity:1},{opacity:0}],400).then(()=>el.remove());
    }
    for(const id of ['can','bottle']){
      const el=b.world.get(id);if(!el)continue;
      await motion(el,[{scale:'1'},{translate:(id==='can'?'-129%':'-301%')+' -185%',scale:'.45'},
        {translate:(id==='can'?'-129%':'-301%')+' -145%',scale:'0'}],585);
      el.remove();
    }
    if(b.world.get('brown')){shut(b,1);await clear(b)}
  }
  const binTask=put(clean,{[can]:'bin',[bottle]:'bin'},{bin:[228,150,165,159]},[],{
    land:async(b,id)=>{
      const el=b.add('drop'+id,[228,109,57,92],id);
      await motion(el,[{translate:'0 -58%'},{translate:'0 22%',scale:'0'}],510);el.remove();
    }
  });
  binTask.spots.bin.holds=2;
  const pipeTask=open(dirty,{cap:lid});
  async function happy(b){
    await clear(b);
    const bird=b.add('heron',[444,294,155,228],'heron');
    await motion(bird,[{translate:'-124% -190%'},{translate:'-38% -47%'},{translate:'0 0'}],1190);
  }
  const arch={clipPath:'polygon(0 0,100% 0,100% 100%,69% 100%,69% 74%,68% 61%,65% 53%,61% 50%,57% 53%,54% 61%,53% 74%,53% 100%,0 100%)'};
  const rails=p('rails',[450,287,900,270],fence,arch);
  const gate=p('board',[550,342,181,164],'@slideBoard');
  const animal=p('sniffer',[754,450,186,115],hog);
  const raise=handle('tab',[550,352],[550,197],{layers:['board'],ms:1270,travel:-87});
  async function through(b){
    const el=b.world.get('sniffer');delete el.dataset.sign;
    await motion(el,[{translate:'0 0'},{translate:'-38% -3%',rotate:'4deg'},{translate:'-73% 0'},{translate:'-109% -39%',scale:'.62'}],1590);
    el.style.translate='-109% -39%';el.style.scale='.62';
    b.world.get('rails').before(el);
    await motion(el,[{translate:'-109% -39%'},{translate:'-161% -67%',scale:'.47'}],1100);
    el.remove();
  }
  const prairie=p('sign',[432,232,169,256],'@birdPost');
  const little=p('rails',[730,293,335,119],fence,{...arch,objectFit:'fill'});
  const dug=p('hollow',[436,398,724,327],'@newPool');
  const pool=p('pool',[461,417,590,253],'@pondSurface',{clipPath:'polygon(0 0,100% 0,100% 100%,34% 100%,1% 19%)'});
  const reserve=[p('water',[556,461,449,186],'@poolFull'),prairie];
  const home={'@beeBlock':[453,420,299,165],'@beeStems':[453,283,299,110],'@beeRoof':[453,169,346,122]};
  const help=Board.groupSigns({helps:[bush,'@beeHouse'],harms:[can,band]});
  const parts=Object.entries(home).map(([art,[x,y,w,h]])=>[art,50,50+(y-303)/4.4,w/4.4,h/4.4]);
  const streamCard=[['@outPipe',77,32,45,42],[band,43,63,84,30]];
  const place=help.land;
  help.land=(b,id,spot)=>{
    if(id!=='@beeHouse'&&id!==band)return place(b,id,spot);
    const [x,y,w]=b.seat(spot);
    for(const [a,u,v,width,height] of (id===band?streamCard:parts))b.add(a,[x,y+(v-50)*w/100,width*w/100,height*w/100],a);
  };
  const gapTag=tag(550,357,559,114);
  register('people-help',lines,{
    painting:bank,words:['litter','pollution'],later:{2:['gap'],3:['nature reserve']},
    art:[can,bottle,bin,band,bank,'@outPipe','@pipeCap','heron','stickleback','@groundBeetle'],
    cards:{'@beeHouse':parts,[band]:streamCard},
    show:demo(5,[basket,fish(350),...trash],async(o,b)=>{
      await Book.name(o,b,'litter',tags.litter,'People left *litter* here.');o.bead();
      b.clearSpots();b.setSpots(binTask.spots);b.setTray([can,bottle]);
      for(const s of trash){
        b.world.get(s.id).remove();await o.put(s.art,'bin');
      }
      const beetle=b.add('visitor',[361,342,67,43],'@groundBeetle');
      await Promise.all([motion(beetle,[{translate:'112% 0'},{translate:'0 0'}],1300),o.say('It goes in the *bin*.')]);o.bead();
      b.clearSpots();b.setTray([]);
      for(const s of [...pipe,pollution])Object.assign(b.add(s.id,s.at,s.art).style,s.style);
      const swimmer=b.world.get('brookFish');
      await Promise.all([motion(b.world.get('brown'),[{clipPath:'inset(0 0 0 99%)'},{clipPath:'inset(0 0 0 27%)'}],1790),
        motion(swimmer,[{translate:'0 0'},{translate:'140% 46%'},{translate:'297% 0'}],1490)]);
      swimmer.style.translate='297% 0';
      await Book.name(o,b,'pollution',tags.pollution,'Dirty water is *pollution*.');o.bead();
      b.clearSpots();b.setTray([]);b.handles({cap:lid});await o.open('cap');
      await Promise.all([flush(b),o.say('Now the water gets *clean*.')]);o.bead();
      swimmer.remove();b.add('brookFish',fish(793).at,'stickleback');
      await Promise.all([swim(b),o.say('The *fish* comes back.')]);o.bead();
    }),
    demoDrop:{[can]:b=>binTask.land(b,can),[bottle]:b=>binTask.land(b,bottle)},
    yours:[free('Put the *litter* in the bin.',binTask),free('Close the *pipe*.',pipeTask),
      free('Hang up the word *pollution*.',names(dirty,{pollution:tags.pollution},undefined,[],{before:b=>shut(b,1),win:happy}))],
    arrive:{
      2:demo(2,[rails,gate,animal],async(o,b)=>{
        await o.say('The *fence* is in the way.');o.bead();
        b.handles({board:raise});await Promise.all([o.open('board'),o.say('Now there is a *gap*.')]);o.bead();
      },'@lawn'),
      3:demo(2,reserve,async(o,b)=>{
        await Promise.all([Field.light(b.world.get('sign')),o.say('This place is a *nature reserve*.')]);o.bead();
        await o.say('People look *after* it.');o.bead();
      },meadow)
    },
    cover(w){
      const gap=w.piece('hedgeArch',[838,316,48,34],'@mouseDen');
      gap.style.filter='brightness(.58) saturate(.58)';
    }
  },{
    'ph-bin':{...binTask,tray:[can,bottle,'@autumnLeaf']},
    'ph-tag-litter':names([...dirty,...trash],tags,['litter'],[],{restore:tidy}),
    'ph-tag-poll':names([...dirty,...trash],tags,['pollution'],[],{restore:tidy}),
    'ph-pipe':{...pipeTask,win:clear},
    'ph-sort':Board.groupSigns({litter:[can,bottle],'from nature':['@autumnLeaf','feather']}),
    'ph-tag-gap':names([rails,{...trash[0],at:[313,466,64,100]}],{gap:gapTag,litter:tag(319,466,184,267)},['gap'],[],{painting:'@lawn',restore:tidy}),
    'ph-fence':open([rails,gate,animal],{board:raise},{painting:'@lawn',win:through}),
    'ph-hedge':put([p('ground',[448,460,605,153],'wet',{objectFit:'fill'})],{[bush]:'soil'},{soil:[450,426,469,120]},[fence],
      {painting:'@lawn',land:async b=>{
        await b.grow('young',[450,349,472,219],{art:bush});
        b.world.get('ground').parentElement.append(b.world.get('ground'));
      }}),
    'ph-pond':put([dug,{...pool,style:{...pool.style,scale:'0'}}],{'@rainCloud':'sky'},{sky:[450,116,299,169]},['dry'],
      {painting:'@lawn',land:Board.fillPond}),
    'ph-out':tap([dug,pool],'stones',{stones:[227,403,252,184],steep:[678,344,174,170]},
      {painting:'@lawn',win:b=>motion(b.add('climber',[132,274,154,94],hog),[{translate:'116% 166%'},{translate:'57% 86%'},{translate:'0 0'}],1390)}),
    'ph-tag-nr':names([...reserve,little],{'nature reserve':tag(430,190,349,57),gap:tag(769,335,730,150)},['nature reserve'],[],{painting:meadow}),
    'ph-bees':{...build([],home),painting:meadow},
    'ph-path':put([...reserve,p('bush',[736,305,344,153],'hedge'),p('nest',[722,315,115,73])],{'@standingChild':'path'},
      {path:[235,315,132,268],nest:[724,308,169,154]},[],{painting:meadow,byPlace:true}),
    'ph-help':{...help,painting:meadow},
    'ph-tag-all':names([...dirty,trash[0],p('sign',[789,216,141,213],'@birdPost')],
      {litter:tag(321,329,490,140),pollution:tags.pollution,'nature reserve':tag(779,153,699,63)},undefined,[],{restore:tidy})
  });
})();
