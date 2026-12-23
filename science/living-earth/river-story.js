const Story=(()=>{
  const {gaps,tips,ambiguous}=Valley;
  const {desk,answers,el,bg,button,pic,put,svg,add,set,run,tween,sort,one}=YearFive;
  // Painting coordinates in 150 × 100. Each cut has the same diameter.
  const centres=[[17,19],[38,40],[80,54],[103,68],[128,79]];
  const diameter=26;
  const route=[
    [19,19],[16,21],[17,23],[23,25],[26,29],[30,31],[36,34],[38,41],[38,49],
    [44,51],[50,51],[59,49],[67,47],[73,48],[79,50],[83,54],[82,58],[77,60],
    [69,61],[62,63],[59,66],[61,69],[68,70],[78,69],[87,68],[96,69],[106,71],
    [115,73],[123,76],[130,80],[135,84],[142,92]
  ];
  const mirror=(q,[x,y])=>[q.flip?150-x:x,y];
  const position=(q,k)=>mirror(q,centres[gaps.indexOf(k)]);
  function disc(q,k,flood=false){
    const [x,y]=position(q,k);
    const floodwater=flood?svg('<path fill="#557f8ef0" d="M88 67 Q93 64 97 67T106 65T116 65L121 77Q113 73 111 76T103 75T94 73L88 71Z"/>'+
      '<path d="M94 69h6m4 2h7m-11 1h2" fill="none" stroke="#b5cbd2" stroke-width=".35"/>')+
      pic('tree',98,65,4,6)+pic('tree',109,72,4,6):'';
    return '<span class="cut-disc">'+put(Banks.flip(bg(q.place)+floodwater,q),75+(75-x)*150/diameter,
      50+(50-y)*100/diameter,150*150/diameter,100*100/diameter)+'</span>';
  }
  function gap(q,k,active=false){
    return active?button('gap-'+k,...position(q,k),diameter,diameter,'story-gap'):
      put('',...position(q,k),diameter,diameter,'story-gap next');
  }
  function tray(q,all){
    answers.className='pp-tray story-tray';
    answers.innerHTML=q.choices.map(k=>'<button class="loose" data-key="'+k+'" aria-label="'+k+'">'+disc(q,k)+'</button>').join('');
    const slot=k=>all?el('gap-'+k):one('.story-gap');
    if(all){
      const misses={};
      q.pair=(item,key,copy)=>{
        if(copy){q.piece=key;q.hole=copy.hole;}
        else if(key.startsWith('gap-'))q.hole=key.slice(4);
        else q.piece=key;
        document.querySelectorAll('main .pairing').forEach(n=>n.classList.remove('pairing'));
        if(!q.piece||!q.hole){
          (q.piece?el(q.piece):slot(q.hole)).classList.add('pairing');return;
        }
        const {piece,hole}=q;q.piece=q.hole=null;
        q.answer=hole;q.right=[hole];q.tip=tips[gaps.indexOf(hole)];
        item.missed=misses[hole]||=new Set();
        if(ambiguous(hole,piece)){
          if(copy){const returning=copy.cloneNode(true);document.body.append(returning);Boards.back(returning,el(piece).firstChild);}
          else tween(el(piece),[{translate:'0 0'},{translate:'0 -10%'},{translate:'0 0'}],600);
          Field.$('feedback').textContent=q.tip;
          if(Kit.setting('readAloud')!==false)Kit.speak(q.tip);
          return;
        }
        return piece;
      };
    }
    q.drop=(btn,copy,e,choose)=>{
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.story-gap');
      if(!target)return Boards.back(copy,btn.firstChild);
      if(all)copy.hole=target.dataset.key.slice(4);
      choose(btn.dataset.key,copy);
    };
    q.reject=async(key,copy,c)=>{
      const src=el(key).firstChild;
      copy||=c.lift(src);
      await Paper.glide(copy,slot(q.answer));await Boards.back(copy,src);
    };
    q.accept=async(key,copy,c,item)=>{
      const btn=el(key),src=btn.firstChild,target=slot(key);
      copy||=c.lift(src);btn.style.visibility='hidden';
      await Paper.glide(copy,target,{scale:target.offsetWidth/copy.offsetWidth});
      copy.remove();if(!c.active())return;
      target.remove();btn.disabled=true;
      if(!all)return;
      q.sequence=q.sequence.filter(k=>k!==key);
      q.choices=q.choices.filter(k=>k!==key);
      q.choices.forEach(k=>el(k).classList.remove('is-hint'));
      if(q.sequence.length){
        await c.feedback((item.shown?'':'Yes! ')+'The '+key+'.',1100);
        item.shown=false;
        return true;
      }
    };
  }
  function draw(q){
    if(q.kind==='word')return set(put(disc(q,q.part,q.part==='flat land'),75,50,88,88));
    if(q.kind==='sort')return sort(q,put(disc(q,q.part),75,50,94,94));
    const all=!!q.sequence;
    set(Banks.flip(bg(q.place),q)+(all?gaps:[q.answer]).map(k=>gap(q,k,all)).join(''));
    tray(q,all);
  }
  async function scene(q,i,s){
    q.place='long-river';q.flip=false;
    if(i===1){
      const root=set(bg(q.place)+pic('leaf',19,19,5,6,'travelling-leaf'));
      if(!Paper.calm())Banks.zoom(root,19,19,2.15);
    }
    const stops=[0,5,9,22,27,31],root=desk.firstChild;
    if(i<=5){
      const leaf=one('.travelling-leaf');
      const path=route.slice(stops[i-1],stops[i]+1);
      await run(root,i===3?4400:2900,t=>{
        const p=Cycle.location(path,t);
        Orbit.move(leaf,p);
        if(!Paper.calm())Banks.zoom(root,...p,2.15);
      });
      if(i===5){
        const mud=add(pic('mud',134,85,6),root);
        await tween(mud,[{translate:'-50% -50%',opacity:1},{translate:'-50% 60%',opacity:0}],950);
        mud.remove();
      }
    }
    if(i===6){
      one('.travelling-leaf').remove();
      await run(root,1700,t=>Banks.zoom(root,142,92,Paper.calm()?1:2.15-1.15*t));
    }
    if(i===7){
      const hole=add(gap(q,'waterfall'));
      const piece=add(put(disc(q,'waterfall'),90,24,diameter,diameter));
      await tween(piece,[{translate:'-243% 9%'},{translate:'-50% -50%'}],800);
      await Banks.demo(s,piece,centres[1]);piece.remove();hole.remove();
    }
  }
  return {draw,scene,route};
})();

for(let stage=47;stage<=52;stage++){
  const lesson=[Freeze,Slope,Falls,Bends,Flood,Story][stage-47];
  Field.scenes[stage]={
    lines:ValleyLines,
    setup(q){
      q.fromSpace=!!document.querySelector('.last-desk[data-place="space"]');
      YearFive.set(YearFive.bg(q.fromSpace?'world':q.place));
    },
    async act(q,i,s){
      if(q.fromSpace&&i===1)await YearFive.melt(YearFive.bg(q.place));
      return lesson.scene(q,i,s);
    }
  };
}
