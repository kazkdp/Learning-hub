(() => {
  const lines = [
    ["og-away", 1, "open", "The *ladybirds* fly away. What happens then?", "Pull the tab along.", "Yes! More and more greenfly."],
    ["og-tag-more", 1, "tag", "Hang up the word *more*.", "Look for a lot of greenfly.", "Yes! This rose has more."],
    ["og-tag-fewer", 1, "tag", "Hang up the word *fewer*.", "Look for only a few greenfly.", "Yes! This rose has fewer."],
    ["og-help", 1, "care", "Help the *rose* stand up again.", "Its soil is wet. The greenfly are the problem.", "Yes! They eat the greenfly."],
    ["og-order", 1, "order", "What happened? Put it in *order*.", "First the ladybirds fly away.", "Yes! One change makes the next."],
    ["og-slugs", 2, "open", "The *frog* hops away. What happens then?", "Pull the tab along.", "Yes! More slugs, and less lettuce."],
    ["og-frog", 2, "put", "Who can help the *lettuce*?", "A rabbit eats lettuce too.", "Yes! The frog eats slugs."],
    ["og-sort", 2, "sort", "No frog here. *More* or fewer?", {"@slug": "Nobody eats them now.", "@leafHoles": "More slugs eat more leaves.", "@lettuce": "The slugs eat them."}, "Yes! One goes, and all the others change."],
    ["og-tits", 2, "next", "No caterpillars on this tree. What do the *blue tits* do?", "A blue tit doesn't eat leaves.", "Yes! They find food in another tree."],
    ["og-guess", 2, "tap", "Which rose will have *fewer* greenfly?", "Nobody eats the greenfly there.", "Yes! The ladybirds eat them."],
    ["og-sow", 3, "care", "Bring more *bees* to this tree.", "There is no nectar in a stone.", "Yes! More flowers, more bees."],
    ["og-tag-bees", 3, "tag", "Where are there *more* bees?", "Count the bees at each tree.", "Yes! They come to the flowers."],
    ["og-apples", 3, "tap", "Which tree will have more *apples*?", "Nobody brings pollen here.", "Yes! Bees bring pollen, and apples grow."],
    ["og-story", 3, "order", "What comes *first*? Put it in order.", "The bees come to the flowers.", "Yes! Flowers, bees, apples."],
    ["og-tag-all", 3, "tag", "Hang up both *words*.", {"more": "Count the apples. There are a lot.", "fewer": "Count the apples. There are only two."}, "Yes! You know how one changes another."]
  ];
  const {piece:p,tag,put,names,tap,open,show,free,register,row}=Book;
  const {motion}=Garden, clamp=t=>Math.min(1,Math.max(0,t));
  const fly='@sideFly',lady='@ladyFlight',rose='@longRose',slug='@slug',tree='@greenTree';
  const demo=(n,s,act)=>show(n,'garden',s,act,'@lawn');
  const dots=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const plant=(x,id)=>p(id,[x,290,280,480],rose,{transformOrigin:'50% 98%'});
  const points=x=>dots(9,i=>[x+(i%2?36:-36),185+i*35]);
  const pair=x=>[[x-107,254],[x+110,400]];
  const bed=[p('bed',[450,335,620,230],'@wholeBed'),p('bit',[450,335,620,230],'@nibbledBed',{opacity:0})];
  const grass=[p('wet',[450,513,178,87]),plant(450,'stem')];
  const down=(b,t,id='stem')=>{
    const el=b.world.get(id);delete el.dataset.sign;
    el.style.transform='skewX('+(-4*t)+'deg) scaleY('+(1-t*.1)+')';
    el.style.filter='saturate('+(1-.38*t)+')';
  };
  const bugs=(x,id,from,to,answer)=>Board.crowd({from,to,places:points(x),art:fly,size:[66,45],ground:505,id,answer});
  const ladies=(x,from,to)=>Board.crowd({from,to,places:pair(x),art:lady,size:[86,72],id:'lady',fly:true,side:-1});
  // Scrub the same action backwards when the ladybirds return.
  function roseBed(back=false,teach=false){
    const group=bugs(450,'fly',back?9:3,back?3:9);
    const bugsHere=ladies(450,back?0:2,back?2:0);
    const paint=(b,t)=>{
      bugsHere.paint(b,clamp(3*t));group.paint(b,clamp((t-.23)*1.65));
      if(!teach)down(b,back?1-clamp((t-.69)*3.23):clamp((t-.69)*3.23));
    };
    const scene=[...grass,...group.scene,...bugsHere.scene];
    return {scene,paint,tab:{...group.tab,paint,layers:scene.map(s=>s.id)}};
  }
  const away=roseBed(),back=roseBed(true),teach=roseBed(false,true);
  async function animate(b,paint,ms=1450){
    if(Paper.still()){paint(b,1);return motion(b.world.pieces,[])}
    const start=performance.now();
    await new Promise(resolve=>requestAnimationFrame(function frame(now){
      const t=clamp((now-start)/ms);paint(b,t*t*(3-2*t));
      if(t<1)requestAnimationFrame(frame);else resolve();
    }));
    paint(b,1);
  }
  const recover=b=>animate(b,t=>away.paint(b,1-t));
  const compare=[plant(230,'left'),plant(670,'right'),...bugs(230,'few',2,2).scene,...bugs(670,'many',9,9).scene];
  const helpSecond=async b=>{
    const visitors=ladies(670,0,2),less=bugs(670,'many',9,2);
    for(const s of visitors.scene)b.add(s.id,s.at,s.art);
    await animate(b,t=>{visitors.paint(b,clamp(3*t));less.paint(b,clamp(1.5*t-.5));down(b,1-t,'right')},2050);
  };
  const tags={more:tag(674,400,670,562),fewer:tag(229,400,230,562)};
  const tagOne=tag(478,230,718,149);
  const slugs=Board.crowd({from:1,to:6,places:dots(6,i=>[198+101*i,419+i%2*52]),size:[94,52],art:slug,id:'slug',
    answer(b,t){
      const u=clamp(2.6*t),frog=b.world.get('hopper');
      frog.style.translate=(-212*u)+'% '+(-112*Math.sin(u*Math.PI))+'%';
      b.world.get('bit').style.opacity=clamp((t-.6)*2.5);
      b.world.get('bed').style.opacity=1-clamp((t-.6)*2.5);
    }});
  const plot=[...bed,p('hopper',[166,333,165,118],'jump'),...slugs.scene];
  const repair=b=>animate(b,t=>slugs.paint(b,1-t),850);
  const flowers=['@daisy','@buttercup','daisy','@daisy','@buttercup'];
  const orchard=x=>p('tree'+x,[x,278,348,385],tree);
  const blooms=x=>flowers.map((a,i)=>p('petal'+x+i,[x-126+63*i,446+i%2*17,68,92],a));
  const fruit=(x,n,art)=>[[0,-63],[-81,-19],[83,-23],[-44,53],[52,54],[0,0]].slice(0,n)
    .map(([u,v],i)=>p('crop'+x+i,[x+u,211+v,59],art));
  const bees=(x,n)=>Board.crowd({from:0,to:n,places:[[x-115,97],[x+120,99],[x-130,331],[x+125,338],[x+10,379]],
    size:[75,60],art:'bee',id:'bee'+x,fly:true});
  const trees=[orchard(222),orchard(678)],spring=[...trees,...fruit(222,4,'@appleFlower'),...fruit(678,4,'@appleFlower')];
  const buzzing=n=>[...spring,...blooms(222),...bees(222,5).scene.map(s=>({...s,style:{opacity:1}})),
    ...bees(678,n).scene.map(s=>({...s,style:{opacity:1}}))];
  async function sow(b,x){
    await Promise.all(blooms(x).map(s=>b.grow(s.id,s.at,{art:s.art,ms:760})));
    const group=bees(x,5);
    for(const s of group.scene){const el=b.add(s.id,s.at,s.art);el.style.opacity=0}
    await animate(b,t=>group.paint(b,t),1050);
  }
  const cropTags={more:tag(222,214,221,532),fewer:tag(670,211,685,532)};
  const covers=[p('coverL',[230,280,290,453],'@roseCover'),p('coverR',[670,280,290,453],'@roseCover')];
  const pull=async(o,b,name,tab)=>{
    b.clearSpots();b.setTray([]);b.handles({[name]:tab});await o.open(name);b.clearSpots();
  };
  // Keep the pictures on each card together after it lands.
  const sequence=(...cards)=>{
    const q=row(...cards);
    const land=q.land;
    q.land=async(b,id,spot)=>{
      const parts=b.lesson.cards[id];
      await land(b,id,spot);
      if(!parts)return;
      const first=b.world.pieces.lastElementChild;
      const [cx,cy,width]=spot.at;
      parts.forEach(([art,x,y,w,h=w],i)=>{
        const at=[cx+(x-50)*width/100,cy+(y-50)*width/100,w*width/100,h*width/100];
        if(i)b.add('card'+spot.id+'-'+i,at,art);
        else Garden.box(first,at);
      });
    };
    return q;
  };
  const story=['@daisy','@blossomBranch','@ripeApple'];
  register('one-goes',lines,{
    painting:'@lawn',words:['more','fewer'],art:[rose,fly,lady,'@daisy','@buttercup','bee'],
    cards:{
      [lady]:[[lady,30,37,52],[lady,70,69,51]],
      [rose]:[[rose,50,50,55,98],...dots(7,i=>[fly,50+i%2*18-9,29+i*10,20,14])],
      '@blueTit':[['@oakLeaf',69,46,50,80],['@blueTit',37,59,67,61]],
      '@blossomBranch':[['@blossomBranch',44,57,84,75],['bee',74,24,46,37]],
      '@ripeApple':dots(3,i=>['@ripeApple',24+i*26,39+i%2*27,43,51])
    },
    show:demo(5,teach.scene,async(o,b)=>{
      await o.say('Ladybirds eat *greenfly*.');o.bead();
      await Promise.all([pull(o,b,'away',teach.tab),o.say('The ladybirds fly *away*.')]);
      await Book.name(o,b,'more',tagOne,'Now there are *more* greenfly.');o.bead();
      await Promise.all([animate(b,t=>down(b,t)),o.say('They drink from the rose. It *droops*.')]);o.bead();
      await animate(b,t=>teach.paint(b,1-t),2100);
      await Book.name(o,b,'fewer',tagOne,'Now there are *fewer*.');o.bead();
      await Promise.all([animate(b,t=>down(b,1-t)),o.say('The rose stands *up* again.')]);o.bead();
    }),
    yours:[free('Bring the *ladybirds* back.',open(back.scene,{back:back.tab})),
      free('Hang up the word *fewer*.',names(away.scene,{fewer:tagOne})),
      free('Hang up the word *more*.',names(compare,{more:tags.more},undefined,[],{before:b=>down(b,1,'right'),win:helpSecond}))],
    arrive:{
      2:demo(2,plot,async(o,b)=>{
        await o.say('Frogs eat *slugs*.');o.bead();
        await Promise.all([animate(b,t=>slugs.paint(b,t),1640).then(()=>repair(b)),o.say('No frog, so *more* slugs.')]);o.bead();
      }),
      3:demo(2,spring,async(o,b)=>{
        await Promise.all([sow(b,222),o.say('Bees come where there are *flowers*.')]);o.bead();
        await o.say('They bring *pollen* to the tree.');o.bead();
      })
    },
    cover(w){flowers.forEach((a,i)=>w.piece('wildBloom'+i,[43+i*18,349+i%2*6,23,39],a))}
  },{
    'og-away':open(away.scene,{away:away.tab},{restore:recover}),
    'og-tag-more':names(compare,tags,['more']),
    'og-tag-fewer':names(compare,tags,['fewer']),
    'og-help':put(back.scene,{[lady]:'stem'},{stem:[438,283,260,248]},['can'],
      {before:b=>down(b,1),land:b=>animate(b,t=>back.paint(b,t),1980),win:b=>back.paint(b,1)}),
    'og-order':sequence(lady,rose,'@bentRose'),
    'og-slugs':open(plot,{slugs:slugs.tab},{restore:repair}),
    'og-frog':put(plot,{frog:'bed'},{bed:[164,343,194,154]},['rabbit'],{
      before:b=>slugs.paint(b,1),land:async b=>{
        b.add('helper',[163,326,153,117],'frog');
        await animate(b,t=>{slugs.paint(b,1-t);b.world.get('hopper').style.opacity=0});
      }}),
    'og-sort':Board.groupSigns({more:[slug,'@leafHoles'],fewer:['@lettuce']}),
    'og-tits':put([orchard(199),orchard(711),p('meal',[766,229,86,48],'@caterpillar')],
      {'@titFlight':'tree'},{tree:[568,163,168,149]},['@blueTit'],{land:b=>{const bird=b.add('flight',[568,163,168,149],'@titFlight');bird.style.scale='-1 1';return motion(bird,
        [{translate:'-195% 10%',scale:'-1 1'},{translate:'-88% -55%',scale:'-1 1'},{translate:'0 0',scale:'-1 1'}],1530)}}),
    'og-guess':tap([...compare,...covers,p('ladyL',[72,321,87],'ladybird'),p('ladyR',[374,401,84],'ladybird')],
      'visitors',{visitors:[232,284,290,428],alone:[670,284,290,428]},
      {win:b=>Promise.all(covers.map(async s=>{
        const cover=b.world.get(s.id);
        await motion(cover,[{translate:'0 0'},{translate:'0 -124%'}],1220);
        cover.remove();
      }))}),
    'og-sow':put([orchard(450),...fruit(450,4,'@appleFlower')],{'@wildSeeds':'grass'},{grass:[450,485,310,96]},['stone'],{land:b=>sow(b,450)}),
    'og-tag-bees':names(buzzing(1),cropTags,['more']),
    'og-apples':tap(buzzing(0),'busy',{busy:[222,233,385,332],quiet:[678,233,385,332]},
      {win:async b=>{
        await Promise.all(fruit(222,6,'@ripeApple').map(s=>b.grow('red'+s.id,s.at,{art:s.art,ms:790})));
        await sow(b,678);
      }}),
    'og-story':sequence(...story),
    'og-tag-all':names([...trees,...fruit(222,6,'@ripeApple'),...fruit(678,2,'@ripeApple')],cropTags)
  });
})();
