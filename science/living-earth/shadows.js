const Shadows = (() => {
  const { add,desk,answers,el,spot,mark } = Field;
  const { part,paint,disc,img } = Earth;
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
  const sky = t => [104+373*t,267+154*(t-1)**2];
  function set(t,shadow=true) {
    const [x,y]=sky(t);
    const sun=part('sun'), shade=part('shade');
    if (sun) Object.assign(sun.style,Earth.position([x,y,148,148]));
    if (shade) {
      shade.style.visibility=shadow?'':'hidden';
      shade.firstChild.style.transform=matrix(t);
    }
  }
  function hill(t,shadow=true) {
    paint('still',{hideLine:true});
    const tree=part('tree'), shade=tree.cloneNode(true);
    shade.dataset.part='shade';
    tree.before(shade);
    Earth.add('sun',disc,[...sky(t),148,148]);
    set(t,shadow);
  }
  function move(from,to,ms=1700) {
    const sun=part('sun');
    if (Paper.calm()) { set(to); return Promise.resolve(); }
    return new Promise(resolve=>{
      const start=performance.now();
      function frame(now) {
        if (!sun.isConnected) return resolve();
        const f=Math.min(1,Math.max(0,(now-start)/ms));
        set(from+(to-from)*(.5-.5*Math.cos(Math.PI*f)));
        if (f===1) resolve();
        else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }
  const position = ([x,y])=>[x/9.6,(y-170)/6.4];
  function find(q) {
    const points={shadow:position([q.time?173:491,775]),tree:position([330,660]),Sun:position(sky(q.time)),
      house:position([605,764]),lake:position([161,706])};
    if (q.step<2) {
      for (const k of ['sun','tree','shade']) {
        if (!q.choices.includes({sun:'Sun',tree:'tree',shade:'shadow'}[k])) part(k).classList.add('faint');
      }
      const holes = q.choices.map(k=>k==='house'?Earth.outlines.house:k==='lake'?Land.paths.lake:'').join(' ');
      $('layers').insertAdjacentHTML('afterbegin',Earth.svg(`<path d="M0 0H1536V1024H0Z ${holes} ${Land.front}" fill-rule="evenodd" fill="var(--paper-page)" opacity=".6"/>`));
    }
    desk.innerHTML=q.choices.map(k=>spot(k,points[k],'hit shadow-hit '+k)).join('');
  }
  function put(q) {
    const missing = part(q.sun?'sun':'shade');
    missing.style.visibility='hidden';
    const points = q.sun?{left:position(sky(0)),right:position(sky(2))}:{left:[16,87],right:[52,87]};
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
    if (!q) return;
    const control=desk.querySelector('.sun-stop').parentElement;
    const listen = new AbortController();
    const event = (name,fn) => control.addEventListener(name,fn,{signal:listen.signal});
    q.cleanup=()=>listen.abort();
    let pointer;
    event('pointerdown',e=>{
      if (pointer!=null || e.target.closest('button')!==el(stops[q.time]) || e.target.closest('.pp-name')) return;
      pointer=e.pointerId;
      control.setPointerCapture(pointer);
    });
    const time=e=>{
      const r=desk.getBoundingClientRect();
      return Math.min(2,Math.max(0,((e.clientX-r.left)*960/r.width-104)/373));
    };
    event('pointermove',e=>{ if (pointer===e.pointerId) set(time(e)); });
    event('pointercancel',()=>{ if (pointer!=null) set(q.time); pointer=null; });
    event('pointerup',e=>{
      if (pointer!==e.pointerId) return;
      pointer=null;
      const stop=el(stops[Math.round(time(e))]);
      set(q.time);
      if (!stop.disabled) stop.click();
    });
    q.accept=q.reject=async k=>{
      const start=q.time;
      q.time=stops.indexOf(k);
      await move(start,q.time,850);
    };
  }
  function mini(k) {
    return `<span class="mini"><span class="mini-world" style="width:160%;top:-26.5625%;left:0">
      <img class="land" alt="" src="${Earth.art('world')}">
      <span class="piece" data-part="shade" style="left:21.48%;top:65.14%;width:9.76%;height:18.55%">
        <img alt="" src="${Earth.art('tree')}" style="transform:${matrix(stops.indexOf(k))}"></span>
      <span class="piece" data-part="tree" style="left:21.48%;top:65.14%;width:9.76%;height:18.55%">${img('tree')}</span></span></span>`;
  }
  function draw(q) {
    if (q.kind==='pick') return Boards.lay('pictures shadow-cards',q.choices.map(k=>
      `<button class="pp-card" aria-label="${k}" data-key="${k}">${mini(k)}</button>`).join(''));
    hill(q.kind==='word'?1:q.time);
    if (q.kind==='find') find(q);
    if (q.kind==='back') put(q);
    if (q.kind==='make') track(q);
  }
  const $=Field.$;
  function setup(q) {
    hill(0,false);
    if (q.stage===31) {
      part('sun').hidden=true;
      Earth.add('cloud-a',img('cloud-a'),[172,376,290,160]);
    } else {set(0);track();}
  }
  async function act(q,i,s) {
    if (q.stage===32) {
      if (i===2 || i===3) return move(i-2,i-1,2300);
      if (i===4) {
        await s.go(part('sun'));
        s.hold(true);
        const r=desk.getBoundingClientRect();
        await s.go(el('midday'),{low:.5,ms:1700,move(x) {
          set(Math.max(1,Math.min(2,((x-r.left)*960/r.width-104)/373)));
        }});
        set(1);
        s.hold(false);
      }
    } else if (i===2) {
      await Earth.slide('cloud-a',true);
      part('sun').hidden=false;
      $('layers').insertAdjacentHTML('beforeend',Earth.svg('<path d="M156 474L261 626M168 465L308 585M140 488L263 680" stroke="#ffe496" stroke-width="10" stroke-linecap="round" class="beam"/>'));
    } else if (i===3) {
      $('layers').querySelector('.beam').remove();
      set(0);
      await Seasons.animate(part('shade').firstChild,[{transform:'scale(.03)'},{transform:matrix(0)}],1300);
      Earth.tag({word:'shadow',pin:[495,775],at:[757,565]});
    } else if (i===4) {
      Earth.tag();
      await move(0,2,2800);
    } else if (i===5) await s.tap(Earth.add('point','',[166,773,10,10]));
  }
  Field.lessons[31]=Field.lessons[32]={vary,draw};
  return {setup,act};
})();
