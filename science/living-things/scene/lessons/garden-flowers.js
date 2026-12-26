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
    help.style.left='4%';
    const need=options.need||q.choices.slice(0,1);
    const fit=options.fit||((t,el)=>!need.length||need.includes(t.name));
    const number=name=>s.bunch.filter(a=>a.name===name).length;
    const extra=t=>q.orderCard && q.need.includes(t.name) && !need.includes(t.name);
    let n=0;
    if(options.full)help.remove();
    const picking=items.length?LivingScene.year.carry(api,items,spots,{
      line:q.ask,fit,
      result:{...result,
        allow:t=>extra(t)||!result.allow||result.allow(t),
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
        t.el.disabled=true;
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
  return {title:'A bunch of flowers',outside:'shop',guided:true,show,turn,cover,questions};
})();
