// Two exposures of one pose. Only preparation draws a filtered image.
// The moving light just clips an opaque patch of paper over the soft exposure.
LivingScene.torch = (() => {
  const A=LivingScene.animals, P=LivingScene.places;
  function expose(w,cast,only) {
    const sharp=w.sheet(1280,840), g=sharp.getContext('2d'), draw=w.stamp(g,true);
    g.save(); g.scale(2,2); g.translate(320,210);
    if (only) {
      const a=cast[0], x=a.x+a.size*(only==='tail'?-66:-83);
      g.beginPath();
      if (only==='beak') {
        // Follow the edge under the hen's bill, above the hanging wattle.
        g.moveTo(a.x-101*a.size,a.y-193*a.size);
        g.lineTo(x,a.y-193*a.size); g.lineTo(x,a.y-176*a.size);
        g.lineTo(a.x-101*a.size,a.y-178*a.size); g.closePath();
      }
      else g.rect(-320,-210,320+x,420);
      g.clip();
    }
    for (const a of cast) A.paint(g,draw,a);
    g.restore(); g.globalCompositeOperation='source-in'; g.fillStyle='#574150';
    g.fillRect(0,0,1280,840);
    const soft=w.sheet(640,420), fog=soft.getContext('2d');
    fog.filter='blur(32px)'; fog.drawImage(sharp,0,0,640,420);
    return {sharp,soft};
  }
  function screen(w,cast,options={}) {
    const light={x:-244,y:32,r:options.radius||89,lift:0,pose:0,frames:[],...options};
    const count=options.wag?7:1;
    for (let i=0;i<count;i++) {
      const posed=cast.map(a=>({...a,wiggle:i*.12}));
      light.frames.push(expose(w,posed,options.only));
    }
    function front(ctx,draw) {
      const {x,y,r,lift,frames,pose}=light;
      if (lift>=1) return;
      ctx.save(); ctx.translate(0,-470*lift);
      draw('screen',0,0,750);
      const frame=frames[Math.round(pose*(frames.length-1))];
      ctx.globalAlpha=.72; ctx.drawImage(frame.soft,-320,-210,640,420); ctx.globalAlpha=1;
      ctx.save(); ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.clip();
      const glow=ctx.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,'#fffdeb'); glow.addColorStop(.93,'#fff0b8'); glow.addColorStop(1,'#ffe4a1');
      ctx.fillStyle=glow; ctx.fillRect(x-r,y-r,r*2,r*2);
      ctx.drawImage(frame.sharp,-320,-210,640,420); ctx.restore();
      if (options.only) draw('bush',options.only==='beak'?97:106,137,528,{ay:1});
      if (!light.fixed) draw('torch',x,y+87,57,{ay:.46});
      ctx.restore(); light.layout?.();
    }
    return P.scene(cast,{front,light,pool:options.pool});
  }
  function set(api,cast,options) {
    const s=P.start(api,cast,screen(api.w,cast,options));
    return s.light;
  }
  async function lift(w,water) {
    const {light,front}=w.S;
    if(water) w.S.front=(ctx,draw)=>{water(ctx,draw);front(ctx,draw);};
    w.rustle(740,.72); await w.tween(1.24,k=>light.lift=k);
    w.S.front=water;
    delete w.S.light;
  }
  // Pointer movement is relative to the grip. A tap anywhere else aims the
  // light at that point. Neither action submits an answer.
  function use(api) {
    const {w,pic,c}=api, {light}=w.S, ui=LivingScene.gestures(api);
    const {clamp,mix}=w;
    const grip=()=>w.toPic(light.x,light.y+87);
    const el=ui.mark('torch',grip,'walker'); el.dataset.torch='';
    const start=light.y;
    const offset=[76,13];
    const hint=ui.cue('drag',grip,()=>w.toPic(light.x,light.y-60),k=>light.y=start-38*k,offset);
    light.layout=()=>{
      // Keep the tag beside the handle, clear of the lens on both layouts.
      if (grip().x>w.width-126) offset[0]=-76;
      if (grip().x<126) offset[0]=76;
      ui.layout();
    };
    let hold,sequence=0,used=false;
    function focus(x,y) {
      light.x=clamp(x,-267,267); light.y=clamp(y,-148,86);
    }
    async function aim(x,y) {
      const token=++sequence, from={...light};
      await w.tween(.51,k=>{if (token===sequence) focus(mix(from.x,x,k),mix(from.y,y,k));});
    }
    function take() { hint.finish(); c.stir(); used=true; sequence++; }
    pic.onpointerdown=e=>{
      if (hold || e.target.closest('.label-slot')) return;
      take(); hold={x:e.clientX,y:e.clientY,u:light.x,v:light.y,id:e.pointerId};
      if (!e.target.closest('.field-spot')) pic.setPointerCapture(e.pointerId);
    };
    pic.onpointermove=e=>{
      if (hold?.id!==e.pointerId) return;
      const dx=e.clientX-hold.x,dy=e.clientY-hold.y;
      if (!hold.moved && Math.hypot(dx,dy)>6) {
        hold.moved=true;
        // A drag that begins on a choice is looking, never a tap.
        pic.setPointerCapture(e.pointerId);
      }
      if (hold.moved) { c.stir(); focus(hold.u+dx/w.cam.s,hold.v+dy/w.cam.s); }
    };
    pic.onpointerup=e=>{
      if (hold?.id!==e.pointerId) return;
      if (!hold.moved && !e.target.closest('.field-spot')) {
        const p=w.toWorld(e.clientX,e.clientY); aim(p.x,p.y);
      }
      hold=null;
    };
    pic.onpointercancel=()=>hold=null;
    pic.onkeydown=e=>{
      const d={ArrowLeft:[-38,0],ArrowRight:[38,0],ArrowDown:[0,38],ArrowUp:[0,-38]}[e.key];
      if (!d) return;
      e.preventDefault(); take(); focus(light.x+d[0],light.y+d[1]);
    };
    async function find(part,line,clue,result) {
      const p=A.at(w.S.cast[0],part);
      el.dataset.seek=part;
      let entered,level=0,at=w.clock;
      await w.until(()=>{
        if (used && Math.hypot(light.x-p.x,light.y-p.y)<light.r*.84) {
          entered ??= w.clock;
          if (w.clock-entered>=.5) return true;
        } else entered=null;
        if (w.clock-at>10 && !hold) {
          at=w.clock;
          if (++level===1) { result?.noteHelp(); c.say(clue || line); }
          if (level===2) el.classList.add('scene-glow');
          if (level===3) { result?.assist(); take(); aim(p.x,p.y); }
        }
      });
      el.classList.remove('scene-glow'); delete el.dataset.seek;
    }
    function clear() {
      sequence++; hint.clear(); ui.clear(); delete light.layout;
    }
    return {find,aim,clear};
  }
  return {screen,set,lift,use};
})();
