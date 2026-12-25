// Group plants without sharing growth, wind, or reaction state.
LivingScene.garden = function(api) {
  const {w,c,pic,match,add,tray} = api, {S,look,tween,mix,part,toPic} = w;
  function display(species,roots = true) {
    Object.assign(S,w.adult(species));
    if (roots) look((208-S.len-133)/2,560,S.len+363);
    else look(S.y,490,S.span);
    w.moveCam(0,true);
  }
  function pair(second,instant = false) {
    const other = w.adult(second);
    S.neighbours = [other]; S.x = -208; other.x = 208;
    look(-115,900,840);
    if (instant) w.moveCam(0,true);
    return other;
  }
  function gust(p) {
    for (const plant of [S,...S.neighbours]) {
      const force = part(p,.05,.65)*(1-part(p,.68,1));
      plant.bend = force*(.68-plant.root*.27)*plant.len/430;
      plant.tilt = (1-plant.root)*part(p,.44,.94)*1.28;
    }
  }
  async function wind(line) {
    c.write(line); look(-223,1320,968);
    S.cloud = -.36;
    await tween(1.1,k=>S.cloud = -.36*(1-k));
    const point = p => toPic(mix(-440,365,p),-609);
    await LivingScene.stroke(api,{name:'cloud',line,point,size:110,offset:[0,51],
      set(p){ S.cloud = p; gust(p); }});
    w.rustle(550,.8,.09);
    await tween(.86,k=>{
      S.cloud = 1+.67*k;
      for (const plant of [S,...S.neighbours]) {
        if (plant.root) plant.bend = -.16*Math.sin(k*7)*(1-k);
      }
    });
    S.cloud = null;
  }
  async function lift(line,result) {
    S.lid = 0; look(55,510,512); await w.wait(.95);
    await LivingScene.stroke(api,{name:'soil',line,result,axis:'y',offset:[0,-46],size:140,
      point:p=>toPic(0,mix(190,-190,p)),set:p=>S.lid = Math.acos(1-2*p)/Math.PI});
    w.rustle(600,.4); S.react.root = 1;
  }
  function sizes(n) {
    return Math.min(124,(tray.clientWidth-54)/(innerWidth<=760?n:2),(tray.clientHeight-46)/(n>2?2:1));
  }
  function piece(name,species,size) {
    const item = c.thing(name,size,size,'',{});
    const cut = add(item.el,'plant-piece','canvas');
    cut.width = cut.height = 288;
    w.print(cut,{...w.adult(species),sample:name});
    return item;
  }
  async function repair(plant,order,line,result = {}) {
    const spot = add(pic,'joint repair','button');
    spot.setAttribute('aria-label','roots'); spot.dataset.part = 'root';
    w.frame.layout = () => {
      const p = toPic(plant.x || 0,62);
      spot.style.left = p.x+'px'; spot.style.top = p.y+'px';
    };
    const items = order.map(n=>piece(n,plant.species,sizes(order.length)));
    await match(items,[spot],t=>t.name==='root',line,{...result,single:true,
      land(t) { t.el.hidden = true; spot.remove(); w.frame.layout = null; }});
    w.rustle(480,1.2,.05);
    const tilt = plant.tilt;
    await tween(2.7,k=>{
      plant.root = k; plant.tilt = tilt*(1-w.pop(part(k,.18,.96)));
    });
    plant.tilt = 0;
  }
  return {display,pair,wind,gust,lift,repair,sizes,piece};
};
