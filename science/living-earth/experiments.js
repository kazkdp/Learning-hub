const Experiments=(()=>{
  const {desk,answers,el}=Field;
  const {box,piece,tag,dots,beads,one,add,swap,tween,time,thermo,dry,dew,picture,cards,large,set}=WaterArt;
  const wait=Seasons.wait;
  const positions={freezer:[26,32],'sunny sill':[81,45],table:[51,72]};
  const ring=(key,at)=>Field.spot(key,at,'hit ring');
  function setupCup(frozen=false,rings=false){
    set(rings?'table-freezer':'table',piece('Sun',88,24,12,18));
    if(rings)add(Object.keys(positions).slice(0,2).map(k=>ring(k,positions[k])).join(''));
    return add(box('<span>'+piece(frozen?'frozen-cup':'cup',36,52,62,94,'vessel')+
      box(thermo(frozen?0:20),84,50,38,100)+'</span>',51,72,25,29,'measure-cup'+(rings?' loose':'')));
  }
  function dropOnRing(btn,copy,e,choose){
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.ring');
    if(target)choose(target.dataset.key,copy);
    else Boards.back(copy,btn.firstChild);
  }
  async function moveCup(k,copy,s){
    const node=one('.measure-cup');
    const [x,y]=positions[k],scale=k==='freezer'?.59:k==='table'?1:.74;
    if(k==='freezer')one('.wb>img').src=Earth.art('table-freezer');
    const goal=add(box('',x,y,25*scale,29*scale));
    if(s){await s.go(node);s.hold(true);}
    if(copy){
      node.style.visibility='hidden';
      await Paper.glide(copy,goal,{scale:goal.offsetWidth/copy.offsetWidth});copy.remove();
    }else await Promise.all([
      tween(node,[{left:node.style.left,top:node.style.top,scale:node.style.scale||1},{left:x+'%',top:y+'%',scale}],1250),
      s?.go(goal,{ms:1250})
    ]);
    goal.remove();s?.hold(false);
    Object.assign(node.style,{visibility:'',left:x+'%',top:y+'%',scale});
  }
  async function temperature(cold){
    const dial=one('.red'),bar=add(time());
    dial.setAttribute('d','M30 195V75');
    await tween(dial,[{transform:'scaleY('+(cold?1:.267)+')'},{transform:'scaleY('+(cold?.267:1)+')'}],2700);
    dial.setAttribute('d',cold?'M30 195V163':'M30 195V75');
    bar.remove();
  }
  function make(q){
    const ice=q.answer==='sunny sill';
    setupCup(ice,true);
    q.drop=dropOnRing;
    q.reject=async(k,copy,c)=>{
      await moveCup(k,copy);
      if(!c.active())return;
      await c.feedback(ice?'It is ice already. It stays ice.':'It is water already. It stays water.',2300);
      if(c.active())await moveCup('table');
    };
    q.accept=async(k,copy,c)=>{
      await moveCup(k,copy);
      if(!c.active())return;
      if(!ice)await c.feedback('It gets colder and colder. It takes a few hours.',2400);
      if(!c.active())return;
      await temperature(!ice);
      if(c.active())await swap(one('.vessel'),ice?'cup':'frozen-cup');
    };
  }
  function movie(q){
    const k=q.picture;
    const transitions={'frozen-cup':'cup',lolly:'dripping',snowball:'water',icicles:'water',puddle:'frozen-puddle','tray-water':'tray-ice',cup:'frozen-cup'};
    let running=false;
    q.replay=async()=>{
      if(running)return;
      running=true;
      const fridge=k==='cup'||k==='tray-water';
      const scene=set(fridge?'table-freezer':q.place);
      if(k==='puddle')add('<span class="night"></span>'+piece('moon',70,20,20,27));
      if(k==='frozen-cup')add(piece('Sun',87,19,18,26));
      if(k==='lolly'||k==='icicles')add(piece('Sun',80,19,21,30));
      const obj=add(k==='frozen-cup'?piece(k,80,44,17,24):fridge?piece(k,26,32,18,16):piece(k==='puddle'?'water':k,46,k==='icicles'?27:67,52,k==='puddle'?30:42));
      if(fridge)scene.parentNode.firstChild.style.transform='scale(2.4) translate(24%,18%)';
      if(fridge)Object.assign(obj.style,{left:'50%',top:'50%',width:'43.2%',height:'38.4%'});
      await wait(1200);
      if(!scene.isConnected)return;
      const bar=add(time());
      if(k==='icicles'){
        add(piece('drop',47,60,7,12,'fall')+piece('drop',54,69,6,11,'fall f2')+piece('water',50,81,45,22));
        await tween(obj,[{scale:'1 1'},{scale:'1 .52'}],2450);obj.style.scale='1 .52';
      }else await swap(obj,transitions[k],2600);
      bar.remove();running=false;
    };
    q.replay();
  }
  function sort(q,html){
    large(html,true);
    answers.className='bins wa-bins';
    answers.innerHTML=q.choices.map(k=>'<button data-key="'+k+'" class="pp-tray"><span class="pp-card">'+k+'</span><span class="slot"></span></button>').join('');
    q.reject=async(k,copy)=>{if(copy)await Boards.back(copy,one('.water-tile'));};
    q.accept=async(k,copy,c)=>{
      const goal=el(k).lastChild,src=one('.water-tile');
      await Boards.carry(src,goal,copy,null,c.lift);
      goal.innerHTML=WaterArt.tile(html);
    };
  }
  async function evaporate(){
    const pool=one('.pool-water'),bar=add(time());
    add(dots(50,48,55,57));
    await tween(pool,[{scale:1},{scale:.03}],2850);
    pool.remove();bar.remove();
  }
  function sun(q){
    set('path',piece('water',50,78,54,22,'pool-water')+box('',70,23,30,32,'sky-hole'));
    Field.tray(q.choices,k=>k==='Sun'?Earth.disc:Earth.img(k));
    q.accept=async(k,copy,c)=>{
      await Boards.carry(el(k).firstChild,one('.sky-hole'),copy,null,c.lift);
      if(!c.active())return;
      add(piece('Sun',70,23,24,32));await evaporate();
    };
    q.reject=async(k,copy,c)=>{
      const src=el(k).firstChild;
      copy||=c.lift(src);
      await Paper.glide(copy,one('.sky-hole'));
      await Boards.back(copy,src);
    };
  }
  function draw(q){
    set(q.place);
    const id=q.id;
    if(q.stage===35&&q.kind==='make')return make(q);
    if(q.stage===36&&q.kind==='make')return sun(q);
    if(q.pictures)return cards(q.choices,k=>picture(q.pictures[k],k==='liquid'));
    if(id==='s33-word'||id==='s34-ice')large(picture(q.picture));
    if(id==='s33-melt')add(piece('Sun',77,17,23,32)+piece('melting',50,73,60,37));
    if(id==='s33-dry')add(piece('water',50,79,22,12)+dots());
    if(id==='s34-sort')sort(q,picture(q.picture,q.answer==='liquid'));
    if(id==='s35-word')movie(q);
    if(id==='s35-zero')cards(q.choices,k=>picture(k));
    if(id==='s35-next')setupCup();
    if(id==='s36-first')cards(q.choices,k=>dry(q.picture,k==='warm'));
    if(id==='s36-where')add(box('',50,78,47,21,'pencil-pool'));
    if(id==='s36-word'||id==='s36-salt')add('<span class="water-film">'+dry(q.picture||'sea',true,true)+'</span>');
    if(id==='s37-cold')cards(q.choices,k=>piece((k==='cold'?'wet-':'')+q.picture,50,50,91,86));
    if(id==='s37-from')large(piece('wet-juice'));
    if(id==='s37-word')large(dew(q.picture));
    if(id==='s37-cloud')add(piece('cloud',50,49,80,72)+beads(50,48,51,36));
    if(id==='s37-sort')sort(q,q.answer==='evaporation'?dry(q.picture,true,true):dew(q.picture));
    if(id==='s39-falls')cards(q.choices,k=>picture(k));
  }
  return {draw,setupCup,moveCup,temperature,evaporate,dropOnRing};
})();
