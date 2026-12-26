// Joint angles in radians. Integrate in small steps even during fast playback.
// A second draw at the same time (e.g. the shadow) uses exactly the same pose.
LivingScene.motion=(()=>{
  function follow(a,time,pose,speeds={}){
    const state=(a.springs ||= {})[Object.keys(pose)[0]] ||= {time,angles:{},velocity:{}};
    const {angles,velocity}=state;
    const dt=Math.max(0,Math.min(.5,time-state.time));
    state.time=time;
    for(const [key,target] of Object.entries(pose)){
      const speed=speeds[key]??14;
      let x=angles[key]??target,v=velocity[key]??0;
      for(let left=dt;left>0;left-=.008){
        const h=Math.min(.008,left);
        v+=((target-x)*speed*speed-1.72*speed*v)*h;
        x+=v*h;
      }
      angles[key]=x;velocity[key]=v;
    }
    return angles;
  }
  // Interpolate tangents, not positions. Each step along the strip has
  // identical length however far the joint bends.
  function curve(angles,s){
    const x=s*(angles.length-1),i=Math.min(angles.length-2,Math.floor(x)),t=x-i;
    const p=j=>angles[Math.max(0,Math.min(angles.length-1,j))];
    const m=(p(i+1)-p(i-1))/2,n=(p(i+2)-p(i))/2;
    return p(i)+(p(i+1)-p(i))*t*t*(3-2*t)+t*(1-t)*((1-t)*m-t*n);
  }
  function strip(g,image,x,y,length,width,angles,bulge=()=>1){
    const count=90,h=image.height/count,step=length/count;
    for(let i=0;i<count;i++){
      const s=i/count,r=curve(angles,s),w=width*bulge(s);
      const top=Math.max(0,image.height-h*(i+2.2)),height=image.height-h*i-top;
      g.save();g.translate(x,y);g.rotate(r);
      g.drawImage(image,0,top,image.width,height,-w/2,-height*step/h,w,height*step/h);
      g.restore();x+=Math.sin(r)*step;y-=Math.cos(r)*step;
    }
    return {x,y};
  }
  const poses={
    rest:[-80,-22,46,34,-26,0,0],look:[-88,-40,26,14,-44,-22,-4],
    over:[-94,-88,-62,-62,-78,-46,-12],take:[-108,-140,-142,-112,-86,-58,-21],
    lift:[-78,-28,34,26,-14,6,-1],up:[-80,-30,34,24,10,27,2],
    fly:[-87,-47,54,32,-59,0,0]
  };
  function heron(g,draw,a,time,neck){
    const deg=Math.PI/180,breath=Math.sin(time*1.9);
    const target=poses[a.pose||(a.air?'fly':'rest')];
    const p=follow(a,time,{...target.map(v=>v*deg),jaw:a.bite,feet:a.air},
      [7.2,6.6,6,5.6,5.6,5.8,5]);
    // The example faces left. This coordinate frame always faces right.
    g.save();g.translate(0,-122);g.scale(-.26,.26);
    for(const side of [-1,1]){
      draw('heron-leg',side*27,-24,250/1.24,{ax:.603,ay:.04,rot:-1.24*p.feet+side*.04});
    }
    g.rotate(p[6]);g.translate(-930,-470);
    const wing=(offset)=>draw('heron-wing',862,340,459,{ax:.14,ay:.38,rot:.36-offset*a.flap});
    if(a.air)wing(1.76);
    const angles=[0,1,2,3,4].map(i=>p[i]-p[6]+deg*breath*i*.28);
    const end=strip(g,neck,768,292,470,96,angles,s=>a.gulp==null?1:1+.3*Math.exp(-(((s-a.gulp)/.07)**2)));
    draw('heron-body',702,197+breath*2,615/1.24,{ax:0,ay:0});
    wing(1.53);
    g.translate(end.x,end.y);g.rotate(p[5]-p[6]+breath*.012);g.scale(.8,.8);
    draw('heron-crest',26,-122,623/1.24,{ax:.712,ay:.175,rot:.028*breath});
    draw('heron-jaw',-117,-67,263*.97/1.24,{ax:.967,ay:.173,rot:(13.5-25*p.jaw)*deg});
    draw('heron-head',-331.5,-164.5,623/1.24,{ax:0,ay:0});
    const blink=Math.sin(Math.PI*Math.min(1,(time+2)%4.7/.26));
    if(blink>.01){
      g.beginPath();g.ellipse(-94,-109,17,16,0,0,7);g.clip();
      g.fillStyle='#e9e6dc';g.fillRect(-112,-126,38,35*blink);
    }
    g.restore();
  }
  return {follow,strip,heron};
})();
