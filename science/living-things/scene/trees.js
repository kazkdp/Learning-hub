LivingScene.trees=(()=>{
  const {files,paint}=LivingScene.year, red=LivingScene.squirrel;
  const X=-65,Y=123,sunX=193;
  const parts=['root','trunk','branch','leaf'];
  function prepare(box){
    red.prepare(box);
    otherTrees(box);
    function bark(id,name,x,y,w,h,path){
      const c=box.sheet(w,h),g=c.getContext('2d');
      g.translate(-x,-y);g.clip(new Path2D(path));g.drawImage(box.art[name],0,0);
      box.cutout(id,c,Math.max(w,h));
    }
    bark('oak-trunk','oak',86,164,184,174,'M155 164Q180 178 201 164L209 231C214 264 208 293 273 331L273 340H83V324Q144 302 145 256Q149 189 155 164');
    paint(box,'trunk-back',82,191,(g,fill)=>fill('#e8c897','M14 1Q42 8 70 1L78 189L2 189Z'));
    // Painted grain runs along each bough. A fork grows from a point
    // inside the main piece, so the cut ends remain covered as it lifts.
    for(let i=0;i<3;i++) paint(box,'oak-bough'+i,204,127,g=>{
      const p=[
        'M0 98C50 85 52 48 99 57Q136 68 171 4Q160 37 146 51Q183 48 201 23Q196 61 138 67Q107 82 84 76Q70 72 17 127Z',
        'M0 98C59 79 49 41 103 48L91 5Q103 33 120 44Q172 33 195 14C175 54 129 70 102 67Q73 66 17 127Z',
        'M0 95Q70 89 84 41L80 4Q97 24 98 43Q147 2 178 11Q129 22 115 58L193 48Q151 74 95 74Q46 128 5 126Z'
      ][i];
      g.clip(new Path2D(p));g.save();g.translate(0,130);g.rotate(-2.02);
      g.drawImage(box.art.oak,151,220,55,61,-60,-31,162,279);g.restore();
      g.fillStyle=box.paper('#a36c48',box.art.grain,.9);g.globalAlpha=.47;g.fillRect(0,0,204,127);
      for(let j=0;j<18;j++){
        g.strokeStyle=j%2?'#693924':'#e3b985';g.lineWidth=.5+j%3*.47;
        g.beginPath();g.moveTo(0,94+j*2);g.bezierCurveTo(76,18+j*3,101,87+j,195,8+j*2);g.stroke();
      }
    });
    for(let i=0;i<4;i++)paint(box,'oak-leaves'+i,208,148,g=>{
      const r=box.seeded(128+i*529);
      for(let j=0;j<33;j++){
        const theta=2.4*j+i,ring=Math.sqrt(1-j/34),x=103+Math.sin(theta)*ring*68,y=75+Math.cos(theta)*ring*39;
        const size=45+r()*17;
        g.save();g.translate(x,y);g.rotate(Math.PI-theta+.55*r());
        g.shadowColor='#32240093';g.shadowBlur=5;g.shadowOffsetY=3;
        g.filter='brightness('+(78+Math.round(r()*36))+'%)';
        g.drawImage(box.art.oakLeaf,-size*.46,-size*.53,size*.8,size);
        g.restore();
      }
    });
  }
  function otherTrees(box) {
    paint(box,'bough-lining',188,101,(g,fill)=>{
      fill('#be8558','M1 82Q40 80 67 51C92 29 116 48 157 24L182 8Q166 54 110 56Q79 53 64 78L5 99Z');
      fill('#e5bb82','M1 82Q40 80 67 51C92 29 116 48 157 24Q127 50 98 48Q83 52 70 57L29 84Z');
    });
    const birch=box.art.birch;
    // Keep the streaks in the white bark lined up with the long axis.
    paint(box,'birch-trunk',62,199,g=>g.drawImage(birch,120,203,62,148,0,0,62,199));
    for(let i=0;i<2;i++)paint(box,'birch-bough'+i,158,103,g=>{
      g.clip(new Path2D(i?'M0 82Q45 75 85 21L74 0L93 15L133 1L98 29L69 63L146 37L92 68L45 80L8 103Z':
        'M0 80Q55 74 73 50L61 7L83 40L118 1L92 46L153 19L114 51L67 68L12 102Z'));
      g.translate(0,111);g.rotate(-2.07);
      g.drawImage(birch,137,212,24,120,-62,-25,127,230);
    });
    for(let i=0;i<3;i++)paint(box,'birch-leaves'+i,182,143,g=>{
      for(let j=0;j<21;j++){
        const a=j*2.4+i,r=Math.sqrt(1-j/22);
        g.save();g.translate(90+54*r*Math.sin(a),70+36*r*Math.cos(a));g.rotate(a*.73);
        g.shadowColor='#353416a6';g.shadowBlur=6;g.shadowOffsetY=4;
        g.drawImage(box.art.appleLeaf,-19,-30,41,61);g.restore();
      }
    });
    paint(box,'apple-bough',156,102,g=>{
      g.clip(new Path2D('M0 71Q43 74 60 38L55 11L74 32L114 2L83 40L154 20Q122 46 95 47L71 57Q46 96 8 100Z'));
      g.translate(0,105);g.rotate(-2.03);
      g.drawImage(box.art.appleTreeMiddle,171,2,31,105,-70,-30,115,211);
    });
    for(const id of ['oak','birch'])paint(box,id+'-roots',294,139,g=>{
      const rand=box.seeded(id==='oak'?61:31);
      function root(x,y,a,len,width,depth) {
        const points=[[x,y]];
        for(let i=0;i<9;i++){
          a=a*.95+(rand()-.5)*.4;
          x+=Math.sin(a)*len/9;y+=Math.cos(a)*len/9;
          points.push([x,y]);
        }
        for(const [dy,colour,k] of [[2,'#60381f',1],[0,id==='oak'?'#b97744':'#c6a480',1],[-1,'#ffdf9a',.28]]){
          g.lineCap='round';g.strokeStyle=colour;
          for(let i=1;i<points.length;i++){
            g.lineWidth=width*k*(1-i/10);g.beginPath();
            g.moveTo(points[i-1][0],points[i-1][1]+dy);g.lineTo(points[i][0],points[i][1]+dy);g.stroke();
          }
        }
        if(depth)for(const j of [3,6])root(...points[j],a+(j===3?.74:-.83),len*.44,width*.41,depth-1);
      }
      for(let i=-3;i<=3;i++)root(147+i*6,2,i*.52,i?115:121,17,2);
    });
  }
  function orchard(g,draw,s,t){
    const {fold,kind,react}=s,apple=kind==='apple';
    if(apple){
      draw('trunk-back',X,112,44,{ay:1,sy:1.4});
      // Fold just the outer cluster, keeping the centre on the trunk.
      const edge=X-60;
      for(const left of [false,true]){
        g.save();g.translate(edge,0);
        if(left)g.scale(Math.cos(fold.leaf*2.28),1);
        g.beginPath();g.rect(0,-240,left?-188:282,282);g.clip();
        draw('appleTreeTop',60,-25,352,{ay:.94,sy:.65,rot:.03*s.shake*Math.sin(t*21)});
        g.restore();
      }
    }else{
      draw('birch-bough1',X,-12,173,{ax:.04,ay:.87,sx:-1});
      draw('birch-leaves1',X,-82,191,{ay:.74,rot:.1*s.shake*Math.cos(t*24)});
      draw('birch-leaves2',X+112,-45,154,{ay:.71,rot:.13*s.shake*Math.sin(t*24)});
    }
    g.save();g.translate(X-25,0);
    const a=fold.trunk*2.29;
    g.transform(Math.cos(a),-.1*Math.sin(a),0,1,0,0);
    if(apple)draw('appleTreeMiddle',31,127,406,{ay:1,sy:1.25});
    else draw('birch-trunk',25,128,63,{ay:1});
    g.restore();
    glow(g,X,43,56,102,react.trunk);
    if(fold.branch)draw('bough-lining',X+7,9,162,{ax:.05,ay:.9});
    draw(kind+'-bough'+(apple?'':'0'),X+6,11,167,{ax:.04,ay:.88,rot:-fold.branch*1.07});
    glow(g,X+96,-20,99,45,react.branch);
    if(!apple){
      g.save();g.translate(0,-143);g.scale(1,Math.cos(fold.leaf*2.21));g.translate(0,143);
      draw('birch-leaves0',X-102,-69,176,{ay:.77,rot:.09*s.shake*Math.sin(t*17)});g.restore();
      glow(g,X-106,-100,120,76,react.leaf);
    }
  }
  LivingScene.paper.trees={files:{...LivingScene.lawn.files,...files('squirrel oak oakLeaf appleTreeTop appleTreeMiddle appleTreeRoots appleTree birch appleLeaf soil')},prepare};
  const centres={root:[X,122],trunk:[X,49],branch:[X+93,-19],leaf:[X-111,-103]};
  const holes={trunk:[X,82],branch:[X+103,-33],leaf:[X-108,-61],root:[X-45,132]};
  function glow(g,x,y,width,height,k){
    if(!k)return;
    g.save();g.translate(x,y);g.scale(width,height);
    const light=g.createRadialGradient(0,0,0,0,0,1);
    light.addColorStop(0,'#fffced');light.addColorStop(.6,'#ffec78');light.addColorStop(1,'#ffcf4600');
    g.globalAlpha=.87*k;g.fillStyle=light;g.fillRect(-1,-1,2,2);g.restore();
  }
  function leaves(draw,s,t,i,x,y,width){
    const rot=.025*Math.sin(t*1.6+i*2)+s.shake*.14*Math.sin(t*19+2*i)+s.wind*.18*Math.cos(t*31+i);
    draw('oak-leaves'+i,x,y,width,{ay:.76,rot});
  }
  function oak(g,draw,s,t) {
    const {fold,hidden,react}=s;
    const part=(name,paint)=>{
      if(hidden[name])return;
      const k=s.fit[name]??1;
      g.save();const [x,y]=centres[name]||centres.branch;
      g.translate(x,y);g.scale(k,k);g.translate(-x,-y);
      paint();g.restore();
    };
    part(s.oneGap?'fixed':'branch',()=>{
      draw('oak-bough1',X,11,187,{ax:.05,ay:.88,sx:-1,rot:.09});
      draw('oak-bough2',X,-22,149,{ax:.05,ay:.9,rot:-.67});
    });
    part('trunk',()=>{
      draw('trunk-back',X,102,65,{ay:1,sy:1.1});
      g.save();g.translate(X-38,0);
      const angle=fold.trunk*2.37;
      g.transform(Math.cos(angle),-.16*Math.sin(angle),0,1,0,0);
      draw('oak-trunk',38,136,204,{ay:1,sy:1.06});
      if(fold.trunk>.67)draw('trunk-back',38,102,69,{ay:1,sy:1.03});
      g.restore();
      glow(g,X,43,61,104,react.trunk);
    });
    part('branch',()=>{
      if(fold.branch)draw('bough-lining',X+18,16,177,{ax:.05,ay:.9});
      draw('oak-bough0',X+20,9,183,{ax:.06,ay:.88,rot:-fold.branch*.89});
      glow(g,X+98,-20,96,42,react.branch);
    });
    part('leaf',()=>{
      leaves(draw,s,t,1,X-31,-67,196);
      leaves(draw,s,t,2,X+54,-89,193);
      leaves(draw,s,t,3,X+141,-55,157);
      g.save();g.translate(X-70,-123);g.transform(1,0,-.35*fold.leaf,Math.cos(fold.leaf*2.25),0,0);g.translate(70-X,123);
      leaves(draw,s,t,0,X-128,-54,180);g.restore();
      glow(g,X-106,-100,120,76,react.leaf);
    });
  }
  function picture(g,draw,s,t){
    const {lid,react,animal,show,fold,hidden}=s;
    LivingScene.lawn.ground(draw,40);
    draw('soil',0,Y,905,{ay:.08});
    if(!hidden.root){
      draw(s.kind==='apple'?'appleTreeRoots':(s.kind||'oak')+'-roots',X,Y-7,276,{ay:0,sy:s.fit.root??1});
      glow(g,X,177,149,88,react.root);
    }
    if(s.sunflower){
      const sx=s.kind==="birch" && lid?247:sunX;
      g.save();g.translate(sx,Y);g.scale(.423,.423);
      const plant=s.sunflower;
      plant.bend=-1.42*s.wind;plant.tilt=-.54*s.wind;
      plant.react.leaf=react.leaf;plant.react.root=react.root;
      s.paintSun(g,plant,t);g.restore();
      glow(g,sx,164,80,52,react.root);glow(g,sx,19,82,92,react.leaf);
    }
    g.save();g.translate(0,Y+2);g.scale(1,Math.cos(lid*Math.PI/2));
    draw('soil-lid',0,-5,905,{ay:0,sy:.38});g.restore();
    (s.kind?orchard:oak)(g,draw,s,t);
    if(!hidden.root && !s.lid){
      g.save();g.translate(X,137);g.scale(1,Math.cos(fold.root*2.18));
      for(const d of [-1,1])draw('tuft2',d*46,0,99,{ay:.92,sx:d,sy:.73,rot:d*.15-s.wind*.87});
      g.restore();
    }
    draw('tuft1',273,139,70,{ay:.95,rot:-s.wind*.97});
    if(s.hintTail){
      const [x,y]=holes[s.at];
      draw('red-tail',x+27,y-14,46,{ax:.3,ay:.9,rot:.71,sx:s.hintTail*.6,sy:s.hintTail*.8});
    }
    if(show){
      g.save();
      if(s.cover){
        g.beginPath();g.rect(-600,-44+s.cover*112,1200,400);g.clip();
      }
      if(show<1){
        const [x,y]=holes[s.at];
        g.beginPath();g.rect(x-82,y-128,164,128);g.clip();
      }
      red.paint(g,draw,animal,t);g.restore();
    }
    if(s.cloud!=null){
      const x=247-472*s.cloud;draw('wind',x,-142,119,{sx:-1});
      g.strokeStyle='#fff5d7';g.lineWidth=4;g.lineCap='round';
      for(let i=0;i<3;i++){
        g.beginPath();g.moveTo(x-16,-126+13*i);g.quadraticCurveTo(x-36,-118+13*i,x-72,-126+13*i);g.stroke();
      }
    }
  }
  function scene(w,props={}){
    const animal=red.animal(X,80);
    return LivingScene.places.scene([],{outside:picture,surfaceBits:true,animal,walker:animal,react:{root:0,trunk:0,branch:0,leaf:0},show:0,wind:0,shake:0,
      lid:0,hidden:{},fit:{},fold:{root:0,trunk:0,branch:0,leaf:0},sunflower:w.adult(),paintSun:w.plant.paint,...props});
  }
  function start(api,props){return LivingScene.places.start(api,[],scene(api.w,props));}
  return {scene,start,X,Y,sunX,parts,centres,holes,glow,oak};
})();

