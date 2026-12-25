// Head and both mandibles overlap the neck. Everything is measured from
// the bird's feet, including the point to which the child brings a seed.
LivingScene.tit = function(ctx,draw,b,time,kernel) {
  const {x,y,bite,split,drop,swallow,flap,nod} = b;
  ctx.save(); ctx.translate(x,y-175);
  draw('tit-body',0,0,240,{ax:0,ay:0});
  draw('tit-wing',73,37,147,{ax:.1,ay:.22,rot:-flap+.025*Math.sin(time*2)});
  ctx.save(); ctx.translate(53,42); ctx.rotate(nod);
  draw('tit-head',-6,-9,103);
  ctx.translate(6-46,-7);
  if (b.seed) {
    ctx.save(); ctx.translate(-24+swallow*34,0);
    ctx.fillStyle = kernel; ctx.beginPath(); ctx.ellipse(0,0,9*(1-swallow),5,0,0,2*Math.PI); ctx.fill();
    ctx.restore();
  }
  draw('tit-upper',0,1,36,{ax:1,ay:1,rot:bite*.39});
  draw('tit-lower',0,-1,36,{ax:1,ay:0,rot:-bite*.56});
  ctx.restore();
  if (b.seed) for (const d of [-1,1]) {
    // One shell, two pieces. The beak pinches, then the husks fall.
    const h = b.height, z = h*.33;
    draw(d<0?'sunflower-caseR':'sunflower-caseL',-11+d*(split*9+drop*22)+(5-b.x),
      35+drop*drop*130-b.y,z,{ax:d<0?0:1,rot:Math.PI+d*(split*.49+drop*1.06)});
  }
  ctx.restore();
};
