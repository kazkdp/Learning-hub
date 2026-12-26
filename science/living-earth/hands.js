// The hand gets its own turn, outside the scored question and its tap guard.
const Hands = (() => {
  const M=Motion, frame=M.frame, $=id=>document.getElementById(id);
  let count=0, last=-Infinity, total=0, turn;
  function due(item) {
    const {q}=item;
    if (q.example) return false;
    if (item.hadMiss || item.missed.size || count-last<=5 || total>=3) return false;
    const kind=['s1-cloud','s1-rain','s1-from'].includes(q.id)?'carry':
      ['s2-wind','s2-make-wind'].includes(q.id)?'swipe':
      q.id==='s4-melt'?'warm':q.stage===5?(q.answer==='day'?'down':'up'):
      q.stage===6 && !q.garden && q.kind!=='sort'?'tab':q.stage===7 && q.answer==='fog'?'wipe':
      q.stage===8 && !q.garden && !q.piece && ['spring','autumn'].includes(q.answer)?q.answer:q.stage===9?'ring':q.stage===11&&!q.predict?'arc':
      ['s13-hill','s13-mountain','s13-high'].includes(q.id)?'hill':
      ['s14-river','s14-downhill'].includes(q.id)?'river':
      ['s15-coast','s15-beach','s15-cliff'].includes(q.id)?'coast':
      ['s22-fill','s22-more','s22-tool-rain'].includes(q.id)?'gauge':q.stage===23?'spin':
      q.stage===25&&q.kind!=='order'?'grass':q.id==='s29-next1'?'mud':
      q.stage===31&&q.id!=='s31-blocks'?'swing':
      q.stage===32&&q.kind!=='make'?'short':q.stage>=42?YearFive.practice[q.stage]?.(q):WaterHands.kind(q);
    // A mountain pull needs both pieces, and a river trip must reach the sea.
    if (kind==='hill' && !['world','uplands'].includes(q.place) ||
        kind==='river' && !['world','waters'].includes(q.place)) return false;
    if (kind) { last=count; total++; }
    return kind;
  }
  const noise=paperNoise();
  function stop() {
    if (!turn) return;
    driving=null; turn.events.abort();
    clearTimeout(turn.timer);
    turn=null;
    frame.classList.remove('by-hand');
    frame.removeAttribute('tabindex');
    frame.removeAttribute('aria-label');
    delete frame.dataset.hand;
    M.wander(null);
  }
  function idle(t) {
    clearTimeout(t.timer);
    if (t.done || $('panel').open || document.hidden) return;
    t.timer=setTimeout(()=>{
      if (turn!==t || t.done) return;
      if (t.repeat) return complete(t,false);
      t.repeat=true;
      t.say(t.line);
      const node=t.path?.node || M.part(t.kind==='carry'?'cloud':'tree');
      Seasons.animate(node,[{scale:1},{scale:1.05},{scale:1}],900);
      idle(t);
    },12000);
  }
  function instruction(t,line) {
    t.line=line;
    frame.setAttribute('aria-label',line);
    $('line').textContent=line;
    t.say(line);
    t.repeat=false;
    idle(t);
  }
  function wander() {
    if (Paper.still()) return;
    const cloud=M.pieces.cloud,start=cloud.x,y=cloud.y;
    const [x,,w]=Earth.views[M.place];
    let phase=0,time=0;
    M.wander(dt=>{
      time+=dt;
      if (time>=14) return M.wander(null);
      phase+=dt*.42*Math.min(1,(14-time)/3);
      M.move(cloud,Math.max(x+164,Math.min(x+w-164,start+Math.sin(phase)*w*.21)),y+Math.sin(phase*2)*32,9);
    });
  }
  function caught(t,manual) {
    if (t.carrying) return;
    M.wander(null);
    t.carrying=true;
    M.lift(true);
    if (manual) noise(300,.4,.1);
    frame.dataset.hand='carry';
  }
  async function water(wait,valid) {
    M.wander(null);
    M.soften();
    M.move(M.pieces.cloud,335,400,40);
    await wait(540);
    if (!valid()) return;
    M.lift(false);
    await wait(460);
    if (valid()) M.fall('rain');
  }
  async function complete(t,manual) {
    if (turn!==t || t.done) return;
    t.done=true;
    clearTimeout(t.timer);
    if (t.path) return finishPath(t,manual);
    const carry=t.kind==='carry',live=()=>turn===t;
    if (carry) {
      if (!t.carrying) caught(t,manual);
      await t.wait(850);
      if (!live()) return;
      await water(t.wait,live);
      if (manual && live()) noise(2400,2.6,.03);
    } else {
      if (manual) noise(420,2.5,.12);
      M.gust(true,true);
    }
    if (!live()) return;
    const line=t.item.q.example?'Yes! It is raining.':carry?'Rain falls from the cloud.':'The wind moves the tree.';
    await t.feedback(line,3000);
    if (!live()) return;
    stop();
    t.finish(t.item);
  }
  async function run(kind,item,context) {
    const t=turn={kind,item,...context,events:new AbortController()};
    item.busy=true;
    M.reset();
    $('answers').replaceChildren();
    $('answers').className='';
    $('feedback').textContent='';
    if (!['carry','swipe'].includes(kind)) return runPath(t);
    const carry=kind==='carry';
    if (carry) M.fall('');
    else M.gust(false);
    // Both teaching lines need the tree in view.
    if (M.place==='sea') {
      M.soften();
      if (carry) M.move(M.pieces.cloud,540,310,120);
      M.cameraTo('hill');
      await M.settleCamera();
    } else if (!carry) await t.wait(610);
    if (turn!==t) return;
    frame.classList.add('by-hand');
    frame.dataset.hand=carry?'catch':'swipe';
    frame.tabIndex=0;
    if (carry) wander();
    instruction(t,carry?Weather.carryLine:'Swipe to make wind.');
    listenWeather(t,frame,M,caught,idle,complete);
  }
  async function demoCatch(s) {
    M.fall('');
    wander();
    await s.go(M.part('cloud'),{low:.5});
    M.wander(null);
    await s.tap(M.part('cloud'),{quick:true});
    s.hold(true);M.lift(true);
  }
  async function demoCarry(s) {
    const target=M.destination('rain',{place:'world'});
    Object.assign(target.style,Earth.position([335,400,20,20]));
    await s.go(target,{ms:1650,low:.5,move(x,y){
      if (!Paper.still()) M.move(M.pieces.cloud,...M.local(x,y),120);
    }});
    target.remove();
    s.hold(false);
    await water(s.wait,()=>true);
  }
  async function demoSwipe(s) {
    await s.go(M.part('tree'),{low:.5});
    s.hold(true);
    await s.go(M.part('boat'),{low:.5,ms:1150});
    s.hold(false);M.gust(true,true);
  }
  const S=Seasons;
  const lines={
    hill:['Pull the hill up.'],mountain:['Pull the mountain up.','A mountain is higher than a hill.'],
    river:['Follow the river.','A river runs into the sea.'],
    coast:['Follow the coast.','The coast is where land meets sea.'],
    tip:['Slide the handle. Look from above.'],
    gauge:['Take the rain cloud to the gauge.','More rain, more water in the gauge.'],
    spin:['Spin the Earth.','The Earth is round.'],
    grass:['Peel back the grass.'],soil:['Peel back the soil.','Soil is under grass, and rock is under soil.'],
    mud:['Cover the shell with mud.','Mud covers the shell.'],
    swing:['Pull the Sun across.','A shadow is on the other side from the Sun.'],
    short:['Pull the Sun up high.','High Sun, short shadow.'],
    ...WaterHands.lines,
    ...YearFive.lines,
    warm:['Move the cloud away.','The Sun warms the ice. It melts.'],
    down:['Pull the Sun down.','Now it is night.'],up:['Pull the Sun up.','Now it is day.'],
    tab:['Pull the tab.','It is the same tree.'],wipe:['Wipe the fog.','Fog hides things far away.'],
    spring:['Swipe to make wind.','Petals fall in spring.'],
    autumn:['Swipe to make wind.','Leaves fall in autumn.'],
    ring:['Go round the ring.',''],arc:['Pull the Sun across.','Summer days are long.','Winter days are short.']
  };
  let driving;
  function paint() { if (driving) driving.paint(Math.max(0,Math.min(1,driving.amount))); }
  function follow(path,t,speed) {
    path.progress=t;
    M.aim(path,'amount',t,speed);
  }
  async function prepare(t) {
    const {kind,q,demo}=t;
    $('pin').replaceChildren();
    if (YearFive.hands[kind]) return YearFive.hands[kind](q,demo);
    if (WaterHands.lines[kind]) return WaterHands.prepare(kind,q,demo);
    if (kind==='tip') return Bird.handle();
    if (Worlds.maps[q.place] && ['hill','mountain','river','coast'].includes(kind)) {
      Field.desk.replaceChildren();
      return kind==='hill'||kind==='mountain'?WorldHands.pop(kind,q,demo):WorldHands.follow(kind,q);
    }
    if (kind==='coast' && q.place==='world') await S.visit({place:'coast'});
    if (kind==='hill'||kind==='mountain') return Land.pop(kind);
    if (kind==='river'||kind==='coast') return Land.follow(kind);
    if (kind==='spin') return Places.spin();
    if (kind==='gauge') return Places.gauge();
    if (kind==='grass'||kind==='soil'||kind==='dig') return Rocks.peel(kind,q);
    if (kind==='mud') return Fossils.mud(q);
    if (kind==='swing'||kind==='short') return Shadows.pull(kind,q,demo);
    if (!demo) {
      if (kind!=='ring') $('desk').replaceChildren();
      $('paper').classList.remove('muted');
    }
    if (kind==='warm') {
      const hill=M.place==='hill';
      const sky=hill?{sun:[806,298],cloud:[746,340]}:{sun:[1270,150],cloud:[1270,150]};
      await S.visit({weather:'sun-cloud',sky,ice:demo?'melting':'ice'});
      const cloud=M.pieces.cloud, [a,b]=M.project(...sky.cloud,1.05);
      return {node:cloud.node,point:v=>[a-670*v,b],dx:-670,dy:0,
        paint(v){
          const k=M.project(0,0,1.05)[2];
          cloud.x=sky.cloud[0]+this.dx*v/k;
          cloud.y=sky.cloud[1]+Math.min(this.dy*v,550-b)/k;
          M.pieces.glow.opacity=v;
        }};
    }
    if (kind==='up'||kind==='down') {
      const up=kind==='up';
      if (!demo && !q.example) await S.visit({place:'world',weather:'sunny',dark:up,moon:up,stars:up,
        sky:{sun:[1100,up?580:155]},placed:up,moonAt:[1100,155]});
      return Skies.daylight(up);
    }
    if (kind==='tab') {
      const winter=!demo&&q.answer==='winter';
      if (!demo) {
        await S.visit({place:'hill',noLine:true,season:q.answer});
        if (turn!==t) return;
        await S.grow(q.answer);
      }
      return Year.tab(winter);
    }
    if (kind==='wipe') {
      if (!demo && q.kind!=='find') await S.visit({place:'world',fog:true});
      if (!demo && turn!==t) return;
      return Skies.wipe();
    }
    if (kind==='autumn'||kind==='spring') {
      if (!demo) {
        await S.visit({place:'hill',season:kind});
        if (turn!==t) return;
        await S.grow(kind);
      }
      return {node:S.large(),swipe:true,point:v=>[509+590*v,434],paint(){}};
    }
    if (kind==='ring') {
      if (!demo) { Year.ring(q,true); $('paper').classList.remove('muted'); }
      return Year.marker(t.say);
    }
    if (kind==='arc') {
      const summer=q.answer==='summer';
      if (!demo) await S.visit({place:'hill',season:q.answer,dark:!summer});
      if (!demo && turn!==t) return;
      Year.showClock();
      return Skies.arc(summer);
    }
  }
  function grab(t) {
    if (t.grabbed) return;
    t.grabbed=true;
    if (['warm','gauge'].includes(t.kind)) M.lift(true);
    if (!t.demo) noise(380,.34,.09);
  }
  async function result(t) {
    const {kind,q,demo,wait}=t;
    driving=null;
    await t.path.end?.();
    if (kind==='gauge') M.lift(false);
    if (kind==='warm') {
      M.lift(false);
      if (!demo) {
        await S.melt('melting');
        if (turn===t) await S.melt('water');
      }
    }
    if (kind==='wipe') { S.show('fog',false); await wait(500); }
    if (kind==='down'||kind==='up') {
      const up=kind==='up';
      if (up) M.lift(false,M.pieces.sun);
      if (!demo) {
        S.show('moon',!up);
        S.stars.forEach(o=>S.show(o.key,!up));
      }
    }
    if (kind==='autumn') S.leaves(6,true,false,true);
    if (kind==='spring') S.leaves(6,false,true);
    if (kind==='tab'&&q.answer!=='winter') S.leaves(10);
    if (kind==='arc') { S.show('sun',false); S.nightfall(q.answer==='winter'); }
  }
  async function finishPath(t,manual) {
    const p=t.path;
    if (manual && !t.grabbed) grab(t);
    if (Paper.still()) M.soften();
    if (p.rub) p.auto=true;
    if (p.swipe && manual) noise(420,2,.1);
    const steps=p.steps||1;
    for (let i=Math.floor((p.progress||0)*steps)+1;i<=steps;i++) {
      follow(p,i/steps,steps>1?40:25);
      await t.wait(steps>1?1450:1240);
      if (turn!==t) return;
    }
    follow(p,1,140);
    await t.wait(360);
    if (turn!==t) return;
    p.paint(1);
    await result(t);
    if (turn!==t) return;
    if (p.next) {
      t.events.abort(); t.events=new AbortController();
      t.kind=p.next; t.done=t.grabbed=false;
      return runPath(t);
    }
    if (t.q.slide || t.q.game) { stop(); return t.finish(t.item); }
    const line=t.q.example?t.q.yes:lines[t.kind][t.kind==='arc'&&t.q.answer==='winter'?2:1];
    if (line) await t.feedback(line,3000);
    else await t.wait(950);
    if (turn!==t) return;
    if (S.large()) await S.shrink();
    if (turn!==t) return;
    stop(); t.finish(t.item);
  }
  async function runPath(t) {
    t.q=t.item.q;
    const path=await prepare(t);
    if (turn!==t) return;
    t.path=driving=path;path.amount=0;paint();M.fit();
    frame.classList.add('by-hand');
    frame.dataset.hand=t.kind;
    frame.tabIndex=0;
    if (!t.q.game || t.kind==='dig') instruction(t,t.q.game||t.q.example?t.q.line:lines[t.kind][0]);
    else { t.repeat=false; idle(t); }
    followPaper(t,frame,(v,s)=>follow(path,v,s),()=>complete(t,true),()=>grab(t),()=>{t.repeat=false;idle(t);});
  }
  async function demo(s,kind,q={}) {
    const t={kind,q,demo:true,wait:s.wait};
    const p=t.path=await prepare(t);
    await s.wait(0);
    p.auto=true; p.paint(0); M.invalidate();
    const dot=S.add('guide','',[...p.point(0),12,12],$('paper'));
    await s.go(dot,{low:.5});
    grab(t); s.hold(true);
    const steps=p.segments||(kind==='ring'?16:kind==='arc'?8:1);
    for (let i=1;i<=steps;i++) {
      const a=p.point((i-1)/steps), b=p.point(i/steps);
      Object.assign(dot.style,Earth.position([...b,12,12]));
      await s.go(dot,{low:.5,ms:(p.duration||(kind==='ring'?5400:2600))/steps,move(x,y) {
        const r=frame.getBoundingClientRect();
        const v=Math.abs(b[0]-a[0])<Math.abs(b[1]-a[1])?((y-r.top)*1024/r.height-a[1])/(b[1]-a[1]):
          ((x-r.left)*1536/r.width-a[0])/(b[0]-a[0]);
        p.paint((i-1+Math.max(0,Math.min(1,v)))/steps); M.invalidate();
      }});
    }
    p.paint(1); M.invalidate();
    dot.remove();s.hold(false);await result(t);
  }
  function pause() { if (turn) clearTimeout(turn.timer); }
  function resume() { if (turn) idle(turn); }
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  return { paint,demo,run,due,stop,demoCatch,demoCarry,demoSwipe,pause,resume,
    scored(){ count++; },
    repeat(){ if (turn&&!turn.done) turn.say(turn.line); },
    newSitting(){ count=total=0; last=-Infinity; M.newSitting(); Field.newSitting(); } };
})();
