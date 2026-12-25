// gust, see-inside (seeInside) and pull use the same rail and paper hand as the other handles.
// rise(world, points, options) colours a route by distance. Use paint(t) for a tab or play(ms).
// dust(world, carrier, count) transfers grains between board points and a moving paper piece.
// Moves.rewind draws the film strip and scrubs between now and then.
// Moves.roll turns a cover onto its other face. Moves.returnHome lowers it again.
// Moves.cane(id, x, base, top, mark) gives the tab one step along a five-mark cane.
// Moves.climb continues a first pull, one mark at a time, in either direction.
// Moves.days(board, speed) runs the usual night and morning without moving the camera.
// A rail is a polyline in painting coordinates, with one point per stop.
// Wheels measure a continuous angle instead, including across the join.
// fold: panels of art, one stop per stage. lens: start [x,y], patches [{at:[x,y,r],art}].
// peep: a lifting card with a circular window [x,y,r].
const Moves = (() => {
  const clamp = (v, max = 1) => Math.max(0, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function along(points, t) {
    const i = Math.min(Math.floor(t), points.length - 2);
    return points[i].map((a, j) => lerp(a, points[i + 1][j], t - i));
  }

  // A hinged strip below the scene. The right edge is also the rail.
  function fold(w, panels) {
    const strip = document.createElement('div');
    strip.className = 'concertina';
    w.pieces.querySelector('.concertina')?.remove();
    w.pieces.append(strip);
    const width = 760 / panels.length;
    const rail = panels.map((art,i) => {
      const panel = document.createElement('span');
      const picture = new Image();
      picture.src = Garden.url(art);
      panel.style.width = width/9 + '%';
      panel.append(picture);
      strip.append(panel);
      return [56 + width*(i+1), 516];
    });
    function draw(n) {
      [...strip.children].forEach((panel,i) => {
        const f = clamp(n+1-i);
        panel.style.left = (40 + width*Math.min(i,n+1))/9 + '%';
        panel.style.transform = 'rotateY(' + (i%2 ? 1 : -1)*Math.acos(f) + 'rad)';
        panel.style.filter = 'brightness(' + (.6+.4*f) + ')';
      });
    }
    return {rail,draw};
  }

  // A free two-dimensional drag. Stops are for taps, Ollie and the helping hand.
  function lens(w, {start, patches, radius=112, can, label}) {
    const glass = document.createElement('div'), button = document.createElement('button');
    glass.className = 'glass';
    w.pieces.querySelector('.glass')?.remove();
    w.pieces.append(glass);
    button.className = 'thumb';
    button.dataset.move = 'lens';
    button.setAttribute('aria-label',label);
    w.targets.append(button);
    const art = new Image();
    const optic=document.createElement('span');
    optic.className='optic';
    optic.append(art);
    glass.append(optic);
    let pos=start, stop=0, drag, moving=false;
    const points=[start,...patches.map(p=>p.at)];
    function draw([x,y]) {
      pos=[x,y];
      Garden.box(glass,[x,y,radius*2]);
      button.style.left=Math.max(67,x-radius*1.04)/9+'%';
      button.style.top=Math.min(534,y+radius*1.04)/6+'%';
      const index=patches.findIndex(({at:[u,v,r=95]})=>Math.hypot(x-u,y-v)<=r);
      art.hidden=index<0;
      if(index>=0) {
        const patch=patches[index];
        if(art.dataset.art!==patch.art) {
          art.dataset.art=patch.art;
          art.src=Garden.url(patch.art);
        }
        art.style.translate=(patch.at[0]-x)*.18+'% '+(patch.at[1]-y)*.18+'%';
      }
      return index+1;
    }
    async function go(to,demo=false,dest=points[to]) {
      moving=true;
      const from=pos;
      if(demo===true) {
        const hand=new Image();
        hand.className='guide';
        hand.src=Garden.url('hand');
        button.append(hand);
      }
      if(!Paper.calm()){
        const start=performance.now();
        await new Promise(resolve=>requestAnimationFrame(function tick(now){
          const t=clamp((now-start)/(demo?1250:380));
          draw(along([from,dest],t*t*(3-2*t)));
          if(t<1 && button.isConnected) requestAnimationFrame(tick);
          else resolve();
        }));
      }
      button.replaceChildren();
      stop=draw(dest);
      if(Paper.calm())await Garden.motion(glass,[]);
      if(stop && button.isConnected)await control.onChange?.(stop);
      moving=false;
    }
    const ready=()=>!moving && (!can || can());
    const next=()=>go(stop%patches.length+1);
    button.onclick=e=>{if(!e.detail && ready())next();};
    button.onpointerdown=e=>{
      if(!ready() || drag || e.button)return;
      button.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:pos};
    };
    button.onpointermove=e=>{
      if(e.pointerId!==drag?.id)return;
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
      if(!drag.to && Math.hypot(dx,dy)<5)return;
      drag.to=[clamp(drag.from[0]+dx*900/w.frame.clientWidth,900),clamp(drag.from[1]+dy*600/w.frame.clientHeight,600)];
      if(!Paper.calm())draw(drag.to);
    };
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
      if(e.pointerId!==drag?.id)return;
      const {to,from}=drag;
      drag=null;
      if(e.type!=='pointerup')draw(from);
      else if(to)go(0,false,to);
      else next();
    };
    draw(pos);
    const control={button,go,next,demo:n=>go(n,true),get stop(){return stop;},get position(){return stop;}};
    return control;
  }

  function peep(w,[x,y,r,detail]) {
    const layers=[w.labels];
    if(detail){
      const close=Garden.box(new Image(),[x,y,2.7*r]);
      close.src=Garden.url(detail);
      close.alt='';
      w.pieces.append(close);
      layers.push(close);
    }
    const card=document.createElement('div');
    card.className='peep';
    card.style.maskImage='radial-gradient(circle at '+x/9+'% '+y/6+'%,transparent '+r/9+'cqw,black '+(r+2)/9+'cqw)';
    w.pieces.append(card);
    return async up=>{
      const frames=[{translate:'0 0'},{translate:'0 -103%'}];
      if(!up)frames.reverse();
      await Promise.all([card,...layers].map(async el=>{
        await Garden.motion(el,frames,720);
        el.style.translate=frames[1].translate;
      }));
    };
  }

  function mount(w, kind, options) {
    if (kind === 'lens') return lens(w,options);
    const strip = kind === 'fold' && fold(w,options.panels);
    const {
      rail = strip.rail,
      layers = [],
      center,
      radius,
      paint,
      settle,
      label = kind
    } = options;
    const wheel = kind === 'wheel';
    const end = wheel ? 4 : rail.length - 1;
    let value = options.start || 0,
      previous = value,
      stop = value,
      direction = 1,
      gesture, run = 0, moving = false;
    const b = document.createElement('button');
    b.className = 'thumb';
    b.dataset.move = kind;
    b.setAttribute('aria-label', label);
    w.targets.append(b);

    const norm = t => wheel ? ((t % 4) + 4) % 4 : clamp(t, end);

    function draw(t) {
      value = t;
      const n = norm(t),
        theta = t * Math.PI / 2;
      const [x, y] = wheel ? [center[0] + radius * Math.cos(theta), center[1] + radius * Math.sin(
        theta)] : along(rail, n);
      b.style.left = 'clamp(max(40px,6%),' + x / 9 + '%,min(94%,100% - 40px))';
      b.style.top = 'clamp(max(40px,9%),' + y / 6 + '%,min(91%,100% - 40px))';
      b.dataset.value = n.toFixed(3);
      const [front, other] = layers;
      switch (kind) {
        case 'fold': strip.draw(n); break;
        case 'wheel':
          front.style.rotate = t * 90 + 'deg';
          break;
        case 'flap':
          front.classList.add('fold');
          front.style.transform = 'perspective(900px) rotateX(' + (-172 * n) + 'deg)';
          break;
        case 'swing':
          front.classList.add('swing');
          front.style.rotate = (options.angle ?? -74) * n + 'deg';
          break;
        case 'doors':
        case 'halves': {
          const distance = n * (options.travel ?? 100);
          front.style.translate = -distance + '% 0';
          other.style.translate = distance + '% 0';
          break;
        }
        case 'tab':
          front.style.translate = '0 ' + (n * (options.travel ?? -100)) + '%';
          break;
        case 'path': {
          const [px, py] = along(options.path, n);
          front.style.left = px / 9 + '%';
          front.style.top = py / 6 + '%';
          front.style.translate = '-50% -50%';
        }
      }
      paint?.(n);
    }
    async function go(to, demo = false) {
      moving = true;
      const id = ++run,
        from = value;
      if (demo === true) {
        const hand = new Image();
        hand.src = Garden.url('hand');
        hand.className = 'guide';
        b.append(hand);
        await Garden.wait(350);
      }
      if (Paper.calm()) {
        draw(to);
        await Garden.motion(w.pieces, []);
      } else if (from !== to) {
        const start = performance.now(),
          duration = options.ms || (demo ? 1250 : 360);
        await new Promise(resolve => {
          function tick(now) {
            if (id !== run || !b.isConnected) return resolve();
            const f = clamp((now - start) / duration);
            draw(lerp(from, to, f * f * (3 - 2 * f)));
            if (f < 1) requestAnimationFrame(tick);
            else resolve();
          }
          requestAnimationFrame(tick);
        });
      }
      if (run !== id || !b.isConnected) return;
      draw(to);
      b.replaceChildren();
      moving = false;
      if (to !== stop) {
        previous = stop;
        stop = to;
        if (!wheel && (stop === end || stop === 0)) direction = stop ? -1 : 1;
        Feel.snap();
        await settle?.(norm(stop));
        await control.onChange?.(norm(stop));
      }
    }

    function point(e) {
      const r = w.frame.getBoundingClientRect();
      return [(e.clientX - r.x) * 900 / r.width, (e.clientY - r.y) * 600 / r.height];
    }
    const angle = ([x, y]) => Math.atan2(y - center[1], x - center[0]) * 2 / Math.PI;

    function nearest(x, y) {
      let best = Infinity,
        at = 0;
      rail.slice(1).forEach(([u, v], i) => {
        const [a, b] = rail[i], dx = u - a, dy = v - b;
        const f = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy));
        const d = Math.hypot(x - a - f * dx, y - b - f * dy);
        if (d < best) {
          best = d;
          at = i + f
        }
      });
      return at;
    }

    function next() {
      return go(stop + direction)
    }
    b.onclick = e => {
      if (!moving && !e.detail && (!options.can || options.can())) return next()
    };
    b.onkeydown = e => {
      if (!wheel || moving || (options.can && !options.can())) return;
      const delta = {ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1}[e.key];
      if (!delta) return;
      e.preventDefault();
      go(stop + delta);
    };
    b.onpointerdown = e => {
      if (options.can && !options.can()) return;
      if (moving || e.button || gesture) return;
      ++run;
      b.setPointerCapture(e.pointerId);
      const start = point(e);
      gesture = {
        id: e.pointerId,
        start,
        source: wheel ? angle(start) : along(rail, value),
        to: value
      };
    };
    b.onpointermove = e => {
      const g = gesture;
      if (g?.id !== e.pointerId) return;
      const p = point(e),
        dx = p[0] - g.start[0],
        dy = p[1] - g.start[1];
      if (!g.drag && Math.hypot(dx, dy) < 9) return;
      g.drag = true;
      if (wheel) {
        const a = angle(p);
        g.to += ((a - g.source + 6) % 4) - 2;
        g.source = a;
      } else {
        g.to = nearest(g.source[0] + dx, g.source[1] + dy);
        if (strip) g.to = Math.min(stop+1,Math.max(stop-1,g.to));
      }
      if (!Paper.calm()) draw(g.to);
    };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = e => {
      if (gesture?.id !== e.pointerId) return;
      const g = gesture;
      gesture = null;
      if (e.type !== 'pointerup') go(stop);
      else if (g.drag) go(Math.round(g.to));
      else next();
    };
    draw(value);
    const control = {
      button: b,
      go,
      next,
      demo: to => go(to, true),
      get previous() { return previous; },
      get position() { return stop; },
      get stop() {
        return norm(stop)
      }
    };
    return control;
  }
  return {
    mount, peep
  };
})();

