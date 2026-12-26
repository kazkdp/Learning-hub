// Same camera and same cut-outs as the child's album. These are exposures,
// including one close view of the opened head, not another set of artwork.
LivingScene.cycle = ['seed','leaves','flower','seeds'];
LivingScene.exposures = function(w,species) {
  const [seed,little,flower] = LivingScene.cycle.slice(0,3).map(n=>LivingScene.growth.shot(w,n,species));
  const head = {...w.adult(species),age:1,reveal:1};
  const tip = w.plant.geometry(head,0).line.at(-1);
  head.y = tip.y; head.x = -tip.x;
  head.span = LivingScene.species[species].disc*4.3;
  return [seed,little,flower,head];
};
LivingScene.wheel = async function(api,missing = [],start = 0,year) {
  const {w,pic,add,photo} = api;
  const pictures = year?.pictures || LivingScene.exposures(w,w.S.species);
  const names = year?.names || LivingScene.cycle, desk = add(pic,year?'year-wheel':'sorting-paper'), plate = add(desk,'cycle');
  const disc = add(plate,'cycle-disc');
  const stops = names.map((name,i)=>{
    const el = add(disc,'cycle-stop','button');
    el.style.left = [50,80,50,20][i]+'%'; el.style.top = [20,50,80,50][i]+'%';
    el.setAttribute('aria-label',missing.includes(i)?'Missing picture':name);
    el.dataset.index = i;
    if (!missing.includes(i)) { photo(el,pictures[i],name); el.disabled = !!missing.length; }
    return el;
  });
  const step = Math.PI/2;
  let index, angle = -start*step;
  function draw(a,quiet = false) {
    angle = a; year?.turn(-a/step); plate.style.setProperty('--angle',a+'rad');
    const next = Math.round(-a/step);
    if (next === index || (index!=null && Math.abs(a+next*step)>.17 &&
      Math.abs(a+index*step)<step)) return;
    if (!quiet && index != null) w.note(840,0,.085,.053,'triangle');
    index = next;
    plate.dataset.top = names[(index%4+4)%4];
    stops.forEach((el,i)=>el.classList.toggle('is-top',!missing.length && el.dataset.index == (index%4+4)%4));
  }
  draw(angle);
  await w.tween(.82,k=>desk.style.translate = (year?'-50% ':'0 ')+(1-k)*100+'%');
  return {desk,plate,pictures,stops,draw,year,get angle(){return angle;}};
};

