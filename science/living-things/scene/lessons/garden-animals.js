LivingScene.lessons['garden-animals'] = (() => {
  const A = LivingScene.animals, P = LivingScene.places, animal = A.animal;
  const clues = {wing:'Wings are for flapping.',leg:'Legs are for walking and hopping.',shell:'A shell is hard and round.'};
  const lines = ['Birds have *wings*. Most birds use them to fly.',
    'Animals use their *legs* to walk and hop.','The snail has no legs. It *slides*.',
    'A *shell* is hard. It keeps the snail safe.','Wing. Leg. Shell.'];
  function nest(api) {
    const robin = animal('robin',-166,118,.82);
    P.start(api,[robin],{branch:true,pool:585});
    return robin;
  }
  const show = {
    parts:2,set:nest,
    async act(api,s) {
      const {w} = api, a = w.S.cast[0], hand = LivingScene.field(api).demo(s,a.x,0);
      await hand.go(a.x,28); s.hold(true);
      for (const line of ['I move my finger *up and down*.','My robin *flaps* its wings and flies.']) {
        const voice = hand.tell(line);
        await hand.go(a.x,a.y-120,520);
        await Promise.all([voice,hand.go(a.x,a.y-26,820),A.fly(w,a,a.x+165,a.y-72,1)]);
        s.bead();
      }
      s.hold(false); hand.clear();
    }
  };
  // Store strokes, not pointer speed. A second downstroke during a beat
  // waits for it. The snail instead pursues the latest point continuously.
  async function move(api,a,line,goal,feeler=false) {
    const {w,c,pic} = api, ui = LivingScene.gestures(api), bird = A.birds[a.name];
    const word = feeler?'tap':bird?'flap':a.name==='snail'?'slide':'tap';
    const origin = {...a}, beats = bird?3:1;
    const here = ()=>{
      const p = feeler?A.at(a,'feeler'):{x:a.x,y:a.y-58*a.size};
      return w.toPic(p.x,p.y);
    };
    const el = ui.mark(feeler?'feeler':a.name,here,'walker');
    el.dataset.move = feeler?'feeler':a.name;
    const size = Math.max(54,(feeler?74:150)*a.size*w.cam.s);
    el.style.width = size+'px'; el.style.height = size*.85+'px';
    const hint = ui.cue(word,here,()=>w.toPic(goal.x,goal.y),k=>{
      if (bird) { a.flap=k*.72; a.y=origin.y-12*k; }
      else if (feeler) a.tuck=.17*k;
      else if (word==='slide') { a.x=origin.x+18*k; a.slide=origin.slide+k; }
      else a.fold=.6*k;
    },word==='slide'?[0,-76]:[0,Math.min(76,80*a.size*w.cam.s+22)]);
    let hold,queued=0,at=0,dest=a.x,done=false;
    function take() {
      hint.finish(); c.stir();
      if (word==='slide') dest=goal.x;
      else queued=Math.min(beats,queued+1);
    }
    pic.onpointerdown = e=>{
      if (hold || done) return;
      hint.finish(); c.stir();
      if (!bird && word!=='slide' && !el.contains(e.target) && !hint.tag.contains(e.target)) return;
      pic.setPointerCapture(e.pointerId);
      hold={id:e.pointerId,x:e.clientX,y:e.clientY,low:e.clientY,tag:hint.tag.contains(e.target)};
    };
    pic.onpointermove = e=>{
      if (e.pointerId!==hold?.id || done) return;
      c.stir();
      if (Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>7) hold.drag=true;
      if (bird) {
        if (hold.down && e.clientY<hold.low-15) {hold.down=false;hold.low=e.clientY;}
        if (!hold.down && e.clientY>hold.low+16) {take();hold.down=true;}
        hold.low = (hold.down?Math.max:Math.min)(hold.low,e.clientY);
      }
      if (word==='slide' && hold.drag) dest=w.clamp(w.toWorld(e.clientX,e.clientY).x,a.x,goal.x);
    };
    pic.onpointerup = e=>{
      if (e.pointerId!==hold?.id || done) return;
      if (!hold.drag && word==='slide' && !hold.tag && !el.contains(e.target)) {
        const x=w.toWorld(e.clientX,e.clientY).x;
        dest=x>a.x+24?Math.min(goal.x,x):goal.x;
      } else if (!hold.drag || word==='tap') take();
      hold=null;
    };
    pic.onpointercancel = ()=>hold=null;
    hint.tag.onclick = el.onclick = e=>{if (!e.detail) take();};
    c.ready(line,()=>el,null,()=>{take();queued=beats;});
    if (word==='slide') {
      let clock=w.clock,velocity=0;
      await w.until(()=>{
        const dt=w.clock-clock; clock=w.clock;
        velocity=w.mix(velocity,Math.min(110,12+5*(dest-a.x)),1-Math.exp(-dt*9));
        if (dest>a.x) A.glide(a,Math.min(dest,a.x+dt*velocity));
        w.S.trailY=a.y; w.S.silver=a.x-35; return a.x>=goal.x-1;
      });
    } else while (at<beats) {
      await w.until(()=>queued>at);
      at++; if (at===beats) { hint.clear(); c.quiet(); done=true; }
      if (bird) await A.fly(w,a,w.mix(origin.x,goal.x,at/beats),w.mix(origin.y,goal.y,at/beats),1);
      else if (feeler) await A.hide(w,a);
      else if (a.name==='tortoise' || a.name==='cat') await A.walk(w,a,goal.x);
      else await A.leap(w,a,goal.x,goal.y);
    }
    hint.clear(); ui.clear(); await w.wait(.24);
  }
  function arrange(w,cast,positions) {
    const from=cast.map(a=>({...a}));
    return w.tween(1.1,k=>cast.forEach((a,i)=>{
      for (const [j,key] of ['x','y','size'].entries()) a[key]=w.mix(from[i][key],positions[i][j],k);
    }));
  }
  function react(w,a,name) {
    return w.tween(.78,k=>{
      const f=Math.sin(Math.PI*k);
      if (name==='leg') { a.fold=f; a.stretch=.32*f; }
      else if (name==='wing') a.flap=f;
      else a.wiggle=f;
    });
  }
  async function words(api,q,result) {
    const {w}=api, f=LivingScene.field(api);
    const cast = q.day?[animal('duck',-124,66,1.12),animal('rabbit',129,66,1.08)]:
      [animal('robin',-134,74,1.03),animal('snail',119,74,1.12)];
    if (!q.keep) P.start(api,cast);
    const parts = q.keep?w.S.cast:cast;
    const tags={};
    const names=q.keep?['wing','leg','shell']:q.day?['wing','leg']:['wing','shell'];
    for (const [i,name] of names.entries()) {
      const p=A.at(parts[i],name);
      tags[name]={px:p.x,py:p.y,x:(i-1)*196 || (names.length===2?169:1),y:i===1 && q.keep?155:136};
    }
    if (q.day) {
      // Only two words. Either leg belongs to a real animal.
      await f.place(q,result,[['wing',-151,-12,123,87],['leg',-124,59,121,52],['rabbit',116,44,132,71]],{
        words:true,style:'ring',fit:(n,id)=>n===id || n==='leg' && id==='rabbit',
        land:(n,id)=>react(w,id==='rabbit'?cast[1]:cast[0],n)});
    } else {
      w.S.front=()=>{
        names.forEach((n,i)=>{
          const v=Math.sin(Math.PI*(w.S.react[n]||0));
          parts[i][{wing:'flap',leg:'fold',shell:'wiggle'}[n]]=v;
        });
      };
      await f.labels(q,result,tags);
    }
  }
  async function turn(api) {
    const {w,c}=api, robin=nest(api), {S}=w;
    async function go(i,a,x,y,tap) {
      c.write(lines[i]); await move(api,a,lines[i],{x,y},tap); await c.say(lines[i]);
    }
    await go(0,robin,164,-26);
    const frog=animal('frog',-148,98,.01);
    S.cast.push(frog); await arrange(w,[frog],[[-148,98,.83]]);
    await go(1,frog,0,98);
    const snail=animal('snail',-200,168,.01);
    S.cast.push(snail); await arrange(w,[snail],[[-200,168,.83]]);
    await go(2,snail,163,168);
    await go(3,snail,209,150,true);
    await arrange(w,S.cast,[[-202,43,.87],[0,43,.84],[193,43,.89]]);
    c.write(lines[4]);
    await words(api,{ask:lines[4],order:['leg','shell','wing'],keep:true},{wrong:t=>c.say(clues[t.name])});
    await c.say(lines[4]);
  }
  async function chooseAnimal(api,q,result) {
    const {w}=api, f=LivingScene.field(api), name=q.choices[0];
    const a=animal(name,-157,98,name==='heron'?.74:.97);
    const s=P.start(api,[],{pool:name==='frog'||name==='heron'?610:0,branch:name==='robin',berry:q.berry,
      leaf:name==='snail',silver:q.trail?135:null});
    await f.pick(q,result);
    s.cast.push(a);
    if (name==='snail') a.y=124;
    if (name==='robin') a.size=.82;
    if (q.reward) await move(api,a,q.ask,{x: name==='frog'?0:164,y:name==='robin'?-26:98});
    else if (name==='snail') await A.hide(w,a);
    else await react(w,a,'wing');
  }
  async function mend(api,q,result) {
    const {w}=api, f=LivingScene.field(api);
    const names=q.single?['wing']:['wing','leg','shell'];
    const cast=names.map((missing,i)=>({...animal(['robin','frog','snail'][i],q.single?0:(i-1)*202,89,q.single?1.38:.9),missing}));
    P.start(api,cast);
    const rows=cast.map(a=>{const p=A.at(a,a.missing);return [a.missing,p.x,p.y,114,96];});
    await f.place(q,result,rows,{single:q.single,land:async name=>{
      const a=cast[names.indexOf(name)]; delete a.missing; await react(w,a,name);
    }});
  }
  async function parts(api,q,result) {
    const {w}=api, f=LivingScene.field(api), heron=q.choices[0]==='wing', leg=q.choices[0]==='leg';
    const a=animal(heron?'heron':'tortoise',0,151,heron?1.21:2.1);
    P.start(api,[a],{pool:heron?585:0});
    const rows=heron?[['wing',-56,11,124,94],['leg',-12,105,91,87]]:
      [['shell',-32,8,206,113],['leg',78,122,85,59],['back',-142,122,72,60]];
    if (!heron && !leg) await f.place(q,result,rows,{names:['shell'],words:true,style:'ring',keep:true});
    else {
      if (leg) rows[2][0]='leg';
      await f.touch(q,result,rows,'ring');
    }
    if (heron) {
      await arrange(w,[a],[[-155,120,.69]]);
      await move(api,a,q.ask,{x:169,y:24});
    } else if (leg) await A.walk(w,a,70);
    else await react(w,a,'shell');
  }
  async function routes(api,q,result) {
    const {w}=api, f=LivingScene.field(api), s=P.start(api,[],{pool:530});
    const cast = {heron:animal('heron',-167,46,.63),tortoise:animal('tortoise',-201,167,.64),cat:animal('cat',-51,184,.64)};
    await f.place(q,result,[['over',0,-46,480,103],['round',0,165,480,70]],{style:'ring',reuse:true,
      fit:(n,id)=>(n==='heron')===(id==='over'),land:n=>{s.cast.push(cast[n]);}});
    await Promise.all([A.fly(w,cast.heron,188,24,4),A.walk(w,cast.tortoise,44),A.walk(w,cast.cat,212)]);
  }
  async function review(api,q,result) {
    const f=LivingScene.field(api),{w}=api;
    P.start(api,[],{pool:550});
    await f.pick(q,result); q.ask='Hang up the *words*.'; q.tip=clues; f.say(q.ask);
    await words(api,{...q,order:['leg','wing']},result);
    const [duck,rabbit]=w.S.cast;
    await arrange(w,[duck,rabbit],[[-149,63,.77],[-155,158,.74]]);
    await move(api,duck,q.ask,{x:160,y:-35});
    await move(api,rabbit,q.ask,{x:108,y:158});
  }
  const questions=[];
  function go(step,id,play,ask,tip,choices,extra={}) {
    questions.push({id:'move-'+id,step,play,kind:play.name,ask,tip,choices,yes:'Yes!',guided:true,outside:true,...extra});
  }
  go(1,'fly',chooseAnimal,'Who can *fly* to the branch?','Look for wings.',['robin','snail'],{reward:true});
  go(1,'hop',chooseAnimal,'Who can *hop* to the pond?','Look for long back legs.',['frog','snail'],{reward:true});
  go(1,'slide',chooseAnimal,'Who *slides* along the ground?','Look for the one with no legs.',['snail','robin'],{reward:true});
  go(1,'words',words,'Hang up the *words*.',clues,['wing','shell']);
  go(1,'shell',chooseAnimal,'Which one has a *shell*?',clues.shell,['snail','frog']);
  go(2,'berry',chooseAnimal,'The berry is high up. Who can *fly* to it?','Look for wings.',['robin','frog','snail'],{berry:true,reward:true});
  go(2,'trail',chooseAnimal,'Someone left this silver *trail*. Who was it?','Who slides along the ground?',['snail','frog','robin'],{trail:true});
  go(2,'wing',mend,'This paper robin has a *wing* missing. Find it.',{leg:'That is a leg.',shell:'That is a shell.'},['wing','leg','shell'],{single:true});
  go(2,'leg',async function leg(api,q,result){
    const frog=animal('frog',-133,79,1.18);
    P.start(api,[frog,animal('snail',133,79,1.15)]);
    await LivingScene.field(api).place(q,result,[['frog',-133,0,225,164],['snail',133,0,226,164]],{
      names:['leg'],words:true,keep:true,style:'ring',fit:(n,id)=>id==='frog',land:()=>react(api.w,frog,'leg')});
  },'Hang up *leg* on the one that has legs.','The snail slides. It has no legs.',['frog','snail']);
  go(2,'mend',mend,'Give each animal its missing *part*.',clues,['wing','leg','shell']);
  go(3,'heron',parts,'This is a heron. Find its *wing*.',clues.wing,['wing','leg']);
  go(3,'tortoise',parts,'Find the tortoise’s *shell* and hang up its word.','A shell is hard.',['shell','leg']);
  go(3,'feet',parts,'The tortoise has a shell. Does it have *legs* too? Find one.','Look under the shell.',['leg','shell']);
  go(3,'wings',chooseAnimal,'Who has *wings*?',clues.wing,['heron','tortoise','cat']);
  go(3,'ways',routes,'Who flies *over* the pond, and who walks round it?',{heron:'It has wings. It can fly.',cat:'It has no wings. It walks.',tortoise:'It has no wings. It walks.'},['heron','tortoise','cat']);
  go(1,'duck',review,'Who has *wings*?',clues.wing,['duck','rabbit'],{day:true});
  return {outside:true,guided:true,title:'Move like it',show,turn,questions,
    cover:()=>P.scene([{...animal('robin',-21,27,1.03),flap:.8},animal('frog',-153,144,.88),animal('snail',164,151,.9)],{pool:556,branch:true})};
})();