// Keep the sky, shadows and timings from Nature, even in a close-up.
Moves.days = (b, speed = 3) => Nature.days({ ...b.world, look: async () => {} }, speed);

Moves.cane = (id, x, base, top, mark = 0) => {
  const point = n => [x, base + (top - base) * n / 5];
  return Book.handle('tab', point(mark), point(mark + 1), { layers: [id], travel: 0, ms: 720 });
};

Moves.climb = async (b, id, x, base, top, change) => {
  // The board has already guided the first pull, including its usual quiet help.
  const w = b.world;
  b.clearSpots();
  await change(1, 0);
  for (let mark = 1; mark < 5;) {
    const stick = w.get(id);
    if (!stick) return;
    const step = Moves.cane(id, x, base, top, mark);
    const next = await new Promise(resolve => {
      const tab = Moves.mount(w, 'tab', {
        ...step, layers: [stick], label: id, can: () => true,
        settle: t => { if (t === 1) resolve(mark + 1); }
      });
      const el = tab.button;
      el.dataset.handle = id;
      let start;
      function back(e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        resolve(mark - 1);
      }
      el.addEventListener('keydown', e => {
        if (mark && e.key === 'ArrowDown') back(e);
      }, true);
      el.addEventListener('pointerdown', e => { start = e.clientY; }, true);
      el.addEventListener('pointermove', e => {
        if (mark && e.buttons && e.clientY > start + 14) back(e);
      }, true);
      tab.button.focus({ preventScroll: true });
      // The same quiet reminder and hand as a single pull.
      const help = setTimeout(() => { if (el.isConnected) tab.next(); }, 36000);
      const observer = new MutationObserver(() => {
        if (!el.isConnected) {
          observer.disconnect();
          clearTimeout(help);
          resolve(null);
        }
      });
      observer.observe(w.targets, { childList: true });
    });
    if (next == null) return;
    w.targets.querySelector('[data-handle="' + id + '"]')?.remove();
    await change(next, mark);
    mark = next;
  }
};

