// Shared paper landmarks. The name slots and their leaders are separate from the hit areas.
const Interior=(()=>{
  const {put,pic,svg,set,tag,desk,add,one,el,run,tween,teach,glow}=YearFive;
  const {layers}=Deep;
  const points=[
    [[107,23],[104,42],[83,35],[85,52]],
    [[105,21],[98,43],[67,44],[79,52]],
    [[87,39],[80,56],[54,49],[49,71]]
  ];
  const model=i=>'earth-'+['cut','half','slice'][i%3]+(i%2?'1':'');
  const positions=i=>Object.fromEntries(layers.map((k,j)=>[k,points[i%3][j]]));
  const light=([x,y],d=11)=>put('',x,y,d,d,'lit-part');
  const hit=(key,xy,d=13)=>YearFive.button(key,...xy,d,d,'y-spot deep-ring');
  const globe=()=>pic('globe',75,50,85)+pic('house-pin',73,12,11);
  const world=i=>pic(model(i),75,50,100,100,'model');
  const pointer=([x,y],[u,v],arrow=false)=>{
    const angle=Math.atan2(v-y,u-x)*180/Math.PI;
    const body='<path d="M'+x+' '+y+'L'+u+' '+v+'"/>'+
      (arrow?'<path transform="translate('+u+' '+v+') rotate('+angle+')" d="M-4 -3L0 0L-4 3"/>':'');
    return svg('<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="white" stroke-width="2.7">'+body+'</g><g stroke="#263452" stroke-width="1.2">'+body+'</g></g>');
  };
  function callout(text,xy,at,empty=false){
    return pointer(at,xy)+light(xy,5)+(empty?put('',...at,34,13,'y-label'):tag(text,...at));
  }
  function labels(q,coords,at){
    const slots={};
    q.names.forEach((k,i)=>{slots[k]=add(callout(k,coords[k],at[i],true));});
    function next(){
      Deep.labelLine(q);
      slots[q.answer].classList.add('next');
      for(const k of q.choices){el(k).disabled=false;el(k).classList.remove('is-off','is-hint');}
    }
    slots[q.answer].classList.add('next');
    q.accept=async(k,copy,c,item)=>{
      const slot=slots[k];
      copy||=c.lift(el(k).firstChild);
      el(k).style.visibility='hidden';
      await Paper.glide(copy,slot);copy.remove();
      if(!c.active())return;
      slot.textContent=k;slot.classList.replace('next','done');
      q.sequence.shift();q.choices=q.choices.filter(v=>v!==k);
      if(!q.sequence.length)return;
      await c.feedback(item.shown?q.shown:q.yes,1200);
      if(!c.active())return;
      item.shown=false;next();return true;
    };
  }
  const at=[[130,12],[130,61],[20,23],[20,83]];
  const bar=(word='millions of years')=>put('<b></b><span>'+word+'</span>',75,93,73,10,'deep-time');
  function material(i,x=121,y=51,w=47){
    return pic('material'+i,x,y,w,w,'material material'+i);
  }
  function study(i,m=0,window=true){
    return put(world(m)+light(points[m%3][i]),50,48,135,90,'cut-study')+(window?material(i):'');
  }
  async function reveal(i,m){
    for(const ring of desk.querySelectorAll('.deep-ring'))ring.remove();
    await YearFive.melt(study(i,m));
    if(i===2)await tween(one('.material'),[{rotate:'0deg'},{rotate:'65deg'}],1200);
    else await glow(one('.material'));
  }
  function draw(q){
    const m=q.model,p=positions(m);
    if(q.stage===54){
      const i=q.layer;
      if(q.kind==='sort'){
        YearFive.sort(q,q.example?material(0,75,50,90):world(m)+light(points[m%3][i]));
        const accept=q.accept;
        q.accept=async(...args)=>{await accept(...args);if(args[2].active())await reveal(i,m);};
        return;
      }
      set(world(m)+(q.kind==='word'?light(points[m%3][i]):''));
      q.accept=()=>reveal(i,m);
    }else set(world(m));
    if(q.kind==='find')for(const k of q.choices)add(hit(k,p[k],k==='crust'?15:12));
    if(q.kind==='label')labels(q,p,at);
    if(q.id==='s53-live'){
      const [x,y]=p.crust;add(pic('house-pin',x,y-6,14,15));
    }
    if(q.id==='s53-next'){
      const [a,b]=[[[[107,23],[98,38]],[[104,42],[92,45]],[[83,35],[85,51]]],
        [[[105,21],[96,34]],[[98,43],[91,48]],[[67,44],[79,52]]],
        [[[87,39],[78,47]],[[80,56],[67,63]],[[54,49],[49,71]]]][m%3][q.start];
      add(light(a,7)+pointer(a,a.map((v,i)=>v+(b[i]-v)*.76),true));
    }
  }
  function lift(q,demo){
    const core=q.stage===54;
    const start=core?[32,22]:[87,37],end=core?[85,52]:[130,16];
    set(world(0));
    const hole=core?add(put('',85,52,18,18,'core-hole')):null;
    const token=add(core?pic('material3',...start,18):pic('globe',75,50,95,94,'slice-cap'));
    const path=Banks.carry(token,start,end,async()=>{
      await tween(token,[{opacity:1},{opacity:0}],400);
      token.remove();hole?.remove();
    });
    if(!core)path.paint=t=>{
      token.style.transform='translate('+t*45+'%,'+(-t*27)+'%) scale('+(1-.52*t)+')';
    };
    return path;
  }
  teach(53,['find','live','hot','next'],'Lift out the slice.','Now we can see inside the Earth.',lift);
  teach(54,['sort','liquid','solid','what'],'Put the inner core back.','It is right in the middle.',lift);
  return {draw,world,globe,positions,points,hit,light,labels,at,pointer,callout,study,bar,material};
})();
