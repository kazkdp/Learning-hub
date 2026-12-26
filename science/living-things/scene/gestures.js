// Points and handles stay attached in picture coordinates while the camera moves.
LivingScene.gestures = function({w,c,pic,add}) {
  const {clamp,frame,tween} = w;
  const marks = new Map();
  function mark(name,where,style = '') {
    const el = add(pic,'joint '+style,'button');
    el.setAttribute('aria-label',name);
    marks.set(el,where); layout();
    return el;
  }
  function layout() {
    for (const [el,where] of marks) {
      const p = where();
      el.style.left = p.x+'px'; el.style.top = p.y+'px';
    }
  }
  function remove(el) { marks.delete(el); el.remove(); }
  // The hand moves the real piece out and back. A child can take over at any time.
  function cue(word,from,to,preview,offset = [77,0]) {
    const tag = mark(word,() => {
      const p = from();
      const x = clamp(p.x+offset[0],49,pic.clientWidth-49), y = clamp(p.y+offset[1],25,pic.clientHeight-25);
      return {x,y};
    },'flip-tag paper-cue');
    tag.innerHTML = '<b>'+word+'</b><i></i>';
    const update = marks.get(tag);
    marks.set(tag,() => {
      const a = from(), b = to();
      tag.style.setProperty('--direction',Math.atan2(b.y-a.y,b.x-a.x)+'rad');
      return update();
    });
    const hand = add(document.body,'scene-hand','img');
    hand.alt = ''; hand.src = '../kit/art/turn/hand.webp';
    function finish() {
      if (!hand.isConnected) return;
      hand.remove(); preview(0);
    }
    tween(1.65,k => {
      if (!hand.isConnected) return;
      preview(Math.sin(Math.PI*k)**2);
      const a = c.inPage(from());
      if (w.S.outside && a.y>pic.getBoundingClientRect().bottom-110) {
        hand.style.transformOrigin = '28px 8px';
        hand.style.transform = 'rotate('+(a.x<c.inPage({x:w.width/2,y:0}).x?-90:90)+'deg) scale(.72)';
      }
      hand.style.left = a.x-28+'px'; hand.style.top = a.y-8+'px';
    },t=>t).then(finish);
    return {tag,finish,clear(){finish(); remove(tag);}};
  }
  function clear() {
    c.quiet(); for (const el of marks.keys()) remove(el);
    if (frame.layout === layout) frame.layout = null;
    pic.onkeydown = null;
    pic.onpointerdown = pic.onpointermove = pic.onpointerup = pic.onpointercancel = null;
  }
  frame.layout = layout;
  return {mark,cue,remove,clear,layout};
};

// A pull stays where he leaves it. Tapping or pressing Enter completes the stroke.
LivingScene.stroke = async function(api,{name,line,point,set,result,offset,preview,word='pull',axis = 'x',size = 84}) {
  const {w,c,pic} = api, ui = LivingScene.gestures(api);
  let at = 0, hold, busy = false;
  const move = n => { at = w.clamp(n); set(at); };
  const from = () => point(at);
  const el = ui.mark(name,from,'walker');
  el.style.width = size+'px'; el.style.height = Math.min(size,80)+'px';
  el.dataset.pull = name;
  const hint = ui.cue(word,from,()=>point(1),k=>{ at = .13*k; (preview || set)(at); },offset);
  await new Promise(done => {
    async function finish(shown = false) {
      if (busy) return;
      busy = true; hint.clear(); c.quiet();
      if (shown) result?.assist();
      const start = at;
      await w.tween(.22+1.55*(1-at),k=>move(w.mix(start,1,k)));
      ui.clear(); done();
    }
    for (const button of [el,hint.tag]) {
      button.onpointerdown = e => {
        if (busy || hold) return;
        hint.finish(); c.stir(); button.setPointerCapture(e.pointerId);
        hold = {id:e.pointerId,x:e.clientX,y:e.clientY,at};
      };
      button.onpointermove = e => {
        if (hold?.id !== e.pointerId) return;
        const distance = (axis === 'x' ? e.clientX:e.clientY)-hold[axis];
        c.stir();
        if (Math.abs(distance)>5) hold.drag = true;
        if (hold.drag) move(hold.at+distance/(point(1)[axis]-point(0)[axis]));
      };
      button.onpointercancel = () => { hold = null; };
      button.onpointerup = e => {
        if (hold?.id !== e.pointerId) return;
        const tapped = !hold.drag; hold = null;
        if (tapped || at>.89) finish();
      };
      button.onclick = e => { if (!e.detail) finish(); };
    }
    c.ready(line,()=>el,()=>hint.tag,()=>finish(true),result?.noteHelp);
  }).then(w.live(w.run));
};

// A reversible pull. Its position survives release, including a partial pull.
// Keep the handle live between instructions without taking over frame.layout.
LivingScene.rail=function(api,{name,axis='x',from,to,read,set,size=76,offset,word='pull',reached}){
  const {w,c,pic}=api,ui=LivingScene.gestures(api);
  const at=k=>w.toPic(w.mix(from[0],to[0],k),w.mix(from[1],to[1],k));
  const handle=ui.mark(name,()=>at(read()),'walker');
  handle.dataset.pull=name;
  let target=1,held,resolve,hint,busy;
  const goal=ui.mark(name+' end',()=>at(target),'rail-end');
  function layout(){
    ui.layout();handle.style.width=handle.style.height=size*w.cam.s+'px';
    goal.hidden=!resolve||Math.abs(target-read())<.15;
  }
  function move(k){set(w.clamp(k));layout();}
  function release(){
    if(!resolve || !(reached?reached(read(),target):Math.abs(read()-target)<=.065))return;
    hint.clear();c.quiet();const end=resolve;resolve=null;layout();end();
  }
  async function tap(){
    if(busy)return;
    c.stir();hint?.finish();busy=true;
    const start=read(),end=resolve?target:+(start<.5);
    await w.tween(.25+1.28*Math.abs(start-end),k=>move(w.mix(start,end,k)));
    busy=false;release();
  }
  function bind(el){
    el.onpointerdown=e=>{
      if(busy||held)return;
      c.stir();hint?.finish();el.setPointerCapture(e.pointerId);
      held={id:e.pointerId,x:e.clientX,y:e.clientY,k:read()};
    };
    el.onpointermove=e=>{
      if(e.pointerId!==held?.id)return;
      const d=(axis==='x'?e.clientX:e.clientY)-held[axis];
      c.stir();if(Math.abs(d)>3)held.drag=true;
      if(held.drag)move(held.k+d/(at(1)[axis]-at(0)[axis]));
    };
    el.onpointerup=e=>{
      if(e.pointerId!==held?.id)return;
      const drag=held.drag;held=null;if(drag)release();else tap();
    };
    el.onpointercancel=()=>held=null;
    el.onclick=e=>{if(!e.detail)tap();};
  }
  bind(handle);goal.onclick=tap;
  function pull(k){
    target=k;c.write('*'+word+'*');
    const start=read();
    hint=ui.cue(word,()=>at(read()),()=>at(k),v=>move(w.mix(start,k,.16*v)),offset);
    bind(hint.tag);c.ready(word,()=>handle,()=>goal,tap);
    return new Promise(end=>{resolve=end;layout();}).then(w.live(w.run));
  }
  layout();
  return {pull,layout,clear:ui.clear,handle};
};
