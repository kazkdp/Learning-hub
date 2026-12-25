(() => {
  const lines = [
    ["fc-leaf",1,"care","Feed the *caterpillar*.","It turns away. It eats leaves.","Yes! It eats the leaf."],
    ["fc-tag-cat",1,"tag","Hang up the word *caterpillar*.","It is small, green and soft.","Yes! That is a caterpillar."],
    ["fc-tag-tit",1,"tag","Hang up the words *blue tit*.","It is a little blue and yellow bird.","Yes! That is a blue tit."],
    ["fc-order",1,"order","Make the *food chain*.","Start with the plant.","Yes! Leaf, caterpillar, blue tit."],
    ["fc-tag-chain",1,"tag","Hang up the words *food chain*.","It shows who eats what.","Yes! That is a food chain."],
    ["fc-bird",2,"care","Feed the *blue tit*.","It turns away. It eats caterpillars.","Yes! It eats the caterpillar."],
    ["fc-rose",2,"order","Make this *food chain*.","Start with the plant. The ladybird eats greenfly.","Yes! Rose, greenfly, ladybird."],
    ["fc-first",2,"put","What does this chain *start* with?","A ladybird is an animal. Start with a plant.","Yes! It starts with a plant."],
    ["fc-arrow",2,"tap","Who eats the *leaf*? Look at the arrow.","The arrow goes from the leaf to the next card.","Yes! The caterpillar eats the leaf."],
    ["fc-gone",2,"open","Take the *leaf* away. What happens?","Pull the leaf off the chain.","Yes! Without plants, they have no food."],
    ["fc-pond",3,"order","Make the pond's *food chain*.","Start with the plant. The big bird is last.","Yes! It starts with a plant."],
    ["fc-next",3,"next","Who eats the *stickleback*?",{"ladybird":"It eats tiny greenfly.","rabbit":"It eats only plants."},"Yes! The heron eats the fish."],
    ["fc-start-sort",3,"sort","Does it *start* a food chain, or eat?",{"@oakLeaf":"It is a plant.","weed":"It is a plant.","@caterpillar":"It is an animal. It eats.","heron":"It is an animal. It eats."},"Yes! Plants start it."],
    ["fc-who",3,"open","Who ate this *leaf*? Look underneath.","Look under the leaf with a bite.","Yes! The caterpillar."],
    ["fc-tag-all",3,"tag","Hang up all three *words*.",{"caterpillar":"It eats leaves.","blue tit":"It is a bird.","food chain":"It shows who eats what."},"Yes! You know food chains."]
  ];
  const {piece:p,tag,put,names,tap,open,handle,show,free,register}=Book;
  const {motion,wait}=Garden;
  const cat='@caterpillar',tit='@blueTit',leaf='@oakLeaf';
  const oak=[p('tree',[306,243,674,608],'@oakHole'),p('bough',[773,75,373,287],'@oakBranch')];
  const grub=p('grub',[398,283,137,73],cat),bird=p('bird',[633,189,233,198],tit);
  const meal=p('meal',[433,326,272,117],'@bitten');
  const feeding=[...oak,meal,grub],both=[...feeding,bird];
  const cards=[leaf,cat,tit],pond=['weed','tadpole','stickleback','heron'],rose=['rose','greenfly','ladybird'];
  const full=Board.chain(cards),first=Board.chain(cards,[0]),last=Board.chain(pond,[3]);
  const complete=[...both,...full.scene];
  const caterpillar=tag(398,279,367,114),blue=tag(649,193,737,328),chain=tag(447,504,450,553);
  const demo=(n,s,act,bg='@lawn')=>show(n,'garden',s,act,bg);
  const tagBoth={caterpillar,'blue tit':blue};
  const give=put([...oak,grub],{[leaf]:'grub'},{grub:[419,314,247,123]},[],{land:munch});
  const pull=open([...oak,...full.scene],{pull:full.tab()});
  const rise=async(o,b,key,tab)=>{
    b.clearSpots();b.setTray([]);b.handles({[key]:tab});await o.open(key);b.clearSpots();
  };
  async function munch(b){
    const el=b.world.get('grub');
    const food=b.add('meal',meal.at,'@bitten');el.before(food);
    const cover=b.add('bite',[440,293,100,58],'@bitten');
    el.before(cover);cover.style.rotate='165deg';
    delete el.dataset.sign;
    const bits=[0,1,2].map(i=>{
      const bit=el.cloneNode();bit.removeAttribute('data-piece');el.after(bit);
      bit.style.clipPath='inset(0 '+[65,31,0][i]+'% 0 '+[0,32,66][i]+'%)';return bit;
    });
    el.style.visibility='hidden';
    for(let j=0;j<2;j++){
      await Promise.all(bits.map((bit,i)=>motion(bit,[{translate:j*9+'% 0'},
        {translate:(j*9+9-4.5*i)+'% '+(i===1?-10:0)+'%',scale:i===1?'1.13 1.18':'1'},
        {translate:(j+1)*9+'% 0',scale:'1'}],560)));
    }
    await Promise.all([motion(cover,[{scale:'1'},{scale:'.6'},{scale:'0'}],890),
      motion(bits[2],[0,9,0,9,0].map(d=>({translate:'18% '+d+'%'})),890)]);
    cover.remove();bits.forEach(e=>e.remove());el.style.visibility='';el.style.translate='18% 0';
  }
  let voice;
  function cheep(){
    if(!Kit.soundsOn()||!window.AudioContext)return;
    voice ||= new AudioContext();
    if(voice.state!=='running')return;
    for(const delay of [0,.19]){
      const t=voice.currentTime+delay,note=voice.createOscillator(),volume=voice.createGain();
      note.frequency.setValueAtTime(2190,t);note.frequency.exponentialRampToValueAtTime(3370,t+.053);
      note.frequency.exponentialRampToValueAtTime(2520,t+.119);
      volume.gain.setValueAtTime(0,t);volume.gain.linearRampToValueAtTime(.018,t+.021);
      volume.gain.linearRampToValueAtTime(0,t+.12);note.connect(volume).connect(voice.destination);
      note.start(t);note.stop(t+.13);
    }
  }
  async function carry(b){
    const standing=b.world.get('bird'),bug=b.world.get('grub')||b.add('grub',[506,238,115,61],cat);
    const fly=b.add('fly',[617,160,221,209],'@titFlight');
    if(!standing){
      await motion(fly,[{translate:'160% -93%'},{translate:'44% -28%'},{translate:'0 0'}],1030);
      fly.style.visibility='hidden';b.add('bird',bird.at,tit);
    }else fly.style.visibility='hidden';
    const el=b.world.get('bird');delete el.dataset.sign;delete bug.dataset.sign;
    el.style.transformOrigin='50% 92%';
    await motion(el,[0,-6,0,4,0,-23].map(x=>({rotate:x+'deg'})),980);
    el.remove();bug.remove();fly.style.visibility='';
    const parcel=b.add('parcel',[510,186,80,43],cat);
    const path=[[0,0],[-110,-66],[-292,-35],[-407,32]];
    await Promise.all([fly,parcel].map((part,i)=>motion(part,path.map(([x,y])=>({
      translate:x/(i?.8:2.21)+'% '+y/(i?.43:2.09)+'%'
    })),1550)));
    parcel.remove();fly.remove();cheep();await peek(b,false);
  }
  async function peek(b,leave=true){
    const el=b.add('peek',[122,180,148,126],tit);
    el.style.scale='-1 1';el.style.clipPath='ellipse(30% 39% at 27% 42%)';
    await motion(el,[{translate:'-18% 10%'},{translate:'0 0'},{rotate:'7deg'},{rotate:'0deg'}],880);
    if(leave){
      el.remove();const fly=b.add('away',[202,181,180,170],'@titFlight');fly.style.scale='-1 1';
      await motion(fly,[{translate:'0 0'},{translate:'160% -49%'},{translate:'465% -120%'}],1950);
    }
  }
  function makeOrder(list,painting,back=[]){
    const c=Board.chain(list,list.map((_,i)=>i));
    return {...c.order,painting,scene:[...back,...c.scene]};
  }
  const flowers=[p('rose',[353,192,352,312]),p('fly',[489,224,66,51],'greenfly'),p('bug',[583,232,123,103],'ladybird')];
  const pool=[p('weed',[120,233,173,231]),p('tadpole',[325,255,142,97]),p('stickleback',[504,192,195,125]),p('heron',[740,176,227,334])];
  const leaves=[...oak,p('hidden',[450,292,157,85],cat)];
  const tabs={};
  [166,450,734].forEach((x,i)=>{
    const id='leaf'+i;
    leaves.push(p(id,[x,301,264,169],i===1?'@bitten':leaf,{rotate:i===1?'0deg':'82deg'}));
    tabs[id]=handle('tab',[x,344],[x,114],{layers:[id],travel:0,ms:920,paint:(b,t)=>{
      const el=b.world.get(id);delete el.dataset.sign;el.style.translate='0 '+(-110*t)+'%';
    }});
  });
  register('food-chains',lines,{
    painting:'@lawn',words:['caterpillar','blue tit','food chain'],art:[...cards,'@oakHole','@bitten','@titFlight','@paperRing','@paperArrow'],
    drop:{[leaf]:b=>b.world.get('ring0')?full.hang(b,0):munch(b),[cat]:b=>full.hang(b,1),[tit]:b=>full.hang(b,2)},
    show:demo(4,[...oak,grub],async(o,b)=>{
      b.setSpots(give.spots);b.setTray([leaf]);
      await Promise.all([o.put(leaf,'grub'),o.say('A *caterpillar*.')]);
      b.clearSpots();await Book.name(o,b,'caterpillar',caterpillar,'It eats the leaf.');o.bead();
      b.clearSpots();await Promise.all([carry(b),o.say('A *blue tit*.')]);
      await Book.name(o,b,'blue tit',tag(170,185,341,79),'It eats the caterpillar.');o.bead();
      b.clearSpots();
      const ready=Board.chain(cards,[0,1,2]);
      for(const part of ready.scene){
        const el=b.add(part.id,part.at,part.art);if(part.id.startsWith('arrow'))el.style.opacity=0;
      }
      b.setSpots(ready.spots);b.setTray(cards);
      for(const [i,item] of cards.entries())await o.put(item,String(i));
      b.clearSpots();
      for(const i of [1,2]){
        const el=b.world.get('arrow'+i);el.style.opacity=1;
        await motion(el,[{translate:'-45% 0',opacity:0},{translate:'0 0',opacity:1}],510);
      }
      await o.say('The arrow points to the one that *eats*.');
      await Book.name(o,b,'food chain',chain,'A *food chain*.');o.bead();
      await rise(o,b,'pull',full.tab());b.hang({'food chain':chain});
      await Promise.all([o.say('It starts with a *plant*.'),Field.light(b.world.get('link0'))]);o.bead();await o.wait(820);
    }),
    yours:[free('Give the caterpillar a *leaf*.',give),free('Pull the *chain*.',pull),
      free('Hang up the words *food chain*.',names(pull.scene,{'food chain':chain},undefined,[],{win:peek}))],
    arrive:{
      2:demo(2,[...flowers,...Board.chain(rose).scene],async(o,b)=>{
        await o.say('Here is another *food chain*.');o.bead();
        await Promise.all([o.say('It starts with a plant too.'),Field.light(b.world.get('link0'))]);o.bead();
      }),
      3:demo(1,[...pool,...Board.chain(pond).scene],async(o,b)=>{
        await o.say('This food chain is *longer*.');o.bead();
      },'pond')
    },
    cover(w){
      const visitor=w.piece('blueTit',[155,149,71,62],tit);
      // Keep two earlier animals beside the new bird in the completed garden.
      const earlier=visitor.parentElement?.querySelectorAll('[data-piece=robin],[data-piece=rabbit],[data-piece=lizard],[data-piece=snail],[data-piece=ladybird],[data-piece=frog],[data-piece=bug],[data-piece=centipede],[data-piece=beetle]');
      [...(earlier||[])].slice(0,-2).forEach(el=>el.remove());
    }
  },{
    'fc-leaf':{...give,tray:[leaf,'worm']},
    'fc-tag-cat':names(both,tagBoth,['caterpillar']),
    'fc-tag-tit':names(both,tagBoth,['blue tit']),
    'fc-order':makeOrder(cards,'@lawn',both),
    'fc-tag-chain':names(complete,{'food chain':chain,'blue tit':blue},['food chain']),
    'fc-bird':put([...oak,bird],{[cat]:'bird'},{bird:bird.at},[leaf],{land:carry}),
    'fc-rose':makeOrder(rose,'@lawn',flowers),
    'fc-first':{...first.order,put:{[leaf]:'0'},tray:[leaf,'ladybird'],scene:[...oak,...first.scene]},
    'fc-arrow':tap([...oak,...full.scene],'caterpillar',{caterpillar:[450,450,156,147],'blue tit':[720,450,156,147]}),
    'fc-gone':open([...oak,...full.scene],{leaf:full.tab(0)},{win:b=>full.restore(b,0)}),
    'fc-pond':makeOrder(pond,'pond',pool),
    'fc-next':{...last.order,painting:'pond',put:{heron:'3'},tray:['heron','ladybird','rabbit'],scene:[...pool.slice(0,-1),...last.scene]},
    'fc-start-sort':Board.signs({[leaf]:'0',weed:'0',[cat]:'1',heron:'1'},['starts it','eats']),
    'fc-who':open(leaves,tabs,{place:'leaf1'}),
    'fc-tag-all':names(complete,{...tagBoth,'food chain':chain})
  });
})();
