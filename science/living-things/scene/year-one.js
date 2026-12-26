// Load just the paper for the current place. Paint at double size before
// world.js adds the grain and makes the shadow once.
LivingScene.paper = {};
LivingScene.year = (() => {
  function files(plants,scene='') {
    const list = (dir,names) => names.split(' ').filter(Boolean).map(id=>[id,dir+'/'+id+'.webp']);
    return Object.fromEntries([...list('plants',plants),...list('scene',scene)]);
  }
  function paint({sheet,cutout,paper,art},name,width,height,render) {
    const canvas = sheet(width*2,height*2), g = canvas.getContext('2d');
    g.scale(2,2);
    function fill(colour,path) {
      g.fillStyle = typeof colour==='string' && colour.startsWith('#') ? paper(colour,art.grain,.56) : colour;
      g.fill(new Path2D(path));
    }
    render(g,fill);
    cutout(name,canvas,Math.max(canvas.width,canvas.height));
  }
  function questions(outside,prefix) {
    const rows = [];
    function go(step,id,play,ask,tip,choices,extra={}) {
      rows.push({step,id:prefix+'-'+id,play,kind:play.name,ask,tip,choices,yes:'Yes!',guided:true,outside,...extra});
    }
    return {rows,go};
  }
  // Move a physical object on the stage. Hold its grab point, even as the
  // camera pans. A tap selects the object until a destination is tapped.
  function carry(api,items,spots,{line,result={},cue,select,move,land,home,fit,done}) {
    const {w,c,pic} = api;
    let held,chosen,busy=false;
    const aim = t=>spots.find(el=>fit(t,el));
    return new Promise(resolve=>{
      const arm = () => {
        const t = items.find(t=>!t.el.disabled && aim(t));
        c.ready(line,()=>t?.el,()=>aim(t),()=>place(t,aim(t),true),result.noteHelp);
      };
      function pick(t) {
        cue?.finish?.(); c.stir();
        if (chosen && chosen!==t) { chosen.el.classList.remove('scene-picked'); home(chosen); }
        chosen=t; t.el.classList.add('scene-picked'); select?.(t);
      }
      async function place(t,el,shown=false) {
        if (!t || busy) return;
        busy=true; c.quiet(); chosen=null; t.el.classList.remove('scene-picked');
        if (!el || (!shown && result.allow && !result.allow(t,el))) await home(t);
        else {
          if (shown) result.assist?.();
          if (fit(t,el)) {
            await land(t,el);
            if (done()) { resolve(); return; }
          } else {
            result.wrong?.(t,el); await home(t);
          }
        }
        busy=false; arm();
      }
      for (const t of items) {
        t.el.onpointerdown=e=>{
          if (busy || held) return;
          const a=c.centre(t.el);
          pick(t); t.el.setPointerCapture(e.pointerId);
          held={t,id:e.pointerId,x:e.clientX,y:e.clientY,dx:a.x-e.clientX,dy:a.y-e.clientY};
        };
        t.el.onpointermove=e=>{
          if (held?.id!==e.pointerId) return;
          c.stir();
          if (Math.hypot(e.clientX-held.x,e.clientY-held.y)>6) held.drag=true;
          if (held.drag) move(t,w.toWorld(e.clientX+held.dx,e.clientY+held.dy));
        };
        t.el.onpointerup=t.el.onpointercancel=e=>{
          if (held?.id!==e.pointerId) return;
          const h=held; held=null;
          if (e.type==='pointercancel') return place(t);
          if (!h.drag) return;
          const nearest=spots.find(el=>{
            const b=el.getBoundingClientRect();
            return Math.abs(e.clientX-b.left-b.width/2)<b.width/2+14 &&
              Math.abs(e.clientY-b.top-b.height/2)<b.height/2+14;
          });
          place(t,nearest);
        };
        t.el.onclick=e=>{if (!e.detail && !busy) pick(t);};
      }
      for (const el of spots) el.onclick=()=>place(chosen,el);
      arm();
    }).then(w.live(w.run));
  }
  return {files,paint,questions,carry};
})();

// Reserve space for the longest word both in the tray and at the end of
// each thread. The tags stay directly below their pins in both orientations.
LivingScene.hang=async function(api,q,result,rows){
  const {w,pic}=api;
  const gap=rows.map(r=>r[1]).sort((a,b)=>a-b);
  const width=Math.min(...gap.slice(1).map((x,i)=>Math.floor((x-gap[i])*w.cam.s)-14),
    q.order.includes('horse chestnut')?204:q.order.includes('petal')?116:160);
  w.S.nameTag={w:width,h:56,fit:true};
  const tags=Object.fromEntries(rows.map(([name,x,py,y])=>[name,{x,y,px:x,py}]));
  await LivingScene.field(api).labels(q,result,tags);
};

// Photos on the table, printed from the same states as the moving picture.
LivingScene.photos=async function(api,q,result,shot){
  const {w,c,add,pic}=api,field=LivingScene.field(api);
  const table=add(pic,'sorting-paper photo-table');
  const strip=add(table,'photo-choices');
  const items=q.order.map(name=>{
    const el=add(strip,'','button');el.dataset.item=name;
    el.setAttribute('aria-label',name);api.photo(el,shot(name),name);
    const t={name,el};el.onclick=()=>t.tap();return t;
  });
  const cue=field.cue('tap',table);
  await api.choose(items,q,result);cue.remove();await w.wait(.43);
};
LivingScene.sequence=async function(api,q,result,shot){
  const {sequence,order,ask,gap}=q;
  const keys=gap==null?sequence:[...sequence,...order.filter(n=>!sequence.includes(n))];
  if(gap==null)q.clue=(n,el)=>sequence.indexOf(n)>+el.dataset.index?'That one comes later.':'That one comes sooner.';
  const task=api.order(keys.map(shot),keys,order,ask,result,gap,gap==null?q.fixed:{count:sequence.length});
  if(sequence.length===3)api.pic.querySelector('.paper-album').classList.add('three-prints');
  const cue=LivingScene.field(api).cue('drag',api.pic.querySelector('.sorting-paper'));
  const desk=await task;cue.remove();return desk;
};
