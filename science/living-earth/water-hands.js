const WaterHands=(()=>{
  const {set,one,add,piece,box,beads,dots,swap,tween}=WaterArt;
  const lines={
    pour:['Tip the jug.','A liquid pours.'],
    dry:['Move the cloud away.','The Sun warms the puddle. It dries.'],
    glass:['Take the glass out.','Drops form on the cold glass.'],
    springDrop:['Take the drop to the top.','Water runs downhill.'],
    release:['Let it go.','Water runs downhill.'],
    stream:['Follow the small river.','It joins the big river.'],
    cycle:['Follow the drop.','The same water goes round.']
  };
  function kind(q){return ({34:'pour',36:'dry',37:'glass',38:'cycle',40:'springDrop',41:'stream'})[q.stage];}
  async function condense(){
    const glass=one('.glass-out');
    const air=add(dots(49,47,72,66));
    await tween(air,[{scale:1},{scale:.22,opacity:.2}],1500);
    air.remove();
    if(!glass?.isConnected)return;
    const drops=add(beads(55,63,13,30));
    await Promise.all([...drops.children].map((d,i)=>Seasons.animate(d,[{scale:0},{scale:1}],320,100*i)));
    if(glass.isConnected)await swap(glass,'wet-juice',600);
    drops.remove();
  }
  function prepare(kind,q,demo){
    if(['springDrop','release','stream'].includes(kind))return RiverScene.prepare(kind,q,demo);
    if(kind==='cycle'){
      if(demo)return Cycle.trip(Cycle.river);
      Cycle.film(83,90,piece('Sun',72,14,14,21)+piece('cloud',84,14,33,22,'moving-cloud'));
      return Cycle.trip();
    }
    if(kind==='pour'){
      set('table');
      const bowl=add(piece('bowl',63,74,29,25));
      const jug=add(piece('jug',33,60,26,44));
      const juice=add(box('',59,57,1.9,30,'pour'));
      const point=t=>[507+t*190,615-t*249];
      function paint(t){
        jug.style.left=33+t*12+'%';jug.style.top=60-t*24+'%';
        jug.style.rotate=t*64+'deg';juice.style.opacity=Math.max(0,(t-.65)*3);
      }
      return {node:jug,point,paint,async end(){
        await swap(bowl,'juice-bowl',1100);juice.remove();
        await tween(jug,[{rotate:'64deg'},{rotate:'0deg',opacity:0}],650);jug.remove();
      }};
    }
    const dry=kind==='dry';
    set(dry?'path':'table-fridge',dry?piece('Sun',71,21,23,30)+piece('water',49,78,53,20,'pool-water'):'');
    const node=add(dry?piece('cloud',71,21,43,41):piece('juice',26,60,13,32,'glass-out'));
    const point=t=>dry?[1090-790*t,215]:[400+445*t,614+40*t];
    function paint(t){
      const [x,y]=point(t);node.style.left=x/15.36+'%';node.style.top=y/10.24+'%';
      if(!dry)node.style.scale=1+t*.36;
    }
    return {node,point,paint,async end(){
      if(!dry)await swap(one('.wb'),'table',530);
      if(!demo)await (dry?Experiments.evaporate():condense());
    }};
  }
  return {lines,kind,prepare,condense};
})();
