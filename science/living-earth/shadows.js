const Shadows = (() => {
  const { add,desk,answers,el,spot,mark } = Field;
  const { img } = Earth;
  const part=k=>k==='shade'?document.querySelector('#paper [data-part=shade]'):Motion.part(k);
  const stops = ['morning','midday','evening'];
  add(31,'shadow',1,'find','shadow','Tap the shadow.','It is dark, on the ground.','Yes! The shadow.','tree Sun house');
  add(31,'blocks',1,'find','tree','What blocks the light?', "The light can't go through it.",
    'Yes! The tree blocks the light.','Sun lake shadow');
  add(31,'side',2,'back',null,'Where does the shadow go?','Find the Sun. Go to the other side.','Yes! Away from the Sun.');
  add(31,'sun',3,'back',null,'Where is the Sun?','The Sun is on the other side.','Yes! On the other side.');
  add(32,'short',1,'make','midday','Make the shadow short.','Slide the Sun up high.','Yes! It is shortest at midday.','morning evening');
  add(32,'long',1,'make','morning','Make the shadow long.','Slide the Sun down low.','Yes! A low Sun makes a long shadow.',
    'midday evening',{right:['morning','evening']});
  add(32,'pick',2,'pick','midday','Which is midday?','At midday the shadow is short.','Yes! It is midday.','morning evening');
  add(32,'when',3,'word','midday','When is the shadow shortest?','The Sun is high then.','Yes! At midday.','morning evening');
  add(32,'high',3,'word','short','The Sun is high. What is the shadow like?','Think of midday.','Yes! A high Sun makes a short shadow.','long');
  function vary(q,shuffle,count,counts) {
    q.place='hill';
    const total = Object.keys(counts).filter(id=>id.startsWith('s31-')).reduce((s,id)=>s+counts[id],0);
    q.time = q.example?2:total%2?2:0;
    if (q.kind==='back') {
      q.choices=['left','right'];
      q.sun = q.id==='s31-sun';
      q.answer = (q.time===0)===q.sun?'left':'right';
    }
    if (q.kind==='make') {
      q.choices=stops;
      q.time=q.answer==='midday'?(count%2||q.example?2:0):1;
    }
    if (q.kind==='pick' && q.step===1) q.choices=['midday',shuffle(q.others)[0]];
  }
  // The trunk is 29.4% across the transparent tree sheet. Flatten its
  // silhouette onto the ground about that point, keeping a short noon shadow.
  function matrix(t) {
    const d=t-1, reach = d<0 ? 1.25*d+.12 : 1.03*d+.12;
    return `matrix(${.54-.41*Math.abs(d)},.19,${reach},-.135,0,0)`;
  }
  const sky=(t,arc=true)=>[166+597*t,arc?156+246*(t-1)**2:402];
  const solar=(t,arc)=>sky(t,arc).map((n,i)=>[480,526][i]+(n-[768,512][i])/1.33);
  const position=([x,y])=>[x/15.36,y/10.24];
  let arc,travel;
  function view(q,demo) {
    const high=q.stage===32, t=demo?0:q.kind==='word'?1:q.time;
    return {place:'hill',shadows:q.kind!=='pick'||demo,noLine:true,weather:q.kind==='pick'&&!demo?'still':'sunny',
      sky:{sun:solar(t,high)}};
  }
  function set(t,shadow=true) {
    const [x,y]=solar(t,arc),sun=Motion.pieces.sun,shade=part('shade');
    Object.assign(sun,{x,y});
    if (shade) {
      shade.style.visibility=shadow?'':'hidden';
      shade.firstChild.style.transform=matrix(t);
    }
    Motion.invalidate();
  }
  function hill(t,shadow=true) {
    joining=null;
    const tree=part('tree');
    const shade=part('shade')||Seasons.add('shade',img('tree'),[330,667,150,190]);
    shade.classList.remove('temporary','faint');
    tree.before(shade);
    set(t,shadow);
  }
  let joining;
  function arrive(q) {
    travel=null;
    joining=part('shade');
    if (!q.shadows) {joining?.remove();joining=null;}
    else joining?.classList.remove('faint');
  }
  function drawMotion() {
    if (joining) {
      const t=(Motion.pieces.sun.x-solar(0)[0])*1.33/597;
      joining.firstChild.style.transform=matrix(Math.max(0,Math.min(2,t)));
    }
    if (travel && travel.shade.isConnected) set(travel.time);
  }
  async function move(from,to,ms=1700) {
    if (Paper.still()) Motion.soften();
    const path=travel={time:from,shade:part('shade')};
    Motion.aim(path,'time',to,67*(1000/ms)**2);
    await Seasons.wait(ms);
    if (travel!==path) return;
    travel=null;
    if (path.shade.isConnected) set(to);
  }
  function find(q) {
    const points={shadow:position([q.time?208:782,931]),tree:position(Motion.project(330,660,1.14)),
      Sun:position(sky(q.time,false)),house:position(Motion.project(605,764,1.14)),lake:position(Motion.project(161,706,1))};
    if (q.step<2) {
      for (const k of ['sun','tree','shade']) {
        if (!q.choices.includes({sun:'Sun',tree:'tree',shade:'shadow'}[k])) part(k).classList.add('faint');
      }
      const [left,top,scale]=Motion.project(0,0,1.14);
      const hole=(d,depth)=>{
        const [a,b,z]=Motion.project(0,0,depth),x=(a-left)/scale,y=(b-top)/scale,k=z/scale;
        return '<path transform="translate('+x+' '+y+') scale('+k+')" fill="black" d="'+d+'"/>';
      };
      const holes=q.choices.map(k=>k==='house'?hole(Earth.outlines.house,1.14):k==='lake'?hole(Land.paths.lake,1):'').join('');
      const layer=part('shade');
      layer.insertAdjacentHTML('beforebegin',Earth.svg('<mask id="shade-mask"><rect width="100%" height="100%" fill="white"/>'+holes+'</mask><rect width="100%" height="100%" fill="var(--paper-page)" opacity=".6" mask="url(#shade-mask)"/>'));
      layer.previousSibling.classList.add('temporary','shade-wash');
      layer.previousSibling.animate({opacity:[0,1]},480);
    }
    desk.innerHTML=q.choices.map(k=>spot(k,points[k],'hit shadow-hit '+k)).join('');
  }
  function put(q) {
    const missing = part(q.sun?'sun':'shade');
    missing.style.visibility='hidden';
    const points = q.sun?{left:position(sky(0)),right:position(sky(2))}:{left:[14,90],right:[53,90]};
    Field.rings(q,points,q.sun?Earth.tray('sun'):'<span class="sample-shadow">'+img('tree')+'</span>');
    q.accept=async (k,copy,c)=>{
      await Boards.carry(answers.querySelector('.token'),el(k),copy,null,c.lift);
      missing.style.visibility='';
      desk.replaceChildren();
    };
  }
  function track(q) {
    desk.innerHTML=Earth.svg('<path class="sun-track" d="M166 402Q763 -90 1360 402"/>')+
      stops.map((k,i)=>{
        const [x,y]=position(sky(i));
        return `<button class="sun-stop" data-key="${k}" style="left:${x}%;top:${y}%"><span class="pp-name">${k}</span></button>`;
      }).join('');
    if (!q||q.example) return;
    const listen = new AbortController();
    q.cleanup=()=>listen.abort();
    let start,t=q.time;
    const controlArea=Motion.frame;
    function on(name,fn) {controlArea.addEventListener(name,fn,{signal:listen.signal});}
    on('pointerdown',e=>{
      if (start||e.button!==0||e.target.closest('.pp-name')) return;
      const r=part('sun').getBoundingClientRect();
      if (e.clientX<r.left-60||e.clientX>r.right+60||e.clientY<r.top-60||e.clientY>r.bottom+60) return;
      start={id:e.pointerId,x:e.clientX,t};
    });
    on('pointermove',e=>{
      if (start?.id!==e.pointerId) return;
      const dx=e.clientX-start.x;
      if (!start.drag && Math.abs(dx)<7) return;
      if (!start.drag) {
        controlArea.setPointerCapture(e.pointerId);
        start.drag=true;
      }
      t=Math.max(0,Math.min(2,start.t+dx*1536/desk.clientWidth/597));
      if (!Paper.still()) set(t);
    });
    on('pointercancel',()=>{start=null;});
    on('pointerup',e=>{
      if (start?.id!==e.pointerId) return;
      const drag=start.drag;
      start=null;
      if (!drag || Math.abs(t-Math.round(t))>.22) return;
      const stop=el(stops[Math.round(t)]);
      if (!stop.disabled) stop.click();
    });
    q.accept=q.reject=async k=>{
      const from=t;
      q.time=t=stops.indexOf(k);
      await move(from,t,850);
    };
  }
  async function pull(kind,q,demo) {
    const high=kind==='short';
    const from=high?2:q.time;
    if (!demo && !q.example) {
      desk.replaceChildren();
      $('paper').classList.remove('muted');
      document.querySelector('.shade-wash')?.remove();
      part('sun').classList.remove('faint');
      if (!part('shade')) hill(from);
      else if (high) await move(1,from,900);
      if (high) track();
      Motion.aim(Motion.pieces.sun,'opacity',1);
    }
    const to=high?1:2-from;
    const time=v=>from+(to-from)*v;
    return {node:part('sun'),control:true,segments:high?8:1,
      // Leave the starting stop available for a drag. A tap there finishes on release.
      tap:el=>high&&el.closest('.sun-stop')?.dataset.key==='midday',
      point:v=>sky(time(v),high),paint(v){set(time(v));}};
  }
  function mini(k) {
    return `<span class="mini"><span class="mini-world" style="width:265%;top:-124%;left:-7%">
      <img class="land" alt="" src="${Earth.art('world')}">
      <span class="piece" data-part="shade" style="left:21.48%;top:65.14%;width:9.76%;height:18.55%">
        <img alt="" src="${Earth.art('tree')}" style="transform:${matrix(stops.indexOf(k))}"></span>
      <span class="piece" data-part="tree" style="left:21.48%;top:65.14%;width:9.76%;height:18.55%">${Earth.tree()}</span></span></span>`;
  }
  function draw(q) {
    arc=q.stage===32;
    if (q.kind==='pick') return Boards.lay('pictures shadow-cards',q.choices.map(k=>
      `<button class="pp-card" aria-label="${k}" data-key="${k}">${mini(k)}</button>`).join(''));
    hill(q.kind==='word'?1:q.time);
    if (q.kind==='find') find(q);
    if (q.kind==='back') put(q);
    if (q.kind==='make') track(q);
  }
  const $=Field.$;
  function setup(q) {
    arc=q.stage===32;
    hill(0,false);
    if (q.stage===31) {
      part('sun').hidden=true;
      Seasons.add('cover-sun',img('cloud-a'),[173,395,395,240],$('paper'));
    } else {set(0);track();}
  }
  async function act(q,i,s) {
    if (q.stage===32) {
      if (i===2 || i===3) return move(i-2,i-1,2300);
      if (i===4) return Hands.demo(s,'short',q);
    } else if (i===2) {
      const cloud=$('paper').querySelector('[data-part=cover-sun]');
      part('sun').hidden=false;
      await Seasons.animate(cloud,[{transform:'none'},{transform:'translateX(400%)',opacity:0}],1350);
      cloud.remove();
      desk.innerHTML=Earth.svg('<path d="M248 485L426 719M283 456L526 608M221 494L439 767" stroke="#ffe496" stroke-width="10" stroke-linecap="round" class="beam"/>');
    } else if (i===3) {
      desk.replaceChildren();
      set(0);
      await Seasons.animate(part('shade').firstChild,[{transform:'scale(.03)'},{transform:matrix(0)}],1300);
      Motion.tag({word:'shadow',pin:[495,775],at:[1186,582]});
    } else if (i===4) {
      Motion.clearTags();
      await Hands.demo(s,'swing',{time:0});
    } else if (i===5) await s.tap(Seasons.add('point','',[166,773,10,10]));
  }
  Field.lessons[31]=Field.lessons[32]={vary,draw};
  return {setup,act,view,pull,arrive,drawMotion};
})();