// The same leaf supplies the veins on the paper and the leaf on the twig.
LivingScene.wood=(()=>{
  const chestnut='horse chestnut',names=['oak','holly',chestnut];
  const species={
    oak:{leaf:'oakLeaf',foot:.34,fruit:'acorn',brown:'autumnLeaf'},
    holly:{leaf:'hollyLeaf',foot:.5,fruit:'berries',frame:'hollyFrame'},
    [chestnut]:{leaf:'chestnutLeaf',foot:.5,fruit:'conker',brown:'brownChestnut',frame:'chestnutFrame'},
    apple:{leaf:'appleLeaf',foot:.26},
    birch:{brown:'brownBirch'}
  };
  const files=LivingScene.year.files('oakLeaf appleLeaf chestnutLeaf hollyLeaf tuft1 tuft2 lawn',
    'frontFork hollyFrame chestnutFrame berries');
  // Equalise the leaf papers, retaining changes in light across the veins.
  function prepare(box){
    for(const [key,{leaf}] of Object.entries(species)){
      if(!leaf)continue;
      const im=box.art[leaf],c=box.sheet(400,400),g=c.getContext('2d');
      const k=390/Math.max(im.width,im.height);
      g.drawImage(im,200-im.width*k/2,5,im.width*k,390);
      const frame=g.getImageData(0,0,400,400),d=frame.data;
      let sum=0,count=0;
      for(let j=0;j<d.length;j+=4)if(d[j+3]>190){sum+=d[j+1];count++;}
      for(let j=0;j<d.length;j+=4){
        const l=d[j+1]-sum/count;
        d[j]=110+l*1.15;d[j+1]=131+l;d[j+2]=50+l*.88;
      }
      g.putImageData(frame,0,0);box.art['pressed-'+key]=c;
      box.cutout('pressed-'+key,c,400);
    }
  }
  function fork(draw,name,x,y,size,shake=0){
    draw('frontFork',x,y,size,{ax:.08,ay:.94});
    for(const [i,[u,v,a]] of [[.63,-.7,.65],[.76,-.56,1.7],[.39,-.38,-.7],[.72,-.33,1.46]].entries()){
      draw('pressed-'+name,x+u*size,y+v*size,size*.61,{ax:species[name].foot,ay:.97,rot:a+shake*(i%2?1:-1)});
    }
  }
  return {files,species,names,prepare,fork};
})();

