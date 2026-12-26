const Cycle=(()=>{
  const {desk,answers,el}=Field;
  const {piece,box,set,add,one,cards,picture,tag,falls,dots,beads,bg,tween}=WaterArt;
  const ring=['sea','air','cloud','rain','river'];
  const tips=['The river runs downhill.','The Sun warms it.','It is cold high up.','The drops are heavy.','The river runs downhill.'];
  const yes=['It is back in the sea.','It goes up into the air.','It is in a cloud.','It rains.','It runs back to the sea.'];
  const tip=k=>tips[ring.indexOf(k)];
  function vary(q,count,shuffle){
    if(q.kind!=='order')return;
    const all=q.id==='s38-all',i=count%5;
    const round=ring.slice(i).concat(ring.slice(0,i));
    q.sequence=all?round.slice(1):[round[0]];
    q.answer=q.sequence[0];q.tip=tip(q.answer);
    q.choices=all?q.sequence.slice():[q.answer,...shuffle(round.slice(1)).slice(0,2)];
    if(!all)q.yes=i===4?yes[i]:'Yes! '+yes[i];
  }
  const drop=(x,y,cls='')=>piece('drop',x,y,8,12,'hero-drop '+cls);
  const air=(x,y)=>box('',x,y,6,9,'drop-dot');
  const river=[[28,62],[31,63],[33,66],[41,68],[45,72],[55,75],[60,79],[75,68],[84,75],[83,90]];
  const journey=[[83,90],[88,56],[86,19],[62,16],[40,15],[22,15],[21,34],[24,53],...river];
  function location(path,t){
    const at=Math.max(0,Math.min(1,t))*(path.length-1),i=Math.min(Math.floor(at),path.length-2);
    return path[i].map((x,j)=>x+(path[i+1][j]-x)*(at-i));
  }
  function follow(path,node,paint,segments=path.length-1){
    const point=t=>location(path,t).map((v,i)=>v*(i?10.24:15.36));
    return {node,segments,point,paint,steps:Math.max(1,Math.round(segments/4)),
      trace(start,dx,dy){
        let best=Infinity,progress=start.from;
        for(let i=Math.floor((this.progress||0)*100);i<=Math.min(100,(this.progress||0)*100+21);i++){
          const [x,y]=point(i/100),d=Math.hypot(start.x+dx-x,start.y+dy-y);
          if(d<best){best=d;progress=i/100;}
        }
        return progress;
      }};
  }
  function trip(path=journey,scale=1.37){
    const film=one('.water-film'),node=film.querySelector('.hero-drop'),cloud=film.querySelector('.moving-cloud');
    function paint(t){
      const [x,y]=location(path,t),j=t*(path.length-1);
      node.style.left=x+'%';node.style.top=y+'%';
      if(path===journey){
        node.classList.toggle('in-air',j>.3&&j<2.1);
        cloud.style.opacity=Math.min(1,Math.max(0,1-(Math.abs(j-4)-1.5)));
        cloud.style.left=x+'%';
      }
      if(!Paper.still())film.style.transform='translate('+((50-x)*(scale-1))+'%,'+((50-y)*(scale-1))+'%) scale('+scale+')';
    }
    return follow(path,node,paint);
  }
  function film(x=83,y=90,extra=''){
    set('world');
    return add('<div class="water-film">'+bg('world')+extra+drop(x,y)+'</div>');
  }
  async function run(path,duration){
    const start=performance.now(),epoch=Motion.epoch;
    for(;;){
      if(Motion.epoch!==epoch)return;
      const t=Paper.still()?1:Math.min(1,(performance.now()-start)/duration);
      path.paint(t);if(t===1)return;
      await Seasons.wait(17);
    }
  }
  function stage(k){
    if(k==='cloud')return piece('cloud',50,50,92,83)+beads(50,44,57,38)+piece('drop',50,54,18,31,'hero-drop');
    if(k==='sea'||k==='river')return picture(k)+piece('drop',50,k==='river'?55:73,18,29,'hero-drop');
    if(k==='air')return picture('sea-air')+box('',49,39,13,19,'drop-dot');
    return picture(k);
  }
  function next(q){
    const k=q.id.slice(4);
    if(k==='river'){
      film(28,62);const path=trip(river.slice(0,7),1.8);
      path.paint(0);run(path,2700);
    }else if(k==='sea')film(83,88,piece('Sun',77,19,22,32));
    else if(k==='air')add(air(65,13)+dots(70,17,28,28));
    else film(23,18,piece('storm',23,14,34,24)+beads(23,15,21,14));
    cards(q.choices,stage,true);
  }
  function order(q){
    const coords=[[50,82],[17,60],[26,19],[74,19],[83,60]];
    add(Earth.svg('<path class="arrow" d="M538 771l-35 -31 47 -3 M265 428l37 -38 12 47 M750 173l44 20-44 20 M1214 387l34 40-48 -10 M1033 735l-43 36 4-47"/>'));
    for(const [i,k] of ring.entries()){
      const hole=add(box(q.sequence.includes(k)?'':WaterArt.tile(stage(k)),...coords[i],26,29,'cycle-cell pp-card'));
      hole.dataset.gap=k;if(k===q.answer)hole.classList.add('next');
    }
    cards(q.choices,stage,true,true);
    q.accept=async(k,copy,c)=>{
      const btn=el(k),dest=one('.next');
      await Boards.carry(btn.firstChild,dest,copy,null,c.lift);
      dest.innerHTML=WaterArt.tile(stage(k));dest.classList.remove('next');
      btn.disabled=true;btn.style.visibility='hidden';
      q.sequence.shift();q.choices=q.choices.filter(x=>x!==k);
      if(q.sequence.length&&c.active()){
        q.answer=q.sequence[0];q.right=[q.answer];q.tip=tip(q.answer);
        one('[data-gap="'+q.answer+'"]').classList.add('next');
        for(const key of q.choices){const b=el(key);b.disabled=false;b.classList.remove('is-off','is-hint');}
        return true;
      }
    };
  }
  function arrows(q,total=3,scene=false){
    const lake=q.place==='lakes',island=q.place==='palms';
    const x=lake?78:89,y=lake?77:82,down=lake?44:island?35:21;
    set(q.place,piece('cloud',down,11,27,18)+piece('Sun',lake?87:9,11,14,20));
    const lines=[[[x,y],[x,22]],[[x-4,15],[down+13,11]],[[down,19],[down,island?52:lake?40:34]]];
    // Each name lies clear of all three arrows.
    const labels=[[lake?62:73,56],[lake?61:57,29],island?[18,40]:[23,52]];
    lines.slice(0,total).forEach(([[a,b],[u,v]],i)=>{
      const active=Water.terms[i]===q.answer;
      const angle=Math.atan2((v-b)*10.24,(u-a)*15.36)*180/Math.PI;
      const end=u*15.36+' '+v*10.24;
      add(Earth.svg('<g class="science-arrow '+(!scene&&active?'chosen':'')+'"><path d="M'+a*15.36+' '+b*10.24+' L'+end+'"/><path transform="translate('+end+') rotate('+angle+')" d="M-46 -33L0 0 -46 33"/></g>'));
      if(scene||active)add(tag(scene?Water.terms[i]:'',...labels[i])).classList.toggle('blank',!scene);
    });
    if(scene)return;
    q.accept=async(k,copy,c)=>fill(k,copy,c.lift);
  }
  async function fill(k,copy,lift,hand){
    const goal=one('.blank');
    await Boards.carry(el(k).firstChild,goal,copy,hand,lift);
    goal.textContent=k;goal.classList.remove('blank');
  }
  function draw(q){
    set(q.place);
    if(q.id==='s39-falls')return Experiments.draw(q);
    if(q.kind==='label')return arrows(q);
    if(q.kind==='pick')return next(q);
    if(q.kind==='order')return order(q);
    if(q.stage===38)add(Earth.svg('<path class="path" d="M1280 904Q1490 125 1240 113L345 113L340 540 451 630 1270 905Z"/>')+drop(83,88));
  }
  return {vary,draw,arrows,fill,stage,drop,air,river,journey,film,trip,location,follow,run};
})();