LivingScene.spin = async function(api,wheel,line,goal,result,onRound) {
  const {w,c,pic} = api, {plate,stops,draw,year} = wheel;
  const step = Math.PI/2, wrap = a=>Math.atan2(Math.sin(a),Math.cos(a));
  const ui = LivingScene.gestures(api);
  plate.classList.add('is-turning');
  let hold, glide = 0, rounds = 0, travel = 0;
  const local = a=>{
    const r = plate.getBoundingClientRect(), b = pic.getBoundingClientRect();
    return {x:r.left-b.left-pic.clientLeft+r.width*(.5+.234*Math.cos(a)),
      y:r.top-b.top-pic.clientTop+r.height*(.5+.234*Math.sin(a))};
  };
  const from = () => local(year?.79:wheel.angle+.79);
  const initial=wheel.angle;
  const preview = ui.cue('turn',from,()=>local(year?.24:wheel.angle+1.33),
    k=>draw(year?initial-.38*k:.54*k,true),year?[62,24]:[0,0]);
  if(year){wheel.layout=ui.layout;preview.tag.dataset.move='wheel';}
  const theta = e=>{
    const p = c.centre(plate);
    return Math.atan2(e.clientY-p.y,e.clientX-p.x);
  };
  const used = () => { preview.finish(); c.stir(); delete plate.dataset.settled; glide++; };
  const advance = a=>{
    travel += a-wheel.angle; draw(a);
    if (!goal && Math.abs(travel)>=w.TAU-.001) {
      travel -= Math.sign(travel)*w.TAU; rounds++; onRound?.(rounds);
    }
  };
  await new Promise(done=>{
    if(year)wheel.close=()=>{
      glide++;preview.clear();ui.clear();plate.classList.remove('is-turning');
      stops.forEach(el=>el.disabled=true);done();
    };
    function arm() {
      if(year)return;
      const wanted = stops[LivingScene.cycle.indexOf(goal)] || stops[0];
      c.ready(line,()=>preview.tag,()=>wanted,()=>{
        used(); result?.assist();
        settle(goal ? wheel.angle+wrap(-stops.indexOf(wanted)*step-wheel.angle) : wheel.angle+w.TAU,0,true);
      },result?.noteHelp);
    }
    async function settle(to,v=0,shown=false) {
      const mine = ++glide;
      const start = wheel.angle;
      const target = Math.round((to+(year?0:v*.14))/step)*step;
      // The release velocity decays, followed by a short spring into the detent.
      const coast = year?0:w.clamp(v*.1,-.58,.58);
      if (coast) await w.tween(.18,k=>{if (mine===glide) advance(start+coast*k);},t=>1-(1-t)**2);
      const a = wheel.angle;
      await w.tween(.34+Math.abs(target-a)*.36,k=>{
        if (mine===glide) advance(w.mix(a,target,k));
      },w.still || year ? undefined : w.pop);
      if (mine!==glide) return;
      plate.dataset.settled = plate.dataset.top;
      if(year){year.stop(plate.dataset.top,-wheel.angle/step);return;}
      if (!goal) {
        if (rounds>=2) { c.quiet(); done(); }
        else arm();
        return;
      }
      const name = plate.dataset.top;
      if (!shown && !result.allow({name})) return;
      if (name!==goal) {
        result.wrong({name}); arm();
        if (result.misses>=2) stops[LivingScene.cycle.indexOf(goal)].classList.add('scene-glow');
        if (result.misses>=4) { result.assist(); settle(-LivingScene.cycle.indexOf(goal)*step,0,true); }
        return;
      }
      c.quiet(); preview.clear(); ui.clear(); plate.classList.remove('is-turning');
      stops.forEach(el=>el.disabled=true);
      done();
    }
    if(year)wheel.help=to=>{used();settle(-to*step);};
    pic.onpointerdown = e=>{
      if (hold || !(plate.contains(e.target) || preview.tag.contains(e.target))) return;
      used(); pic.setPointerCapture(e.pointerId);
      hold = {id:e.pointerId,theta:theta(e),time:e.timeStamp,v:0,dist:0,stop:e.target.closest('.cycle-stop')};
    };
    pic.onpointermove = e=>{
      if (hold?.id!==e.pointerId) return;
      const a = theta(e), delta = wrap(a-hold.theta);
      const elapsed = Math.max(.01,(e.timeStamp-hold.time)/1000);
      hold.v = w.clamp(w.mix(hold.v,delta/elapsed,.6),-7,7);
      hold.theta = a; hold.time = e.timeStamp; hold.dist += Math.abs(delta);
      c.stir(); advance(wheel.angle+delta);
    };
    pic.onpointerup = pic.onpointercancel = e=>{
      if (hold?.id!==e.pointerId) return;
      const {dist,v,time,stop} = hold; hold = null;
      if (dist<.07 && e.type==='pointerup') {
        const delta = stop ? wrap(-Number(stop.dataset.index)*step-wheel.angle) : -step;
        settle(wheel.angle+delta);
      } else settle(wheel.angle,v*Math.exp(-(e.timeStamp-time)/65));
    };
    stops.forEach((el,i)=>el.onclick = e=>{
      if (!e.detail) { used(); settle(wheel.angle+wrap(-i*step-wheel.angle)); }
    });
    preview.tag.onclick = e=>{if (!e.detail) {used(); settle(wheel.angle-step);}};
    pic.onkeydown = e=>{
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault(); used(); settle(wheel.angle+(e.key==='ArrowLeft'?-step:step));
    };
    arm();
  }).then(w.live(w.run));
};
