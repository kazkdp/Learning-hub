LivingScene.lessons['pond-shore'] = (() => {
  const V=LivingScene.windows, A=LivingScene.animals, resident=V.resident;
  const beach='seashore', garden='garden', pair=[garden,beach];
  const home={crab:beach,gull:beach,seaweed:beach,snail:garden,ladybird:garden,sunflower:garden,
    hedgehog:garden,squirrel:garden,frog:'pond',duck:'pond',acorn:'wood'};
  const clues={crab:'The crab lives by the sea.',gull:'The gull lives by the sea.',snail:'The snail lives in the garden.',
    ladybird:'The ladybird lives in the garden.',hedgehog:'The hedgehog lives in the garden.',squirrel:'The squirrel lives in the trees.',
    seaweed:'The seaweed grows in the sea.',sunflower:'The sunflower grows in the garden.',
    frog:'The frog lives by the pond.',duck:'The duck lives on the pond.',acorn:'The acorn grows on a tree.'};
  const words={seashore:'Look for the sea.',crab:'A crab has a hard shell.',seaweed:'Seaweed is green and soft.'};
  const lines=['This is the *garden*.','The *seashore* is where the land meets the sea.',
    'It has a hard shell and ten legs. Two are claws.','*Seaweed* grows in the sea.',
    'The crab lives at the *seashore*.','The snail lives in the *garden*.','Seashore. Crab. Seaweed.','Both places have *birds*.'];
  const same='Is it in the other place too?', alike='Find something that is the *same* in both.';
  function start(api) {
    return V.set(api,pair,[resident('sunflower',garden,-.19,.27,.9),
      resident('leaf',garden,.18,.24,.83)]);
  }
  const show={
    parts:2,set:start,
    async act(api,s){
      const {w}=api,hand=LivingScene.field(api).demo(s,-61,-104);
      const bee=resident('bee',garden,.324,-.25,.55);
      w.S.cast.push(bee);
      await hand.go(-61,-104);s.hold(true);
      await hand.tell('This is my *bee*. It needs a home.');s.bead();
      await hand.go(-207,-36,1800,(x,y)=>{
        const p=w.toWorld(x,y);bee.u=(p.x+161)/309;bee.v=p.y/410;
      });
      s.hold(false);hand.clear();
      await hand.tell('It lives in the *garden*.');s.bead();
    }
  };
  async function findWeed(api,q,result){
    const cast=[resident('seaweed',beach,-.23,.18,.8),resident('rock',beach,.23,.19,.85)];
    if(q.other)cast.push(resident('gull',beach,.06,-.17,.74));
    V.set(api,pair,[...cast,resident('sunflower',garden,0,.3,1)],{other:q.other});
    const b=V.box(api,1);
    await LivingScene.field(api).touch(q,result,cast.map(a=>[
      a.name,b.x+a.u*b.width,b.y+a.v*b.height-34,112,82]),'ring');
    await api.w.tween(1.4,k=>cast[0].sway=Math.sin(k*Math.PI));
  }
  const locate={crab:[.2,.325,.71],seaweed:[-.193,.19,.74],ladybird:[-.22,.29,1.15],snail:[.21,.37,.78],
    sunflower:[-.19,.27,.9],gull:[.09,-.115,.95],hedgehog:[.17,.39,.81],squirrel:[-.21,.22,.7],
    duck:[.21,.32,.77],frog:[-.22,.26,.71],acorn:[-.24,.43,.82]};
  function rows(api) {
    return api.w.S.views.map((name,i)=>{
      const b=V.box(api,i);return [name,b.x,b.y,b.width-11,b.height-11];
    });
  }
  async function arrive(api,name,place) {
    const {w}=api, a=resident(name,place,...locate[name]);
    w.S.cast.push(a);
    await w.tween(1.3,k=>{
      const f=Math.sin(Math.PI*k);
      if(name==='crab')a.wiggle=f;
      if(name==='snail')a.tuck=.24*(1-k);
      if(name==='gull')a.flap=.66*f;
      if(name==='duck')a.bite=.65*f;
      if(name==='seaweed')a.sway=f;
    });
  }
  async function homes(api,q,result) {
    const views=q.day?['pond','wood']:pair;
    const cast=q.day?[resident('pigeon','wood',.22,.03,.75)]:[];
    V.set(api,views,cast,{other:q.other});
    await LivingScene.field(api).place(q,result,rows(api),{
      fit:(n,id)=>id===(q.day && n==='squirrel'?'wood':home[n]),style:'window-place',reuse:true,
      land:async(n,id)=>{
        await arrive(api,n,id);
      }});
    if (q.day) {
      const f=LivingScene.field(api);
      for (const [ask,choices,tip] of [[alike,['bird','water','acorn'],same],['Find something only the *pond* has.',['water','bird','Sun'],'The wood has that too.']]) {
        q.ask=ask; q.tip=tip; f.say(ask);
        await f.pick({...q,choices,order:[choices[2],choices[0],choices[1]]},result);
        await echo(api,choices[0]);
      }
    }
  }
  async function mixed(api,q,result) {
    const s=V.set(api,pair), f=LivingScene.field(api);
    q.clue=n=>n==='crab'?clues.crab:q.tip;
    const {c,w}=api, b=V.box(api,0);
    const {spots,clear}=f.targets(rows(api),'window-place');
    const items=q.order.map((name,i)=>{
      const t=f.tile(name,3);
      t.rest=()=>c.inPage(w.toPic(b.x+b.width*(i-1)*.305,b.y+b.height*(i===1?-.05:.22)));
      t.el.style.scale=Math.min(1,b.width*w.cam.s*.29/t.w);
      t.home.hidden=true; return t;
    });
    const help=f.cue('drag');
    await api.match(items,spots,(t,el)=>t.name==='crab'&&el.dataset.part===beach,q.ask,{...result,
      single:true,get misses(){return result.misses;},
      wrong(t,el) {result.wrong(t,el);},
      async land(t) {
        t.el.hidden=true;
        for (const other of items) if (other!==t) {
          other.el.hidden=true; s.cast.push(resident(other.name,garden,...locate[other.name]));
        }
        await arrive(api,'crab',beach);
      }});
    help.remove(); clear();
  }
  async function label(api,q,result) {
    const s=q.free?api.w.S:V.set(api,pair,[resident('seaweed',beach,...locate.seaweed),
      resident('crab',beach,...locate.crab),resident('sunflower',garden,0,.3,1)]);
    s.nameTag={w:Math.min(132,api.w.cam.s*137),h:48,fit:true};
    const tags={crab:{x:234,y:174,px:222,py:100},seaweed:{x:74,y:144,px:101,py:44}};
    if(q.free) tags.seashore={x:187,y:-135,px:169,py:-5};
    const get=name=>s.cast.find(a=>a.name===name);
    Object.defineProperty(get('seaweed'),'sway',{get:()=>Math.sin(Math.PI*(s.react.seaweed||0))});
    Object.defineProperty(get('crab'),'wiggle',{get:()=>Math.sin(Math.PI*(s.react.crab||0))});
    Object.defineProperty(s,'surge',{configurable:true,get:()=>Math.sin(Math.PI*(s.react.seashore||0))});
    await LivingScene.field(api).labels(q,result,tags);
  }
  function side(api,q) {
    const cast=[resident(q.other?'flower':'sunflower',garden,-.18,.27,.94),
      resident('robin',garden,.17,.32,.8),resident('gull',beach,.12,-.03,.92)];
    return V.set(api,pair,cast,{other:q.other});
  }
  async function echo(api,name) {
    const {w}=api, {cast}=w.S;
    if (name==='bird') {
      await w.tween(1.71,(_,t)=>cast.filter(a=>A.birds[a.name]).forEach(a=>{
        a.flap=.68*Math.sin(Math.PI*t)**2;
      }));
    } else if (name==='flower') await w.tween(.9,k=>cast[0].wiggle=Math.sin(Math.PI*k));
    else await w.tween(1,k=>w.S.pulse={name,k:Math.sin(Math.PI*k)});
  }
  async function spot(api,q,result) {
    const f=LivingScene.field(api);
    if (q.choices[0]===beach) {
      V.set(api,q.order); await f.touch(q,result,rows(api),'window-place');
      await echo(api,'sea');
    } else {
      const a=q.choices[0];
      if (a==='soil'||a==='hedgehog') V.set(api,pair,[resident(q.other?'flower':'sunflower',garden,-.25,.25,1.14),
        resident('soil',garden,0,.47,1.21)],{other:q.other});
      else side(api,q);
      await f.pick(q,result);
      if (a==='hedgehog') await arrive(api,a,garden);
      else await echo(api,a);
    }
  }
  async function turn(api) {
    const {w,c}=api, f=LivingScene.field(api);
    const s=start(api);
    for(const i of [0,1]){
      await Promise.all([f.say(lines[i]),w.tween(2,k=>{
        s.lightPlace=pair[i];s.glow=Math.sin(Math.PI*k);s.cast[1].wiggle=i?0:s.glow;
      })]);
    }
    for(const [name,index] of [['crab',4],['seaweed',3],['snail',5]]){
      c.write(lines[index]);
      await f.place({ask:lines[index],order:[name]},{wrong:t=>c.say(clues[t.name])},rows(api),{
        fit:(n,id)=>id===home[n],style:'window-place',reuse:true,
        land:async(n,id)=>{await Promise.all([arrive(api,n,id),f.say(lines[index])]);}
      });
      if(name==='crab')await f.say(lines[2]);
    }
    c.write(lines[6]);
    await label(api,{free:true,ask:lines[6],order:['seaweed','seashore','crab']},{wrong:t=>c.say(words[t.name])});
    await c.say(lines[6]); w.S.threads=0;
    api.pic.querySelectorAll('.label-slot').forEach(el=>el.remove());
    s.cast.push(resident('robin',garden,.19,.02,.74),resident('gull',beach,.21,-.015,.8));
    await f.say(alike);
    await f.pick({choices:['bird','sand','grass'],order:['sand','bird','grass'],ask:alike},{allow:()=>true,wrong:()=>c.say(same),assist(){}});
    await Promise.all([echo(api,'bird'),f.say(lines[7])]);
  }
  const questions=[];
  function go(step,id,play,ask,tip,choices,extra={}) {
    questions.push({id:'places-'+id,step,play,kind:play.name,ask,tip,choices,yes:'Yes!',outside:true,guided:true,other:step===3,...extra});
  }
  go(1,'crab',homes,'Take the *crab* home.',clues,['crab']);
  go(1,'lady',homes,'Take the *ladybird* home.',clues,['ladybird']);
  go(1,'words',label,'Hang up the *words*.',words,['crab','seaweed']);
  go(1,'shore',spot,'Which one is the *seashore*?',words.seashore,[beach,garden]);
  go(1,'lift',findWeed,'Find the *seaweed*.',words.seaweed,['seaweed','rock']);
  go(2,'wrong',mixed,'One thing is in the *wrong place*. Take it home.','That lives in the garden. Look again.',['crab','snail','ladybird']);
  go(2,'four',homes,'Take four things *home*.',clues,['crab','seaweed','snail','sunflower']);
  go(2,'birds',spot,alike,same,['bird','sand','grass']);
  go(2,'sand',spot,'Find something only the *seashore* has.','The garden has that too.',['sand','bird','Sun']);
  go(2,'soil',spot,'What is under your *feet* in the garden?','Look at the ground.',['soil','sand']);
  go(3,'rocks',findWeed,'A different beach, with rocks. Find the *seaweed*.',words.seaweed,['seaweed','rock','gull']);
  go(3,'visitor',spot,'A different garden. Find something that *lives* there.','That lives by the sea.',['hedgehog','crab','gull']);
  go(3,'new',homes,'Take four things home, to the new *beach* and the new *garden*.',clues,['crab','gull','hedgehog','squirrel']);
  go(3,'sun',spot,alike,same,['Sun','sea','flower']);
  go(3,'flower',spot,'Find something only the *garden* has.','Both places have that.',['flower','bird','Sun']);
  go(1,'wood',homes,'Take four things *home*.',clues,['frog','duck','squirrel','acorn'],{day:true});
  return {outside:true,guided:true,title:'Two places',show,turn,questions,
    cover:()=>V.picture(pair,[resident('sunflower',garden,-.12,.24,1.38),resident('snail',garden,.2,.4,.88),
      resident('crab',beach,.03,.38,1.18),resident('gull',beach,.09,-.03,1.06)])};
})();
