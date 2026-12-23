const Falls=(()=>{
  const {desk,one,el,add,put,pic,bg,svg,set,button,tag,cards,order,run,tween,repeat}=YearFive;
  function layer(q,hard,x,y,w,h,cls){
    const texture=(hard?'hard-':'soft-')+(q.pale===hard?'pale':'dark');
    return put(bg(texture),x,y,w,h,'rock-stratum '+cls);
  }
  // Beneath the stream the upper layer ends at the lip. The downstream
  // bed is soft rock, exposed as the step grows. Cut back under the lip.
  function slice(q,k='flat',wet=true){
    const upper=k==='soft'?false:!q.reverse,lower=k==='hard'?true:!!q.reverse;
    const height=['tall','break','grow','longer'].includes(k)?1:k==='step'?.42:0;
    const edge=k==='longer'?103:k==='break'?61:79;
    const x=k==='grow'?edge:edge-height*18;
    const y=32+height*42;
    const channel=wet?water(edge,y):'';
    const image=put(bg('falls'),75,50,150,100,'falls-sky')+
      layer(q,lower,75,66,150,68,'base-layer')+
      layer(q,upper,39.5,49,79,34,'cap-layer')+
      layer(q,upper,70,49,18,34,'broken-block')+channel;
    return Banks.flip('<span class="y-fill formation" data-kind="'+k+'" style="--lip:'+edge/1.5+
      '%;--bank:'+x/1.5+'%;--bed:'+y+'%">'+image+'</span>',q);
  }
  function water(x,y){
    return svg('<path class="pouring" d="'+line(x,y)+'" fill="none" stroke="#299dcc" stroke-width="10"/>'+
      '<path class="flow-line fast fall-stream" d="'+line(x,y)+'" fill="none"/>');
  }
  function line(x,y){
    return 'M-4 27H'+(x-3)+' Q'+(x+5)+' 27 '+(x+5)+' '+Math.min(35,y-5)+' V'+(y-5)+' H155';
  }
  function play(q,k='flat',wet=true){return set(slice(q,k,wet));}
  function profile(node,t){
    const y=32+t*42;
    node.style.setProperty('--bed',y+'%');
    node.style.setProperty('--bank',(79-18*t)/1.5+'%');
    node.querySelectorAll('path').forEach(p=>p.setAttribute('d',line(79,y)));
  }
  async function wear(q){
    const root=play(q),node=one('.formation');
    Banks.time(root);
    await run(root,3000,t=>profile(node,t),3);
    node.dataset.kind='tall';
  }
  async function breakOff(){
    const node=one('.formation');
    node.dataset.kind='break';
    await run(node,1350,t=>{
      const b=node.querySelector('.broken-block');
      b.style.transform='translate('+t*80+'%,'+t*t*48+'%) rotate('+t*66+'deg)';
      node.querySelectorAll('path').forEach(p=>p.setAttribute('d',line(79-18*t,74)));
    });
  }
  function locate(q){
    for(const k of q.choices){
      const stream=k==='water',top=(k==='hard')!==!!q.reverse;
      const y=stream?27:top?49:82;
      add(button(k,q.id==='s49-rock'?75:q.flip?114:36,y,q.id==='s49-rock'?142:68,stream?10:29,'stratum-hit'));
    }
  }
  function draw(q){
    if(q.kind==='find'){
      play(q,q.id==='s49-rock'?'layers':'flat',q.id==='s49-rock'&&q.choices.includes('water'));
      locate(q);
      if(q.id==='s49-faster')q.accept=()=>wear(q);
    }else if(q.kind==='order')order(q,k=>slice(q,k));
    else if(q.kind==='pick'){
      const next=q.id==='s49-next';
      if(next)play(q,'tall');else set('');
      // Close in on the edge, where the three pictures differ.
      cards(q,k=>next?'<span class="y-fill" style="scale:1.8;transform-origin:'+(q.flip?41:59)+'% 74%">'+slice(q,k)+'</span>':slice(q,k),next);
      q.accept=()=>{if(next){Banks.time();return breakOff();}return wear(q);};
    }else play(q,'tall');
  }
  async function scene(q,i,s){
    q.flip=false;
    if(i===1||i===2){
      q.pale=false;
      play(q,'layers',false);
      const y=i===1?47:81;
      const coin=add(pic('coin',12,y,17));
      await tween(coin,[{translate:'-50% -50%'},{translate:'220% -50%'}],1050);
      coin.remove();
      if(i===2)add(repeat(5,j=>pic('stone',38+j*4,88,4,4,'crumb')));
    }
    if(i===3){q.pale=true;play(q,'layers',false);}
    if(i===4)play(q);
    if(i===5)await wear(q);
    if(i===6)await YearFive.glow(one('.fall-stream'));
    if(i===7){Banks.time();await breakOff();}
    if(i===8){
      q.pale=true;play(q,'layers',false);
      await s.tap(add(put('',30,82,10,10,'y-ice-stop')));
    }
  }
  return {draw,scene,slice};
})();
