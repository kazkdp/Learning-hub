// Coordinates on the original 312 by 316 painted squirrel. Cut between
// overlapping curls, and extend the paper under each moving joint.
LivingScene.squirrel=(()=>{
  function prepare(box){
    const im=box.art.squirrel;
    function cut(name,x,y,w,h,path,under){
      const canvas=box.sheet(w,h),g=canvas.getContext('2d');
      g.translate(-x,-y);
      if(under){
        g.save();g.clip(new Path2D(under));
        g.drawImage(im,145,147,32,34,x,y,w,h);
        g.restore();
      }
      g.clip(new Path2D(path));g.drawImage(im,0,0);
      box.cutout('red-'+name,canvas,Math.max(w,h));
    }
    cut('tail',128,0,184,307,'M128 0H312V308H175Q244 221 180 148L128 115Z',
      'M171 296Q210 260 176 177L151 105L234 139L227 236Q225 300 171 296');
    cut('body',0,0,221,296,'M0 0H127L125 113Q231 155 212 239L184 276L133 292L96 287L65 272L64 219L71 202L64 191L55 166L0 147Z',
      'M76 126C35 226 103 307 166 283C234 259 226 148 134 131Z');
    cut('arm',29,127,106,94,'M29 221V161L63 194L99 127Q137 133 127 177Q125 194 96 201L64 204L62 221Z',
      'M48 191Q61 174 76 168L106 147L111 185L62 207Z');
    cut('leg',72,190,145,126,'M73 316L73 302L101 292H125C95 254 117 183 162 196C212 198 231 252 193 309L173 307L173 316Z');
  }
  function animal(x,y){
    const a={x,y,angle:0,tail:0,v:0,scale:.27,phase:0,run:0,flick:0,face:1,reach:0};
    a.step=dt=>{
      // A small lag at the tail root keeps the tip trailing on tight turns.
      const to=a.flick-a.angle*.35+a.run*.74+.14*a.run*Math.sin(a.phase-1.1);
      for(let t=dt;t>0;t-=.01){
        const h=Math.min(.01,t);
        a.v+=((to-a.tail)*141-a.v*14)*h;a.tail+=a.v*h;
      }
    };
    return a;
  }
  function paint(g,draw,a,t){
    const {phase,run,face,reach}=a;
    g.save();g.translate(a.x,a.y);
    g.scale(face*a.scale,a.scale);g.rotate(a.angle);
    g.translate(-144,-304+Math.sin(t*2)*2-run*13*Math.abs(Math.sin(phase)));
    const arm=side=>draw('red-arm',109+side*11,163,106,{ax:.75,ay:.38,
      rot:.23*side+run*Math.sin(phase+side*1.56)*.87+reach*.46});
    const leg=side=>draw('red-leg',154+side*12,231,145,{ax:.56,ay:.32,
      rot:side*.12+run*Math.sin(phase-side*1.56)*.75});
    draw('red-tail',181,272,184,{ax:.29,ay:.89,rot:a.tail+.035*Math.sin(t*2)});
    leg(-1);arm(-1);
    draw('red-body',145,213,221,{ax:145/221,ay:213/296});
    leg(1);
    if(a.acorn)draw('acorn',16,242+reach*40,105,{rot:-.15,ay:.78});
    arm(1);g.restore();
  }
  // A stride advances with distance along the path. Turn around the hip,
  // stretch forward on the long strides, and crouch before landing.
  async function run(w,a,x,y,angle,seconds){
    const from={...a},d=Math.hypot(x-a.x,y-a.y);
    await w.tween(seconds,(k,t)=>{
      a.run=Math.sin(Math.PI*t)**.55;
      a.phase=from.phase+k*d*.099;
      a.x=w.mix(from.x,x,k);a.y=w.mix(from.y,y,k)-12*a.run;
      a.angle=w.mix(from.angle,angle,w.part(t,0,.56))+.08*Math.sin(a.phase)*a.run;
    });
    a.run=0;
  }
  return {animal,prepare,paint,run};
})();
