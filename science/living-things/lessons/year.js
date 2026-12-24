const Year = (() => {
  const {plant:a}=Field, {piece:p,open}=Book;
  const clamp=n=>Math.max(0,Math.min(1,n));
  const names=['','Brown','Bare','New'];
  const leafSites=[[-.29,-.18],[-.08,-.34],[.22,-.32],[-.37,-.06],[.11,-.17],[.26,-.09],[-.15,-.08],[.32,-.21],[-.2,-.25],[.04,-.39]];
  const art=key=>names.map(n=>'@'+key+n);
  const center=pair=>pair?[450,436,289]:[450,301,556];
  function year({pair=false,key='oak',start=0,until=2,round=false}={}){
    const [cx,cy,d]=center(pair);
    const x=pair?216:450,y=pair?215:288,w=pair?350:443;
    const tree=[x,y,w],ever=key==='oak'?'holly':'pine';
    const scene=[
      a('wheel',[cx,cy,d]),a('face',[cx,cy,d],'wheel',{clipPath:'circle(45%)'}),
      a('base',tree,key+'Bare',{clipPath:'inset(71% 0 0)'}),
      ...names.map((s,i)=>a('crown'+i,tree,key+s,{opacity:i===start?1:0,clipPath:'inset(0 0 28.5%)'})),
      ...leafSites.map(([u,v],i)=>a('leaf'+i,[x+u*w,y+v*w,w*.092],i%2?'greenLeaf':'autumnLeaf',{opacity:0,transformOrigin:'bottom'})),
      p('robin',[x+w*.19,y-w*.21,w*.205],'robin',{opacity:0}),
      ...(pair?[a(ever,[687,215,338])]:[]),
      a('hub',[cx,cy,35],'rivet')
    ];
    function paint(b,t){
      const get=b.world.get;
      const at=Math.floor(t),f=t-at,next=(at+1)%4;
      const tint=[1,.93,.77,1.08,1];
      const k=tint[at]+f*(tint[at+1]-tint[at]);
      get('face').style.filter=b.world.land.style.filter='brightness('+k+') saturate('+(k*k)+')';
      for(let i=0;i<4;i++){
        const el=get('crown'+i);
        el.style.opacity=i===at?1-f:i===next?f:0;
        el.style.filter=i===0?'sepia('+clamp(1.4*t*(at===0))+')':'';
      }
      const bird=get('robin');
      const landing=clamp(1-Math.abs(t-2)*2.7);
      bird.style.opacity=landing;
      bird.style.translate=(1-landing)*70+'% '+(-140*(1-landing))+'%';
      leafSites.forEach((pos,i)=>{
        const el=get('leaf'+i),green=i%2,phase=i/10;
        if(green){
          const grow=clamp((t-2.12-.54*phase)*3);
          el.style.scale=String(grow);
          el.style.rotate=(58-63*grow+i*8)+'deg';
          el.style.opacity=grow*clamp((3.77-t)*2);
        }else{
          const fall=clamp((t-.44-phase*.99)*1.72);
          el.style.opacity=clamp((t-.23)*3.5)*clamp((2.5-t)*3);
          el.style.translate=(fall*109+Math.sin(fall*Math.PI*2+i)*64)+'% '+(fall*(.45-pos[1])*1090)+'%';
          el.style.rotate=(i*39+fall*327)+'deg';
          el.style.scale=(.6+.4*Math.abs(Math.cos(fall*7)))+' 1';
        }
      });
    }
    const wheel={move:'wheel',center:[cx,cy],radius:d*.464,start,to:start+1,ms:1780,paint,
      after(b,n,position){
        // Back to the first stop after one step and its undo is not a year.
        return round ? n===0 && Math.abs(position)>=4 : n===until;
      }};
    return open(scene,{wheel});
  }
  async function turn(o,b,task,from){
    b.handles({wheel:{...task.open.wheel,start:from}});
    await o.open('wheel',from+1);
  }
  return {year,turn,art};
})();
(() => {
  const lines = [
    ["y-bare", 1, "turn", "Turn the wheel. Stop when it has *no leaves*.", "Keep turning. Look at the branches.", "Yes! It has no leaves now."],
    ["y-tag-year", 1, "tag", "Hang up the word *year*.", "All the way round is one year.", "Yes! One year."],
    ["y-next-bare", 1, "next", "The leaves are falling. What comes *next*?", "All the leaves fall first.", "Yes! Now it has no leaves."],
    ["y-next-new", 1, "next", "It has no leaves. What comes *next*?", "The brown leaves are gone.", "Yes! New leaves grow."],
    ["y-stop-new", 1, "turn", "Turn the wheel. Stop when *new leaves* grow.", "They are small and light green.", "Yes! Small new leaves."],
    ["y-tag-evergreen", 2, "tag", "Hang up the word *evergreen*.", "It stays green all year.", "Yes! The holly is evergreen."],
    ["y-order", 2, "order", "Put them in *order*.", "They go brown before they fall.", "Yes! Green, brown, no leaves."],
    ["y-kept", 2, "tap", "Which tree *still* has its leaves?", "The oak has no leaves now.", "Yes! The holly is still green."],
    ["y-leaf", 2, "put", "This brown leaf fell. Which *tree* is it from?", "Holly leaves have sharp points.", "Yes! It fell from the oak."],
    ["y-turn-ever", 2, "turn", "Turn the wheel. Which tree is *evergreen*?", "Turn until one of them is bare.", "Yes! It stayed green all year."],
    ["y-tag-deciduous", 3, "tag", "Hang up the word *deciduous*.", "It loses all its leaves.", "Yes! The oak is deciduous."],
    ["y-pine", 3, "turn", "Two new trees. Turn the wheel. Which is *evergreen*?", "Turn until one of them is bare.", "Yes! The pine is evergreen."],
    ["y-order-new", 3, "order", "What happens after that? Put them in *order*.", "New leaves are small at first.", "Yes! The leaves grew again."],
    ["y-sort", 3, "sort", "Does it stay *green* all year?", {"holly": "Remember, it stayed green.", "pine": "Remember, it stayed green.", "oak": "It lost its leaves.", "birch": "It lost its leaves."}, "Yes! Some stay green. Some don't."],
    ["y-tag-both", 3, "tag", "Hang up both *words*.", {"evergreen": "It is green all year.", "deciduous": "It loses all its leaves."}, "Yes! Now you know both."]
  ];
  const {tag,put,names,tap,order,free,show,name,register}=Book;
  const {plant:a,sort,light}=Field;
  const {year,turn,art}=Year;
  const lawn='@lawn',single=year(),pair=year({pair:true}),other=year({pair:true,key:'birch'});
  const winter=year({pair:true,start:2}).scene;
  const title=tag(655,468,729,534),oak=tag(216,192,170,68),holly=tag(691,200,725,69);
  const places={oak:[217,213,341],holly:[689,213,341]};
  const ever=tap(winter,'holly',places);
  async function lose(b,id,s){
    const el=b.add(id,b.seat(s));
    if(['@pine','@holly'].includes(id))return light(el);
    const [x,y,w]=b.seat(s);
    const bare=b.add(id+'Bare',b.seat(s));
    await bare.decode().catch(()=>{});
    el.before(bare);
    await Promise.all([
      Garden.motion(el,[{filter:'sepia(0)'},{filter:'sepia(1)'},{filter:'sepia(1)',opacity:0}],1910).then(()=>el.remove()),
      ...[-1,0,1].map(async(i)=>{
        await Garden.wait(359+i*130);
        const leaf=b.add('drop'+i,[x+w*i*.25,y-31,32],'@autumnLeaf');
        await Garden.motion(leaf,[{translate:'0 0'},{translate:'58% 103%',rotate:'94deg'},{translate:'-22% 267%',rotate:'184deg'},{translate:'62% 355%',rotate:'275deg',opacity:0}],1530);
        leaf.remove();
      })
    ]);
  }
  register('tree-year',lines,{
    painting:lawn,words:['year'],later:{2:['evergreen'],3:['deciduous']},
    art:[...art('oak'),...art('birch')],
    cards:{green:[['@oak',50,50,94]],brown:[['@oakBrown',50,50,94]],bare:[['@oakBare',50,50,94]],new:[['@oakNew',50,50,94]]},
    show:show(4,'garden',single.scene,async(o,b)=>{
      await Promise.all(['wheel','face','hub'].map(id=>Garden.motion(b.world.get(id),[{translate:'0 120%',rotate:'-65deg'},{translate:'0 -2%',rotate:'2deg'},{translate:'0 0',rotate:'0deg'}],1330)));
      await o.say('I turn the *wheel*.');await turn(o,b,single,0);
      await o.say('The leaves go brown and *fall*.');o.bead();
      await turn(o,b,single,1);await o.say('Now it has *no leaves*.');o.bead();
      await turn(o,b,single,2);await o.say('*New leaves* grow.');o.bead();
      await turn(o,b,single,3);await name(o,b,'year',title,'Green again! That was one *year*.');o.bead();
    },lawn),
    arrive:{
      2:show(1,'garden',pair.scene,async(o,b)=>{
        await turn(o,b,pair,0);await turn(o,b,pair,1);
        await o.say('The oak has no leaves. The holly is still *green*.');
        await Promise.all([light(b.world.get('holly')),o.say('It is *evergreen*.')]);o.bead();
      },lawn),
      3:show(1,'garden',year({start:1}).scene,async(o,b)=>{
        await turn(o,b,single,1);await o.say('It loses all its leaves. It is *deciduous*.');o.bead();
      },lawn)
    },
    yours:[free('Turn the *wheel* all the way round.',year({round:true})),free('Hang up its name: *year*.',names(single.scene,{year:title},['year'],[],{win:b=>b.say('One *year* went by.')}))]
  },{
    'y-bare':single,
    'y-tag-year':names(single.scene,{year:title,oak:tag(451,215,198,72)},['year']),
    'y-next-bare':put([a('oak',[218,302,389],'oakBrown')],{'@oakBare':'next'},{next:[668,302,331]},['@oak']),
    'y-next-new':put([a('oak',[218,302,389],'oakBare')],{'@oakNew':'next'},{next:[668,302,331]},['@oakBrown']),
    'y-stop-new':year({until:3}),
    'y-tag-evergreen':names(winter,{evergreen:holly,oak},['evergreen']),
    'y-order':order('green','brown','bare'),
    'y-kept':ever,
    'y-leaf':put(winter,{'@autumnLeaf':'oak'},places),
    'y-turn-ever':{...pair,right:'holly',tap:ever.tap},
    'y-tag-deciduous':names(winter,{deciduous:oak,evergreen:holly},['deciduous']),
    'y-pine':{...other,right:'pine',tap:{birch:ever.tap.oak,pine:ever.tap.holly}},
    'y-order-new':order('bare','new','green'),
    'y-sort':sort({'@holly':'green','@pine':'green','@oak':'bare','@birch':'bare'},{green:'evergreen',bare:'deciduous'},['@greenTree','@bareTree'],lose),
    'y-tag-both':names(year({pair:true,key:'birch',start:2}).scene,{evergreen:holly,deciduous:oak})
  });
})();
