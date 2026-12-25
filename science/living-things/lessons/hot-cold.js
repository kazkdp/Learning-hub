(() => {
  const lines = [
    ["hc-popup",1,"open","Pull the page up. What *place* is it?","Pull the tab up.","Yes! It is a desert."],
    ["hc-tag-desert",1,"tag","Hang up the word *desert*.","It is hot and dry, with sand.","Yes! That is a desert."],
    ["hc-tag-camel",1,"tag","Hang up the word *camel*.","It has a hump on its back.","Yes! That is a camel."],
    ["hc-feet",1,"put","Which *foot* stays on top of the sand?","It is thin. It sinks in.","Yes! A wide foot does not sink."],
    ["hc-tag-arctic",1,"tag","Hang up the word *Arctic*.","It is cold, with ice and snow.","Yes! That is the Arctic."],
    ["hc-tag-bear",2,"tag","Hang up the words *polar bear*.","It is big, with white fur.","Yes! That is a polar bear."],
    ["hc-coat",2,"open","What keeps it *warm*? Look closely.","Move the lens over its fur.","Yes! Thick fur keeps it warm."],
    ["hc-place",2,"sort","*Desert* or Arctic?",{"@camel":"Its wide feet walk on sand.","@dunes":"It is hot and dry.","@polarBear":"Its thick fur is for the cold.","@ice":"It is frozen."},"Yes! Two hot, two cold."],
    ["hc-food",2,"care","Feed the *camel*.","It turns away. It eats plants.","Yes! It eats dry, thorny plants."],
    ["hc-hump",2,"tap","Where does the camel keep its *fat*?","Look on top of its back.","Yes! In its hump."],
    ["hc-tag-cactus",3,"tag","Hang up the word *cactus*.","It is green, with sharp spines.","Yes! That is a cactus."],
    ["hc-inside",3,"open","What is *inside* the cactus?","Pull it open.","Yes! It keeps water inside."],
    ["hc-dry",3,"put","It is very *dry* here. Which plant can grow?","Reeds grow in wet places.","Yes! A cactus keeps water inside."],
    ["hc-build",3,"build","Make the *camel* ready for the desert.",{"@hump":"It goes on its back.","@wideFeet":"They walk on the sand.","@lashes":"They keep sand out of its eyes."},"Yes! It fits the desert."],
    ["hc-tag-all",3,"tag","Hang up all three *words*.",{"desert":"Hot and dry.","Arctic":"Ice and snow.","polar bear":"Thick white fur."},"Yes! You know hot and cold places."]
  ];
  const {piece:p,tag,put,names,tap,open,handle,show,free,register}=Book;
  const {motion,wait,box}=Garden;
  const desert=Board.landscape('desert','@dunes','0 47%,11% 48%,26% 41%,46% 48%,78% 32%,100% 43%','0 68%,100% 68%');
  const north=Board.landscape('north','@ice','0 58%,16% 58%,36% 52%,80% 52%,100% 58%','0 68%,30% 72%,42% 71%,57% 72%,78% 70%,100% 65%');
  const far=Board.landscape('far','@mesa','0 14%,19% 9%,40% 40%,55% 50%,80% 27%,100% 36%','0 62%,100% 62%');
  const camel=p('camel',[481,291,572,385],'@camel'),bear=p('bear',[444,326,607,348],'@polarBear');
  const plant=p('plant',[449,301,340,380],'@cactus');
  const sand=[...desert.scene,camel],snow=[...north.scene,bear],dry=[...far.scene,plant];
  const windows=[desert.windowAt(0),north.windowAt(1)];
  const two={desert:tag(202,350,201,101),Arctic:tag(724,331,698,100)};
  const camelTag=tag(493,251,438,64),bearTag=tag(432,304,360,89),spines=tag(478,283,670,101);
  const thin='@thinFoot',wide='@wideFoot',footAt=[350,379,184,225];
  const demo=(n,s,act)=>show(n,'garden',s,act,'@dunes');
  const marks=Array.from({length:8},(_,i)=>p('print'+i,[29+i*124,474+(i%2)*56,80,77],'@paw',{rotate:'93deg'}));
  async function prints(b){
    for(const mark of marks){
      const el=b.add(mark.id,mark.at,mark.art);Object.assign(el.style,mark.style);
      await motion(el,[{opacity:0,scale:'.72'},{opacity:1,scale:'1.04'},{opacity:1,scale:'1'}],324);
    }
  }
  async function walk(b,animal,leaving=false){
    const el=b.world.get(animal.id)||b.add(animal.id,animal.at,animal.art);
    delete el.dataset.sign;
    const isCamel=animal===camel,cut=isCamel?57:64;
    const clips=isCamel?[[0,40],[40,59],[59,78],[78,100]]:[[0,34],[34,58],[58,76],[76,100]];
    const legs=clips.map(([x,end])=>{
      const leg=el.cloneNode();leg.removeAttribute('data-piece');el.after(leg);
      leg.style.clipPath='inset('+cut+'% '+(100-end)+'% 0 '+x+'%)';
      leg.style.transformOrigin=(x+end)/2+'% '+cut+'%';return leg;
    });
    el.style.clipPath='inset(0 0 '+(99-cut)+'% 0)';
    const path=Array.from({length:17},(_,i)=>({translate:(leaving?-151*i/16:137*(1-i/16))+'% '+(-(Math.sin(i*Math.PI/2)**2)*.95)+'%'}));
    const jobs=[motion(el,path,3320),...legs.map((leg,k)=>motion(leg,path.map((f,j)=>({...f,
      rotate:(k%2?-1:1)*Math.sin(j*Math.PI/2)*9+'deg'})),3320))];
    if(isCamel)jobs.push((async()=>{
      for(let i=0;i<6;i++){
        await wait(485);const x=(leaving?527:891)-i*102;
        const print=b.add('sand'+i,[x,481+i%2*12,58,16],'@dunes');
        Object.assign(print.style,{borderRadius:'50%',objectPosition:'bottom',objectFit:'cover',filter:'brightness(.72)',boxShadow:'inset 0 3px 4px #7c4c22'});
        el.before(print);
      }
    })());
    await Promise.all(jobs);legs.forEach(x=>x.remove());el.style.clipPath='';
    if(leaving)el.remove();
  }
  async function press(b,item){
    const narrow=item===thin,x=narrow?191:370;
    const el=b.add(narrow?'narrow':'wide',[x,379,narrow?72:142,222],item);
    await motion(el,[{translate:'0 -57%'},{translate:'0 1%'},{translate:'0 0'}],690);
    if(narrow){
      el.style.clipPath='inset(0 0 37% 0)';el.style.translate='0 37%';
      await motion(el,[{translate:'0 0',clipPath:'inset(0)'},{translate:'0 37%',clipPath:'inset(0 0 37% 0)'}],720);
    }else await motion(el,[{scale:'1'},{scale:'1.08 .96'},{scale:'1'}],430);
  }
  // The camel stands back, so that the two feet have clear sand in front.
  const back=[653,291,418,281];
  async function standBack(b){
    for(let i=0;i<8;i++)b.world.remove('sand'+i);
    const el=b.world.get('camel');delete el.dataset.sign;
    await motion(el,[{translate:'0 0',scale:'1'},{translate:'30% 0',scale:'.73'}],900);
    box(el,back);
  }
  const steps=put([...desert.scene,p('small',back,'@camel')],{[wide]:'sand'},{sand:footAt},[],{land:press});
  const lens=handle('lens',[699,160],[440,283],{layers:['bear'],start:[699,160],radius:104,
    patches:[{at:[440,283,208,208],art:'@bearFur'}]});
  const inside=p('inside',plant.at,'@cactusInside');
  const halves=['left','right'].map((id,i)=>p(id,plant.at,'@cactus',{clipPath:i?'inset(0 0 0 50%)':'inset(0 50% 0 0)'}));
  const split=handle('tab',[450,349],[681,349],{layers:['left','right'],travel:0,ms:1610,paint:(b,t)=>{
    halves.forEach(({id},i)=>{const el=b.world.get(id);delete el.dataset.sign;el.style.translate=(i?1:-1)*56*t+'% 0';});
  }});
  const buildAt={'@hump':[542,136,180,73],'@wideFeet':[514,463,515,41],'@lashes':[282,130,78,49]};
  const bare=p('back',camel.at,camel.art,{clipPath:'polygon(0 0,45% 0,45% 19%,77% 19%,77% 0,100% 0,100% 90%,0 90%)'});
  async function blink(b){
    const fringe=b.add('blink',[282,130,77,39],'@lashes');
    const grains=Array.from({length:12},(_,i)=>{
      const speck=b.add('grain'+i,[75+i*17,110+(i*37)%57,9,6],'@dunes');
      Object.assign(speck.style,{borderRadius:'50%',objectFit:'cover',objectPosition:'bottom'});
      return speck;
    });
    await Promise.all([motion(fringe,[{scale:'1 -1'},{scale:'1 1'},{scale:'1 1'},{scale:'1 -1'}],1270),
      ...grains.map(el=>motion(el,[{opacity:0},{opacity:1,translate:'1200% -130%'},{translate:'3800% 50%',opacity:0}],1190))]);
    grains.forEach(el=>el.remove());fringe.remove();
  }
  async function chew(b){
    const bush=b.add('bush',[174,431,261,117],'@thorn'),el=b.world.get('camel');
    delete el.dataset.sign;el.style.transformOrigin='65% 90%';
    await motion(el,[0,-18,-25,-23,-25,0].map(rotate=>({rotate:rotate+'deg'})),2400);
    await motion(bush,[{scale:'1'},{scale:'.91'}],490);
  }
  function cards(w,swing=false){
    const cord=w.piece('cord',[727,242,287,4],'@dunes');
    Object.assign(cord.style,{filter:'brightness(.48)',objectFit:'fill'});
    desert.postcard(w,0,swing);north.postcard(w,1,swing);
  }
  Field.farCards=cards;
  register('hot-cold',lines,{
    painting:'@dunes',words:['desert','camel','Arctic'],later:{2:['polar bear'],3:['cactus']},
    art:['@dunes','@ice','@camel',wide,thin,'@paw'],drop:{[thin]:b=>press(b,thin),[wide]:b=>press(b,wide)},
    show:demo(5,desert.closed,async(o,b)=>{
      await Promise.all([desert.turn(o,b),o.say('This is a *desert*.')]);
      await Book.name(o,b,'desert',tag(333,328,485,103),'It is hot and dry.');o.bead();
      b.clearSpots();await walk(b,camel);await blink(b);await Book.name(o,b,'camel',camelTag,'A *camel* lives here.');o.bead();
      b.clearSpots();await standBack(b);b.setTray([thin,wide]);
      for(const [item,x,line] of [[thin,191,'This foot *sinks*.'],[wide,370,"The camel's foot is *wide*."]]){
        b.setSpots({sand:{shape:'ring',at:[x,405,163,211]}});await Promise.all([o.put(item,'sand'),o.say(line)]);b.clearSpots();
      }
      o.bead();
      for(const id of ['narrow','wide'])b.world.remove(id);
      await desert.turn(o,b,true,[{...camel,at:back}]);await Promise.all([north.turn(o,b),o.say('This is the *Arctic*.')]);
      await Book.name(o,b,'Arctic',tag(684,208,466,96),'It is very cold.');o.bead();
      await prints(b);await o.say('Who *lives* here?');o.bead();await o.wait(860);
    }),
    yours:[free('Pull the *page* up.',desert.open),free('Put the *wide* foot on the sand.',steps),
      free('Hang up the word *camel*.',names(sand,{camel:camelTag},['camel'],[],{win:b=>walk(b,camel,true)}))],
    arrive:{
      2:demo(2,north.closed,async(o,b)=>{
        await north.turn(o,b);marks.forEach(m=>Object.assign(b.add(m.id,m.at,m.art).style,m.style));
        await Promise.all([walk(b,bear),o.say('A *polar bear*.')]);o.bead();
        b.handles({coat:lens});
        await Promise.all([o.open('coat'),o.say('Thick *fur* keeps it warm.')]);o.bead();
      }),
      3:demo(2,far.closed,async(o,b)=>{
        await Promise.all([far.turn(o,b),o.say('Another desert, *far* away.')]);o.bead();
        const el=b.add("plant",plant.at,plant.art);await Field.light(el);await Book.name(o,b,'cactus',spines,'A *cactus* grows here.');o.bead();
      })
    },
    cover(w){cards(w);}
  },{
    'hc-popup':desert.open,
    'hc-tag-desert':names(windows,two,['desert']),
    'hc-tag-camel':names(sand,{camel:camelTag,desert:tag(211,457,197,544)},['camel']),
    'hc-feet':{...steps,tray:[wide,thin]},
    'hc-tag-arctic':names(windows,two,['Arctic']),
    'hc-tag-bear':names(snow,{'polar bear':bearTag,Arctic:tag(744,207,712,89)},['polar bear']),
    'hc-coat':open(snow,{coat:lens},{win:async b=>{
      const el=b.world.get('bear');delete el.dataset.sign;
      const flakes=Array.from({length:10},(_,i)=>b.add('flake'+i,[278+39*i,175+(i%3)*16,12,11],'@bearFur'));
      flakes.forEach(f=>f.style.borderRadius='50%');
      await Promise.all([motion(el,[0,-3,4,-2,0].map(x=>({rotate:x+'deg'})),700),
        ...flakes.map((f,i)=>motion(f,[{translate:'0 0'},{translate:(i-5)*91+'% -320%'},{translate:(i-5)*183+'% 1640%',opacity:0}],1090))]);
      flakes.forEach(f=>f.remove());
      el.style.transformOrigin='bottom';await motion(el,[{scale:'1'},{scale:'1.06 .73'}],1100);
    }}),
    'hc-place':Board.signs({'@camel':'0','@dunes':'0','@polarBear':'1','@ice':'1'},['desert','Arctic']),
    'hc-food':put(sand,{'@thorn':'animal'},{animal:[238,175,164,131]},['fish'],{land:chew}),
    'hc-hump':tap(sand,'hump',{hump:[541,153,179,135],feet:[510,454,494,98],tail:[755,302,95,158]}),
    'hc-tag-cactus':names(dry,{cactus:spines,sand:tag(314,475,253,547)},['cactus']),
    'hc-inside':open([...far.scene,inside,...halves],{plant:split}),
    'hc-dry':put(far.scene,{'@cactus':'sand'},{sand:plant.at},['reeds'],{land:async b=>Field.light(b.add('plant',plant.at,plant.art))}),
    'hc-build':Book.build([...desert.scene,bare],buildAt),
    'hc-tag-all':names([...windows,p('camel',[220,325,390,263],camel.art),p('bear',[675,337,412,236],bear.art)],
      {...two,'polar bear':tag(623,338,681,532)})
  });
})();
