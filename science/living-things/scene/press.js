LivingScene.press = (() => {
  const {paint,files} = LivingScene.year;
  function prepare(box) {
    LivingScene.lawn.edges(box);
    box.cutout('book',box.art.book,640);
    const grain = box.seeded(817);
    // Birch boards, with the grain following the bevel and the end grain
    // visible under the paper. The upper platen travels on the same spindle.
    for (const base of [true,false]) paint(box,base?'bed':'platen',228,92,(g,fill)=>{
      fill('#8e4c2c','M1 63L21 7Q23 2 31 2H198Q206 2 208 7L227 63V83Q227 91 215 91H13Q1 91 1 83Z');
      fill('#bd743d','M2 64H226V80Q226 86 215 86H12Q2 86 2 80Z');
      fill('#e4a963','M1 64L21 6Q23 1 32 1H196Q205 1 207 6L227 64Q228 71 216 71H13Q0 71 1 64Z');
      g.save();g.clip(new Path2D('M4 66L24 2H204L225 66Z'));
      for(let i=0;i<60;i++){
        const x=grain()*240,y=grain()*70;
        g.beginPath();g.moveTo(x-75,y);g.bezierCurveTo(x-16,y+6,x+12,y-5,x+110,y+2);
        g.lineWidth=.2+grain()*1.6;g.strokeStyle=i%3?'#a8562529':'#ffefc952';g.stroke();
      }
      g.restore();
      fill('#ffda94','M3 66Q7 70 14 69H216Q225 69 226 65Q227 72 216 72H13Q3 72 3 66Z');
      if(base) {
        fill('#e1cc9d','M14 63L32 10H196L214 63V67H14Z');
        fill('#fff6da','M14 63L32 7H196L214 63Z');
      } else {
        fill('#a35a32','M87 38Q114 48 141 38V28H87Z');
        fill('#f6c681','M87 28C87 15 141 15 141 28C141 42 87 42 87 28');
      }
    });
    paint(box,'guides',230,169,(g,fill)=>{
      for(const dx of [0,207]){
        g.save();g.translate(dx,0);
        fill('#8a4629','M1 4H22V165H1Z');
        fill('#d28d49','M2 5H16V164H2Z');
        fill('#f8c486','M3 4H6V163H3Z');
        g.restore();
      }
      fill('#8d4826','M0 0H230V26H0Z');
      fill('#cc8146','M0 0H230V21H0Z');
      fill('#f5bd78','M0 0H230V5H0Z');
      for(const x of [10,217]){
        g.fillStyle='#864425';g.beginPath();g.arc(x,13,4,0,Math.PI*2);g.fill();
      }
    });
    paint(box,'spindle',34,72,(g,fill)=>{
      fill('#9b542e','M5 2H29V68Q17 75 5 68Z');
      fill('#c98143','M6 2H18V69H6Z');
      for(let i=0;i<6;i++){
        fill('#713d29','M3 9L30 1L31 8L4 17Z');
        fill('#e7a459','M2 7L31 0L32 5L3 14Z');
        fill('#ffe0a0','M2 7L31 0L31 2L3 10Z');g.translate(0,11);
      }
    });
    paint(box,'handle',130,30,(g,fill)=>{
      fill('#8a4629','M8 3Q1 4 1 16T10 29L119 28Q130 28 129 15T119 2Z');
      fill('#d18a46','M9 1Q2 2 2 13T10 24L119 23Q129 21 129 13T119 1Z');
      fill('#f3c17c','M7 9Q9 4 14 4H117L119 7Z');
      for(const x of [8,111]) {g.fillStyle='#a9562b';g.fillRect(x,3,3,21);}
    });
    paint(box,'blanket',700,280,(g,fill)=>{
      const shape=new Path2D('M0 275L44 12Q45 3 58 3H646Q657 3 660 12L700 274Z');
      g.clip(shape);
      g.fillStyle=box.paper('#edb59a',box.art.grain); g.fill(shape);
      g.fillStyle='#ad444344';
      for(let i=0;i<720;i+=44){g.fillRect(i,0,21,280);g.fillRect(0,i,700,21);}
      g.strokeStyle='#fff1cc';g.setLineDash([6,4]);g.lineWidth=3;g.stroke(new Path2D('M49 16H656M12 262H685'));
    });
    paint(box,'pages',330,127,g=>{
      for(let i=0;i<3;i++) g.drawImage(box.art.book,i*109,0,111,127);
    });
  }
  LivingScene.paper.press = {files:{...LivingScene.lawn.files,
    ...files('daisy daisyHead daisyClosed dandelion dandelionHead dandelionClosed buttercup buttercupHead'),
    bee:'reception/bee.webp'},prepare};
  const x=-171, floor=223, knob=p=>38+p*111;
  function boards(g,draw,p,turn) {
    const y=knob(p),a=turn*Math.PI*2;
    draw('platen',x,y+69,228);
    draw('spindle',x,y+6,29,{ay:0});
    if(p) {
      g.save();g.beginPath();g.rect(x-18,76,36,112*p);g.clip();
      for(let j=1;j<=3;j++)draw('spindle',x,y+6-j*54,29,{ay:0});
      g.restore();
    }
    g.save();g.translate(x,y);
    // A wooden bar seen obliquely. Each end passes alternately in front
    // of the spindle, so a half turn reads even with the sound off.
    const dx=Math.cos(a),dy=.42*Math.sin(a);
    const bar=()=>draw('handle',0,0,130,{rot:Math.atan2(dy,dx),sx:Math.hypot(dx,dy)});
    if (dy<0) bar();
    g.fillStyle='#924c29';g.beginPath();g.roundRect(-20,-12,40,35,11);g.fill();
    g.fillStyle='#ca7c40';g.beginPath();g.roundRect(-19,-12,30,31,10);g.fill();
    if(dy>=0) bar();
    g.fillStyle='#f6c581';g.beginPath();g.ellipse(0,-12,20,9,0,0,Math.PI*2);g.fill();
    g.fillStyle='#a5552b';g.beginPath();g.ellipse(11*dx,-12+5*Math.sin(a),4,3,0,0,Math.PI*2);g.fill();
    g.restore();
  }
  function bloom(g,draw,f,t) {
    const {name,x,y,width,flat=0,lay=0,nod=0}=f;
    g.save();g.translate(x,y);g.rotate(nod+.04*Math.sin(t*1.9)*(1-lay));
    g.scale(width/100*(1+flat*.13),width/100*(1-lay*.36-flat*.45));
    if(name==='poppy'){
      for(let i=0;i<8;i++) draw('poppy-petal',0,0,46,{ay:1,rot:i*Math.PI/4});
      draw('poppy-disc',0,0,27);
    } else {
      draw(name+'Head',0,0,100);
      if(name==='buttercup' && f.glint){
        for(let i=0;i<5;i++){
          const h=Math.max(0,1-Math.abs(f.glint*7-1-i));
          g.fillStyle='rgba(255,255,230,'+h*.85+')';
          g.beginPath();g.ellipse(0,-34,11*h,4*h,.36,0,Math.PI*2);g.fill();g.rotate(Math.PI*.4);
        }
      }
    }
    g.restore();
  }
  function picture(g,draw,s,t) {
    const {grass,f,shift,depth,turn}=s;
    const bookX=122;
    LivingScene.lawn.ground(draw,-112,shift);
    g.save();g.translate(-shift,0);
    draw('blanket',0,224,718);
    draw('guides',x,55,230,{ay:0});
    draw('bed',x,floor+12,228);
    draw('pages',bookX,227,330);
    function flower(a) {
      const lift=s.react?.[a.name]||0;
      bloom(g,draw,{...a,y:a.y-17*Math.sin(lift*Math.PI)},t);
    }
    for(const a of s.pages) flower(a);
    if(f && !f.held) {
      if(!f.lay){
        g.save();g.translate(f.x,f.y);
        g.strokeStyle='#708337';g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(7,58,0,57-f.y);g.stroke();
        g.restore();
      }
      flower(f);
    }
    LivingScene.lawn.tufts(draw,grass,t);
    if(s.back) LivingScene.lawn.tufts(draw,s.back,t);
    boards(g,draw,depth,turn);
    if(f?.held) flower(f);
    g.restore();
  }
  function scene(name,x0) {
    return LivingScene.places.scene([],{
      outside:picture,shift:0,turn:0,depth:0,grass:LivingScene.lawn.patch(x0,53,1.32),
      pages:[],f:{name,x:x0,y:6,width:88}
    });
  }
  return {scene,x,floor,knob,bloom};
})();
