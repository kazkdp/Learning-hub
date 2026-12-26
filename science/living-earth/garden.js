// One garden behind the house. Never score an introduction or expose a
// garden as a distractor before its season and main clue have been taught.
const Garden=(()=>{
  const $=id=>document.getElementById(id);
  const clues={spring:'daffodils',summer:'pool',autumn:'conkers',winter:'frost'};
  const things={spring:['daffodils'],summer:['pool','sunhat'],autumn:['conkers','fallen'],winter:['gloves','woolly']};
  const lines={
    sunhat:'A sun hat is for warm days.',pool:'A paddling pool is for warm days.',
    woolly:'A woolly hat is for cold days.',gloves:'Gloves are for cold days.',
    daffodils:'Daffodils grow in spring.',conkers:'Conkers fall in autumn.',
    fallen:'Leaves fall in autumn.',frost:'Frost is ice on cold grass.'
  };
  const tips={spring:'I can see daffodils.',summer:'I can see a paddling pool.',autumn:'I can see conkers.',winter:'I can see frost.'};
  const next={summer:'Next come the warmest days.',autumn:'Next, conkers fall.',winter:'Next come the coldest days.',spring:'Next, daffodils grow.'};
  const met=new Set();
  function load(keys) {
    met.clear();
    if(Array.isArray(keys)) for(const k of keys) if(lines[k]||clues[k]) met.add(k);
  }
  const save=()=>[...met];
  function record(...keys){
    for(const k of keys) met.add(k);
    window.livingEarthGame.ladder.save();
  }
  function card(name,night=false,fix=null){
    const pieces=things[name].map((k,i)=>{
      const key=fix&&!i?fix.wrong:k;
      return '<i class="garden-item '+k+'" data-thing="'+key+'">'+Earth.img(key)+'</i>';
    }).join('');
    return '<span class="garden"><img class="land" alt="" src="'+Earth.art('garden-'+name)+'">'+pieces+
      (night?'<i class="night"></i>':'')+'</span>';
  }
  const needed=q=>q.stage===9?Lessons.year:q.kind==='pick'?q.choices:[q.season||q.answer];
  function plan(q,counts,history){
    const n=q.stage,k=q.answer,odd=(counts[q.id]||0)%2===0;
    if(n===6) q.garden=q.id.includes('garden')||['s6-cold','s6-warm'].includes(q.id)||q.kind==='word'&&odd;
    if(n===8) q.garden=!q.piece && q.step>0 && odd;
    if(n===9) q.garden=q.step>0&&odd;
    if(n===10) q.garden=q.kind==='pick'||odd;
    if(n===11) q.garden=q.kind==='pick'&&!q.predict&&q.step<2;
    if(n===12) q.garden=q.id.endsWith('-garden');
    q.meet=[];
    if(q.garden){
      const names=needed(q);
      const main=q.season||k;
      const unseen=[...new Set([main,...names])].filter(x=>!met.has(x));
      q.meet=unseen.slice(0,2);
      if(unseen.length>2){
        if(n===10) q.choices=q.choices.filter(x=>met.has(x)||q.meet.includes(x));
        else q.garden=false;
      }
      if(q.garden && n===12){
        for(const x of [q.wrong,...things[q.season]])
          if(!met.has(x)&&!q.meet.some(s=>clues[s]===x)&&q.meet.length<2) q.meet.push(x);
      }
    }
    if(q.piece&&lines[q.piece]&&!met.has(q.piece)) q.meet.push(q.piece);
    if(q.garden && (n===8||n===6&&q.kind==='word')){
      if(q.kind==='pick') q.line='Tap '+k+'.';
      q.tip=tips[k];
    }
    if(n===9&&q.garden) q.tip=next[k];
    if(q.meet.length||q.predict||q.garden&&['word','find'].includes(q.kind)) q.place='hill';
    if(q.garden&&q.kind==='find') q.targets=q.choices;
  }
  function origin(node){
    const [x,y]=Motion.project(605,760,1.14);
    node.style.transformOrigin=x/15.36+'% '+y/10.24+'%';
  }
  function close(){
    const node=$('desk').querySelector(':scope > .garden');
    if(!node||Paper.still())return;
    node.inert=true;
    Object.assign(node.style,{position:'absolute',inset:0,zIndex:5,pointerEvents:'none'});
    $('frame').append(node);
    Seasons.animate(node,[{transform:'none'},{transform:'scale(.04)'}],600).then(()=>node.remove());
  }
  async function introduce(keys,say,live){
    const desk=$('desk');
    for(const key of keys){
      if(!live()||met.has(key)) continue;
      const clue=clues[key];
      $('ask').hidden=false;
      const line=clue?'This is the garden in '+key+'.':lines[key];
      $('line').textContent=line;
      desk.innerHTML=clue?card(key):'<div class="meet-piece">'+(key==='frost'?card('winter'):Earth.img(key))+'</div>';
      const node=desk.firstChild;
      if(clue)origin(node);
      const frames=clue?[{transform:'scale(.04)'},{transform:'none'}]:[{translate:'0 60%',opacity:0},{translate:'0 0',opacity:1}];
      await Promise.all([say(line,2800),Seasons.animate(node,frames,1100)]);
      if(!live())return;
      if(clue&&!met.has(clue)){
        $('line').textContent=lines[clue];
        const focus=node.querySelector('[data-thing="'+clue+'"]');
        await Promise.all([say(lines[clue],2800),Seasons.animate(focus,[{scale:1},{scale:1.12},{scale:1}],1600)]);
        if(!live())return;
      }
      record(key,...(clue?[clue]:[]));
      await Seasons.animate(node,clue?frames.slice().reverse():[{opacity:1},{opacity:0}],650);
      node.remove();
    }
    if(live()) $('line').textContent='';
  }
  async function draw(q){
    const desk=$('desk');
    if(q.piece && q.kind==='word') Boards.lay('single-clue','<div class="meet-piece">'+Earth.img(q.piece)+'</div>');
    if(!q.garden||!['word','find'].includes(q.kind)) return;
    const name=q.season||q.answer;
    desk.insertAdjacentHTML('afterbegin',card(name,false,q.stage===12?q:null));
    const garden=desk.firstChild;
    await Promise.all([...garden.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));
    if(!garden.isConnected)return;
    origin(garden);
    const opening=Seasons.animate(garden,[{transform:'scale(.05)'},{transform:'none'}],720);
    if(q.stage!==12)return opening;
    const positions={fence:[48,59,50,13],step:[9,86,18,8]};
    for(const key of q.choices){
      const hit=document.createElement('button');
      hit.className='hit garden-hit';hit.dataset.key=key;
      hit.setAttribute('aria-label',key);
      if(positions[key]){
        const [x,y,w,h]=positions[key];
        Object.assign(hit.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
        garden.append(hit);
      }else garden.querySelector('[data-thing="'+key+'"]').append(hit);
    }
    return opening;
  }
  function take(q){
    const target=$('desk').querySelector('[data-thing="'+q.wrong+'"]');
    $('desk').querySelectorAll('.garden-hit').forEach(e=>e.remove());
    target.firstChild.style.visibility='hidden';
    target.classList.add('vacant');
  }
  const vacancy=()=>$('desk').querySelector('.vacant');
  async function replace(key,copy,lift){
    const target=vacancy();
    await Boards.carry(Boards.button(key).firstChild,target,copy,null,lift);
    target.innerHTML=Earth.img(key);
    target.classList.remove('vacant');
  }
  return {card,plan,draw,close,load,save,record,introduce,next,take,replace,vacancy};
})();
