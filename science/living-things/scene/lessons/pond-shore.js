LivingScene.lessons['pond-shore'] = (() => {
  const V=LivingScene.windows, A=LivingScene.animals, resident=V.resident;
  const beach='seashore', garden='garden', pair=[garden,beach];
  const home={crab:beach,gull:beach,seaweed:beach,snail:garden,ladybird:garden,sunflower:garden,
    hedgehog:garden,squirrel:garden,frog:'pond',duck:'pond',acorn:'wood'};
  const clues={crab:'The crab lives by the sea.',gull:'The gull lives by the sea.',snail:'The snail lives in the garden.',
    ladybird:'The ladybird lives in the garden.',hedgehog:'The hedgehog lives in the garden.',squirrel:'The squirrel lives in the trees.',
    seaweed:'The seaweed grows in the sea.',sunflower:'The sunflower grows in the garden.',
    frog:'The frog lives by the pond.',duck:'The duck lives on the pond.',acorn:'The acorn grows on a tree.'};
  const words={seashore:'Look for the sea.',crab:'A crab has a hard shell.',seaweed:'Seaweed is green and soft.'};
  const lines=['This is the *garden*.','The *seashore* is where the land meets the sea.',
    'A *crab* has a hard shell and ten legs. Two are claws.','*Seaweed* grows in the sea.',
    'The crab lives at the *seashore*.','The snail lives in the *garden*.','Seashore. Crab. Seaweed.','Both places have *birds*.'];
  const same='Is it in the other place too?', alike='Find something that is the *same* in both.';
  function start(api) {
    return V.set(api,[garden],[resident('sunflower',garden,.39,.27,1.21),resident('snail',garden,.83,.36,.86),
      resident('ladybird',garden,.65,.18,.92),resident('grass',garden,.14,.26,1.16),
      resident('seaweed',beach,-.168,.2,1.08)],{pan:0,coast:true});
  }
  const show={
    parts:2,set:start,
    async act(api,s) {
      const {w}=api, field=w.S, hand=LivingScene.field(api).demo(s,168,47);
      await hand.go(168,47); s.hold(true);
      await Promise.all([hand.tell('I look around my *garden*.'),hand.go(-155,47,1950,(x,y)=>{
        field.pan=w.clamp(168-w.toWorld(x,y).x,0,321);
      })]);
      s.bead(); field.doors=0;
      await hand.go(22,0);
      await Promise.all([hand.tell('I open the doors. This is the *seashore*.'),hand.go(276,0,1800,(x,y)=>{
        field.doors=w.clamp((w.toWorld(x,y).x-22)/254);
      })]);
      field.doors=1; s.hold(false); s.bead(); await s.wait(730); hand.clear();
    }
  };
  // Drag either door away from the seam. On the panorama, velocity carries
  // the near bank on a little way after the finger stops.
  async function slide(api,doors,line) {
    const {w,pic,c}=api, ui=LivingScene.gestures(api), s=w.S;
    const distance=doors?1:321, key=doors?'doors':'pan';
    s[key]=0;
    const apply=v=>s[key]=w.clamp(v)*distance;
    const edge=d=>w.toPic(d*(doors?35+213*s.doors:258),0);
    const buttons=[-1,1].map(d=>{
      const el=ui.mark(doors?'Open':'Slide',()=>edge(d),'view-arrow');
      el.textContent=(doors?d:-d)>0?'›':'‹'; el.dataset.view=key;
      return el;
    });
    const from=()=>doors?edge(1):w.toPic(171-s.pan,91);
    const hint=ui.cue(doors?'open':'slide',from,()=>w.toPic(doors?300:-257,doors?0:91),
      k=>apply(k*.16),doors?[0,-61]:[0,0]);
    let hold,glide=0,busy=false;
    await new Promise(done=>{
      async function settle(target=1) {
        if (busy) return;
        hint.finish(); const start=s[key]/distance,token=++glide;
        const end=w.clamp(target);
        if (end===1) {busy=true;c.quiet();}
        await w.tween(.33+Math.abs(end-start)*1.47,k=>{
          if (token===glide) apply(w.mix(start,end,k));
        });
        if (end===1 && token===glide) done();
      }
      for (const b of [...buttons,hint.tag]) b.onclick=e=>{if (!e.detail) settle();};
      pic.onpointerdown=e=>{
        if (busy) return;
        hint.finish(); c.stir(); glide++; pic.setPointerCapture(e.pointerId);
        hold={x:e.clientX,at:s[key]/distance,time:w.clock,last:e.clientX,dir:Math.sign(w.toWorld(e.clientX,e.clientY).x)||1};
      };
      pic.onpointermove=e=>{
        if (!hold) return;
        const dx=e.clientX-hold.x, factor=doors?hold.dir:-1;
        if (Math.abs(dx)>6) hold.drag=true;
        if (!hold.drag) return;
        hold.velocity=factor*(e.clientX-hold.last)/Math.max(.016,w.clock-hold.time);
        hold.time=w.clock; hold.last=e.clientX; c.stir();
        apply(hold.at+factor*dx/((doors?235:321)*w.cam.s));
      };
      pic.onpointerup=()=>{
        if (!hold) return;
        const p=s[key]/distance, coast=w.clamp((hold.velocity||0)*.00033,-.18,.2);
        settle(!hold.drag || p+coast>.76?1:p+coast); hold=null;
      };
      pic.onpointercancel=()=>hold=null;
      c.ready(line,()=>hint.tag,null,()=>settle());
    }).then(w.live(w.run));
    hint.clear(); ui.clear();
    if (doors) { s.views=[beach]; s.doors=null; s.pan=0; }
  }
  function shore(api,other=false) {
    const cast=[resident('seaweed',beach,-.168,.2,1.08),resident('rock',beach,.254,.22,1.06)];
    if (other) cast.push(resident('gull',beach,.05,-.185,.8));
    return V.set(api,[beach],cast,{other});
  }
  async function lift(api,q,result) {
    const {w,c,pic}=api, s=q.free?w.S:shore(api,q.other);
    const weed=s.cast.find(a=>a.name==='seaweed'), ui=LivingScene.gestures(api);
    let hold,active=false,released=false,scroll,glide=0;
    const edges=[];
    function coast(to) {
      const from=s.pan, token=++glide;
      w.tween(.66,k=>{if (token===glide) s.pan=w.mix(from,w.clamp(to,-111,80),k);});
    }
    if (q.free) {
      for (const d of [-1,1]) {
        const b=ui.mark('slide',()=>w.toPic(d*260,-93),'view-arrow');
        b.textContent=d<0?'‹':'›'; b.dataset.coast=d;
        b.onclick=()=>coast(d<0?-111:80);
        edges.push(b);
      }
    }
    const at=a=>w.toPic(a.u*636-s.pan,a.v*420-(a===weed?48+94*(a.raised||0):51));
    const spots=s.cast.filter(a=>a.home===beach).map(a=>{
      const el=ui.mark(a.name,()=>at(a),q.free?'walker':'field-spot ring');
      el.dataset.lift=a.name; el.style.width=Math.max(78,167*w.cam.s)+'px';
      el.style.height=Math.max(50,91*w.cam.s)+'px';
      return {el,name:a.name};
    });
    const handle=spots[0].el;
    const hint=q.free?ui.cue('lift',()=>at(weed),()=>w.toPic(-107,-112),k=>weed.raised=k*.28,[0,65]):null;
    const help=q.free?null:LivingScene.field(api).cue(q.other?'tap':'lift');
    await new Promise(done=>{
      function arm() { c.ready(q.ask,()=>handle,null,()=>{released=true;take(true);},result.noteHelp); }
      function take(shown=false) {
        if (active) return;
        active=true; c.quiet(); hint?.clear(); help?.remove();
        if (shown) result.assist?.();
        done();
      }
      function choose(t) {
        if (active || t.el.disabled || (result.allow && !result.allow(t))) return;
        if (t.el===handle) {released=true;take();}
        else { result.wrong(t);t.el.disabled=true;t.el.classList.add('scene-used');arm(); }
      }
      for (const t of spots) t.el.onclick=e=>{if (t.el!==handle || !e.detail) choose(t);};
      if (hint) hint.tag.onclick=e=>{if (!e.detail) choose(spots[0]);};
      pic.onpointerdown=e=>{
        if (active) return;
        if (q.free && e.target.tagName==='CANVAS') {
          glide++; c.stir(); pic.setPointerCapture(e.pointerId);
          scroll={x:e.clientX,at:s.pan}; return;
        }
        if (!(handle.contains(e.target)||hint?.tag.contains(e.target))) return;
        glide++;
        c.stir(); hint?.finish(); pic.setPointerCapture(e.pointerId);
        hold={y:e.clientY,start:weed.raised||0};
      };
      pic.onpointermove=e=>{
        if (scroll) {
          scroll.dx=(scroll.x-e.clientX)/w.cam.s;
          s.pan=w.clamp(scroll.at+scroll.dx,-111,80); c.stir(); return;
        }
        if (!hold || active) return;
        c.stir(); weed.raised=w.clamp(hold.start+(hold.y-e.clientY)/(99*w.cam.s));
        if (weed.raised>.77) take();
      };
      pic.onpointerup=pic.onpointercancel=()=>{
        if (scroll) { coast(s.pan+(scroll.dx||0)*.15); scroll=null; return; }
        if (!hold) return;
        released=true; hold=null;
        if (!active) choose(spots[0]);
      };
      arm();
    }).then(w.live(w.run));
    glide++;
    for (const b of edges) ui.remove(b);
    for (const t of spots) t.el.hidden=true;
    const raised=weed.raised||0;
    const crab=resident('crab',beach,-.168,.212,.66);
    s.cast.unshift(crab);
    await w.tween(.54,k=>weed.raised=w.mix(raised,1,k));
    await Promise.all([A.walk(w,crab,q.free?232+s.pan*.5:142),q.free?c.say(lines[2]):w.wait(.3)]);
    await w.until(()=>released); ui.clear();
    if (q.free) c.write(lines[3]);
    await Promise.all([w.tween(1.66,k=>weed.raised=1-k+.05*Math.sin(k*Math.PI*3)),q.free?c.say(lines[3]):w.wait(.4)]);
  }
  const locate={crab:[.2,.39,.71],seaweed:[-.193,.19,.74],ladybird:[-.22,.29,1.15],snail:[.21,.37,.78],
    sunflower:[-.19,.27,.9],gull:[.09,-.115,.95],hedgehog:[.17,.39,.81],squirrel:[-.21,.22,.7],
    duck:[.21,.32,.77],frog:[-.22,.26,.71],acorn:[-.24,.43,.82]};
  function rows(api) {
    return api.w.S.views.map((name,i)=>{
      const b=V.box(api,i);return [name,b.x,b.y,b.width-11,b.height-11];
    });
  }
  async function arrive(api,name,place) {
    const {w}=api, a=resident(name,place,...locate[name]);
    const dist=name==='crab'?86:65;
    w.S.cast.push(a);
    if (name==='crab'||name==='duck') {a.x=-dist; await A.walk(w,a,0);}
    else if (name==='snail') {a.x=-dist;await w.tween(1.37,k=>A.glide(a,-dist*(1-k)));}
    else if (name==='gull') { a.x=-84;a.y=49; await A.fly(w,a,0,0,2); }
    else if (name==='frog') {a.x=-56;await A.leap(w,a,0,0);}
    else if (name==='ladybird') await w.tween(1,k=>{a.x=-59*(1-k);a.stride=k*18;});
    else await w.tween(.74,k=>{a.y=-48*(1-k);a.wiggle=Math.sin(Math.PI*k);});
  }
  async function homes(api,q,result) {
    const views=q.day?['pond','wood']:pair;
    const cast=q.day?[resident('pigeon','wood',.22,.03,.75)]:[];
    V.set(api,views,cast,{other:q.other,doors:null,coast:false});
    await LivingScene.field(api).place(q,result,rows(api),{
      fit:(n,id)=>id===(q.day && n==='squirrel'?'wood':home[n]),style:'window-place',reuse:true,
      land:async(n,id)=>{
        await Promise.all([arrive(api,n,id),q.free?LivingScene.field(api).say(n==='crab'?lines[4]:lines[5]):api.w.wait(.22)]);
      }});
    if (q.day) {
      const f=LivingScene.field(api);
      for (const [ask,choices,tip] of [[alike,['bird','water','acorn'],same],['Find something only the *pond* has.',['water','bird','Sun'],'The wood has that too.']]) {
        q.ask=ask; q.tip=tip; f.say(ask);
        await f.pick({...q,choices,order:[choices[2],choices[0],choices[1]]},result);
        await echo(api,choices[0]);
      }
    }
  }
  async function mixed(api,q,result) {
    const s=V.set(api,pair), f=LivingScene.field(api);
    q.clue=n=>n==='crab'?clues.crab:q.tip;
    const {c,w}=api, b=V.box(api,0);
    const {spots,clear}=f.targets(rows(api),'window-place');
    const items=q.order.map((name,i)=>{
      const t=f.tile(name,3);
      t.rest=()=>c.inPage(w.toPic(b.x+b.width*(i-1)*.305,b.y+b.height*(i===1?-.05:.22)));
      t.el.style.scale=Math.min(1,b.width*w.cam.s*.29/t.w);
      t.home.hidden=true; return t;
    });
    const help=f.cue('drag');
    await api.match(items,spots,(t,el)=>t.name==='crab'&&el.dataset.part===beach,q.ask,{...result,
      single:true,get misses(){return result.misses;},
      wrong(t,el) {result.wrong(t,el);},
      async land(t) {
        t.el.hidden=true;
        for (const other of items) if (other!==t) {
          other.el.hidden=true; s.cast.push(resident(other.name,garden,...locate[other.name]));
        }
        await arrive(api,'crab',beach);
      }});
    help.remove(); clear();
  }
  async function label(api,q,result) {
    const cast=[resident('seaweed',beach,-.215,.17,.92),resident('crab',beach,.244,.21,.79)];
    const s=V.set(api,[beach],cast,{doors:null});
    const tags={crab:{x:186,y:148,px:157,py:36},seaweed:{x:-186,y:148,px:-137,py:25}};
    if (q.free) tags.seashore={x:1,y:-126,px:0,py:50};
    Object.defineProperty(cast[0],'raised',{get:()=>.71*Math.sin(Math.PI*(s.react.seaweed||0))});
    Object.defineProperty(cast[1],'wiggle',{get:()=>Math.sin(Math.PI*(s.react.crab||0))});
    Object.defineProperty(s,'surge',{configurable:true,get:()=>Math.sin(Math.PI*(s.react.seashore||0))});
    await LivingScene.field(api).labels(q,result,tags);
  }
  function side(api,q) {
    const cast=[resident(q.other?'flower':'sunflower',garden,-.18,.27,.94),
      resident('robin',garden,.17,.32,.8),resident('gull',beach,.12,-.03,.92)];
    return V.set(api,pair,cast,{other:q.other,doors:null});
  }
  async function echo(api,name) {
    const {w}=api, {cast}=w.S;
    if (name==='bird') {
      await w.tween(1.71,(_,t)=>cast.filter(a=>A.birds[a.name]).forEach(a=>{
        const p=t*2%1;a.y=-14*Math.sin(Math.PI*p);A.beat(w,a,p);
      }));
    } else if (name==='flower') await w.tween(.9,k=>cast[0].wiggle=Math.sin(Math.PI*k));
    else await w.tween(1,k=>w.S.pulse={name,k:Math.sin(Math.PI*k)});
  }
  async function spot(api,q,result) {
    const f=LivingScene.field(api);
    if (q.choices[0]===beach) {
      V.set(api,q.order); await f.touch(q,result,rows(api),'window-place');
      await echo(api,'sea');
    } else {
      const a=q.choices[0];
      if (a==='soil'||a==='hedgehog') V.set(api,[garden],[resident(q.other?'flower':'sunflower',garden,-.25,.25,1.14),
        resident('soil',garden,0,.47,1.21)],{other:q.other});
      else side(api,q);
      await f.pick(q,result);
      if (a==='hedgehog') await arrive(api,a,garden);
      else await echo(api,a);
    }
  }
  async function turn(api) {
    const {w,c}=api, f=LivingScene.field(api);
    start(api);
    c.write(lines[0]); await slide(api,false,lines[0]); await c.say(lines[0]);
    await slide(api,true,lines[1]); await f.say(lines[1]);
    c.write(lines[2]); await lift(api,{free:true,ask:lines[2]},{});
    const take='Take the crab and the snail *home*.';
    f.say(take);
    await homes(api,{free:true,order:['snail','crab'],ask:take},{wrong:t=>c.say(clues[t.name])});
    await w.wait(1.4);
    c.write(lines[6]);
    await label(api,{free:true,ask:lines[6],order:['seaweed','seashore','crab']},{wrong:t=>c.say(words[t.name])});
    await c.say(lines[6]); w.S.threads=0;
    api.pic.querySelectorAll('.label-slot').forEach(el=>el.remove());
    side(api,{}); await f.say(alike);
    await f.pick({choices:['bird','sand','grass'],order:['sand','bird','grass'],ask:alike},{allow:()=>true,wrong:()=>c.say(same),assist(){}});
    await Promise.all([echo(api,'bird'),f.say(lines[7])]);
  }
  const questions=[];
  function go(step,id,play,ask,tip,choices,extra={}) {
    questions.push({id:'places-'+id,step,play,kind:play.name,ask,tip,choices,yes:'Yes!',outside:true,guided:true,other:step===3,...extra});
  }
  go(1,'crab',homes,'Take the *crab* home.',clues,['crab']);
  go(1,'lady',homes,'Take the *ladybird* home.',clues,['ladybird']);
  go(1,'words',label,'Hang up the *words*.',words,['crab','seaweed']);
  go(1,'shore',spot,'Which one is the *seashore*?',words.seashore,[beach,garden]);
  go(1,'lift',lift,'Find the *seaweed* and lift it.',words.seaweed,['seaweed','rock']);
  go(2,'wrong',mixed,'One thing is in the *wrong place*. Take it home.','That lives in the garden. Look again.',['crab','snail','ladybird']);
  go(2,'four',homes,'Take four things *home*.',clues,['crab','seaweed','snail','sunflower']);
  go(2,'birds',spot,alike,same,['bird','sand','grass']);
  go(2,'sand',spot,'Find something only the *seashore* has.','The garden has that too.',['sand','bird','Sun']);
  go(2,'soil',spot,'What is under your *feet* in the garden?','Look at the ground.',['soil','sand']);
  go(3,'rocks',lift,'A different beach, with rocks. Find the *seaweed*.',words.seaweed,['seaweed','rock','gull']);
  go(3,'visitor',spot,'A different garden. Find something that *lives* there.','That lives by the sea.',['hedgehog','crab','gull']);
  go(3,'new',homes,'Take four things home, to the new *beach* and the new *garden*.',clues,['crab','gull','hedgehog','squirrel']);
  go(3,'sun',spot,alike,same,['Sun','sea','flower']);
  go(3,'flower',spot,'Find something only the *garden* has.','Both places have that.',['flower','bird','Sun']);
  go(1,'wood',homes,'Take four things *home*.',clues,['frog','duck','squirrel','acorn'],{day:true});
  return {outside:true,guided:true,title:'Two places',show,turn,questions,
    cover:()=>V.picture(pair,[resident('sunflower',garden,-.12,.24,1.38),resident('snail',garden,.2,.4,.88),
      resident('crab',beach,.03,.38,1.18),resident('gull',beach,.09,-.03,1.06)])};
})();
