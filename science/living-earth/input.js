function controls(main, getItem, choose, lift) {
  const $ = id => document.getElementById(id);
  let drag, waiting;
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
    if (target && !drag) choose(target.dataset.key);
  });
  const tray = main;
  tray.onpointerdown = e => {
    const current = getItem();
    if (!current || current.busy || drag || e.button!==0) return;
    let btn=e.target.closest('.loose'),copy;
    if (current.q.dressing && !e.target.closest('#ask')) {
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
        for (const token of $('answers').querySelectorAll('.loose')) {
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
    if (getItem()?.q.dressing) {
      drag.moved=true;
      const scale=Paper.calm()?1:1.12;
      drag.copy.style.transform='translate('+(e.clientX-parseFloat(drag.copy.style.left)-drag.copy.offsetWidth/2)+'px,'+
        (e.clientY-parseFloat(drag.copy.style.top)-drag.copy.offsetHeight/2)+'px) scale('+scale+')';
      return;
    }
    drag.copy.style.left = e.clientX - drag.copy.offsetWidth/2 + 'px';
    drag.copy.style.top = e.clientY - drag.copy.offsetHeight/2 + 'px';
  };
  tray.onpointerup = tray.onpointercancel = e => {
    if (drag?.id !== e.pointerId) return;
    const current = getItem();
    const { btn, copy, moved } = drag;
    drag = null;
    if (!copy) return;
    if (current?.q.dressing) {
      const r=copy.getBoundingClientRect(), f=$('frame').getBoundingClientRect();
      Object.assign(copy.style,{transform:'none',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
      if (e.type==='pointercancel'||moved&&(e.clientX<f.left||e.clientX>f.right||e.clientY<f.top||e.clientY>f.bottom)) {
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
      const bin = document.elementFromPoint(e.clientX,e.clientY)?.closest('.bins button');
      if (bin && e.type === 'pointerup') choose(bin.dataset.key,copy);
      else copy.remove();
      return;
    }
    if (current?.q.drop) {
      if (e.type === "pointerup") current.q.drop(btn,copy,e,choose);
      else copy.remove();
      return;
    }
    const limit = current?.q.kind === 'order' || current?.q.stage >= 11 || current?.q.game ? 1 : .6;
    if (e.type === 'pointerup' && e.clientX >= r.left && e.clientX <= r.right &&
        e.clientY >= r.top && e.clientY <= r.top + r.height * limit) choose(btn.dataset.key, copy);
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
    if (start||t.done||e.button!==0||e.target.closest('button')) return;
    const r=path.node.getBoundingClientRect();
    if (e.clientX<r.left-60 || e.clientX>r.right+60 || e.clientY<r.top-60 || e.clientY>r.bottom+60) return;
    frame.setPointerCapture(e.pointerId);
    const [x,y]=xy(e);
    const from=path.progress||0;
    start={x,y,id:e.pointerId,from,dx:from*path.dx,dy:from*path.dy};
    begin();
    if (path.rub&&!Paper.calm()) path.rub(x,y,true);
    touch();
  });
  on(frame,'pointermove',e=>{
    if (start?.id!==e.pointerId||t.done) return;
    const [x,y]=xy(e),dx=x-start.x,dy=y-start.y;
    if (!start.moved && Math.hypot(dx,dy)*frame.clientWidth/1536<8) return;
    start.moved=true;
    touch();
    if (path.rub) {
      if (!Paper.calm()) path.rub(x,y);
      if (Math.hypot(dx,dy)>440) finish();
      return;
    }
    let value;
    if (path.dx!==undefined) {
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
    if (!start.moved || Paper.calm()) finish();
    start=null;
  });
  on(frame,'pointercancel',()=>{ start=null; });
  on(frame,'keydown',e=>{
    if (['Enter',' '].includes(e.key)) {e.preventDefault();finish();}
  });
}
