LivingScene.lessons['tree-year']=(()=>{
  const {tree}=LivingScene.seasons;
  const oak='oak',holly='holly',horse='horse chestnut',apple='apple',fir='fir',birch='birch';
  const green='evergreen',bare='deciduous',branch='branch';
  const seasons=['summer','autumn','winter','spring'];
  const clues={evergreen:'An evergreen tree stays green all year.',deciduous:'A deciduous tree drops its leaves.',branch:'Branches grow out from the trunk.'};
  function hill(draw){
    draw('lawn',0,0,935,{ay:.4,sy:1.12});
    for(const side of [-1,1])draw('tuft1',310*side,139,72,{ay:1,sx:side});
  }
  function scene(w,list,at=0,props={}){
    const many=list.length>2;
    const xs=list.map((_,i)=>(i-(list.length-1)/2)*(many?212:343));
    return LivingScene.places.scene([],{wide:660,span:438,time:0,at,xs,list,react:{},
      outside(g,draw,s,t){
        hill(draw);
        s.list.forEach((name,i)=>{
          const key=s.labels?.[i]||name;
          tree(g,draw,w,name,xs[i],s.base??84,s.scale??(many?.65:.91),s.at,t,
            {sway:s.react[key],slide:s.slide,shine:name===holly?s.shine:0});
        });
        s.extra?.(g,draw,s,t);
      },...props});
  }
  const start=(api,...args)=>LivingScene.places.start(api,[],scene(api.w,...args));
  const cover=w=>scene(w,[oak,holly],1.18,{base:123,scale:1.04});
  function shot(w,name,at,bare=false){
    return LivingScene.places.scene([],{wide:339,span:339,y:-6,
      outside(g,draw){hill(draw);tree(g,draw,w,name,0,128,1,at,0,{bare});}});
  }
  const icon=(i)=>LivingScene.places.scene([],{wide:166,span:166,
    outside(g,draw){
      if(i===0)draw('oakLeaf',0,0,89);
      if(i===1)for(const d of [-1,1])draw('autumnLeaf',d*28,d*21,67,{rot:d*.88});
      if(i===2){draw('hollyLeaf',0,9,67,{rot:1.2});draw('snowCap',0,-22,100);}
      if(i===3){draw('oakTwig',0,32,75);draw('budLeaf',-16,-22,48,{rot:-.46});draw('budLeaf',27,-12,37,{rot:.38});}
    }});
  async function wheel(api,demo=false){
    const {w,c}=api,s=w.S;
    const year={names:seasons,pictures:seasons.map((_,i)=>icon(i)),turn:a=>{
      if(Math.abs(a-2)>.26)s.slide=0;
      s.at=a;
    }};
    const dial=await LivingScene.wheel(api,[],0,year);
    if(demo)return dial;
    LivingScene.spin(api,dial,'turn');
    year.stop=()=>{};
    async function seek(target,line='turn',retry){
      if(!s.asking)c.write('*turn*');
      const goal=dial.stops[target%4];
      await new Promise(done=>{
        year.stop=(name,a)=>{
          if(target===4?Math.abs(a)>=3.999:name===seasons[target]){
            c.quiet();year.stop=()=>{};done();
          }else retry?.();
        };
        c.ready(line,()=>dial.plate,()=>goal,()=>dial.help(target));
      }).then(w.live(w.run));
    }
    async function away(){
      dial.close();await w.tween(.58,k=>dial.desk.style.translate='-50% '+(k*125)+'%');dial.desk.remove();
    }
    return {dial,seek,away};
  }
  const show={parts:2,set(api){start(api,[apple]);},
    async act(api,hand){
      const {w,c}=api,dial=await wheel(api,true);
      c.write('I turn the *wheel* of the year.');
      await Promise.all([hand.go(dial.stops[1],{low:.5}),hand.tell('I turn the wheel of the year.')]);
      hand.hold(true);hand.bead();
      const a=c.centre(dial.plate),b=c.centre(dial.stops[1]);
      await hand.go(dial.stops[0],{ms:2800,low:.5,move:(x,y)=>{
        const k=w.clamp((b.x-x)/(b.x-a.x));
        dial.draw(-k*Math.PI*.5);
      }});
      hand.hold(false);c.write('Look, the leaves are *falling*!');
      await hand.tell('Look, the leaves are falling!');hand.bead();
    }};
  function row(s,n,i){
    const many=s.list.length===3;
    return [n,s.xs[i],many?-41:-55,many?175:226,many?166:204];
  }
  async function tap(api,i,dial){
    const {w,c}=api,s=w.S,field=LivingScene.field(api);
    c.write('*tap*');
    const ui=LivingScene.gestures(api),[name,x,y,b,h]=row(s,s.list[i],i);
    const el=ui.mark(name,()=>w.toPic(x,y),'field-spot ring');
    el.dataset.part=name;
    const cue=field.cue('tap');
    w.frame.layout=()=>{dial.layout();ui.layout();el.style.width=b*w.cam.s+'px';el.style.height=h*w.cam.s+'px';};
    await new Promise(done=>{el.onclick=done;c.ready('tap',()=>el,null,done);}).then(w.live(w.run));
    c.quiet();cue.remove();ui.remove(el);w.frame.layout=dial.layout;
  }
  function tags(s,words){
    s.labels=words;
    return words.map((n,i)=>[n,s.xs[i]+(n===branch?47:0),n===branch?-47:32,151]);
  }
  async function turn(api){
    const {w,c}=api,s=start(api,[oak,holly]),field=LivingScene.field(api);
    const {dial,seek,away}=await wheel(api);
    await seek(1);await field.say('The oak’s leaves turn *brown* and fall.');
    await seek(2);await field.say('The holly is still *green*.');
    await tap(api,1,dial);
    await Promise.all([field.say('An *evergreen* tree has green leaves all year.'),
      w.tween(1.4,k=>{s.slide=k;s.shine=k;})]);
    await seek(3);await field.say('New leaves grow on the *oak*.');
    await tap(api,0,dial);
    const photos=api.add(api.pic,'year-prints');
    for(const [i,name] of seasons.entries()){
      const el=api.photo(photos,shot(w,oak,i),name);
      await w.tween(.33,k=>el.style.scale=w.pop(k));
    }
    await field.say('A *deciduous* tree drops its leaves in autumn.');
    await seek(2);await away();
    await w.tween(.56,k=>photos.style.translate='-110% '+(k*200)+'%');photos.remove();
    const ask='Evergreen. Deciduous.';c.write(ask);
    await LivingScene.hang(api,{order:[green,bare],ask},{wrong:t=>c.say(clues[t.name])},tags(s,[bare,green]));
    await c.say(ask);
  }
  const {rows:questions,go}=LivingScene.year.questions('hill','year');
  async function stopYear(api,q){
    start(api,[oak,holly]);
    const {seek,away}=await wheel(api);
    await seek(2,q.ask,()=>LivingScene.field(api).say(q.tip));
    await away();
  }
  go(1,'stop',stopYear,'Turn the wheel until the oak is *bare*.','Look for branches with no leaves.',seasons);
  async function compare(api,q,result){
    const list=q.order,s=start(api,list,q.wheel?0:2);
    if(q.pile)s.extra=(g,draw)=>draw('leafPile',0,149,176);
    const field=LivingScene.field(api),rows=list.map((n,i)=>row(s,n,i));
    const control=q.wheel?await wheel(api):null;
    if(q.day){
      await control.seek(4,q.ask);
      await field.say('Which one is *deciduous*?');
    }
    async function choose(question){
      const round=field.touch(question,result,rows,'ring');
      if(control){
        const layout=api.w.frame.layout;
        api.w.frame.layout=()=>{layout();control.dial.layout();};
      }
      const n=await round;s.react[n]=1;
    }
    await choose(q);
    if(control)await control.away();
    if(q.day){
      const ask='Which one is *evergreen*?';q.tip='Look for green leaves.';
      await field.say(ask);
      await choose({...q,ask,choices:['pine',birch]});
      q.tip=clues;
      const words='Hang up the *words*.';field.say(words);
      await LivingScene.hang(api,{ask:words,order:[green,bare]},result,tags(s,list.map(n=>n===birch?bare:green)));
    }
    await api.w.wait(.72);
  }
  async function seasonWords(api,q,result){
    const list=q.choices.length===3?[fir,apple,oak]:[oak,holly];
    const s=start(api,list,2);
    await LivingScene.hang(api,q,result,tags(s,list.map(n=>n===fir||n===holly?green:n===oak&&list.length===3?branch:bare)));
  }
  async function pictures(api,q,result){
    start(api,[]);
    const photo=n=>{
      if(n==='berry')return LivingScene.places.scene([],{outside(g,draw){hill(draw);draw('tabletop',0,-146,877,{ay:0,sy:1.43});draw('hollyFruit',0,22,298);}});
      return shot(api.w,q.tree,n==='bare'?2:n==='spring'?3.24:seasons.indexOf(n),n==='bare');
    };
    await (q.sequence?LivingScene.sequence:LivingScene.photos)(api,q,result,photo);
  }
  async function sortTrees(api,q,result){
    const {w,add,pic,tray}=api;
    start(api,[]);
    const paper=add(pic,'sorting-paper'),cards=add(paper,'tree-cards');
    const spots=[green,bare].map(n=>{
      const el=add(cards,'','button');el.textContent=n;el.dataset.part=n;add(el,'');return el;
    });
    const size=Math.min(99,(tray.clientWidth-62)/2,(tray.clientHeight-104)/2);
    const items=q.order.map(n=>api.photoThing(n,shot(w,n,2),size));
    const cue=LivingScene.field(api).cue('drag',paper);
    await api.match(items,spots,(t,el)=>group(t.name)===el.dataset.part,q.ask,{
      ...result,reuse:true,get misses(){return result.misses;},
      land(t,el){el.querySelector('div').append(t.el.querySelector('canvas'));}
    });
    cue.remove();await w.wait(.66);
  }
  const group=n=>[holly,fir].includes(n)?green:bare;
  const leaves='Look for green leaves.',twigs='Look for bare branches.',snow='Turn the wheel to the snow.';
  go(1,'green',compare,'It is winter. Which tree is *evergreen*?',leaves,[holly,oak]);
  go(1,'bare',compare,'It is winter. Which tree is *deciduous*?',twigs,[oak,holly]);
  go(1,'pile',compare,'Which tree did these *leaves* fall from?','Look for the tree with no leaves.',[oak,holly],{pile:true});
  go(1,'words',seasonWords,'Hang up the *words*.',clues,[green,bare]);
  go(2,'next',pictures,'The oak’s leaves are falling. What comes *next*?','Soon all its leaves are on the ground.',
    ['winter','summer','spring'],{tree:oak});
  go(2,'summer',compare,'Both trees are green now. Which one is *evergreen*?',snow,[holly,oak],{wheel:true});
  go(2,'order',pictures,'Put the oak’s year in *order*.','That one comes later.',seasons.slice(1),{sequence:seasons,tree:oak,fixed:[0]});
  go(2,'wrong',pictures,'One picture of the holly’s year is *wrong*. Find it.','A holly stays green all year.',
    ['bare','summer','winter','spring'],{tree:holly});
  go(2,'why',pictures,'What shows us the holly is *evergreen*?',
    {summer:'The oak is green in summer too.',berry:'Look at its leaves.'},['winter','summer','berry'],{tree:holly});
  go(3,'fir',compare,'It is winter. Find the *evergreen* tree.',leaves,[fir,horse,apple]);
  go(3,'read',compare,'Read the *word*. Which tree is it?','It says evergreen.',[holly,birch,apple],{read:green});
  const four=[fir,holly,apple,horse];
  go(3,'cards',sortTrees,'Put each tree on its *card*.',Object.fromEntries(four.map(n=>[n,group(n)===green?'It still has green leaves.':'Its branches are bare.'])),four);
  go(3,'coming',compare,'Winter is coming. Which tree will stay *green*?',snow,[holly,oak,horse],{wheel:true});
  go(3,'three',seasonWords,'Hang up all three *words*.',clues,[green,bare,branch]);
  go(1,'pine',compare,'Turn the *wheel* right round once.',twigs,[birch,'pine'],{day:true,wheel:true});
  return {title:'Who keeps their leaves?',guided:true,outside:'hill',questions,cover,show,turn};
})();
