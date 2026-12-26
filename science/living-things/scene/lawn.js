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

// Two edges of the same lawn, in the distance behind the flowers.
LivingScene.lawn.edges = box=>{
  LivingScene.year.paint(box,'wall',820,162,(g,fill)=>{
    const r=box.seeded(45);
    g.fillStyle='#b69d82';g.fillRect(0,0,820,162);
    for(let row=0;row<4;row++){
      let x=-row%2*64;
      while(x<820){
        const w=102+r()*49;
        g.fillStyle=box.paper(['#d59975','#cd8761','#de9c76','#c07d5d'][Math.floor(r()*4)],box.art.grain);
        g.beginPath();g.roundRect(x,row*41,w-5,36,5+r()*4);g.fill();
        g.fillStyle='#ffe4b85c';g.fillRect(x+7,row*41,w-20,3);
        x+=w;
      }
    }
  });
  LivingScene.year.paint(box,'path',820,180,(g,fill)=>{
    fill('#d2b681','M0 0H820V45C627 61 522 182 0 174Z');
    fill('#ecd9ad','M0 0H820V38C600 60 536 168 0 167Z');
  });
};
LivingScene.lawn.border = (draw,edge)=>{
  if(!edge)return;
  draw(edge,0,-220,820,{ay:0});
  if(edge==='wall')for(let i=-4;i<=4;i++)draw('tuft2',i*84,-42,105,{ay:1,sy:.68});
};
