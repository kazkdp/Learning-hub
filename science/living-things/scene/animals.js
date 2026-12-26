// All poses use the same 200-unit frame, anchored on the ground between the feet.
// Parts, hit points and the silhouette share that frame.
LivingScene.animals = (() => {
  const pieces = {
    robin:'body wing tail leg jaw', frog:'body arm thigh foot', snail:'body shell feeler',
    heron:'body wing leg', duck:'body wing leg jaw', tortoise:'shell head leg',
    cat:'body arm leg tail', rabbit:'body arm leg tail', gull:'body wing', crab:'body leg claw'
  };
  const birds = {
    gull:{body:[-102,-93,204],shoulder:[24,-56,139],wing:[-34,-48],beak:[83,-68],tip:[-91,-50]},
    robin:{body:[-54,-163,150], shoulder:[6,-104,116], tail:[-25,-91,86],
      leg:[-8,-49,44], jaw:[73,-132,26], wing:[-23,-90], beak:[89,-131], tip:[-91,-70]},
    heron:{body:[-52,-239,127],shoulder:[-2,-143,134],leg:[-18,-99,67],
      wing:[-45,-114],beak:[64,-211],tip:[-93,-90]},
    duck:{body:[-100,-133,200],shoulder:[24,-76,128],leg:[-4,-37,48],jaw:[62,-96,39],
      wing:[-24,-64],beak:[86,-94],tip:[-85,-62]}
  };
  // Extra cut-outs are loaded per Year 1 scene. Positions are in the
  // same local frame as the older animals, with the joint under the body.
  const rigs={
    // [paper, joint at hatch, joint on land, pivot, movement, growth interval].
    // The head (including the eye and mouth) stays on top throughout.
    brown:[
      ['brown-back',[10,-49,0],[-30,-47,97],.28,.27,'farKnee',2,3.57],
      ['brown-front',[42,-52,0],[54,-69,64],.29,.13,'farArm',3,3.96],
      ['brown-tail',[8,-48,130],[-48,-53,0],.9,.52,'swim',3.31,5],
      ['brown-body',[25,-56,0],[-12,-64,142],.5,.5,'trunk',2,4.75],
      ['brown-head',[37,-58,98],[41,-92,108],.5,.5,'head',2,5],
      ['brown-back',[11,-51,0],[-48,-51,108],.28,.27,'knee',2,3.57],
      ['brown-front',[40,-52,0],[28,-64,65],.29,.13,'arm',3,3.96]
    ],
    goldfish:[
      ['tailFin',-31,-44,77,.91,.5,'tail'],
      ['backFin',27,-65,65,.5,.84,'fin'],
      ['sideFin',4,-25,34,.9,.23,'ventral'],
      ['goldfish-body',35,-44,139,.5,.5,'body'],
      ['sideFin',61,-32,41,.91,.19,'side']
    ],
    crocodile:[['crocodile',0,-18,200]],snake:[['snake',0,-41,200]],
    penguin:[['penguin',0,-35,200]],swan:[['swan',0,-78,200]],
    trout:[['trout',0,-40,200]],fish:[['fish',0,-40,200]]
  };
  function articulated(ctx,draw,a,t){
    const ease=(a,b,x)=>{
      const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);
    };
    for(const row of rigs[a.name]){
      if(!Array.isArray(row[1]))continue;
      const [id,start,end,ax,ay,joint,lo,hi]=row,age=a.age??5;
      const body=ease(2,4.8,age),grown=ease(lo,hi,age),push=a.stretch||0,fold=a.fold||0;
      const width=start[2]+(end[2]-start[2])*grown;
      if(width<.01)continue;
      const x=start[0]+(end[0]-start[0])*body,y=start[1]+(end[1]-start[1])*body;
      const wave=Math.sin(t*6)*.23+a.wiggle*.24;
      const angles={farKnee:.96*(1-body)+push*1.56,farArm:-.3-.39*a.hop,
        swim:wave,trunk:-push*.13,head:-.14*body-.16*push+.014*Math.sin(t*2),
        knee:.21*(1-body)+push*1.83,arm:.21*(1-body)-.65*a.hop};
      draw(id,x,y+10*fold,width,{ax,ay,rot:angles[joint],sy:1-.14*fold});
    }
    for(const [id,x,y,b,ax=.5,ay=.5,part] of rigs[a.name]){
      if(Array.isArray(x)||part && a.missing===part)continue;
      const pose={ax,ay};
      const fin=Math.sin(t*4.5)+2*a.wiggle;
      if(part==='tail'){
        pose.rot=.42*a.wiggle+.038*Math.sin(t*3);
        pose.sx=1-.31*Math.abs(a.wiggle);
      }else if(part==='fin'){pose.rot=.057*fin;pose.sy=1+.09*fin;}
      else if(part==='side')pose.rot=.19*Math.sin(t*4)+.37*a.wiggle;
      else if(part==='ventral')pose.rot=.31+.12*Math.sin(t*4-.8);
      else if(!part)pose.rot=a.wiggle*.13+.015*Math.sin(t*2);
      draw(id,x,y,b,pose);
    }
  }
  // The same joints serve both colourways. Shoulders, ankles and the two
  // lengths of spine are all in the animal's local 200-unit frame.
  const runners=Object.fromEntries(['sand-lizard','green-lizard'].map(name=>[name,{
    spine:[['tail',-104,92,-31.9,1.19],['body',-16,120,-44,1]],
    limbs:[['front',58,-23,44,.19,.21,.69],['back',-6,-21,32,.81,.18,.73]]
  }]));
  const skins={};
  function bind(art){
    for(const name of Object.keys(runners))for(const part of ['tail','body','front','back']){
      const id=name+'-'+part;skins[id]=art[id];
    }
  }
  function runPose(g,a,t){
    const rig=runners[a.name],lift=a.lift||0,stretch=a.stretch||0;
    const phase=a.stride*Math.PI/11,amp=(a.running||0);
    // A wave travels nose to tail. The tail keeps following on the last stride.
    const spine=x=>amp*(2.7+Math.max(-x,0)*.061)*Math.sin(phase+x*.044)
      -lift*Math.max(0,x-50)*.159-stretch*2+.62*Math.sin(2.3*t+x*.024);
    const reach=x=>x+stretch*Math.max(0,x+8)*.066;
    const im=part=>skins[a.name+'-'+part];
    function limb([id,x,y,width,px,py,ankle],side){
      const front=id==='front',image=im(id),h=width*image.height/image.width;
      x+=side*5;
      const sx=reach(x),sy=y+spine(x),end=h*(ankle-py);
      const [dx,up]=foot(a,(front===(side===1))?0:.5);
      const slow=front&&side===1?a.cold||0:0;
      const ax=x+dx+slow*5,ay=y+end+up-slow*4-(side<0?5:0);
      // Shear only above the ankle. All the toes share one rigid planted
      // transform until the next swing, even while the shoulder moves.
      g.save();g.translate(sx,sy);
      g.transform(1,0,(ax-sx)/end,(ay-sy)/end,0,0);
      g.drawImage(image,0,0,image.width,image.height*ankle,-px*width,-py*h,width,h*ankle);
      g.restore();
      g.drawImage(image,0,image.height*ankle,image.width,image.height*(1-ankle),ax-px*width,ay-.25,width,h*(1-ankle)+.25);
    }
    for(const part of rig.limbs)limb(part,-1);
    for(const [id,left,width,y,scale] of rig.spine){
      const image=im(id),h=width*image.height/image.width*scale;
      const count=12,step=width/count;
      for(let i=0;i<count;i++){
        const x=left+step*i,dx=reach(x+step)-reach(x),dy=spine(x+step)-spine(x);
        g.save();g.translate(reach(x),y+spine(x));g.transform(1,dy/dx,0,1,0,0);
        g.drawImage(image,image.width*i/count,0,image.width/count,image.height,0,0,dx+.36,h);
        g.restore();
      }
    }
    for(const part of rig.limbs)limb(part,1);
  }
  // The shoulder is under the top of the foreleg. The sole stays on
  // the ground while the shoulder moves to the next foothold.
  const farm={
    cow:  {body:[-14,-92,142],head:[39,-102,82,.19,.61],back:[-54,-102,68],front:[34,-94,37],tail:[-74,-125,27,.72]},
    calf: {body:[-14,-93,140],head:[39,-103,82,.19,.62],back:[-54,-102,66],front:[34,-96,33],tail:[-74,-124,26,.76]},
    dog:  {body:[-10,-79,140],head:[39,-94,84,.23,.64],back:[-51,-90,62],front:[35,-88,40],tail:[-68,-103,46,.52]}
  };
  // Neck angle and shoulder drop are measured from each resting pose.
  const grazers={
    cow:{...farm.cow,bow:[1.13,28]},
    horse:{body:[-24,-100,159],head:[33,-105,109,.22,.78],bow:[1.04,17],front:[31,-107,32],back:[-45,-114,74]},
    sheep:{body:[-17,-79,151],head:[39,-82,79,.24,.68],bow:[1.07,22],front:[32,-81,40],back:[-52,-87,54]}
  };
  const seal=[['seal-body',-20,-2,166,.5,1],['seal-head',36,-24,77,.24,.72],['seal-flipper',27,-26,52,.16,.28]];
  function sealPose(d,a){
    for(const [id,x,y,b,ax,ay] of seal){
      const press=a.press||0,head=id.endsWith('head'),fin=id.endsWith('flipper');
      const push=a.push||0;
      d(id,x+(fin?9*push:0),y-(head?6:0)*press,b,{ax,ay,sy:fin?1:1+.17*press,
        rot:head?.46*a.lower-.43*a.away:fin?-.67*push:0});
    }
  }
  function catPose(g,d,a,t){
    const lower=a.lower,lick=a.lick||0;
    for(const side of [-1,1]){
      if(side>0){
        d('cat-tail',-52,-77,83,{ax:.09,ay:.67,sx:-1,rot:.1+.12*Math.sin(t*3)});
        g.save();g.translate(-38,-80);g.rotate(.39*lower);g.translate(38,80);
        const coat=()=>d('cat-body',19,-82,174,{sx:-1});
        g.save();g.clip(new Path2D('M-74 -137H44L64 -94L70 -36H-74Z'));coat();g.restore();
        g.translate(55,-82);g.rotate(.49*lower-.36*a.away);g.translate(-55,82);
        g.clip(new Path2D('M41 -145H121V-53L60 -50Q33 -65 41 -145Z'));coat();g.restore();
      }
      for(const front of [false,true]){
        const [dx,lift]=foot(a,front===(side===1)?.5:0),up=front&&side===1?lick:0;
        const h=front?74.7:73.9;
        g.save();g.translate((front?59:-40)+side*9,-h+(front?32*lower:0));
        g.rotate(-1.26*up);
        g.transform(1,0,dx/h,1+(lift-(front?32*lower:0)-21*up)/h,0,0);
        d(front?'cat-arm':'cat-leg',0,0,front?37:42,{sx:-1,ay:0});g.restore();
      }
    }
  }
  function farmPose(g,d,a,t){
    const r=a.dining?grazers[a.name]:farm[a.name],air=Math.sin(a.stride*.196)*2+Math.sin(2*t)*.68;
    const drop=(r.bow?.[1]||0)*(a.lower||0);
    const put=(part,x,y,b,o)=>d(a.name+'-'+part,x,y,b,o);
    for(const side of [-1,1]){
      if(side===1){
        if(r.tail){
          const [x,y,width,ax]=r.tail;
          put('tail',x,y+air,width,{ax,ay:.06,rot:.22+a.wiggle*.74+.036*Math.sin(t*2)});
        }
        const [cx,cy,b]=r.body;
        put('body',cx,cy+air+drop*.46,b,{rot:drop/109});
        const [hx,hy,hb,px,py]=r.head;
        put('head',hx,hy+air+drop,hb,{ax:px,ay:py,rot:(a.nod||0)+(r.bow?.[0]||0)*(a.lower||0)-.4*(a.away||0)+.014*Math.sin(t*2)});
      }
      for(const part of ['front','back']){
        const [x,y,b]=r[part],[dx,dy]=foot(a,(part==='front')===(side===1)?.5:0);
        const shift=air+(part==='front'?drop:0);
        g.save();g.translate(x+side*7,y+shift);g.transform(1,0,dx/-y,1+(dy-shift)/-y,0,0);
        put(part,0,0,b,{ay:0});g.restore();
      }
    }
  }
  const mothers={
    cat:[-69,-49,85,.31,.71,1],dog:[-67,-49,92,.31,.7,1],
    rabbit:[-68,-44,94,.69,.7,-1],mouse:[-70,-41,91,.34,.66,1]
  };
  function rest(g,d,a,t){
    const [x,y,b,ax,ay,sx]=mothers[a.name];
    const breath=Math.sin(t*2)*.5;
    d(a.name+'-rest',0,0,200,{ay:1,sx:1+.075*(a.stretch||0),sy:1+breath*.012});
    a.coat?.(g);
    g.save();g.translate(x,y+breath);
    g.rotate(-.32*(a.chin||0)+.27*(a.watch||0));
    g.scale(sx,1);d(a.name+'-mother',0,0,b,{ax,ay});
    a.blink?.(g,b,ax,ay);g.restore();
  }
  const animal = (name,x=0,y=0,size=1) => ({name,x,y,size,flap:0,hop:0,tuck:0,
    stride:0,wiggle:0,bite:0,slide:0,air:0});
  // Compute foot positions in ground coordinates. A foot stays at its
  // last foothold until swing, then reaches the next one before taking load.
  function foot(a,phase) {
    const {stride,distance=0} = a;
    const pitch = runners[a.name]?22:a.name==='tortoise'?38:a.name==='crab'?33:64;
    // End on a whole pair of strides. The first and last swings are shorter.
    const span = distance ? distance/Math.max(1,Math.round(distance/pitch)) : pitch;
    const cycle = Math.floor(stride/span-phase);
    const t = Math.min(1,(stride/span-phase-cycle)/.46);
    const contact = i => i<0?0:i+phase+1>=Math.round(distance/span)?distance:(i+phase+.73)*span;
    const dx = contact(cycle-1), step = contact(cycle)-dx;
    return [dx+step*t*t*(3-2*t)-stride,-Math.min(11,step*.21)*Math.sin(t*Math.PI)];
  }
  function walk(w,a,x) {
    const from = a.x;
    a.distance = (x-from)/a.size;
    return w.tween(.5+a.distance/(a.name==='tortoise'?57:104),k=>{
      a.x = w.mix(from,x,k); a.stride = a.distance*k;
    }).then(()=>{ a.distance = a.stride = 0; });
  }
  function at(a,part) {
    const bird = birds[a.name];
    const point = a.name==='hen'?{beak:[-95,-177],tail:[77,-147]} : bird ? {wing:bird.wing,beak:bird.beak,tail:bird.tip,leg:[0,-19]} :
      a.name==='cat'?{tail:[-95,-80],leg:[40,-24],ears:[68,-115]} :
      a.name==='tortoise'?{leg:[43,-16],shell:[-16,-65]}:
      {leg:[-47,-34],shell:[-24,-70],feeler:[79,-83]};
    const [x,y] = point[part] || [0,-65];
    return {x:a.x+x*a.size,y:a.y+y*a.size};
  }
  // Use the original birds' paper. The bends are at the two narrow
  // stretches of the S-shaped neck, under the feathers on the next piece.
  function wade(g,d,a,time){
    const bend=a.lower||0,drop=bend*17+Math.sin(a.stride*.196)*1.8;
    for(const side of [-1,1]){
      const [dx,lift]=foot(a,side===1?.5:0);
      g.save();g.translate(-15+side*10,-102+drop);
      g.transform(1,0,dx/100,1+(lift-drop)/101,0,0);
      d('heron-leg',0,0,68,{ax:.7,ay:.06,sx:-1});g.restore();
    }
    const piece=path=>{
      g.save();g.clip(new Path2D(path));
      d('heron-body',-52,-239,127,{ax:1,ay:0,sx:-1});g.restore();
    };
    const hinge=(x,y,r)=>{g.translate(x,y);g.rotate(r);g.translate(-x,-y);};
    g.save();g.translate(0,drop);
    hinge(-14,-112,.73*bend);
    piece('M-55 -165H2Q21 -193 36 -164V-84H-55Z');
    d('heron-wing',-2,-143,134,{ax:.14,ay:.38,sx:-1,rot:-.36-.32*bend});
    const joint=(x,y,r)=>{
      g.save();g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.clip();
      d('heron-body',x,y,157,{ax:(75-x)/127,ay:(y+239)/148,sx:-1});g.restore();
    };
    joint(18,-173,13);
    hinge(18,-173,1.95*bend);
    piece('M-25 -207Q-13 -216 1 -204L32 -184Q34 -163 16 -164Q4 -168 3 -178Z');
    joint(-14,-207,9);
    hinge(-14,-207,-1.21*bend-.42*(a.away||0)+.012*Math.sin(time*2));
    piece('M-58 -244H82V-205H-1Q-13 -193 -26 -204H-58Z');
    g.restore();
  }
  function paint(ctx,draw,a,time=0) {
    const {name,flap,air,hop,tuck,wiggle,slide,missing} = a;
    const breathe = Math.sin(time*2.2), bird = birds[name];
    ctx.save(); ctx.translate(a.x,a.y); ctx.scale(a.size,a.size);
    const put = (id,x,y,width,ax=.5,ay=.5,rot=0,sx=1,sy=1) =>
      draw(name+'-'+id,x,y,width,{ax,ay,rot,sx,sy});
    // Shear the cut-out between its covered shoulder and planted sole.
    function step(id,x,y,width,phase,sx=-1) {
      const [dx,lift] = foot(a,phase);
      ctx.save(); ctx.translate(x,y);
      ctx.transform(1,0,dx/-y,1+lift/-y,0,0);
      put(id,0,0,width,.5,0,0,sx); ctx.restore();
    }
    const rock = Math.sin(a.stride*(name==='tortoise'?.33:.196))*2;
    if (a.dining&&name==='heron')wade(ctx,draw,a,time);
    else if(a.dining&&name==='cat')catPose(ctx,draw,a,time);
    else if(a.dining&&name==='seal')sealPose(draw,a);
    else if (a.rest) rest(ctx,draw,a,time);
    else if (farm[name]||a.dining&&grazers[name]) farmPose(ctx,draw,a,time);
    else if (runners[name]) { if(a.face===-1)ctx.scale(-1,1);runPose(ctx,a,time); }
    else if (rigs[name]) articulated(ctx,draw,a,time);
    else if (name==='crab') {
      // Four walking legs on each side. The two front claws hinge separately.
      for (const d of [-1,1]) for (let i=0;i<4;i++) {
        const [dx,lift] = foot(a,((i+(d>0?1:0))%2)*.5);
        const reach = 78-i*8, drop = 35+i*3;
        ctx.save(); ctx.translate(d*(39-i*4),-79+i*10+rock);
        // The tip is (.97,.99) and the hip (.07,.22) in the painted leg.
        ctx.transform(d,0,dx/drop,1+(lift-rock)/drop,0,0);
        put('leg',0,0,reach,.07,.22,0,1,drop/(.515*reach));
        ctx.restore();
      }
      put('body',0,-72+rock+breathe,119);
      for (const d of [-1,1]) put('claw',d*42,-57+rock,46,.87,.17,
        d*(-.1-wiggle*.46+.07*breathe),d);
    } else if (!pieces[name]) {
      draw(name,0,0,200,{ay:1});
    } else if (bird) {
      const {body,shoulder:[x,y,width],leg,jaw,tail} = bird;
      const sweep = -.36 + 1.53*flap;
      function wing(far) {
        if (missing==='wing') return;
        put('wing',x+(far?9*Math.abs(flap):0),y,width,.14,.38,sweep+(far?.21*Math.abs(flap):0),
          -(1+Math.abs(flap)*.21),1-.21*Math.abs(flap));
      }
      if (name==='duck' && !air) {
        for (const d of [-1,1]) step('leg',leg[0]+d*16,-39.8,48,d>0?.5:0);
      } else if (leg) for (const d of [-1,1])
        put('leg',leg[0]+d*12,leg[1],leg[2],.9,.06,air*.93+d*.13,-1);
      if (!missing) wing(true);
      ctx.translate(0,breathe*1.1-air*4+rock);
      if (tail) put('tail',...tail,.05,.5,-.17+wiggle*.46+.07*flap,-1);
      put('body',...body,1,0,0,-1);
      if (jaw) put('jaw',...jaw,.95,.42,.55*a.bite,-1);
      wing(false);
    } else if (name==='tortoise' || name==='cat') {
      const cat = name==='cat';
      for (const d of [-1,1]) {
        if (d===1 && cat) {
          put('tail',-52,-77,83,.09,.67,.08+wiggle*.76+.035*breathe,-1);
          put('body',19,-82+rock+breathe,174,.5,.5,0,-1);
        }
        step('leg',-40-d*9,cat?-73.9:-38.2,cat?42:29,d>0?0:.5,cat?-1:1);
        step(cat?'arm':'leg',(cat?61:41)+d*9,cat?-74.7:-38.2,cat?37:29,d>0?.5:0,cat?-1:1);
      }
      if (!cat) {
        put('head',36,-39+rock+breathe,67,.05,.6,-.08*breathe+.54*(a.lower||0)-.4*(a.away||0));
        put('shell',-16,-18+rock,158,.5,1,wiggle*.09);
      }
    } else if (name==='rabbit') {
      const fold = a.fold || 0, push = a.stretch || 0;
      put('tail',-81,-46,44,.5,.5,.35*hop);
      for (const d of [-1,1]) {
        if (d===1){
          const tilt=a.dining?-.14+.22*a.lower-.35*a.away:0;
          put('body',6,-14+fold*9,181,.5,1,tilt-.14*hop,-1,1-fold*.14);
        }
        put('leg',-42+d*7,-66+fold*10,100,.32,.22,1.38*push,-1,1-.15*fold);
        put('arm',42+d*8,-59+fold*10,60,.26,.21,-.58*hop,-1,1-.16*fold);
      }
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
  return {farm,mothers,bind,runners,rigs,pieces,birds,animal,at,paint,beat,fly,leap,hide,glide,walk};
})();
