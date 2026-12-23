// The hand gets its own turn, outside the scored question and its tap guard.
const Hands = (() => {
  const M=Motion, frame=M.frame, $=id=>document.getElementById(id);
  let count=0, last=-Infinity, total=0, turn, audio;
  function due(item) {
    const {q}=item;
    if (q.example) return false;
    if (item.missed.size || count-last<=5 || total>=3) return false;
    const kind=['s1-cloud','s1-rain','s1-from'].includes(q.id)?'carry':
      ['s2-wind','s2-make-wind'].includes(q.id)?'swipe':null;
    if (kind) { last=count; total++; }
    return kind;
  }
  function noise(f,d,v) {
    if (!Kit.soundsOn() || !window.AudioContext) return;
    audio ||= new AudioContext();
    if (audio.state==='suspended') audio.resume().catch(()=>{});
    const b=audio.createBuffer(1,Math.floor(d*audio.sampleRate),audio.sampleRate);
    const samples=b.getChannelData(0);
    for (let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
    const now=audio.currentTime;
    source.buffer=b; filter.type='bandpass'; filter.frequency.value=f;
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(v,now+d*.3);
    gain.gain.linearRampToValueAtTime(0,now+d);
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start();
  }
  function stop() {
    if (!turn) return;
    turn.events.abort();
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
      const node=t.kind==='carry'?M.part('cloud'):M.part('tree');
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
    if (Paper.calm()) return;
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
    instruction(t,'Take it to the tree.');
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
  function near(e) {
    const r=M.part('cloud').getBoundingClientRect();
    return e.clientX>=r.left-60 && e.clientX<=r.right+60 && e.clientY>=r.top-60 && e.clientY<=r.bottom+60;
  }
  function listen(t) {
    const carry=t.kind==='carry';
    const on=(name,fn)=>{
      const target=carry && name==='pointerdown'?frame.closest('main'):frame;
      target.addEventListener(name,fn,{signal:t.events.signal});
    };
    let start;
    on('pointerdown',e=>{
      if (!frame.contains(e.target) && (!near(e) || e.target.closest('button'))) return;
      if (t.done || start || e.button!==0 || (carry&&!near(e)&&!t.carrying)) return;
      frame.setPointerCapture(e.pointerId);
      start={x:e.clientX,y:e.clientY,id:e.pointerId};
      if (carry) caught(t,true);
      t.repeat=false;idle(t);
    });
    on('pointermove',e=>{
      if (start?.id!==e.pointerId || t.done) return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      if (Math.hypot(dx,dy)<9) return;
      start.moved=true;
      idle(t);
      if (!carry) {
        if (Math.abs(dx)>frame.clientWidth*.13) complete(t,true);
        return;
      }
      const [x,y]=M.local(e.clientX,e.clientY);
      const [left,top,w]=Earth.views[M.place];
      M.move(M.pieces.cloud,Math.max(left+146,Math.min(left+w-146,x)),Math.max(top+96,Math.min(560,y)),120);
    });
    on('pointerup',e=>{
      if (start?.id!==e.pointerId) return;
      const {moved}=start;
      start=null;
      const [x,y]=M.local(e.clientX,e.clientY);
      if (!moved || !carry || Math.abs(x-330)<176 && y>292) complete(t,true);
    });
    on('pointercancel',()=>{start=null;});
    on('keydown',e=>{
      if (['Enter',' '].includes(e.key)) { e.preventDefault(); complete(t,true); }
    });
  }
  async function run(kind,item,context) {
    const t=turn={kind,item,...context,events:new AbortController()};
    item.busy=true;
    M.reset();
    $('answers').replaceChildren();
    $('answers').className='';
    $('feedback').textContent='';
    const carry=kind==='carry';
    if (carry) M.fall('');
    else M.gust(false);
    // Both teaching lines need the tree in view.
    if (M.place==='sea') {
      M.soften();
      if (carry) M.move(M.pieces.cloud,540,310,120);
      M.cameraTo('hill');
      await t.wait(1180);
    } else if (!carry) await t.wait(610);
    if (turn!==t) return;
    frame.classList.add('by-hand');
    frame.dataset.hand=carry?'catch':'swipe';
    frame.tabIndex=0;
    if (carry) wander();
    instruction(t,carry?'Catch the cloud.':'Swipe to make wind.');
    listen(t);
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
      if (!Paper.calm()) M.move(M.pieces.cloud,...M.local(x,y),120);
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
  function pause() { if (turn) clearTimeout(turn.timer); }
  function resume() { if (turn) idle(turn); }
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  return { run,due,stop,demoCatch,demoCarry,demoSwipe,pause,resume,
    scored(){ count++; },
    repeat(){ if (turn&&!turn.done) turn.say(turn.line); },
    newSitting(){ count=total=0; last=-Infinity; M.newSitting(); Field.newSitting(); } };
})();