Moves.rewind = (b, t, pictures, paint) => {
  const w=b.world;
  if(!w.pieces.querySelector('.time-strip')){
    const strip=document.createElement('div');
    strip.className='time-strip';
    strip.dataset.piece='strip';
    for(const art of pictures){
      const image=document.createElement('img');
      image.src=Garden.url(art);image.alt='';
      strip.append(image);
    }
    w.pieces.append(strip);
  }
  paint(w,t);
};

// A curved path, with the contact edge changing halfway round. Keep both
// faces on the same axis so that the ground is uncovered continuously.
Moves.roll = (b,id,t,dx,dy) => {
  const turn=Math.sin(t*Math.PI),side=Math.sign(dx);
  for(const [face,back] of [[id,false],[id+'Back',true]]){
    const el=b.world.get(face);
    if(!el)continue;
    el.style.visibility=(t>=.5)===back?'visible':'hidden';
    el.style.translate=(dx*t)+'% '+(dy*t-38*turn)+'%';
    el.style.rotate=side*turn*8+'deg';
    el.style.scale='1 '+Math.abs(Math.cos(t*Math.PI));
    el.style.filter='brightness('+(1-.19*turn)+')';
  }
};

Moves.returnHome = async (b, paint, ms=1250) => {
  const start=performance.now(),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pieces=b.world.pieces;
  if(calm){
    await Garden.motion(pieces,[{opacity:1},{opacity:.45}],200);
    paint(0);
    await Garden.motion(pieces,[{opacity:.45},{opacity:1}],200);
    return;
  }
  await new Promise(resolve=>{
    function frame(now){
      const t=Math.min(1,Math.max(0,(now-start)/ms));
      paint((1+Math.cos(Math.PI*t))/2);
      if(t===1)resolve();else requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
};

// Paths use the same 900 by 600 coordinates as the paper pieces.
Moves.rise = (w, points, {colour='#168ac8', width=9, size=10, count=3, grain=false}={}) => {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 900 600');
  svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  w.pieces.append(svg);
  function shape(kind,attrs){
    const el=document.createElementNS(svg.namespaceURI,kind);
    for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
    svg.append(el);return el;
  }
  const line=shape('path',{d:'M'+points.join(' L'),fill:'none',stroke:colour,
    'stroke-width':width,'stroke-linecap':'round',opacity:.57});
  const length=line.getTotalLength();
  line.style.strokeDasharray=length;
  const drops=Array.from({length:count},()=>shape('path',{
    d:grain?'M-8 -5L1 -10L10 -3L7 8L-5 9Z':'M0 -13Q17 7 0 10Q-17 7 0 -13',
    fill:grain?'#fffbea':colour,stroke:grain?'#be9058':'#d7f8ff','stroke-width':2
  }));
  function paint(t){
    const head=t*(1+.14*(count-1));
    line.style.strokeDashoffset=length*(1-Math.min(1,head));
    drops.forEach((el,i)=>{
      const f=head-i*.14,{x,y}=line.getPointAtLength(f*length);
      el.setAttribute('transform','translate('+x+' '+y+') scale('+size/10+')');
      el.style.opacity=Math.max(0,Math.min(1,f*22,(1-f)*19));
    });
  }
  paint(0);
  async function play(ms=1800){
    if(Kit.sensory().calmVisuals){
      for(const t of [.3,.6,1]){
        paint(t);await Garden.motion(svg,[{opacity:.45},{opacity:1}],ms/3);
      }
      return;
    }
    const start=performance.now();
    await new Promise(done=>{
      function tick(now){
        const t=Math.min(1,(now-start)/ms);
        paint(t);if(t<1 && svg.isConnected)requestAnimationFrame(tick);else done();
      }
      requestAnimationFrame(tick);
    });
  }
  return {paint,play,remove:()=>svg.remove()};
};

// The carrier is a wrapper. Its path, size and direction can change while
// the grains stay on the same patch of fur.
Moves.dust = (w,carrier,count=8) => {
  const grains=Array.from({length:count},(_,i)=>{
    const el=document.createElement('i');
    el.style.cssText='position:absolute;width:1.85%;aspect-ratio:1;background:radial-gradient(circle at 35% 25%,#fff3a3,#ffce21 48%,#da7c0d);border-radius:54% 46% 60% 40%;box-shadow:0 1px 2px #734113;translate:-50% -50%;pointer-events:none';
    return el;
  });
  function place(el,parent,x,y){
    parent.append(el);el.style.left=x+'%';el.style.top=y+'%';
    el.style.width=parent===carrier?'9%':'1.85%';
  }
  function scatter(el,i,[x,y]){
    const angle=i*2.4,r=7*Math.sqrt(i+1);
    place(el,w.pieces,(x+r*Math.cos(angle))/9,(y+r*Math.sin(angle))/6);
  }
  function stick(el,i){
    place(el,carrier,29+(i%4)*9,61+Math.floor(i/4)*11+(i%2)*3);
  }
  async function transfer(list,to){
    for(const [i,el] of list.entries()){
      const before=el.getBoundingClientRect();to(el,i);
      const after=el.getBoundingClientRect();
      await Garden.motion(el,[{transform:'translate('+(before.x-after.x)+'px,'+(before.y-after.y)+'px)'},{transform:'none'}],130);
    }
  }
  return {
    scatter:at=>grains.forEach((el,i)=>scatter(el,i,at)),
    stick:()=>grains.forEach(stick),
    collect:()=>transfer(grains,stick),
    leave:(at,n=5)=>transfer(grains.filter(el=>el.parentNode===carrier).slice(0,n),(el,i)=>scatter(el,i,at))
  };
};

// Each traveller starts at its own release point. A tug can be stopped
// anywhere, so the grass, flight and spin are all functions of the same tab.
Moves.gust = (grass,seeds,from=[125,70],to=[764,70]) => {
  const paint=(b,t)=>{
    for(const id of grass){
      const el=b.world.get(id);
      el.style.transformOrigin='bottom';
      el.style.transform='skewX('+(-26*Math.min(1,4*t)*(1-.74*t**6))+'deg)';
    }
    seeds.forEach(([id,kind,dx,dy,delay=.16],i)=>{
      const el=b.world.get(id),u=Math.max(0,(t-delay)/(1-delay)),arc=Math.sin(u*Math.PI);
      const fall=kind==='drop',spin=kind==='spin';
      const x=fall?0:dx*u*(2-u),y=fall?dy*u*u:dy*u-arc*(spin?38:130);
      el.style.left=(+el.dataset.windX+x)/9+'%';
      el.style.top=(+el.dataset.windY+y)/6+'%';
      el.style.transformOrigin=spin?'17% 76%':'50% 45%';
      el.style.rotate=(spin?u*1080:fall?0:arc*26*Math.sin(9*u+i))+'deg';
    });
  };
  return Book.handle('gust',from,to,{ms:2700,layers:[...grass,...seeds.map(s=>s[0])],paint(b,t){
    for(const [id] of seeds){
      const el=b.world.get(id);
      el.dataset.windX??=parseFloat(el.style.left)*9;
      el.dataset.windY??=parseFloat(el.style.top)*6;
    }
    paint(b,t);
  }});
};

// A window onto a second registered layer, with no change of scale.
// The box is in board coordinates, the clip is local to the picture.
Moves.seeInside = (id,art,inside,at,frame=at,start=-frame[2]/2) => {
  const [x,y,w,h]=at,[cx,cy,width,height]=frame;
  const cut=X=>'inset('+[(cy-height/2-y+h/2)*100/h,(x+w/2-X-width/2)*100/w,
    (y+h/2-cy-height/2)*100/h,(X-width/2-x+w/2)*100/w].map(v=>Math.max(0,v)+'%').join(' ')+')';
  const windowAt=X=>[X,cy,width+16,height+16];
  const inner=id+'Inside',edge=id+'Frame',p=Book.piece;
  const scene=(X=cx)=>[p(id,at,art),p(inner,at,inside,{clipPath:cut(X)}),
    p(edge,windowAt(X),'@viewFrame',{objectFit:'fill'})];
  function paint(b,t){
    const X=start+(cx-start)*t;
    b.world.get(inner).style.clipPath=cut(X);
    Garden.box(b.world.get(edge),windowAt(X));
  }
  const railY=Math.min(520,cy+height/2+25);
  const tab=Book.handle('see-inside',[97,railY],[Math.min(793,cx+width*.36),railY],
    {layers:[inner,edge],paint,ms:2300});
  return {scene:scene(),closed:scene(start),tab,paint};
};

// Rigid segments rotate about a common pin. The flexor spans two
// attachments. The extensor runs over the outside of the joint.
Moves.pull = ({pivot:[x,y],length:r,lower,flex,extend,angle=88,from,to}) => {
  function paint(b,t){
    const a=angle*t*Math.PI/180;
    for(const id of lower){
      const el=b.world.get(id);
      el.style.transformOrigin='50% 0%';
      el.style.rotate=angle*t+'deg';
    }
    function fibre(id,x1,y1,x2,y2,thick){
      const el=b.world.get(id),dx=x2-x1,dy=y2-y1;
      Garden.box(el,[(x1+x2)/2,(y1+y2)/2,thick,Math.hypot(dx,dy)]);
      el.style.rotate=Math.atan2(-dx,dy)+'rad';
    }
    const arm=.71*r,offset=r*.2;
    fibre(flex,x-offset,y-arm,x-arm*Math.sin(a)-offset*Math.cos(a),
      y+arm*Math.cos(a)-offset*Math.sin(a),r*(.18+.17*t));
    fibre(extend,x+offset,y-r*(.58+.27*t),x+offset,y+.06*r,r*(.3-.15*t));
  }
  return {paint,tab:Book.handle('pull',from,to,{layers:[...lower,flex,extend],paint,ms:1640})};
};
