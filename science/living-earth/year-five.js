// The lesson desk is 150 × 100, including its nested picture cards.
const YearFive=(()=>{
  const {desk,answers,$,el}=Field;
  const {box,bg,piece,one,add,tween,repeat}=WaterArt;
  const put=(html,x,y,w,h,cls='')=>box(html,x/1.5,y,w/1.5,h,cls);
  const pic=(name,x,y,w,h=w,cls='')=>piece(name,x/1.5,y,w/1.5,h,cls);
  const tag=(word,x,y)=>WaterArt.tag(word,x/1.5,y);
  const svg=html=>'<svg viewBox="0 0 150 100" class="trace" preserveAspectRatio="none">'+html+'</svg>';
  const button=(key,x,y,w,h=w,cls='')=>'<button class="hit y-hit '+cls+'" aria-label="'+key+
    '" data-key="'+key+'" style="'+WaterArt.pos(x/1.5,y,w/1.5,h)+'"></button>';
  const sheet=(html,cls='')=>'<div class="y-sheet '+cls+'">'+html+'</div>';
  function set(html,cls=''){
    desk.className='water-work y-work';
    desk.innerHTML=sheet(html,cls);
    return desk.firstChild;
  }
  // Retain the last opaque sheet until all new art is decoded.
  async function melt(html,cls='',ms=490){
    const old=desk.firstElementChild;
    if(!old)return set(html,cls);
    const next=add(sheet(html,cls));
    next.style.visibility='hidden';
    await Worlds.loadArt(next.querySelectorAll('img'));
    if(!next.isConnected)return;
    next.style.visibility='';
    await next.animate({opacity:[0,1]},ms).finished.catch(()=>{});
    old.remove();
    return next;
  }
  function run(node,ms,paint,stills=1){
    const epoch=Motion.epoch;
    return new Promise(resolve=>{
      let start,shown=0;
      function frame(now){
        if(!node?.isConnected||Motion.epoch!==epoch)return resolve();
        start??=now;
        const t=Math.min(1,(now-start)/ms);
        if(!Paper.still())paint(t);
        else if(shown<stills&&t*stills>=shown){
          const old=node.cloneNode(true);
          old.inert=true;node.after(old);
          paint(++shown/stills);
          old.animate({opacity:[1,0]},300).finished.then(()=>old.remove());
        }
        if(t<1)requestAnimationFrame(frame);else resolve();
      }
      requestAnimationFrame(frame);
    });
  }
  const glow=node=>node?.animate({filter:['brightness(1)','brightness(1.45) drop-shadow(0 0 6px #ffc942)','brightness(1)']},1100).finished;
  function choose(pool,h,counts,shuffle){
    if(pool.length===1||pool[0].example||pool[0].fixed)return pool[0];
    const {stage,step}=pool[0],last=h.at(-1);
    const makes=h.slice(-2).filter(t=>t.id.startsWith('s'+stage+'-')&&t.kind==='make');
    if(makes.length===2){
      const alternate=step&&(counts['s44-alternate']||0)%2;
      if(stage===44&&step)counts['s44-alternate']=(counts['s44-alternate']||0)+1;
      const follow={43:'which',44:alternate?'seems':'really',45:'long'};
      return pool.find(t=>t.id==='s'+stage+'-'+follow[stage]);
    }
    const rank=t=>(counts[t.id]||0)+(t.id===last?.id?1000:0)+(t.answer===last?.answer&&h.at(-2)?.answer===t.answer?10:0);
    return shuffle(pool).sort((a,b)=>rank(a)-rank(b))[0];
  }
  function cycle(q,counts,key,n){
    const i=counts[key]||0;
    if(!q.example)counts[key]=i+1;
    return i%n;
  }
  function variant(q,answer,others,tip,yes,line=q.line){
    Object.assign(q,{answer,others,tip,yes:'Yes! '+yes,line});
  }
  function cards(q,render,side=false,loose=false){
    WaterArt.cards(q.choices,k=>sheet(render(k),'y-mini'),side,loose);
    (side?answers:desk).querySelector('.w-cards').classList.add('y-cards');
  }
  function order(q,render,finish){
    const slots=q.sequence.map((k,i,a)=>put('',75+(i-(a.length-1)/2)*48,50,44,32,'y-slot'+(i?'':' next')));
    set(slots.join(''));
    cards(q,render,true,true);
    q.accept=async(key,copy,c)=>{
      const slot=one('.next'),src=el(key);
      copy||=c.lift(src.firstChild);
      src.style.visibility='hidden';
      await Paper.glide(copy,slot,{scale:slot.offsetWidth/copy.offsetWidth});
      copy.remove();
      if(!c.active())return;
      slot.innerHTML=sheet(render(key),'y-mini');
      slot.classList.remove('next');
      q.sequence.shift();
      q.choices=q.choices.filter(k=>k!==key);
      if(!q.sequence.length){await finish?.();return;}
      slot.nextSibling.classList.add('next');
      q.answer=q.sequence[0];q.right=[q.answer];
      for(const k of q.choices){el(k).disabled=false;el(k).classList.remove('is-off','is-hint');}
      return true;
    };
  }
  function sort(q,html,cls=''){
    const source=html instanceof Element?html:null;
    set(put(source?'':sheet(html,cls),75,50,115,77,'loose y-sort'));
    if(source)one('.y-sort').append(source);
    answers.className='bins';
    answers.innerHTML=q.choices.map(k=>'<button class="pp-tray" data-key="'+k+'"><span class="pp-card">'+k+'</span><span class="slot"></span></button>').join('');
    q.reject=async(k,copy)=>{if(copy)await Boards.back(copy,one('.y-sort').firstChild);};
    q.accept=async(k,copy,c)=>{
      const src=one('.y-sort'),slot=el(k).lastChild;
      copy||=c.lift(src.firstChild);
      src.style.visibility='hidden';
      await Paper.glide(copy,slot,{scale:Math.min(slot.offsetWidth/copy.offsetWidth,slot.offsetHeight/copy.offsetHeight)});
      copy.remove();slot.innerHTML=src.innerHTML;
    };
  }
  function replay(q,action){
    let playing;
    q.replay=()=>playing||=Promise.resolve(action()).finally(()=>playing=null);
    q.ready=q.replay;
  }
  // Shared Watch me and practice paths. Coordinates for Hands are 1536 × 1024.
  const point=([x,y])=>[x*10.24,y*10.24];
  const hands={},lines={},practice={};
  function teach(n,ids,line,after,prepare){
    const key='lesson'+n;
    hands[key]=prepare;lines[key]=[line,after];
    practice[n]=q=>ids.includes(q.id.split('-')[1])&&key;
  }
  const assets={};
  function preload(stage){
    for(const name of (assets[stage]||'').split(' '))if(name)new Image().src=Earth.art(name);
  }
  return {put,pic,tag,bg,button,svg,sheet,set,melt,run,glow,choose,cycle,variant,cards,order,sort,replay,point,
    teach,hands,lines,practice,assets,preload,one,add,tween,repeat,desk,answers,$,el};
})();
