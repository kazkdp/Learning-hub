// The garden remembers progress, never a second score. The route owns this record.
const Keepsakes = (() => {
  let timer;
  function stop(){clearTimeout(timer);}
  function draw(w,n,data={},final=false){
    stop();
    w.pieces.replaceChildren();
    const originalWorld=w;
    if(!n)return [];
    if(n===1){Lessons.board['new-leaf'].cover(w);return [];}
    // At cover scale a 50-pixel plant should not fetch its whole close-up.
    // Keep the original artwork and camera of the very first lesson.
    if(n>=3){
      const original=w;
      w=Object.create(original);
      w.piece=(id,at,key=id)=>original.piece(id,at,
        ['@tinyOak','@tinyHolly','@path','@poppy'].includes(key)?key:'~'+key.replace('@',''));
    }
    if(n===2)Bean.cover(w);
    else Lessons.board['apple-branch'].cover(w);
    const cast=[];
    const add=(name,at,art=name)=>{
      const el=w.piece(name,at,art);
      el.style.transformOrigin='bottom';
      cast.push(el);
    };
    const plots = data.plots || [];
    const has = i => plots.includes(Plants.STAGES[i-1].id);
    if(has(1)) [59,98,155,201].forEach((x,i)=>add('wild'+i,[x,391+(i%2)*9,39],i%2?'@daisy':'@dandelion'));
    if(has(2) && data.flower){
      const {id,x}=data.flower;
      add('choice',[477+x*.466,272,113,145],'@'+id+'Root');
      w.get('choice').style.clipPath='inset(0 0 29%)';
    }
    if(has(3)){
      add('sapling',[267,346,91],'@tinyOak');
      w.piece('pot',[267,396,61],'@pot');
    }
    if(has(4)) [536,564,592].forEach((x,i)=>{
      add('poppy'+i,[x,277-(i%2)*4,36,101],'@poppy');
      w.get('poppy'+i).style.clipPath='inset(0 0 29%)';
    });
    if(has(6)){
      add('tomato',[479,309,79,103],'@tomatoPlant');
      for(let i=0;i<4;i++){
        add('row'+i,[469+i*22,357,27,58],'@carrot');
        w.get('row'+i).style.clipPath='inset(0 0 43%)';
      }
    }
    if(has(7))add('holly',[821,266,75,112],'@tinyHolly');
    if(has(8)){
      w.piece('path',[733,402,234,46],'@path').style.objectFit='fill';
      w.piece('can',[683,375,76]);
      w.piece('car',[772,384,70],'@car');
      w.piece('stone',[858,392,42]);
    }
    const visitors = [
      ['snail',has(5)?[129,309,46]:[374,401,65]],['ladybird',[430,329,34]],['worm',[521,489,92,54]],
      ['robin',[540,344,103,100]],['frog',[599,400,72,56]]
    ];
    if(data.wildlife){
      const guests=Animals.STAGES.slice(0,data.wildlife).flatMap(stage=>Lessons.board[stage.id]?.visitors || []);
      const drawGuest=([id,at,art])=>originalWorld.piece(id,at,art);
      guests.filter(g=>g[3]?.scenery).forEach(drawGuest);
      [...visitors.slice(3,4),...guests.filter(g=>!g[3]?.scenery)].slice(-3).forEach(drawGuest);
      return cast;
    }
    const available=visitors.slice(0,n>=6?5:n>=5?4:n>=4?3:0);
    const day=Math.floor(Date.now()/86400000);
    const guests=final && !has(8) ? available : plots.length
      ? available.filter((_,i)=>(day+i)%available.length<3)
      : available.filter(v=>v[0]!=='worm');
    guests.forEach(v=>add(...v));
    if(!final && !Paper.calm()){
      let i=0;
      function schedule(){
        timer=setTimeout(async()=>{
          const el=cast.length?cast[i++%cast.length]:w.get(n===2?'bee':'little');
          if(el?.isConnected){await stir(el);schedule();}
        },8000+Math.random()*4000);
      }
      schedule();
    }
    return cast;
  }
  function stir(el){
    const id=el.dataset.piece;
    if(id==='worm'||id==='frog'||id==='ladybird'||id==='snail')return Actors[id].rest(el);
    if(id==='robin')return Garden.motion(el,[{translate:'0 0'},{translate:'-13% -30%',rotate:'6deg'},{translate:'-22% 0'},{translate:'-10% -17%'},{translate:'0 0'}],1260);
    return Garden.motion(el,[{rotate:'0deg'},{rotate:'-7deg'},{rotate:'3deg'},{rotate:'0deg'}],1260);
  }
  async function finish(b,data,n){
    b.stop();
    const w=b.world;
    w.clear();
    await w.look('garden','garden');
    const cast=draw(w,n,data,true);
    await b.say(n===8?'All of these are *living*.':'This is *your* garden.');
    for(const el of [w.get('hanging'),w.get('little'),...cast]){
      if(!el?.isConnected)return;
      await stir(el);
    }
  }
  return {draw,finish,stop};
})();
