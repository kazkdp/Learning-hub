// Reception. All locations, hinged paper pieces and touch areas share the camera.
function gardenJourneys({scene, garden, piece, pos, img}) {
  const labels = {
    leaf2:'This is a leaf.', short:'This is a short leaf.', leaf:'This is a leaf.', flower:'This is a flower.', bud:'The petals are still closed.',
    veins:'These are veins.', petals:'These are petals.', branch:'This is the branch.',
    beak:'This is the beak.', wing:'This is a wing.', feet:'These are feet.',
    duck:'The duck has a wide beak.', heron:'The heron has a long beak.',
    robin:'The robin has a small beak.', tail:'This is the tail.',
    pod:'This is a bean pod.', tiny:'This is a tiny pod.', ripe:'This pod is dry.',
    blossom:'This is apple blossom.', young:'This is a small apple.', apple:'This is an apple.',
    seeds:'These are seeds.', skin:'This is the apple skin.', pip:'This seed is an apple pip.',
    bean:'This is a bean seed.', pond:'This is the pond.', shore:'This is the shore.',
    water:'This is water.', sand:'This is sand.', grass:'This is grass.', reeds:'These are reeds.',
    frog:'This is the frog.', crab:'This is the crab.', waves:'These are waves.', shell:'This is a shell.'
  };
  const hit=(id,x,y,w,h,cls='')=>`<button class="cut region ${cls}" data-part="${id}" aria-label="${id==='leaf2'?'leaf':id}" style="${pos(x,y,w,h)}"></button>`;
  const beat=(image,line,ms=3100)=>({...image,line,ms});
  const doIt=(image,line)=>({...image,line,act:true});
  const bee=(x,y,w=20,cls='gift')=>piece('bee',x,y,w,w*1.22,cls);
  const toward=(x,y,z)=>garden([x,y,z]);

  // The join at the end of the painted flower stalk is at (69.4,22.1).
  // Every state of the bean hangs from this exact point.
  // Width, height and the cut end as a fraction of the painted piece.
  // Keep that point fixed while a bud unfolds or the pod lengthens.
  const sizes={bud:[7,26,.54],opening:[15,35,.70],bloom:[31,46,.52],
    tiny:[7,29,.65],pod:[14,54,.54],ripe:[13,66,.61],split:[23,70,.60]};
  function stem(id,extra='',focus,fx='',part='') {
    const [w,h,join]=sizes[id];
    const fruit=piece(id,69.4-w*join,21.7-h*.018,w,h,'hanging',part)
      .replace('style="',`style="transform-origin:${join*100}% 2%;`);
    return scene('stem',fruit+extra,focus,fx);
  }
  const beanLeaf=()=>hit('leaf',1,30,21,44);
  const flowersOnSill=(parts=false,extra='')=>scene('nasturtium',
    (parts?hit('leaf',2,4,44,61)+hit('flower',49,2,48,63):'')+extra);
  const rose=(extra='',parts=true)=>scene('lawn',piece('rose',23,7,55,86,'botany')+
    (parts?hit('flower',41,8,37,44)+hit('leaf2',22,25,18,26)+hit('leaf',25,53,45,27):'')+extra);
  const tulip=(extra='',parts=true)=>scene('pond',piece('tulip',28,6,44,90,'botany')+
    (parts?hit('flower',36,6,28,31)+hit('leaf',28,42,44,48):'')+extra);
  const appleLeaf=()=>hit('leaf',74,10,24,33)+
    '<button class="cut region" data-also="leaf" aria-label="Leaf" style="'+pos(2,4,25,34)+'"></button>';
  function tree(id,part='',extra='',focus,fx='') {
    const w={buds:24,blossom:32,young:19,apple:28,core:28}[id];
    // Each painting includes its own stalk. Anchor its cut end on the spur.
    const offset={apple:.095,core:.095,young:.16,buds:0,blossom:0}[id];
    return scene('tree',piece(id,48.7-w*(.5+offset),33,w,w*1.5,'hanging '+id,part)+extra,focus,fx);
  }
  const potClose=(focus)=>scene('nasturtium','',focus);
  const leafStory=()=>[
    beat(garden(),'Here is our bean plant.',2300),
    beat(toward(67,23,1.8),'Up by the flowers…',2200),
    beat(stem('bud'),'A bud.',1900),
    beat(stem('opening'),'The petals unfold.',1900),
    beat(stem('bloom','',undefined,'blooming'),'Now the flower is open.'),
    beat(stem('bloom',bee(43,38,19,'visit')),'A bee visits the flower.'),
    beat(stem('bloom','',[19,49,1.55]),'Here is a leaf.'),
    beat(scene('close','',undefined,'sunlit'),'Light shines through the leaf.'),
    beat(scene('close','',[45,60,1.55]),'The lines are veins.'),
    beat(toward(13,67,2.1),'Another plant grows in a pot.',2600),
    beat(potClose([26,35,1.65]),'This leaf is round.'),
    beat(potClose([73,35,1.65]),'This flower has petals.'),
    beat(rose('',false),'A rose has petals too.',2700),
    beat(tulip('',false),'A tulip has long leaves.',2700),
    beat(scene('mallow'),'Leaf veins and flower petals.',2550),
    beat(tree('blossom'),'An apple flower is called blossom.',2700),
    doIt(stem('bloom',bee(29,64,20,'offer')+hit('bee',28,62,23,31)),'Choose the bee to make it fly.'),
    beat(stem('bloom',bee(43,38,19,'visit')),'The bee lands on the flower.')
  ];
  // A raised wing, lowered wing and resting bird are separate paper poses.
  const perch=piece('perch',30,67,24,76,'perch');
  const standing=piece('robin',24,13,57,63,'perched');
  const crumbs=piece('grain',17.5,20,11,10,'crumbs');
  const flight=piece('up',21,1,61,70,'fly-up')+piece('down',21,1,61,70,'fly-down');
  const birdParts={beak:[23,13,17,21],wing:[41,21,29,34],feet:[32,59,22,18]};
  const parts=(...ids)=>ids.map(id=>hit(id,...birdParts[id])).join('');
  const cane=(extra='',focus,fx='')=>scene('lawn',perch+standing+extra,focus,fx);
  const birds={
    robin:[25,16,55,68,[25,19,15,17],[45,38,23,24],[33,66,21,18]],
    duck:[20,12,61,75,[18,22,20,18],[43,35,27,24],[39,71,24,16]],
    heron:[28,4,47,91,[24,6,26,15],[48,31,25,26],[44,74,22,22]]
  };
  function portrait(id,active=true,focus,extra='') {
    const [x,y,w,h,...zones]=birds[id];
    return scene('pond',piece(id==='duck'?'mallard':id,x,y,w,h,'portrait')+
      (active?zones.map((box,i)=>hit(['beak','wing','feet'][i],...box)).join(''):'')+extra,focus);
  }
  const birdStory=()=>[
    beat(garden(),'A visitor is coming.',2400),
    beat(toward(50,13,2),'Up to the cane.',2000),
    beat(scene('lawn',perch+flight,undefined,'arriving'),'Wings bring the robin here.',3700),
    beat(cane(),'It folds its wings.',2450),
    beat(cane('',[45,70,1.95]),'Its feet hold on to the cane.'),
    beat(cane('',[55,42,1.88]),'Feathers cover the wing.'),
    beat(cane('',[33,26,2.1]),'The robin has a small beak.'),
    beat(cane(crumbs,[33,26,2.1],'takes'),'It takes a seed with its beak.'),
    beat(portrait('duck',false),'Here is a duck.',2300),
    beat(portrait('duck',false,[28,32,1.75]),'Its beak is wide.'),
    beat(portrait('heron',false),'A heron stands by the pond.',2700),
    beat(portrait('heron',false,[39,15,1.85]),'Its beak is long and pointed.'),
    beat(cane(),'The robin is hungry.',2200),
    doIt(cane(piece('grain',6,60,21,22,'','give','Give the seeds')),'Choose the seeds to feed the robin.'),
    beat(cane(crumbs,[33,26,1.68],'takes'),'It takes a seed.')
  ];
  // The same spur carries the flower, soft pod and then its dry case.
  const harvest=()=>[
    beat(garden(),'Back to our bean plant.',2200),
    beat(toward(69,21,2),'The flowers are open.',2300),
    beat(stem('bloom',bee(43,38,19,'visit')),'A bee brings pollen.'),
    beat(stem('tiny',piece('opening',62,48,13,16,'falling')),'The petals fall.',2300),
    beat(stem('tiny','',[66,35,1.55]),'A tiny pod is growing.'),
    beat(stem('pod','',undefined,'lengthen'),'The pod gets longer.'),
    beat(stem('ripe'),'Later, it dries.'),
    beat(stem('split'),'The pod splits open.'),
    beat(stem('split','',[73,62,1.85]),'There are seeds inside.'),
    beat(scene('bed',piece('bean',39,62,22,19)),'A bean is a seed.'),
    beat(toward(92,26,2.2),'What about the apple tree?',2500),
    beat(tree('buds'),'First, buds.',1800),
    beat(tree('blossom'),'The flowers open.',2400),
    beat(tree('young'),'A little apple grows.',2300),
    beat(tree('apple'),'It grows bigger.',2000),
    beat(tree('core','','',[50,61,1.6]),'The pips inside are seeds.',2900),
    doIt(stem('ripe','',undefined,'','ripe'),'Open the dry pod.'),
    beat(stem('split','',undefined,'unzip'),'You found the beans.'),
    beat(stem('split',piece('bean',23,63,21,22,'savedBean')),'Seeds like the one we planted.')
  ];
  const frog=piece('frog',20,53,28,32,'hopper');
  const crab=piece('crab',58,63,29,26,'walkerCrab');
  const pondView=(focus,fx='',extra='')=>scene('pond',frog+extra,focus,fx);
  const seaView=(focus,fx='',extra='')=>scene('shore',crab+extra,focus,fx);
  const ripple='<i class="ripple"></i>';
  const foam='<i class="foam">'+img('shore')+'</i>';
  const waters=()=>[
    beat(garden(),'Let’s go to the pond.',2250),
    beat(toward(87,70,2.25),'Just past the bean plant.',2300),
    beat(scene('pond','',[64,44,1.5]),'The pond water is still.'),
    beat(scene('lilies','',[70,75,1.6]),'A flower and leaves float here.',2500),
    beat(pondView([88,23,1.9]),'Tall reeds grow by the water.'),
    beat(pondView([32,65,1.65]),'A frog lives by this pond.'),
    beat(pondView(undefined,'jumpIn',ripple),'It jumps into the water.',3400),
    beat(scene('shore',foam,undefined,'wash'),'Now we are at the shore.'),
    beat(scene('shore',foam,[35,49,1.5],'wash'),'Waves roll in.'),
    beat(scene('coast','',[16,73,1.75]),'There are rocks by the sea.',2150),
    beat(scene('shore','',[19,84,1.85]),'A shell lies on the sand.'),
    beat(seaView([72,71,1.4],'scuttle'),'A crab walks on the sand.'),
    beat(seaView([48,45,1.35]),'There is water at the shore.'),
    beat(scene('pond','',[65,46,1.5]),'There is water at the pond too.'),
    beat(places('pond','shore','',false,false),'Both places have water.',2600),
    doIt(pondView(undefined,'',hit('frog',18,50,33,39)),'Choose the frog to see it jump.'),
    beat(pondView(undefined,'jumpIn',ripple),'Into the pond!')
  ];
  // Two panoramic views meet along one torn seam for comparisons.
  function places(a,b,gift='',inhabitants=false,interactive=true) {
    const side=(id,i)=>{
      const pond=['pond','pool','lilies'].includes(id);
      const home=pond?'pond':'shore';
      const visitor=pond?piece('frog',25,62,47,30):piece('crab',23,67,51,24);
      if(!interactive) return `<span class="coast coast-${i} view-${id}">${img(id)}</span>`;
      return `<button class="coast coast-${i} view-${id}" data-part="${home}" aria-label="${home}">${img(id)}${inhabitants?visitor:''}</button>`;
    };
    return scene(['pond','pool','lilies'].includes(a)?a:b,side(a,0)+side(b,1)+(gift?piece(gift,38,66,24,29,'gift passenger'):''));
  }
  return {
    stories:{1:leafStory,3:birdStory,5:harvest,6:waters},
    labels,hit,stem,tree,bee,flowersOnSill,potClose,beanLeaf,appleLeaf,parts,cane,portrait,perch,flight,places,pondView,seaView,foam,ripple
  };
}
