(()=>{
  const {table,phases,polar,control}=Orbit;
  const {add,glow,button,desk,el}=YearFive;
  const jobs={
    night:'Make it night at our house.',morning:'Make the Sun come up.',
    day:'Make one day go by.',month:'Make four weeks go by.',
    year:'Make one year go by.',high:'Make it day at our house.'
  };
  const lines={day:'That was one day.',month:'That was about four weeks.',year:'That was one year.'};
  function start(){
    const keys=Object.keys(jobs);
    for(let i=keys.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [keys[i],keys[j]]=[keys[j],keys[i]];
    }
    let t,timer,tries=0;
    const q={game:true,stage:46,place:'space',begin,play,dispose:()=>clearTimeout(timer)};
    function deal(){
      q.answer=keys.pop();q.line=jobs[q.answer];
      const a=[180,0,90][keys.length%3];
      t=table('both',a,{game:true});
      const turning=['night','high','morning'].includes(q.answer);
      const start=turning&&q.answer!=='night'?180:0;
      t.paint(start);
      for(const k of ['year','month','day'])control(t,k,t.spots[k],15);
      control(t,turning?q.answer:'year',t.ep,13);
      if(turning){
        // The small arrow still gives a complete turn. Pulling the ball
        // or tapping the destination stops at the requested part of it.
        const end=polar(t.ep,5,a+phases[q.answer]);
        add(button(q.answer,...end,9,9,'turn-stop'),t.root);
      }
      Field.ask(q);
    }
    function begin(item,c){
      clearTimeout(timer);
      timer=setTimeout(()=>{
        if(!c.active()||item.busy)return;
        if(!document.hidden&&!Field.$('panel').open)c.say(q.line);
        begin(item,c);
      },12000);
    }
    async function play(item,key,copy,c){
      item.busy=true;clearTimeout(timer);
      copy?.remove();
      t.root.querySelectorAll('button').forEach(b=>b.hidden=true);
      await t.action(key);
      if(!c.active())return;
      if(key!==q.answer){
        await c.feedback(lines[key],1600);
        if(!c.active())return;
        t.root.querySelectorAll('button').forEach(b=>b.hidden=false);
        if(++tries>=2){
          const target=q.answer==='month'?t.moon:q.answer==='year'?t.root.querySelector('.annual'):
            q.answer==='day'?t.root.querySelector('.daily'):t.earth;
          glow(target);
        }
      }else if(keys.length){tries=0;deal();}
      else{
        const end='The Earth turns. The Moon goes round the Earth. The Earth goes round the Sun. You did it all. Well done.';
        Field.$('line').textContent=end;
        await Promise.all([c.say(end),t.action('all',8000)]);
        if(c.active())c.end('You did it all. Well done.');
        return;
      }
      Field.$('feedback').textContent='';
      item.busy=false;c.say(q.line);begin(item,c);
    }
    deal();return q;
  }
  Field.games.push({stage:46,id:'space-controller',name:'Space controller',icon:'earth-top',start});
})();