// A winter skeleton and fixed leaf joints. Coordinates below are relative
// to the foot of a tree on a 300-unit square of paper.
LivingScene.seasons=(()=>{
  const {names:[oak,holly,chestnut],species}=LivingScene.wood;
  const plans={
    oak:{parts:[['oak-trunk',0,2,154,.5,1],['oak-bough0',7,-103,126,.05,.87,-.14],
      ['oak-bough1',0,-104,126,.05,.87,.22,-1],['oak-bough2',0,-119,125,.05,.9,-.91],
      ...[[-81,-160,-.48],[-46,-142,-.38],[1,-141,-.1],[46,-149,.29],[88,-164,.64]]
        .map(([x,y,r])=>['oakTwig',x,y,78,.49,1,r])],size:50},
    birch:{parts:[['birch-trunk',0,0,59,.5,1],...[1,-1].flatMap(d=>[
      ['birch-bough0',0,-108,111,.05,.86,-.15*d,d],['birch-bough1',0,-144,107,.05,.88,-.64*d,d]])],size:45},
    apple:{parts:[['appleFrame',0,0,218,.5,1]],size:51},
    [chestnut]:{parts:[['chestnutFrame',0,0,255,.5,1]],size:57},
    holly:{parts:[['hollyFrame',0,0,186,.54,1]],size:55,green:true},
    fir:{parts:[['hillFir',0,0,182,.5,1]],green:true,ice:[[0,-241],[-24,-196],[38,-156],[-49,-118],[51,-75]]},
    pine:{parts:[['hillPine',0,0,202,.5,1]],green:true,ice:[[3,-267],[-38,-240],[-73,-216],[61,-211],[35,-172]]}
  };
  const foliage={};
  function prepare(box){
    const {sheet,art,seeded,cutout}=box,parts={};
    // Use the existing painted oak and birch parts, without a second set
    // of shadows on the overlaps between a trunk and a fork.
    LivingScene.paper.trees.prepare({...box,cutout:(key,c)=>parts[key]=c});
    const rand=seeded(117);
    for(const [name,plan] of Object.entries(plans)){
      const c=sheet(640,600),g=c.getContext('2d');g.scale(2,2);g.translate(160,300);
      for(const [key,x,y,width,ax,ay,rot=0,d=1] of plan.parts){
        const im=parts[key]||art[key],height=width*im.height/im.width;
        // Embed each twig base in the nearest solid part of its own bough.
        let baseX=x,baseY=y;
        if(key==='oakTwig'){
          const r=32,patch=g.getImageData(320+x*2-r,600+y*2-r,2*r,2*r).data;
          let best=Infinity;
          for(let v=-r;v<r;v++)for(let u=-r;u<r;u++){
            const d=u*u+v*v;
            if(d<best&&patch[((v+r)*r*2+u+r)*4+3]>225){baseX=x+u/2;baseY=y+v/2;best=d;}
          }
        }
        g.save();g.translate(baseX,baseY);g.rotate(rot);g.scale(d,1);
        g.drawImage(im,-ax*width,-ay*height,width,height);g.restore();
      }
      cutout('winter-'+name,c,640);
      if(plan.ice)continue;
      const pixels=g.getImageData(0,0,640,600).data,points=foliage[name]=[];
      // Find solid paper close to each intended joint, even on fine forks.
      for(let y=45;y<210;y+=29)for(let x=38;x<300;x+=32){
        let best=22,point;
        for(let j=-21;j<=21;j++)for(let i=-21;i<=21;i++){
          const p=((y+j)*1280+2*(x+i))*4+3;
          if(pixels[p]<192||pixels[p+4]<164)continue;
          const distance=Math.hypot(i,j);
          if(distance<best){best=distance;point={x:x+i-160,y:y+j-300};}
        }
        if(!point||points.some(p=>Math.hypot(p.x-point.x,p.y-point.y)<20))continue;
        const u=rand();
        if(y<168)points.push({...point,u:rand(),angle:Math.atan2(point.x,-point.y-148)-1.03,
          size:plan.size*.75,land:rand()*20-5,drift:28*(rand()-.5)});
        points.push({...point,u,angle:Math.atan2(point.x,-point.y-148)+(rand()-.5)*1.66,
          size:plan.size*(.85+.25*rand()),land:rand()*20-6,drift:40*(rand()-.5)});
      }
      const leaf=art[species[name]?.leaf||'appleLeaf'];
      for(let i=-4;i<=10;i++){
        const page=sheet(134,172),ctx=page.getContext('2d');
        ctx.drawImage(leaf,0,0,134,172);
        // Change the colour and keep the painted light, so the veins still show when it is brown.
        if(i>0){
          ctx.globalCompositeOperation='color';ctx.globalAlpha=Math.min(i*.13,1);
          ctx.fillStyle=i<6?'#eda322':'#b9682a';ctx.fillRect(0,0,134,172);
          ctx.globalCompositeOperation='multiply';ctx.globalAlpha=Math.max(0,i-5)*.2;
          ctx.fillStyle=['#e3b070','#c98f5c','#a9714a'][Math.max(0,i-8)];ctx.fillRect(0,0,134,172);
        }
        ctx.globalCompositeOperation='source-atop';
        ctx.fillStyle='#c9e553';ctx.globalAlpha=Math.max(0,-i*.12);ctx.fillRect(0,0,134,172);
        ctx.globalCompositeOperation='destination-in';ctx.globalAlpha=1;ctx.drawImage(leaf,0,0,134,172);
        cutout(name+'-season'+i,page,172);
      }
    }
  }
  LivingScene.paper.hill={files:{...LivingScene.paper.trees.files,...LivingScene.wood.files,
    ...LivingScene.year.files('leafPile autumnLeaf hollyFruit','tabletop hillFir hillPine snowCap oakTwig budLeaf appleFrame')},prepare};
  function tree(g,draw,w,name,x,y,scale,year,t=0,s={}){
    const plan=plans[name],a=((year%4)+4)%4,ever=plan.green&&!s.bare;
    const snow=w.part(a,1.43,1.98)*(1-w.part(a,2.12,2.67));
    g.save();g.translate(x,y);g.scale(scale,scale);
    g.rotate((s.sway||0)*.08*Math.sin(t*17));
    draw('winter-'+name,0,0,320,{ay:1});
    const cap=(x,y,width)=>{
      if(snow)draw('snowCap',x,y,width,{ay:.87,sy:snow});
    };
    plan.ice?.forEach(([x,y])=>cap(x,y,58));
    for(const [i,p] of (foliage[name]||[]).entries()){
      // Three browns, so the leaves on the ground stay separate leaves.
      const {u,size}=p,start=.67+.65*u,ripe=8+i%3;
      const fall=ever?0:w.part(a,start,start+.49);
      const newLeaf=w.part(a,2.5+.28*u,3.84+.12*u);
      const grow=fall===1?newLeaf:1;
      const tone=ever?0:fall===1?Math.round(-4*(1-newLeaf)):Math.round(ripe*w.part(a,.22+u*.41,start));
      const ax=species[name]?.foot??.26;
      const paint=(tone,x,y,k,r,sy=1)=>draw(name+'-season'+tone,x,y,size*k*.78,{ax,ay:.962,rot:r,sy});
      if(fall>0){
        const sway=Math.sin(fall*Math.PI),k=1-w.part(a,2.41+u*.47,3.49+u*.33);
        const dx=fall*p.drift+Math.sin(10*fall+u*7)*sway*25;
        const rot=w.mix(p.angle,Math.sign(p.x||1)*1.55,fall)+sway*Math.sin(12*fall)*1.2;
        if(k)paint(ripe,p.x+dx,w.mix(p.y,p.land,fall),k,rot,1-.4*fall);
      }
      if((!fall||fall===1)&&grow){
        const r=p.angle+.035*Math.sin(1.7*t+i)+.5*(1-grow);
        paint(tone,p.x,p.y,grow,r);
        if(ever&&i%5===1)draw('berries',p.x,p.y,23,{ay:.05,rot:.18*Math.sin(t+i)});
        if(ever&&i%3===0){
          const slide=s.slide||0;
          cap(p.x+Math.sin(r)*size*.5+slide*15,
            w.mix(p.y-Math.cos(r)*size*.5-9,p.land,slide*slide),44);
        }
      }
    }
    if(s.shine)draw('star',-66+130*s.shine,-193,39*Math.sin(s.shine*Math.PI));
    draw('tuft2',-21,8,56,{ay:1});
    g.restore();
  }
  return {tree,plans};
})();
