(() => {
  const lines = [
    ["w-tag-dandelion", 1, "tag", "Hang up the word *dandelion*.", "It is yellow all over.", "Yes! That is the dandelion."],
    ["w-open", 1, "open", "It is dark. Make the flowers *open*.", "Pull the Sun up.", "Yes! They open in the light."],
    ["w-tag-daisy", 1, "tag", "Hang up the word *daisy*.", "It has white petals.", "Yes! That is the daisy."],
    ["w-night", 1, "put", "It is getting dark. Which daisy is it *now*?", "That one is open. It opens in the light.", "Yes! It closes in the dark."],
    ["w-white", 1, "tap", "Tap the flower with *white* petals.", "The dandelion is yellow all over.", "Yes! The daisy has white petals."],
    ["w-seeds", 2, "tap", "Which one has *seeds* that fly?", "Look for the white, round, fluffy one.", "Yes! The seeds fly away."],
    ["w-land", 2, "put", "Where can this *seed* grow?", "A seed grows in the soil.", "Yes! It can grow in the soil."],
    ["w-next", 2, "next", "The seed is in the soil. What comes *next*?", {"flower": "The leaves come first.", "seed ball": "That comes last of all."}, "Yes! A new dandelion grows."],
    ["w-leaf", 2, "put", "Which *leaf* is from the dandelion?", {"daisy leaf": "That one is round, like a spoon.", "blade of grass": "That is grass."}, "Yes! It has a zigzag edge."],
    ["w-order", 2, "order", "Put them in *order*.", "First the flower. Then it makes seeds.", "Yes! Flower, seeds, and away."],
    ["w-tag-buttercup", 3, "tag", "Hang up the word *buttercup*.", "It has five shiny petals.", "Yes! That is the buttercup."],
    ["w-five", 3, "put", "Which one has *five* petals?", "Count the petals.", "Yes! One, two, three, four, five."],
    ["w-look", 3, "open", "Look in the long grass. Find the *daisy*.", "Pull a tab and look.", "Yes! It was in the long grass."],
    ["w-tag-all", 3, "tag", "Hang up all three *names*.", {"daisy": "It has white petals.", "dandelion": "It is yellow all over.", "buttercup": "It has five petals."}, "Yes! You know them all."],
    ["w-both", 3, "sort", "Put them where they belong: *day* and *night*.", "Open in the light. Closed in the dark.", "Yes! Open by day, closed by night."]
  ];
  const {piece:p,tag,put,names,tap,order,open,handle,free,show,name,register}=Book;
  const {plant:a,light,grow}=Field;
  const {motion,wait}=Garden;
  const daisy=tag(282,283,146,125),dandelion=tag(586,263,540,94),buttercup=tag(730,304,726,119);
  const blooms=[a('daisy',[279,387,246,294]),a('dandelion',[581,362,290,348])];
  const three=[a('daisy',[151,392,222,264]),a('dandelion',[447,363,268,320]),a('buttercup',[731,393,230,268])];
  const names3={daisy:tag(151,297,187,100),dandelion:tag(450,248,450,511),buttercup};
  const sun=[p('rays',[749,98,145]),p('sun',[749,98,100])];
  const field=[...sun,...blooms];
  // Keep the rosette and the stalk still. The two sides of each flower
  // cup towards one another, each hinged just above the stem.
  const lightScene=[...sun,...blooms.flatMap(({id,at})=>{
    const joint=id==='daisy'?46:42;
    return [
      a(id,at,id,{clipPath:'inset('+joint+'% 0 0)'}),
      a(id+'Closed',at,id+'Closed',{opacity:0,clipPath:'inset(0 0 '+(99-joint)+'%)'}),
      ...[-1,1].map(side=>a(id+side,at,id,{
        clipPath:'inset(0 '+(side<0?49.7:0)+'% '+(99-joint)+'% '+(side<0?0:49.7)+'%)',
        transformOrigin:'50% '+joint+'%'
      }))
    ];
  })];
  function sunTab(up){
    return handle('tab',up?[782,282]:[782,120],up?[782,120]:[782,282],{travel:0,ms:2050,layers:['sun'],paint(b,t){
      const f=up?t:1-t,w=b.world;
      for(const id of ['rays','sun']){
        const el=w.get(id);el.style.translate='0 '+(1-f)*(id==='sun'?196:135)+'%';
        el.style.clipPath='inset(0 0 '+Math.max(0,100-155*f)+'%)';
      }
      w.land.style.filter='brightness(' + (.45+.55*f)+') saturate(' + (.58+.42*f)+')';
      for(const id of ['daisy','dandelion']){
        const closed=w.get(id+'Closed');
        const open=Math.max(0,Math.min(1,(f-(id==='daisy'?0:.08))*1.1));
        closed.style.opacity=1-Math.min(1,open*1.7);
        for(const side of [-1,1]){
          const half=w.get(id+side);
          half.style.rotate=(-side*24*(1-open))+'deg';
          half.style.scale=(.34+.66*open)+' '+(.84+.16*open);
          half.style.opacity=Math.min(1,open*2.7);
        }
      }
    }});
  }
  const tab=sunTab(true),day=open(lightScene,{sun:tab});
  const tufts=three.map((el,i)=>a('grass'+i,[el.at[0],391,289,289],'tuft'+(i+1)));
  const grass=i=>handle('swing',[199+i*285,365],[101+285*i,212],{angle:-64,required:i===1});
  const ball=a('ball',[458,330,295,401],'seedBall');
  async function scatter(b){
    const el=b.world.get('ball');
    await Promise.all(Array.from({length:9},async(_,i)=>{
      await wait(i*144);
      const seed=b.add('seed'+i,[463+i%3*32,209+(i%4)*18,62],'@parachute');
      await motion(seed,[{scale:'.24'},{translate:'139% -124%',rotate:'32deg'},{translate:'336% -75%',rotate:'-13deg'},{translate:'732% '+(i*36-236)+'%',rotate:'21deg'}],2460);seed.remove();
      if(i===0)el.src=Garden.url('@bare');
    }));
  }
  const half=[p('moon',[692,97,91]),p('rays',[206,104,141]),p('sun',[206,104,96])];
  const night=b=>b.world.frame.classList.add('halfLight');
  register('wild-flowers',lines,{
    painting:'@lawn',words:['daisy','dandelion'],later:{3:['buttercup']},art:['bee','drink','@bare'],
    cards:{head:[['@dandelionHead',50,50,83]],ball:[['@seedBall',50,50,85]],fly:[['@parachute',50,50,76]]},
    show:show(4,'garden',field,async(o,b)=>{
      await Promise.all([o.say('These flowers grow by themselves.'),Field.wind(b.world.get('daisy'))]);
      await name(o,b,'daisy',daisy,'A *daisy*.');o.bead();
      await o.say('It is yellow all over.');await name(o,b,'dandelion',dandelion,'A *dandelion*.');o.bead();
      b.clearSpots();await b.draw(lightScene);
      b.handles({sun:sunTab(false)});await Promise.all([o.open('sun'),o.say('The Sun goes *down*. They close.')]);o.bead();
      b.handles({sun:tab});await Promise.all([o.open('sun'),o.say('The Sun comes *up*. They open.')]);o.bead();
    },'@lawn'),
    arrive:{3:show(1,'garden',three.slice(1),async(o,b)=>{await Promise.all([o.say('This is a *buttercup*. It has five shiny petals.'),light(b.world.get('buttercup'))]);o.bead();},'@lawn')},
    yours:[free('Pull the *Sun* up.',day),free('Hang up its name: *daisy*.',names(field,{daisy})),
      free('Hang up its name: *dandelion*.',names(field,{dandelion},['dandelion'],[],{win:b=>Actors.bee.arrive(b,[361,238,99],'daisy')}))],
  },{
    'w-tag-dandelion':names(field,{daisy,dandelion},['dandelion']),
    'w-open':day,'w-tag-daisy':names(field,{daisy,dandelion},['daisy']),
    'w-night':put([p('moon',[616,81,99])],{'@daisyClosed':'here'},{here:[425,367,284]},['@daisy'],{before:b=>b.world.frame.classList.add('dusk')}),
    'w-white':tap(field,'daisy',{daisy:blooms[0].at,dandelion:blooms[1].at}),
    'w-seeds':tap([three[0],ball,a('dandelion',three[2].at)],'ball',{ball:ball.at,daisy:three[0].at,dandelion:three[2].at},{win:scatter}),
    'w-land':put([p('dry',[181,458,215]),p('stone',[458,439,187]),p('leaf',[716,406,168])],{'@parachute':'soil'},{soil:[181,411,156],stone:[458,402,147],leaf:[713,389,151]}),
    'w-next':put([p('dry',[445,465,272]),a('parachute',[427,424,89])],{'@littleD':'sprout'},{sprout:[444,389,217]},['@dandelion','@seedBall'],{land:grow}),
    'w-leaf':put([a('dandelion',[446,340,358])],{'@zigzag':'tip'},{tip:{at:[588,415,159],shape:'part',art:'@zigzag'}},['@spoon','@blade']),
    'w-order':order('head','ball','fly'),
    'w-tag-buttercup':names(three.slice(1),{buttercup,dandelion:names3.dandelion},['buttercup']),
    'w-five':put([],{'@buttercupHead':'ring'},{ring:[450,312,328]},['@dandelionHead','@daisyHead']),
    'w-look':open([a('daisy',[449,422,137]),...tufts],{grass0:grass(0),grass1:grass(1),grass2:grass(2)}),
    'w-tag-all':names(three,names3),
    'w-both':put(half,{'@daisy':'day','@dandelion':'day','@daisyClosed':'night','@dandelionClosed':'night'},
      {day:{at:[224,399,407,303],shape:'bin',holds:2},night:{at:[677,399,407,303],shape:'bin',holds:2}},[],{before:night,land:grow})
  });
})();
