(() => {
  const lines = [
    ["wp-find",1,"open","Who is hiding in the *leaves*?","Swing the branch.","Yes! A sloth."],
    ["wp-tag-rain",1,"tag","Hang up the word *rainforest*.","It has tall trees and lots of rain.","Yes! That is a rainforest."],
    ["wp-hang",1,"put","Where does the *sloth* hang?","Its claws can't hook on to a rock.","Yes! Its claws hook on."],
    ["wp-tag-sloth",1,"tag","Hang up the word *sloth*.","It hangs in the tree.","Yes! That is a sloth."],
    ["wp-tag-ocean",1,"tag","Hang up the word *ocean*.","It is deep, salty water.","Yes! That is the ocean."],
    ["wp-tag-clown",2,"tag","Hang up the word *clownfish*.","It is orange, with white stripes.","Yes! That is a clownfish."],
    ["wp-tag-anemone",2,"tag","Hang up the word *anemone*.","It has lots of soft arms.","Yes! It is an animal too."],
    ["wp-hide",2,"put","A big fish is coming. *Hide* the clownfish.","The big fish can see it there.","Yes! The anemone keeps it safe."],
    ["wp-place",2,"sort","*Rainforest* or ocean?",{"@sloth":"It hangs in a tree.","@tallTree":"It grows on land.","@clownfish":"It swims.","@anemone":"It lives under water."},"Yes! Two and two."],
    ["wp-food",2,"care","Feed the *sloth*.","It turns away. It eats leaves.","Yes! It eats leaves, very slowly."],
    ["wp-tag-turtle",3,"tag","Hang up the word *turtle*.","It has a shell and flippers.","Yes! That is a turtle."],
    ["wp-air",3,"put","The turtle must *breathe*. Where does it go?","There is no air down there.","Yes! It comes up for air."],
    ["wp-flipper",3,"put","Which *leg* is for swimming?","That is a tortoise's leg. It walks on land.","Yes! A flipper is for swimming."],
    ["wp-fit",3,"sort","Which place *fits*?",{"@camel":"Wide feet for sand.","@polarBear":"Thick fur for the cold.","@sloth":"Claws for trees.","@turtle":"Flippers for water."},"Yes! Each one fits its place."],
    ["wp-tag-all",3,"tag","Hang up all three *words*.",{"rainforest":"Tall trees and rain.","sloth":"It hangs by its claws.","ocean":"Deep, salty water."},"Yes! You know wet places."]
  ];
  const {piece:p,tag,put,names,open,handle,show,free,register}=Book;
  const {motion,wait}=Garden;
  const rain=Board.landscape('forest','@rainforest','0 24%,18% 14%,37% 27%,59% 35%,79% 16%,100% 20%','0 54%,23% 49%,50% 91%,74% 55%,92% 45%,100% 51%');
  const sea=Board.landscape('ocean','@ocean','0 11%,8% 10%,17% 13%,32% 9%,49% 14%,61% 10%,78% 14%,94% 10%,100% 11%','0 65%,17% 81%,43% 86%,77% 81%,92% 77%,100% 68%');
  const sloth='@sloth',fish='@clownfish',turtle='@turtle';
  const limb=p('limb',[440,178,919,215],'@rainBranch');
  const slow=p('slow',[405,315,343,268],sloth);
  const veil=p('veil',[432,325,948,218],'@rainBranch',{transformOrigin:'10% 51%'});
  const leaf=p('leaf',[418,319,369,345],'@wetLeaf',{transformOrigin:'-49% 52%'});
  const tree=[...rain.scene,limb],hanging=[...tree,slow],hidden=[...hanging,veil,leaf];
  const swing=handle('swing',[460,331],[197,58],{layers:['veil','leaf'],center:[53,327],radius:406,start:0,angle:-67,ms:1420,
    // The big leaf grows on this branch, so it swings away with it.
    paint:(b,t)=>{const el=b.world.get('leaf');if(el){delete el.dataset.sign;el.style.rotate=-67*t+'deg';}}});
  const find=open(hidden,{branch:swing},{win:async b=>{
    const el=b.world.get('slow');delete el.dataset.sign;el.style.transformOrigin='55% 6%';
    await motion(el,[{rotate:'0deg'},{rotate:'5deg'},{rotate:'0deg'}],1410);
  }});
  const branchSpot=[406,252,346,198];
  const slowTag=tag(389,354,357,523);
  const windows=[rain.windowAt(0),sea.windowAt(1)];
  const places={rainforest:tag(151,279,188,94),ocean:tag(692,277,696,95)};
  const arms=p('arms',[578,416,310,278],'@anemone'),clown=p('clown',[355,261,209,133],fish);
  const reef=[...sea.scene,arms,clown];
  const pair={clownfish:tag(332,242,245,109),anemone:tag(600,371,682,197)};
  const giant=p('large',[125,261,314,184],'@greyFish');
  const swimmer=p('swimmer',[460,333,420,329],turtle);
  const demo=(n,s,act,painting='@rainforest')=>show(n,'garden',s,act,painting);

  function lay(b,part){
    const el=b.add(part.id,part.at,part.art);Object.assign(el.style,part.style);return el;
  }
  async function shower(b){
    await Promise.all(Array.from({length:27},async(_,i)=>{
      await wait(i*64);
      const x=92+(i*97)%701,el=b.add('drip'+i,[x,43,11,19],'drop');
      await motion(el,[{translate:'0 0',opacity:0},{translate:'0 620%',opacity:.86},
        {translate:'0 1700%',opacity:.8},{translate:'0 2150%',scale:'1.6 .32',opacity:0}],805);el.remove();
    }));
  }
  async function hook(b){
    const el=lay(b,slow),wood=b.world.get('limb');delete wood.dataset.sign;
    const reach=[[0,53],[53,75],[75,100]].map(([x,end],i)=>{
      const arm=el.cloneNode();arm.removeAttribute('data-piece');el.after(arm);
      arm.style.clipPath='inset(0 '+(100-end)+'% 65% '+x+'%)';
      arm.style.transformOrigin=(end-12)+'% 34%';
      return (async()=>{
        arm.style.rotate='-12deg';await wait(i*430);
        await motion(arm,[{rotate:'-12deg',translate:'0 3%'},{rotate:'4deg',translate:'0 -3%'},{rotate:'0deg',translate:'0 0'}],740);
        arm.style.rotate='0deg';return arm;
      })();
    });
    el.style.clipPath='inset(34% 0 0 0)';
    const parts=await Promise.all(reach);parts.forEach(a=>a.remove());el.style.clipPath='';
    await Promise.all([wood,el].map(part=>motion(part,[{translate:'0 0'},{translate:'0 3%'},{translate:'0 0'}],640)));
  }
  async function eat(b){
    const el=b.world.get('slow'),food=b.add('supper',[184,301,122,110],'@wetLeaf');
    delete el.dataset.sign;el.style.transformOrigin='58% 3%';
    await Promise.all([motion(el,[{rotate:'0deg'},{rotate:'6deg'},{rotate:'0deg'}],2730),
      motion(food,[{rotate:'-23deg'},{translate:'82% 8%',scale:'.78'},{translate:'90% 8%',scale:'.4'},{translate:'90% 8%',scale:'0'}],3020)]);
    food.remove();
  }
  const hang=put(tree,{[sloth]:'branch'},{branch:branchSpot},[],{land:hook});
  async function wave(b){
    const el=b.world.get('arms');delete el.dataset.sign;
    el.style.transformOrigin='bottom';
    await motion(el,[0,-5,3,-2,0].map(d=>({transform:'skewX('+d+'deg)'})),2130);
  }
  async function hide(b){
    const el=b.world.get('clown')||lay(b,clown),big=b.world.get('large');
    delete el.dataset.sign;
    const front=b.add('front',arms.at,arms.art);
    front.style.clipPath='polygon(0 37%,28% 46%,42% 22%,52% 43%,73% 30%,100% 40%,100% 100%,0 100%)';
    await motion(el,[{translate:'0 0',scale:'1 1'},{translate:'8% 0',scale:'.06 1'},
      {translate:'42% 21%',scale:'-.86 .86'},{translate:'99% 84%',scale:'-.75 .75'}],1390);
    Object.assign(el.style,{translate:'99% 84%',scale:'-.75 .75'});
    if(big){
      delete big.dataset.sign;
      await motion(big,[{translate:'0 0'},{translate:'45% 34%'},{translate:'45% 34%'},
        {translate:'45% 34%',scale:'.07 1'},{translate:'28% 25%',scale:'-1 1'},{translate:'-109% -11%',scale:'-1 1'}],2590);
      big.remove();
    }
    await wave(b);
  }
  async function surface(b){
    const body=lay(b,swimmer),fin=body.cloneNode();fin.removeAttribute('data-piece');body.after(fin);
    const cut='polygon(27% 32%,45% 34%,58% 100%,26% 100%)';
    fin.style.clipPath=cut;fin.style.transformOrigin='37% 36%';
    body.style.clipPath='polygon(0 0,100% 0,100% 100%,57% 100%,45% 35%,28% 34%,27% 100%,0 100%)';
    async function stroke(path,ms){
      await Promise.all([motion(body,path,ms),motion(fin,path.map((f,i)=>({...f,rotate:[0,19,-18,16,0][i]+'deg'})),ms)]);
      for(const el of [body,fin])el.style.translate=path.at(-1).translate;
    }
    const up=['37% 19%','26% 4%','8% -19%','0 -34%','-7% -45%'].map(translate=>({translate}));
    await stroke(up,2500);
    const ring=b.add('ripple',[262,77,171,23],'@paperRing');
    ring.style.filter='grayscale(1) brightness(1.8)';
    await motion(ring,[{scale:'.25',opacity:0},{scale:'.8',opacity:1},{scale:'1.44',opacity:0}],1040);ring.remove();
    await stroke([up.at(-1),...['-10% -38%','-17% -26%','-27% -5%','-33% 9%'].map(translate=>({translate}))],2350);
    fin.remove();body.style.clipPath='';delete body.dataset.sign;
  }
  const fit=p('shell',[454,300,510,398],turtle,{clipPath:'polygon(0 0,100% 0,100% 100%,55% 100%,43% 43%,28% 41%,27% 100%,0 100%)'});
  register('wet-places',lines,{
    painting:'@rainforest',known:['anemone'],words:['rainforest','sloth','ocean'],later:{2:['clownfish'],3:['turtle']},
    art:['@rainforest','@rainBranch','@wetLeaf',sloth,'@ocean','drop'],drop:{[sloth]:hook},
    show:demo(4,rain.closed,async(o,b)=>{
      await Promise.all([rain.turn(o,b),o.say('This is a *rainforest*.')]);
      await Promise.all([shower(b),Book.name(o,b,'rainforest',tag(264,243,462,93),'It is hot and wet.')]);o.bead();
      b.clearSpots();b.setTray([]);[limb,slow,veil,leaf].forEach(part=>lay(b,part));
      b.handles({branch:swing});await o.open('branch');b.clearSpots();
      await find.win(b);await Book.name(o,b,'sloth',slowTag,'A *sloth*. It is very slow.');o.bead();
      b.clearSpots();['veil','leaf','slow'].forEach(id=>b.world.remove(id));
      b.setSpots(hang.spots);b.setTray([sloth]);
      await Promise.all([o.put(sloth,'branch'),o.say('Its claws *hook* on.')]);o.bead();
      await rain.turn(o,b,true,[limb,slow]);await Promise.all([sea.turn(o,b),o.say('This is the *ocean*.')]);
      await Book.name(o,b,'ocean',tag(389,299,598,198),'It is deep and salty.');o.bead();await o.wait(900);
    }),
    yours:[free('Swing the *branch*.',find),free('Hang the sloth on the *branch*.',hang),
      free('Hang up the word *sloth*.',names(hanging,{sloth:slowTag},['sloth'],[],{win:eat}))],
    arrive:{
      2:demo(2,sea.closed,async(o,b)=>{
        await sea.turn(o,b);lay(b,arms);lay(b,clown);
        await Book.name(o,b,'clownfish',pair.clownfish,'A *clownfish*.');o.bead();
        b.clearSpots();await Promise.all([hide(b),Book.name(o,b,'anemone',pair.anemone,'It lives in an *anemone*.')]);
        await o.say('The anemone *stings* other fish.');o.bead();
      },'@ocean'),
      3:demo(2,sea.scene,async(o,b)=>{
        const trip=surface(b);await o.say('A *turtle*. It is a reptile.');o.bead();
        await Promise.all([trip,o.say('It comes up to *breathe*.')]);o.bead();
      },'@ocean')
    },
    cover(w){
      Field.farCards(w,true);rain.postcard(w,2,true);sea.postcard(w,3,true);
    }
  },{
    'wp-find':find,
    'wp-tag-rain':names(windows,places,['rainforest']),
    'wp-hang':{...hang,tray:[sloth,'stone']},
    'wp-tag-sloth':names(hanging,{sloth:slowTag,branch:tag(521,194,598,83)},['sloth']),
    'wp-tag-ocean':names(windows,places,['ocean']),
    'wp-tag-clown':names(reef,pair,['clownfish']),
    'wp-tag-anemone':names(reef,pair,['anemone']),
    'wp-hide':put([...sea.scene,arms,giant],{[fish]:'anemone'},{anemone:arms.at,water:[668,143,255,136]},[],
      {byPlace:{water:'The big fish can see it there.'},land:hide}),
    'wp-place':Board.signs({[sloth]:'0','@tallTree':'0',[fish]:'1','@anemone':'1'},['rainforest','ocean']),
    'wp-food':put(hanging,{'@wetLeaf':'sloth'},{sloth:[293,306,152,143]},['stickleback'],{land:eat}),
    'wp-tag-turtle':names([...sea.scene,swimmer,p('little',[715,381,165,105],fish)],
      {turtle:tag(446,248,308,104),clownfish:tag(702,392,695,521)},['turtle']),
    'wp-air':put(sea.scene,{[turtle]:'air'},{air:[401,91,390,137],bed:[476,505,390,126]},[],
      {byPlace:{bed:'There is no air down there.'},land:surface}),
    'wp-flipper':put([...sea.scene,fit],{'@flipper':'leg'},{leg:[410,373,156,227]},['@walkingLeg'],{
      spots:{leg:{at:[410,373,156,227],shape:'part',art:'@flipper'}},
      land:async b=>{const el=b.world.get('shell');delete el.dataset.sign;el.style.clipPath='';await Field.light(el);}
    }),
    'wp-fit':Board.signs({'@camel':'0','@polarBear':'1',[sloth]:'2',[turtle]:'3'},['desert','Arctic','rainforest','ocean']),
    'wp-tag-all':names([...windows,p('branch',[223,236,450,110],'@rainBranch'),p('slow',[219,324,222,173],sloth)],
      {...places,sloth:tag(228,359,233,516)})
  });
})();
