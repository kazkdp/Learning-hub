const Volcano=(()=>{
  const {put,pic,svg,bg,set,one,add,melt,run,tween,teach}=YearFive;
  const {bar,hit,light}=Interior;
  const low=type=>type!==0;
  const name=type=>low(type)?'volcano-b':'volcano-a';
  const noise=paperNoise();
  const at=[[123,87],[23,55],[22,12],[128,17]];
  function points(type){
    return {magma:[75,low(type)?74:80],vent:[75,low(type)?51:45],
      crater:[75,low(type)?35:19],lava:[type===2?24:low(type)?126:103,low(type)?48:53]};
  }
  // Each profile starts at the lip and follows the right shoulder of that painting.
  function cone(type,stage='quiet',close=false){
    const b=low(type),y=b?35:19;
    const path=b?'M91 35 Q104 39 116 44 T142 55':'M84 19 Q89 28 94 38 T104 54 L113 66';
    const cool=stage==='cool'||stage==='layer',out=!['quiet','rise'].includes(stage);
    const colours=cool?['#27292f','#605958']:stage==='water'?['#156b9f','#5adaff']:['#b12f1a','#ff9024'];
    const liquid='<path class="magma-rise" stroke="#ff7622" stroke-width="3" pathLength="100" d="M75 70V'+y+
      (out?'H'+(b?91:84):'')+'" fill="none"/>';
    const lava=colours.map((c,j)=>'<path class="lava-run" pathLength="100" d="'+path+
      '" fill="none" stroke-linecap="round" stroke="'+c+'" stroke-width="'+(j?2.4:5)+'"/>').join('');
    const ash=put('<i></i><i></i><i></i>',75,y-11,37,12,'ash-cloud');
    const paint=bg(name(type)+'-open')+svg((stage!=='quiet'&&!cool?liquid:'')+(out?lava:''))+
      (['flow','start','continue'].includes(stage)?ash:'')+(stage==='back'?Interior.pointer([b?135:108,b?51:57],[b?111:93,b?41:33],true):'');
    return '<span class="y-fill cone '+(type===2?'y-flip ':'')+(close?'cone-close':'')+'">'+paint+'</span>';
  }
  async function play(type,stage,close=false){
    const previous=one('.deep-time');previous?.remove();
    const cool=stage==='cool'||stage==='layer';
    const cls=cool?'':stage==='rise'?'rising':stage==='continue'?'flowing continuing':'flowing';
    const root=await melt(cone(type,stage,close)+(cool?bar('days and weeks'):''),cls,cool?1250:280);
    if(!root?.isConnected)return;
    if(cool)return;
    if(stage==='flow'||stage==='start')noise(136,1.7,.075);
    const rise=stage==='rise',back=stage==='back';
    const from=stage==='continue'?.38:0,to=stage==='start'?.38:1;
    const paths=root.querySelectorAll(rise?'.magma-rise':'.lava-run');
    if(!paths.length)return;
    for(const path of paths)path.style.strokeDasharray='100';
    const ash=root.querySelector('.ash-cloud');
    await run(root,1800,t=>{
      paths.forEach(p=>p.style.strokeDashoffset=(back?-1:1)*100*(1-from-t*(to-from)));
      if(ash&&stage!=='continue'){ash.style.opacity=t;ash.style.transform='translateY('+(1-t)*80+'%) scale('+(t*.65+.35)+')';}
    },3);
  }
  function open(q,demo){
    const type=demo?0:q.cone;
    set(cone(type));
    const cap=add(put(type===2?'<span class="y-fill y-flip">'+bg(name(type))+'</span>':bg(name(type)),75,50,150,100,'volcano-cap '+(type?'wide':'')));
    const path=Banks.carry(cap,[75,50],[119,23],async()=>{
      await tween(cap,[{opacity:1},{opacity:0}],650);cap.remove();
    });
    path.paint=t=>cap.style.transform='translate('+t*31+'%,'+(-t*35)+'%) scale('+(1-.6*t)+')';
    return path;
  }
  teach(57,['find','inout','which'],'Open the volcano.','Now we can see inside.',open);
  teach(58,['next','word','cool','made'],'Let the magma rise.','It rises up the vent.',q=>{
    set(cone(q.cone));
    const node=add(put('',75,79,29,20,'press-hot'));
    return {node,point:t=>[768,805+t*24],paint(){},end:()=>play(q.cone,'rise')};
  });
  function draw(q){
    const {cone:t,kind,id,close}=q;
    const pts=points(t);
    if(id==='s57-from'){
      const p=Interior.positions(q.model),edge=p.crust;
      p.mantle=p.mantle.map((x,i)=>x*.44+edge[i]*.56);
      set(Interior.world(q.model)+q.choices.map(k=>hit(k,p[k],11)).join(''));return;
    }
    if(id==='s57-which'){
      set('');YearFive.cards(q,k=>k==='volcano'?cone(t):bg(k==='fold'?'fold-range':'high-rock'));return;
    }
    if(q.stage===57){
      set(cone(t,'lava'));
      if(kind==='label'){
        const places=t===2?[at[0],[125,53],[118,12],[20,18]]:at;
        Interior.labels(q,pts,places);
      }else if(kind==='word')add(light(pts[q.answer],15));
      else{
        for(const k of q.choices)add(hit(k,pts[k],k==='magma'?17:13));
        if(q.answer==='magma'){
          q.right=['magma','vent'];
          if(!q.choices.includes('vent'))add(YearFive.button('vent',...pts.vent,12,21));
          else if(q.choices.length===2){
            Field.el('vent').remove();add(hit('crater',pts.crater));
            q.choices=['magma','crater'];
            add(YearFive.button('vent',...pts.vent,12,21));
          }
        }
      }
      return;
    }
    if(kind==='order'){
      YearFive.order(q,k=>cone(t,k,close));
      const accept=q.accept;
      q.reject=async(k,copy,c)=>{
        copy?.remove();
        const old=Field.desk.firstChild;
        old.remove();set(cone(t,'quiet'));
        await play(t,k,close);
        if(c.active())Field.desk.replaceChildren(old);
      };
      q.accept=async(k,copy,c,item)=>{
        const more=await accept(k,copy,c,item);
        if(!c.active())return;
        const old=Field.desk.firstChild;
        old.remove();set(cone(t,'quiet'));
        await play(t,k,close);
        if(c.active()&&more)Field.desk.replaceChildren(old);
        return more;
      };
      return;
    }
    if(kind==='pick'){
      set(cone(t,q.beforeStep,close));
      YearFive.cards(q,k=>cone(t,k,close),true);
      q.accept=k=>play(t,k,close);
      q.reject=async(k,copy,c)=>{copy?.remove();await play(t,k,close);if(c.active())await melt(cone(t,q.beforeStep,close));};
    }else set(cone(t,id==='s58-word'?'flow':id==='s58-made'?'layer':'cool',close||id==='s58-made'));
  }
  return {cone,points,at,play,draw};
})();
