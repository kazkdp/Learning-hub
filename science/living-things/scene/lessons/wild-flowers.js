LivingScene.lessons['wild-flowers'] = (() => {
  const {scene} = LivingScene.press, lawn=LivingScene.lawn;
  const names=['daisy','dandelion','buttercup'];
  const facts=['A *daisy* has white petals and a yellow middle.',
    'A *dandelion* has lots of thin yellow petals.','A *buttercup* has five shiny yellow petals.'];
  const clues={daisy:'A daisy has white petals.',dandelion:'A dandelion has lots of thin petals.',
    buttercup:'A buttercup has five shiny petals.'};
  async function settle(w,f){
    const {x,y}=f;
    await w.tween(.54,k=>{
      f.x=w.mix(x,f.page,k);f.y=w.mix(y,99,k)-18*Math.sin(Math.PI*k);
    });
    f.laid=true;f.held=false;w.rustle();
    await w.tween(.68,k=>f.joined=k);
    if(f.name==='buttercup')await w.tween(.95,k=>f.glint=k);
  }
  const show={parts:2,set(api){LivingScene.places.start(api,[],scene(['poppy']));},
    async act(api,hand){
      const {w}=api,f=w.S.flowers[0],demo=LivingScene.field(api).demo(hand,0,100);
      await demo.go(0,100);await demo.tell('This *petal* is big and red.');
      hand.bead();await demo.go(f.x,f.y);hand.hold(true);f.held=true;
      await Promise.all([demo.tell('It is from the *poppy*!'),
        demo.go(0,99,1200,(x,y)=>Object.assign(f,w.toWorld(x,y)))]);
      hand.hold(false);hand.bead();await settle(w,f);demo.clear();
    }};
  function flowerTags(api){
    // Reserve the same margin in the tray and on the thread as the lettering grows.
    api.w.S.nameTag={w:Math.min(154,Math.max(136,Math.ceil(innerWidth*.12))),h:58};
  }
  async function turn(api) {
    const {w,c}=api,{flowers}=LivingScene.places.start(api,[],scene(names));
    const ui=LivingScene.gestures(api),field=LivingScene.field(api);
    const pages=flowers.map(f=>{
      const el=ui.mark(f.name,()=>w.toPic(f.page,99),'repair');
      el.dataset.part=f.name;el.style.width='26%';el.style.height='32%';
      return el;
    });
    const items=flowers.map(f=>{
      const el=ui.mark(f.name,()=>w.toPic(f.x,f.y),'walker');
      el.dataset.item=f.name;el.style.width='17%';el.style.height='25%';
      return {name:f.name,f,el};
    });
    c.write('*drag*');
    const hint=field.cue('drag');
    await LivingScene.year.carry(api,items,pages,{
      line:'drag',fit:(t,el)=>t.name===el.dataset.part,
      select({f}){f.held=true;},move({f},p){Object.assign(f,p);},
      async home({f}){
        const {x,y}=f;
        await w.tween(.48,k=>{f.x=w.mix(x,f.home,k);f.y=w.mix(y,-100,k);});
        f.held=false;
      },
      async land({f,el}){
        el.disabled=true;ui.remove(el);
        await settle(w,f);await field.say(facts[names.indexOf(f.name)]);
      },done:()=>flowers.every(f=>f.laid)
    });
    hint.remove();ui.clear();w.look(130,620,315);
    const line='Daisy. Dandelion. Buttercup.';
    c.write(line);flowerTags(api);
    await LivingScene.field(api).labels({ask:line,order:[names[2],names[0],names[1]]},
      {wrong:t=>c.say(clues[t.name])},Object.fromEntries(names.map((n,i)=>
        [n,{x:(i-1)*182,y:220,px:(i-1)*182,py:143}])));
    await c.say(line);
  }
  function cover(){return scene(names);}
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
  function side(g,draw,n,x,y,width){
    draw('tuft2',x+4,y+75,56,{ay:.93});
    g.save();g.translate(x,y);
    g.strokeStyle='#729344';g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-9,37,5,72);g.stroke();
    const count={daisy:7,buttercup:2,dandelion:15}[n];
    for(let i=-count;i<=count;i++){
      draw(n+'-petal',0,10,width*({daisy:.15,buttercup:.42,dandelion:.091}[n]),{ay:1,rot:i/count*(n==='daisy'?1.45:1.02)});
    }
    for(let i=-2;i<=2;i++)draw('poppy-sepal',0,23,17,{ay:1,rot:i*.41});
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
    if(s.sample==='petal')draw('buttercup-petal',0,-118,70,{rot:.62});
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
        draw(name+'-petal',x,-105,name==='buttercup'?53:12);
        placed.filter(n=>n===name).forEach((n,i)=>draw(n+'Head',x+(i?61:-61),-10,86));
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
