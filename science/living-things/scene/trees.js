LivingScene.trees=(()=>{
  const {files,paint}=LivingScene.year, red=LivingScene.squirrel;
  const X=-65,Y=123,sunX=193;
  const parts=['root','trunk','branch','leaf'];
  function prepare(box){
    red.prepare(box);
    box.cutout('tree-roots',box.art.appleTreeRoots,450);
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
  LivingScene.paper.trees={files:{...LivingScene.lawn.files,...files('squirrel oak oakLeaf appleTreeRoots soil')},prepare};
  const centres={root:[X,122],trunk:[X,49],branch:[X+93,-19],leaf:[X-111,-103]};
  const holes={trunk:[X,82],branch:[X+103,-30],leaf:[X-108,-61],root:[X-45,132]};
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
      g.save();g.translate(...centres[name]);g.scale(k,k);g.translate(-centres[name][0],-centres[name][1]);
      paint();g.restore();
    };
    part('branch',()=>{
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
      draw('oak-bough0',X+20,9,183,{ax:.06,ay:.88,rot:-fold.branch*.89});
      glow(g,X+98,-20,96,42,react.branch);
    });
    part('leaf',()=>{
      leaves(draw,s,t,1,X-31,-67,196);
      leaves(draw,s,t,2,X+54,-89,193);
      leaves(draw,s,t,3,X+141,-55,157);
      g.save();g.translate(0,-145);g.scale(1,Math.cos(fold.leaf*2.25));g.translate(0,145);
      leaves(draw,s,t,0,X-128,-54,180);g.restore();
      glow(g,X-106,-100,120,76,react.leaf);
    });
  }
  function picture(g,draw,s,t){
    const {lid,react,animal,show,fold,hidden}=s;
    LivingScene.lawn.ground(draw,40);
    draw('soil',0,Y,764,{ay:.08});
    if(!hidden.root){
      draw('tree-roots',X,Y-7,276,{ay:0,sy:s.fit.root??1});
      glow(g,X,177,149,88,react.root);
    }
    if(s.sunflower){
      g.save();g.translate(sunX,Y);g.scale(.423,.423);
      const plant=s.sunflower;
      plant.bend=-1.42*s.wind;plant.tilt=-.54*s.wind;
      plant.react.leaf=react.leaf;plant.react.root=react.root;
      s.paintSun(g,plant,t);g.restore();
      glow(g,sunX,164,80,52,react.root);glow(g,sunX,19,82,92,react.leaf);
    }
    g.save();g.translate(0,Y+2);g.scale(1,Math.cos(lid*Math.PI/2));
    draw('soil-lid',0,-5,765,{ay:0,sy:.38});g.restore();
    (s.drawTree||oak)(g,draw,s,t);
    if(!hidden.root){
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
    return LivingScene.places.scene([],{outside:picture,surfaceBits:true,animal,walker:animal,react:{},show:0,wind:0,shake:0,
      lid:0,hidden:{},fit:{},fold:{root:0,trunk:0,branch:0,leaf:0},sunflower:w.adult(),paintSun:w.plant.paint,...props});
  }
  function start(api,props){return LivingScene.places.start(api,[],scene(api.w,props));}
  return {scene,start,X,Y,sunX,parts,centres,holes,glow,oak};
})();
