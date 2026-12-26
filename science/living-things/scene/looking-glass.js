// A lens draws a single decoded high resolution print through a circular clip.
// No readback, shadow blur, filters or full-frame magnification while dragging.
LivingScene.glass=(()=>{
  function prepare(box){
    for(const id of ['porthole','glass']){
      LivingScene.year.paint(box,id,190,190,(g,fill)=>{
        if(id==='glass'){
          fill('#783b29','M139 156L155 139L187 170Q194 180 182 187Q176 192 168 185Z');
          fill('#c8733e','M140 152L153 139L185 170Q191 180 173 184Z');
        }
        for(const [r,colour,width] of [[83,'#193e48',16],[81,'#32756d',15],[85,'#ffebb5',4],[74,'#ecc179',4]]){
          g.beginPath();g.arc(95,95,r,0,Math.PI*2);g.strokeStyle=colour;g.lineWidth=width;g.stroke();
        }
      });
    }
  }
  function closeup(g,draw,key,x,y,r,t){
    g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.clip();
    const feathers=key.includes('feathers');
    draw(key,0,feathers?Math.sin(t*3)*r*.055:0,r*2.35,{rot:feathers?.045*Math.cos(t*3):0});
    if(key==='fishScales'){
      const u=r*((t*1.2)%3-1.5),shine=g.createLinearGradient(u-r*.5,0,u+r*.5,-r*.24);
      shine.addColorStop(0,'#fff9cf00');shine.addColorStop(.5,'#fff9cfa8');shine.addColorStop(1,'#fff9cf00');
      g.fillStyle=shine;g.fillRect(-r,-r,2*r,2*r);
    }
    if(key==='frog-skin')draw('drop',r*.24,r*((t*.7)%2.4-1.2),r*.21);
    g.restore();
  }
  function paint(g,draw,l,t){
    if(!l)return;
    const {x,y,key}=l;
    if(key)closeup(g,draw,key,x,y,83,t);
    draw('glass',x,y,210);
  }
  // Targets are [covering, centre x, centre y, horizontal and vertical radii].
  function mount(api,targets,goal){
    const {w,c,pic}=api,ui=LivingScene.gestures(api),s=w.S;
    const l=s.lens={x:-207,y:0},point=()=>w.toPic(l.x,l.y);
    const handle=ui.mark('look',point,'walker');
    handle.dataset.look='';handle.style.borderRadius='50%';
    function layout(){
      ui.layout();handle.style.width=handle.style.height=184*w.cam.s+'px';
    }
    const hit=()=>targets.find(([,x,y,rx,ry])=>Math.hypot((l.x-x)/rx,(l.y-y)/ry)<=1);
    function move(x,y){
      l.x=w.clamp(x,-239,239);l.y=w.clamp(y,-131,131);l.key=hit()?.[0];layout();
    }
    const hint=ui.cue('look',point,()=>w.toPic(0,0),k=>move(-207+k*35,0),[0,93*w.cam.s]);
    const taps=goal?targets.map((a,i)=>{
      const el=ui.mark('look '+(i+1),()=>w.toPic(a[1],a[2]),'field-spot ring');
      el.style.width=a[3]*1.8*w.cam.s+'px';el.style.height=a[4]*1.8*w.cam.s+'px';
      el.onclick=()=>go(a);return el;
    }):[];
    let held,busy=false,resolve;
    const done=new Promise(end=>resolve=end).then(w.live(w.run));
    const clear=()=>{hint.clear();ui.clear();s.lens=null;};
    async function arrive(){
      if(!goal||hit()!==goal||busy)return;
      busy=true;c.quiet();hint.clear();taps.forEach(ui.remove);ui.remove(handle);
      await w.wait(.4);resolve();
    }
    async function go(a){
      if(busy||!a)return;
      c.stir();hint.finish();busy=true;
      const {x,y}=l;
      await w.tween(.72,k=>move(w.mix(x,a[1],k),w.mix(y,a[2],k)));
      busy=false;arrive();
    }
    for(const el of [handle,hint.tag]){
      el.onpointerdown=e=>{
        if(busy||held)return;
        hint.finish();c.stir();el.setPointerCapture(e.pointerId);
        const p=w.toWorld(e.clientX,e.clientY);
        held={id:e.pointerId,x:p.x-l.x,y:p.y-l.y};
      };
      el.onpointermove=e=>{
        if(e.pointerId!==held?.id)return;
        c.stir();const p=w.toWorld(e.clientX,e.clientY);
        held.drag=true;move(p.x-held.x,p.y-held.y);
      };
      el.onpointerup=e=>{
        if(e.pointerId!==held?.id)return;
        const tap=!held.drag;held=null;
        if(tap)cycle();else arrive();
      };
      el.onpointercancel=()=>held=null;
      el.onclick=e=>{if(!e.detail)cycle();};
    }
    function cycle(){
      const next=targets[targets.indexOf(hit())+1];
      if(goal)go(goal);else if(next)go(next);else move(-207,0);
    }
    layout();
    if(goal)c.ready('look',()=>handle,()=>taps[targets.indexOf(goal)],()=>go(goal));
    return {done,clear,layout};
  }
  async function inspect(api,targets,index,line){
    api.c.write('*look*');
    const lens=mount(api,targets,targets[index]);
    await lens.done;await LivingScene.field(api).say(line);lens.clear();
  }
  return {prepare,closeup,paint,mount,inspect};
})();
