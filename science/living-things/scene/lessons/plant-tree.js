LivingScene.lessons['plant-tree']=(()=>{
  const tree=LivingScene.trees,red=LivingScene.squirrel;
  const {centres,holes,X,Y,parts,sunX}=tree;
  function cover(w){
    const s=tree.scene(w,{show:1});
    Object.assign(s.animal,{x:X+89,y:-26,scale:.31});
    return s;
  }
  const facts={trunk:'A *trunk* is a tree’s thick stem.',branch:'*Branches* grow out from the trunk.',
    leaf:'*Leaves* grow on the branches.',root:'The *roots* hold the tree in the ground.'};
  const clues={trunk:'The trunk is the tree’s thick stem.',branch:'Branches grow out from the trunk.',
    root:'The roots are in the ground.',leaf:'Leaves are flat and green.'};
  const windLine='The thick *trunk* stays still.';
  const places=['trunk','branch','leaf','root'];
  const size={trunk:[72,92],branch:[99,52],leaf:[125,95],root:[160,53]};
  function call(w){
    w.note(1280,0,.12,.024);w.note(1190,.14,.15,.026);
  }
  async function hide(w,first=false){
    const s=w.S,a=s.animal;
    if(first){
      Object.assign(a,{x:-395,y:133,scale:.23,face:-1,angle:0});s.show=1;
      await red.run(w,a,X-70,Y,-.64,1.33);
    }
    // Every route goes behind the same fork. Nothing travels from the fork
    // to the answer in sight of the child.
    const climb=a.y>43;
    if(climb){
      a.face=-1;
      await red.run(w,a,X-28,a.y,0,.43);
    }
    await Promise.all([
      red.run(w,a,X,-42,climb?.42:.33,1.03),
      w.tween(1.21,k=>{s.shake=Math.sin(k*Math.PI);s.cover=w.part(k,.53,.9);})
    ]);
    s.show=s.cover=0;
    a.acorn=false;
    if(!first){
      const open=places.find(n=>s.fold[n]);
      if(open)await w.tween(.44,k=>s.fold[open]=1-k);
    }
    call(w);
  }
  async function pop(w,name){
    const s=w.S,a=s.animal,[x,y]=holes[name];
    s.at=name;s.show=.001;
    Object.assign(a,{x,y:y+96,angle:name==='branch'?-.68:0,face:name==='leaf'?-1:1,
      scale:name==='branch'?.225:.255,acorn:name==='leaf'||name==='root'});
    w.rustle(1250,.22);
    await w.tween(.86,(k,t)=>{
      s.show=k;a.y=y+96*(1-w.pop(t));a.flick=.34*Math.sin(t*8);
    });
    a.flick=0;
    if(name==='root'){
      await w.tween(.82,k=>{a.reach=k;a.angle=-k*.54;a.y=y+17*k;});
      for(let i=0;i<7;i++)w.crumb(x-32,y+2,i*20-60,-65-i*11,y+8);
      a.acorn=false;
      await w.tween(.56,k=>{a.reach=1-k;a.angle=-(1-k)*.54;a.y=y+17*(1-k);});
    }
  }
  async function fold(w,name,from=0){
    w.rustle(600,.42);
    await w.tween(.12+.52*(1-from),k=>w.S.fold[name]=w.mix(from,1,k));
  }
  const show={parts:2,set(api){tree.start(api);},
    async act(api,hand){
      const {w}=api,demo=LivingScene.field(api).demo(hand,0,0);
      await Promise.all([demo.tell('I look behind the *trunk*.'),demo.go(...centres.trunk)]);
      hand.hold(true);
      await Promise.all([demo.go(X-100,52,680),fold(w,'trunk')]);
      hand.bead();hand.hold(false);
      await Promise.all([demo.tell('I found my *squirrel*!'),pop(w,'trunk')]);
      hand.bead();await hand.wait(600);demo.clear();
    }};
  async function seekFlap(api,names,answer,line,result){
    const {w,c}=api,s=w.S,field=LivingScene.field(api);
    const {spots,clear}=field.targets(names.map(n=>[n,...centres[n],...size[n]]),'ring');
    const help=field.cue('open');help.style.left='76%';
    let held,busy=false,waiting=true;
    if(!s.asking)s.at=answer;
    if(!s.asking)w.wait(5).then(async()=>{
      if(!waiting)return;
      await w.tween(1.25,k=>{if(waiting)s.hintTail=Math.sin(Math.PI*k);});s.hintTail=0;
    });
    await new Promise(done=>{
      const goal=spots[names.indexOf(answer)];
      const arm=()=>c.ready(line,()=>goal,null,()=>open(goal,true),result?.noteHelp);
      async function open(el,shown=false){
        if(busy)return;
        const name=el.dataset.part,t={name,el};
        if(!shown && result && !result.allow(t)){s.fold[name]=0;return;}
        c.quiet();busy=true;waiting=false;s.hintTail=0;
        await fold(w,name,s.fold[name]);
        if(name!==answer){
          result?.wrong(t,el);
          await w.wait(.32);await w.tween(.53,k=>s.fold[name]=1-k);
          busy=false;arm();
          if(result?.misses>=2)goal.classList.add('scene-glow');
          if(result?.misses>=4)open(goal,true);
          return;
        }
        if(shown)result?.assist();
        help.remove();clear();await pop(w,name);done();
      }
      for(const el of spots){
        const name=el.dataset.part;
        el.onpointerdown=e=>{
          if(busy||held)return;
          c.stir();el.setPointerCapture(e.pointerId);
          held={x:e.clientX,y:e.clientY,id:e.pointerId};
        };
        el.onpointermove=e=>{
          if(held?.id!==e.pointerId)return;
          c.stir();
          const dx=e.clientX-held.x,dy=e.clientY-held.y;
          s.fold[name]=w.clamp(Math.hypot(dx,dy)/(77*w.cam.s));
        };
        el.onpointercancel=()=>{held=null;s.fold[name]=0;};
        el.onpointerup=e=>{if(held?.id===e.pointerId){held=null;open(el);}};
        el.onclick=e=>{if(!e.detail)open(el);};
      }
      arm();
    }).then(w.live(w.run));
  }
  async function wind(api,auto){
    const {w}=api,s=w.S;
    const blow=k=>{
      s.cloud=k;s.wind=w.part(k,.04,.54)*(1-w.part(k,.69,1));
    };
    await w.tween(.59,k=>s.cloud=-.43*(1-k));
    w.rustle(500,.97,.06);
    if(auto)await w.tween(2.6,blow);
    else await LivingScene.stroke(api,{name:'cloud',line:windLine,set:blow,
      point:k=>w.toPic(247-472*k,-142),offset:[0,61],size:104});
    await w.tween(.83,k=>{s.cloud=1+.56*k;s.wind=-.14*Math.sin(k*7)*(1-k);});
    s.cloud=null;
  }
  function threads(names){
    const tags={trunk:{x:-218,y:53},branch:{x:100,y:37},
      root:{x:86,y:152},leaf:{x:170,y:-118}};
    return Object.fromEntries(names.map(n=>[n,{...tags[n],px:centres[n][0],py:centres[n][1]}]));
  }
  async function comparePlants(api){
    const {w,c}=api,s=w.S,field=LivingScene.field(api);
    const line='A tree is a *plant* too.';
    for(const [name,x,y,b,h] of [['oak',X,-16,320,282],['sunflower',sunX,11,114,236]]){
      c.write('*tap*');
      const {spots,clear}=field.targets([[name,x,y,b,h]],'ring');
      const help=field.cue('tap');help.style.left='76%';
      await new Promise(done=>{spots[0].onclick=done;c.ready(line,()=>spots[0],null,done);}).then(w.live(w.run));
      clear();help.remove();w.rustle(1300,.25);
    }
    w.look(49,693,515);
    await w.tween(1.24,k=>s.lid=k);
    await field.say(line);
    for(const name of ['root','leaf']){s.react[name]=1;await w.wait(1.43);}
  }
  async function turn(api){
    const {w,c,pic}=api,s=tree.start(api),field=LivingScene.field(api);
    for(const [i,n] of places.entries()){
      await hide(w,!i);
      c.write('*'+['open','lift','fold','bend'][i]+'*');
      await seekFlap(api,places,n,facts[n]);
      await field.say(facts[n]);
    }
    await red.run(w,s.animal,-390,Y,-.61,1.5);s.show=0;
    await w.tween(.45,k=>s.fold.root=1-k);
    c.write('*pull*');await wind(api,false);await field.say(windLine);
    const ask='Trunk. Branch.';
    c.write(ask);
    await field.labels({ask,order:['branch','trunk']},{wrong:t=>c.say(clues[t.name])},threads(['trunk','branch']));
    await c.say(ask);
    await w.tween(.53,k=>{
      s.threads=1-k;
      for(const el of pic.querySelectorAll('.label-slot'))el.style.scale=1-k;
    });
    pic.querySelectorAll('.label-slot').forEach(el=>el.remove());
    await comparePlants(api);
  }
  const {rows:questions,go}=LivingScene.year.questions('trees','hide');
  return {title:'Hide and seek in a tree',guided:true,outside:'trees',questions,cover,show,turn};
})();
