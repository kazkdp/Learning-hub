(() => {
  const lines = [
    ["rg-sow",1,"put","Give this seed *room* to grow.",{"in the crowded row":"It has no room there."},"Yes! Now it has room."],
    ["rg-tag-crowded",1,"tag","Hang up the word *crowded*.","They stand too close together.","Yes! They are crowded."],
    ["rg-pull",1,"open","Pull them up. Which one grew *big*?","Pull up the one with more room.","Yes! The one with room."],
    ["rg-tag-nut",1,"tag","Hang up the word *nutrients*.","They are in the dark soil.","Yes! They help plants grow."],
    ["rg-leaves",1,"care","Give the soil more *nutrients*.","A stone does not rot.","Yes! The leaves rot into the soil."],
    ["rg-tag-shade",2,"tag","Hang up the word *shade*.","It is darker there, under the tree.","Yes! That is shade."],
    ["rg-fern",2,"put","Where does the *fern* grow well?",{"hot, dry wall":"It is too hot and dry there."},"Yes! In the cool shade."],
    ["rg-light",2,"sort","Sun or *shade*?",{"@sunflower":"It needs a lot of Sun.","@lavender":"It needs a lot of Sun.","@fern":"It grows well where it is darker.","@ivy":"It grows well where it is darker."},"Yes! Two and two."],
    ["rg-why",2,"tap","They had the same water and light. Why are these *small*?",{"watering can":"Both rows had the same water.","Sun":"Both rows had the same light."},"Yes! They were crowded."],
    ["rg-move",2,"put","They are crowded. Give one a new *place*.",{"back in the row":"It is still crowded there."},"Yes! Now they all have more room."],
    ["rg-lily",3,"put","Where does the *water lily* grow?",{"dry sand":"It dries out there."},"Yes! In the pond."],
    ["rg-drink",3,"sort","A little water, or a *lot*?",{"@cactus":"It keeps water inside.","@lavender":"It grows in dry soil.","@waterLily":"It grows in the pond.","reeds":"It grows in the pond."},"Yes! Plants are not all the same."],
    ["rg-needs",3,"build","Give this plant what it *needs*.",{"sun":"It gives light from the sky.","can":"The roots take the water in.","@leafPile":"They rot into the soil."},"Yes! Light, water and nutrients."],
    ["rg-pots",3,"tap","Which plant has the most *room*?",{"one plant in a tiny pot":"Its roots have no more room.","six plants in a big pot":"They are crowded."},"Yes! It can grow big."],
    ["rg-tag-all",3,"tag","Hang up all three *words*.",{"crowded":"Too close together.","nutrients":"They are in the soil.","shade":"Away from the Sun."},"Yes! You know what helps plants grow."],
  ];
  const {piece:p,tag,put,names,tap,open,handle,show,free,register}=Book;
  const {motion}=Garden;
  const demo=(n,s,act,bg='@patch')=>show(n,'garden',s,act,bg);
  const xs=[83,138,193,248,303,358,522,754];
  const carrots=xs.map((x,i)=>p('crop'+i,[x,374,i<6?203:244,i<6?270:324],i<6?'@slimCarrot':'@bigCarrot'));
  const crowded=tag(165,336,174,110),nutrients=tag(440,434,585,527);
  const row=carrots.slice(0,6),dark=p('compost',[442,402,195,88],'wet');
  const soil=[...row,dark,p('brown',[442,359,189,75],'@rotting')];
  const tags={crowded,nutrients};
  function sow(b,i){
    const el=b.add('seed'+i,[xs[i],367,37,30],'seed');
    return motion(el,[{translate:'0 -410%'},{translate:'0 0'}],470);
  }
  async function grow(b){
    await Promise.all(carrots.map(async(part,i)=>{
      const el=b.add(part.id,part.at,part.art);
      el.style.transformOrigin='50% 45%';b.world.get('seed'+i)?.remove();
      await motion(el,[{scale:'.035'},{scale:i<6?'.64':' .53',offset:.44},{scale:i<6?'1.12 .94':'.94'},{scale:'1'}],3240);
    }));
  }
  async function days(b,act){
    await Promise.all([motion(b.world.frame,[{filter:'none'},{filter:'sepia(.44) brightness(.75)'},{filter:'brightness(.47)'},{filter:'none'}],3260),act()]);
  }
  function pull(i){
    const dy=i===6?197:160;
    return handle('tab',[xs[i],294],[xs[i],294-dy],{layers:['crop'+i],travel:0,paint:(b,t)=>{
      const el=b.world.get('crop'+i);delete el.dataset.sign;
      el.style.translate='0 '+(-100*t*dy/carrots[i].at[3])+'%';
    }});
  }
  const both={crop2:pull(2),crop6:pull(6)};
  async function rot(b,x=443){
    const old=b.add('old',[x,320,242,107],'@leafPile');
    old.style.transformOrigin='bottom';
    await days(b,async()=>{
      await motion(old,[{scale:'1'},{scale:'.72 .53',filter:'brightness(.59)'}],1650);
      old.remove();
      const bits=b.add('brown',[x,353,175,66],'@rotting'),earth=b.add('compost',[x,403,196,88],'wet');
      await Promise.all([motion(bits,[{scale:'1'},{scale:'.63 .47'}],1560),motion(earth,[{opacity:.12},{opacity:1}],1560)]);
      bits.style.scale='.63 .47';
    });
  }
  const spaced=carrots.slice(0,7);
  async function fillBed(b){
    b.clearSpots();await sow(b,7);b.world.remove('seed7');
    const part=carrots[7],el=b.add(part.id,part.at,part.art);el.style.transformOrigin='50% 45%';
    await motion(el,[{scale:'.04'},{scale:'1'}],1600);
  }
  const give=put(spaced,{seed:'space'},{space:[754,365,137,111]},[],{land:fillBed});
  const pulled=carrots.map((part,i)=>i===6?{...part,at:[522,177,244,324]}:part);
  async function nibble(b){
    const top=b.world.get('crop6');delete top.dataset.sign;
    top.style.transformOrigin='50% 98%';
    await motion(top,[{rotate:'0deg'},{rotate:'75deg'}],850);
    top.style.rotate='75deg';
    const rabbit=b.add('visitor',[817,295,166,135],'rabbit');
    await motion(rabbit,[{translate:'140% 0'},{translate:'63% -19%'},{translate:'0 0'}],900);
    rabbit.style.transformOrigin='left bottom';
    await motion(rabbit,[0,-7,0,-7,0].map(n=>({rotate:n+'deg'})),1070);
    await motion(top,[{rotate:'75deg'},{rotate:'71deg'},{rotate:'75deg'}],630);
  }
  const oak=p('oak',[215,188,384,382],'@oak'),shadow=p('shadow',[222,345,362,65],'wet',{objectFit:'fill',opacity:.48,filter:'brightness(.5)'});
  const sunny=p('sun',[729,90,126],'sun'),fern=p('fern',[274,314,174,120],'@fern');
  const under=[oak,shadow,fern,sunny,p('sunflower',[661,261,155,209],'@sunflower')];
  const shade=tag(159,348,162,475);
  const windows=[p('dry',[225,300,450,600],'@mesa',{objectFit:'cover'}),p('pool',[675,300,450,600],'pond',{objectFit:'cover',objectPosition:'right'}),
    p('cactus',[221,412,174,189],'@cactus')];
  const lily=p('lily',[690,430,253,154],'@waterLily');
  const sprouts=xs.slice(0,6).map((x,i)=>p('small'+i,[x,338,103,96],'@carrotSprout'));
  const move=async b=>{
    b.clearSpots();const el=b.add('extra',[663,328,165,154],'@carrotSprout');await motion(el,[{translate:'0 -35%'},{translate:'0 0'}],680);
  };
  const pots=[p('tiny',[157,353,143,150],'@rootPot'),p('bean',[442,226,214,175],'seedling'),
    p('pot',[442,357,194,166],'@pot'),p('six',[735,277,291,312],'@sixPot')];
  const all=[...row,dark,p('oak',[675,193,349,370],'@oak'),p('shadow',[682,349,348,58],'wet',{objectFit:'fill',opacity:.56})];
  register('room-grow',lines,{
    painting:'@patch',words:['crowded','nutrients'],known:['shade','sunlight'],
    art:['@slimCarrot','@bigCarrot','@carrotSprout','@rotting','@leafPile','wet','rabbit','seed'],
    drop:{seed:async b=>{
      if(b.world.get('crop0'))return fillBed(b);
      const start=b.world.get('seed0')?6:0;
      await Promise.all(xs.slice(start,start?8:6).map((_,i)=>sow(b,i+start)));
    },'@leafPile':b=>rot(b)},
    show:demo(4,[],async(o,b)=>{
      for(const [id,x,line] of [['row',217,'These are close together.'],['space',673,'These have *room*.']]){
        b.setSpots({[id]:{shape:'ring',at:[x,359,366,105]}});b.setTray(['seed']);
        await Promise.all([o.put('seed',id),o.say(line)]);b.clearSpots();
      }
      o.bead();
      await Promise.all([o.say('The same water, and the same *light*.'),days(b,()=>grow(b))]);o.bead();
      b.setTray([]);b.handles(both);
      for(const id of Object.keys(both))await o.open(id);
      b.clearSpots();await Book.name(o,b,'crowded',tag(100,328,164,540),'These were *crowded*. They stayed small.');o.bead();
      b.clearSpots();b.setTray(['@leafPile']);b.setSpots({earth:{shape:'ring',at:[439,373,157,95]}});
      await Promise.all([o.put('@leafPile','earth'),o.say('Old leaves *rot*.')]);
      b.clearSpots();await Book.name(o,b,'nutrients',nutrients,'Now the soil has more *nutrients*.');o.bead();
    }),
    yours:[free('Sow a seed where it has *room*.',give),
      free('Pull up the *big* carrot.',open(carrots,{crop6:pull(6)})),
      free('Hang up the word *crowded*.',names(pulled,{crowded},undefined,[],{win:nibble}))],
    arrive:{
      2:demo(2,under,async(o,b)=>{
        await o.say('It is cool and dark under the *tree*.');o.bead();
        await Promise.all([o.say('The fern grows in the *shade*.'),Field.light(b.world.get('fern'))]);o.bead();
      }),
      3:demo(2,[...windows,lily],async(o,b)=>{
        await Promise.all([Field.light(b.world.get('cactus')),o.say('This plant needs only a *little* water.')]);o.bead();
        await Promise.all([Field.light(b.world.get('lily')),o.say('A water lily grows *in* the water.')]);o.bead();
      })
    },
    cover(w){
      for(let i=0;i<3;i++)w.piece('gardenCarrot'+i,[72+i*45,426,72,96],'@bigCarrot');
    }
  },{
    'rg-sow':{...give,spots:{...give.spots,'in the crowded row':{shape:'ring',at:[221,364,187,101]}},byPlace:true},
    'rg-tag-crowded':names(soil,tags,['crowded']),
    'rg-pull':open(carrots,both,{place:'crop6'}),
    'rg-tag-nut':names(soil,tags,['nutrients']),
    'rg-leaves':put(row,{'@leafPile':'soil'},{soil:[620,369,230,109]},['stone'],{land:b=>rot(b,620)}),
    'rg-tag-shade':names(under,{shade,sunlight:tag(728,102,710,469)},['shade']),
    'rg-fern':put([p('wall',[450,381,900,600],'garden',{clipPath:'inset(38.5% 7.8% 48.3% 63.4%)'}),oak,shadow,sunny],{'@fern':'shade'},{shade:fern.at,'hot, dry wall':[699,341,236,84]},[],{byPlace:true,land:b=>{b.clearSpots();return b.grow('fern',fern.at,{art:fern.art})}}),
    'rg-light':Board.plantSigns({'@sunflower':'0','@lavender':'0','@fern':'1','@ivy':'1'},'light'),
    'rg-why':tap([...carrots,sunny,p('can',[432,324,104,92])],'crowded',{crowded:[207,353,313,226],'watering can':[432,324,110,99],Sun:[729,90,133]}),
    'rg-move':put(sprouts,{'@carrotSprout':'empty'},{empty:[663,333,177,126],'back in the row':[212,326,189,119]},[],{byPlace:true,land:move}),
    'rg-lily':put(windows,{'@waterLily':'pond'},{pond:lily.at,'dry sand':[199,542,176,93]},[],{byPlace:true,land:b=>{b.clearSpots();return b.grow('lily',lily.at,{art:lily.art})}}),
    'rg-drink':Board.plantSigns({'@cactus':'0','@lavender':'0','@waterLily':'1',reeds:'1'},'drink'),
    'rg-needs':Book.build([p('plant',[451,341,184,172],'@carrotSprout')],{sun:[451,109,139],can:[253,335,166,143],'@leafPile':[680,334,222,130]},{win:async b=>{
      b.world.remove('can');await b.water({x:369,top:287,to:370,soak:()=>b.add('wet',[364,400,141,67],'wet')});
      b.world.remove('@leafPile');await rot(b,680);
    }}),
    'rg-pots':tap(pots,'room',{'one plant in a tiny pot':[156,346,171,175],room:[441,279,235,314],'six plants in a big pot':[732,288,262,302]},{painting:'@lawn'}),
    'rg-tag-all':names(all,{crowded,nutrients:tag(438,409,409,524),shade:tag(690,350,725,492)})
  });
})();
