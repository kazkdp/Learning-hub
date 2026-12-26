(() => {
  const lines = [
    ["nf-under",1,"open","What is *under* the fern's leaf?","Turn the leaf over.","Yes! Brown dots, full of spores."],
    ["nf-tag-fern",1,"tag","Hang up the word *fern*.","It has long leaves, like green feathers.","Yes! That is a fern."],
    ["nf-tag-spores",1,"tag","Hang up the word *spores*.","They are like fine brown dust.","Yes! New ferns come from them."],
    ["nf-tag-moss",1,"tag","Hang up the word *moss*.","It is short, soft and green, on the log.","Yes! That is moss."],
    ["nf-damp",1,"put","Where can the *spores* grow?",{"wall":"They dry out up there."},"Yes! They need a damp place."],
    ["nf-tag-cone",2,"tag","Hang up the word *cone*.","It is brown and hard, on the pine.","Yes! That is a cone."],
    ["nf-open",2,"care","The cone is wet and closed. Help it *open*.","Water makes it close.","Yes! It opens when it is dry."],
    ["nf-falls",2,"next","The cone is open. What falls *out*?","Spores come from ferns and moss.","Yes! A seed with a thin wing."],
    ["nf-sort",2,"sort","*Flowers*, or no flowers?",{"@poppy":"It has big red petals.","@daisy":"It has white petals.","@fern":"It has spores under its leaves.","@moss":"It is tiny, with spores on thin stalks."},"Yes! Two and two."],
    ["nf-from",2,"tap","Where does a new *fern* come from?",{"poppy":"New poppies come from there.","cone":"New pines come from there."},"Yes! From tiny spores."],
    ["nf-key-one",3,"put","Does the pine have *flowers*?",{"yes":"Look closely. Needles and a cone, no petals."},"Yes! It has no flowers."],
    ["nf-key-two",3,"put","No flowers. Does the fern have *cones*?",{"yes":"Look under its leaf. Those are spores."},"Yes! It has spores, not cones."],
    ["nf-who",3,"tap","No flowers, but cones. *Which* plant is it?",{"moss":"It has no cones.","buttercup":"It has yellow flowers."},"Yes! The pine."],
    ["nf-make",3,"sort","*Seeds* or spores?",{"@daisy":"It has a flower, and flowers make seeds.","@coneOpen":"Something with a wing fell out.","@fern":"Look under its leaf.","@moss":"Look at its thin stalks."},"Yes! You know how they start."],
    ["nf-tag-all",3,"tag","Hang up all three *words*.",{"fern":"Long leaves, like feathers.","moss":"Tiny and soft.","cone":"Brown and hard, with seeds inside."},"Yes! Three plants with no flowers."],
  ];
  const {piece:p,tag,put,names,tap,open,handle,show,free,register,name}=Book;
  const {motion,wait}=Garden;
  const demo=(n,s,f)=>show(n,'garden',s,f,'@oakShade');
  const log=[p('log',[660,417,407,171],'@oldLog'),p('moss',[641,302,342,154],'@moss')];
  const fern=p('fern',[221,339,374,304],'@fern');
  const grove=[fern,...log];
  const labels={fern:tag(206,316,201,107),moss:tag(658,310,673,146)};
  const at=[286,287,277,441];
  const leaf=p('leaf',at,'@fernOpen'),under=p('under',at,'@fernUnder');
  const spores=tag(336,275,663,147);
  function turn(a){
    return handle('flap',[a[0]+103,429],[a[0]+104,93],{layers:['leaf'],paint:(b,t)=>{
      for(const id of ['leaf','under']){
        const el=b.world.get(id);delete el.dataset.sign;
        const front=id==='leaf';
        el.style.transform='none';
        el.style.opacity=Paper.still()?(front?1-t:t):Number(front?t<.5:t>=.5);
        el.style.scale=Paper.still()?'1':Math.max(.02,Math.abs(1-2*t))+' 1';
      }
    }});
  }
  const folded=[under,p('leaf',at,'@fernOpen')];
  folded[0]={...under,style:{opacity:0}};
  const first=open(folded,{leaf:turn(at)},{win:b=>dust(b,294,293)});
  const lens=handle('lens',[727,402],[638,315],{start:[779,367],radius:161,
    patches:[{at:[638,315,330,330],art:'@mossLens'}],label:'moss'});
  async function dust(b,x,y){
    const before=new Set(b.world.pieces.querySelectorAll('i'));
    const cloud=Moves.dust(b.world,b.world.get('under')||b.world.get('moss'));
    cloud.scatter([x,y]);
    const grains=[...b.world.pieces.querySelectorAll('i')].filter(el=>!before.has(el));
    await Promise.all(grains.map(async(el,i)=>{
      const dx=(i%5-2)*15;
      el.style.width=".83%";el.style.background="#804724";el.style.filter='sepia(1) brightness(.52)';
      await wait(i%6*65);
      await motion(el,[{translate:'0 0'},{translate:(dx+32)+'px 70px'},{translate:dx+'px 150px',opacity:0}],1570);
      el.remove();
    }));
  }
  async function unfurl(b,x,y,w,h){
    const a=[x,y,w,h];
    const tip=b.add('curl',a,'@scrollLeaf'),middle=b.add('half',a,'@halfLeaf'),end=b.add('unrolled',a,'@fernOpen');
    for(const el of [middle,end])el.style.opacity=0;
    for(const [from,to] of [[tip,middle],[middle,end]]){
      to.style.transformOrigin='bottom';
      await Promise.all([motion(from,[{opacity:1},{opacity:0}],875),
        motion(to,[{opacity:0,scale:Paper.still()?'1':'1 .6'},{opacity:1,scale:'1'}],875)]);
      from.remove();to.style.opacity=1;
    }
  }
  const branch=[p('pine',[315,159,642,379],'@pineSprig'),p('closed',[409,288,212,275],'@coneClosed')];
  const sun=[p('rays',[762,121,193,193]),p('sun',[762,121,123,123])];
  async function dry(b){
    const closed=b.world.get('closed');delete closed.dataset.sign;
    for(const part of sun){
      const el=b.add(part.id,part.at,part.art);
      motion(el,[{opacity:0,scale:'.65'},{opacity:1,scale:'1'}],830);
    }
    await wait(565);
    const cone=b.add('open',[409,288,212,275],'@coneOpen');
    await Promise.all([motion(closed,[{opacity:1},{opacity:0}],1250),
      motion(cone,[{clipPath:'inset(0 0 100% 0)',scale:'.7 1'},{clipPath:'inset(0)',scale:'1'}],1320)]);
    closed.remove();
  }
  const pine=p('pine',[243,168,487,393],'@pineBranch');
  const three=[p('fern',[171,357,285,246],'@fern'),p('log',[471,419,282,131],'@oldLog'),
    p('moss',[465,344,248,112],'@moss'),p('cone',[746,159,321,293],'@pineBranch')];
  const key=Board.key({question:'flower',yes:'@buttercup',no:{question:'cone',yes:'@pineBranch',no:'@fern'}});
  const plantCard=(art)=>[p('paper',[450,58,197,115],'@keyFace'),p('plant',[450,57,146,92],art)];
  const ground=[...sun,p('wall',[728,343,419,288],'@wallTop',{objectFit:'fill',
    clipPath:'polygon(0 42%,18% 42%,18% 26%,49% 26%,49% 13%,100% 13%,100% 100%,0 100%)',
    maskImage:'linear-gradient(black 90%, transparent)'})];
  const large=[450,291,296,475];
  const from=[p('dots',[452,314,228,368],'@fernUnder'),p('poppy',[177,332,215,335],'@poppy'),p('cone',[736,312,232,302],'@coneClosed')];
  const plants=[p('pine',[168,305,271,375],'@pine'),...log.map((el,i)=>({...el,at:i?[466,350,248,120]:[473,431,271,119]})),
    p('buttercup',[734,328,211,338],'@buttercup')];
  register('no-flowers',lines,{
    painting:'@oakShade',words:['fern','spores','moss'],known:['cone'],later:{2:['cone']},
    art:['@scrollLeaf','@halfLeaf','@fernOpen','@fernUnder','@newFern','@oldLog','@moss','@mossLens'],
    show:demo(5,log,async(o,b)=>{
      await unfurl(b,...at);
      await name(o,b,'fern',tag(289,235,595,101),'This is a *fern*.');await o.say('It never has *flowers*.');o.bead();
      b.clearSpots();await b.draw(folded);b.handles({leaf:turn(at)});
      await Promise.all([o.open('leaf'),o.say('Look *under* the leaf.')]);b.clearSpots();
      await Promise.all([dust(b,294,282),name(o,b,'spores',spores,'Tiny *spores* fall out.')]);o.bead();
      b.clearSpots();await b.days();await b.draw([under,...log]);
      await Promise.all([b.grow('new',[396,463,166,139],{art:'@newFern',from:'bottom'}),o.say('Now a new fern can *grow*.')]);o.bead();
      await b.draw(grove);b.handles({moss:lens});await o.open('moss');b.clearSpots();
      await b.draw([...grove,p('big',[632,302,338,338],'@mossLens')]);
      await name(o,b,'moss',tag(631,300,402,88),'*Moss* has no flowers.');o.bead();
      await Promise.all([dust(b,626,230),o.say('It has spores *too*.')]);o.bead();
    }),
    yours:[free('Turn the *leaf* over.',first),free('Hang up the word *spores*.',names([under],{spores})),
      free('Hang up the word *moss*.',names(grove,{moss:labels.moss},undefined,[],{win:b=>unfurl(b,384,335,174,282)}))],
    arrive:{
      2:demo(2,branch,async(o,b)=>{
        await o.say('A pine has no flowers. It has a *cone*.');o.bead();
        await Promise.all([dry(b),o.say('Its *seeds* are inside.')]);o.bead();
      }),
      3:demo(2,key.scene.map(s=>({...s,style:{...s.style,opacity:0}})),async(o,b)=>{
        for(const s of key.scene)b.world.get(s.id).style.opacity='';
        await Promise.all([key.unfold(b),o.say('Here is the *key* again.')]);o.bead();
        await o.say('It works for *plants* too.');o.bead();
      })
    },
    cover(w){w.piece('logFern',[478,388,64,58],'@newFern');w.piece('logMoss',[409,374,86,38],'@moss')}
  },{
    'nf-under':open([p('under',large,'@fernUnder',{opacity:0}),p('leaf',large,'@fernOpen')],{leaf:turn(large)},{win:b=>dust(b,457,324)}),
    'nf-tag-fern':names(grove,labels,['fern']),
    'nf-tag-spores':names([under],{spores,fern:tag(294,401,658,430)},['spores']),
    'nf-tag-moss':names(grove,labels,['moss']),
    'nf-damp':put(ground,{'@sporeDots':'soil'},{soil:[279,495,266,119],wall:[754,379,218,122]},[],{byPlace:true,land:async b=>{
      b.add('spores',[279,490,65,60],'@sporeDots');await unfurl(b,280,419,111,174);
    }}),
    'nf-tag-cone':names([pine,p('fern',[682,351,355,284],'@fern')],{cone:tag(305,257,195,485),fern:tag(676,359,704,101)},['cone']),
    'nf-open':put(branch,{sun:'sky'},{sky:[762,121,191,186]},['can'],{land:dry}),
    'nf-falls':put([branch[0],p('open',[409,259,171,218],'@coneOpen')],{'@pineSeed':'ring'},{ring:[412,464,132,118]},['@sporeDots'],{
      land:b=>motion(b.add('seed',[412,464,113,105],'@pineSeed'),[{translate:'0 -120%',rotate:'-61deg'},{translate:'12% -50%',rotate:'25deg'},{translate:'0 0',rotate:'0deg'}],1120)}),
    'nf-sort':Board.groupSigns({flowers:['@poppy','@daisy'],'no flowers':['@fern','@moss']}),
    'nf-from':tap(from,'dots',{dots:from[0].at,poppy:from[1].at,cone:from[2].at}),
    'nf-key-one':key.choice('@pineBranch','N',plantCard('@pineBranch')),
    'nf-key-two':key.choice('@fern','NN',plantCard('@fern')),
    'nf-who':tap(plants,'pine',{pine:plants[0].at,moss:[473,365,260,134],buttercup:plants[3].at}),
    'nf-make':Board.groupSigns({seeds:['@daisy','@coneOpen'],spores:['@fern','@moss']}),
    'nf-tag-all':names(three,{fern:tag(156,361,150,115),moss:tag(461,342,433,117),cone:tag(791,226,743,480)})
  });
})();
