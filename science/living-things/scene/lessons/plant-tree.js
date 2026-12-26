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
    const help=field.cue(s.asking?'open':({trunk:'open',branch:'lift',leaf:'fold',root:'bend'})[answer]);help.style.left='76%';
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
      root:{x:-243,y:179},leaf:{x:-212,y:-170}};
    return Object.fromEntries(names.map(n=>[n,{...tags[n],px:centres[n][0],py:n==="root"?165:centres[n][1]}]));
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
  const [root,trunk,branch,leaf]=parts,stem='stem';
  const tips={trunk:'The trunk is thick.',branch:clues.branch,root:'The roots are at the bottom.',leaf:clues.leaf};
  const behind='The squirrel is behind the *trunk*. Find it.';
  const along='It is on a *branch*. Find it.';
  async function seekTree(api,q,result){
    const s=tree.start(api,{kind:q.kindOfTree});
    await hide(api.w,true);
    await seekFlap(api,q.order,q.choices[0],q.ask,result);
    if(q.day){
      q.tip=tips.branch;
      await hide(api.w);
      LivingScene.field(api).say(along);
      await seekFlap(api,q.order,branch,along,result);
      await red.run(api.w,s.animal,X,42,.53,.93);
      await red.run(api.w,s.animal,-390,Y,-.55,1.64);
      s.show=0;
      await api.w.tween(.54,k=>s.fold.branch=1-k);
      api.w.look(47,710,524);
      const ask='Lift the *soil*. What is under there? Hang up its word.';
      LivingScene.field(api).say(ask);
      await LivingScene.stroke(api,{name:'soil',line:ask,result,axis:'y',offset:[103,0],size:139,
        point:p=>api.w.toPic(X,190-p*142),set:p=>s.lid=p});
      q.clue=n=>clues[n];
      const order=q.order.map(n=>n===leaf?root:n);
      await LivingScene.field(api).labels({ask,order,single:true},result,{root:{x:125,y:194,px:X,py:170}});
    }
  }
  async function treeWords(api,q,result){
    const s=tree.start(api,{kind:q.kindOfTree});
    if(q.single){
      s.show=1;
      Object.assign(s.animal,{x:X+86,y:-25,scale:.26});
    }
    if(q.order.includes(root)&&!q.single){
      s.lid=1;api.w.look(37,717,526);api.w.moveCam(0,true);
    }
    await LivingScene.field(api).labels(q,result,threads(q.single?[branch]:q.order));
  }
  async function pointTree(api,q,result){
    const s=tree.start(api,{kind:q.kindOfTree});
    const options={stem:[sunX,73,53,82],grass:[272,116,68,57]};
    const rows=q.order.map(n=>[n,...(options[n]||[...centres[n],...size[n]])]);
    await LivingScene.field(api).touch(q,result,rows,'ring');
    if(q.wind)await wind(api,true);
    else {s.react[q.choices[0]]=1;await api.w.wait(1.23);}
  }
  function piece(g,draw,name){
    if(name===root)draw('oak-roots',0,0,210);
    if(name===trunk)draw('oak-trunk',0,0,212);
    if(name===branch)draw('oak-bough0',0,0,210);
    if(name===leaf)draw('oak-leaves0',0,0,207);
    if(name===stem)draw('sunflower-stem',0,0,27,{sy:1.53});
  }
  function cut(api,el,n){
    const print=api.add(el,'plant-piece','canvas');
    print.width=print.height=240;
    const g=print.getContext('2d');g.translate(120,120);piece(g,api.w.stamp(g),n);
  }
  async function buildTree(api,q,result){
    const {w,c}=api,needed=q.single?[branch]:parts;
    const s=tree.start(api,{sunflower:null,oneGap:q.single,hidden:Object.fromEntries(needed.map(n=>[n,true])),lid:1});
    w.look(32,717,509);w.moveCam(0,true);
    const spots=LivingScene.field(api).targets(needed.map(n=>[n,...(n===root?[X,181]:centres[n]),85,82]),'socket').spots;
    for(const el of spots)cut(api,el,el.dataset.part);
    const size=LivingScene.garden(api).sizes(q.order.length);
    const items=q.order.map(n=>{
      const t=c.thing(n,size,size,'',{});cut(api,t.el,n);return t;
    });
    const help=LivingScene.field(api).cue('drag');help.style.left='76%';
    if(!q.single)q.clue=(n,el)=>parts.indexOf(n)>parts.indexOf(el.dataset.part)?
      'That part goes higher up.':'That part goes lower down.';
    await api.match(items,spots,(t,el)=>t.name===el.dataset.part,q.ask,{
      ...result,single:q.single,get misses(){return result.misses;},
      async land(t,el){
        t.el.hidden=el.hidden=true;
        s.hidden[t.name]=false;
        await w.tween(.66,k=>s.fit[t.name]=w.pop(k));
      }
    });
    help.remove();
  }
  go(1,'trunk',seekTree,behind,tips.trunk,[trunk,branch]);
  go(1,'branch',seekTree,along,tips.branch,[branch,root]);
  go(1,'root',seekTree,'It is down by the *roots*. Find it.',tips.root,[root,branch]);
  go(1,'leaf',seekTree,'It is under the *leaves*. Find it.',tips.leaf,[leaf,trunk]);
  go(1,'words',treeWords,'Hang up the *words*.',clues,[trunk,branch]);
  go(2,'three',seekTree,behind,tips.trunk,[trunk,branch,root]);
  go(2,'wind',pointTree,'Here comes the wind. Which one will *stay still*?','Which one is thick and hard?',[trunk,stem,'grass'],{wind:true});
  go(2,'where',treeWords,'Where is the squirrel? Hang up the *word*.',clues,[branch,trunk,root],{single:true});
  go(2,'missing',buildTree,'One part of this tree is *missing*. Find it.',
    {stem:'That is thin and green.',root:'That goes in the ground.'},[branch,stem,root],{single:true});
  go(2,'build',buildTree,'Build the *tree*.','That part goes higher up.',parts);
  const birch={kindOfTree:'birch'};
  go(3,'birch',seekTree,'A new tree. The squirrel is on a *branch*. Find it.',tips.branch,[branch,trunk,leaf],birch);
  go(3,'read',pointTree,'Read the word. Find it on the *tree*.','It says trunk.',[trunk,branch,root],{read:trunk});
  go(3,'which',pointTree,'Which one is a *trunk*?',{stem:'That is a thin, green stem.',branch:'That grows out from the trunk.'},[trunk,branch,stem],birch);
  go(3,'both',pointTree,'What do the tree and the sunflower *both* have?','Look at the sunflower too.',[leaf,trunk,branch]);
  go(3,'all',treeWords,'Hang up all four *words* on the birch.',clues,parts,birch);
  go(1,'apple',seekTree,behind,tips.trunk,[trunk,branch,leaf],{day:true,kindOfTree:'apple'});
  return {title:'Hide and seek in a tree',guided:true,outside:'trees',questions,cover,show,turn};
})();
