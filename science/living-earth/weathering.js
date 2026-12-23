const Banks=(()=>{
  const {bg,put,tag,desk,button,add,repeat,one,pic,run,tween}=YearFive;
  const flip=(html,q)=>'<span class="y-fill'+(q.flip?' y-flip':'')+'">'+html+'</span>';
  const spot=(k,xy,d=13)=>button(k,...xy,d,d,'y-spot');
  function spots(q,positions){
    for(const k of q.choices){
      const [x,y]=positions[k];
      add(spot(k,[q.flip?150-x:x,y]));
    }
  }
  const drops=(x,y,w=31)=>repeat(6,i=>pic('drop',x-w/2+i*w/5,y,4,6,'bank-drop'));
  const compare=(a,b)=>put(YearFive.sheet(a),38,50,70,52,'y-frame')+put(YearFive.sheet(b),112,50,70,52,'y-frame');
  function time(root=desk.firstChild){
    root.querySelector('.elapsed')?.remove();
    return add(WaterArt.time(),root);
  }
  function zoom(root,x,y,z){
    const amt=z-1;
    root.style.transform='translate('+((75-x)*amt/1.5)+'%,'+((50-y)*amt)+'%) scale('+z+')';
  }
  function carry(node,a,b,end){
    const path=Cycle.follow([a,b].map(([x,y])=>[x/1.5,y]),node,t=>Orbit.move(node,Cycle.location([a,b],t)));
    delete path.trace;
    return {...path,end};
  }
  async function demo(s,node,to,ms=1200){
    await s.go(node,{low:.5});
    s.hold(true);
    const target=add(put('',...to,2,2));
    await s.go(target,{ms,low:.5,move(x,y){
      const r=desk.getBoundingClientRect();
      Orbit.move(node,[(x-r.x)*150/r.width,(y-r.y)*100/r.height]);
    }});
    Orbit.move(node,to);target.remove();s.hold(false);
  }
  return {flip,spot,spots,drops,compare,time,zoom,carry,demo};
})();

const Freeze=(()=>{
  const {pic,bg,put,svg,one,desk,add,set,run,cards,order,tag,teach,tween}=YearFive;
  const names=['boulder','ledge','block'];
  const cut='M76 1 L66 28 81 44 68 64 78 80 71 100';
  function rock(i,state,x=75,y=54,w=90){
    const h=w*[.92,.55,1][i];
    const image=bg(names[i]);
    const layer=state==='solid'?image:
      '<span class="y-fill rock-half">'+image+'</span><span class="y-fill rock-half">'+image+'</span>'+
      svg('<path class="crack" d="'+cut+'" stroke-linejoin="round" fill="none"/>');
    return put(layer,x,y,w,h,'mountain-rock '+state);
  }
  const shot=(i,k)=>bg('high-rock')+rock(i,k,75,52,i===1?120:76);
  function state(node,k){
    node.className='wa mountain-rock '+k;
  }
  function winter(q,k='water'){
    const root=set(bg('high-rock')+put('',75,50,150,100,'winter-dark')+rock(q.rock,k,95,54,q.rock===1?92:66)+
      put(WaterArt.thermo(7),76,20,13,35));
    const dial=Orbit.local({light:180},{window:false,small:true});
    const path=one('.therm .red'),stone=one('.mountain-rock'),shade=one('.winter-dark');
    function paint(t){
      const cold=(1-Math.cos(Math.PI*t))/2;
      dial.paint(180*t);
      path.setAttribute('d','M30 195V'+(132+31*cold));
      shade.style.opacity=.54*cold;
    }
    return {root,dial,stone,paint};
  }
  async function split(t,finish=true){
    Banks.time(t.root);
    await run(t.root,3200,v=>{
      const f=1+4*v;
      t.paint(f);
      state(t.stone,Math.cos(f*Math.PI)<0?'ice':'water');
      t.stone.style.setProperty('--apart',v*5+'%');
    },4);
    t.stone.style.removeProperty('--apart');
    if(finish)state(t.stone,'split');
  }
  function practice(q,demo){
    const t=demo?q.winter:winter(q);
    const {earth,p,d,root}=t.dial;
    const route=v=>{
      const [x,y]=Orbit.polar(p,d*.30,180+180*v);
      return [4.5+x*.42,1+y*.42];
    };
    const path=Orbit.follow(earth,route,t.paint,()=>{if(!demo)state(t.stone,'ice');});
    if(!demo){
      const stop=add(put('',...route(1),10,10,'y-ice-stop'));
      path.tap=target=>stop===target;
    }
    return path;
  }
  teach(47,['which','crack','order','why'],'Make it night.','The water freezes. It pushes the rock.',practice);
  function draw(q){
    const i=q.rock;
    if(q.kind==='order')return order(q,k=>shot(i,k));
    if(q.kind==='word')return set(q.id==='s47-word'?'':shot(i,'split'));
    set(q.id==='s47-crack'?shot(i,'water'):'');
    cards(q,k=>shot(i,k),q.id==='s47-crack');
    q.accept=async()=>{
      const t=winter(q);
      await run(t.root,1200,t.paint);
      state(t.stone,'ice');
      if(q.id==='s47-which')await split(t);
    };
  }
  async function scene(q,i,s){
    if(i===1){
      q.rock=0;
      q.winter=winter(q,'dry');
      const rain=add(put(Banks.drops(75,20,55),95,7,59,44));
      await s.wait(1350);rain.remove();state(q.winter.stone,'water');
    }
    const t=q.winter;
    if(i===2)await Hands.demo(s,'lesson47',q);
    if(i===3)state(t.stone,'ice');
    if(i===4)state(t.stone,'wider');
    if(i===5)await split(t,false);
    if(i===6){state(t.stone,'split');await tween(t.stone,[{scale:1},{scale:1.09},{scale:1}],1300);}
    if(i===7)add(tag('weathering',108,16));
    if(i===8){
      set(Banks.compare(shot(0,'water'),shot(0,'solid')));
      await s.tap(one('.y-frame'));
    }
  }
  return {rock,shot,winter,draw,scene};
})();
