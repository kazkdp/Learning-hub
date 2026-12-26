LivingScene.lessons.mammals=(()=>{
  const A=LivingScene.animals,F=LivingScene.wild,L=LivingScene.glass;
  const parts=(list,keys)=>Object.keys(list).flatMap(n=>keys.split(' ').map(k=>n+'-'+k));
  const prints={};
  const room='barnWall straw cradle quilt hutch hutchDoor stall halfDoor portrait';
  const farm=parts(A.farm,'body head front back tail'),rest=parts(A.mothers,'rest mother young');
  LivingScene.paper.barn={files:LivingScene.year.files('',[room,...farm,...rest].join(' ')),prepare(box){
    for(const key of [...rest,'quilt','cat-mother'])prints[key]=box.art[key];
  }};

  // Cut short overlapping locks from the very same stripes. Their roots
  // stay fixed. Only the tips fold, with a short independent recovery.
  function coat(a,w){
    const im=prints[a.name+'-rest'],scale=200/im.width;
    const locks=[];
    for(let j=0;j<7;j++)for(let i=0;i<27;i++){
      const x=-57+i*5+(j%2)*2.5,y=-64+j*5+Math.sin(i*73)*1.4;
      const path=new Path2D();
      path.moveTo(-4,0);path.quadraticCurveTo(-2,7,5,11);
      path.lineTo(4,7);path.lineTo(8,9);path.quadraticCurveTo(5,6,4,0);
      path.closePath();locks.push({x,y,path,at:-10});
    }
    a.brush=(x,y,dir)=>{
      for(const l of locks){
        const r=Math.hypot(l.x-x,l.y+5-y);
        if(r<20){l.at=w.clock;l.bend=(1-r/20)**.65*dir;}
      }
    };
    a.coat=g=>{
      for(const {x,y,path,at,bend} of locks){
        if(w.clock-at>.64)continue;
        const k=bend*(1-w.part(w.clock-at,0,.64));
        g.save();g.translate(x,y);g.transform(1,0,k*.72,1-.46*Math.abs(k),0,0);
        g.clip(path);g.drawImage(im,-100-x,-im.height*scale-y,200,im.height*scale);
        g.strokeStyle='rgba(103,47,13,'+Math.abs(k)*.48+')';g.lineWidth=.7;g.stroke(path);g.restore();
      }
    };
    a.blink=(g,b,ax,ay)=>{
      if(a.name!=='cat'||!a.chin)return;
      const im=prints['cat-mother'],k=a.chin;
      g.save();g.scale(b/im.width,b/im.width);g.translate(-ax*im.width,-ay*im.height);
      g.beginPath();g.ellipse(197,151,19,19,0,0,Math.PI*2);g.clip();
      g.drawImage(im,150,118,41,25,176,131,41,k*40);
      g.strokeStyle='#572c15';g.lineWidth=3;
      g.beginPath();g.moveTo(181,135+15*k);g.quadraticCurveTo(197,141+25*k,213,142+10*k);g.stroke();g.restore();
    };
  }
  function mother(name,x=0,y=0,size=1){
    return {...A.animal(name,x,y,size),rest:true,chin:0,watch:0};
  }
  function young(g,d,a,t,count=3,settle=1){
    if(!count)return;
    g.save();g.translate(a.x,a.y);g.scale(a.size,a.size);
    for(let i=0;i<count;i++){
      const x=3+(i-(count-1)/2)*36,y=13+3*Math.cos(i*3)+17*(1-settle);
      const sip=Math.sin(t*3.1+i*2)*settle;
      const id=a.name+'-young',im=prints[id],h=38*im.height/im.width;
      // Split at the shoulders. The rump stays on the straw.
      g.save();g.translate(x,y);g.rotate((i-(count-1)/2)*.14);
      g.save();g.beginPath();g.rect(-26,-h*.62,52,h);g.clip();d(id,0,0,38,{ay:1});g.restore();
      g.save();g.translate(0,-h*.56);g.rotate(.043*sip);g.scale(1,1+.06*sip);
      g.beginPath();g.rect(-25,-h,50,h+1);g.clip();d(id,0,h*.56,38,{ay:1});g.restore();g.restore();
    }
    g.restore();
  }
  function milk(g,d,t,k=1,tail=0){
    const cow=A.animal('cow',0,0);cow.wiggle=tail;
    cow.nod=.25*k;A.paint(g,d,cow,t);
    g.save();g.translate(41+32*(1-k),5);g.scale(-1,1);
    const calf=A.animal('calf',0,0,.56);calf.nod=-.26*k+.032*k*Math.sin(t*3);
    A.paint(g,d,calf,t);g.restore();
  }
  function barn(g,d,s,t,W,H){
    const p=s.pan||0,width=Math.max(820,W+10),h=Math.max(360,H/2+72);
    for(let i=-1;i<=3;i++){
      const x=i*width-p*.69;
      if(Math.abs(x)<width)d('barnWall',x,72,width+1,{ay:1,sy:h/((width+1)*429/1213)});
    }
    const floor=Math.max(200,H/2-24);
    for(let i=-1;i<=4;i++){
      const x=i*width-p;
      if(Math.abs(x)<width)d('straw',x,26,width+2,{ay:0,sy:floor/((width+2)*166/1226)});
    }
    s.inside?.(g,d,s,t,W);
    s.overlay?.(g,d,t,s);L.paint(g,d,s.lens,t);
  }
  function basket(g,d,a,t,lift){
    d('cradle',0,73,464,{sy:.87});
    A.paint(g,d,a,t);young(g,d,a,t);
    // A curved fold travels from the lower left corner to the far side.
    const im=prints.quilt;
    for(let i=0;i<36;i++){
      const u=i/36,v=(i+1)/36;
      const edge=u=>-135+310*u+lift*(265*(1-u));
      const top=u=>30-lift*(1-u)**2*91;
      const b=edge(v)-edge(u);
      g.save();g.translate(edge(u),top(u));g.transform(1,(top(v)-top(u))/b,0,1-.49*lift*(1-u),0,0);
      g.drawImage(im,u*im.width,0,im.width/36,im.height,0,0,b+.55,129);g.restore();
    }
  }
  const gap=860;
  function stations(g,d,s,t,W){
    for(let i=0;i<5;i++){
      const x=i*gap-s.pan;if(Math.abs(x)>W/2+360)continue;
      g.save();g.translate(x,0);
      const k=s.open[i];
      if(i===4)s.display?.(g,d,t,s);
      if(!i)basket(g,d,s.cast[0],t,k);
      if(i===1){
        d('hutch',-24,5,410,{sy:.96});
        A.paint(g,d,s.cast[1],t);young(g,d,s.cast[1],t);
        d('hutchDoor',146,17,284,{ax:1,sy:.54,sx:Math.cos(k*1.94)});
      }
      if(i===2){
        d('stall',0,-2,459);
        g.save();g.translate(0,120);g.scale(1.66,1.66);milk(g,d,t,1,.21*Math.sin(t));g.restore();
        d('halfDoor',-200,83,400,{ax:0,sy:.41,sx:Math.cos(k*1.79)});
      }
      if(i===3){
        const f=Math.cos(k*Math.PI);
        d(f>=0?'hutchDoor':'portrait',0,-24,289,{sx:Math.abs(f),sy:f>=0?.655:1});
      }
      g.restore();
    }
  }
  function roomScene(name){
    return LivingScene.places.scene([mother(name,0,76,1.84),mother('rabbit',6,85,1.14)],
      {outside:barn,pan:0,open:[0,0,0,0],inside:stations});
  }
  function setup(api,name){
    const s=LivingScene.places.start(api,[],roomScene(name));
    coat(s.cast[0],api.w);return s;
  }
  function cover(){
    const s=roomScene('cat');s.open[0]=1;s.cast[0].watch=1;return s;
  }
  function brush(a,x,y,dir=1){a.brush((x-a.x)/a.size,(y-a.y)/a.size,dir);}
  function stroke(api,a){
    const {w,c}=api,ui=LivingScene.gestures(api);
    c.write('*stroke*');
    const patch=ui.mark('stroke',()=>w.toPic(12,-10),'walker');
    patch.dataset.pull='coat';
    patch.style.width='55%';patch.style.height='24%';
    let x=-80,held,busy;
    const hint=ui.cue('stroke',()=>w.toPic(x,-14),()=>w.toPic(127,-14),
      k=>{x=-80+k*75;if(k)brush(a,x,-14);},[85,-106]);
    return new Promise(done=>{
      async function finish(tap){
        if(busy)return;
        busy=true;hint.clear();ui.clear();
        await w.tween(tap?1.4:.47,k=>{
          if(tap)brush(a,-87+216*k,-15);
          a.chin=Math.max(a.chin,w.part(k,0,.74));
        });
        await w.wait(.42);done();
      }
      for(const el of [patch,hint.tag]){
        el.onpointerdown=e=>{
          if(held)return;
          hint.finish();c.stir();el.setPointerCapture(e.pointerId);
          const p=w.toWorld(e.clientX,e.clientY);
          held={id:e.pointerId,last:p.x,start:p.x,tag:el===hint.tag};
        };
        el.onpointermove=e=>{
          if(e.pointerId!==held?.id)return;
          c.stir();const p=w.toWorld(e.clientX,e.clientY);
          const dx=p.x-held.last;
          if(!dx)return;
          held.drag||=Math.abs(p.x-held.start)>7;
          if(held.drag){
            for(let i=0;i<Math.abs(dx);i+=6)brush(a,held.last+i*Math.sign(dx)-(held.tag?held.start+80:0),held.tag?-14:p.y,Math.sign(dx));
            a.chin=Math.max(a.chin,w.clamp(Math.abs(p.x-held.start)/116));
          }
          held.last=p.x;
        };
        el.onpointerup=e=>{if(e.pointerId===held?.id)finish(!held.drag);};
        el.onpointercancel=()=>held=null;
        el.onclick=e=>{if(!e.detail)finish(true);};
      }
      c.ready('stroke',()=>patch,null,()=>finish(true));
    }).then(w.live(w.run));
  }
  const show={parts:2,set(api){setup(api,'dog');},async act(api,hand){
    const {w}=api,s=w.S,a=s.cast[0],demo=LivingScene.field(api).demo(hand,-81,-12);
    await demo.go(-81,-12);hand.hold(true);
    await Promise.all([demo.tell('I stroke my dog. Her *fur* is soft.'),
      demo.go(127,-12,1680,(x,y)=>brush(a,w.toWorld(x,y).x,-12))]);
    hand.hold(false);hand.bead();await demo.go(-103,91);hand.hold(true);
    await demo.go(159,11,1260,(x,y)=>{a.watch=s.open[0]=w.clamp((w.toWorld(x,y).x+103)/262);});
    hand.hold(false);s.open[0]=1;
    await demo.tell('Look, her puppies are drinking her *milk*!');hand.bead();demo.clear();
  }};
  async function turn(api){
    const {w,c}=api,s=setup(api,'cat'),a=s.cast[0],f=LivingScene.field(api);
    await stroke(api,a);await f.say('*Fur* keeps an animal warm.');
    const actions=[
      ['lift','quilt',-101,89,146,-13,'The kittens drink their mother’s *milk*.'],
      ['open','hutch',-99,27,211,27,'Baby rabbits drink *milk* too.'],
      ['open','stall',173,99,-264,99,'A *mammal* feeds its babies milk.'],
      ['turn','picture',103,-23,-106,-23,'People are *mammals* too.']
    ];
    for(const [i,[word,name,x,y,u,v,line]] of actions.entries()){
      if(i)await w.tween(1.56,k=>s.pan=(i-1+k)*gap);
      c.write('*'+word+'*');
      await LivingScene.stroke(api,{name,word,line:word,size:116,point:k=>w.toPic(w.mix(x,u,k),w.mix(y,v,k)),
        offset:i===0?[0,77]:[0,-108],set(k){
          s.open[i]=k;
          if(i<2)s.cast[i].watch=k;
          if(!i)a.chin=1-k;
        }});
      await f.say(line);
    }
    const ask='Fur. Mammal.';c.write(ask);
    await names(api,{ask,order:['mammal','fur'],turn:true},{wrong:t=>c.say(clues[t.name])});
    await c.say(ask);
  }
  const {rows:questions,go}=LivingScene.year.questions('barn','milk');
  const clues={fur:'Fur is soft, thin hair.',mammal:'A mammal feeds its babies milk.',feather:'Only birds have feathers.'};
  async function names(api,q,result){
    const {w}=api,s=q.turn?w.S:start(api);
    const list=q.day?['mammal','feather']:q.step===3?['fur','mammal','feather']:['fur','mammal'];
    const rows=F.row(list,-19);
    const a=mother(q.day?'mouse':'dog',0,11,.83);
    const display=(g,d,t)=>{
      F.cards(g,rows);
      for(const [name,x,y] of rows){
        g.save();g.translate(x,y);
        const move=Math.sin((s.react[name]||0)*Math.PI);
        if(name==='fur')F.close(g,d,q.turn?'catFur':q.step===3?'badgerFur':'fur',0,0,61+move*3,t);
        else if(name==='feather')d(q.day?'hen':'pigeon',0,0,q.day?118:163,{rot:move*.08});
        else if(q.step===1&&!q.day||q.day){A.paint(g,d,a,t);young(g,d,a,t);}
        else {g.translate(0,54);g.scale(.77,.77);milk(g,d,t,1,move);}
        g.restore();
      }
    };
    if(q.turn){s.display=display;await w.tween(1.4,k=>s.pan=(3+k)*gap);}
    else s.overlay=display;
    await LivingScene.hang(api,q,result,rows.map(([n,x])=>[n,x,n==='mammal'?9:-12,128]));
  }
  return {title:'Fur and milk',guided:true,outside:'barn',show,cover,turn,questions};
})();
