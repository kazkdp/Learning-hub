LivingScene.lessons['tree-names']=(()=>{
  const {names,species,files,prepare,fork}=LivingScene.wood;
  const [oak,holly,chestnut]=names;
  const colours=['#a02c30','#234e90','#49721d','#682474'], moulds={};
  LivingScene.paper.rubbing={files:{...files,...LivingScene.year.files('case openCase conker acorn autumnLeaf',
    'tabletop leafPaper pegline crayon0 crayon1 crayon2 crayon3 brownChestnut brownBirch')},
    prepare(box){
      prepare(box);
      for(const n of [...names,'apple'])moulds[n]=relief(box,n);
    }};
  // Emboss once. A bright ridge above its neighbours is a vein, and a
  // difference in opacity across the neighbourhood is a cut edge.
  function relief({art,sheet,seeded},n){
    const c=art['pressed-'+n],g=c.getContext('2d'),data=g.getImageData(0,0,400,400).data;
    const weight=new Uint8ClampedArray(160000),samples=[],rand=seeded(482);
    for(let y=4;y<396;y++){
      const streak=rand()*.22;
      for(let x=4;x<396;x++){
        const j=y*400+x,i=j*4;
        let min=255,max=0,mean=0;
        for(const d of [-6400,6400,16,-16,4812,-4812,-4788,4788]){
          min=Math.min(min,data[i+d+3]);max=Math.max(max,data[i+d+3]);mean+=data[i+d+1]/8;
        }
        const inside=data[i+3]>155;
        if(inside && !(x%10 || y%10))samples.push([x,y]);
        const edge=(max-min)*.83,vein=inside?Math.max(0,data[i+1]-mean-6)*5:0;
        const grain=rand()+streak+.35*rand();
        weight[j]=(inside?68:10)+Math.max(edge,vein);
        weight[j]*=grain<.49?.04:grain;
      }
    }
    const wax=colours.map(colour=>{
      const a=sheet(400,400),ctx=a.getContext('2d');
      ctx.fillStyle=colour;ctx.fillRect(0,0,400,400);
      const pixels=ctx.getImageData(0,0,400,400);
      weight.forEach((v,i)=>pixels.data[4*i+3]=v);ctx.putImageData(pixels,0,0);
      return a;
    });
    return {wax,samples};
  }
  function paper(w,name){
    const page=w.sheet(400,400),g=page.getContext('2d'),{wax,samples}=moulds[name];
    const patterns=wax.map(c=>g.createPattern(c,'no-repeat'));
    const left=new Set(samples);
    g.lineWidth=86;g.lineCap='round';
    // Clip a continuous capsule, including the space between sparse events.
    // Coverage uses a small set of interior points, never a canvas readback.
    function stroke(a,b,index){
      g.strokeStyle=patterns[index];g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();
      const dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy||1;
      for(const p of left){
        const x=p[0]-a[0],y=p[1]-a[1],k=w.clamp((x*dx+y*dy)/len);
        if((x-dx*k)**2+(y-dy*k)**2<43**2)left.delete(p);
      }
    }
    return {page,name,stroke,left,ready:()=>left.size<samples.length*.09};
  }
  const peg=i=>[(i-1)*186,i===1?-106:-117];
  const crayons=i=>[-281+i*45,65+(i%2)*13];
  function sheet(g,draw,p,x,y,size){
    draw('leafPaper',x,y,size);
    const d=size*.87;g.drawImage(p.page,x-d/2,y-d/2,d,d);
  }
  function wood(draw,slide){
    LivingScene.lawn.ground(draw,86-132*slide);
    for(const side of [-1,1]){
      draw('chestnutFrame',side*304,41,616,{ay:1,sx:side});
      draw('tuft2',side*290,44,90,{ay:1});
    }
  }
  function picture(g,draw,s,t){
    wood(draw,0);s.behind?.(draw,t);
    draw('tabletop',0,-66,900,{ay:0,sy:1.17});
    const {p,lift,tip,drop}=s;
    if(s.practice)s.practice(g,draw,s,t);
    if(s.gallery || p || s.prints.length){
      for(const [i,print] of s.prints.entries()){
        if(!print)continue;const [x,y]=peg(i);sheet(g,draw,print,x,y,118);
      }
    }
    const size=118*.87;
    for(const i of s.matched||[]){
      const [x,y]=peg(i);
      draw('pressed-'+names[i],x,y,size);
      if(i===1&&s.shine)draw('star',x-18+36*s.shine,y-22,23*Math.sin(Math.PI*s.shine));
    }
    if(s.carry){
      const {name,x,y,width}=s.carry;
      draw('pressed-'+name,x,y,width);
    }
    if(s.branch){
      const i=s.index,x=peg(i)[0]+(i===2?-90:82),y=65-350*(1-s.branch);
      fork(draw,names[i],x-65,y,112);
      if(i===0)draw('acorn',x+7,y-70,47,{ay:0,rot:.56*Math.sin(drop*11)*(1-drop)});
      if(i===1)draw('berries',x+7,y-68,61,{ay:0});
      if(i===2){
        // Pivot the whole outer case away from the nut.
        draw('openCase',x+7,y-37,61);
        draw('case',x+7,y-70,74,{ay:0,rot:-1.48*s.split});
      }
    }
    if(p){
      const [x,y]=peg(0);
      draw('pressed-'+p.name,0,70,208);
      sheet(g,draw,p,x*lift,70+(y-70)*lift-32*Math.sin(Math.PI*lift),256-138*lift);
      if(!lift){
        for(let i=0;i<4;i++){
          if(i===s.colour && tip)continue;
          const [u,v]=crayons(i);
          draw('crayon'+i,u,v-(i===s.colour?28:0),28,{rot:.13});
        }
        if(tip)draw('crayon'+s.colour,...tip,26,{ay:0,rot:-2.41});
      }
    }
    if(s.gallery||p||s.prints.length)draw('pegline',0,-190,683);
    if(s.gallery&&!s.asking)names.forEach((n,i)=>fork(draw,n,peg(i)[0]-55,362-133*s.rise,119,(s.react[n]||0)*.2*Math.sin(19*t)));
  }
  const scene=props=>LivingScene.places.scene([],{outside:picture,wide:680,span:442,prints:[],colour:1,lift:0,react:{},...props});
  const start=(api,props)=>LivingScene.places.start(api,[],scene(props));
  function cover(w){
    const p=paper(w,oak);
    for(let y=32;y<348;y+=73)p.stroke([13,y],[386,y+24],1);
    return scene({p,tip:[49,129]});
  }
  const local=([x,y])=>[200+x/.557,200+(y-70)/.557];
  function mark(s,a,b){s.p.stroke(local(a),local(b),s.colour);s.tip=b;}
  const show={parts:2,set(api){start(api,{p:paper(api.w,'apple')});},
    async act(api,hand){
      const s=api.w.S,h=LivingScene.field(api).demo(hand,0,0);
      await Promise.all([h.go(...crayons(1)),h.tell('I rub my crayon over the *paper*.')]);
      hand.hold(true);
      let from=[-95,-25];
      await h.go(...from,550);
      for(let i=0;i<6;i++){
        const to=[i%2?-96:96,-5+34*i];
        await h.go(...to,500,(x,y)=>{
          const p=api.w.toWorld(x,y),b=[p.x,p.y];mark(s,from,b);from=b;
        });
        if(i===2)hand.bead();
      }
      hand.hold(false);s.tip=null;await h.tell('Look, I can see a *leaf*!');hand.bead();h.clear();
    }};
  async function rub(api){
    const {w,c}=api,s=w.S,ui=LivingScene.gestures(api);
    const surface=ui.mark('paper',()=>w.toPic(0,70),'rub-paper');
    surface.dataset.brush='paper';
    const hint=ui.cue('rub',()=>w.toPic(...(s.tip||[-72,60])),()=>w.toPic(100,60),
      k=>s.tip=k?[-72+119*k,60-19*k]:null,[0,78]);
    const tools=colours.map((_,i)=>{
      const el=ui.mark('crayon '+(i+1),()=>w.toPic(...crayons(i)),'wax');
      el.onclick=()=>{if(!busy&&!held){hint.finish();c.stir();s.colour=i;w.rustle();}};
      return el;
    });
    const tap=LivingScene.field(api).cue('tap');tap.style.left='11%';tap.style.top='26%';
    w.frame.layout=()=>{
      ui.layout();surface.style.width=surface.style.height=254*w.cam.s+'px';
      tools.forEach(el=>{el.style.width=44*w.cam.s+'px';el.style.height=192*w.cam.s+'px';});
    };
    let busy,held;
    const point=e=>{
      const {x,y}=w.toWorld(e.clientX,e.clientY);return [w.clamp(x,-120,120),w.clamp(y,-50,190)];
    };
    await new Promise(done=>{
      function check(){
        busy=false;s.tip=null;
        if(!s.p.ready())return;
        busy=true;tap.remove();hint.clear();ui.clear();w.frame.layout=null;done();
      }
      async function strip(all=false){
        if(busy||held)return;
        hint.finish();busy=true;c.stir();
        do{
          const y=(s.p.left.values().next().value[1]-166)*.557+70;
          let a=[-110,y];w.rustle(900,.44,.035);
          await w.tween(.5,k=>{const b=[220*k-110,y];mark(s,a,b);a=b;});
        }while(all&&!s.p.ready());
        check();
      }
      for(const el of [surface,hint.tag,...tools]){
        el.onpointerdown=e=>{
          if(busy||held)return;
          hint.finish();c.stir();el.setPointerCapture(e.pointerId);
          if(tools.includes(el))s.colour=tools.indexOf(el);
          held={id:e.pointerId,a:point(e),x:e.clientX,y:e.clientY,tool:tools.includes(el)};
        };
        el.onpointermove=e=>{
          if(held?.id!==e.pointerId)return;
          if(!held.drag&&Math.hypot(held.x-e.clientX,held.y-e.clientY)<4)return;
          c.stir();held.drag=true;
          const b=point(e);mark(s,held.a,b);held.a=b;
        };
        el.onpointerup=el.onpointercancel=e=>{
          if(held?.id!==e.pointerId)return;
          const {drag,tool}=held;held=null;
          if(drag)check();else if(!tool&&e.type==='pointerup')strip();
        };
        if(!tools.includes(el))el.onclick=e=>{if(!e.detail)strip();};
      }
      c.ready('Rub the paper.',()=>surface,null,()=>strip(true));
    }).then(w.live(w.run));
  }
  const facts=['An *oak* leaf has a wavy edge.','A *holly* leaf is shiny and prickly.','A *horse chestnut* leaf looks like a big hand.'];
  const fruit=['Acorns grow on the *oak*.','Red berries grow on the *holly*.','Conkers grow on the *horse chestnut*.'];
  const tips={oak:facts[0].replaceAll('*',''),holly:'A holly leaf is prickly.',[chestnut]:'It looks like a big hand.'};
  function rubbing(w,name,half=false){
    const p=paper(w,name);
    for(let y=37;y<(half?190:400);y+=72)p.stroke([0,y],[400,y],1);
    return p;
  }
  async function take(api,i){
    const {w}=api,s=w.S,field=LivingScene.field(api),name=names[i];
    const [x,y]=peg(i);
    const {spots,clear}=field.targets([...names.map((n,j)=>[n,...peg(j),126,119]),
      [name,0,70,194,201]],'ring');
    const leaf=spots.pop();leaf.classList.remove('ring');
    leaf.dataset.item=name;delete leaf.dataset.part;
    const cue=field.cue('drag');cue.style.top='43%';
    async function glide(x,y,width){
      const a={...s.carry};
      await w.tween(.5,k=>{
        s.carry.x=w.mix(a.x,x,k);s.carry.y=w.mix(a.y,y,k);s.carry.width=w.mix(a.width,width,k);
      });
    }
    await LivingScene.year.carry(api,[{name,el:leaf}],spots,{
      line:'drag',fit:(t,el)=>t.name===el.dataset.part,
      move:(_,p)=>Object.assign(s.carry,p),home:()=>glide(0,70,208),
      async land(){await glide(x,y,118*.87);s.matched.push(i);s.carry=null;},
      done:()=>true
    });
    clear();cue.remove();
  }
  async function turn(api){
    const {w,c}=api,field=LivingScene.field(api);
    const s=start(api,{p:paper(w,oak),prints:[null,rubbing(w,holly),rubbing(w,chestnut)],matched:[]});
    c.write('*rub*');await rub(api);
    await Promise.all([field.say(facts[0]),w.tween(.96,k=>s.lift=k)]);
    s.prints[0]=s.p;s.p=null;
    for(const [i,name] of names.entries()){
      s.carry={name,x:0,y:70,width:208};
      if(i)await w.tween(.72,k=>s.carry.x=471*(1-k));
      c.write('*drag*');await take(api,i);
      Object.assign(s,{index:i,drop:0,split:0});
      if(i)await Promise.all([field.say(facts[i]),w.tween(.94,k=>{if(i===1)s.shine=k;})]);
      await w.tween(.88,k=>s.branch=k);
      await Promise.all([field.say(fruit[i]),w.tween(1.35,k=>s.drop=s.split=k)]);
      await w.tween(.73,k=>s.branch=1-k);
    }
    s.gallery=true;await w.tween(.7,k=>s.rise=k);
    const ask='Oak. Holly. Horse chestnut.';c.write(ask);
    await LivingScene.hang(api,{ask,order:[holly,chestnut,oak]},{wrong:t=>c.say(tips[t.name])},
      names.map((n,i)=>[n,peg(i)[0],peg(i)[1]+45,23]));
    await c.say(ask);
  }
  const {rows:questions,go}=LivingScene.year.questions('rubbing','rub');
  const centres=list=>list.map((_,i)=>(i-(list.length-1)/2)*Math.min(223,636/list.length));
  function branches(draw,list,s,t){
    list.forEach((n,i)=>{
      const x=centres(list)[i];
      draw('frontFork',x-81,15,126,{ax:.08,ay:1,sy:1.18});
      fork(draw,n,x-66,-50,125,.018*Math.sin(t+i)+(s.react[n]||0)*.16*Math.sin(22*t));
      if(s.returned?.has(n))draw('pressed-'+n,x,-103,83,{ay:.97,ax:species[n].foot,rot:-1.27});
    });
  }
  async function rubWords(api,q,result){
    const list=q.choices,s=start(api,{gallery:!q.branches});
    if(q.branches)s.behind=(draw,t)=>branches(draw,list,s,t);
    else list.forEach((n,i)=>{
      const p=paper(api.w,n);
      for(let x=37;x<400;x+=76)p.stroke([x,0],[x,400],i);
      s.prints[i===1&&list.length===2?2:i]=p;
    });
    await LivingScene.hang(api,q,result,list.map((n,i)=>[n,q.branches?centres(list)[i]:peg(i===1&&list.length===2?2:i)[0],-58,55]));
  }
  async function findLeaf(api,q,result){
    const {w}=api,s=start(api),field=LivingScene.field(api),list=q.order;
    const xs=centres(list),width=list.length===2?203:list.length===3?178:141;
    if(q.rubbing)s.prints[1]=rubbing(w,q.choices[0],q.half);
    if(q.from)s.behind=(draw,t)=>branches(draw,list,s,t);
    s.practice=(g,draw,s,t)=>{
      if(q.from){draw('pressed-'+chestnut,0,72,202,{rot:Math.PI});return;}
      if(q.feature){draw('pressed-holly',0,68,265);return;}
      list.forEach((n,i)=>{
        const leaf=n==='small'?oak:n;
        const key=q.brown?species[leaf].brown:'pressed-'+leaf;
        draw(key,xs[i],76,(n==='small'?.56:1)*width*(s.found===n?1.09:1),
          {sy:q.brown?({oak:185/216,[chestnut]:420/422,birch:297/433})[n]:1,rot:(s.react[n]||0)*.14*Math.sin(19*t)});
      });
    };
    const areas={prickles:[58,30,53,59],colour:[-14,76,54,55],stalk:[0,175,53,47]};
    const choices=list.map((n,i)=>[n,...(q.feature?areas[n]:[xs[i],q.from?-122:76,width-8,q.from?128:width+10])]);
    const first=await field.touch(q.both?{...q,accept:n=>n==='small'}:q,result,choices,'ring');
    s.react[first]=1;
    if(q.both){
      s.found=first;
      await field.touch({...q,choices:[first===oak?'small':oak]},result,choices.filter(([n])=>n!==first),'ring');
      s.react[oak]=s.react.small=1;
    }
    await w.wait(.73);
  }
  async function returnLeaves(api,q,result){
    const {w}=api,s=start(api,{returned:new Set()}),field=LivingScene.field(api);
    const list=[chestnut,oak,holly],xs=centres(list);
    if(!q.day)s.behind=(draw,t)=>branches(draw,list,s,t);
    const items=q.order.map((name,i)=>({name,x:xs[i],y:127,home:xs[i]}));
    const dest=n=>({x:xs[list.indexOf(n)],y:q.day?12:-115});
    s.practice=(g,draw,s)=>{
      if(q.day)list.forEach((n,i)=>draw('pressed-'+n,xs[i],13,141));
      for(const item of items){
        const {name,x,y}=item;
        if(!q.day&&s.returned.has(name))continue;
        draw(q.day?species[name].fruit:'pressed-'+name,x,y,q.day?(name===oak?54:68):133);
      }
    };
    const {spots,clear}=field.targets([...list.map(n=>[n,dest(n).x,dest(n).y,154,132]),
      ...items.map(t=>[t.name,t.x,t.y,135,q.day?91:135])],'ring');
    items.forEach((t,i)=>{
      t.el=spots[3+i];t.el.dataset.item=t.name;delete t.el.dataset.part;
    });
    const help=field.cue('drag');help.style.top='43%';
    async function glide(t,b){
      const {x,y}=t;await w.tween(.44,k=>{t.x=w.mix(x,b.x,k);t.y=w.mix(y,b.y,k);});
    }
    await LivingScene.year.carry(api,items,spots.slice(0,3),{line:q.ask,result,
      move:(t,p)=>Object.assign(t,p),home:t=>glide(t,{x:t.home,y:127}),
      fit:(t,el)=>t.name===el.dataset.part,
      async land(t,el){
        const b=dest(t.name);if(q.day)b.y+=50;
        await glide(t,b);s.returned.add(t.name);s.react[t.name]=1;
        t.el.disabled=t.el.hidden=el.hidden=true;
      },done:()=>s.returned.size===3});
    clear();help.remove();
    if(q.day){
      q.tip=tips;const ask='Hang up all three *names*.';field.say(ask);
      await LivingScene.hang(api,{...q,ask},result,list.map((n,i)=>[n,xs[i],83,158]));
    }
  }
  const wavy='Look for a wavy edge.',prickles='Look for prickles.',hand='Look for a shape like a hand.';
  const which='Look at this *rubbing*. Which leaf is it?',all='Hang up all three *names*.';
  go(1,'oak',findLeaf,'Find the *oak* leaf.',wavy,[oak,holly]);
  go(1,'holly',findLeaf,'Find the *holly* leaf.',prickles,[holly,chestnut]);
  go(1,'hand',findLeaf,'Find the *horse chestnut* leaf.',hand,[chestnut,oak]);
  go(1,'which',findLeaf,which,prickles,[holly,oak],{rubbing:true});
  go(1,'pair',rubWords,'Hang up the *names*.',tips,[oak,chestnut]);
  go(2,'print',findLeaf,which,wavy,names,{rubbing:true});
  go(2,'half',findLeaf,'Only a *bit* shows. Which leaf is it?','Look for long parts, like fingers.',[chestnut,oak,holly],{rubbing:true,half:true});
  go(2,'return',returnLeaves,'Take each *leaf* back to its tree.',tips,names);
  go(2,'why',findLeaf,'What shows us this is *holly*?','An oak leaf has that too.',['prickles','colour','stalk'],{feature:true});
  go(2,'names',rubWords,all,tips,names);
  go(3,'brown',findLeaf,'These leaves fell down. Find the *oak* leaf.',wavy,[oak,chestnut,'birch'],{brown:true});
  go(3,'read',findLeaf,'Read the *word*. Which leaf is it?','It says oak.',names,{read:oak});
  go(3,'both',findLeaf,'Find *both* oak leaves.',wavy,[oak,'small',holly,chestnut],{both:true});
  go(3,'from',findLeaf,'Which *tree* did this leaf fall from?','Look for leaves like a hand.',[chestnut,oak,holly],{from:true});
  go(3,'branches',rubWords,all,tips,names,{branches:true});
  go(1,'fruit',returnLeaves,'Take each one to the *leaf* it grows with.',
    Object.fromEntries(names.map((n,i)=>[n,fruit[i].replaceAll('*','')])),names,{day:true});
  return {title:'Leaf rubbing',outside:'rubbing',guided:true,show,turn,questions,cover};
})();
