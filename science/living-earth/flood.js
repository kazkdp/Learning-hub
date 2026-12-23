const Flood=(()=>{
  const {bg,svg,add,one,put,pic,tag,desk,set,cards,order,teach,run,tween,repeat,glow,el}=YearFive;
  // Surveyed across each painting at 10-unit intervals. The two banks
  // share x coordinates so the flood can rise without crossing itself.
  const land={
    low:[[52,52,52,53,54,54,55,55,54,54,54,55,55,55,55,55],[57,57,58,60,61,60,61,61,61,62,62,62,61,61,61,61]],
    full:[[50,51,51,52,52,52,53,54,53,52,52,53,53,54,54,53],[59,59,60,61,62,62,62,62,63,63,63,63,63,62,62,63]],
    flood:[[44,45,45,45,47,47,45,44,48,48,47,49,49,49,48,48],[77,80,82,81,79,78,79,75,74,76,79,78,80,83,81,78]],
    field:[61,66],hill:[125,27],mountains:[36,31],path:[72,70],cloud:[43,12],run:41,
  };
  const wood={
    low:[[63,63,64,63,63,63,63,62,63,63,64,63,63,64,63,63],[70,70,70,71,70,69,70,71,70,69,70,70,70,71,70,71]],
    full:[[62,62,62,62,62,62,61,61,62,62,62,62,62,62,62,62],[71,72,72,72,72,71,71,72,71,71,71,72,71,72,72,72]],
    flood:[[57,55,54,55,57,58,57,54,52,51,51,54,55,53,54,55],[80,81,81,83,83,84,86,84,87,89,88,88,85,85,86,85]],
    field:[83,77],hill:[28,27],mountains:[81,41],path:[79,87],cloud:[93,17],run:52,
  };
  const data=q=>q.place==='flood-wood'?wood:land;
  // Low water exposes both sand-coloured banks. Full water covers them.
  for(const d of [land,wood]){
    d.low=d.low.map((row,j)=>row.map(v=>v+(j?-1.3:1.3)));
  }
  function bank(row,reverse=false){
    const x=i=>reverse?150-i*10:i*10,dx=reverse?-4:4;
    return row.map((y,i)=>i?'C'+(x(i-1)+dx)+' '+row[i-1]+' '+(x(i)-dx)+' '+y+' '+x(i)+' '+y:
      (reverse?'L':'M')+x(0)+' '+y).join(' ');
  }
  const path=pair=>bank(pair[0])+bank(pair[1].slice().reverse(),true)+'Z';
  // The cut-out crowns and hedges stay in front of rising water.
  function picture(q,k){
    const d=data(q);
    return Banks.flip(bg(q.place)+svg('<path fill="#c5a06a" d="'+path(d.full)+'"/><path class="flood-level '+k+'" d="'+path(d[k])+'"/>')+bg(q.place+'-front','flood-front'),q);
  }
  function view(q,k){
    const root=set(picture(q,k));q.level=k;
    return root;
  }
  async function rise(q,to,ms=2400){
    const d=data(q),a=d[q.level],b=d[to],level=one('.flood-level'),bank=level.parentNode.parentNode;
    const start=q.level;
    await run(bank,ms,t=>{
      const coords=a.map((row,j)=>row.map((v,i)=>v+(b[j][i]-v)*t));
      level.setAttribute('d',path(coords));
      level.classList.toggle('flood',to==='flood'?t>.04:start==='flood'&&t<.96);
    },3);
    q.level=to;
  }
  function cloud(q){
    const [x,y]=data(q).cloud;
    return [q.flip?150-x:x,y];
  }
  function token(k,x,y,w){
    return put(pic(k==='white'?'cloud-a':k==='rain'?'cloud':'Sun',75,45,145,85)+
      (k==='rain'?repeat(4,i=>pic('drop',37+i*24,89,11,19)):''),x,y,w,w*.64,'cloud-piece');
  }
  async function rain(q,to){
    const d=data(q);
    const drops=add(Banks.flip(Banks.drops(d.cloud[0],22,33)+svg('<path class="flow-line fast runoff" d="M'+
      (d.cloud[0]-14)+' '+d.run+'l5 8 M'+(d.cloud[0]+2)+' '+(d.run-1)+'l-3 9 M'+(d.cloud[0]+16)+' '+d.run+'l-5 8"/>'),q));
    await rise(q,to);drops.remove();
  }
  function carry(q,demo){
    if(!demo)view(q,'low');
    const dest=cloud(q),from=[dest[0]>75?25:122,16];
    const node=add(token('rain',...from,40));
    return Banks.carry(node,from,dest,()=>rain(q,demo?'mid':'full'));
  }
  for(const d of [land,wood])d.mid=d.low.map((row,j)=>row.map((v,i)=>(v+d.full[j][i])/2));
  teach(51,['is','first','why','order'],'Bring the rain cloud.','The river fills up.',carry);
  function make(q){
    cards(q,k=>token(k,75,50,133),true,true);
    async function send(key,copy,c){
      const target=add(put('',...cloud(q),42,25));
      const src=el(key).firstChild;
      copy||=c.lift(src);
      await Paper.glide(copy,target,{scale:target.offsetWidth/copy.offsetWidth});
      target.remove();copy.remove();
      if(!c.active())return;
      const node=add(token(key,...cloud(q),42));
      if(key==='rain')await rain(q,'flood');
      else{
        await c.feedback(key==='Sun'?'The Sun shines. The river stays the same.':'No rain. The river stays the same.',2100);
        node.remove();
      }
    }
    q.accept=q.reject=send;
  }
  function draw(q){
    if(q.kind==='order')return order(q,k=>picture(q,k));
    if(q.kind==='pick'){set('');cards(q,k=>picture(q,k));return;}
    view(q,q.kind==='word'?'flood':'full');
    if(q.kind==='make')make(q);
    if(q.kind==='find'){Banks.spots(q,data(q));q.accept=()=>{desk.querySelectorAll('.y-spot').forEach(n=>n.remove());return rise(q,'flood');};}
    if(q.id==='s51-after')q.accept=()=>rise(q,'low');
  }
  async function scene(q,i,s){
    const d=land;
    q.place='flood-land';q.flip=false;
    if(i===1){
      view(q,'low');const edges=add(svg(d.low.map(row=>'<path class="edge-light" d="'+bank(row)+'"/>').join('')));
      await glow(edges);edges.remove();
    }
    if(i===2)await Hands.demo(s,'lesson51',q);
    if(i===3||i===4){
      const node=add(token('rain',i===3?85:17,15,39));
      await tween(node,[{translate:'-50% -150%'},{translate:'-50% -50%'}],550);
      await rain(q,i===3?'full':'flood');
      if(i===4)add(tag('flood',78,59));
    }
    if(i===5){
      one('.wt').remove();const h=add(put('',...d.hill,15,15,'y-focus'));
      await glow(h);h.remove();
    }
    if(i===6)await run(desk.firstChild,1700,t=>Banks.zoom(desk.firstChild,...d.path,1+1.5*t));
    if(i===7){
      view(q,'flood');
      const days=add('<span class="y-strip">'+repeat(7,()=>'<i></i>')+'</span>');
      await Promise.all([rise(q,'low',3600),run(days,3600,t=>Orbit.fill(desk,t*.57),4)]);
      add(pic('mud',62,69,16)+pic('mud',107,72,19));
    }
    if(i===8){
      view(q,'full');
      const node=add(token('rain',47,18,40));add(token('white',97,18,40));await s.tap(node);
    }
  }
  return {draw,scene,picture,token};
})();
