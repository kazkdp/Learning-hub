const Slope=(()=>{
  const {set,tag,pic,put,svg,bg,desk,one,add,cards,order,sort,run,tween,teach,repeat}=YearFive;
  // Midline follows the grass at the edge of the slice.
  const track=[[0,28],[16,27],[24,28],[28,31],[30,36],[32,43],[35,49],[40,54],[47,56],[58,56],[80,55],[110,55],[150,54]];
  const points={top:[11,27],steep:[32,42],flat:[88,55],end:[133,55]};
  const sand=(x,y,w=8,cls='')=>pic('sand',x,y,w,w,cls);
  const marks=(d,fast)=>'<path d="'+d+'" class="flow-line '+(fast?'fast':'slow')+'"/>';
  const water=svg('<path d="M-3 28 C15 27 25 25 28 32 C33 50 36 56 51 56 L154 54" stroke="#218cc3" stroke-width="12" fill="none"/>'+
    repeat(4,i=>marks('M0 '+(24+i*2.4)+' C25 '+(22+i*2.4)+' 28 '+(20+i*3)+' '+(32-i*.85)+' 33 Q'+(37-i*2)+' '+(52+i*2)+' 47 '+(52+i*2),true))+
    marks('M52 55 L150 53')+marks('M60 59 L148 57'));
  // On the small order cards the bits are drawn large enough to follow.
  function picture(q,k='',size=10){
    const group=(x,y)=>repeat(5,i=>sand(x+i*size*.3,y+(i%2)*size*.4,size));
    const grain=k==='loose'?group(14,33):k==='carried'?group(34,49):k==='dropped'?group(103,58):'';
    return Banks.flip(bg('slope')+water+grain,q);
  }
  function slice(q,spots=false){
    const root=set(picture(q));
    if(spots)Banks.spots(q,points);
    return root;
  }
  function roll(root,far=false){
    const layer=root.firstChild;
    const sand=far?pic('mud',75,50,7):pic('sand',75,50,9);
    const bits=add(put(sand,0,0,150,100,'moving-sand'),layer);
    const stone=far?add(pic('stone',20,29,9),layer):null;
    const rock=far?add(pic('boulder',9,25,16),layer):null;
    function paint(t){
      const pos=Cycle.location(track,.14+.8*(t<.55?t*1.26:.693+(t-.55)*.68));
      pos[1]+=Math.max(0,t-.72)*15;
      Orbit.move(bits,pos);
      if(far){
        Orbit.move(stone,Cycle.location(track,.12+Math.min(.48,t)));
        stone.style.rotate=Math.min(.48,t)*500+'deg';
        rock.style.translate=(-50+Math.min(.25,t)*36)+'% -50%';
      }
    }
    paint(0);
    return {paint,go:()=>run(root,3100,paint,3)};
  }
  function carry(q,demo){
    const root=slice(q);
    const p=q.flip?[94,16]:[56,16],dest=q.flip?[120,37]:[30,37];
    const node=add(sand(...p,18),root);
    return Banks.carry(node,p,dest,async()=>{node.remove();await roll(root).go();});
  }
  teach(48,['stop','fast','far','order'],'Put the sand in the river.','The water carries it. Then it drops it.',carry);
  function waves(){
    return bg('shore')+svg('<path d="M45 58 Q65 55 77 66 T105 69" stroke="#ebfffc" stroke-width="2" fill="none" class="lapping"/>')+
      repeat(4,i=>pic('stone',80+i*6,54+i*2,7,7,'cliff-stone'));
  }
  function moving(q){
    const i=q.study;
    if(i%2===0){
      sort(q,Freeze.shot(i/2,'ice'));
      const node=one('.mountain-rock');
      node.classList.add('frost-action');
    }else if(i===5)sort(q,waves());
    else sort(q,picture(q)+(i===1?Banks.flip(pic('stone',22,30,9,9,'rolling'),q):
      Banks.flip(repeat(4,j=>pic('sand',24+j*2,37+j*2,8,8,'bank-bits')),q)));
    Banks.time(one('.y-sort .y-sheet'));
  }
  function draw(q){
    if(q.kind==='word')return set('');
    if(q.kind==='sort')return moving(q);
    if(q.kind==='order')return order(q,k=>picture(q,k,20));
    if(q.kind==='pick'){
      set('');cards(q,k=>pic(k,75,50,k==='boulder'?108:k==='stone'?62:75,82));
    }else slice(q,true);
    if(q.id!=='s48-fast')q.accept=()=>roll(slice(q),q.kind==='pick').go();
  }
  async function scene(q,i,s){
    q.flip=false;
    if(i===1){
      const root=slice(q);Banks.time(desk);
      add(repeat(4,j=>pic('sand',24+j*2,37+j*2,7,7,'bank-bits')),root);
      if(!Paper.still())Banks.zoom(root,32,40,1.6);
    }
    if(i===2){
      const root=desk.firstChild;
      add(tag('erosion',62,23));
      q.grains=roll(root);q.small=add(pic('stone',18,29,7),root);
      await run(root,2500,t=>{
        q.grains.paint(t*.62);Orbit.move(q.small,Cycle.location(track,.1+.48*t));q.small.style.rotate=t*280+'deg';
      });
    }
    if(i===3){
      one('.wt')?.remove();one('.elapsed')?.remove();
      await run(desk.firstChild,3500,t=>{
        q.grains.paint(.62+.38*t);
        if(!Paper.still())Banks.zoom(desk.firstChild,32+74*t,40+t*15,1.6);
      });
    }
    if(i===4)await Hands.demo(s,'lesson48',q);
    if(i===5)await roll(slice(q),true).go();
    if(i===6){set(waves());Banks.time();}
    if(i===7)set(Banks.compare(Freeze.shot(0,'ice'),picture(q)+pic('stone',21,28,12,12,'rolling')));
    if(i===8){slice(q);await s.tap(add(put('',...points.flat,10,10,'y-ice-stop')));}
  }
  return {draw,scene};
})();
