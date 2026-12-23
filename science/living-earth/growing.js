const Growing=(()=>{
  const {put,pic,bg,tag,svg,desk,answers,el,set,one,add,repeat,tween,teach,run,melt}=YearFive;
  const {places}=Climate;
  const temps=[30,30,-5,18];
  const plants=['rain-tree','cactus','tundra-plant'];
  const day={
    sun:'<circle cx="10" cy="10" r="6" fill="#ffc748" stroke="#ac671a"/><path d="M10 0v3M10 17v3M0 10h3M17 10h3M2 2l3 3M15 15l3 3M2 18l3-3M15 5l3-3" stroke="#b56813" stroke-width="1.5"/>',
    rain:'<path fill="#227cb2" d="M6 1Q-2 14 6 14Q14 14 6 1M14 6Q6 19 14 19Q22 19 14 6"/>',
    ice:'<path d="M10 1V19M2 5L18 15M2 15L18 5M7 3L10 6L13 3M7 17L10 14L13 17" fill="none" stroke="#447294" stroke-width="2"/>'
  };
  function month(k,j){
    if(k==='ice'||k==='tundra'&&j<9)return day.ice;
    if(k==='rainforest'||k==='grassland'&&j<5)return day.rain;
    if(k==='desert'&&j===5)return '<g transform="scale(.75)">'+day.sun+'</g><g transform="translate(9 8) scale(.6)">'+day.rain+'</g>';
    return day.sun;
  }
  function strip(k,x=75,y=85,w=127){
    return put(repeat(12,j=>'<svg viewBox="0 0 20 20">'+month(k,j)+'</svg>'),x,y,w,w/12,'months');
  }
  function tile(k,x=75,y=50,size=88){
    return put(put(WaterArt.thermo(temps[places.indexOf(k)]),75,36,58,57)+strip(k,75,71,110),x,y,size,size,'climate-tile');
  }
  function sky(effect){
    const cloud=pic('cloud',74,19,65,31,'day-cloud');
    if(effect==='rain')return cloud+Banks.drops(75,47,53);
    if(effect==='sun')return pic('Sun',111,19,32,32);
    if(effect==='storm')return pic('storm',73,28,78,54);
    if(effect==='wind')return pic('wind',65,24,82,42);
    if(effect==='snow')return cloud+repeat(8,i=>pic('flake',45+i*8,37+(i%3)*10,8));
    return '';
  }
  function weather(q){
    const html=bg(q.land)+sky(q.effect);
    if(q.kind==='sort'){YearFive.sort(q,html);return;}
    set(html+(q.year?strip(q.year):''));
    if(q.kind==='pick'){
      answers.className='words years';
      answers.innerHTML=q.choices.map(k=>'<button class="pp-card" data-key="'+k+'" aria-label="'+k+'">'+strip(k,75,50,142)+'</button>').join('');
    }
  }
  function land(q,k){
    const [name,flip]=q.paint[k];
    return Banks.flip(bg(name),{flip});
  }
  async function grow(html){
    await melt(html+Interior.bar('many years'),'',1350);
  }
  teach(63,['tap','why','plant','where'],'Give the land a hot, rainy climate.','A rainforest grows.',(q,demo)=>{
    set(bg('bare-land'));
    const node=add(tile('rainforest',25,21,38));
    return Banks.carry(node,[25,21],[75,68],async()=>{
      if(!demo){node.remove();await grow(bg('land-rainforest'));}
    });
  });
  function make(q){
    set(bg('bare-land'));
    answers.className='pp-tray climates';
    answers.innerHTML=q.choices.map(k=>'<button class="loose" data-key="'+k+'" aria-label="'+k+'"><span class="tile-frame">'+tile(k,75,50,96)+'</span></button>').join('');
    const play=async(k,copy,c)=>{
      copy||=c.lift(el(k).firstChild);
      const dest=add(put('',75,62,34,34));
      await Paper.glide(copy,dest,{scale:1.2});copy.remove();dest.remove();
      if(!c.active())return;
      await grow(land(q,k));
    };
    q.accept=play;
    q.reject=async(k,copy,c)=>{await play(k,copy,c);if(c.active())await melt(bg('bare-land'));};
  }
  async function draw(q){
    if(q.stage===61)return weather(q);
    if(q.kind==='make')return make(q);
    if(q.id==='s63-tap'){
      set('');YearFive.cards(q,k=>land(q,k));return;
    }
    if(q.kind==='word')return set(land(q,q.habitat));
    if(q.id==='s63-plant'){
      set(tile(q.answer));YearFive.cards(q,k=>pic(plants[places.indexOf(k)],75,50,103,91),true);
      q.accept=async()=>{await melt(land(q,q.answer));};
      return;
    }
    const p=AtlasPoints[0],spots={rainforest:p.Amazon,desert:p.Sahara,tundra:p.north};
    set(await Zones.map());
    Field.rings(q,Object.fromEntries(Object.entries(spots).map(([k,[x,y]])=>[k,[x/1.5,y]])),
      put(land(q,q.answer),75,50,150,100,'example-card'));
    q.accept=async(k,copy,c)=>{
      copy||=c.lift(answers.querySelector('.token'));
      await Paper.glide(copy,el(k),{scale:.65});copy.remove();
      if(c.active())add(put(land(q,k),...spots[k],28,19,'example-card'));
    };
  }
  return {strip,sky,tile,land,draw,grow};
})();
