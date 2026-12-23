// One camera in the coordinates of the original painting. Paper, pieces and hit
// areas share a parent at each depth. Only the lifted pieces leave that space.
const Motion = (() => {
  const $ = id => document.getElementById(id);
  const frame=$('frame'), root=$('paper'), W=1536, H=1024;
  const { img,art,views,position } = Earth;
  const layers={}, pieces={}, drops=[], leaves=[];
  const camera={x:768,y:512,z:1}, goals=new Map();
  let dirty=true,raf=0,last=0,clock=0,active=false,opened=false,epoch=0,unit=1;
  let curls, weather='still',place='world',drift,wind=false,precip='',ready;
  const pause=ms=>new Promise(done=>setTimeout(done,ms));
  const part=k=>pieces[k].node;
  const calm=Paper.calm;
  const make=(parent,cls,html='')=>{
    const el=document.createElement('div');
    el.className=cls;
    el.innerHTML=html;
    parent.append(el);
    return el;
  };
  const out=make(document.querySelector('main'),'over-frame');
  const fit=()=>{
    const r=frame.getBoundingClientRect(), m=out.offsetParent?.getBoundingClientRect();
    dirty=true; unit=r.width/W;
    Object.assign(out.style,{left:r.left-(m?.left||0)+'px',top:r.top-(m?.top||0)+'px',width:r.width+'px',height:r.height+'px'});
    wake();
  };
  new ResizeObserver(fit).observe(frame);
  window.addEventListener('resize',fit);
  function invalidate() { dirty=true; wake(); }
  function wake() {
    if (active && !raf && !document.hidden) { last=performance.now(); raf=requestAnimationFrame(tick); }
  }
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) { cancelAnimationFrame(raf); raf=0; }
    else wake();
  });
  function aim(o,key,to,s=72,d=2*Math.sqrt(s)*.95) {
    if (calm() && !['opacity','snow','bend'].includes(key)) {
      goals.get(o)?.delete(key); o[key]=to; o['v'+key]=0;
      dirty=true; wake(); return;
    }
    let fields=goals.get(o);
    if (!fields) goals.set(o,fields=new Map());
    if (o[key]!==to || fields.has(key)) fields.set(key,{to,s,d});
    if (!fields.size) goals.delete(o);
    wake();
  }
  function springs(dt) {
    for (const [o,fields] of goals) {
      for (const [k,{to,s,d}] of fields) {
        const v='v'+k;
        o[v]=(o[v]||0)+((to-o[k])*s-(o[v]||0)*d)*dt;
        o[k]+=o[v]*dt;
        // Fold angles are degrees. Stop subpixel rocking before the first camera move.
        const eps=k==='angle'?.05:k==='x'||k==='y'?.08:.0002;
        if (Math.abs(to-o[k])<eps && Math.abs(o[v])<eps*12) {
          o[k]=to; o[v]=0; fields.delete(k);
        }
      }
      if (!fields.size) goals.delete(o);
    }
  }
  const zoom=p=>1+(camera.z-1)*p;
  const project=(x,y,p)=>{
    const k=Math.max(1,zoom(p));
    const left=768-camera.x*k,top=512-camera.y*k;
    const bound=(v,w)=>Math.min(0,Math.max(w*(1-k),v));
    return [x*k+(p>=1?bound(left,W):left),y*k+(p>=1?bound(top,H):top),k];
  };
  function local(x,y) {
    const r=frame.getBoundingClientRect(),[left,top,k]=project(0,0,1.05);
    return [((x-r.left)/unit-left)/k,((y-r.top)/unit-top)/k];
  }
  const assets=(name,suffix='')=>art('layers/'+name+suffix);
  function layer(name,depth,painted=true) {
    const fold=make(root,'paper-fold'),sheet=make(fold,'paper-sheet');
    const l=layers[name]={fold,sheet,depth,angle:0,snow:0,whites:[]};
    if (!painted) return;
    for (const side of name==='far'?['','mirror-left','mirror-right']:['']) {
      const sheetArt=make(sheet,'paper-art '+side);
      sheetArt.innerHTML='<img alt="" src="'+assets(name,name==='sky'?'':'-summer')+'">';
      if (name!=='sky') {
        const winter=new Image();
        winter.alt=''; winter.style.opacity=0; winter.src=assets(name,'-snow');
        sheetArt.append(winter); l.whites.push(winter);
      }
    }
    fold.classList.add(name+'-fold');
  }
  function piece(key,layer,x,y,w,h,content=img(key),on=false) {
    const home=layers[layer],node=make(home.sheet,'piece',content);
    node.dataset.part=key;
    Object.assign(node.style,position([0,0,w,h]));
    const o={key,node,home,x,y,w,h,opacity:+on,lift:0,size:1,tilt:0,squash:0};
    pieces[key]=o;
    return o;
  }
  function build() {
    layer('sky',.55);layer('light',.55,false);layer('far',.8);layer('mountain',.9);
    layer('middle',1);layer('front',1.14);layer('air',1.05,false);
    for (const [k,l,x,y,w,h] of [['tree','front',330,667,150,190],['washing','front',475,758,120,84],['boat','middle',1370,738,150,160]]) {
      const art=k==='tree' ? Earth.tree()+Earth.tree()+img('tree-snow') : img(k)+img(k+'-wind');
      const o=piece(k,l,x,y,w,h,art,true);
      o.bend=o.snow=0;
    }
    piece('sun','light',1330,700,190,190,Earth.disc);
    piece('cloud','air',-310,190,300,168);
    piece('cloud-a','air',-310,190,280,163);
    piece('cloud-b','air',1820,260,340,134);
    for (const k of ['rain','snow']) {
      const band=piece(k,'air',700,483,260,400,'');
      for (let i=0;i<(k==='rain'?20:15);i++) {
        const node=new Image();
        node.src=art(k==='rain'?'drop':'flake');node.alt='';
        node.style.left=(i%5*19+10+Math.sin(i*3)*4)+'%';
        node.style.width=(k==='rain'?8:13)+i%3+'%';
        band.node.append(node);
        drops.push({node,band,phase:i*.367,speed:k==='rain'?1.1:.34});
      }
    }
    Seasons.mount(layer,piece);
    for (let j=0;j<5;j++) {
      const leaf=make(out,'wind-leaf',img('leaf'));
      leaves.push({leaf,j,start:-100});
    }
    root.insertAdjacentHTML('beforeend',Earth.svg('<defs><mask id="book-mask"><rect width="1536" height="1024" fill="white"/><g id="windows"></g></mask></defs><rect width="1536" height="1024" fill="var(--paper-page)" mask="url(#book-mask)"/>'));
    layers.wash={node:root.lastChild,opacity:0};
    // The same curls as the wind piece in the tray, visible in every camera view.
    curls=make(root,'wind-curls',img('wind').repeat(2));
    curls.hidden=true;
    root.insertAdjacentHTML('beforeend',Earth.svg(''));
    root.lastChild.id='paper-tags';
    ready=Promise.all([...root.querySelectorAll('img[src],image[href]')].map(im=>im.decode?.().catch(()=>{})));
  }
  // A single moving piece can wake the whole world. Avoid asking the browser
  // to parse transforms again for the pieces and sheets that stayed put.
  function transform(o,node,value) {
    if (o.lastTransform===value) return;
    node.style.transform=value;
    o.lastTransform=value;
  }
  function render(o) {
    const {node,x,y,lift,home}=o;
    const [a,b,k]=node.parentNode===out?project(x,y,home.depth):[x,y,1];
    const size=k*o.size*(1+lift*.75);
    transform(o,node,`translate3d(${a*unit}px,${(b-26*lift)*unit}px,0) rotate(${o.tilt}deg) scale(${size*(1+o.squash)},${size*(1-o.squash)})`);
    if (o.lastOpacity!==o.opacity) {
      node.style.opacity=o.opacity;
      o.lastOpacity=o.opacity;
    }
    if (o.bend!=null) {
      node.children[0].style.opacity=1-Math.max(o.bend,o.snow);
      node.children[1].style.opacity=o.bend;
      if (o.key==='tree') node.children[2].style.opacity=o.snow;
    }
  }
  function draw() {
    for (const l of Object.values(layers)) {
      if (!l.sheet) { l.node.style.opacity=l.opacity; continue; }
      const [x,y,k]=project(0,0,l.depth);
      transform(l,l.sheet,`translate3d(${x*unit}px,${y*unit}px,0) scale(${k})`);
      l.fold.style.transform=l.angle?`perspective(${1500*unit}px) rotateX(${l.angle}deg)`:'';
      if (l.lastSnow!==l.snow) {
        for (const im of l.whites) im.style.opacity=l.snow;
        l.lastSnow=l.snow;
      }
    }
    for (const k of ['rain','snow']) {
      const band=pieces[k],cloud=pieces[k==='rain'?'cloud':'cloud-a'];
      const bottom=band.bottom||(cloud.x>1000?630:660);
      band.x=cloud.x; band.y=(bottom+cloud.y+70)/2;
      band.h=Math.max(80,bottom-cloud.y-70);
    }
    for (const o of Object.values(pieces)) render(o);
    Seasons.draw();
  }
  function tick(now) {
    // Keep the pending handle while drift updates spring targets.
    if (!active || document.hidden) { raf=0; return; }
    const dt=Math.max(0,Math.min(.2,(now-last)/1000));
    last=now; clock+=dt;
    if (drift) drift(dt);
    const steps=Math.ceil(dt*120);
    const changed=goals.size||dirty;
    for (let i=0;i<steps;i++) springs(dt/steps);
    if (changed) { Hands.paint(); Shadows.drawMotion(); }
    const still=calm();
    let moving=wind&&!still;
    if (moving) {
      for (const [i,k] of Weather.moving.world.entries())
        pieces[k].tilt=pieces[k].bend*Math.sin(clock*(3+i)+i)*[5,8,5][i];
    }
    if (changed) { draw(); dirty=false; }
    else if (moving) for (const k of Weather.moving.world) render(pieces[k]);
    for (const d of drops) {
      if (d.band.opacity<=.001) continue;
      const t=(d.phase+(still?0:clock*d.speed))%1;
      const y=(t-.5)*d.band.h-10;
      d.node.style.transform=`translate3d(${d.speed<1?Math.sin(t*7)*36-50:-50}%,${y*unit}px,0)`;
      moving ||= !still;
    }
    for (const {leaf,j,start} of leaves) {
      const t=(clock-start)%5.6;
      if (!wind || t>2.2 || still) { leaf.style.opacity=0; leaf.style.transform="none"; continue; }
      if (t<0) { moving=true; continue; }
      const [x,y,k]=project(346+t*(630+j*47),630-j*12-120*t+Math.sin(t*7+j)*36,1.05);
      leaf.style.opacity=Math.min(1,t*6,(2.2-t)*3);
      leaf.style.transform=`translate3d(${x*unit}px,${y*unit}px,0) rotate(${210*t}deg) scale(${k*(.6+t*.65)})`;
      moving=true;
    }
    raf=goals.size || moving || drift?requestAnimationFrame(tick):0;
  }
  function forecast(q) {
    const shared=place===q.place && pieces.cloud.opacity>.99 && pieces.cloud.y<250;
    const alt=q.place==='world' && (shared?pieces.cloud.x>900:pieces.sun.opacity>.99 && place===q.place?pieces.sun.x<900:q.alternate);
    const [sun,cloud]=q.place==='hill'?[[806,298],[538,311]]:q.place==='sea'?[[710,318],[1152,331]]:
      alt?[[560,160],[1130,190]]:[[1330,150],[700,190]];
    const [x,y,w]=views[q.place];
    const other=alt?[270,140]:[x+w*.18,y+(w===W?105:150)];
    return {sun,cloud,'cloud-a':q.weather==='cloudy'?other:cloud,'cloud-b':[alt?680:x+w*.82,y+(w===W?266:313)]};
  }
  function soften() {
    if (!calm()) return;
    const previous=root.cloneNode(true);
    previous.removeAttribute('id');
    previous.className='last-view';
    previous.inert=true;
    previous.querySelectorAll('svg:not(.canopy)').forEach(e=>e.remove());
    root.after(previous);
    previous.animate({opacity:[getComputedStyle(root).opacity,0]},480).finished.finally(()=>previous.remove());
  }
  function cameraTo(next) {
    const [x,y,w]=views[next];
    // Allow for the extra depth of the front hill below the house.
    aim(camera,'x',x+w/2,120);
    aim(camera,'y',next==='hill'?526:y+w/3,120);
    aim(camera,'z',W/w,120);
    place=next;
  }
  async function settleCamera() {
    const id=epoch;
    while (id===epoch && goals.has(camera)) await pause(20);
  }
  function move(o,x,y,s=90) { aim(o,'x',x,s);aim(o,'y',y,s); }
  function lift(on,o=pieces.cloud) {
    if (on) fit();
    const home=on&&!calm()?out:o.home.sheet;
    if (o.node.parentNode!==home) { home.append(o.node); dirty=true; }
    o.node.classList.toggle('raised',on&&!calm());
    if (on&&!calm()&&o.key==='cloud') o.squash=.24;
    aim(o,'squash',0,230,13);aim(o,'lift',on&&!calm()?1:0,60,12);
  }
  function gust(on,fly=false) {
    wind=on;
    curls.hidden=!on;
    if (fly) fit();
    for (const k of Weather.moving.world) {
      if (on) goals.get(pieces[k])?.delete('tilt');
      aim(pieces[k],'bend',+on,84);
      if (!on) aim(pieces[k],'tilt',0,84);
    }
    if (on && fly && !calm()) leaves.forEach(({j},i)=>leaves[i].start=clock+j*.2);
    wake();
  }
  function fall(type) {
    precip=type;
    for (const key of ['rain','snow']) aim(pieces[key],'opacity',+(type===key),220);
    for (const l of Object.values(layers)) if (l.whites?.length) aim(l,'snow',+(type==='snow'),160);
    aim(pieces.tree,'snow',+(type==='snow'),105);
    aim(pieces.washing,'opacity',+(type!=='snow' && !Seasons.noLine),105);
  }
  function loadStage(stage) {
    if (!ready) build();
    const needed = {
      4:[4], 5:[5], 6:[6], 7:[7], 8:[6,8], 9:[6,8], 10:[6,8], 11:[6], 12:[6,8]
    }[stage];
    if (!needed) return;
    const pending=[];
    for (const im of root.querySelectorAll('[data-src]')) {
      if (!needed.includes(+im.dataset.stage)) continue;
      im.setAttribute(im.localName==='image'?'href':'src',im.dataset.src);
      delete im.dataset.src;
      pending.push(im.decode?.().catch(()=>{}));
    }
    if (pending.length) ready=Promise.all([ready,...pending]);
  }
  function prepare(stage) {
    loadStage(stage);
    if (!opened) {
      root.hidden=false; fit();
      Object.assign(camera,{x:768,y:512,z:1});
      place='world'; weather='still'; wind=false; precip='';
      curls.hidden=true;
      for (const {leaf} of leaves) { leaf.style.opacity=0; leaf.style.transform="none"; }
      goals.clear(); Seasons.opening();
      for (const l of Object.values(layers)) if (l.sheet) {
        l.snow=0; l.angle=calm()||!l.whites.length?0:-96;
      }
      for (const o of Object.values(pieces)) {
        o.opacity=+(o.bend!=null); o.size=o.opacity&&!calm()?0:1;
        if (o.opacity) o.tilt=o.bend=o.snow=0;
      }
      layers.wash.opacity=0; draw();
    }
  }
  async function open() {
    if (!ready || root.hidden && !opened) prepare();
    const id=epoch;
    await ready;
    if (id!==epoch) return;
    active=true; root.hidden=false; fit();
    if (opened) return;
    opened=true;
    const order=['far','mountain','middle','front'];
    if (calm()) return;
    for (const key of order) {
      if (id!==epoch) return;
      aim(layers[key],'angle',0,42,9.5);
      await pause(210);
    }
    await pause(500);
    for (const k of Weather.moving.world) {
      if (id!==epoch) return;
      aim(pieces[k],'size',1,95,11);
      await pause(160);
    }
    await pause(540);
  }
  function hide() {
    epoch++; active=false; root.hidden=true; out.hidden=true;
    Worlds.cancelRetry();
    cancelAnimationFrame(raf);raf=0;drift=null;
  }

  function reset() {
    epoch++;
    Worlds.cancelRetry();
    if (!ready) return;
    Seasons.clearTags(); drift=null; lift(false);
    for (const k of ['front','mountain']) layers[k].fold.style.opacity='';
    if (part('sun').parentNode!==layers.light.sheet) lift(false,pieces.sun);
    if (opened) {
      for (const l of Object.values(layers)) if (l.angle) aim(l,'angle',0);
      for (const k of Weather.moving.world) if (pieces[k].size!==1) aim(pieces[k],'size',1);
    }
    root.querySelectorAll('.hit,.paper-target').forEach(e=>e.remove());
    root.querySelectorAll('[data-key]').forEach(e=>{delete e.dataset.key;e.classList.remove('missed');});
    layers.night.node.style.clipPath='';
    aim(layers.wash,'opacity',0,220);
  }
  async function travel(q,fast=false) {
    const id=epoch;
    out.hidden=false;
    await open();
    if (id!==epoch) return;
    const next=q.weather, wet=next.includes('rain')?'rain':next.includes('snow')?'snow':'';
    const want={sun:next.includes('sun'),cloud:!!(wet==='rain'||next.includes('cloud')),
      'cloud-a':wet==='snow'||next==='cloudy'||q.white,'cloud-b':next==='cloudy'};
    if (precip && precip!==wet) {
      fall('');
      await pause(460);
      if (id!==epoch) return;
    }
    if (wind && next!=='windy') gust(false);
    const pos=forecast(q);
    pieces.rain.bottom=q.rainBottom;
    Seasons.arrive(q,pos);
    const travelling=q.place!==place || camera.z!==W/views[q.place][2];
    if (travelling || calm() && pieces.cloud.y>350 && want.cloud) soften();
    for (const [k,on] of Object.entries(want)) {
      const o=pieces[k];
      if (on) {
        if (o.opacity<.001) {
          const [x,y]=pos[k];
          o.x=q.placed||calm()?x:k==='sun'?(x<500?-230:W+230):-350;
          o.y=y;
        }
        // Match the cloud and camera springs during a change of place.
        move(o,...pos[k],travelling?120:fast?180:90);
        aim(o,'opacity',1,120);
      } else if (o.opacity>0) {
        if (!calm()) move(o,k==='sun'?o.x:W+380,k==='sun'?730:o.y,85);
        aim(o,'opacity',0,k==='sun'?45:40);
      }
    }
    Shadows.arrive(q);
    Land.sail(q,travelling);
    if (travelling) cameraTo(q.place);
    weather=next;
    if (next==='windy'&&!wind) gust(true,true);
    draw();
    await pause(fast?380:810);
    if (id!==epoch) return;
    if (wet && wet!==precip) fall(wet);
    await pause(fast?270:410);
    // Wait for the painted targets too, even on a slow first frame with
    // no change of camera. A partially arrived star must never miss its hit area.
    const settling=()=>goals.has(camera) || (!fast && Object.values(pieces).some(o=>goals.has(o)));
    while (id===epoch && settling()) await pause(20);
    if (id!==epoch) return;
    if (!q.retain && Worlds.sheet()) {
      await Worlds.home(q.place);
      if (id!==epoch) return;
    } else if (!q.retain) Worlds.remember(q.place);
    if ((q.kind==='find'||q.press) && !q.movement && !q.garden) {
      Earth.paperTargets(q,layers,pieces,precip,project);
      if (q.step<2 && !q.press && !q.solo) {
        aim(layers.wash,'opacity',q.dark?.32:.68,125);
        await pause(500);
      }
    }
  }
  function destination(k,q) {
    const name={sun:'sun',rain:'cloud',snow:'cloud-a',wind:'cloud'}[k];
    const o=pieces[name];
    const [x,y]=q.sky?.[name]||forecast(q)[name];
    const el=make(o.home.sheet,'piece paper-target');
    Object.assign(el.style,position([x,y,o.w,o.h]));
    return el;
  }
  function reward(k) {
    if (k==='cloud') fall('rain');
    if (k==='sun') Seasons.animate(part(k).firstChild,[{rotate:'0deg'},{rotate:'25deg'}],900);
    if (k==='rain'&&!calm()) for (const dx of [-90,0,90]) {
      const splash=make(layers.air.sheet,'piece paper-target');
      splash.dataset.part='splash';
      Object.assign(splash.style,position([pieces.rain.x+dx,pieces.rain.y+pieces.rain.h/2,68,16]));
      Seasons.animate(splash,[{scale:.2,opacity:1},{scale:1,opacity:0}],850,dx+100).then(()=>splash.remove());
    }
  }
  return {camera,invalidate,get epoch(){return epoch;},layers,aim,project,out,loadStage,prepare,soften,part,pieces,frame,move,tag:Seasons.tag,clearTags:Seasons.clearTags,cameraTo,settleCamera,travel,hide,mark:Earth.paperMark,reward,reset,destination,lift,local,fall,gust,fit,
    wander(fn) {
      if (drift && !fn) {
        const fields=goals.get(pieces.cloud);
        fields?.delete('x'); fields?.delete('y');
        pieces.cloud.vx=pieces.cloud.vy=0;
      }
      drift=fn; wake();
    }, newSitting(){opened=false; hide();}, get place(){return place;},get weather(){return weather;} };
})();
