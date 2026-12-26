// Shared pieces for all the outdoor lessons. The hand rehearses the gesture
// on a spare instruction tag, independent of the choices and their order.
LivingScene.field = function(api) {
  const {w,c,add,pic,tray} = api, A = LivingScene.animals;
  const {S,tween,wait,toPic} = w;
  const point = p => toPic(p.x,p.y);
  function cue(word,host=pic) {
    const tag = add(host,'flip-tag field-cue');
    tag.innerHTML = '<b>'+word+'</b><i></i>';
    const hand = add(tag,'','img');
    hand.src = '../kit/art/turn/hand.webp'; hand.alt = '';
    tween(1.7,k=>{
      const t = Math.sin(k*Math.PI)**2;
      tag.style.translate = (word==='drag'?-22*t:0)+'px '+(word==='tap'?5:-9)*t+'px';
      hand.style.scale = 1-.17*t;
    },t=>t).then(()=>hand.remove());
    return tag;
  }
  const pictures = {wing:'robin-wing',leg:'frog-thigh',shell:'snail-shell',tail:'cat-tail',beak:'robin-jaw'};
  function tile(name,n,action='drag') {
    const fit=()=>Math.min(158,(tray.clientWidth-24-20*(n-1))/n,tray.clientHeight-58);
    const size=fit();
    const t = c.thing(name,size,size,'',{action,fitTray:fit});
    const print = add(t.el,'field-print','canvas');
    print.width = print.height = 360;
    const g = print.getContext('2d'), draw = w.stamp(g);
    g.translate(180,180);
    if (name==='bird') A.paint(g,draw,A.animal('robin',0,110,1.34));
    else if (name==='Sun') {draw('rays',0,0,280);draw('sun',0,0,185);}
    else if (['soil','sand','sea','water'].includes(name)) {
      const id={soil:'earth',water:'sea'}[name]||name;
      draw(id,0,0,288,{sy:id==='earth'?1.17:3.04});
    } else if (['flower','sunflower','ladybird','grass','seaweed','squirrel','hedgehog','hen','acorn'].includes(name)) {
      const im=add(t.el,'field-print','img'); im.src=w.ART[name]; im.alt=''; print.remove();
    } else if (A.pieces[name]) {
      const tall = name==='heron';
      A.paint(g,draw,A.animal(name,0,tall?148:98,tall?1.23:name==='crab'?1.25:1.42));
    } else if (name==='leg') {
      draw('frog-foot',-98,38,223,{ax:.1}); draw('frog-thigh',-14,-9,231,{rot:-.21});
    } else if (name==='beak') {
      draw('tit-upper',0,0,205,{ay:1}); draw('tit-lower',0,0,205,{ay:0});
    } else draw(pictures[name]||name,0,0,255);
    return t;
  }
  async function pick(q,result,words=false) {
    const items = q.order.map(name=>words?c.thing(name,c.tagSize().w,c.tagSize().h,name,{tag:true,action:'tap'}):tile(name,q.order.length,'tap'));
    const help = cue('tap');
    await api.choose(items,q,result);
    help.remove(); c.clearTray();
  }
  // An arbitrary number of equally marked points, for direct taps or drops.
  function targets(rows,style='') {
    const ui = LivingScene.gestures(api);
    const spots = rows.map(([id,x,y,width=90,height=82])=>{
      const el = ui.mark(id,typeof x==='function'?x:()=>toPic(x,y),'field-spot '+style);
      el.dataset.part = id;
      el.style.width = Math.max(48,width*w.cam.s)+'px';
      el.style.height = Math.max(48,height*w.cam.s)+'px';
      return el;
    });
    return {spots,clear:ui.clear};
  }
  async function touch(q,result,rows,style='') {
    const {spots,clear} = targets(rows,style), help = cue('tap');
    const items = spots.map(el=>{
      el.dataset.item = el.dataset.part;
      const t = {el,name:el.dataset.item}; el.onclick = ()=>t.tap(); return t;
    });
    const t = await api.choose(items,q,result);
    clear(); help.remove(); return t.name;
  }
  async function place(q,result,rows,{names=q.order,words=false,fit=(name,id)=>name===id,land,style='socket',single=false,keep=false,reuse=false}={}) {
    const {spots,clear} = targets(rows,style);
    const items = names.map(name=>words?c.thing(name,c.tagSize().w,c.tagSize().h,name,{tag:true}):tile(name,names.length));
    const help = cue('drag');
    await api.match(items,spots,(t,el)=>fit(t.name,el.dataset.part),q.ask,{
      ...result,single,reuse,get misses(){return result.misses;},
      async land(t,el) {
        t.el.hidden = true;
        if (words) el.textContent = t.name;
        else if (!reuse) el.hidden = true;
        await land?.(t.name,el.dataset.part);
      }
    });
    help.remove(); if (!keep) clear();
  }
  async function labels(q,result,tags) {
    const help = cue('drag');
    await LivingScene.labels(api,q,result,tags);
    help.remove(); await wait(.68);
  }
  function say(line) { c.write(line); return c.say(line); }
  function demo(s,x,y) {
    const ui = LivingScene.gestures(api);
    const hand = ui.mark('Ollie',()=>toPic(x,y));
    return {go:(u,v,ms,move)=>{x=u;y=v; w.frame.layout(); return s.go(hand,{low:.5,ms,move});},
      async tell(line) { c.write(line); await s.tell(line.replaceAll('*','')); },clear:ui.clear};
  }
  return {point,cue,tile,pick,targets,touch,place,labels,say,demo};
};
