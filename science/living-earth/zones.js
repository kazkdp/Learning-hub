// The generated greyscale rasters carry zone IDs at the exact scale of the coast.
// Paint patterns once per view and reuse the same pixels to identify taps.
const Zones=(()=>{
  const {pic,put,add,one,desk,svg,set,bg,teach}=YearFive;
  const names=['tropical','dry','temperate','polar'];
  const colours=[[76,174,93],[247,187,83],[186,198,137],[243,248,253]];
  const cache=[],pictures=new Map();
  function canvas(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');
  }
  function pattern(i){
    const ctx=canvas(40,40);
    ctx.lineWidth=3.6;ctx.lineCap='round';ctx.strokeStyle=ctx.fillStyle=['#215734','#9a5625','#445c4d','#628eaf'][i];
    if(i===0){
      ctx.fill(new Path2D('M9 31Q5 9 32 7Q35 29 9 31'));
      ctx.strokeStyle='#afe597';ctx.stroke(new Path2D('M8 32L24 16'));
    }
    if(i===1)for(const [x,y] of [[9,10],[30,30]]){ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();}
    if(i===2)ctx.stroke(new Path2D('M0 20Q10 9 20 20T40 20'));
    if(i===3)ctx.stroke(new Path2D('M20 6V34M7 13L33 27M7 27L33 13'));
    return ctx.canvas;
  }
  async function load(view){
    const name=view?'earth-west':'earth-flat';
    const images=await Promise.all([name,name+'-climate','house-pin'].map(async k=>{
      const img=new Image();img.src=Earth.art(k);await Worlds.loadArt([img]);return img;
    }));
    const [base,mask,pin]=images,w=base.width,h=base.height;
    const ctx=canvas(w,h);ctx.drawImage(mask,0,0);
    const keys=ctx.getImageData(0,0,w,h).data;
    ctx.clearRect(0,0,w,h);ctx.drawImage(base,0,0);
    const paper=ctx.getImageData(0,0,w,h).data;
    const zones=names.map((k,i)=>{
      const out=canvas(w,h),pixels=out.createImageData(w,h);
      for(let j=0;j<keys.length;j+=4)if(keys[j]===(i+1)*50){
        // Ice is already white on the base map. Bring it back to the grain of the green land.
        const shade=(paper[j]-(paper[j]>205?232:147))*.68;
        for(let c=0;c<3;c++)pixels.data[j+c]=colours[i][c]+shade;
        pixels.data[j+3]=255;
      }
      out.putImageData(pixels,0,0);out.globalCompositeOperation='source-atop';
      out.fillStyle=out.createPattern(pattern(i),'repeat');out.fillRect(0,0,w,h);
      return out.canvas;
    });
    return {keys,base,pin,w,h,zones};
  }
  const data=i=>cache[i]||=load(i);
  async function paint(view=0,active=names,eq=true,peak=true){
    const key=[view,active,eq,peak].join('/');
    if(pictures.has(key))return pictures.get(key);
    const {base,w,h,zones}=await data(view),out=canvas(w,h);
    out.drawImage(base,0,0);
    for(const k of active)out.drawImage(zones[names.indexOf(k)],0,0);
    if(eq){
      out.beginPath();out.moveTo(0,h/2);out.lineTo(w,h/2);
      out.setLineDash([21,15]);out.strokeStyle='#563925';out.lineWidth=7;out.stroke();
      out.strokeStyle='#ffefbf';out.lineWidth=3;out.stroke();
    }
    if(peak){
      const [x,y]=AtlasPoints[view].peak;
      out.translate(w*(.5+(x-75)/(view?92:144)),h*(.5+(y-50)/(view?92:72)));
      const mountain=new Path2D('M-29 14L-3 -29L10 -10L15 -17L31 14Z');
      out.setLineDash([]);out.lineWidth=5;out.strokeStyle='#405271';out.stroke(mountain);
      out.fillStyle='white';out.fill(mountain);
    }
    const url=out.canvas.toDataURL('image/webp',.94);
    pictures.set(key,url);
    return url;
  }
  async function map(i=0,active=names,eq=true,peak=true){
    const url=await paint(i,active,eq,peak);
    return Atlas.map(i).replace(Earth.art(i?'earth-west':'earth-flat'),url);
  }
  function points(i=0,carry=false){
    const p=AtlasPoints[i];
    return {tropical:p.Amazon,dry:p.Sahara,temperate:p.UK,polar:i?p.cold:p.ice};
  }
  function thermometer(value,covered=false){
    return WaterArt.thermo(value)+(covered?put('',75,50,70,100,'thermo-flap'):'');
  }
  async function find(q,coords){
    const map=one('.geo-map'),{w,h,keys}=await data(q.view);
    if(!map.isConnected)return;
    function at(e){
      const box=map.getBoundingClientRect();
      const x=Math.floor((e.clientX-box.left)*w/box.width),y=Math.floor((e.clientY-box.top)*h/box.height);
      if(x<0||x>=w||y<0||y>=h)return;
      return names[keys[4*(y*w+x)]/50-1];
    }
    // A finger can hit a neighbouring colour inside the generous hit box.
    // Give the painted zone priority, falling back to the ring on sea pixels.
    for(const k of q.choices){
      const ring=add(Interior.hit(k,coords[k],12));
      ring.onclick=e=>{
        const zone=e.detail&&at(e);
        if(zone&&zone!==k&&q.choices.includes(zone)){
          e.stopPropagation();Field.el(zone)?.click();
        }
      };
    }
    map.style.pointerEvents='auto';
    map.onclick=e=>{
      const k=at(e);
      if(q.choices.includes(k))Field.el(k)?.click();
    };
  }
  function carry(q,coords){
    const values={tropical:30,polar:-5,temperate:14};
    Field.rings(q,Object.fromEntries(q.choices.map(k=>[k,[coords[k][0]/1.5,coords[k][1]]])),
      put(thermometer(15,true),75,50,140,95,'temp-token'));
    const show=async(k,copy,c)=>{
      const src=Field.answers.querySelector('.token');
      copy||=c.lift(src);
      await Paper.glide(copy,Field.el(k),{scale:.6});copy.remove();
      if(!c.active())return;
      const [x,y]=coords[k];
      const meter=add(put(thermometer(values[k]),x+(x>80?-18:18),Math.max(23,Math.min(77,y)),17,40,'read-temp'));
      await c.wait(1200);meter.remove();
    };
    q.accept=show;q.reject=show;
  }
  function trip(){
    const node=add(put(thermometer(30),75,50,16,33,'trip-therm'));
    const path=Banks.carry(node,[75,50],[75,14]);
    const move=path.paint;
    path.paint=t=>{move(t);node.style.top=(50-33*t)+'%';node.querySelector('.red').setAttribute('d','M30 195V'+(31+154*t));};
    return path;
  }
  teach(62,['find','place','uk','label'],'Carry the thermometer to the Pole.','It is very cold here.',async()=>{
    set(await map());return trip();
  });
  async function draw(q){
    const {view:i,id}=q;
    if(id==='s62-place'){set(bg(q.land));return;}
    const html=await map(i,q.step===0?names.filter(k=>k!=='dry'):names);
    const coords=points(i);
    if(id==='s62-snow'){
      set(bg('snow-peak')+put(YearFive.sheet(html+Interior.light(AtlasPoints[0].peak,12)),115,77,64,43,'example-card'));return;
    }
    set(html);
    if(q.kind==='find')await find(q,coords);
    if(q.kind==='make'){coords.temperate=AtlasPoints[i][q.temperate];carry(q,coords);}
    if(q.kind==='label')Interior.labels(q,coords,i?[[20,74],[129,76],[131,11],[20,14]]:[[24,92],[124,8],[26,8],[124,93]]);
    if(id==='s62-uk')add(Interior.light(coords.temperate,7));
  }
  return {names,map,points,paint,data,draw,thermometer,trip};
})();
