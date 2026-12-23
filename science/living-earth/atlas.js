const Atlas=(()=>{
  const {put,pic,bg,set,one,add,tag,tween,teach}=YearFive;
  const {hit,bar}=Interior;
  const near=['Japan','Iceland','Andes','NZ','Indonesia'],far=['UK','Australia','Brazil','Africa','Canada'];
  const name=['earth-flat','earth-west','earth-east'];
  function map(i=0,layers=[],pin=true){
    const [width,height]=i?[92,92]:[144,72];
    const p=AtlasPoints[i].UK;
    return put(bg(name[i])+layers.map(k=>bg(name[i]+'-'+k,'layer-'+k)).join(''),75,50,width,height,'geo-map')+
      (p&&pin?pic('house-pin',p[0],p[1]-3.7,9,9,'atlas-pin'):'');
  }
  function lifted(){
    return map(0,['lines'])+put(bg('south-plate'),75,50,144,72,'south-lift');
  }
  function vary(q,count,counts,shuffle){
    const edge=q.id==='s55-edge',hidden=q.id==='s60-hidden';
    // The eastern hemisphere has only one of the listed far points.
    const views=edge||hidden||q.id==='s60-uk'||q.step&&q.kind==='find'?2:3;
    const key='map'+q.stage;
    q.view=0;
    if(!q.example&&(edge||q.stage===60)){
      q.view=(counts[key]||0)%views;
      counts[key]=q.view+1;
    }
    if(edge||q.stage===60){
      const p=AtlasPoints[q.view];
      const options=near.filter(k=>p[k]&&(!hidden||k!=='Iceland'));
      const target=options[count%options.length];
      const choices=far.filter(k=>p[k]&&Math.hypot(...p[k].map((v,j)=>v-p[target][j]))>19);
      if(q.kind==='find'){
        const inside=shuffle(choices.filter(k=>['Canada','Australia'].includes(k)));
        const coast=shuffle(choices.filter(k=>!inside.includes(k)));
        q.answer=target;
        q.choices=[target,...(edge?[...inside.slice(0,1),...coast,...inside.slice(1)]:shuffle(choices)).slice(0,q.step===2?5:q.step+1)];
        if(q.step===2)q.choices=q.choices.filter((k,j,a)=>!a.slice(0,j).some(v=>Math.hypot(p[v][0]-p[k][0],p[v][1]-p[k][1])<17));
      }
      if(q.id==='s60-near'){
        const close=count%2===0;
        q.ring=close?target:choices[count%choices.length];
        const a='yes, near an edge',b='no, far from an edge';
        YearFive.variant(q,close?a:b,[close?b:a],'Look for the lines.',close?'It is near an edge.':'It is far from an edge.');
      }
    }
  }
  // Matching Natural Earth coastlines in three positions.
  function drift(t){
    return put('',75,50,150,100,'deep-sea')+put(bg('africa'),107,47,68,78,'deep-continent')+
      put(bg('south-america'),74-36*t,36+12*t,68,78,'deep-continent moving-land');
  }
  function speed(k){
    if(k==='thumb')return pic('thumb',73,51,112,94)+put('',92,26,12,12,'nail');
    return pic(k,75,50,112,84)+YearFive.svg('<path d="M2 44h30M7 55h26M14 66h19" fill="none" stroke="#42637b" stroke-width="2"/>');
  }
  function draw(q){
    const {view:i,id}=q;
    if(q.kind==='order')return YearFive.order(q,k=>drift(['joined','narrow','wide'].indexOf(k)/2));
    if(q.kind==='pick'){set('');YearFive.cards(q,speed);return;}
    if(q.stage===55&&q.kind==='word'){set(lifted());return;}
    const layers=id==='s60-hidden'?['dots']:id==='s60-volcano'?['lines','marks']:['lines'];
    set(map(i,layers));
    const p=AtlasPoints[i];
    if(q.ring)add(put('',...p[q.ring],12,12,'y-spot deep-static'));
    if(q.kind==='find'){
      for(const k of q.choices)add(hit(k,p[k],11));
      if(q.stage===60)q.accept=async()=>{
        const layer=add(bg(name[i]+(id==='s60-hidden'?'-lines':'-dots')),one('.geo-map'));
        await tween(layer,[{opacity:0},{opacity:1}],800);
      };
    }
  }
  function compare(ruler=false){
    return put(speed('thumb'),38,54,73,60)+put(bg('south-plate'),111,38,167,83,'slow-plate')+
      (ruler?put('',42,77,38,7,'ruler')+put('',97,77,38,7,'ruler'):'')+bar('1 year');
  }
  teach(55,['edge','fast','year','on'],'Let time go by.','The plates have moved a little.',()=>{
    set(lifted());
    const node=add(tag('let time go by',75,91)),plate=one('.south-lift');
    return {node,point:t=>[768,910+t*28],paint(){},end(){
      node.remove();add(bar('1 year'));
      return tween(plate,[{translate:'0 0'},{translate:'-1.5% 0'}],1800);
    }};
  });
  return {map,draw,vary,lifted,drift,compare};
})();
