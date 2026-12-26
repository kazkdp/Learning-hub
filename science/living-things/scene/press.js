LivingScene.press = (() => {
  const {paint,files}=LivingScene.year;
  function prepare(box){
    LivingScene.lawn.edges(box);
    box.cutout('book',box.art.book,640);
    paint(box,'flower-page',182,148,(g,fill)=>{
      fill('#80533c','M0 9Q91 -4 182 9V148H0Z');
      fill('#dec99e','M1 7Q91 -5 181 7V143Q91 135 1 143Z');
      fill('#fff3d8','M2 6Q91 -6 180 6V139Q91 129 2 139Z');
    });
  }
  LivingScene.paper.press={files:{...LivingScene.lawn.files,
    ...files('daisy daisyHead daisyClosed dandelion dandelionHead dandelionClosed buttercup buttercupHead'),
    ...Object.fromEntries(['daisy','dandelion','buttercup'].map(n=>[n+'-petal','scene/'+n+'-petal.svg'])),
    bee:'reception/bee.webp'},prepare};
  const widths={daisy:31,dandelion:20,buttercup:85,poppy:84};
  function picture(g,draw,s,time){
    LivingScene.lawn.ground(draw,-130);
    for(const f of s.flowers){
      draw('flower-page',f.page,99,182);
      draw('tuft2',f.home,-7,64,{ay:1});
      if(!f.held&&!f.laid){
        g.strokeStyle='#688433';g.lineWidth=6;g.beginPath();g.moveTo(f.home,-15);
        g.quadraticCurveTo(f.home-10,-55,f.x,f.y);g.stroke();
      }
    }
    for(const f of s.flowers){
      const {name,page,joined:k}=f;
      const y=f.y-14*Math.sin((s.react?.[name]||0)*Math.PI);
      if(name==='poppy'){
        for(let i=1;i<8;i++)draw('poppy-petal',f.x,y,46,{ay:1,rot:i*Math.PI/4});
      }else draw(name+'Head',f.x,y,105,{rot:f.held||f.laid?0:.035*Math.sin(time+page)});
      const width=widths[name],fit={daisy:8,dandelion:5,buttercup:29,poppy:46}[name];
      draw(name+'-petal',page,150*(1-k)+(y-(name==='poppy'?0:12))*k,
        width*(1-k)+fit*k,{ay:1});
      if(name==='poppy')draw('poppy-disc',f.x,y,27);
      if(f.glint){
        g.save();g.translate(page,y);
        for(let i=0;i<5;i++){
          const h=Math.max(0,1-Math.abs(f.glint*7-1-i));
          g.fillStyle='rgba(255,255,230,'+h*.85+')';
          g.beginPath();g.ellipse(0,-34,11*h,4*h,.36,0,Math.PI*2);g.fill();g.rotate(Math.PI*.4);
        }
        g.restore();
      }
    }
  }
  function scene(names){
    const flowers=names.map((name,i)=>{
      const home=names.length===1?0:[0,195,-195][i];
      return {name,home,x:home,y:-100,page:(i-(names.length-1)/2)*182,joined:0};
    });
    return LivingScene.places.scene([],{outside:picture,flowers});
  }
  return {scene};
})();
