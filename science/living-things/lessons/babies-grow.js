(() => {
  const lines = [
    ["bg-hatch",1,"open","What is inside the *egg*?","Pull the tab along the crack.","Yes! A chick."],
    ["bg-tag-chick",1,"tag","Hang up the word *chick*.","It is small, yellow and fluffy.","Yes! That is a chick."],
    ["bg-tag-hen",1,"tag","Hang up the word *hen*.","She is big, with brown feathers.","Yes! That is a hen."],
    ["bg-order",1,"order","Put them in *order*.","First the egg. Last the hen.","Yes! Egg, chick, hen."],
    ["bg-tag-adult",1,"tag","Hang up the word *adult*.","An adult is grown up.","Yes! The cat is the adult."],
    ["bg-tag-chrys",2,"tag","Hang up the word *chrysalis*.","It hangs from the stem.","Yes! That is a chrysalis."],
    ["bg-warm",2,"care","What does the *egg* need?","It isn't a seed. It needs to be warm.","Yes! The hen keeps it warm."],
    ["bg-pairs",2,"sort","What does it grow *into*?",{"@chick":"It grows feathers.","kitten":"It has soft fur.","tadpole":"It grows legs in the pond."},"Yes! Each one grows up."],
    ["bg-next",2,"next","The chick is fluffy. What comes *next*?",{"@hen":"It must grow more first.","@egg":"That came first."},"Yes! It grows feathers."],
    ["bg-adult",2,"tap","Which rabbit is the *adult*?","An adult is grown up.","Yes! The big rabbit."],
    ["bg-tag-fly",3,"tag","Hang up the word *butterfly*.","It has big wings.","Yes! That is a butterfly."],
    ["bg-out",3,"open","What comes *out*?","Pull the tab along the crack.","Yes! A butterfly."],
    ["bg-order-2",3,"order","Put them in *order*.","First it eats. Last it flies.","Yes! It changes a lot."],
    ["bg-same",3,"sort","Does the baby *look* like the adult?",{"kitten":"It is like a small cat.","baby":"It is like a small rabbit.","tadpole":"A frog has legs.","@spiky":"A butterfly has wings."},"Yes! Two alike, two different."],
    ["bg-tag-all",3,"tag","Hang up all three *words*.",{"chick":"Small and fluffy.","hen":"She is the adult.","butterfly":"It has wings."},"Yes! You know how they grow up."]
  ];
  const {piece:p,tag,names,put,tap,open,show,free,register,name}=Book;
  const {motion,wait,box}=Garden;
  const demo=(n,s,act)=>show(n,'garden',s,act,'@lawn');
  const house=p('house',[722,202,328,322],'@henHouse');
  const straw=p('nest',[387,425,487,254],'@straw');
  const egg=p('egg',[390,329,158,212],'@egg');
  const mother=p('mother',[390,296,395,314],'@brooding');
  const yard=[house,straw],nest=[...yard,egg];
  const wet=p('wet',[390,337,132,166],'@wetChick');
  const shell=Board.hatch(egg,wet);
  const cracked=p('shell',[387,432,357,182],'@halves');
  const chick=p('chick',[389,353,176,210],'@chick');
  const young=p('young',[389,314,275,281],'@pullet');
  const hen=p('hen',[391,265,362,399],'@hen');
  const fluffy=[...yard,cracked,chick];
  const two=[house,p('mother',[301,293,332,366],'@hen'),p('little',[620,408,133,160],'@chick')];
  const pair={chick:tag(615,397,704,529),hen:tag(316,255,183,83)};
  const chickTag=tag(385,334,206,128),henTag=tag(322,230,147,301),adultTag=tag(452,307,710,464);

  function add(b,part){
    const el=b.add(part.id,part.at,part.art);Object.assign(el.style,part.style);return el;
  }
  async function sit(b){
    const mum=add(b,mother);mum.style.transformOrigin='50% 95%';
    await motion(mum,[{translate:'82% -32%',scale:'1 1.15'},{translate:'4% -25%'},
      {translate:'0 0',scale:'1.08 .95'},{scale:'1'}],1460);
    await motion(mum,[1,1.05,1.01,1.04,1].map(k=>({scale:String(k)})),860);
  }
  const warm=put(nest,{'@hen':'nest'},{nest:[389,348,353,243]},[],{land:sit});
  async function reveal(b){
    const el=b.world.get('mother');
    await motion(el,[{translate:'0 0'},{translate:'3% -39%'},{translate:'192% -51%'}],1320);
    el.remove();await b.draw([...yard,...shell.scene]);
  }
  async function dry(b){
    b.clearSpots();
    const damp=b.world.get('wet');
    delete damp.dataset.sign;
    await motion(damp,[{translate:'0 0'},{translate:'0 -22%'},{translate:'0 -20%'},
      {translate:'0 -20%'},{translate:'0 -32%'},{translate:'0 -13%'}],1620);
    const halves=add(b,cracked);halves.before(damp);
    for(const key of ['eggA','eggB','eggCrack'])b.world.remove(key);
    const baby=add(b,chick);baby.style.transformOrigin='50% 96%';
    await Promise.all([motion(damp,[{opacity:1},{opacity:0}],1100),motion(baby,[
      {opacity:0,scale:'.71 .9'},{opacity:1,scale:'.79 .94'},{scale:'1.08 1.03'},{scale:'1'}],1590)]);
    damp.remove();
  }
  const hatch=open([...yard,...shell.scene],{egg:shell.tab},{win:dry});
  async function grow(b,from,to){
    const before=b.world.get(from.id),after=add(b,to);
    b.world.remove('shell');delete before.dataset.sign;
    before.style.transformOrigin=after.style.transformOrigin='50% 100%';
    const ratio=from.at[3]/to.at[3];
    await Promise.all([motion(before,[{scale:'1'},{scale:String(.93/ratio)},{opacity:0,scale:String(1/ratio)}],2060),
      motion(after,[{scale:String(ratio),clipPath:'circle(0% at 56% 53%)'},
        {scale:String(.5+ratio*.5),clipPath:'circle(24% at 56% 53%)'},
        {scale:'1',clipPath:'circle(82% at 56% 53%)'}],2060)]);
    before.remove();
  }
  async function scratch(el){
    const feet=Actors.joint(el,'0 80%,100% 80%,100% 100%,0 100%','49% 80%');
    el.style.clipPath='inset(0 0 19% 0)';
    await motion(feet,[0,18,-10,0,18,-10,0].map(a=>({rotate:a+'deg'})),1390);
    feet.remove();el.style.clipPath='';
  }
  async function runHome(b){
    b.clearSpots();
    const mum=b.add('mother',[682,337,357,284],'@brooding');
    const little=b.world.get('chick');delete little.dataset.sign;
    little.style.scale='-1 1';little.after(mum);
    await motion(mum,[{translate:'122% -28%'},{translate:'0 0'}],1100);
    await motion(little,Array.from({length:17},(_,i)=>({translate:(10.4*i)+'% '+(i%2?-4:0)+'%',
      rotate:(i%2?-4:3)+'deg',scale:(-1+i*.025)+' '+(1-i*.025)})),1790);
    little.remove();await motion(mum,[{scale:'1'},{scale:'1.04 .98'},{scale:'1'}],710);
  }

  // This is the black, spiny larva on a nettle. The old skin gathers
  // upwards while the case remains attached by its tip.
  const stem=p('nettle',[309,304,507,625],'@nettle');
  const larva=p('larva',[431,151,186,65],'@spiky');
  const hook=p('hook',[487,287,126,253],'@hooked');
  const casing=p('case',[491,278,96,231],'@chrysalis');
  const split=p('split',[491,278,95,227],'@splitCase');
  const bud=p('folded',[495,350,118,140],'@folded');
  const fly=p('fly',[673,406,318,242],'@peacock');
  const change=Board.hatch(casing,bud,true);
  const cocoonTag=tag(498,280,708,160);
  async function shed(b){
    const bug=b.world.get('larva');delete bug.dataset.sign;
    bug.style.transformOrigin='83% 50%';
    await motion(bug,[{rotate:'0deg'},{rotate:'-52deg'},{rotate:'-89deg'}],1360);
    const hanging=add(b,hook);bug.remove();
    hanging.style.transformOrigin='55% 0';
    await motion(hanging,[0,6,-4,0].map(a=>({rotate:a+'deg'})),1070);
    const next=add(b,casing);hanging.before(next);
    await Promise.all([motion(hanging,[{scale:'1'},{scale:'1.08 .66'},{scale:'.82 .23'},{scale:'.52 .05',opacity:0}],1940),
      motion(next,[{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0)'}],1800)]);
    hanging.remove();
  }
  async function emerge(b,leave=true){
    b.clearSpots();
    const small=b.world.get('folded');delete small.dataset.sign;
    ['caseA','caseB','caseCrack'].forEach(id=>b.world.remove(id));
    const empty=add(b,split);empty.after(small);
    await motion(small,[{translate:'0 0'},{translate:'24% 27%'},{translate:'65% 47%'}],1170);
    const wings=add(b,fly);small.remove();
    await motion(wings,[{translate:'-32% 6%',scale:'.17 .53'},{translate:'-22% 3%',scale:'.36 .92'},
      {translate:'0 0',scale:'1'},{scale:'.96 1'},{scale:'1'}],2170);
    await wait(610);
    const beats=[1,.31,1,.23,1,.35,1,.33,1];
    await motion(wings,beats.map((k,i)=>({scale:k+' 1',translate:leave?i*15+'% '+(-i*23)+'%':'0 0'})),2510);
    if(leave)wings.remove();
  }
  const out=open([stem,...change.scene],{case:change.tab},{win:b=>emerge(b)});
  const mum=p('cat',[300,273,350,305]),kit=p('kitten',[667,351,212,135]);
  const rabbits=[p('small',[145,417,184,122],'baby'),p('tiny',[701,443,168,112],'baby'),p('big',[455,282,442,340],'rabbit')];
  function family(w,arrive=false,garden=false){
    const mum=w.piece('gardenHen',[garden?202:322,366,96,105],'@hen');
    const near=w.piece('firstChick',[garden?144:250,402,32,38],'@chick');
    const far=w.piece('secondChick',[garden?104:210,389,33,39],'@chick');
    if(arrive){
      [mum,near,far].forEach((el,i)=>el.animate(
        [{opacity:0,translate:'17% -4%'},{opacity:1,translate:'0 0'}],
        {duration:720,delay:1740+i*150,fill:'backwards',easing:'ease-out'}));
    }
  }
  function flock(w){
    family(w);
    w.piece('gardenBloom',[387,320,50,97],'daisy');
    const visitor=w.piece('gardenButterfly',[382,257,53,41],'@peacock');
    if(!Kit.sensory().calmVisuals)visitor.animate(
      [{translate:'-258% -129%',scale:'.42 1'},{translate:'-123% -57%',scale:'1'},
        {translate:'-47% -93%',scale:'.26 1'},{translate:'0 0',scale:'1'}],
      {duration:2310,easing:'ease-in-out'});
  }
  function cover(w){
    // In a finished garden the family takes the place of earlier visitors.
    const perch=w.piece('lastFlower',[382,309,52,105],'daisy');
    const layer=perch.parentElement;
    const previous=['stone','centipedeStone','leaves','robin','snail','ladybird','worm','frog','lizard','rabbit','duck','cat','heron',
      'goldfish','badger','bug','centipede','beetle','blueTit','tail','side','paddle0','paddle1'];
    for(const el of layer.querySelectorAll('[data-piece]')){
      if(previous.includes(el.dataset.piece))el.remove();
    }
    const calm=Kit.sensory().calmVisuals;
    if(!calm){
      const butterfly=w.piece('gardenButterfly',[382,247,35,40],'@wingsUp');
      butterfly.animate([{translate:'0 0'},{translate:'0 0',offset:.33},{translate:'110% -126%'},
        {translate:'210% -171%'},{translate:'401% -370%',opacity:0}],
        {duration:1680,easing:'ease-in-out',fill:'forwards'});
    }
    family(w,!calm,true);
  }
  // Each picture stays inside its own place, however wide it is.
  const row=(...cards)=>({...Book.order(...cards),land:async(b,id,spot)=>{
    spot.el.replaceChildren();spot.el.classList.add('is-full');
    const [x,y]=spot.at,el=b.add('row'+spot.id,[x,y,id==='@peacock'?270:236,230],id);
    el.style.objectFit='contain';
    await motion(el,[{scale:'1.12',rotate:'-4deg'},{scale:'.95',rotate:'2deg'},{scale:'1',rotate:'0deg'}],480);
  }});
  register('babies-grow',lines,{
    cover,flock,
    painting:'@lawn',words:['chick','hen','adult'],later:{2:['chrysalis'],3:['butterfly']},
    art:['@egg','@straw','@henHouse','@brooding','@hen','@chick','@wetChick','@halves','@pullet'],
    drop:{'@hen':sit},
    show:demo(5,nest,async(o,b)=>{
      await o.say('This egg has a chick *inside*.');
      b.setSpots(warm.spots);b.setTray(['@hen']);
      await Promise.all([o.put('@hen','nest'),o.say('The hen keeps it warm.')]);b.clearSpots();b.setTray([]);
      await b.days(1);o.bead();
      await reveal(b);b.handles(hatch.open);
      await Promise.all([o.open('egg'),o.say('It *hatches*.')]);await dry(b);
      await name(o,b,'chick',chickTag,'A *chick*.');o.bead();
      b.clearSpots();b.setTray([]);await b.days(1);
      await Promise.all([grow(b,chick,young),o.say('It grows *feathers*.')]);o.bead();
      await b.days(1);await grow(b,young,hen);
      await name(o,b,'hen',henTag,'Now it is a *hen*.');o.bead();
      await scratch(b.world.get('hen'));
      await name(o,b,'adult',adultTag,'An *adult* is grown up.',true);o.bead();await o.wait(880);
    }),
    yours:[free('Help the hen sit on the *egg*.',{...warm,win:async b=>{await b.days(1);await reveal(b);}}),
      free('Open the *egg*.',hatch),free('Hang up the word *chick*.',names(fluffy,{chick:chickTag},['chick'],[],{win:runHome}))],
    arrive:{
      2:demo(2,[stem,larva],async(o,b)=>{
        await o.say('Another *caterpillar*, on a nettle.');o.bead();
        await Promise.all([shed(b),o.say('Its skin comes off.')]);
        await name(o,b,'chrysalis',cocoonTag,'A *chrysalis*.');o.bead();
      }),
      3:demo(2,out.scene,async(o,b)=>{
        b.handles(out.open);await Promise.all([o.open('case'),o.say('A *butterfly* comes out.')]);o.bead();
        await Promise.all([emerge(b,false),o.say('Its wings open and *dry*.')]);o.bead();
      })
    }
  },{
    'bg-hatch':hatch,
    'bg-tag-chick':names(two,pair,['chick']),
    'bg-tag-hen':names(two,pair,['hen']),
    'bg-order':row('@egg','@chick','@hen'),
    'bg-tag-adult':names([mum,kit],{adult:tag(287,292,195,79),kitten:tag(671,359,703,173)},['adult']),
    'bg-tag-chrys':names([stem,casing],{chrysalis:cocoonTag,leaf:tag(211,265,176,497)},['chrysalis']),
    'bg-warm':{...warm,tray:['@hen','can']},
    'bg-pairs':Board.signs({'@chick':'0',kitten:'1',tadpole:'2'},['hen','cat','frog']),
    'bg-next':put([house,chick],{'@pullet':'next'},{next:[633,380,252,262]},['@hen','@egg'],{land:async b=>{
      await grow(b,chick,young);const el=b.world.get('young');delete el.dataset.sign;await Actors.hop(el,[633,380,252,262]);
    }}),
    'bg-adult':tap(rabbits,'big',Object.fromEntries(rabbits.map(r=>[r.id,r.at]))),
    'bg-tag-fly':names([stem,split,fly],{butterfly:tag(684,461,690,551),chrysalis:cocoonTag},['butterfly']),
    'bg-out':out,
    'bg-order-2':row('@spiky','@chrysalis','@peacock'),
    'bg-same':Board.signs({kitten:'0',baby:'0',tadpole:'1','@spiky':'1'},['looks like it','looks different']),
    'bg-tag-all':names([...two,p('fly',[639,128,211,160],'@peacock')],{...pair,butterfly:tag(652,138,703,279)})
  });
})();

// The reassurance belongs in Grown-ups, outside the child's narration.
if(typeof document!=='undefined'){
  const adults=document.getElementById('adults');
  adults?.addEventListener('toggle',()=>{
    if(!adults.open)return;
    adults.querySelector('#eggNote')?.remove();
    const ladder=window.LivingThingsGame?.ladder;
    if(ladder?.stages[ladder.stage-1]?.id!=='babies-grow')return;
    const note=document.createElement('p');
    note.id='eggNote';
    note.textContent='The eggs we eat have no chick inside.';
    adults.querySelector('#place')?.after(note);
  });
}
