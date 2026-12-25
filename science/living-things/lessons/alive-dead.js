(() => {
  const lines = [
    ["ad-rewind",1,"open","Was the brown leaf ever *alive*? Go back in time.","Pull the strip back.","Yes! It was on the tree."],
    ["ad-tag-dead",1,"tag","Hang up the word *dead*.","It was alive once.","Yes! The leaf is dead."],
    ["ad-stone",1,"open","Was the stone ever *alive*? Go back in time.","Pull the strip back.","Yes! It was always a stone."],
    ["ad-tag-never",1,"tag","Hang up the words *never alive*.","It was always a stone.","Yes! The stone was never alive."],
    ["ad-sort-1",1,"sort","Put each one in its *place*.",{"@greenLeaf":"It is on the tree.","@autumnLeaf":"It fell and dried.","stone":"It was always a stone."},"Yes! Alive, dead, never alive."],
    ["ad-log",2,"open","Was the log ever *alive*?","Pull the strip back.","Yes! It was a tree."],
    ["ad-log-put",2,"put","Where does the *log* go?",{"0":"It has no leaves. It cannot grow.","2":"It was a tree once."},"Yes! The log is dead."],
    ["ad-snail",2,"put","The snail is very *still*. Where does it go?","Wait and watch. Its eyes come out.","Yes! It is alive. It was resting."],
    ["ad-sort-2",2,"sort","Alive, dead or *never alive*?",{"robin":"It is alive. It grows.","@oak":"It is alive. It grows.","twig":"It fell off the tree.","stone":"It was always a stone."},"Yes! You sorted them."],
    ["ad-odd",2,"tap","Which one was *never* alive?","They came from a tree.","Yes! A marble was never alive."],
    ["ad-spoons",3,"open","Go back in time. Where did the *wooden* spoon come from?","Pull the strip back.","Yes! It was a tree."],
    ["ad-spoon-put",3,"sort","Was it ever *alive*?",{"@woodSpoon":"It was made from a tree.","@metalSpoon":"It was never alive."},"Yes! One was a tree."],
    ["ad-living",3,"care","Show it is *alive*. Help it grow.","Water won't make it grow.","Yes! Living things grow."],
    ["ad-sort-3",3,"sort","Put them *all* away.",{"seedling":"It is alive. It grows.","snail":"It is alive. It grows.","@woodSpoon":"It was a tree.","@metalSpoon":"It was never alive."},"Yes! All in the right place."],
    ["ad-tag-all",3,"tag","Hang up all three *words*.",{"alive":"It grows.","dead":"It was alive once.","never alive":"Always a stone."},"Yes! You know all three."]
  ];
  const {piece:p,tag,put,names,tap,open,handle,show,free,register}=Book;
  const lawn='@lawn',tree=p('oak',[262,238,468,435],'@oak');
  const leaf=p('leaf',[551,392,135,128],'@autumnLeaf',{rotate:'49deg'});
  const stone=p('stone',[676,394,186,139]);
  const oak=[tree,leaf];
  const pebble=[tree,p('autumn',tree.at,'@oakBrown',{opacity:0}),p('grass',[491,391,187,117],'@tuft1'),stone];
  const log=[p('hedge',[440,288,931,265]),p('log',[458,382,319,148],'@oldLog'),
    p('young',[458,234,395,395],'@oak',{transformOrigin:'bottom',scale:'0'})];
  const spoons=[p('table',[458,381,850,170],'@tray',{objectFit:'fill'}),
    p('metal',[238,378,325,115],'@metalSpoon'),p('wood',[662,378,325,115],'@woodSpoon'),
    p('young',[662,230,358,359],'@oak',{transformOrigin:'bottom',scale:'0'})];
  const tags={alive:tag(275,145,164,70),dead:tag(551,389,621,211),'never alive':tag(684,391,692,514)};
  const three=[tree,p('leaf',[399,450,127,111],'@autumnLeaf'),stone];
  const own={...tags,dead:tag(403,446,272,539)};
  const groups=['alive','dead','never alive'];
  const sort=(items,places=groups,land)=>Board.places(items,places,land);
  const each=sort({'@greenLeaf':'alive','@autumnLeaf':'dead',stone:'never alive'});
  const clamp=x=>Math.max(0,Math.min(1,x));
  function leafTime(w,t){
    const el=w.get('leaf');
    el.style.translate=(-112*t+37*Math.sin(2*Math.PI*t))+'% '+(-167*t*t)+'%';
    el.style.rotate=(49-68*t+29*Math.sin(3*Math.PI*t))+'deg';
    el.style.scale=(.84+.16*t)+' '+(.74+.26*t);
    el.style.filter='hue-rotate('+63*t+'deg) saturate('+(1+.5*t)+') brightness('+(1+.19*t)+')';
  }
  function seasons(w,t){
    w.get('autumn').style.opacity=Math.sin(Math.PI*t);
    w.get('grass').style.transformOrigin='bottom';
    w.get('grass').style.scale='1 '+(1-.65*Math.sin(Math.PI*t));
  }
  const wood=id=>(w,t)=>{
    const item=w.get(id);
    item.style.rotate=(-90*clamp(t*1.5))+'deg';
    item.style.translate='0 '+(-85*t)+'%';
    item.style.scale=(1-.42*t)+' '+(1-.82*t);
    item.style.opacity=clamp((1-t)*4);
    w.get('young').style.scale=clamp((t-.48)*1.92);
  };
  // The thumb and the history both run from right (today) to left (before).
  function rewind(id,pics,paint,forward=false){
    const start=[763,525],end=[134,525];
    return handle('tab',forward?end:start,forward?start:end,{
      layers:[id],travel:0,ms:2650,paint:(b,t)=>Moves.rewind(b,forward?1-t:t,pics,paint)
    });
  }
  const branch=forward=>rewind('leaf',['@oak','@greenLeaf','@oakLeaf','@autumnLeaf','@autumnLeaf'],leafTime,forward);
  const still=rewind('stone',['stone','stone','stone','stone','stone'],seasons);
  const timber=rewind('log',['@oak','@oak','@oakBrown','@oldLog','@oldLog'],wood('log'));
  const spoon=rewind('wood',['@oak','@oak','@oldLog','@woodSpoon','@woodSpoon'],wood('wood'));
  const back=open(oak,{strip:branch(false)});
  const demo=(parts,scene,act)=>show(parts,'garden',scene,act,lawn);
  const hand=async(o,b,strip)=>{
    b.handles({strip});await o.open('strip');b.clearSpots();
  };
  const living=[p('soil',[375,443,231,116],'dry'),p('bean',[376,355,154,125],'seedling'),stone];
  async function drink(b){
    await b.water({x:375,top:406,to:451,async soak(){
      const wet=b.add('watered',[375,443,231,116],'wet');b.world.pieces.prepend(wet);
      await Garden.motion(b.world.get('soil'),[{opacity:1},{opacity:0}],1050);b.world.remove('soil');
    }});
    await Moves.days(b);await b.grow('newLeaf',[374,286,76,131],{art:'leaf'});
  }
  async function wake(b,key,spot){
    const [x,y]=spot.at;
    const el=b.add('snail',[x,y,174,121],'snail');
    await Garden.motion(el,[{clipPath:'inset(0 0 0 40%)'},{clipPath:'inset(0 0 0 36%)'},{clipPath:'inset(0)'}],1840);
  }
  register('alive-dead',lines,{
    painting:lawn,words:['dead','never alive'],known:['alive'],
    art:['@greenLeaf','@autumnLeaf','@oakLeaf','@oak','@oakBrown','@tuft1','stone','@tray','@tray2'],
    show:demo(4,oak,async(o,b)=>{
      await Promise.all([o.say('A leaf on the tree is *alive*.'),Field.wind(b.world.get('oak'))]);o.bead();
      await Promise.all([hand(o,b,branch(false)),o.say('It was alive once.')]);
      await hand(o,b,branch(true));b.world.remove('strip');
      await Book.name(o,b,'dead',tags.dead,'Now it is *dead*.');o.bead();
      b.clearSpots();await b.draw(pebble);await hand(o,b,still);b.world.remove('strip');
      await Book.name(o,b,'never alive',tags['never alive'],'The stone was *never alive*.');o.bead();
      b.clearSpots();await b.draw(each.scene);b.setSpots(Object.fromEntries(Object.entries(each.spots).map(([id,s])=>[id,{...s,filled:[each.tray[Number(id)]]}])));b.setTray(each.tray);
      await o.say('Alive. Dead. Never alive.');
      for(const item of each.tray)await o.put(item,each.put[item]);
      o.bead();await o.wait(770);
    }),
    yours:[
      free('Go back in *time*. Pull the strip.',{...back,async win(b){
        await b.rest(910);await Moves.returnHome(b,t=>leafTime(b.world,t),2190);
      }}),
      free('Hang up the word *dead*.',names(oak,{dead:tags.dead})),
      free('Put it in its *place*.',{...sort({'@autumnLeaf':'dead'}),async win(b){
        b.clearSpots();await b.draw([tree]);await Moves.days(b);
        await Field.wind(b.world.get('oak'));await b.grow('fresh',[406,173,91,109],{art:'@greenLeaf'});
      }})
    ],
    arrive:{
      2:demo(1,log,async(o,b)=>{await Promise.all([hand(o,b,timber),o.say('The log was a *tree*.')]);await o.say('It is dead.');o.bead();}),
      3:demo(1,spoons,async(o,b)=>{await Promise.all([hand(o,b,spoon),o.say('The wooden spoon was a *tree*.')]);
        await Promise.all([Field.light(b.world.get('metal')),o.say('The metal spoon was *never alive*.')]);o.bead();})
    },
    cover(w){
      w.piece('log',[485,384,142,65],'@oldLog');w.piece('stone',[792,387,68,52],'stone');
    }
  },{
    'ad-rewind':back,'ad-tag-dead':names(oak,{dead:tags.dead,alive:tags.alive},['dead']),
    'ad-stone':open(pebble,{strip:still}),
    'ad-tag-never':names(three,{dead:own.dead,'never alive':own['never alive']},['never alive']),
    'ad-sort-1':each,'ad-log':open(log,{strip:timber}),
    'ad-log-put':{...sort({'@oldLog':'dead'}),byPlace:{0:'It has no leaves. It cannot grow.',2:'It was a tree once.'}},
    'ad-snail':sort({snail:'alive'},['alive','dead'],wake),
    'ad-sort-2':sort({robin:'alive',twig:'dead',stone:'never alive','@oak':'alive'}),
    'ad-odd':tap([p('twig',[153,343,190]),p('marble',[450,365,153],'@marble'),p('leaf',[737,353,177],'@autumnLeaf')],
      'marble',{twig:[153,343,203],marble:[450,365,173],leaf:[737,353,193]}),
    'ad-spoons':open(spoons,{strip:spoon}),
    'ad-spoon-put':sort({'@woodSpoon':'dead','@metalSpoon':'never alive'},['dead','never alive']),
    'ad-living':put(living,{can:'bean'},{bean:[376,385,197,158],pebble:stone.at},[],{land:drink}),
    'ad-sort-3':sort({seedling:'alive','@woodSpoon':'dead','@metalSpoon':'never alive',snail:'alive'}),
    'ad-tag-all':names(three,own)
  });
})();
