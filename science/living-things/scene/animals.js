// All poses use the same 200-unit frame, anchored on the ground between the feet.
// Parts, hit points and the silhouette share that frame.
LivingScene.animals = (() => {
  const pieces = {
    robin:'body wing tail leg jaw', frog:'body arm thigh foot', snail:'body shell feeler'
  };
  const birds = {
    robin:{body:[-54,-163,150], shoulder:[6,-104,116], tail:[-25,-91,86],
      leg:[-8,-46,50], jaw:[73,-132,26], wing:[-23,-90], beak:[89,-131], tip:[-91,-70]}
  };
  const animal = (name,x=0,y=0,size=1) => ({name,x,y,size,flap:0,hop:0,tuck:0,
    stride:0,wiggle:0,bite:0,slide:0,air:0});
  function at(a,part) {
    const bird = birds[a.name];
    const point = bird ? {wing:bird.wing,beak:bird.beak,tail:bird.tip,leg:[0,-19]} :
      {leg:[-47,-34],shell:[-24,-70],feeler:[79,-83]};
    const [x,y] = point[part] || [0,-65];
    return {x:a.x+x*a.size,y:a.y+y*a.size};
  }
  function paint(ctx,draw,a,time=0) {
    const {name,flap,air,hop,tuck,wiggle,slide,missing} = a;
    const breathe = Math.sin(time*2.2), bird = birds[name];
    ctx.save(); ctx.translate(a.x,a.y); ctx.scale(a.size,a.size);
    const put = (id,x,y,width,ax=.5,ay=.5,rot=0,sx=1,sy=1) =>
      draw(name+'-'+id,x,y,width,{ax,ay,rot,sx,sy});
    if (bird) {
      const {body,shoulder:[x,y,width],leg,jaw,tail} = bird;
      const sweep = -.36 + 1.53*flap;
      function wing(far) {
        if (missing==='wing') return;
        put('wing',x+(far?9:0),y,width,.14,.38,sweep+(far?.19:0),
          -(1+Math.abs(flap)*.21),1-.21*Math.abs(flap));
      }
      if (leg) for (const d of [-1,1])
        put('leg',leg[0]+d*12,leg[1],leg[2],.9,.06,air*.93+d*.13,-1);
      if (air || flap>.3) wing(true);
      ctx.translate(0,breathe*1.1-air*4);
      if (tail) put('tail',...tail,.05,.5,-.17+wiggle*.46+.07*flap,-1);
      put('body',...body,1,0,0,-1);
      if (jaw) put('jaw',...jaw,.95,.42,.55*a.bite,-1);
      wing(false);
    } else if (name==='frog') {
      // The same knee is the end of the thigh and the root of the shank.
      const fold = a.fold || 0, stretch = a.stretch || 0;
      const hipY = -37+fold*14;
      const angle = 2.91-1.31*stretch+.19*fold;
      for (const d of [-1,1]) {
        const hip = -18+d*7;
        const kneeX = hip+56*Math.cos(angle), kneeY = hipY+56*Math.sin(angle);
        if (missing!=='leg') put('foot',kneeX,kneeY,100,.095,.5,.085+2.28*stretch+.08*fold);
        if (d===1) put('body',0,-75+fold*15+breathe,185,.5,.5,-.18*stretch,1,1.1-fold*.13);
        if (missing!=='leg') put('thigh',hip,hipY,93,.18,.5,angle+.09,1,-1);
        put('arm',41-d*12,-71+fold*12,76,.4,.09,-.55*hop+.23*fold,1,1-.17*fold);
      }
    } else if (name==='snail') {
      const hide = Math.min(1,Math.max(0,(tuck-.24)/.76));
      const foot = 1-.94*hide+.068*Math.sin(slide);
      const neck = 1-.8*hide-.055*Math.sin(slide);
      // Scale the foot about the mouth of the shell. The feelers retract first.
      ctx.save(); ctx.translate(-19,-35*hide); ctx.scale(foot,neck);
      const reach = Math.max(.01,1-tuck*2.45);
      for (const d of [-1,1]) put('feeler',88+d*5,-42,14,.5,.95,
        d*.34+.07*Math.sin(time*2+d)+d*tuck*.54,1,reach);
      put('body',0,0,192,.39,1,0,-1);
      ctx.restore();
      if (missing!=='shell') put('shell',-30,-17+18*hide,139,.5,1,
        wiggle*.13+.027*Math.sin(slide-.6),-1);
    }
    ctx.restore();
  }
  // One beat has a recovery, a downstroke and a soft catch. Never lose
  // the height already gained while waiting for the next stroke.
  function beat(w,a,t) {
    const up = w.part(t,0,.32), down = w.part(t,.32,.74), rest = w.part(t,.74,1);
    a.flap = up-1.55*down+.55*rest;
    return .12*up+.88*down;
  }
  async function fly(w,a,x,y,n=3) {
    const start = {...a};
    for (let i=0;i<n;i++) {
      w.rustle(860,.33,.035);
      await w.tween(.87,(_,t)=>{
        const lift = beat(w,a,t);
        a.air = Math.min(1,(i+t)*3,(n-i-t)*4);
        a.x = w.mix(start.x,x,(i+w.part(t,0,1))/n);
        a.y = w.mix(start.y,y,(i+lift)/n)-Math.sin(Math.PI*t)*a.size*12;
      });
    }
  }
  async function leap(w,a,x,y) {
    const start = {...a};
    await w.tween(1.52,(_,t)=>{
      const flight = w.clamp((t-.26)/.51);
      a.fold = w.part(t,0,.21)-w.part(t,.21,.33)+w.part(t,.72,.83)-w.part(t,.83,1);
      a.stretch = w.part(t,.23,.39)-w.part(t,.46,.7);
      a.hop = 4*flight*(1-flight);
      a.x = w.mix(start.x,x,flight);
      a.y = w.mix(start.y,y,flight)-a.hop*135*a.size;
    });
    w.rustle(410,.14);
  }
  async function hide(w,a) {
    await w.tween(1.24,k=>a.tuck=k);
    await w.wait(.75);
    await w.tween(1.6,k=>a.tuck=1-k);
  }
  function glide(a,x) {
    a.slide += Math.abs(x-a.x)/a.size*.091;
    a.x = x;
  }
  return {pieces,birds,animal,at,paint,beat,fly,leap,hide,glide};
})();
