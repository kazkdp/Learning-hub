LivingScene.lessons['wild-flowers'] = (() => {
  const {x,floor,knob,scene} = LivingScene.press, lawn=LivingScene.lawn;
  const names=['daisy','dandelion','buttercup'], beds=[42,184,-16];
  const facts=['A *daisy* has white petals and a yellow middle.',
    'A *dandelion* has lots of thin yellow petals.','A *buttercup* has five shiny yellow petals.'];
  const clues={daisy:'A daisy has white petals.',dandelion:'A dandelion has lots of thin petals.',
    buttercup:'A buttercup has five shiny petals.'};
  const lay='Lay it in the *press*.';
  function start(api,name) {
    const s=LivingScene.places.start(api,[],scene(name,beds[0]));
    s.parted=0;
    s.walker={step:dt=>lawn.spring(s.grass,dt,s.finger?.x,s.finger?.y,s.parted)};
    return s;
  }
  async function reveal(w) {
    const s=w.S, f=s.f;
    s.finger=null;w.rustle();
    await w.tween(.86,(k,t)=>{
      s.parted=.87*k; f.y=6-57*w.pop(t); f.nod=Math.sin(t*10)*.25*(1-t);
      f.glint=t;
    });
    w.look(79,636,420);
  }
  async function brush(api,line) {
    const {w,c,pic}=api,s=w.S,ui=LivingScene.gestures(api);
    const point=dx=>w.toPic(s.f.x+dx,-16);
    const tuft=ui.mark('grass',()=>point(0),'walker');
    tuft.dataset.brush='grass';tuft.style.cssText+=';width:36%;height:34%';
    const hint=ui.cue('brush',()=>point((s.finger?.x??s.f.x)-s.f.x),()=>point(120),
      k=>s.finger=k?{x:s.f.x+k*40,y:-22}:null,[0,-94]);
    await new Promise(done=>{
      let held,busy;
      async function finish(auto) {
        if(busy)return;
        busy=true;hint.clear();ui.clear();
        if(auto) await w.tween(.62,k=>s.finger={x:s.f.x-65+130*k,y:-10});
        await reveal(w);done();
      }
      for(const el of [tuft,hint.tag]){
        el.onpointerdown=e=>{
          hint.finish();c.stir();el.setPointerCapture(e.pointerId);
          held={x:e.clientX,y:e.clientY};s.finger=w.toWorld(e.clientX,e.clientY);
        };
        el.onpointermove=e=>{
          if(!held)return;
          c.stir();s.finger=w.toWorld(e.clientX,e.clientY);
          held.moved ||= Math.hypot(e.clientX-held.x,e.clientY-held.y)>17;
        };
        el.onpointerup=()=>{if(held)finish(!held.moved);held=null;};
        el.onpointercancel=()=>{s.finger=held=null;};
        el.onclick=e=>{if(!e.detail)finish(true);};
      }
      c.ready(line,()=>tuft,null,()=>finish(true));
    }).then(w.live(w.run));
  }
  async function lower(w) {
    const s=w.S,f=s.f,from={...f};
    f.held=true;
    await w.tween(.67,k=>{
      f.x=w.mix(from.x,x,k); f.y=w.mix(from.y,floor,k)-35*Math.sin(k*Math.PI);
      f.lay=k; s.parted=.87*(1-k);
    });
    f.held=false;w.look(153,636,420);w.rustle(450);
  }
  async function drag(api) {
    const {w}=api,s=w.S,f=s.f,ui=LivingScene.gestures(api);
    const here=()=>w.toPic(f.x,f.y),origin={...f},there=()=>w.toPic(x,floor);
    const el=ui.mark(f.name,here,'walker'),bed=ui.mark('press',there,'repair');
    el.dataset.item=f.name;el.style.width=el.style.height='20cqh';
    bed.dataset.part='press';bed.style.width='29%';bed.style.height='19%';
    const cue=ui.cue('drag',here,there,k=>{f.x=origin.x-19*k;f.y=origin.y+21*k;},[0,-69]);
    await LivingScene.year.carry(api,[{name:f.name,el}],[bed],{
      line:lay,cue,select(){f.held=true;},
      move(t,p){Object.assign(f,p);},fit:()=>true,
      land(){cue.clear();ui.clear();return lower(w);},done:()=>true,
      async home(){
        const a={...f};await w.tween(.45,k=>{f.x=w.mix(a.x,origin.x,k);f.y=w.mix(a.y,origin.y,k);});
        f.held=false;
      }
    });
  }
  function screw(s,p,turns) {
    s.turn=turns*p;s.depth=p;
    // The leading edge catches the petals first. Their new thickness is
    // permanent even if the child backs the screw out.
    s.f.flat=Math.max(s.f.flat||0,Math.min(1,Math.max(0,(p-.45)/.55)));
  }
  async function tighten(api,turns,line) {
    const {w,c}=api,ui=LivingScene.gestures(api),s=w.S;
    const here=()=>w.toPic(x,knob(s.depth)),handle=ui.mark('screw',here,'walker');
    handle.dataset.turn='screw';handle.style.width='22%';handle.style.height='17%';
    const cue=ui.cue('turn',here,()=>w.toPic(x+55,knob(s.depth)+38),k=>screw(s,k*.14,turns),[116,0]);
    cue.tag.querySelector('i').outerHTML='<strong>↻</strong>';
    await new Promise(done=>{
      let h,busy=false;
      async function finish(){
        if(busy)return;
        busy=true;cue.clear();c.quiet();
        const start=s.depth;w.rustle(420,.55);
        await w.tween(.12+(1-start)*turns*1.15,k=>screw(s,w.mix(start,1,k),turns));
        ui.clear();done();
      }
      for(const el of [cue.tag,handle]){
        el.onpointerdown=e=>{
          if(busy || h)return;
          cue.finish();c.stir();el.setPointerCapture(e.pointerId);
          const p=c.inPage(here());
          h={x:p.x,y:p.y,down:e.clientX,start:s.depth,a:Math.atan2(e.clientY-p.y,e.clientX-p.x),
            slide:el===cue.tag||Math.hypot(e.clientX-p.x,e.clientY-p.y)<16};
        };
        el.onpointermove=e=>{
          if(!h)return;
          c.stir();
          const a=Math.atan2(e.clientY-h.y,e.clientX-h.x),d=a-h.a;
          const p=h.slide?h.start+(e.clientX-h.down)/(120*w.cam.s*turns):
            s.depth+Math.atan2(Math.sin(d),Math.cos(d))/(w.TAU*turns);
          h.a=a;
          h.drag ||= Math.abs(p-h.start)>.008;
          if(h.drag)screw(s,w.clamp(p),turns);
        };
        el.onpointerup=()=>{if(h && (!h.drag||s.depth>=.999))finish();h=null;};
        el.onpointercancel=()=>{h=null;};
        el.onclick=e=>{if(!e.detail)finish();};
      }
      c.ready(line,()=>handle,null,finish);
    }).then(w.live(w.run));
  }
  async function release(w) {
    const s=w.S,f=s.f,turn=s.turn;
    w.note(170);await w.wait(.38);
    await w.tween(.94,k=>screw(s,1-k,turn));
    await w.tween(1.22,k=>{
      f.x=w.mix(x,13+s.pages.length*109,k);f.y=floor-26*Math.sin(k*Math.PI);
      f.width=w.mix(88,72,k);f.lay=1-k;
    });
    s.pages.push(f);s.f=null;w.rustle();
  }
  const show={parts:2,set(api){start(api,'poppy');},
    async act(api,hand) {
      const {w}=api,s=w.S,demo=LivingScene.field(api).demo(hand,0,0);
      await demo.go(-10,-28);
      hand.hold(true);
      await Promise.all([demo.tell('I find a *poppy* in the grass.'),
        demo.go(135,-28,1050,(x,y)=>s.finger=w.toWorld(x,y)).then(()=>reveal(w))]);
      hand.bead();await demo.go(s.f.x,s.f.y);s.f.held=true;
      await Promise.all([demo.tell('I press it flat for my *flower book*.'),
        demo.go(x,floor,1220,(x,y)=>Object.assign(s.f,w.toWorld(x,y))).then(()=>lower(w))]);
      await demo.go(x,knob(0));
      await Promise.all([demo.go(x,knob(1),1500),w.tween(1.5,k=>screw(s,k,1))]);
      hand.hold(false);hand.bead();await release(w);demo.clear();
    }};
  function flowerTags(api){
    // Reserve the same margin in the tray and on the thread as the lettering grows.
    api.w.S.nameTag={w:Math.min(154,Math.max(136,Math.ceil(innerWidth*.12))),h:58};
  }
  async function turn(api) {
    const {w,c}=api,s=start(api,names[0]);
    for(const [i,name] of names.entries()){
      if(i){
        w.look(0,636,420);
        const old=s.grass,grass=lawn.patch(beds[i],53,1.32);
        s.grass=grass;s.f={name,x:beds[i],y:6,width:88};
        await w.tween(1.12,k=>{
          const offset=(i===1?1:-1)*540*(1-k);
          grass.forEach((a,j)=>a.x=beds[i]+a.side*(j<2?42:19)*1.32+offset);
          s.f.x=beds[i]+offset;
          s.back=old;
          old.forEach((a,j)=>a.x=beds[i-1]+a.side*(j<2?42:19)*1.32-(i===1?1:-1)*540*k);
        });
        s.back=null;
      }
      c.write('*brush*');await brush(api,facts[i]);await LivingScene.field(api).say(facts[i]);
      c.write(lay);if(!i)c.say(lay);
      await drag(api);
      c.write('*turn*');await tighten(api,i?1:2,lay);
      await release(w);
      await LivingScene.field(api).say('Your *'+name+'* is in your book.');
    }
    w.look(254,399,272);await w.tween(1.32,k=>s.shift=122*k);
    const line='Daisy. Dandelion. Buttercup.';
    c.write(line);flowerTags(api);
    await LivingScene.field(api).labels({ask:line,order:[names[2],names[0],names[1]]},
      {wrong:t=>c.say(clues[t.name])},Object.fromEntries(names.map((n,i)=>
        [n,{x:(i-1)*109,y:326,px:(i-1)*109,py:254}])));
    await c.say(line);
  }
  function cover() {
    const s=scene('daisy',50);s.y=89;s.f.y=-47;
    s.grass.forEach(a=>a.angle=.92*a.side);
    s.pages=[{name:'poppy',x:13,y:223,width:72,flat:1}];return s;
  }
  const {rows:questions,go}=LivingScene.year.questions('press','press');
  const tips={daisy:'Look for white petals.',dandelion:'Look for lots of thin yellow petals.',buttercup:'Look for five shiny petals.'};
  function guide(api,q,result) {
    const {add,pic,w}=api;
    const book=add(pic,'flower-guide',q.step===1?'div':'button');
    for(const id of names){
      const page=add(book,'','span');
      page.innerHTML='<img alt="" src="'+w.ART[id+'Head']+'">'+id;
    }
    if(q.step===1 || q.progress?.book)book.classList.add('open');
    if(q.step!==1){
      book.setAttribute('aria-label','My flower book');
      LivingScene.field(api).cue('open',book);
      book.onclick=()=>{
        if(book.classList.toggle('open')){
          w.rustle();q.progress={...q.progress,book:true};result.assist();
        }
      };
    }
    return book;
  }
  // Oblique blooms keep the same painted petals. Fold the rear half up
  // behind the centre and the front rim down over the calyx.
  function side(g,draw,n,x,y,width) {
    draw('tuft2',x+4,y+75,68,{ay:.93,sy:.53});
    g.save();g.translate(x,y);
    g.strokeStyle='#729344';g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-9,37,5,72);g.stroke();
    for(let i=-2;i<=2;i++)draw('poppy-sepal',0,23,17,{ay:1,rot:i*.41});
    for(const d of [-1,1]){
      g.save();g.beginPath();g.rect(-width,-1,2*width,d*width);g.clip();
      draw(n+'Head',0,0,width,{sy:d<0?(n==='buttercup'?.82:.64):.29});
      g.restore();
    }
    if(n==='daisy') {
      g.save();g.beginPath();g.ellipse(0,-5,width*.156,width*.08,0,0,Math.PI*2);g.clip();
      draw('daisyHead',0,-4,width,{sy:.58});g.restore();
    }
    g.restore();
  }
  function rooted(g,draw,a,dy,time) {
    // Only the bloom lifts. The stalk flexes down to a fixed point in the turf.
    const {x,y,width,name}=a;
    const foot=x-18,base=y+width*.79;
    g.save();
    g.beginPath();g.moveTo(x,dy);g.quadraticCurveTo(foot-9,dy+width*.48,foot,base);
    g.strokeStyle='#627933';g.lineWidth=width*.058;g.stroke();
    g.strokeStyle='#91a744';g.lineWidth=width*.027;g.stroke();
    g.restore();
    draw('tuft2',foot,base+4,width*.48,{ay:1,sy:.55});
    draw(name+'Head',x,dy,width,{rot:.06*Math.sin(time+x)});
  }
  function practice(g,draw,s,time) {
    lawn.ground(draw,-151);
    lawn.border(draw,s.edge);
    for(const a of s.row){
      const {x,y,name,width}=a;
      const lift=Math.sin((s.react[name]||0)*Math.PI)*13+(a.found||0)*14;
      const dy=y-lift+Math.sin(time*1.4+x)*1.5;
      if(s.side)side(g,draw,name,x,dy,width);
      else if(s.whole || a.closed) draw(name+(a.closed?'Closed':''),x,dy,width*.83,{rot:.028*Math.sin(time+x)});
      else rooted(g,draw,a,dy,time);
      if(s.bee && name==='dandelion')draw('bee',x+22,dy-24,51,{rot:.24});
    }
    if(s.sample==='closed')draw('daisyClosed',0,-117,74);
    if(s.sample==='petal'){
      g.save();g.translate(0,-82);g.rotate(.62);
      g.beginPath();g.moveTo(0,6);g.bezierCurveTo(-39,-21,-41,-74,0,-74);g.bezierCurveTo(42,-74,36,-20,0,6);g.clip();
      draw('buttercupHead',0,16,149);g.restore();
    }
  }
  function field(api,q,result){
    const list=q.single?[q.choices[0]]:q.order, many=list.length>3;
    const row=list.map((name,i)=>({name,
      x:many?(i<4?i-1.5:i-5)*145:(i-(list.length-1)/2)*187,
      y:many?(i<4?-109:21):q.sample?20:q.tags&&!q.whole&&!q.closed?-66:q.tags?-47:-24,
      width:many?105:q.whole?136:128,closed:q.closed}));
    LivingScene.places.start(api,[],{outside:practice,row,edge:q.edge,side:q.side,whole:q.whole,bee:q.bee,sample:q.sample});
    guide(api,q,result);
    return row;
  }
  async function findWild(api,q,result) {
    const {w}=api,row=[...field(api,q,result)],f=LivingScene.field(api);
    const choices=row.map(a=>[a.name,a.x,a.y,a.width,a.width]);
    for(let i=0;i<(q.count||1);i++){
      const {spots,clear}=f.targets(choices),help=f.cue('tap');
      if(q.sample)help.style.left="15%";
      const items=spots.map((el,i)=>{
        const t={el,name:el.dataset.part};el.dataset.item=t.name;
        el.onclick=()=>t.tap();t.flower=row[i];return t;
      });
      const t=await api.choose(items,q,result);
      clear();help.remove();
      const at=row.indexOf(t.flower);
      row.splice(at,1);choices.splice(at,1);
      await w.tween(.42,k=>t.flower.found=k);
    }
  }
  async function wildWords(api,q,result) {
    const row=field(api,q,result);flowerTags(api);
    const tags=Object.fromEntries(row.map(a=>[a.name,{x:a.x,y:74,px:a.x,py:a.y+43}]));
    await LivingScene.field(api).labels(q,result,tags);
  }
  async function sortPages(api,q,result) {
    const placed=[],xs={dandelion:-146,buttercup:146};
    LivingScene.places.start(api,[],{outside(g,draw){
      lawn.ground(draw,-163);
      for(const [name,x] of Object.entries(xs)){
        draw('book',x,-49,291);
        draw(name+'Head',x,-105,63);
        placed.filter(n=>n===name).forEach((n,i)=>draw(n+'Head',x+(i?61:-61),-10,86,{sy:.67}));
      }
    }});
    guide(api,q,result);
    const f=LivingScene.field(api),help=f.cue('drag');
    const {spots,clear}=f.targets(Object.entries(xs).map(([n,x])=>[n,x,-10,244,90]),'ring');
    const items=q.order.map(name=>api.c.thing(name,83,83,'<img alt="" src="'+api.w.ART[name+'Head']+'">',{}));
    await api.match(items,spots,(t,el)=>t.name===el.dataset.part,q.ask,{
      ...result,reuse:true,get misses(){return result.misses;},land(t){placed.push(t.name);}
    });
    clear();help.remove();
  }
  async function pathWalk(api,q,result) {
    for(const name of ['buttercup','dandelion']){
      const ask='Find the *'+name+'*.';
      q.tip=tips[name];if(name==='dandelion')LivingScene.field(api).say(ask);
      await findWild(api,{...q,ask,choices:[name]},result);
      api.pic.querySelector('.flower-guide').remove();
    }
    const ask='Hang up its *name*.';
    q.tip=clues;LivingScene.field(api).say(ask);
    await wildWords(api,{...q,ask,choices:['daisy'],side:false,single:true,closed:true,tags:true},result);
  }
  const [D,L,B]=names;
  for(const [i,name] of names.entries())
    go(1,name,findWild,'Find the *'+name+'*.',tips[name],[name,[L,D,L][i]]);
  go(1,'names',wildWords,'Hang up the *names*.',clues,[D,B],{tags:true});
  go(1,'bee',wildWords,'A *bee* is on this flower. Hang up its name.','A buttercup has only five petals.',[L,B],{tags:true,bee:true,single:true});
  go(2,'three',findWild,'Find the *buttercup*.',tips[B],[B,L,D]);
  go(2,'petal',findWild,'One *petal* fell off. Which flower is it from?',{[L]:'Its petals are thin.',[D]:'Its petals are white.'},[B,L,D],{sample:'petal'});
  go(2,'five',findWild,'Which flower has *five petals*?','Count the petals.',[B,D,L]);
  go(2,'all',wildWords,'Hang up all three *names*.',clues,names,{tags:true});
  go(2,'pages',sortPages,'Put each flower on its *page*.',{[L]:'Its petals are thin.',[B]:'It has five shiny petals.'},[L,B,L,B]);
  go(3,'wall',findWild,'Find the *dandelion* by the wall.',tips[L],[L,B,D],{side:true,edge:'wall'});
  go(3,'read',findWild,'Read the word. Which *flower* is it?','It says daisy.',[D,B,L],{read:D});
  go(3,'night',findWild,'This flower has *closed* for the night. Which one is it?','Look for a bit of white.',names,{sample:'closed'});
  go(3,'seven',findWild,'Find all three *buttercups*.',tips[B],[B,L,D,B,D,L,B],{count:3});
  go(3,'plants',wildWords,'Hang up all three *names*.',clues,names,{whole:true,edge:'wall',tags:true});
  go(1,'path',pathWalk,'Find the *buttercup*.',tips[B],[B,L,D],{day:true,edge:'path',side:true});
  return {title:'My flower book',outside:'press',guided:true,show,turn,cover,questions};
})();
