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
  const sizes={bud:[12,25],opening:[21,33],bloom:[33,46],tiny:[14,26],pod:[17,54],ripe:[17,66],split:[25,70]};
  function stem(id,extra='',focus,fx='',part='') {
    const [w,h]=sizes[id];
    return scene('stem',piece(id,69.4-w/2,21.4,w,h,'hanging',part)+extra,focus,fx);
  }
  const beanLeaf=()=>hit('leaf',1,30,21,44);
  const flowersOnSill=(parts=false,extra='')=>scene('nasturtium',
    (parts?hit('leaf',2,4,44,61)+hit('flower',49,2,48,63):'')+extra);
  const rose=(extra='',parts=true)=>scene('lawn',piece('rose',23,7,55,86,'botany')+
    (parts?hit('flower',41,8,37,44)+hit('leaf2',22,25,18,26)+hit('leaf',25,53,45,27):'')+extra);
  const tulip=(extra='',parts=true)=>scene('pond',piece('tulip',28,6,44,90,'botany')+
    (parts?hit('flower',36,6,28,31)+hit('leaf',28,42,44,48):'')+extra);
  const appleLeaf=()=>hit('leaf',74,10,24,33);
  function tree(id,part='',extra='',focus,fx='') {
    const w={buds:24,blossom:32,young:19,apple:36,core:36}[id];
    return scene('tree',piece(id,48-w/2,32,w,w*1.5,'hanging',part)+extra,focus,fx);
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
    beat(scene('close','','','sunlit'),'Light shines through the leaf.'),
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
  function leafTurn(i) {
    switch(i) {
      case 0:return ['guide','Take the bee to the flower.','Choose the petals.','flower',stem('bloom',beanLeaf()+bee(29,69),undefined,'','flower'),'The bee visits the flower.'];
      case 1:return ['closer','Which one is the leaf?','Find the veins.','leaf',flowersOnSill(true),'This leaf is round.',potClose([24,36,1.55])];
      case 2:return ['find','Find the tulip petals.','Choose the flower.','flower',tulip(),'The petals make up the flower.'];
      case 3:return ['change','Find the bud that will open.','Its petals are closed.','bud',stem('bud',beanLeaf(),undefined,'','bud'),'The bud opens.',stem('bloom','',undefined,'blooming')];
      case 4:return ['guide','Show the bee where to land.','Choose the rose flower.','flower',rose(bee(6,26,18)),'It lands on the petals.'];
      case 5:return ['closer','Where are the leaf veins?','Choose the leaf.','leaf',scene('mallow',hit('leaf',1,10,42,78)+hit('flower',46,4,53,70)),'You found the veins.',scene('mallow','',[22,46,1.75],'sunlit')];
      case 6:return ['match','Put the leaf back on the plant.','Choose the leaf shape.','leaf',
        scene('stem',piece('heart',32,60,20,33,'gift replacement')+piece('bloom',53,21,33,46,'hanging','flower')+beanLeaf(),undefined,'missingLeaf'),
        'The leaf is back.',stem('bloom')];
      case 7:return ['find','Which part is the apple flower?','Look for petals.','blossom',tree('blossom','blossom',appleLeaf()+hit('leaf2',0,1,26,30)),'Apple flowers are called blossom.'];
      case 8:return ['closer','Find the long leaves.','Look below the petals.','leaf',tulip(piece('blade',5,71,17,21,'fallen','short')),'These leaves grow up the stem.'];
      case 9:return ['guide','Help the bee find petals.','Choose the flower.','flower',flowersOnSill(true,bee(7,68,18)),'The bee found a different flower.'];
    }
  }

  // A raised wing, lowered wing and resting bird are separate paper poses.
  const perch=piece('perch',30,67,24,76,'perch');
  const standing=piece('robin',24,13,57,63,'perched');
  const crumbs=piece('grain',17.5,20,11,10,'crumbs');
  const flight=piece('up',21,1,61,70,'fly-up')+piece('down',21,1,61,70,'fly-down');
  const birdParts={beak:[24,16,15,17],wing:[45,32,25,24],feet:[32,59,22,18],tail:[69,51,15,16]};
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
  const pair=(a,b,extra='')=>scene('pond',piece(a==='duck'?'mallard':a,4,14,40,73,'',a)+
    piece(b==='duck'?'mallard':b,54,14,40,73,'',b)+extra);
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
  const drawing=(pieceId,art,x,y,w,h)=>cane(parts('beak','wing','feet')+
    piece(art,x,y,w,h,'gift replacement'),undefined,'sketch missing-'+pieceId);
  function birdTurn(i) {
    switch(i) {
      case 0:return ['feed','Give the robin a seed.','Choose its beak.','beak',cane(parts('beak','wing','feet')+piece('grain',5,61,20,18,'gift')),'The beak takes the seed.'];
      case 1:return ['closer','What holds the robin on the cane?','Find its toes.','feet',cane(parts('beak','wing','feet')),'Its feet hold on.',cane('',[44,69,1.95])];
      case 2:return ['flight','Help the robin fly.','Choose the wing.','wing',portrait('robin'),'It lifts its wings.',scene('pond',flight,undefined,'leaving')];
      case 3:return ['compare','Whose beak is wide?','Find the duck.','duck',pair('heron','duck'),'The duck has a wide beak.'];
      case 4:return ['fit','Finish the drawing with a wing.','Find the folded wing.','wing',drawing('wing','wing',3,65,27,20),'The wing fits.',cane()];
      case 5:return ['find','Find the long beak.','Look near the eye.','beak',portrait('heron'),'A long, pointed beak.'];
      case 6:return ['place','Put the feather on the wing.','Choose the folded wing.','wing',cane(parts('beak','wing','tail')+piece('feather',5,55,21,22,'gift')),'The wing has feathers.'];
      case 7:return ['find','Where are the duck’s feet?','Look for toes.','feet',portrait('duck'),'The duck has wide feet.'];
      case 8:return ['compare','Which bird has the smallest beak?','Find the robin.','robin',pair('robin','heron'),'The robin’s beak is smaller.'];
      case 9:return ['fit','Finish the drawing with a beak.','Choose the gap by the eye.','beak',drawing('beak','bill',6,58,16,14),'The beak goes here.',cane()];
    }
  }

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
  // The same branch holds the different moments of a sequence.
  function timeline(ids,extra='') {
    const beans=ids.every(id=>id in sizes);
    const body=ids.map((id,i)=>{
      if(beans) {
        const x=i?69.4:38;
        const [w,h]=sizes[id];
        // The side branch joins the same bean raceme, never the apple tree.
        const stalk=i?'':'<i class="bean-spur"></i>';
        return stalk+piece(id,x-w/2,i?21.4:23,w,h,'hanging',id==='bloom'?'flower':id);
      }
      const x=ids.length===2?29+i*42:20+i*30;
      const w=ids.length===2?30:24;
      return `<i class="spur" style="left:${x}%"></i>`+
        piece(id,x-w/2,36,w,46,'hanging',id==='buds'?'bud':id);
    }).join('');
    return scene(beans?'stem':'tree',body+extra);
  }
  function seedTurn(i) {
    switch(i) {
      case 0:return ['guide','Where can the bee bring pollen?','Choose the open flower.','flower',timeline(['tiny','bloom'],bee(38,73,16)),'The bee visits the flower.'];
      case 1:return ['before','What came before the tiny pod?','Find the flower.','flower',timeline(['bloom','pod']),'The flower came first.'];
      case 2:return ['change','Find the pod that has grown longer.','Compare the two pods.','pod',timeline(['tiny','pod']),'The little pod grew longer.'];
      case 3:return ['open','Which pod is ready to split?','Find the dry pod.','ripe',timeline(['ripe','pod']),'The dry pod opens.',stem('split','',undefined,'unzip')];
      case 4:return ['inside','Find a seed inside the pod.','Look in the open half.','seeds',stem('split',beanLeaf()+hit('seeds',66,34,18,56)+hit('pod',52,38,13,50)),'These are beans.'];
      case 5:return ['fit','Put the bean back.','Choose the open pod.','pod',stem('split',beanLeaf()+piece('bean',30,68,19,18,'gift')+hit('pod',56,25,26,65)),'The seeds grew inside.'];
      case 6:return ['order','Start with the apple buds.','Find the closed buds.','bud',timeline(['apple','buds','blossom']),'Buds, flowers, then fruit.',null,
        [['blossom','What opened next?','Find the blossom.'],['apple','Finish with the fruit.','Choose the apple.']]];
      case 7:return ['before','Which apple did we see first?','Find the little apple.','young',timeline(['apple','young']),'The apple started small.'];
      case 8:return ['open','Open the apple to see its seeds.','Choose the fruit.','apple',tree('apple','apple',appleLeaf()+hit('leaf2',0,1,26,30)),'The seeds are called pips.',tree('core','','',[50,58,1.3])];
      case 9:return ['inside','Find the apple pips.','Look in the middle of the apple.','pip',tree('core','',hit('pip',42,52,14,24)+hit('skin',58,42,10,38)+appleLeaf()),'Pips are seeds.'];
    }
  }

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
    beat(pondView([88,23,1.9]),'Tall reeds grow by the water.'),
    beat(pondView([32,65,1.65]),'A frog lives by this pond.'),
    beat(pondView(undefined,'jumpIn',ripple),'It jumps into the water.',3400),
    beat(scene('shore',foam,undefined,'wash'),'Now we are at the shore.'),
    beat(scene('shore',foam,[35,49,1.5],'wash'),'Waves roll in.'),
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
    return scene(a,side(a,0)+side(b,1)+(gift?piece(gift,38,66,24,29,'gift passenger'):''));
  }
  function shoreTurn(i) {
    switch(i) {
      case 0:return ['locate','Find the water in our pond.','Look beside the reeds.','water',pondView(undefined,'',hit('water',43,36,54,20)+hit('grass',4,59,90,39)+hit('reeds',82,2,18,33)),'Still water.',scene('pond','',[68,45,1.6])];
      case 1:return ['home','Take the crab home.','Choose the sandy shore.','shore',places('shore','pond','crab'),'The crab is on the shore.',seaView(undefined,'scuttle')];
      case 2:return ['find','Where are the tall reeds?','Find the tall plants.','reeds',scene('pool',hit('reeds',0,0,28,79)+hit('water',34,40,63,55)),'Reeds grow by the pond.'];
      case 3:return ['find','Find the waves.','Look for water rolling in.','waves',seaView(undefined,'',hit('waves',2,28,96,26)+hit('shell',2,64,21,29)+hit('crab',56,62,32,30)),'The waves roll in.',scene('shore',foam,undefined,'wash')];
      case 4:return ['home','Help the frog get home.','Find the pond.','pond',places('beach','pool','frog'),'The frog is back by the pond.',pondView(undefined,'jumpIn',ripple)];
      case 5:return ['compare','Where is the water still?','Choose the pond.','pond',places('coast','lilies'),'The pond is still.'];
      case 6:return ['closer','Find the shell on the sand.','Look for the fan shape.','shell',scene('shore',hit('shell',1,62,23,33)+hit('water',4,26,91,28)),'A shell on the sand.',scene('shore','',[14,79,2])];
      case 7:return ['compare','Who lives by the pond?','Find the frog.','pond',places('shore','pool','',true),'The frog lives by the pond.'];
      case 8:return ['locate','Find water at the shore.','Choose the sea.','water',scene('beach',hit('water',3,31,93,34)+hit('sand',2,73,96,26)),'The sea is water.'];
      case 9:return ['both','Find the pond water.','Look beside the reeds.','pond',
        scene('pond','<span class="coast coast-0 view-pond">'+img('pond')+'</span><span class="coast coast-1">'+img('coast')+'</span>'+
          hit('pond',1,34,48,23)+hit('shore',52,28,47,32)+hit('sand',55,73,44,24)+hit('grass',2,64,42,32)),
        'Both places have water.',null,[['shore','Now find the sea water.','Find the waves.']]];
    }
  }
  return {
    stories:{1:leafStory,3:birdStory,5:harvest,6:waters},
    turns:{1:leafTurn,3:birdTurn,5:seedTurn,6:shoreTurn},labels
  };
}
