LivingScene.lessons['food-parts']=(()=>{
  const L=LivingScene,F=L.wild,Y=L.year;
  const parts=['root','leaf','seed','fruit'],picnic=['carrot','salad','peas','tomato'];
  const next=['parsnip','cabbage','seeds','pepper'];
  const files=Y.files('carrot lettuce pea tomato tomatoInside',
    'gingham pickets diagram vine peaVine tops butterhead salad shell podLid radish parsnip parsnipOpen beetroot beetrootOpen cabbage pepper pepperOpen cucumber cucumberOpen spinach broad tabletop');
  Object.assign(files,{sunflowerSeed:'reception/sunflowerSeed.webp',bank:'scene/bank.svg'});
  const aspect={};
  L.paper.picnic={files,prepare({sheet,cutout,art,paper,seeded}){
    for(const n in files)aspect[n]=art[n].width/art[n].height;
    const c=sheet(390,490),g=c.getContext('2d',{willReadFrequently:true});
    for(const part of parts){
      g.clearRect(0,0,390,490);g.drawImage(art.diagram,0,0,390,490);
      const im=g.getImageData(0,0,390,490),p=im.data;
      for(let i=0;i<p.length;i+=4){
        const y=i/1560,x=i/4%390;
        const zone=y>307?(x>161&&x<231&&y<429&&p[i]>174?'seed':'root'):
          x>212&&p[i]>p[i+1]*1.45?'fruit':'leaf';
        if(zone!==part)p[i]=p[i+1]=p[i+2]=145+(p[i]+p[i+1])/5;
      }
      g.putImageData(im,0,0);cutout('part-'+part,c,220);
    }
    // A single unbroken cut edge across the bed, with a looser layer on top.
    const bed=sheet(2000,760),b=bed.getContext('2d'),random=seeded(38);
    for(const [y,col] of [[29,'#77442e'],[18,'#93573a'],[8,'#af7046']]){
      b.beginPath();b.moveTo(0,y===29?760:y+18);
      for(let x=0;x<=2000;x+=4)b.lineTo(x,y+random()*7+4*Math.sin(x/43));
      b.lineTo(2000,y===29?760:y+18);b.fillStyle=paper(col,art.grain,.16);b.fill();
    }
    for(let i=0;i<1800;i++){
      b.fillStyle=i%2?'#47231544':'#ffd59c44';b.beginPath();
      b.ellipse(random()*2000,23+random()*733,1+random()*7,1+random()*3,random()*3,0,7);b.fill();
    }
    cutout('bed',bed,2000);
  }};
  function food(d,n,x,y,b,k=0,rot=0){
    if(n==='seeds'||n==='peas'){
      const count=n==='peas'?5:3;
      for(let i=0;i<count;i++)d(count===5?'pea':'sunflowerSeed',x+b*(i-(count-1)/2)/count,y+b*(i%2-.5)*.13,b/count*.94,{rot:i*.67});
      return;
    }
    // Turn the whole specimen over to its painted interior at the edge.
    const inside=k>.5,face=inside?(n==='tomato'?'tomatoInside':n+'Open'):n;
    const width=b*Math.min(1,aspect[face]);
    if(inside&&n==='tomato'){
      for(const sign of [-1,1])d(face,x+sign*b*.27,y,b*.52,{rot:sign*(1-k)*.65});
    }else d(face,x,y,width,{rot:rot+Math.sin(k*Math.PI)*.15});
  }
  function pod(d,x,y,b,k,roll,held){
    d('shell',x,y,b);
    for(let i=0;i<5&&!held;i++){
      const t=Math.min(1,Math.max(0,roll*2-i*.25)),bounce=Math.sin(Math.PI*t);
      const u=x+(i-2)*b*.14,v=y+b*(.51*t*t-.09*bounce);
      d('pea',u+b*.17*t,v-b*.038*Math.abs(Math.sin(3*Math.PI*t))*t,b*.133,{rot:t*4});
    }
    d('podLid',x-b*.46,y-b*.02,b,{ax:.04,rot:-k*.49});
  }
  const rows=parts.map((n,i)=>[n,i%2?225:77,i<2?-61:91,132,137]);
  function cards(g,d,s,list){
    F.cards(g,list);
    for(const [n,x,y,b,h] of list){
      const lit=s.light===n;
      if(lit){
        g.fillStyle='#ffe482';g.beginPath();g.roundRect(x-b/2,y-h/2,b,h,22);g.fill();
      }
      const placed=s.placed[n],size=Math.min(h-47,b-16);
      if(!s.words)d('part-'+n,x-(placed?31:0),y-15,placed?39:size*.76);
      if(placed)food(d,placed,x+(s.words?0:24),y-15,s.words?size:67);
      g.fillStyle='#453322';g.font='bold 24px sans-serif';g.textAlign='center';
      g.fillText(n,x,y+(s.words&&!placed?8:h/2-14));
    }
  }
  const X=-162;
  function soil(g,x,k){
    const lift=13*Math.sin(Math.PI*k);
    g.save();g.translate(x,16);
    g.fillStyle='#985739';g.beginPath();g.moveTo(-56,5);
    g.quadraticCurveTo(0,-14-lift*2,56,5);g.fill();
    if(k){
      g.fillStyle='#542b20';g.beginPath();g.ellipse(0,3,24*k,8*k,0,0,7);g.fill();
      for(const sign of [-1,1]){
        g.save();g.scale(sign,1);g.lineWidth=1+4*k;g.strokeStyle='#502a1c';
        g.beginPath();g.moveTo(12,-lift*.6);g.lineTo(27,9*k);g.lineTo(23,17*k);g.lineTo(47*k+23,36*k);g.stroke();g.restore();
      }
    }
    g.restore();
  }
  function fence(d,W,pan=0){
    const width=Math.max(W+126,820);
    d('pickets',-15*pan,-145,width,{ay:0});
    d('bank',0,-108,width,{ay:0});
  }
  function garden(g,d,s,t,W){
    fence(d,W,s.pan);
    d('bed',-s.pan*51,5,Math.max(W+360,1290),{ay:0});
    for(let i=0;i<4;i++){
      const x=X+(i-s.pan)*1050,k=s.taken[i]?1:s.pull;
      if(Math.abs(x)>W/2+200)continue;
      if(!i){
        if(!s.demo)for(const dx of [-101,101]){
          d('carrot',x+dx,16,75,{ay:.4});d('tops',x+dx,15,82,{ay:1});
        }
        soil(g,x,k);
        if(!s.taken[i])d(s.demo?'radish':'carrot',x,16-139*k,124,{ay:s.demo?.56:.4});
      }
      if(i===1){
        d('butterhead',x-34,24,177,{ay:1});
        if(!s.taken[i])d('salad',x+12+42*k,20-47*k,115,{ay:1,rot:.28+k*.68});
      }
      if(i===2){
        d('peaVine',x-58,21,137,{ay:1});
        pod(d,x+17,-46,207,k,s.roll,s.taken[i]);
      }
      if(i===3){
        d('vine',x-58,22,149,{ay:1,rot:-s.spring*.085});
        if(!s.taken[i])food(d,'tomato',x+22,-56+71*k,111,s.open);
      }
    }
    d('gingham',151,14,366);
    cards(g,d,s,rows);
    if(s.hand){const {n,x,y,b}=s.hand;food(d,n,x,y,b,n==='tomato'?s.open:0);}
  }
  const scene=(props={})=>L.places.scene([],{wide:680,span:450,outside:garden,surfaceBits:true,
    placed:{},taken:[],pan:0,pull:0,roll:0,spring:0,open:0,...props});
  const start=(api,props)=>L.places.start(api,[],scene(props));
  function pull(w,k){
    const s=w.S;
    if(Math.floor(k*16)>Math.floor(s.pull*16)){
      for(const sign of [-1,1])w.crumb(X+sign*14,10-k*24,sign*(32+Math.random()*55),-71,23);
    }
    s.pull=k;
  }
  const show={parts:2,set(api){start(api,{demo:true});},async act(api,hand){
    const {w}=api,s=w.S,h=L.field(api).demo(hand,X,-21);
    await h.go(X,-21);hand.hold(true);
    await Promise.all([h.tell('I pull my *radish* out of the soil.'),
      h.go(X,-160,1780,(x,y)=>pull(w,w.clamp((-21-w.toWorld(x,y).y)/139)))]);
    hand.bead();s.taken[0]=true;
    s.hand={n:'radish',x:X,y:-133,b:170};
    await Promise.all([h.tell('It is a *root*, so it goes here.'),h.go(101,-76,1490,(x,y)=>{
      const p=w.toWorld(x,y),k=w.clamp((p.x-X)/263);
      Object.assign(s.hand,{x:p.x,y:p.y+27*(1-k),b:170-103*k});
    })]);
    hand.hold(false);hand.bead();h.clear();s.hand=null;s.placed.root='radish';s.light='root';await w.wait(.72);
  }};
  async function place(api,i){
    const {w,c}=api,s=w.S,n=picnic[i],part=parts[i];
    const [x,y,b]=[[X,-105,181],[X+102,-64,126],[X+52,60,145],[X+22,15,111]][i];
    const p=s.hand={n,x,y,b};s.taken[i]=true;
    const {spots,clear}=F.targets(api,rows,'card'),help=F.cue(api,'drag');
    help.style.left='42%';
    const el=api.add(api.pic,'joint field-spot','button');
    el.dataset.item=n;el.setAttribute('aria-label',n);
    const layout=w.frame.layout;
    w.frame.layout=()=>{
      layout();const a=w.toPic(x,y);
      Object.assign(el.style,{left:a.x+'px',top:a.y+'px',width:135*w.cam.s+'px',height:(i===2?65:130)*w.cam.s+'px'});
    };
    w.frame.layout();c.write('*drag*');
    const moveTo=(u,v,size)=>{
      const from={...p};return w.tween(.48,k=>{
        p.x=w.mix(from.x,u,k);p.y=w.mix(from.y,v,k);p.b=w.mix(from.b,size,k);
      });
    };
    await Y.carry(api,[{el,name:n}],spots,{line:'drag',fit:(t,a)=>a.dataset.part===part,
      move:(t,pos)=>Object.assign(p,pos),home:()=>moveTo(x,y,b),
      land:()=>moveTo(rows[i][1]+24,rows[i][2]-15,67),done:()=>true});
    el.remove();help.remove();clear();w.frame.layout=null;s.hand=null;s.placed[part]=n;s.light=part;
  }
  async function turn(api){
    const {w,c}=api,s=start(api),f=L.field(api);
    const lines=['The carrot is a *root*.','','Peas are *seeds*. They grow in a pod.','A tomato is a *fruit*. It has seeds inside.'];
    const after=['It grew *under* the ground.','Lettuce leaves are *leaves* we eat.','A pea can grow into a *new plant*.','We eat different *parts* of plants.'];
    for(let i=0;i<4;i++){
      if(i){s.light=null;s.pull=0;await w.tween(1.43,k=>s.pan=i-1+k);}
      const [word,x,y,dx,dy]=[['pull',X,-21,0,-139],['pick',X+54,-59,76,0],['open',X-73,-46,180,0],['pick',X+22,-56,0,71]][i];
      c.write('*'+word+'*');
      await L.stroke(api,{name:picnic[i],word,line:word,point:k=>w.toPic(x+dx*k,y+dy*k),axis:dx?'x':'y',
        offset:dx?[0,63]:[86,0],set:k=>i?s.pull=k:pull(w,k),preview:k=>s.pull=k});
      w.rustle();
      if(i===2)await w.tween(2.2,k=>s.roll=k,k=>k);
      if(i===3){
        await w.tween(.73,(k,p)=>s.spring=1-Math.exp(-5*p)*Math.cos(12*p));
        c.write('*open*');
        await L.stroke(api,{name:'tomatoInside',word:'open',line:'open',point:k=>w.toPic(X+22+103*k,15),offset:[0,67],set:k=>s.open=k});
      }
      if(lines[i])await f.say(lines[i]);
      await place(api,i);
      await Promise.all([f.say(after[i]),i===3?w.tween(2.6,k=>s.light=parts[Math.min(3,Math.floor(k*4))],k=>k):w.wait(.7)]);
    }
  }
  const {rows:questions,go}=Y.questions('picnic','picnic');
  function table(api,words=false){
    return start(api,{words,outside(g,d,s,t,W,H){
      d('tabletop',0,-H/2-44,Math.max(W+90,(H+130)*3.1),{ay:0});
      d('gingham',0,10,550);s.paint?.(g,d);
    }});
  }
  // The tab is independent of the answer and never touches the help counter.
  function tab(api,n,x,y,state){
    const {w,c}=api,el=api.add(api.pic,'flip-tag open-tab','button');
    el.dataset.open=n;el.innerHTML='<b>open</b><i></i>';
    const position=()=>{
      const p=w.toPic(x,y);el.style.left=p.x+'px';el.style.top=p.y+'px';
    };
    const layout=w.frame.layout;w.frame.layout=()=>{layout?.();position();};position();
    let held;
    async function open(){
      if(el.disabled)return;
      el.disabled=true;c.stir();const a=state[n]||0;
      await w.tween(.74,k=>state[n]=w.mix(a,1,k));el.remove();
      if(n==='pod')await w.tween(1.85,k=>state.roll=k,k=>k);
    }
    el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);held={x:e.clientX,k:state[n]||0};c.stir();};
    el.onpointermove=e=>{
      if(!held)return;
      const dx=e.clientX-held.x;c.stir();
      if(Math.abs(dx)>5)held.drag=true;
      if(held.drag)state[n]=w.clamp(held.k+dx/(90*w.cam.s));
    };
    el.onpointercancel=()=>held=null;
    el.onpointerup=()=>{if(held&&(!held.drag||state[n]>.89))open();held=null;};
    el.onclick=e=>{if(!e.detail)open();};
    return el;
  }
  async function find(api,q,result){
    const s=q.id==='picnic-pod'?start(api,{outside(g,d,s,t,W){
      fence(d,W);d('bed',0,25,Math.max(W+80,1260),{ay:0});s.paint(g,d);
    }}):table(api),state={roll:0},selected=new Set(),tabs=[];
    const rows=F.row(q.order,q.wrong||q.reason?52:12,590);
    s.paint=(g,d)=>{
      if(q.wrong){
        F.cards(g,[['',0,12,606,268]]);d('part-root',-41,-73,55);
        g.fillStyle='#46341a';g.font='bold 27px sans-serif';g.fillText('root',0,-65);
      }else F.cards(g,rows.map(([n,x,y,b])=>[n,x,y,b,q.tabs?218:184]));
      if(q.reason)food(d,'tomato',0,-111,109);
      for(const [n,x,y,b] of rows){
        const v=y-(selected.has(n)?13:0),size=Math.min(150,b-35);
        if(n==='pod')pod(d,x-10,v-17,157,state.pod||0,state.roll,false);
        else if(n==='red'||n==='round'){
          g.beginPath();g.arc(x,v,46,0,7);g.lineWidth=7;
          if(n==='red'){g.fillStyle='#dc4530';g.fillRect(x-44,v-44,88,88);}
          else{g.strokeStyle='#916638';g.stroke();}
        }else food(d,n,x,v,size,state[n]||0);
      }
    };
    const {spots,clear}=F.targets(api,rows,'card'),help=F.cue(api,'tap');
    for(const [n,x] of rows)if(q.tabs?.includes(n))tabs.push(tab(api,n,x,127,state));
    if(q.reason)for(const n of q.order)await api.c.say({red:'It is red.',round:'It is round.',tomatoInside:'It has seeds inside.'}[n]);
    await F.findAll(api,q,result,spots,n=>q.choices.slice(0,q.pair?2:1).includes(n),selected);
    for(const t of tabs)t.remove();
    if(q.tabs?.includes('pod')&&!state.pod){
      await api.w.tween(.66,k=>state.pod=k);await api.w.tween(1.85,k=>state.roll=k,k=>k);
    }
    clear();help.remove();await api.w.wait(.55);
  }
  async function where(api,q,result){
    const s=table(api,q.step===3),list=F.row(q.order,88,570),state={};
    s.paint=(g,d)=>{cards(g,d,s,list);
      const small=['peas','seeds'].includes(q.food);
      if(small)F.cards(g,[['',0,-84,234,124]]);
      food(d,q.food,0,-83,small?175:125,state.tomato);};
    const answer=F.touch(api,q,result,list,'card');
    if(s.words)for(const el of api.pic.querySelectorAll('[data-part]')){
      el.addEventListener('click',()=>api.c.say(el.dataset.part),true);
    }
    const button=q.food==='tomato'?tab(api,'tomato',118,-99,state):null;
    s.light=await answer;button?.remove();await api.w.wait(.6);
  }
  async function sort(api,q,result){
    const s=table(api,q.step===3),list=rows.map(([n,x,y])=>[n,(x-151)*1.8,y,238,137]);
    s.paint=(g,d)=>cards(g,d,s,list);
    const items=q.order.map(n=>F.print(api,n,F.size(api,4),(g,d)=>food(d,n,0,0,246)));
    const {spots,clear}=F.targets(api,list,'card'),help=F.cue(api,'drag');
    F.fit(api,items,spots);
    if(s.words)for(const el of spots)el.addEventListener('click',()=>{
      if(!items.some(t=>t.el.classList.contains('scene-picked')))api.c.say(el.dataset.part);
    });
    const fit=(t,el)=>parts[q.choices.indexOf(t.name)]===el.dataset.part;
    await api.match(items,spots,fit,q.ask,{...result,get misses(){return result.misses;},async land(t,el){
      t.el.hidden=true;s.light=el.dataset.part;s.placed[s.light]=t.name;await api.w.wait(.46);s.light=null;
    }});
    help.remove();clear();
  }
  const root='Which one is a *root*?',fruit='Which one is a *fruit*?',under='A root grows under the ground.';
  const grew='It grew under the ground.',look='Open it and look for seeds.',grow='They can grow into new plants.';
  const sun='They can grow into sunflowers.',put='Put the *picnic* on its cards.';
  go(1,'root',find,root,under,['carrot','salad']);
  go(1,'peas',where,'Where do the *peas* go?','A pea can grow into a new plant.',['seed','leaf'],{food:'peas'});
  go(1,'leaf',find,'Which one is a *leaf*?','Look for something thin and flat.',['salad','tomato']);
  go(1,'tomato',where,'Where does the *tomato* go?','Open it. It has seeds inside.',['fruit','root'],{food:'tomato'});
  go(1,'pod',find,'Find some *seeds* in the garden.','Seeds can grow inside a pod.',['pod','lettuce'],{tabs:['pod']});
  go(2,'carrot',where,'Where does the *carrot* go?',grew,parts.slice(0,3),{food:'carrot'});
  go(2,'seed',find,'Which one is a *seed*?','A seed can grow into a new plant.',['pea','salad','carrot']);
  const tips=names=>Object.fromEntries(names.map((n,i)=>[n,[grew,'It is thin and flat.',names===next?sun:grow,'It has seeds inside.'][i]]));
  go(2,'sort',sort,put,tips(picnic),picnic);
  go(2,'wrong',find,'One is on the wrong *card*. Find it.','That one grew under the ground.',['tomato','carrot','radish'],{wrong:true});
  go(2,'why',find,'How can you tell the tomato is a *fruit*?','A radish is red and round too.',['tomatoInside','red','round'],{reason:true});
  go(3,'parsnip',find,root,under,['parsnip','pepper','cabbage']);
  go(3,'seeds',where,'Where do *these* go?',sun,['seed','leaf','root'],{food:'seeds'});
  go(3,'fruit',find,fruit,look,['pepper','parsnip','cabbage'],{tabs:['pepper','parsnip']});
  go(3,'pair',find,'Which two are the *same part* of a plant?','Look for two that can grow into plants.',['pea','sunflowerSeed','parsnip','cabbage'],{pair:true});
  go(3,'more',sort,put,tips(next),next);
  go(1,'beetroot',find,root,under,['beetroot','cucumber','spinach'],{day:true});
  go(1,'beans',where,'Where do the *beans* go?',grow,['seed','leaf','root'],{food:'broad',day:true});
  go(1,'cucumber',find,fruit,look,['cucumber','beetroot','spinach'],{tabs:['cucumber','beetroot'],day:true});
  return {title:'Make a picnic',guided:true,outside:'picnic',cover:()=>scene({pull:.36}),show,turn,questions};
})();
