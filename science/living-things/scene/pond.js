LivingScene.pond=(()=>{
  const A=LivingScene.animals,L=LivingScene.glass;
  function files(names,extras='',newArt=''){
    const result=LivingScene.year.files('',newArt);
    for(const id of names.split(' ').filter(Boolean))
      for(const part of A.pieces[id].split(' '))result[id+'-'+part]='scene/'+id+'-'+part+'.webp';
    for(const id of ('weed reeds grass '+extras).trim().split(' '))result[id]='reception/'+id+'.webp';
    return result;
  }
  function prepare(box){
    const paint=(...args)=>LivingScene.year.paint(box,...args);
    paint('deep',800,540,(g,fill)=>{
      const sea=g.createLinearGradient(0,0,0,374);
      for(const [k,c] of [[0,'#88d6cf'],[.24,'#58b3bd'],[.73,'#277e99'],[1,'#225f7d']])sea.addColorStop(k,c);
      fill(sea,'M0 8H800V540H0Z');
      for(let i=0;i<8;i++){
        const x=i*116;
        fill('rgba(255,255,255,.065)','M'+x+' 8l-120 370h35l115 -370Z');
      }
    });
    paint('surface',840,30,(g,fill)=>{
      for(let i=0;i<3;i++){
        let p='M0 '+(7+i*4);
        for(let x=0;x<=840;x+=7)p+='L'+x+' '+(7+i*4+2*Math.sin(x*.053+i)+Math.sin(x*.125));
        fill(['#dff5e9','#a5ded5','#60bbbf'][i],p+'v4H0Z');
      }
    });
    paint('pond-bank',820,120,(g,fill)=>{
      fill('#86aa69','M0 23Q85 2 193 55Q330 95 505 59T820 33V120H0Z');
      fill('#acc56a','M0 50Q141 38 280 80T820 51V120H0Z');
      fill('#ad8659','M0 89Q164 82 316 101T820 86V120H0Z');
    });
  }
  function water(g,draw,y,t,other,width,height){
    const size=Math.max(800,width+80);
    draw('pond-bank',0,y*.74+13,size,{ay:1});
    for(const d of [-1,1])draw(other?'grass':'reeds',d*289,y+7,other?106:72,{ay:1,sx:d});
    draw('deep',0,y-7,size,{ay:0,sy:Math.max(1,height/530)});
    draw('surface',7*Math.sin(t*.83),y-8,size,{ay:0});
    for(const d of [-1,1])draw(other?'reeds':'weed',d*289,y+273,84,{ay:1,sx:d,rot:.05*Math.sin(t+d)});
  }
  function scene(cast=[],props={}){
    return LivingScene.places.scene(cast,{outside(g,draw,s,t,W,H){
      water(g,draw,s.line,t,s.other,W,H);
      for(const a of s.cast)A.paint(g,draw,a,t);
      for(const a of s.cast)if(a.name==="duck" && a.y>s.line && a.y-s.line<32){
        g.save();g.beginPath();g.rect(a.x-93,s.line,186,31);g.clip();
        g.globalAlpha=.77;draw("deep",0,s.line-6,800,{ay:0});draw("surface",0,s.line-7,840,{ay:0});g.restore();
      }
      s.overlay?.(g,draw,t,s);
      L.paint(g,draw,s.lens,t);
    },line:0,...props});
  }
  function start(api,cast=[],props){return LivingScene.places.start(api,cast,scene(cast,props));}
  return {files,prepare,scene,start,water};
})();
