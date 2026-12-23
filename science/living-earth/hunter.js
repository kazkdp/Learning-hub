(() => {
  const { desk,answers,el,ask }=Field;
  const { img }=Earth;
  function start() {
    Rocks.digger();
    return {game:true,play,line:'Dig down to the rock.',depth:0};
  }
  function brush(q) {
    q.line='Brush off the mud.';
    ask(q);
    Boards.lay('excavate','<div class="slab">'+img('split')+Array.from({length:6},(_,j)=>
      `<button class="patch" style="left:${25+j%3*25}%;top:${j<3?43:67}%" data-key="mud${j}" aria-label="mud">${img('mud')}</button>`).join('')+'</div>');
    const slab=desk.firstChild;
    let used=false;
    slab.onpointerdown=()=>{used=false;};
    slab.onpointermove=e=>{
      if (used || !e.buttons || !e.target.closest('.patch')) return;
      used=true;
      e.target.closest('.patch').click();
    };
    slab.addEventListener('click',e=>{if (used && e.isTrusted) e.stopPropagation();},true);
  }
  const names=['nw','ne','sw','se'];
  const fragment=k=>'<span class="fragment '+k+'">'+img('fossil')+'</span>';
  function puzzle(q) {
    q.line='Fit the fossil together.';
    ask(q);
    desk.innerHTML='<div class="jigsaw">'+img('fossil')+names.map(k=>'<div class="socket '+k+'"></div>').join('')+'</div>';
    Field.tray(['se','nw','sw','ne'],fragment);
    q.drop=(btn,copy,e,choose)=>{
      const k=btn.dataset.key, r=desk.querySelector('.socket.'+k).getBoundingClientRect();
      if (e.clientX>=r.left-17 && e.clientX<=r.right+17 && e.clientY>=r.top-17 && e.clientY<=r.bottom+17) choose(k,copy);
      else Boards.back(copy,btn.firstChild);
    };
  }
  async function play(item,key,copy,c) {
    const {q}=item;
    item.busy=true;
    if (key==='spade') {
      await Rocks.dig(++q.depth);
      if (!c.active()) return;
      if (q.depth===2) {
        await c.wait(650);
        if (!c.active()) return;
        brush(q);
        await c.say(q.line);
      }
    } else if (key.startsWith('mud')) {
      el(key).remove();
      Skies.paperSound();
      if (!desk.querySelector('.patch')) {
        await c.wait(1050);
        if (!c.active()) return;
        puzzle(q);
        await c.say(q.line);
      }
    } else {
      const target=desk.querySelector('.socket.'+key);
      await Boards.carry(el(key).firstChild,target,copy,null,c.lift);
      if (!c.active()) return;
      target.innerHTML=fragment(key);
      el(key).hidden=true;
      if (!desk.querySelector('.socket:empty')) {
        const shell=desk.querySelector('.jigsaw');
        shell.classList.add('complete');
        shell.innerHTML=img('fossil');
        await c.wait(1500);
        if (c.active()) c.end('You found a fossil! It is millions of years old.');
        return;
      }
    }
    item.busy=false;
  }
  Field.games.push({id:'hunter',name:'Fossil hunter',stage:30,icon:'fossil',start});
})();
