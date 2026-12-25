// One coordinate up the stem, and (only when on a leaf) one along its midrib.
// To change branches she must walk back through their junctions.
LivingScene.ladybird = function(w, plant) {
  const {clamp, mix, TAU} = w;
  const bug = plant.bug = {s:16, branch:null, d:0, stride:0, angle:0, wings:0,
    get size() { return clamp(42/w.cam.s,47,80); }};   // she stays big enough to see on a phone
  // All eight leaf targets share this frame's transformed veins.
  let stamp, current;
  function geometry() {
    if (stamp !== w.clock) { stamp = w.clock; current = w.plant.geometry(plant,stamp); }
    return current;
  }
  const onLeaf = (leaf,d) => {
    const pts = leaf.path, f = clamp(d/leaf.length)*(pts.length-1);
    const i = Math.min(Math.floor(f),pts.length-2), a = pts[i], b = pts[i+1];
    return {x:mix(a.x,b.x,f-i), y:mix(a.y,b.y,f-i), a:Math.atan2(b.x-a.x,a.y-b.y)};
  };
  const point = (spot,g = geometry()) => spot.branch == null
    ? w.plant.at(g.line,spot.s) : onLeaf(g.leaves[spot.branch],spot.d);
  const position = (g = geometry()) => bug.air || point(bug,g);
  const parts = () => {
    const {leaves} = geometry();
    return [{name:'stem',s:plant.len*.39}, ...leaves.map(({s,length},branch) =>
      ({name:'leaf',branch,s,d:length*.76})), {name:'flower',s:plant.len}];
  };
  function nearest(p) {
    const g = geometry();
    let best, distance = Infinity;
    function test(x,y,spot) {
      const delta = Math.hypot(p.x-x,p.y-y);
      if (delta < distance) { distance = delta; best = spot; }
    }
    for (const {x,y,s} of g.line) test(x,y,{name:'stem',s});
    g.leaves.forEach(({path,s,length},branch) => path.forEach(({x,y},i) => {
      if (i) test(x,y,{name:'leaf',branch,s,d:length*i/(path.length-1)});
    }));
    const tip = g.line.at(-1);
    if (Math.hypot(p.x-tip.x,p.y-tip.y) < LivingScene.species[plant.species].disc+36)
      return {name:'flower',s:plant.len};
    return best;
  }
  let target, velocity = 0;
  function step(dt) {
    const g = geometry();
    if (target) {
      const back = bug.branch != null && bug.branch !== target.branch;
      const key = back || bug.s === target.s ? 'd':'s';
      if (!back && key === 'd') bug.branch = target.branch ?? null;
      const end = back ? 0 : target[key] || 0, delta = end-bug[key];
      velocity = mix(velocity, Math.min(220,50+Math.abs(delta)*6),1-Math.exp(-dt*12));
      const travel = Math.sign(delta)*Math.min(Math.abs(delta),velocity*dt);
      bug[key] += travel; bug.stride += Math.abs(travel)*.21;
      const a = point(bug,g).a + (travel < 0 ? Math.PI:0);
      if (travel) bug.angle += Math.atan2(Math.sin(a-bug.angle),Math.cos(a-bug.angle))*(1-Math.exp(-dt*22));
      if (bug[key] === end) {
        if (back) bug.branch = null;
        else if (key === 'd' || target.branch == null) stop();
      }
    }
    // Damped springs, integrated in small steps even on slow frames.
    for (const [i,leaf] of g.leaves.entries()) {
      const spring = plant.dips[i] ||= {v:0,x:0};
      const load = i === bug.branch && !bug.air ? .36*bug.d/leaf.length : 0;
      for (let t=dt;t>0;t-=.016) {
        const h = Math.min(t,.016);
        spring.v += ((load-spring.x)*116-spring.v*10)*h;
        spring.x += spring.v*h;
      }
    }
    plant.sway = .032*Math.sin(w.clock*3) + .025*Math.sin(bug.stride*.44);
  }
  plant.dips = [];
  function stop() { target = null; velocity = 0; }
  async function walk(place) {
    target = place;
    await w.until(() => !target);
  }
  async function fly(end) {
    plant.react.flower = 1; await w.wait(.48);
    w.rustle(1800,.4);
    await w.tween(.52,k => bug.wings = k);
    const from = position(), heading = bug.angle;
    await w.tween(2.35,k => {
      bug.air = {x:mix(from.x,end.x,k)+177*Math.sin(Math.PI*k), y:mix(from.y,end.y,k)-61*Math.sin(TAU*k)};
      const a = Math.atan2(end.x-from.x+177*Math.PI*Math.cos(k*Math.PI),from.y-end.y+61*TAU*Math.cos(TAU*k));
      bug.angle = heading + Math.atan2(Math.sin(a-heading),Math.cos(a-heading))*w.part(k,0,.12);
      bug.flutter = Math.sin(w.clock*44)*.47;
    });
    await w.tween(.42,k => bug.wings = 1-k);
  }
  return {bug, parts, point, position, nearest, step, stop, walk, fly, follow:t => { target = t; }};
};
LivingScene.drawLady = function(ctx,draw,b,p,size) {
  ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(b.angle); ctx.scale(size/100,size/100);
  for (const d of [-1,1]) for (let i=0;i<3;i++) {
    const swing = Math.sin(b.stride+i*Math.PI)*.39;
    draw('lady-leg',d*33,-15+i*23,38,{ax:0,sx:d,rot:d*(i-1)*.65+swing});
  }
  draw('lady-body',0,0,100);
  for (const d of [-1,1]) {
    if (b.wings) draw('lady-wing',0,-18,51,{ax:0,ay:0,sx:d,sy:b.wings,rot:-d*(.63+(b.flutter||0))*b.wings});
    draw('lady-cover',0,-22,50,{ax:0,ay:0,sx:d,rot:-d*1.32*b.wings});
  }
  ctx.restore();
};
