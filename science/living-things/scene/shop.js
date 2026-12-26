LivingScene.shop = (()=>{
  const {files,paint}=LivingScene.year;
  const names=['tulip','daffodil','rose'];
  const colours={tulip:['red','yellow','pink','purple','white'],daffodil:['yellow','white'],
    rose:['red','yellow','pink','white','orange']};
  const paintbox={red:['#770e24','#e03239','#ff9268'],yellow:['#ad530e','#ffba06','#fff293'],
    pink:['#9b2850','#ed7388','#ffcdc6'],white:['#a58f68','#f1e8d0','#fffdfa'],
    orange:['#af3023','#f87419','#ffca66'],purple:['#4e296d','#9854b2','#e3b3e4']};
  function head(box,name,tone) {
    // Colour the paper, retaining every cut edge, crease and highlight.
    // The trumpet keeps its ochre centre on the white daffodil.
    const id=name+'-'+tone;
    if(name==='rose'){
      for(const inner of [false,true])paint(box,id+(inner?'-heart':''),140,140,(g,fill)=>{
        const [low,mid,high]=paintbox[tone];
        g.translate(70,70);
        for(let layer=inner?2:0;layer<(inner?5:2);layer++){
          const n=[6,5,5,4,3][layer],k=[1,.81,.63,.44,.27][layer];
          g.save();g.rotate(layer*2.2);g.scale(k,k);
          g.fillStyle=low;g.beginPath();g.arc(0,0,46,0,2*Math.PI);g.fill();
          for(let j=0;j<n;j++){
            g.rotate(Math.PI*2/n);
            fill(low,'M-44 -11C-52 -47 -10 -79 23 -57C41 -57 52 -19 24 -5Q-2 -36 -44 -11');
            fill(mid,'M-44 -13C-50 -43 -21 -72 9 -63Q40 -66 40 -30C20 -44 -16 -43 -44 -13');
            fill(high,'M-44 -19C-35 -56 -13 -67 9 -63Q25 -65 32 -54Q-11 -74 -44 -19');
          }
          g.restore();
        }
        if(inner)fill(mid,'M-11 -2C-12 -16 12 -16 12 -1Q10 12 -5 7Q6 0 0 -4Z');
      });
      return;
    }
    const im=box.art[name],c=box.sheet(im.width,im.height),g=c.getContext('2d');
    g.drawImage(im,0,0);
    if(tone!==colours[name][0]){
      const data=g.getImageData(0,0,c.width,c.height),p=data.data;
      const rgb=paintbox[tone].map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
      for(let i=0;i<p.length;i+=4){
        if(!p[i+3])continue;
        if(name==='daffodil' && p[i+1]<p[i]*.67)continue;
        const light=name==='tulip'?(p[i]*.68+p[i+1]*.32)/166:p[i+1]/191;
        const j=light>1?1:0,k=Math.min(1,Math.max(0,(light-j)*(j?2.5:1)));
        for(let m=0;m<3;m++)p[i+m]=rgb[j][m]*(1-k)+rgb[j+1][m]*k;
      }
      g.putImageData(data,0,0);
    }
    box.cutout(id,c,340);
  }
  function prepare(box){
    for(const name of names)for(const tone of colours[name])head(box,name,tone);
    paint(box,'counter',840,207,(g,fill)=>{
      fill('#a05d36','M0 0H840V207H0Z');fill('#d79558','M0 0H840V92H0Z');
      fill('#f0bb79','M0 0H840V6H0ZM0 81H840V88H0Z');
      for(let i=0;i<14;i++){
        g.fillStyle='#78462b30';g.fillRect(i*66,96,3,111);
        g.fillStyle='#ffe2a645';g.fillRect(i*66+3,96,3,111);
      }
    });
    paint(box,'wallpaper',840,500,(g,fill)=>{
      fill('#b8d4c4','M0 0H840V500H0Z');
      for(let i=0;i<20;i++){
        g.fillStyle='#fef5cb55';g.fillRect(i*46,0,3,500);
        g.fillStyle='#557f7626';g.fillRect(i*46-2,0,2,500);
      }
    });
    paint(box,'shop-door',208,263,(g,fill)=>{
      fill('#286463','M0 0H208V263H0Z');fill('#428782','M4 4H202V263H4Z');
      for(let i=0;i<2;i++){
        fill('#286463','M18 15H188V117H18Z');
        fill('#73a99c','M25 22H188V117H25Z');
        fill('#50958d','M25 22H181V110H25Z');
        g.translate(0,126);
      }
      g.translate(174,-120);
      for(const [r,c] of [[12,'#86502b'],[10,'#efac3f'],[5,'#ffdb86']]){
        g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();g.translate(-2,-2);
      }
    });
    paint(box,'pail',122,104,(g,fill)=>{
      fill('#426479','M1 6Q60 15 121 6L105 94Q63 111 17 94Z');
      fill('#789cab','M1 6H111L96 94Q63 103 18 91Z');
      fill('#a2bfbc','M8 8H34L40 95L22 91Z');
      fill('#557789','M0 0H122V13Q60 23 0 13Z');
      fill('#c4d8cc','M0 0Q61 8 122 0V6Q61 15 0 6Z');
      fill('#466a7c','M32 37Q-11 87 52 89Q96 88 95 35L99 35Q100 92 52 93Q-18 90 29 35Z');
      for(const x of [30,97]){
        g.fillStyle='#d0dcca';g.beginPath();g.arc(x,35,6,0,Math.PI*2);g.fill();
      }
    });
    paint(box,'vase',126,138,(g,fill)=>{
      fill('#156e75','M27 0H99C77 56 147 67 113 122Q104 138 63 137T13 122C-22 64 51 58 27 0Z');
      fill('#359b9c','M29 1H89C70 62 141 63 99 125Q39 143 12 115C-16 68 49 50 29 1Z');
      fill('#84c5b5','M35 5H52C63 65 7 65 28 120C-13 75 52 59 35 5Z');
      fill('#c0e1c7','M27 0H99V6Q63 12 27 6Z');
    });
    paint(box,'order',246,70,(g,fill)=>{
      fill('#e1ba86','M1 2H245V70H1Z');fill('#fff5d8','M2 0H245V66H2Z');
      fill('#d38c60','M10 3H14V66H10Z');
    });
    paint(box,'cut-stem',44,156,(g,fill)=>{
      fill('#5e7d32','M18 0H26L24 155L18 153Z');
      fill('#a0b64c','M18 0H21V154L18 152Z');
      fill('#719735','M20 118Q1 105 1 58Q24 92 20 118');
      fill('#a4b852','M20 118Q9 94 1 58Q16 80 20 118');
      fill('#749335','M22 94Q18 65 44 37Q43 72 22 94');
      fill('#a0b34b','M22 94Q18 65 44 37Z');
    });
  }
  LivingScene.paper.shop={files:{...files('tulip daffodil roseStem'),...LivingScene.lawn.files},prepare};
  const vase=204,rim=36;
  function bloom(draw,f,x,y,width,angle=0){
    const id=f.name+'-'+f.colour,a=f.open||0;
    draw(id,x,y,width,{rot:angle+(f.name==='daffodil'?-.3*a:0),sx:f.name==='daffodil'?1+.12*a:1});
    if(f.name==='rose')draw(id+'-heart',x,y,width*(.81+.19*a),{rot:angle-.3*a});
  }
  function stem(draw,name,x,y,h,rot){
    const thorn=name==='rose';
    draw(thorn?'roseStem':'cut-stem',x,y,thorn?52:42,{ay:.01,sy:h/(thorn?62:149),rot});
  }
  function flower(g,draw,f,t,layer){
    const {x,y,bx,by,width}=f,angle=Math.atan2(x-bx,by-y);
    if(layer!=="head")stem(draw,f.name,x,y,Math.hypot(bx-x,by-y),angle);
    if(layer!=="stem")bloom(draw,f,x,y,width,angle*.55+.023*Math.sin(t*1.7+x));
  }
  function ribbon(g,s){
    const k=s.tie;
    if(k==null)return;
    g.save();g.translate(vase,59);
    g.lineCap='round';g.lineJoin='round';
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      for(const [c,w] of [['#a63940',13],['#e96460',10],['#ffaca0',2]]){
        g.strokeStyle=c;g.lineWidth=w;
        g.beginPath();g.moveTo(31,-4);g.quadraticCurveTo(21,1,0,1);
        g.bezierCurveTo(81*k,-71*k,71*k,35*k,0,0);
        g.quadraticCurveTo(30,28-20*k,side===1?42+56*(1-k):32,60-14*k);g.stroke();
      }
      g.restore();
    }
    g.fillStyle='#c84148';g.beginPath();g.roundRect(-10,-8,20,19,6);g.fill();g.restore();
  }
  function background(g,draw,s,t){
    draw('wallpaper',0,0,780);
    if(s.door>0){
      g.save();g.beginPath();g.rect(-222,-200,208,263);g.clip();
      LivingScene.lawn.ground(draw,-187);
      for(let i=0;i<3;i++)for(let j=0;j<4;j++){
        const name=names[i],x=-194+j*48,y=-142+i*31;
        const wave=.12*Math.sin(t*2+i+j*.7);
        stem(draw,name,x,y,30,wave);
        bloom(draw,{name,colour:colours[name][j%colours[name].length]},x,y,22,wave);
      }
      g.restore();
    }
    g.fillStyle='#215958';g.fillRect(-228,-207,220,7);
    g.fillRect(-228,-202,6,274);g.fillRect(-14,-202,6,274);
    draw('shop-door',-222,-200,208,{ax:0,ay:0,sx:Math.cos(s.door*1.98)});
    draw('counter',0,69,840,{ay:0});
    if(s.card){
      g.save();g.translate(-265,313);g.scale(1,.96);
      g.save();g.beginPath();g.rect(46,-220,266,106);g.clip();
      const y=-79-s.slide*73;
      draw('order',180,y,246);
      g.fillStyle='#48382b';g.font='bold 20px Lexend, sans-serif';g.textAlign='center';
      const lines=s.card;
      lines.forEach((line,i)=>g.fillText(line,181,y+6+(i-(lines.length-1)/2)*23,213));
      g.restore();g.fillStyle='#93532f';g.fillRect(49,-116,263,13);
      g.fillStyle='#e8ac6c';g.fillRect(49,-116,263,5);
      g.fillStyle='#663923';g.fillRect(55,-118,251,4);g.restore();
    }
  }
  function picture(g,draw,s,t){
    background(g,draw,s,t);
    for(const b of s.buckets){
      g.save();g.translate(0,s.enter);
      g.fillStyle='#34505c';g.beginPath();g.ellipse(b.x,42,55,12,0,0,Math.PI*2);g.fill();
      for(const f of b.stock){
        if(f.held)continue;
        const nod=Math.sin((s.react?.[b.name]||0)*Math.PI*2)*6;
        flower(g,draw,{...f,x:f.x+nod},t);
      }
      draw('pail',b.x,40,114,{ay:0});
      if(s.named){
        g.fillStyle='#fff2cb';g.beginPath();g.roundRect(b.x-52,67,104,39,6);g.fill();
        g.fillStyle='#473628';g.textAlign='center';g.font='bold 19px Lexend, sans-serif';g.fillText(b.name,b.x,93,98);
      }
      g.restore();
    }
    g.save();g.translate(0,s.lower||0);
    // No stem may cross the face of a flower in the front row.
    for(const layer of ['stem','head'])for(const f of s.bunch)flower(g,draw,f,t,layer);
    if(!s.noVase){
      draw('vase',vase,rim,108,{ay:0});
      ribbon(g,s);
    }
    g.restore();
    for(const drop of s.drops)draw('drop',drop.x,drop.y,10);
    for(const f of s.loose)if(!f.held)flower(g,draw,f,t);
    if(s.held)flower(g,draw,s.held,t);
  }
  function stock(b,palette) {
    const n=palette.length;
    b.stock=palette.map((colour,i)=>{
      const offset=n===1?0:n===2?(i-.5)*58:[0,-32,32][i];
      const f={name:b.name,x:b.x+offset,y:n===3 && i===0?-94:-27,bx:b.x+offset*.5,by:91,
        colour,width:n===1?83:60,bucket:b};
      f.home={...f};return f;
    });
  }
  function scene(list=names,palettes={},props={}){
    const buckets=list.map((name,i)=>{
      const b={name,x:-110+(i-(list.length-1)/2)*139};
      stock(b,palettes[name]||colours[name].slice(0,3));return b;
    });
    return LivingScene.places.scene([],{outside:picture,buckets,door:1,enter:0,bunch:[],loose:[],drops:[],slide:0,...props});
  }
  // Project the stem through the mouth. The five fan positions occupy two
  // staggered rows and are recalculated whenever the bunch changes size.
  function position(i,n) {
    const dx=[[0],[-43,43],[-69,0,69],[-78,-29,29,78],[-78,-43,0,43,78]][n-1][i];
    const y=n<3?-38:n===3?(i===1?-66:-24):n===4?(i%2?-66:-7):(i%2?-69:-5);
    const x=vase+dx,by=rim+19,bx=vase+dx*.1;
    return {x,y,bx,by,width:n>3?60:71,open:1};
  }
  function float(w,f,to,k,arc=0) {
    for(const key of ['x','y','bx','by','width','open'])f[key]=w.mix(f.start[key]||0,to[key]||0,k);
    const lift=arc*Math.sin(Math.PI*k);
    f.y-=lift;f.by-=lift;
  }
  async function settle(w,f) {
    const s=w.S;
    f.bucket?.stock.splice(f.bucket.stock.indexOf(f),1);
    s.bunch.push(f);s.held=null;f.held=false;
    const n=s.bunch.length;
    s.bunch.forEach(a=>a.start={x:a.x,y:a.y,bx:a.bx,by:a.by,width:a.width,open:a.open});
    await w.tween(1.1,(k,t)=>{
      s.bunch.forEach((a,i)=>{
        float(w,a,position(i,n),w.part(t,0,.7),a===f?47:0);
        a.x+=Math.sin((t-.48)*14)*Math.sin(Math.PI*t)*w.part(t,.4,.58)*12;
      });
    });
    w.rustle(630,.18);
  }
  function lift(w,f) {
    const s=w.S;
    f.held=true;s.held=f;
    f.y-=22;f.by=f.y+141;f.bx=f.x;
    if(!f.bucket)return;
    for(const delay of [.05,.27,.51])w.wait(delay).then(async()=>{
      const d={x:f.bx,y:f.by},y=d.y;
      s.drops.push(d);
      await w.tween(.42,(_,t)=>d.y=y+91*t*t);
      s.drops.splice(s.drops.indexOf(d),1);
    });
  }
  return {names,colours,vase,rim,scene,stock,position,settle,float,flower,bloom,stem,lift};
})();
