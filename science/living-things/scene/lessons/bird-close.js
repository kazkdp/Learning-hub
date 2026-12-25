LivingScene.lessons['bird-close'] = (() => {
  const A=LivingScene.animals, T=LivingScene.torch, animal=A.animal;
  const clues={beak:'A beak is a bird’s mouth.',tail:'A tail is at the back.',wing:'Wings are for flapping.'};
  const who='Who is it?', both='Find something they *both* have.';
  const sceneAnimal=name=>animal(name,0,97,name==='hen'?1.09:name==='robin'?1.42:1.65);
  const show={
    parts:2,
    set(api) { T.set(api,[sceneAnimal('robin')]); },
    async act(api,s) {
      const {w}=api, {light}=w.S, hand=LivingScene.field(api).demo(s,light.x,light.y+87);
      await hand.go(light.x,light.y+87); s.hold(true);
      const p=A.at(w.S.cast[0],'beak');
      const move=(x,y)=>{const u=w.toWorld(x,y); light.x=u.x; light.y=u.y-87;};
      await Promise.all([hand.tell('I move my *torch*.'),hand.go(p.x,p.y+87,2400,move)]);
      s.bead(); s.hold(false);
      await hand.tell('I can see a *beak*. It’s a robin!');
      await T.lift(w); s.bead(); hand.clear();
    }
  };
  async function reveal(api,a) {
    const {w}=api;
    await T.lift(w);
    if (a.name==='cat') await A.walk(w,a,127);
    else if (a.name==='duck') {
      await A.walk(w,a,56);
      const x=a.x, y=a.y;
      // The nearer ribbon of water comes up over the feet.
      w.S.front=(ctx,draw)=>{
        ctx.save(); ctx.beginPath(); ctx.rect(-320,99,640,96); ctx.clip();
        draw('pool',0,106,590,{sy:1.06}); ctx.restore();
      };
      await w.tween(2.9,k=>{
        a.x=w.mix(x,485,k); a.y=y+w.part(k,0,.24)*48+Math.sin(5*Math.PI*k)*3;
      });
    } else if (a.name==='rabbit') await A.leap(w,a,103,99);
    else if (a.name==='tortoise') await A.walk(w,a,88);
    else if (A.birds[a.name]) await w.tween(.85,k=>a.flap=Math.sin(k*Math.PI)*.64);
    else await w.wait(.65);
  }
  async function turn(api) {
    const {w,c}=api, f=LivingScene.field(api);
    const cat=sceneAnimal('cat'), duck=sceneAnimal('duck');
    const tail='A *tail* is at the back of an animal.', legs='It has four *legs*.', beak='A *beak* is a bird’s mouth.';
    for (const a of [cat,duck]) {
      const first=a===cat, line=first?tail:beak;
      const light=T.set(api,[a],{wag:first,pool:first?0:590,lift:first?0:1});
      if (!first) await w.tween(.95,k=>light.lift=1-k);
      const torch=T.use(api);
      c.write(line);
      await torch.find(first?'tail':'beak',line);
      await Promise.all([c.say(line),first?w.tween(1.65,k=>light.pose=Math.sin(Math.PI*k)**2):w.wait(.4)]);
      if (first) {
        c.write(legs); await torch.find('leg',legs); await c.say(legs);
        await torch.find('ears',legs);
      }
      const choices=first?['cat','robin','snail']:['duck','cat','snail'];
      await f.say(who);
      await f.pick({ask:who,choices,order:[choices[1],choices[2],choices[0]]},{
        allow:()=>true,assist(){},wrong:()=>c.say(first?legs:beak)});
      torch.clear();
      await Promise.all([f.say(first?'It’s a *cat*!':'It’s a *duck*!'),reveal(api,a)]);
    }
    const line='Beak. Tail.';
    c.write(line);
    const pair=[animal('cat',-126,45,.95),animal('duck',112,45,1.02)];
    const s=LivingScene.places.start(api,pair,{pool:545});
    await w.tween(1,k=>{pair[0].x=w.mix(-464,-126,k);pair[1].x=w.mix(455,112,k);});
    s.front=()=>{
      pair[0].wiggle=Math.sin(Math.PI*(s.react.tail||0));
      pair[1].bite=Math.sin(Math.PI*(s.react.beak||0));
    };
    await f.labels({ask:line,order:['beak','tail']},{wrong:t=>c.say(clues[t.name])},tags(pair[0],pair[1]));
    await c.say(line);
  }
  function tags(tail,beak) {
    const a=A.at(tail,'tail'),b=A.at(beak,'beak');
    const sign=Math.sign(a.x-b.x);
    return {tail:{x:175*sign,y:138,px:a.x,py:a.y},beak:{x:-175*sign,y:138,px:b.x,py:b.y}};
  }
  async function seek(api,q,result) {
    const a=sceneAnimal(q.subject);
    T.set(api,[a],{wag:q.subject==='cat'});
    const torch=T.use(api);
    await torch.find(q.choices[0],q.ask,q.tip,result);
    torch.clear();
    if (q.subject==='cat') await api.w.tween(1,k=>api.w.S.light.pose=Math.sin(Math.PI*k)**2);
    await reveal(api,a);
  }
  async function identify(api,q,result) {
    const a=sceneAnimal(q.choices[0]);
    if (q.only==='tail') a.x=23;
    if (q.only==='beak') Object.assign(a,{size:2.45,x:167,y:343});
    const light=T.set(api,[a],{only:q.only,pool:a.name==='duck'?590:0});
    if (q.only) {
      const p=A.at(a,q.only);
      light.x=p.x; light.y=p.y;
    }
    const torch=T.use(api);
    await LivingScene.field(api).pick(q,result);
    torch.clear();
    if (q.only==='beak') Object.assign(a,sceneAnimal('hen'));
    await reveal(api,a);
  }
  async function shadowWords(api,q,result) {
    const a=sceneAnimal(q.subject), f=LivingScene.field(api);
    a.y=62;
    const p=A.at(a,'tail');
    T.set(api,[a],{x:p.x,y:p.y,fixed:!!q.single});
    if (q.single) {
      await f.place(q,result,[['tail',p.x,p.y,119,80]],{words:true,style:'ring',single:true});
    } else {
      const torch=T.use(api);
      await f.labels(q,result,tags(a,a));
      torch.clear(); api.w.S.threads=0;
      api.pic.querySelectorAll('.label-slot').forEach(el=>el.remove());
    }
    await reveal(api,a);
  }
  function pair(api,names) {
    const cast=names.map((n,i)=>animal(n,i?139:-139,85,n==='heron'||n==='hen'?1:1.12));
    T.set(api,cast,{x:0,y:70,radius:106});
    return cast;
  }
  function spots(cast) { return cast.map(a=>[a.name,a.x,-3,204,187]); }
  async function compare(api,q,result) {
    const cast=pair(api,q.order), torch=T.use(api);
    await LivingScene.field(api).touch(q,result,spots(cast),'ring');
    torch.clear(); await T.lift(api.w);
    if (q.choices[0]==='snail') await A.hide(api.w,cast.find(a=>a.name==='snail'));
    else await api.w.wait(.55);
  }
  async function shared(api,q,result) {
    pair(api,['heron','cat']);
    const f=LivingScene.field(api), torch=T.use(api);
    await f.pick(q,result); torch.clear(); await T.lift(api.w); await api.w.wait(.55);
  }
  async function shadows(api,q,result) {
    const cast=q.choices.map((n,i)=>animal(n,(i-1)*201,62,.85));
    T.set(api,cast,{x:-238,y:72});
    const torch=T.use(api);
    await LivingScene.field(api).place(q,result,cast.map(a=>[a.name,a.x,0,181,149]),{style:'ring',
      land:n=>{
        const a=cast.find(a=>a.name===n);
        const front=api.w.S.front;
        api.w.S.front=(ctx,draw)=>{front(ctx,draw);A.paint(ctx,draw,a);};
      }});
    torch.clear(); await T.lift(api.w); await api.w.wait(.5);
  }
  async function another(api,q,result) {
    const f=LivingScene.field(api), cast=pair(api,q.order);
    for (const name of ['pigeon','squirrel']) {
      if (name==='squirrel') {
        q.ask='Which one has four *legs*?'; q.tip='Look at the shape again.'; f.say(q.ask);
      }
      const torch=T.use(api);
      await f.touch({...q,choices:[name]},result,spots(cast),'ring'); torch.clear();
    }
    q.tip='Look at the other one too.'; q.ask=both; f.say(both);
    const torch=T.use(api);
    await f.pick({...q,choices:['tail','beak','wing'],order:['beak','tail','wing']},result);
    torch.clear(); await T.lift(api.w);
  }
  const questions=[];
  function go(step,id,play,ask,tip,choices,extra={}) {
    questions.push({id:'light-'+id,step,play,kind:play.name,ask,tip,choices,yes:'Yes!',outside:true,guided:true,...extra});
  }
  go(1,'beak',seek,'Find the *beak* with your torch.','A beak is on its face.',['beak'],{subject:'robin'});
  go(1,'tail',seek,'Find the *tail* with your torch.',clues.tail,['tail'],{subject:'cat'});
  go(1,'robin',identify,who,'Look for a beak.',['robin','cat']);
  go(1,'words',shadowWords,'Hang up the words on the robin’s *shadow*.',clues,['beak','tail'],{subject:'robin'});
  go(1,'rabbit',identify,who,'Look at the ears.',['rabbit','duck']);
  go(2,'duck',identify,who,'Look at its wide, flat feet.',['duck','hen','robin']);
  go(2,'shell',compare,'Two shadows, a snail and a frog. Which one has a *shell*?','A shell is hard and round.',['snail','frog']);
  go(2,'mouth',compare,'Two shadows, a hen and a rabbit. Which one has a *beak*?',clues.beak,['hen','rabbit']);
  go(2,'three',shadows,'Give each *shadow* its animal.','Look at the shape again.',['cat','duck','snail']);
  go(2,'lit',shadowWords,'Hang the right word on the *lit* part.',clues,['tail','beak','wing'],{subject:'robin',single:true});
  go(3,'bush',identify,'Only a *tail* shows behind the bush. Who is it?','This tail is long.',['cat','rabbit'],{only:'tail'});
  go(3,'short',identify,'Only a *beak* shows. Who is it?','This beak is short.',['hen','heron'],{only:'beak'});
  go(3,'shell-legs',identify,who,{lizard:'Look for a shell.',snail:'Look for legs.'},['tortoise','lizard','snail']);
  go(3,'both',shared,'Two shadows, a heron and a cat. '+both,'Look at the other one too.',['leg','wing','shell']);
  go(3,'hen',shadowWords,'Hang up the words on the hen’s *shadow*.',clues,['beak','tail'],{subject:'hen'});
  go(1,'wood',another,'Which one has a *beak*?',clues.beak,['pigeon','squirrel'],{day:true});
  return {outside:true,guided:true,title:'Whose shadow?',show,turn,questions,
    cover:w=>T.screen(w,[sceneAnimal('robin')],{x:85,y:-70,r:113})};
})();
