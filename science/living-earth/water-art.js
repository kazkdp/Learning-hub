// Scenery and pieces share percentage coordinates so miniature cards
// can show the same experiment as the full desk.
const WaterArt=(()=>{
  const {desk,answers}=Field,{img,art}=Earth;
  const pos=(x,y,w,h)=>'left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';
  const box=(html,x,y,w,h,cls='')=>'<span class="wa '+cls+'" style="'+pos(x,y,w,h)+'">'+html+'</span>';
  const piece=(k,x=50,y=50,w=80,h=80,cls='')=>box(k==='Sun'?Earth.disc:img(k).replace('pp-piece '+k,'pp-piece study-'+k),x,y,w,h,'cut '+cls);
  const tag=(word,x=50,y=15)=>'<span class="wa wt pp-card" style="left:'+x+'%;top:'+y+'%">'+word+'</span>';
  const bg=(k,cls='')=>'<img class="land '+cls+'" src="'+art(k)+'" alt="">';
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  function dots(x=50,y=42,w=65,h=60,cls=''){
    return box(repeat(13,i=>'<i style="left:'+(i*37%92)+'%;top:'+(i*23%75+15)+'%;animation-delay:-'+i*.72+'s"></i>'),x,y,w,h,'vapour '+cls);
  }
  function beads(x,y,w,h,cls=''){
    return box(repeat(12,i=>'<i style="left:'+(i*47%89)+'%;top:'+(i*17%85)+'%;animation-delay:'+i*.13+'s"></i>'),x,y,w,h,'dew '+cls);
  }
  function falls(k){
    return piece('cloud',50,23,78,46)+repeat(6,i=>piece(k==='hail'?'hail':k==='snow'||(k==='sleet'&&i%2)?'flake':'drop',
      15+14*i,i%2?81:59,k==='hail'?21:14,22,'fall f'+i));
  }
  function path(){
    return bg('world','yard')+Earth.svg('<path fill="#b7b6a9" stroke="#837c6d" stroke-width="10" d="M-12 550L1545 550V1040H-12Z"/>'+
      '<path stroke="#817e72" stroke-width="9" fill="none" d="M0 710H1536M0 960H1536M220 550L116 710M607 550L590 710M989 550L1030 710M1350 550L1430 710M318 710L242 960M1180 710L1255 960M757 960V1024"/>').replace('<svg','<svg preserveAspectRatio="xMidYMid slice"');
  }
  const surface=k=>k==='path'?path():k==='coast'?bg('world','blue-sea'):bg(k);
  const base=k=>'<span class="wb">'+surface(k)+'</span>';
  function set(k,html=''){
    desk.className='water-work';
    desk.innerHTML=base(k)+html;
    return desk.firstChild;
  }
  function thermo(n){
    return '<svg class="therm" viewBox="0 0 105 230"><rect x="2" y="2" width="101" height="226" rx="18" fill="#fff7df" stroke="#ab8d66" stroke-width="4"/>'+
      '<path stroke="#cbc5b6" stroke-width="14" d="M30 190V18"/><circle cx="30" cy="196" r="17" fill="#c23828"/>'+
      '<path class="red" stroke="#c23828" stroke-width="13" d="M30 195V'+(163-n*4.4)+'"/>'+
      repeat(4,i=>'<path stroke="#414440" stroke-width="3" d="M39 '+(163-44*i)+'h11"/><text font-size="30" font-weight="600" x="54" y="'+(172-i*44)+'">'+i*10+'</text>')+'</svg>';
  }
  const time=()=>box('<i></i>',50,94,52,4,'elapsed');
  const prints=()=>Earth.svg(repeat(4,i=>'<g fill="#387698" transform="translate('+(300+i*310)+' '+(i%2?866:750)+') rotate(57)"><ellipse rx="46" ry="90"/><ellipse cy="115" rx="39" ry="31"/></g>'));
  function dry(k,sun=true,air=false,shadow=false){
    const sea=k==='sea',line=k==='washing';
    return (sea?bg('world','blue-sea'):path())+
      (sun?piece('Sun',78,18,30,33):(shadow?'':piece('cloud',68,18,56,34))+box('',50,50,100,100,'shade'))+
      (line?piece('washing',50,67,90,57):k==='prints'?prints():sea?'':piece('water',50,80,74,24,'pool-water'))+
      (air?dots(50,43,72,54):'');
  }
  function dew(k){
    if(k==='cloud')return dots(50,50,62,60)+piece('cloud',50,49,89,77,'growing')+beads(49,50,58,35);
    return piece('wet-'+k,50,51,86,86)+beads(50,54,k==='window'?63:31,46,'forming');
  }
  function picture(k,liquid=false){
    if(liquid)return piece(k,36,37,57,61,'tipping')+box('',75,72,5,40,'pour '+k);
    if(['rain','snow','hail','sleet'].includes(k))return falls(k);
    if(['ball','balloon'].includes(k))return piece(k,50,57,64,72)+dots(50,49,50,49,'escaping');
    // The puddle has gone, so no liquid water is left in a picture of vapour.
    if(k==='drying')return path()+piece('Sun',78,18,30,33)+box('',50,80,60,20,'pencil-pool')+dots(50,43,72,54);
    if(['washing-air','sea-air'].includes(k))return dry(k.split('-')[0],true,true);
    if(k==='puddle')return dry(k);
    if(k==='river')return bg('world','river-cut');
    if(k==='sea')return bg('world','blue-sea');
    if(k==='washing')return dry(k,true,true);
    if(['0','20','30'].includes(k))return piece('cup',32,61,55,60)+box('',32,40,59,8,'lid')+box(thermo(+k),78,50,40,93);
    return piece(k,50,50,88,88);
  }
  const tile=html=>'<span class="water-tile">'+html+'</span>';
  function cards(keys,render,side=false,loose=false){
    const group='<div class="w-cards n'+keys.length+'">'+keys.map(k=>'<button class="pp-card'+(loose?' loose':'')+'" aria-label="'+k+'" data-key="'+k+'">'+tile(render(k))+'</button>').join('')+'</div>';
    if(side){answers.className='water-options';answers.innerHTML=group;}
    else desk.insertAdjacentHTML('beforeend',group);
  }
  function large(html,loose=false){
    desk.insertAdjacentHTML('beforeend','<div class="big-study '+(loose?'loose':'')+'">'+tile(html)+'</div>');
  }
  function add(html,el=desk){
    el.insertAdjacentHTML('beforeend',html);return el.lastElementChild;
  }
  const one=s=>desk.querySelector(s);
  const tween=Seasons.animate;
  async function swap(el,k,ms=1000){
    const next=new Image();next.src=art(k);
    await next.decode().catch(()=>{});
    if(!el?.isConnected)return;
    const old=el.querySelector('img');
    next.alt='';next.className=old.className;
    el.append(next);
    await tween(next,[{opacity:0},{opacity:1}],ms);
    old.remove();
  }
  return {pos,box,piece,tag,bg,dots,beads,falls,path,base,surface,set,thermo,time,dry,dew,picture,tile,cards,large,one,add,tween,swap,repeat};
})();
