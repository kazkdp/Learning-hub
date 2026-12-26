LivingScene.lawn = (() => {
  const files = LivingScene.year.files('lawn tuft1 tuft2 tuft3');
  function ground(draw,y=-106,pan=0) {
    draw('lawn',-pan*.2,y,1120,{ay:.4,sy:1.24});
  }
  // Each tuft pivots on the soil. A damped spring carries on after release.
  function patch(x,y,width=1) {
    return [-1,1,-1,1].map((side,i)=>({
      x:x+side*(i<2?42:19)*width,y:y+(i<2?0:7),
      side,w:(i<2?138:111)*width,id:'tuft'+[3,1,1,3][i],angle:0,v:0
    }));
  }
  function spring(grass,dt,x,y,parted=0) {
    for (const a of grass) {
      const near=x==null?0:Math.max(0,1-Math.hypot(a.x-x,(a.y-57-y)*.63)/106);
      const to=a.side*parted+Math.sign((a.x-x)||a.side)*near*1.08;
      for (let t=dt;t>0;t-=.01) {
        const step=Math.min(.01,t);
        a.v+=((to-a.angle)*217-a.v*19)*step;
        a.angle+=a.v*step;
      }
    }
  }
  function tufts(draw,grass,t,wind=0) {
    for (const a of grass) draw(a.id,a.x,a.y,a.w,{ay:.97,rot:a.angle+wind+.018*Math.sin(t*1.9+a.x)});
  }
  return {files,ground,patch,spring,tufts};
})();
