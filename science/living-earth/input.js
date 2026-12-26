function controls(main, getItem, choose, lift) {
  const $ = id => document.getElementById(id);
  let drag, waiting;
  const movable=q=>q?.dressing||q?.stage===17||q?.mixed;
  function putBack() {
    if (!waiting) return;
    waiting.copy.remove();
    waiting.btn.classList.remove('is-picked');
    waiting.btn.firstChild.style.opacity='';
    waiting=null;
  }
  main.addEventListener("keydown", e => {
    if (e.target.matches(".pp-tag[data-key]") && ["Enter"," "].includes(e.key)) {
      e.preventDefault(); choose(e.target.dataset.key);
    }
  });
  main.addEventListener('click', e => {
    const target = e.target.closest('[data-key]');
    if (target && !drag) {
      if (waiting && !getItem()?.q.dressing) putBack();
      choose(target.dataset.key);
    }
  });
  const tray = main;
  tray.onpointerdown = e => {
    const current = getItem();
    if (!current || current.busy && !current.open || drag || e.button!==0) return;
    let btn=e.target.closest('.loose'),copy;
    if (movable(current.q) && !e.target.closest('#ask,.ring')) {
      if (waiting) {
        const r=waiting.copy.getBoundingClientRect();
        const pad=btn?0:60;
        if (e.clientX>=r.left-pad && e.clientX<=r.right+pad && e.clientY>=r.top-pad && e.clientY<=r.bottom+pad) {
          ({btn,copy}=waiting);
          waiting=null;
        }
      }
      if (!btn) {
        let near=61;
        for (const token of main.querySelectorAll('.loose:not([hidden])')) {
          const r=token.getBoundingClientRect();
          const d=Math.hypot(Math.max(0,r.left-e.clientX,e.clientX-r.right),Math.max(0,r.top-e.clientY,e.clientY-r.bottom));
          if (d<near) { near=d; btn=token; }
        }
      }
      if (btn) putBack();
    }
    if (!btn || btn.disabled) return;
    btn.setPointerCapture(e.pointerId);
    drag={btn,copy,x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  tray.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const { btn, x, y } = drag;
    if (!drag.copy && Math.hypot(e.clientX-x, e.clientY-y) < 9) return;
    if (!drag.copy) {
      drag.copy = lift(btn.firstChild);
      btn.classList.add('is-picked');
      btn.firstChild.style.opacity = .2;
    }
    drag.moved=true;
    const at=getItem()?.q.dressing?null:Feel.place(e.clientX,e.clientY);
    drag.at=at;
    const node=drag.copy,fit=at?.w?Math.min(1,at.w/node.offsetWidth,at.h/node.offsetHeight):1;
    const scale=at?fit:Paper.still()?1:1.12,{x:cx,y:cy}=at||{x:e.clientX,y:e.clientY};
    node.classList.toggle('is-in',!!at);
    node.style.transform='translate('+(cx-parseFloat(node.style.left)-node.offsetWidth/2)+'px,'+
      (cy-parseFloat(node.style.top)-node.offsetHeight/2)+'px) scale('+scale+')';
  };
  tray.onpointerup = tray.onpointercancel = e => {
    if (drag?.id !== e.pointerId) return;
    const current = getItem();
    const { btn, copy, moved } = drag;
    // Let go near a place and it counts as in it.
    const x=drag.at?.x??e.clientX, y=drag.at?.y??e.clientY;
    drag = null;
    if (!copy) return;
    copy.classList.remove('is-in');
    {
      const r=copy.getBoundingClientRect(), f=$('frame').getBoundingClientRect();
      Object.assign(copy.style,{transform:'none',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
      const outside=x<f.left||x>f.right||y<f.top||y>f.bottom;
      const away=current?.q.dressing?outside:!document.elementFromPoint(x,y)?.closest('.ring');
      if (movable(current?.q) && (e.type==='pointercancel'||moved&&away)) {
        waiting={btn,copy};
        btn.addEventListener('click',event=>event.stopPropagation(),{once:true,signal:AbortSignal.timeout(350)});
        return;
      }
    }
    btn.classList.remove('is-picked');
    btn.firstChild.style.opacity = '';
    btn.addEventListener('click', suppress, {once:true});
    function suppress(event) { event.stopPropagation(); }
    setTimeout(() => btn.removeEventListener('click', suppress), 350);
    const r = $('frame').getBoundingClientRect();
    if (current?.q.dressing) return choose(btn.dataset.key,copy);
    if (current?.q.kind === 'sort') {
      const bin = document.elementFromPoint(x,y)?.closest('.bins button');
      if (bin && e.type === 'pointerup') choose(bin.dataset.key,copy);
      else copy.remove();
      return;
    }
    if (current?.q.drop) {
      if (e.type === "pointerup") current.q.drop(btn,copy,{clientX:x,clientY:y},choose);
      else copy.remove();
      return;
    }
    const limit = current?.q.kind === 'order' || current?.q.stage >= 11 || current?.q.game ? 1 : .6;
    if (e.type === 'pointerup' && x >= r.left && x <= r.right &&
        y >= r.top && y <= r.top + r.height * limit) choose(btn.dataset.key, copy);
    else copy.remove();
  };

  return () => { putBack(); drag = null; };
}

// Follow the same path for taps, Ollie's hand and a child's finger. Leaving
// the path or lifting halfway keeps the last position for the next press.
function followPaper(t,frame,move,finish,begin,touch) {
  const {path,events}=t;
  const on=(node,name,fn)=>node.addEventListener(name,fn,{signal:events.signal});
  let start;
  const xy=e=>{
    const r=frame.getBoundingClientRect();
    return [(e.clientX-r.left)*1536/r.width,(e.clientY-r.top)*1024/r.height];
  };
  on(frame.closest('main'),'pointerdown',e=>{
    if (start||t.done||e.button!==0||e.target.closest('#ask')||e.target.closest('button') && !path.control) return;
    if (path.tap?.(e.target)) { e.preventDefault(); finish(); return; }
    path.grip?.(e.clientX);
    const r=path.bounds?.()||path.node.getBoundingClientRect();
    if (e.clientX<r.left-60 || e.clientX>r.right+60 || e.clientY<r.top-60 || e.clientY>r.bottom+60) return;
    if (path.control) e.preventDefault();
    frame.setPointerCapture(e.pointerId);
    const [x,y]=xy(e);
    const from=path.progress||0;
    start={x,y,id:e.pointerId,from,dx:from*path.dx,dy:from*path.dy};
    begin();
    if (path.rub&&!Paper.still()) path.rub(x,y,true);
    touch();
  });
  on(frame,'pointermove',e=>{
    if (start?.id!==e.pointerId||t.done) return;
    const [x,y]=xy(e),dx=x-start.x,dy=y-start.y;
    if (!start.moved && Math.hypot(dx,dy)*frame.clientWidth/1536<8) return;
    start.moved=true;
    touch();
    if (path.rub) {
      if (!Paper.still()) path.rub(x,y);
      if (Math.hypot(dx,dy)>440) finish();
      return;
    }
    let value;
    if (path.trace) value=path.trace(start,dx,dy);
    else if (path.dx!==undefined) {
      const x=start.dx+dx,y=start.dy+dy;
      value=Math.hypot(x,y)/670;
      if (value>0) { path.dx=x/value; path.dy=y/value; }
    } else if (path.steps) {
      const angle=(Math.atan2((x-768)/415,(481-y)/307)/(2*Math.PI)+1)%1;
      const prev=path.progress||0;
      const step=(angle-prev+1)%1;
      if (step>.3) return;
      value=prev+step;
    } else if (path.swipe) {
      if (Math.abs(dx)>195) finish();
      return;
    } else {
      const [a,b]=path.point(0),[c,d]=path.point(1);
      value=start.from+(a===c?dy/(d-b):dx/(c-a));
    }
    move(Math.min(1,Math.max(0,value)),260);
    if (value>=.96) finish();
  });
  on(frame,'pointerup',e=>{
    if (e.pointerId!==start?.id) return;
    if (path.pulling) { path.pulling=false;move(0,180); }
    else if (!start.moved || Paper.still() || path.grip && path.progress>=.5) finish();
    start=null;
  });
  on(frame,'pointercancel',e=>{ if (start?.id===e.pointerId) start=null; });
  on(frame,'keydown',e=>{
    if (['Enter',' '].includes(e.key)) {e.preventDefault();finish();}
  });
}

function paperNoise() {
  let audio;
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
  return noise;
}

function listenWeather(t,frame,M,caught,idle,complete) {
  function near(e) {
    const r=M.part('cloud').getBoundingClientRect();
    return e.clientX>=r.left-60 && e.clientX<=r.right+60 && e.clientY>=r.top-60 && e.clientY<=r.bottom+60;
  }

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
    if (!moved || Paper.still()) return complete(t,true);
    if (!carry) return;
    // Use the visible crown on the front sheet, not the cloud's parallax coordinates.
    const tree=M.part('tree').getBoundingClientRect();
    const pad=Math.min(60,tree.height*.3);
    if (e.clientX>=tree.left-pad && e.clientX<=tree.right+pad &&
        e.clientY>=tree.top-pad && e.clientY<=tree.bottom+pad) complete(t,true);
  });
  on('pointercancel',e=>{if (start?.id===e.pointerId) start=null;});
  on('keydown',e=>{
    if (['Enter',' '].includes(e.key)) { e.preventDefault(); complete(t,true); }
  });
}
