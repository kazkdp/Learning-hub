(() => {
  const lines = [
    ["pn-water",1,"care","This plant is *dry*. Help it.","It has light. The soil is dry.","Yes! It drinks and lifts up."],
    ["pn-tag-water",1,"tag","Hang up the word *water*.","It drank it.","Yes! It needs water."],
    ["pn-open",1,"open","Open the *cupboard*.","Pull the tab.","Yes! It is yellow in the dark."],
    ["pn-light",1,"put","It needs *light*. Where does it go?","It is dark in there.","Yes! It turns green in the light."],
    ["pn-tag-light",1,"tag","Hang up the word *light*.","The window lets it in.","Yes! It needs light."],
    ["pn-tag-warm",2,"tag","Hang up the word *warm*.","Not too cold.","Yes! It needs to be warm."],
    ["pn-which",2,"care","What does *this* plant need? Look closely.",{"sun":"It has light. It is green.","blanket":"It is warm in here. The soil is dry."},"Yes! It needed water."],
    ["pn-which-2",2,"care","What does *this* one need?","The soil is wet. It is yellow and thin.","Yes! It needed light."],
    ["pn-fair",2,"tap","Which one has *no* water?","Look at the soil.","Yes! That soil is dry."],
    ["pn-sort",2,"sort","Will it *grow*?",{"healthy":"Water, light, and warm.","cupboard":"It has no light.","step":"It is too cold."},"Yes! Only one has all three."],
    ["pn-warm",3,"put","This one is too *cold*. Where does it go?","It is frosty there.","Yes! It can grow in the warm."],
    ["pn-tulip",3,"care","The *tulip* is drooping. Help it.","It is in the Sun. The soil is dry.","Yes! Tulips need water too."],
    ["pn-seedling",3,"put","The *seedling* is pale. Where does it go?","There is not much light there.","Yes! Now it can turn green."],
    ["pn-three",3,"build","Give the plant *all* it needs.",{"drop":"Into the soil.","sun":"In the sky.","@door":"Shut the cold out."},"Yes! Water, light and warm."],
    ["pn-tag-all",3,"tag","Hang up all three *words*.",{"water":"For the soil.","light":"From the window.","warm":"Not on the frosty step."},"Yes! You know what a plant needs."]
  ];
  const {piece:p,tag,put,names,tap,open,handle,free,show,register}=Book;
  const {motion}=Garden;
  const shed='@shed', shelf=[301,329], dark=[158,543], step=[763,540], shade=[455,552];
  const left=[111,329],right=[498,329];
  const pale='sepia(1) saturate(3) brightness(1.48)';
  const cold='saturate(.56) brightness(1.22) drop-shadow(0 -3px 2px white)';
  const doors=[p('doorL',[84,449,158,203],'@door',{objectFit:'fill'}),
    p('doorR',[237,449,158,203],'@door',{objectFit:'fill',scale:'-1 1'})];
  const latch=handle('doors',[161,457],[298,457],{layers:['doorL','doorR'],ms:1200});
  const soil=([x,y])=>[x,y-86,90,27];
  const ring=([x,y])=>[x,y-97,167,192];
  function pot(id,[x,y],dry=false){
    return [p(id+'Pot',[x,y-45,104,101],'@pot'),p(id+'Soil',soil([x,y]),dry?'dry':'wet',{objectFit:'fill'})];
  }
  // Both leaves turn about the fork. The stalk stays rooted in the pot.
  function bean(id,pos,state){
    const [x,y]=pos,thin=state==='dark',frost=state==='cold',dry=state==='dry';
    const art=state==='sun'?'sunLeaves':'seedling';
    const at=[x,y-137,144,108];
    const style={transformOrigin:'50% 100%',filter:thin||state==='sun'?pale:frost?cold:'none',
      transform:thin?'rotate(17deg) scale(.73,1.12)':frost?'scale(.83)':'none'};
    return [...pot(id,pos,dry),
      p(id+'Stem',at,art,{...style,clipPath:'polygon(42% 53%,57% 53%,57% 100%,42% 100%)'}),
      ...[-1,1].map(side=>p(id+side,at,art,{...style,
        clipPath:side===1?'polygon(50% 0,100% 0,100% 100%,59% 100%,56% 56%,50% 56%)':'polygon(0 0,50% 0,50% 56%,44% 56%,41% 100%,0 100%)',
        ...dry?{transformOrigin:'50% 55%',rotate:side*54+'deg'}:{}
      })),
      ...frost?[-1,1].map(side=>p(id+'Ice'+side,[x+side*40,y-158,24],'star')):[]];
  }
  const all=[...bean('a',left),...bean('b',shelf),...bean('c',right)];
  const cabinet=[...bean('b',dark,'dark'),...doors];
  const dry=bean('a',shelf,'dry'), yellow=bean('b',shelf,'dark');
  const flowers=[...pot('a',shelf,true),p('stem',[301,187,94,117],'@bulbLeaves'),
    p('head',[301,102,85,76],'@tulip',{rotate:'-59deg',transformOrigin:'bottom'})];
  const sun=[p('rays',[480,107,131]),p('sun',[480,107,88])];
  const symbols=[...doors,...sun,p('water',[147,203,83],'drop'),p('warm',[763,288,223,512],'@door',{objectFit:'fill'})];
  const tags={water:tag(149,215,145,86),light:tag(462,103,449,246),warm:tag(759,251,550,444)};
  const openDoors=open(cabinet,{cupboard:latch});
  const transition=(el,end,ms=1400)=>{
    const start=Object.fromEntries(Object.keys(end).map(k=>[k,getComputedStyle(el)[k]]));
    Object.assign(el.style,end);
    return motion(el,[start,end],ms);
  };
  const leaves=(b,id)=>[-1,1].map(side=>b.world.get(id+side));
  async function move(b,id,from,to){
    const [x,y]=from;
    const parts=[id+'Pot',id+'Soil',id+'Stem',id+'-1',id+'1',id+'Ice-1',id+'Ice1'];
    const box=b.world.pieces.getBoundingClientRect();
    await Promise.all(parts.map(async key=>{
      const el=b.world.get(key);
      if(!el)return;
      const dx=(to[0]-x)*box.width/900,dy=(to[1]-y)*box.height/600;
      const end=(parseFloat(el.dataset.dx||0)+dx)+'px '+(parseFloat(el.dataset.dy||0)+dy)+'px';
      const start=el.style.translate||'0px 0px';
      el.dataset.dx=parseFloat(el.dataset.dx||0)+dx;el.dataset.dy=parseFloat(el.dataset.dy||0)+dy;
      el.style.translate=end;
      await motion(el,[{translate:start},{translate:end}],1060);
    }));
  }
  function add(b,pieces){
    for(const {id,at,art,style} of pieces)Object.assign(b.add(id,at,art).style,style);
  }
  async function newLeaf(b,[x,y]){
    const leaf=b.add('newLeaf',[x,y-181,59,101],'leaf');
    leaf.style.transformOrigin='bottom';
    await motion(leaf,[{scale:'0'},{scale:'.42 .81'},{scale:'1'}],1430);
  }
  async function colour(b,id,style){
    await Promise.all([...leaves(b,id),b.world.get(id+'Stem')].map(el=>transition(el,style,1750)));
  }
  async function green(b){
    await Moves.days(b);
    await colour(b,'b',{filter:'none',transform:'none'});
  }
  async function thaw(b,pos){
    await Moves.days(b);
    await Promise.all([-1,1].map(s=>transition(b.world.get('cIce'+s),{opacity:'0',scale:'.2'},850)));
    await colour(b,'c',{filter:'none',transform:'none'});
    await newLeaf(b,pos);
  }
  async function pour(b,pos){
    const [x,y]=pos;
    await b.water({x,top:y-91,to:y-52,async soak(){
      const old=b.world.get('aSoil'),wet=b.add('wet',soil(pos),'wet');
      wet.style.objectFit='fill';old.after(wet);
      await motion(wet,[{opacity:0},{opacity:1}],1000);old.remove();
    }});
  }
  async function water(b,pos){
    await pour(b,pos);
    await Moves.days(b);
    const head=b.world.get('head');
    if(head)await transition(head,{rotate:'0deg'},1600);
    else await Promise.all(leaves(b,'a').map(el=>transition(el,{rotate:'0deg'},1750)));
  }
  const help=(scene,wrong=['sun'])=>put([...doors,...sun,...scene],{can:'soil'},{soil:[301,236,147,90]},wrong,{land:b=>water(b,shelf)});
  const bring=(item,other,pos,extra=[])=>put(extra,{[item]:'shelf'},{shelf:ring(pos),[other]:ring(other==='step'?step:other==='shade'?shade:dark)},[],{
    async land(b){
      if(item==='cold'){add(b,bean('c',pos,'cold'));await thaw(b,pos);}
      else{add(b,bean('b',pos,item==='pale'?'sun':'dark'));await green(b);}
    }
  });
  const mini=(plant='seedling')=>[['@pot',50,75,46,45],[plant,50,36,64,49]];
  const demo=(parts,scene,act)=>show(parts,'garden',scene,act,shed);
  async function hang(o,b,word,place,line){
    b.setSpots({[word]:place},true);b.setTray([word],'tag');
    await o.say(line);await o.put(word,word,'tag');await o.rest();
  }
  const finalTags={water:tag(107,242,135,67),light:tag(303,135,329,422),warm:tag(717,266,749,123)};
  const trio=[...bean('a',left,'dry'),...bean('b',dark,'dark'),...bean('c',step,'cold')];
  const choices={grows:{sign:'grows',icon:'seedling',at:[220,350,380,287],shape:'bin',holds:1},still:{sign:"won't grow",icon:'star',at:[674,350,390,287],shape:'bin',holds:2}};
  const stressed=bean('a',shelf,'dry');
  for(const part of stressed.slice(2))part.style.filter=pale;
  const needs=put([...stressed,...doors],{drop:'soil',sun:'sky','@door':'door'},
    {soil:[301,246,133,86],sky:[471,99,139],door:[764,289,188,395]},[],{
      async land(b,key){
        if(key==='drop')await water(b,shelf);
        if(key==='sun'){
          add(b,sun);await Moves.days(b);await colour(b,'a',{filter:'none'});
        }
        if(key==='@door')add(b,[symbols.at(-1)]);
      },
      async win(b){
        await Moves.days(b);
        await newLeaf(b,shelf);
      }
    });
  register('plant-needs',lines,{
    painting:shed,words:['water','light'],later:{2:['warm']},
    art:['@pot','@door','seedling','wet','dry','star','leaf','can','sun','rays','drop'],
    cards:{yellow:mini(),cold:[...mini(),['star',29,25,16],['star',70,27,16]],pale:mini('sunLeaves'),
      healthy:mini(),cupboard:[['@door',50,50,94,99],...mini()],step:[...mini(),['star',18,25,22],['star',77,33,18]],
      blanket:[['@tray2',50,54,87,67]]},
    drop:{can:b=>water(b,left)},
    show:demo(5,all,async(o,b)=>{
      await o.say('Three bean plants. All the *same*.');await o.say('I change just *one* thing.');o.bead();
      await Moves.days(b);
      b.world.get('aSoil').src=Garden.url('dry');
      await Promise.all([o.say('No water. It *droops*.'),...leaves(b,'a').map((el,i)=>{
        el.style.transformOrigin='50% 55%';return transition(el,{rotate:(i?54:-54)+'deg'});
      })]);
      b.setSpots({soil:{at:[111,237,132,85],shape:'ring'}});b.setTray(['can']);await o.put('can','soil');
      b.clearSpots();await hang(o,b,'water',finalTags.water,'It needs *water*.');o.bead();
      await move(b,'b',shelf,dark);add(b,doors);await Moves.days(b);
      await colour(b,'b',{filter:pale,transform:'rotate(17deg) scale(.73,1.12)'});
      b.handles({cupboard:latch});await o.open('cupboard');await o.say('In the dark, it goes *yellow*.');
      b.clearSpots();await move(b,'b',dark,shelf);await green(b);
      await hang(o,b,'light',finalTags.light,'It needs *light*.');o.bead();
      await move(b,'c',right,step);await Moves.days(b);
      await colour(b,'c',{filter:cold,transform:'scale(.83)'});
      add(b,bean('c',step,'cold').slice(-2));await o.say('Too cold. It cannot *grow*.');
      await move(b,'c',step,right);
      add(b,[symbols.at(-1)]);await thaw(b,right);
      b.hang({water:finalTags.water,light:finalTags.light});
      await hang(o,b,'warm',finalTags.warm,'It needs to be *warm*.');o.bead();
      await o.say('Water, light, and warm.');o.bead();await o.wait(800);
    }),
    yours:[
      free('This one is *dry*. Help it.',put([...trio,...doors],{can:'soil'},{soil:[111,240,133,84]},[],{land:b=>water(b,left)})),
      free('Open the *cupboard*.',open([...bean('a',left),...bean('c',step,'cold'),...cabinet],{cupboard:latch},{win:async b=>{
        await move(b,'b',dark,shelf);await green(b);
      }})),
      free('This one is *cold*. Bring it in.',put([...bean('a',left),...bean('b',shelf),...doors],{cold:'inside'},{inside:ring(right)},[],{
        land:async b=>{add(b,bean('c',right,'cold'));await thaw(b,right);}
      }))
    ],
    arrive:{
      2:demo(1,[...bean('a',left,'dry'),...bean('b',shelf,'dark'),...bean('c',right,'cold'),...doors],async(o,b)=>{
        await Field.light(b.world.get('cStem'));await hang(o,b,'warm',tag(500,188,730,122),'It needs to be *warm*.');o.bead();
      }),
      3:demo(1,[...doors,...flowers,...bean('b',right,'sun')],async o=>{await o.say('Every plant needs them.');o.bead();})
    },
    cover(w){w.piece('bean',[318,352,141,144],'seedling');}
  },{
    'pn-water':help(dry),
    'pn-tag-water':names(symbols,{water:tags.water,light:tags.light},['water']),
    'pn-open':openDoors,
    'pn-light':bring('yellow','cupboard',shelf),
    'pn-warm':bring('cold','step',shelf,doors),
    'pn-tag-light':names(symbols,{light:tags.light,water:tags.water},['light']),
    'pn-which':help(dry,['sun','blanket']),
    'pn-which-2':put([...doors,...yellow],{sun:'light'},{light:[443,111,126]},['can'],{land:async b=>{add(b,sun);await green(b);}}),
    'pn-tag-warm':names(symbols,{warm:tags.warm,light:tags.light},['warm']),
    'pn-fair':tap([...doors,...bean('a',left),...bean('b',shelf),...pot('c',right,true),...bean('c',right).slice(2)],
      'dry',{first:[111,246,135,109],second:[301,246,135,109],dry:[498,246,135,109]}),
    'pn-sort':put([],{healthy:'grows',cupboard:'still',step:'still'},choices,[],{
      land(b,key,spot){
        const x=spot.at[0]+(spot.holds===1?0:spot.filled.length===1?-94:94);
        if(key==='cupboard')add(b,[p('shade',[x,342,172,225],'@door',{filter:'brightness(.38)'})]);
        add(b,bean(key,[x,439],{step:'cold',cupboard:'dark'}[key]));
      }
    }),
    'pn-tulip':help(flowers),
    'pn-seedling':bring('pale','shade',shelf,doors),
    'pn-three':needs,
    'pn-tag-all':names(symbols,tags)
  });
})();
