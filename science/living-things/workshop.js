// Movable pieces live in the same coordinate system as their paper outlines.
const Workshop = (() => {
  'use strict';
  const pic = FieldArt.picture;
  const many = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
  const svg = body => `<svg viewBox="0 0 600 400" aria-hidden="true">${body}</svg>`;
  const line = (path,stroke,width) => `<path d="${path}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cut = (path,fill) => `<path d="${path}" fill="${fill}" stroke="#fff2ce" stroke-width="2"/>`;
  const mat = (body,cls='') => `<div class="work mat ${cls}">${body}</div>`;
  const pos = (x,y,w,h) => `left:${x-w/2}%;top:${y-h/2}%;width:${w}%;height:${h}%`;
  const piece = (body,box,cls='') => `<span class="wp ${cls}" style="${pos(...box)}">${body}</span>`;
  const button = (body,box,cls,part='',alt='') =>
    `<button ${part?'data-part="'+part+'"':'data-do'} class="wp ${cls}" style="${pos(...box)}" aria-label="${alt||part}">${body}</button>`;
  const face = (name,body) => `<span class="spec">${body}</span><strong>${name}</strong>`;
  const flowerHead = {
    daisy:[53,20,162],dandelion:[52,16,190],buttercup:[42,21,185],
    tulip:[50,19,165],sunflower:[53,29,130],rose:[65,29,130],
    tulip2:[50,22,165],sunflower2:[49,33,116],rose2:[44,24,135]
  };
  // The enlarged detail is taken from the same photograph as the specimen.
  function lens(id,position=flowerHead[id]||[50,50,205]) {
    const [x,y,w]=position;
    return `<span class="zoom"><img alt="" draggable="false" src="living-things/art/${id}.webp" style="width:${w}%;transform:translate(-${x}%,-${y}%)"></span>`;
  }
  function twig(id,fruit) {
    const stem=line('M35 360Q235 290 355 162L442 76M205 283L128 142M336 180L478 243','#865636',17);
    return `<span class="twig">${svg(stem)}${piece(pic(id),[78,21,43,41])}${piece(pic(id),[26,29,46,52],'turn-leaf')}${piece(pic(id),[81,67,38,44])}${fruit?piece(pic(fruit),[49,77,30,38]):''}</span>`;
  }
  function tree(id,winter=false) {
    const pine=id==='pine', bare=winter && ['oak','birch'].includes(id);
    const bark=id==='birch'?'#e4decc':'#885134';
    const branches='M298 356L300 84M299 260L215 205L182 143M300 225L387 176L415 104M298 183L246 128L227 74M300 150L340 89M220 209L145 203M382 178L458 171';
    const crown=pine?many(4,i=>`<path fill="${['#265f52','#37765f','#428660','#53916b'][i]}" stroke="#e2edca" stroke-width="3" d="M${104+26*i} ${306-i*57}L300 ${115-i*34}L${496-26*i} ${306-i*57}Q300 ${346-i*57} ${104+26*i} ${306-i*57}"/>`):
      [[180,175,98],[372,122,105],[425,200,72],[254,101,88],[296,177,116],[195,133,71],[380,204,78]].map(([x,y,r],i)=>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${(id==='holly'?['#306449','#36764c','#518252']:['#6d9638','#82ac42','#9cb94f'])[i%3]}" stroke="#fff8c8" stroke-width="2"/>`).join('');
    return svg(`<ellipse cx="300" cy="363" rx="165" ry="16" fill="${winter?'#f8fcff':'#91a962'}"/>`+
      line(branches,'#664b35',17)+line(branches,bark,13)+line('M299 355L300 236',bark,29)+
      (bare?'':`<g class="canopy">${crown}</g>`)+
      (id==='birch'?line('M287 299h12m-9 37h15m-9 -65h15','#48382e',5):''));
  }
  function calendar(id,winter) {
    return face(winter?'January':'July',tree(id,winter));
  }
  const rootPath='M300 246Q327 295 288 373M309 274L226 309L180 359M309 291L380 316L413 366M224 309L202 304L165 318M301 329L264 340L245 357M382 317L420 309L451 339';
  const roots=()=>svg('<g transform="translate(-180 -290) scale(1.6)">'+line(rootPath,'#855e39',9)+'</g>');
  const stemPath='M300 244Q280 175 294 108';
  function plant(id,part='',controls=[]) {
    const woody=['apple','cherry'].includes(id), underground=['bean','sunflower','poppy'].includes(id);
    const trunk=woody?'trunk':'stem', left=id==='cherry'||id==='sunflower';
    const stem=underground?stemPath:'M301 373Q277 207 298 181';
    const flower=piece(svg(id==='sunflower'?many(16,i=>`<ellipse transform="rotate(${22.5*i} 300 200)" cx="300" cy="83" rx="30" ry="78" fill="#efae1c" stroke="#fae282" stroke-width="4"/>`)+'<circle cx="300" cy="200" r="106" fill="#753f20"/>':
      many(id==='poppy'?4:5,i=>`<ellipse transform="rotate(${i*(id==='poppy'?90:72)} 300 201)" cx="300" cy="109" rx="79" ry="108" fill="${id==='poppy'?'#df4733':woody?'#f8cad6':'#fff9eb'}" stroke="#cba592" stroke-width="4"/>`)+
      '<circle cx="300" cy="201" r="55" fill="#e39d21"/>'),[left?25:75,underground?20:30,34,38],'petals');
    const leafArt=svg(cut('M108 327Q36 -10 517 55Q500 385 108 327Z','#5d993f')+
      line('M108 327L474 90M212 254L207 145M281 212L412 218M351 167L351 99','#d8e79c',9));
    const leaf=piece(leafArt,[left?75:25,underground?21:30,40,39],left?'':'mirror');
    const positions={roots:[50,81,57,34],stem:[50,underground?43:73,24,33],trunk:[50,73,24,38],flower:[left?25:75,underground?20:30,32,37],leaf:[left?75:25,underground?21:30,32,37]};
    const arms=underground?'M294 137L160 96M296 109L435 92':'M297 219Q244 202 154 129M298 181L451 116';
    const selected=part==='roots'?rootPath:part===trunk?stem:'';
    const drawing=svg((underground?cut('M0 241H600V400H0Z','#955d40')+line(rootPath,'#ffdfa3',8):cut('M0 356Q298 331 600 362V400H0Z','#8ab263'))+
      line(arms,woody?'#925832':'#558342',woody?20:10)+line(stem,woody?'#835030':'#477938',woody?42:17)+
      (selected?`<g class="trace">${line(selected,'#ffd050',8)}</g>`:''));
    return drawing+(id==='bean'?piece(leafArt,[75,21,40,39]):flower)+leaf+
      controls.map(k=>button('',positions[k],'mark',k)).join('')+
      (part?piece('',positions[part],'ringed'):'');
  }
  function fruit(id,part='',controls=[],empty=false) {
    const tomato=id==='tomato';
    const body=tomato?'<ellipse cx="300" cy="200" rx="196" ry="178" fill="#ed573a" stroke="#bd3925" stroke-width="15"/><ellipse cx="300" cy="200" rx="140" ry="129" fill="#ffa86c"/>':
      cut('M35 240Q202 -45 568 157Q416 404 35 240Z','#78a143');
    const seeds=tomato?many(7,i=>`<ellipse cx="${288+58*Math.cos(i*0.9)}" cy="${202+66*Math.sin(i*0.9)}" rx="13" ry="20" transform="rotate(${i*51} ${288+58*Math.cos(i*0.9)} ${202+66*Math.sin(i*0.9)})" fill="#fff3ac" stroke="#a5652a" stroke-width="3"/>`):
      many(4,i=>`<circle cx="${161+i*91}" cy="${207-i*9}" r="42" fill="#b6ce49" stroke="#fff8b3" stroke-width="4"/>`);
    const positions=tomato?{seeds:[48,50,31,51],skin:[78,50,16,42]}:{seeds:[48,49,53,26],pod:[83,42,16,27]};
    return svg(body+(empty?'':seeds))+controls.map(k=>button('',positions[k],'mark',k)).join('')+(part?piece('',positions[part],'ringed'):'');
  }
  function skin(id) {
    const smooth=id==='newt'||id==='frog';
    return svg('<circle cx="300" cy="200" r="185" stroke="#f9ddb0" stroke-width="16" fill="#b38654"/>'+
      (smooth?many(16,i=>`<circle cx="${302+Math.cos(i*4)*i*9}" cy="${210+Math.sin(i*4)*i*9}" r="${6+i%4}" fill="#62452e"/>`):
      many(5,i=>many(i===0||i===4?3:5,j=>`<ellipse cx="${(i===0||i===4?243:186)+j*57}" cy="${88+i*55}" rx="31" ry="40" fill="${['#705736','#946e48','#7b673b'][j%3]}" stroke="#e9c592" stroke-width="4"/>`))));
  }
  const milk = () => svg(cut('M300 24Q78 263 235 349Q311 402 381 339Q485 238 300 24Z','#fffdf7')+line('M240 235Q225 286 274 310','#bad9e9',17));
  const fin = () => svg(cut('M70 316Q216 83 331 41Q416 118 532 306Z','#d8853c')+many(7,i=>line(`M${118+i*58} 296L${311+i*6} ${72+16*i}`,'#ffd381',6)));
  function bind(stage) {
    // Pointer movement is optional. A release outside a target never scores.
    const board=stage.firstElementChild;
    for(const b of board.querySelectorAll('.mark')) {
      b.style.touchAction='none';
      b.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0||b.disabled) return;
        b.setPointerCapture(e.pointerId);
        const r=b.getBoundingClientRect();
        b.onpointermove=ev=>{
          if(ev.pointerId!==e.pointerId) return;
          const distance=Math.max(0,Math.min(100,(r.bottom-ev.clientY)*100/r.height));
          b.style.setProperty('--trace',distance+'%');
        };
        b.onlostpointercapture=()=>{ b.style.removeProperty('--trace');b.onpointermove=null; };
      };
    }
    for(const drag of board.querySelectorAll('.carry, [data-do].slide, .loose')) bindPiece(board,drag);
  }
  function bindPiece(board,drag) {
    const loose=drag.classList.contains('loose');
    let pointer;
    drag.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||drag.disabled) return;
      drag.setPointerCapture(e.pointerId);
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    function move(e) {
      if(!pointer||e.pointerId!==pointer.id) return;
      const x=e.clientX-pointer.x,y=e.clientY-pointer.y;
      if(!pointer.moved && Math.hypot(x,y)<8) return;
      pointer.moved=true;
      const rect=board.getBoundingClientRect();
      const amount=Math.min(1,Math.hypot(x,y)/(rect.width*.27));
      pointer.amount=amount;
      if(drag.classList.contains('slide')) {
        board.style.setProperty('--open',amount);
        return;
      }
      drag.style.translate=`${x}px ${y}px`;
      for(const b of board.querySelectorAll(loose?'.dock':'[data-part]')) {
        const r=b.getBoundingClientRect();
        b.classList.toggle('over',!b.disabled && e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);
      }
    }
    function stop(e) {
      if(!pointer||pointer.id!==e.pointerId) return;
      if(e.type==='pointerup') move(e);
      const b=board.querySelector('.over');
      b?.classList.remove('over');
      const {amount,moved}=pointer;
      pointer=null;
      drag.style.translate='';
      board.style.removeProperty('--open');
      if(!moved) return;
      const eat=event=>event.stopImmediatePropagation();
      drag.addEventListener('click',eat,{capture:true,once:true});
      setTimeout(()=>drag.removeEventListener('click',eat,true),0);
      if(e.type!=='pointerup') return;
      if(b) board.dataset.dragged='1';
      if(b && loose) drag.onclick();
      else if(b) b.click();
      else if(drag.matches('[data-do]')&&amount>.48) drag.onclick();
      delete board.dataset.dragged;
    }
    drag.onpointermove=move;
    drag.onpointercancel=drag.onlostpointercapture=drag.onpointerup=stop;
  }
  // Model the optional gesture on the actual question. This is visual only.
  async function model(hand,stage,answer) {
    const loose=answer.classList.contains('loose');
    const source=loose?answer:stage.querySelector('.carry');
    const dest=loose?stage.querySelector('.dock'):answer;
    if(!source||Feel.calm()) return hand.tap(answer);
    await hand.go(source,{low:.5});
    hand.hold(true);
    const box=source.getBoundingClientRect();
    source.style.zIndex=5;
    await hand.go(dest,{low:.5,ms:1000,move(x,y){
      source.style.translate=(x-box.x-box.width/2)+'px '+(y-box.y-box.height/2)+'px';
    }});
    hand.hold(false);
    await hand.wait(320);
  }
  // A single press moves the chosen piece to the same destination as a drag.
  // Keep the animation in the result board, so leaving the view cancels it.
  function assemble(stage,answer,html) {
    const board=stage.firstElementChild;
    const loose=answer.classList.contains('loose');
    const source=loose?answer:board.querySelector('.carry');
    const dest=loose?board.querySelector('.dock'):answer;
    if(!source||board.dataset.dragged||Feel.calm()||!source.animate) {
      stage.innerHTML=html;
      return;
    }
    const a=source.getBoundingClientRect(),b=dest.getBoundingClientRect();
    const rect=board.getBoundingClientRect();
    const flyer=document.createElement('span');
    flyer.className='wp flying';
    flyer.setAttribute('aria-hidden','true');
    flyer.innerHTML=source.innerHTML;
    Object.assign(flyer.style,{left:(a.x-rect.x)+'px',top:(a.y-rect.y)+'px',width:a.width+'px',height:a.height+'px'});
    stage.innerHTML=html;
    const result=stage.firstElementChild;
    result.classList.add('assembling');
    result.append(flyer);
    const dx=b.x-a.x+(b.width-a.width)/2,dy=b.y-a.y+(b.height-a.height)/2;
    const motion=flyer.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale(.74)',opacity:.9,offset:.78},
      {transform:'translate('+dx+'px,'+dy+'px) scale(.68)',opacity:0}],{duration:510,easing:'ease-out'});
    motion.onfinish=()=>{flyer.remove();result.classList.remove('assembling');};
  }
  return {model,assemble,roots,pic,mat,piece,button,face,lens,twig,tree,calendar,plant,fruit,skin,milk,fin,bind};
})();
