(() => {
  const lines = [
    ["mm-bend",1,"open","Make the leg *bend*.","Pull the muscle.","Yes! The muscle pulls the bone."],
    ["mm-tag-muscle",1,"tag","Hang up the word *muscle*.","It is red, and it pulls.","Yes! That is a muscle."],
    ["mm-tag-joint",1,"tag","Hang up the word *joint*.","It is where two bones meet.","Yes! The leg bends there."],
    ["mm-which",1,"tap","Which muscle is *pulling*?","It is long and thin. It is resting.","Yes! It is short and fat."],
    ["mm-jump",1,"order","Put the *jump* in order.","First its legs are bent.","Yes! Bend, jump, splash."],
    ["mm-wings",2,"open","Make the wings *beat*.","Pull the big muscle.","Yes! It pulls the wings down."],
    ["mm-where",2,"put","Where are the big *wing* muscles?",{"foot":"Its feet don't move its wings."},"Yes! In its chest."],
    ["mm-make",2,"build","Build a *leg* that can move.",{"@topCard":"It goes at the top.","@bottomCard":"It goes below the joint.","@legMuscle":"It goes along the bones."},"Yes! Now it can bend."],
    ["mm-knee",2,"tap","Where can the cat's leg *bend*?","A bone is hard. It can't bend.","Yes! At the joint."],
    ["mm-kind",2,"sort","*Bone* or muscle?",{"@catSkullCard":"It is hard.","@ribCard":"It is hard.","@legMuscle":"It is soft, and it pulls.","@wingMuscle":"It is soft, and it pulls."},"Yes! Bones hold up. Muscles pull."],
    ["mm-snail",3,"care","Help the snail move *along*.","It turns away. It doesn't eat stones.","Yes! Its foot slides along."],
    ["mm-worm",3,"open","Make the worm *squeeze*.","Pull the tab along.","Yes! Long and thin, then short and fat."],
    ["mm-how",3,"sort","*How* does it move?",{"frog":"It has long back legs.","robin":"It has wings.","snail":"It has one big foot."},"Yes! They all use muscles."],
    ["mm-you",3,"put","You jump too. Where are your big *jumping* muscles?",{"hand":"You pick things up with your hand."},"Yes! In your legs."],
    ["mm-tag-all",3,"tag","Hang up all three *words*.",{"muscle":"It pulls.","joint":"The leg bends here.","skeleton":"All the bones together."},"Yes! You know how animals move."],
  ];
  const {piece:p,tag,put,names,tap,open,handle,row,show,free,register,name}=Book;
  const {motion,wait,box}=Garden;
  const demo=(n,s,f,bg='pond')=>show(n,'garden',s,f,bg);
  const fill={objectFit:'fill'};
  const rock=p('stone',[169,351,297,94],'stone',fill);
  const frog=p('frog',[160,228,236,176]);
  const shore=[rock,frog];
  const mat=p('step',[166,433,367,136],'@doorstep',fill);
  // Same pin and attachments for the demo, the two-way tab and the comparison.
  function leg(id,x,y,r,animal='frog'){
    const part=(key,dx,dy,w,h,art,style={})=>p(id+key,[x+dx*r,y+dy*r,w*r,h*r],art,{...fill,...style});
    const scan=part('frame',-.28,0,2.29,2.4,'@viewFrame',{background:'#f6e5bd',borderRadius:'7%'});
    const flesh='@'+animal+'Thigh';
    const layers=[scan,part('thigh',0,-.49,.94,1.15,flesh),part('shin',0,.51,.82,1.02,flesh),
      part('cap',0,0,.65,.65,flesh,{clipPath:'circle(49%)'}),
      part('top',0,-.49,.34,1.04,'@topBone'),part('lower',0,.5,.34,1,'@lowerBone'),
      part('ext',.2,-.26,.3,.64,'@otherMuscle'),part('flex',-.2,0,.18,1.42,'@legMuscle'),
      part('anchor',-.1,-.78,.053,.33,'@legTendon',{rotate:'56deg'}),
      part('wrap',.1,.08,.052,.33,'@legTendon',{rotate:'54deg'}),
      part('return',.1,-.72,.055,.36,'@legTendon',{rotate:'-38deg'}),
      part('toe',-.095,.76,.054,.31,'@legTendon',{rotate:'66deg'}),
      part('joint',0,0,.21,.21,'@kneePin')];
    const move=Board.pull({pivot:[x,y],length:r,lower:[id+'shin',id+'lower'],flex:id+'flex',extend:id+'ext',
      from:[x-.37*r,y+.49*r],to:[x-.97*r,y-.38*r]});
    function paint(b,t){
      move.paint(b,t);
      const toe=b.world.get(id+'toe'),a=88*t*Math.PI/180;
      box(toe,[x-r*(.76*Math.sin(a)+.095*Math.cos(a)),y+r*(.76*Math.cos(a)-.095*Math.sin(a)),r*.054,r*.31]);
      toe.style.rotate=(66+88*t)+'deg';
      const wrap=b.world.get(id+'wrap'),u=-.18*Math.sin(a),v=.18*Math.cos(a);
      box(wrap,[x+(.2+u)*r/2,y+(.06+v)*r/2,.052*r,r*Math.hypot(.2-u,.06-v)*1.15]);
      wrap.style.rotate=Math.atan2(.2-u,v-.06)+'rad';
      const cord=b.world.get(id+'return');
      box(cord,[x+.1*r,y-r*(.72+.135*t),.052*r,r*(.37-.12*t)]);
      cord.style.rotate=(-38-43*t)+'deg';
    }
    return {layers,paint,tab:{...move.tab,layers:[...move.tab.layers,id+'toe',id+'return',id+'wrap'],paint}};
  }
  const limb=leg('',588,301,173);
  const straight=[...shore,...limb.layers];
  const bent=b=>limb.paint(b,1);
  const bend=open(straight,{muscle:limb.tab},{win:async b=>{
    await Field.light(b.world.get('joint'));await Moves.returnHome(b,t=>limb.paint(b,t),1330);
  }});
  const labels={muscle:tag(553,260,310,105),joint:tag(588,301,753,547)};
  const other=leg('cat',588,301,173,'cat');
  const cat=[mat,p('cat',[167,324,307,169],'@tabby'),...other.layers];
  const left=leg('l',291,303,154),right=leg('r',717,303,154);
  const beatAt=[442,284,484,408];
  const robin=Board.seeInside('bird','@wingRobin','@wingRobinInside',beatAt,[435,294,614,488]);
  const chest=p('chest',[323,306,73,141],'@wingMuscle',{...fill,rotate:'44deg'});
  const flap=handle('pull',[294,327],[361,244],{layers:['chest','birdInside','bird'],ms:1340,paint(b,t){
    const wing=b.world.get('wing')||b.add('wing',beatAt,'@wingRobinInside');
    Object.assign(wing.style,{clipPath:'polygon(31% 41%,44% 25%,69% 0,100% 0,100% 65%,59% 65%,45% 54%)',
      transformOrigin:'34% 45%',rotate:t*43+'deg'});
    for(const id of ['bird','birdInside'])b.world.get(id).style.clipPath='polygon(0 0,38% 0,38% 35%,31% 41%,45% 54%,64% 65%,100% 65%,100% 100%,0 100%)';
    const el=b.world.get('chest');wing.after(el);el.style.scale=(1+t*.42)+' '+(1-.42*t);
  }});
  const snail=[p('leaf',[439,425,841,242],'leaf',{...fill,rotate:'-5deg'}),
    p('snail',[627,277,351,224]),p('foot',[640,374,327,40],'@footWave',fill)];
  async function slide(b,dx){
    const foot=b.world.get('foot'),shell=b.world.get('snail');
    const frames=Array.from({length:19},(_,i)=>({translate:(dx*i/18)+'% 0'}));
    await Promise.all([motion(shell,frames,2510),motion(foot,frames.map((f,i)=>({
      translate:(dx*i/18*351/327)+'% 0',scale:i%2?'.94 1.14':'1',transformOrigin:i%4?'left':'right'
    })),2510)]);
    box(shell,[627+dx*3.51,277,351,224]);box(foot,[640+dx*3.51,374,327,40]);
    delete shell.dataset.sign;delete foot.dataset.sign;
  }
  const squeeze=handle('pull',[207,485],[702,485],{layers:['worm'],ms:2130,paint(b,t){
    const worm=b.world.get('worm'),stretch=Math.sin(Math.PI*t);
    worm.style.scale=(1+.78*stretch)+' '+(1-.43*stretch);
    worm.style.translate=86*t+'% 0';
  }});
  async function jump(b){
    b.clearSpots();await b.draw(shore);
    const el=b.world.get('frog');el.style.transformOrigin='bottom';
    await motion(el,[{scale:'1'},{scale:'1.1 .79'},{scale:'.97 1.09'}],465);
    el.remove();
    const air=b.add('inAir',[175,220,286,187],'jump');
    const path=Array.from({length:17},(_,i)=>{
      const t=i/16;return {translate:175*t+'% '+(126*t-384*t*(1-t))+'%',rotate:82*t+'deg'};
    });
    await motion(air,path,1380);air.remove();
    const wet=b.add('wet',[681,451,254,116],'@splashFrog');
    await Promise.all([motion(wet,[{scale:'1 .43'},{scale:'1.1 1.08'},{scale:'1'}],673),...[0,1,2].map(async i=>{
      await wait(i*245);const ring=b.add('ring'+i,[679,493,357,58],'@paperRing');
      ring.style.filter='grayscale(1) brightness(2)';
      await motion(ring,[{opacity:.88,scale:'.36'},{opacity:0,scale:'1'}],1010);ring.remove();
    })]);
  }
  const release=handle('pull',[420,233],[526,420],{layers:limb.tab.layers,ms:1020,paint:(b,t)=>limb.paint(b,1-t)});
  const wingPlace={chest:[313,311,125,118],foot:[319,456,136,87]};
  const make={'@topCard':'top','@bottomCard':'bottom','@legMuscle':'flex'};
  const pieces={top:[588,211,69,146],bottom:[588,394,69,151],flex:[516,301,64,236]};
  const parts={top:'@topBone',bottom:'@lowerBone',flex:'@legMuscle'};
  const build=straight.filter(s=>!['top','lower','flex','ext'].includes(s.id));
  const body=[p('child',[448,296,179,511],'@standingChild')];
  register('muscles-move',lines,{
    painting:'pond',words:['muscle','joint'],known:['skeleton'],
    art:['stone','frog','jump','@splashFrog','@viewFrame','@frogThigh','@topBone','@lowerBone','@legMuscle','@otherMuscle','@kneePin','@legTendon'],
    show:demo(4,straight,async(o,b)=>{
      await name(o,b,'muscle',labels.muscle,'A *muscle* is joined to the bones.');o.bead();
      b.clearSpots();b.setTray([]);b.handles({muscle:limb.tab});
      await Promise.all([o.open('muscle'),o.say('It gets short and fat. It *pulls*.')]);o.bead();
      b.clearSpots();await Field.light(b.world.get('joint'));
      await name(o,b,'joint',labels.joint,'The leg bends at a *joint*.');o.bead();
      b.clearSpots();await Promise.all([o.say('Another muscle pulls it *straight*.'),Moves.returnHome(b,t=>limb.paint(b,t),1370)]);
      await jump(b);o.bead();
    }),
    yours:[free('Pull the *muscle*.',open(straight,{muscle:limb.tab})),
      free('Make the frog *jump*.',open(straight,{muscle:release},{win:jump})),
      free('Hang up the word *joint*.',names(straight,{joint:labels.joint},undefined,[],{before:bent,win:jump}))],
    arrive:{
      2:demo(2,[...robin.scene,chest],async(o,b)=>{
        b.handles({chest:flap});await Promise.all([o.open('chest'),o.say('Big *muscles* move its wings.')]);o.bead();
        b.clearSpots();await Promise.all([o.say('They are in its *chest*.'),Field.light(b.world.get('chest'))]);o.bead();
      },'@lawn'),
      3:demo(2,snail,async(o,b)=>{
        await o.say('A snail has no *bones*.');o.bead();
        await Promise.all([o.say('Its foot is one big *muscle*.'),slide(b,-71)]);o.bead();
      },'@lawn')
    },
    cover(w){
      const animal=w.get('snail');if(!animal)return;
      const trail=w.piece('trail',[129,341,57,10],'@shinyTrail');trail.style.rotate='90deg';animal.before(trail);
    }
  },{
    'mm-bend':bend,
    'mm-tag-muscle':names(straight,labels,['muscle']),
    'mm-tag-joint':names(straight,{...labels,muscle:tag(509,221,303,106)},['joint'],[],{before:bent}),
    'mm-which':tap([...left.layers,...right.layers],'short',{short:[221,233,125,114],long:[686,304,101,199]},
      {before:b=>left.paint(b,1),painting:'@lawn'}),
    'mm-jump':row('frog','jump','@splashFrog'),
    'mm-wings':open([...robin.scene,chest],{chest:flap},{painting:'@lawn',win:b=>Moves.returnHome(b,t=>flap.paint(b,t))}),
    'mm-where':put(robin.scene,{'@wingMuscle':'chest'},wingPlace,[],{painting:'@lawn',byPlace:true,land:b=>{
      const el=b.add('chest',chest.at,chest.art);Object.assign(el.style,chest.style);return Field.light(el);
    }}),
    'mm-make':put(build,make,pieces,[],{
      spots:Object.fromEntries(Object.entries(pieces).map(([id,at])=>[id,{shape:'part',at,art:parts[id]}])),
      land(b,id){
        const k=make[id],s=straight.find(el=>el.id===(k==='bottom'?'lower':k));
        const el=b.add(s.id,s.at,s.art);Object.assign(el.style,s.style);return Field.light(el);
      },
      win(b){
        const s=straight.find(el=>el.id==='ext');Object.assign(b.add('ext',s.at,s.art).style,s.style);
        b.clearSpots();return Moves.returnHome(b,t=>limb.paint(b,1-t),1540);
      }
    }),
    'mm-knee':tap(cat,'joint',{joint:[588,301,87],middle:[588,200,83,93]},{painting:'@lawn'}),
    'mm-kind':Board.pictureSigns({'@catSkullCard':'0','@ribCard':'0','@legMuscle':'1','@wingMuscle':'1'},['bone','muscle']),
    'mm-snail':put(snail,{'@lettuce':'ahead'},{ahead:[171,387,153,131]},['stone'],{
      painting:'@lawn',reaction:Board.turnAway('snail'),land:b=>{b.add('lunch',[171,387,153,131],'@lettuce');return slide(b,-53)}}),
    'mm-worm':open([p('worm',[313,400,317,119])],{worm:squeeze},{painting:'@lawn'}),
    'mm-how':Board.pictureSigns({frog:'0',robin:'1',snail:'2'},['jumps','flies','slides']),
    'mm-you':put(body,{'@legMuscle':'leg'},{leg:[405,391,88,122],hand:[526,337,81,87]},[],{
      byPlace:true,painting:'@lawn',land:b=>{
        const el=b.add('muscle',[415,388,37,93],'@legMuscle');return Field.light(el);
      }}),
    'mm-tag-all':names(cat,{...labels,skeleton:tag(593,196,728,61)},undefined,[],{painting:'@lawn'})
  });
})();
