LivingScene.lessons['garden-flowers']=(()=>{
  const shop=LivingScene.shop,{names,vase,rim,scene,settle}=shop;
  const [T,D,R]=names;
  const facts=['A *tulip’s* petals make a cup.','A *daffodil* has a trumpet in the middle.',
    'A *rose* has lots of petals and a prickly stem.'];
  const clues={tulip:'A tulip’s petals make a cup.',daffodil:'A daffodil has a trumpet.',rose:'A rose has lots of curly petals.'};
  const free='Now make your own *bunch*.';
  const start=(api,...args)=>LivingScene.places.start(api,[],scene(...args));
  function card(w,text){
    const s=w.S;
    s.card=text.replaceAll('*','').split('|');s.slide=0;
    return w.tween(.64,k=>s.slide=k);
  }
  async function bow(w){
    w.rustle(1350,.45);
    await w.tween(.83,k=>w.S.tie=k);
  }
  const show={parts:2,
    set(api){start(api);},
    async act(api,hand){
      const {w}=api,s=w.S,demo=LivingScene.field(api).demo(hand,0,0);
      await card(w,'one tulip');
      await Promise.all([demo.go(180,-152),demo.tell('My card says one *tulip*.')]);hand.bead();
      const f=s.buckets[0].stock[1];
      await demo.go(f.x,f.y);hand.hold(true);shop.lift(w,f);
      await demo.go(f.x,-112,550,(x,y)=>move(f,w.toWorld(x,y)));
      await Promise.all([demo.tell('I put my *tulip* in the vase.'),
        demo.go(vase,-41,1300,(x,y)=>move(f,w.toWorld(x,y)))]);
      hand.hold(false);await settle(w,f);hand.bead();await bow(w);demo.clear();
    }};
  function move(f,p){
    f.x=p.x;f.y=p.y;f.bx=p.x;f.by=p.y+141;
  }
  function bucketTags(s){
    return Object.fromEntries(s.buckets.map(b=>[b.name,{x:b.x,y:167,px:b.x,py:104}]));
  }
  async function pick(api,q,result,options={}){
    const {w,c}=api,s=w.S,ui=LivingScene.gestures(api);
    const items=(options.full?[]:[...s.buckets.flatMap(b=>b.stock),...s.loose]).map(f=>{
      const el=ui.mark(f.name,()=>w.toPic(f.x,f.y),'bloom');
      el.style.width=el.style.height=Math.max(48,f.width*w.cam.s*.98)+'px';
      el.dataset.item=f.name;
      return {name:f.name,el,f};
    });
    const spots=(options.goals||[['vase',vase,rim+37,130,151]]).map(([id,x,y,width,height])=>{
      const el=ui.mark(id,()=>w.toPic(x,y),'flower-goal');
      el.dataset.part=id;el.style.width=width*w.cam.s+'px';el.style.height=height*w.cam.s+'px';
      return el;
    });
    const help=LivingScene.field(api).cue('drag');
    help.style.left='65%';
    const need=options.need||q.choices.slice(0,1);
    const fit=options.fit||((t,el)=>!need.length||need.includes(t.name));
    const number=name=>s.bunch.filter(a=>a.name===name).length;
    const extra=t=>q.orderCard && q.need.includes(t.name) && !need.includes(t.name);
    let n=0;
    if(options.full)help.remove();
    const picking=items.length?LivingScene.year.carry(api,items,spots,{
      line:q.ask,fit,
      result:{...result,
        allow:(t,el)=>!options.ignore?.(t,el) && (extra(t)||!result.allow||result.allow(t)),
        wrong(t,el){
          if(extra(t))c.say(number(t.name)===2?'The card says two.':'The card says one.');
          else if(result.wrong)result.wrong(t,el);
          else c.say(clues[need[0]]);
        }},
      select:t=>{if(!t.f.held)shop.lift(w,t.f);},
      move:(t,p)=>move(t.f,p),
      async home({f}){
        f.start={...f};
        await w.tween(.55,k=>shop.float(w,f,f.home,k,16));
        f.held=false;if(s.held===f)s.held=null;
      },
      async land(t,el){
        t.el.disabled=true;t.el.hidden=true;
        if(options.land)await options.land(t.f,el.dataset.part);
        else await settle(w,t.f);
        if(options.once && n===0){
          const f=t.f,copy={...f.home,home:f.home};
          f.bucket.stock.push(copy);
          await w.tween(.38,k=>copy.y=w.mix(43,copy.home.y,k));
        }
        if(need.length)need.splice(need.indexOf(t.name),1);
        n++;
      },
      done:()=>options.once?n===1:!need.length
    }):new Promise(()=>{});
    if(options.ribbon){
      const tail=()=>w.toPic(vase+98-56*s.tie,119-14*s.tie);
      const el=ui.mark('ribbon',tail,'walker');el.dataset.pull='ribbon';
      const cue=ui.cue('pull',tail,()=>w.toPic(vase,59),k=>s.tie=k*.16,[-7,55]);
      const tied=new Promise(done=>{
        let held,busy=false;
        async function finish(){
          if(busy || s.held)return;
          busy=true;cue.clear();const from=s.tie;
          await w.tween(.18+.86*(1-from),k=>s.tie=w.mix(from,1,k));done(true);
        }
        for(const b of [el,cue.tag]){
          b.onpointerdown=e=>{
            if(s.held||busy)return;
            cue.finish();c.stir();b.setPointerCapture(e.pointerId);
            held={x:e.clientX,at:s.tie};
          };
          b.onpointermove=e=>{
            if(!held)return;
            c.stir();const dx=held.x-e.clientX;
            if(Math.abs(dx)>5)held.drag=true;
            if(held.drag)s.tie=w.clamp(held.at+dx/(56*w.cam.s));
          };
          b.onpointerup=()=>{if(held&&(!held.drag||s.tie>.94))finish();held=null;};
          b.onpointercancel=()=>held=null;
          b.onclick=e=>{if(!e.detail)finish();};
        }
        if(!items.length)c.ready(q.ask,()=>el,null,finish);
      });
      const end=await Promise.race([picking,tied]).then(w.live(w.run));
      cue.clear();s.finished=!!end;
    }else await picking;
    help.remove();ui.clear();
  }
  async function turn(api){
    const {w,c}=api,s=start(api,names,{}, {door:0,enter:390});
    const field=LivingScene.field(api);
    c.write('*open*');
    const ui=LivingScene.gestures(api),point=()=>w.toPic(-53,-66);
    const el=ui.mark('door',point);
    el.dataset.door='shop';el.style.width='31%';el.style.height='54%';el.style.marginLeft='-10%';
    const cue=ui.cue('open',point,()=>w.toPic(-220,-66),k=>s.door=.18*k,[57,-21]);
    await new Promise(done=>{
      el.onclick=cue.tag.onclick=done;c.ready('open',()=>el,null,done);
    }).then(w.live(w.run));
    cue.clear();ui.clear();
    await w.tween(1.13,k=>s.door=k);
    await Promise.all([field.say('People grow these flowers in *gardens*.'),
      w.tween(1.32,k=>s.enter=390*(1-k))]);
    for(const [i,name] of names.entries()){
      c.write('*'+name+'*');
      await pick(api,{ask:facts[i],choices:[name]},{});
      await field.say(facts[i]);
    }
    const ask='Tulip. Daffodil. Rose.';
    c.write(ask);
    await field.labels({ask,order:[R,T,D]},{wrong:t=>c.say(clues[t.name])},bucketTags(s));
    await c.say(ask);
    await w.tween(.74,k=>{s.lower=s.enter=361*k;s.threads=1-k;
      for(const el of api.pic.querySelectorAll('.label-slot'))el.style.translate='-50% '+(k*240-50)+'%';
    });
    api.pic.querySelectorAll('.label-slot').forEach(el=>el.remove());
    s.bunch=[];
    for(const b of s.buckets)shop.stock(b,shop.colours[b.name].slice(0,3));
    await w.tween(.74,k=>s.enter=s.lower=361*(1-k));
    await field.say(free);
    while(!s.finished){
      if(s.bunch.length)s.tie=0;
      const full=s.bunch.length===5;
      if(full)c.write('*pull*');
      await pick(api,{ask:free,choices:[]},{},{ribbon:s.bunch.length>0,once:true,full});
    }
    await field.say('You made a *bunch* of flowers!');
  }
  function cover(){
    const s=scene();
    s.bunch=s.buckets.map((b,i)=>({...b.stock.pop(),...shop.position(i,3)}));
    s.tie=1;return s;
  }
  const {rows:questions,go}=LivingScene.year.questions('shop','shop');
  const tips={tulip:'Look for petals like a cup.',daffodil:'Look for the trumpet.',rose:'Look for lots of curly petals.'};
  const fresh={tulip:['purple','white'],daffodil:['white','yellow'],rose:['orange','white','pink']};
  const white={tulip:['white'],daffodil:['white'],rose:['white']};
  const palette=(list,tone)=>Object.fromEntries(list.map(n=>[n,[tone]]));
  async function orderFlowers(api,q,result){
    const {w}=api,need=[...q.need];
    const s=start(api,q.order,q.palette);
    if(q.missing)q.clue=()=>clues[need[0]];
    await card(w,q.read||q.lines||q.ask);
    await pick(api,q,result,{need});
    await bow(w);
    if(q.day){
      const ask='Hang up all three *names*.';
      q.clue=n=>clues[n];
      await w.tween(.55,k=>s.slide=1-k);s.card=null;
      for(const b of s.buckets){
        if(!b.stock.length){
          shop.stock(b,white[b.name]);
          await w.tween(.56,k=>b.stock[0].y=w.mix(43,-27,k));
        }
      }
      LivingScene.field(api).say(ask);
      await LivingScene.field(api).labels({...q,ask},result,bucketTags(s));
    }
  }
  async function shopWords(api,q,result) {
    const s=start(api,q.single?[D]:q.order,q.palette);
    await LivingScene.field(api).labels(q,result,bucketTags(s));
  }
  async function trumpet(api,q,result){
    const s=start(api,q.order,q.palette,{noVase:true});
    await LivingScene.field(api).touch(q,result,s.buckets.map(b=>[b.name,b.x,-27,93,94]));
    await api.w.tween(.86,k=>s.buckets.find(b=>b.name===D).stock[0].open=k);
  }
  async function attach(api,q,result){
    const {w}=api;
    const s=start(api,[],{},{noVase:true,door:0});
    const room=s.outside;
    s.outside=(g,draw,s,t)=>{
      room(g,draw,s,t);
      shop.stem(draw,R,141,-42,202,0);
      if(s.attached)shop.bloom(draw,{name:R,colour:'red'},141,-42,97*s.attached);
    };
    const field=LivingScene.field(api),help=field.cue('drag');
    const {spots,clear}=field.targets([[R,141,-42,109,109]],'ring');
    const items=q.order.map(n=>flowerTile(api,n,n===D?'yellow':'red',3,false));
    await api.match(items,spots,(t,el)=>t.name===el.dataset.part,q.ask,{
      ...result,single:true,get misses(){return result.misses;},
      async land(t){t.el.hidden=true;clear();await w.tween(.5,k=>s.attached=w.pop(k));}
    });
    help.remove();
  }
  function flowerTile(api,name,colour,n,long){
    const size=Math.max(54,LivingScene.garden(api).sizes(n));
    const t=api.c.thing(name,size,size,'',{});
    const canvas=api.add(t.el,'plant-piece','canvas');
    canvas.width=canvas.height=240;
    const g=canvas.getContext('2d'),draw=api.w.stamp(g);
    if(long)shop.flower(g,draw,{name,colour,x:120,y:58,bx:120,by:225,width:102},0);
    else shop.bloom(draw,{name,colour},120,120,195);
    t.colour=colour;
    return t;
  }
  function restore(w,b,f) {
    const at=[0,-32,32][b.stock.length];
    f.start={...f};f.held=false;w.S.held=null;
    const goal={x:b.x+at,y:at?-27:-94,bx:b.x+at*.6,by:96,width:61};
    b.stock.push(f);
    return w.tween(.68,k=>shop.float(w,f,goal,k,45));
  }
  async function mixedBucket(api,q,result){
    const s=start(api,q.order,{tulip:['red','red'],rose:['red','red','red']},{noVase:true});
    const from=s.buckets.find(b=>b.name===R),to=s.buckets.find(b=>b.name===T);
    from.stock[1].name=T;from.stock[1].home.name=T;
    for(const a of to.stock){
      Object.assign(a,{x:to.x+(a===to.stock[0]?0:-32),y:a===to.stock[0]?-94:-27,bx:to.x});
      a.home={...a};
    }
    // Picking up a correctly sorted flower is just looking.
    const goals=s.buckets.map(b=>[b.name,b.x,91,106,85]);
    await pick(api,q,result,{goals,ignore:(t,el)=>t.name===T&&(t.f.bucket===to||el.dataset.part===R),
      fit:(t,el)=>t.f.bucket===from&&t.name===T&&el.dataset.part===T,
      land(f){
        from.stock.splice(from.stock.indexOf(f),1);f.bucket=to;
        return restore(api.w,to,f);
      }});
  }
  async function buckets(api,q,result){
    const {w}=api,field=LivingScene.field(api);
    const s=start(api,names,{tulip:[],daffodil:[],rose:[]},{named:true,noVase:true});
    const {spots,clear}=field.targets(s.buckets.map(b=>[b.name,b.x,86,114,108]),'ring');
    const items=q.order.map((n,i)=>flowerTile(api,n,n===T?'purple':n===R && q.order.indexOf(R)!==i?'orange':'white',4,true));
    const help=field.cue('drag');
    await api.match(items,spots,(t,el)=>t.name===el.dataset.part,q.ask,{
      ...result,reuse:true,get misses(){return result.misses;},
      async land(t){
        const b=s.buckets.find(a=>a.name===t.name);
        t.el.hidden=true;
        await restore(w,b,{name:t.name,colour:t.colour,x:b.x,y:33,bx:b.x,by:112,width:54});
      }
    });
    clear();help.remove();
  }
  function order(step,id,ask,tip,choices,need,palette,extra={}){
    go(step,id,orderFlowers,ask,tip,choices,{need,palette,orderCard:true,...extra});
  }
  order(1,'tulip','One *tulip*, please.',tips[T],[T,R],[T],palette([T,R],'red'));
  order(1,'daffodil','One *daffodil*, please.',tips[D],[D,T],[D],palette([D,T],'yellow'));
  order(1,'rose','One *rose*, please.',tips[R],[R,T],[R],palette([R,T],'pink'));
  go(1,'names',shopWords,'Hang up the *names*.',clues,[T,R]);
  go(1,'lost',shopWords,'This bucket has lost its *name*. Hang it up.','A tulip has no trumpet.',[D,T],{single:true});
  order(2,'pair','A *tulip* and a *rose*, please.',clues[T],[T,D,R],[T,R],undefined,{missing:true,lines:'A tulip and a rose,|please.'});
  order(2,'two','Two *daffodils*, please.',tips[D],[D,T,R],[D,D]);
  go(2,'trumpet',trumpet,'Which one has a *trumpet*?','Look in the middle of the flower.',[D,T,R],{palette:palette(names,'yellow')});
  go(2,'prickly',attach,'Which flower goes on this *prickly stem*?','That one has a smooth stem.',[R,T,D]);
  go(2,'mixed',mixedBucket,'One flower is in the *wrong bucket*. Put it right.','That is a rose. It is in the right place.',[T,R]);
  order(3,'purple','One *tulip*, please.',tips[T],[T,R,D],[T],{...white,tulip:['purple']});
  order(3,'read','Read the *card*. Which flower is it?','It says rose.',[R,T,D],[R],fresh,{card:true,read:R});
  order(3,'three','Two *roses* and a *daffodil*, please.',clues[R],[R,T,D],[R,R,D],fresh,{missing:true,lines:'Two roses and a|daffodil, please.'});
  go(3,'sort',buckets,'Put the flowers in their *buckets*.',clues,[T,R,R,D]);
  go(3,'all',shopWords,'Hang up all three *names*.',clues,names,{palette:fresh});
  order(1,'white','A *rose* and a *daffodil*, please.',clues[R],[R,T,D],[R,D],white,{day:true,missing:true,lines:'A rose and a daffodil,|please.'});
  return {title:'A bunch of flowers',outside:'shop',guided:true,show,turn,cover,questions};
})();
