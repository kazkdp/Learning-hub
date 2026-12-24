(() => {
  const lines = [
    ["fb-tag-fin", 1, "tag", "Hang up the word *fin*.", "The fish swims with it.", "Yes! That is a fin."],
    ["fb-look", 1, "open", "Find the *fish*. Look under the water.", "Pull the tab down.", "Yes! Fish live under the water."],
    ["fb-tag-feathers", 1, "tag", "Hang up the word *feathers*.", "The duck has them.", "Yes! The duck has feathers."],
    ["fb-feed", 1, "care", "The fish are *hungry*. Give them food.", "A fish does not eat stones.", "Yes! They swim up to eat."],
    ["fb-home", 1, "put", "Where does the *fish* live?", "It swims with fins, under the water.", "Yes! It lives under the water."],
    ["fb-tag-scales", 2, "tag", "Hang up the word *scales*.", "Look at the fish's side.", "Yes! A fish has scales."],
    ["fb-paddle", 2, "put", "What does the *duck* push the water with?", "The fish has fins. The duck has feet.", "Yes! It paddles with its feet."],
    ["fb-swim", 2, "tap", "What does the fish *swim* with?", "It swings from side to side.", "Yes! Its fins push it along."],
    ["fb-build", 2, "build", "Put the *fins* on the fish.", {"tail fin": "It goes at the back.", "back fin": "It goes on top.", "side fin": "It goes near the head."}, "Yes! Now it can swim."],
    ["fb-coat", 2, "sort", "What is it *covered* in?", {"duck": "Birds have feathers.", "robin": "Birds have feathers.", "goldfish": "Fish have scales.", "stickleback": "Fish have scales."}, "Yes! Feathers and scales."],
    ["fb-tag-bird", 3, "tag", "Hang up the word *bird*.", "It has feathers and wings.", "Yes! A pigeon is a bird."],
    ["fb-sort", 3, "sort", "Is it a *bird* or a *fish*?", {"pigeon": "It has feathers.", "duck": "It has feathers.", "goldfish": "It has fins.", "stickleback": "It has fins."}, "Yes! Birds and fish."],
    ["fb-odd", 3, "tap", "Which one is *not* a bird?", "It has fins, not wings.", "Yes! It is a fish."],
    ["fb-wing-fin", 3, "build", "Put the *wing* and the *fin* on.", {"wing": "Birds have wings.", "fin": "Fish have fins."}, "Yes! Wings to fly. Fins to swim."],
    ["fb-tag-all", 3, "tag", "Hang up all three *words*.", {"fin": "The fish swims with it.", "feathers": "The duck has them.", "scales": "They cover the fish."}, "Yes! Fins, feathers and scales."]
  ];
  const {piece:p,tag,names,put,tap,open,name,show,give,free,register}=Book;
  const {motion,wait}=Garden;
  const duck=p('duck',[483,227,284,186]), gold=p('goldfish',[555,420,314,161]);
  const small=p('stickleback',[776,342,174,60]);
  const pond=[duck,gold,small];
  const surface=p('surface',[566,445,674,326],'surface',{
    objectFit:'fill',clipPath:'polygon(0 0,100% 0,100% 100%,36% 100%,21% 84%,10% 56%)'
  });
  const under=open([...pond,surface],{surface:{move:'tab',rail:[[754,318],[754,531]],travel:103}});
  const fish=tag(602,455,753,535), fin=tag(442,408,210,429);
  const feathers=tag(497,226,184,118), scales=tag(559,414,743,524);
  const water=[701,285,151,99];
  const paddle=b=>Actors.duck.do(b,true,duck.at,[484,286,230]);

  // The tail bends at the narrow joint. The near fin sculls independently.
  async function swim(b,course,ms,eat=false){
    const el=b.world.get('goldfish');
    const [x,y,w,h]=gold.at;
    const joint=(art,clip,origin)=>{
      const part=b.add(art,gold.at,'goldfish');
      Object.assign(part.style,{clipPath:clip,transformOrigin:origin});
      return part;
    };
    const tail=joint('tail','inset(0 63% 0 0)','36% 50%');
    const side=joint('side','polygon(60% 85%,61% 73%,77% 64%,76% 74%,68% 86%)','76% 67%');
    el.style.clipPath='inset(0 0 0 35%)';
    const times=course.map(([u,v,r=0,s=1])=>({
      left:(x+u)/9+'%',top:(y+v)/6+'%',rotate:r+'deg',scale:s+' 1'
    }));
    const parent=document.createElement('div');
    Garden.box(parent,gold.at);
    b.world.pieces.append(parent);
    for(const a of [tail,el,side]){
      Object.assign(a.style,{inset:'0',width:'100%',height:'100%'});
      parent.append(a);
    }
    const beats=Array.from({length:23},(_,i)=>Math.sin(i*Math.PI/2));
    const bite=async()=>{
      if(!eat)return;
      await wait(Paper.calm()?0:ms*.41);
      el.src=Garden.url('gulp');
      await wait(Paper.calm()?160:ms*.18);
      el.src=Garden.url('goldfish');
    };
    await Promise.all([motion(parent,times.map(k=>({...k,left:parseFloat(k.left)-w/18+'%',top:parseFloat(k.top)-h/12+'%'})),ms),
      motion(tail,beats.map(n=>({transform:'perspective(200px) rotateY('+n*54+'deg) skewY('+n*7+'deg)'})),ms),
      motion(side,beats.map(n=>({rotate:n*16+'deg'})),ms),bite()]);
    parent.before(el);
    parent.remove();
    el.removeAttribute('style');
    Garden.box(el,gold.at);
  }
  const dart=b=>motion(b.world.get('stickleback'),[[0,0],[12,46],[12,46],[0,145],[0,145],[0,145],[0,145],[7,68],[0,0]].map(([x,y])=>({translate:x+'% '+y+'%'})),3200);
  async function feed(b,spot){
    spot.el.classList.add('is-done');
    const flakes=Array.from({length:7},(_,i)=>b.add('flake'+i,[672+i*9,284,21],'fishFood'));
    await Promise.all([Actors.rings(b,702,286,125),dart(b),...flakes.map(async(el,i)=>{
      await motion(el,[{translate:'0 -250%'},{translate:'0 0'},{translate:'0 0'},
        {translate:(3-i)*60+'% 175%',rotate:'24deg'},{translate:(3-i)*85+'% 330%',scale:'.1'}],1520+i*67);
      el.remove();
    }),swim(b,[[0,0],[13,-20,-12],[16,-36,-20],[16,-36,-20],[10,-13,-5],[0,0]],3300,true)]);
  }
  async function shake(b){
    const el=b.world.get('duck');
    await motion(el,[0,-6,5,-4,3,-1,0].map(n=>({rotate:n+'deg'})),780);
    await Promise.all([0,1,2,3].map(async i=>{
      const drop=b.add('drop'+i,[473+32*i,192+i*5,19],'drop');
      await motion(drop,[{scale:'.3'},{translate:'42% 84%'},{translate:'115% 240%'},{translate:'154% 420%',scale:'.7'}],800+140*i);
      drop.remove();
      await Actors.rings(b,504+32*i,285,65);
    }));
  }
  const close=[p('water',[450,300,900,600],'surface',{objectFit:'fill'}),p('goldfish',[450,300,702,360])];
  const pigeon=p('pigeon',[159,198,208]), bird=tag(168,193,378,74);
  const part=(art,at)=>({shape:'part',art,at});
  const fins={tailFin:part('tailFin',[230,317,262,277]),backFin:part('backFin',[488,185,242,130]),sideFin:part('sideFin',[584,390,126,77])};
  // Punch the holes with the very same paper pieces used in the tray.
  function missing({id,at:[x,y,w,h],art},parts){
    const masks=parts.map(({art,at:[u,v,a,d]})=>{
      const left=(u-a/2-x+w/2)/(w-a)*100,top=(v-d/2-y+h/2)/(h-d)*100;
      return 'url('+Garden.url(art)+') '+left+'% '+top+'% / '+a/w*100+'% '+d/h*100+'% no-repeat';
    });
    return p(id,[x,y,w,h],art,{mask:'linear-gradient(black,black),'+masks.join(','),maskComposite:'subtract, add, add'});
  }
  const body=missing(close[1],Object.values(fins));
  const wing=part('pigeonWing',[151,160,195,98]);
  const bare=missing(p('pigeon',[163,171,282,186]),[wing]);
  const feedTask=put(pond,{fishFood:'pool'},{pool:water},[],{land:(b,_,s)=>feed(b,s)});
  register('fish-birds',lines,{
    view:'pond',words:['fish','fin','feathers'],later:{2:['scales'],3:['bird']},
    visitors:[['goldfish',[744,487,80]],['stickleback',[835,462,58]]],
    demoDrop:{fishFood:feed},
    show:show(3,'pond',under.scene,async(o,b)=>{
      b.handles(under.open);
      await Promise.all([o.say('What is under the *water*?'),Actors.duck.rest(b.world.get('duck'))]);
      await o.open('surface');
      await Promise.all([o.say('A goldfish and a stickleback.'),dart(b)]);
      await name(o,b,'fish',fish,'*Fish*.');o.bead();
      await give(o,b,'fishFood',water,'I give them *food*.');
      await o.say('It swims with its *fins*.');
      b.hang({fish});
      await name(o,b,'fin',fin,null,true);o.bead();
      await Promise.all([shake(b),o.say('The duck has *feathers*.')]);
      await name(o,b,'feathers',feathers,null,true);
      await o.say('The water runs off.');o.bead();
    }),
    arrive:{
      2:show(1,'pond',close,async(o,b)=>{
        await motion(b.world.get('goldfish'),[{scale:'.44',translate:'-26% 0'},{scale:'1'}],1200);
        await Promise.all([Field.light(b.world.get('goldfish')),o.say('Look closely. A fish has *scales*.')]);o.bead();
      }),
      3:show(1,'bed',[p('robin',[617,139,159]),p('pigeon',[338,110,283])],async(o,b)=>{
        await Promise.all([o.say('A pigeon and a robin. They have feathers too.'),
          motion(b.world.get('pigeon'),[{translate:'-60% -120%',rotate:'15deg'},{translate:'0 4%'},{translate:'0 0'}],1400)]);
        await o.say('They are *birds*.');o.bead();
      })
    },
    yours:[free('Look under the *water*.',under),free('*Fish*.',names(pond,{fish})),free('Give them *food*.',feedTask),
      free('Hang up its name: *fin*.',names(pond,{fin},['fin'],[],{async win(b){
        b.clearSpots();
        await Promise.all([paddle(b),dart(b),swim(b,[[0,0],[120,-7],[174,-8,0,.04],[100,-15,0,-1],[0,10,0,-1],[-76,20,0,-.03],[0,0]],3600)]);
      }}))],
  },{
    'fb-tag-fin':names(pond,{fin,feathers},['fin']),
    'fb-look':under,
    'fb-tag-feathers':names(pond,{feathers,fin},['feathers']),
    'fb-feed':{...feedTask,tray:['fishFood','stone']},
    'fb-home':put([duck,small],{goldfish:'pool'},{pool:gold.at,grass:[178,115,270,148]}),
    'fb-tag-scales':names(pond,{scales,feathers},['scales']),
    'fb-paddle':put([p('duck',duck.at,'duck',{clipPath:'inset(0 0 22%)'}),gold],{duckFeet:'feet'},{feet:part('duckFeet',[503,287,244,106])},['tailFin'],{land:paddle}),
    'fb-swim':tap(close,'tail',{tail:[207,302,227,268],eye:[733,302,74],mouth:[785,349,70]}),
    'fb-build':put([close[0],body],{tailFin:'tailFin',backFin:'backFin',sideFin:'sideFin'},fins,[],{async win(b){
      const tail=b.world.get('tailFin');
      tail.style.transformOrigin='right';
      await Promise.all([motion(tail,[0,60,-55,35,0].map(n=>({transform:'rotateY('+n+'deg)'})),1100),
        ...['tailFin','sideFin','backFin','goldfish'].map(key=>motion(b.world.get(key),[0,5,0].map(n=>({left:parseFloat(b.world.get(key).style.left)+n+'%'})),1100))]);
    }}),
    'fb-coat':Field.sort({duck:'feathers',robin:'feathers',goldfish:'scales',stickleback:'scales'},{feathers:'feathers',scales:'scales'},['feather','scale']),
    'fb-tag-bird':names([pigeon,gold],{bird,fish},['bird']),
    'fb-sort':Field.sort({pigeon:'bird',duck:'bird',goldfish:'fish',stickleback:'fish'},{fish:'fish',bird:'bird'},['tailFin','feather']),
    'fb-odd':tap([pigeon,duck,p('stickleback',[624,435,338])],'stickleback',{stickleback:[624,435,350,153],pigeon:pigeon.at,duck:duck.at}),
    'fb-wing-fin':put([bare,p('goldfish',gold.at,'goldfish',{clipPath:'inset(0 0 0 36%)'})],{pigeonWing:'wing',tailFin:'tail'},{wing,tail:part('tailFin',[457,428,117,124])}),
    'fb-tag-all':names(pond,{fin,feathers,scales})
  });
})();
