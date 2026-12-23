// One continuous landscape. The lake and summit keep the drop until warmed.
(()=>{
  const {el,ask,spot}=Field;
  const {add,one,piece,box,tween,repeat}=WaterArt;
  const sites={mountain:[29,49],lake:[11,69],summit:[18,27]};
  function start(){
    const q={game:true,begin,play,drop,dispose:()=>clearTimeout(timer)};
    let timer,round=0,step,used=[],count=0,x=83,y=90;
    Cycle.film();
    const film=one('.water-film'),hero=one('.hero-drop');
    const group=add('<div class="water-film adventure"></div>',film);
    function button(key,k,a,b,w,h){
      return '<button class="wa loose" style="'+WaterArt.pos(a,b,w,h)+'" aria-label="'+key+'" data-key="'+key+'"><span>'+
        (k==='dot'?Cycle.air(50,50).replace('width:6%;height:9%','width:65%;height:65%'):piece(k,50,50,100,100))+'</span></button>';
    }
    function setStep(k,line,html){
      step=k;q.line=line;group.innerHTML=html;
    }
    function warm(line){
      setStep('warm',line,button('warm','Sun',72,67,20,30)+box('',72,18,18,27,'sky-hole'));
    }
    warm('The drop is in the sea. Warm it.');
    function begin(item,c){
      clearTimeout(timer);
      timer=setTimeout(()=>{
        if(!c.active()||item.busy)return;
        if(!Field.$('panel').open&&!document.hidden){
          c.say(q.line);
          const b=group.querySelector('.loose:not([disabled])');
          if(b)tween(b,[{scale:1},{scale:1.18},{scale:1}],900);
        }
        begin(item,c);
      },12000);
    }
    function drop(btn,copy,e,choose){
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.ring');
      if(step==='rain'&&!target)return Boards.back(copy,btn.firstChild);
      choose(target?.dataset.key||btn.dataset.key,copy);
    }
    async function go(route,duration){
      await Cycle.run(Cycle.trip([[x,y],...route],1.06),duration);
      [x,y]=route.at(-1);
    }
    async function play(item,k,copy,c){
      copy?.remove();
      if(!el(k)||el(k).disabled||k==='cloud')return;
      item.busy=true;
      clearTimeout(timer);
      const move=async(btn,a,b)=>{await tween(btn,[{left:btn.style.left,top:btn.style.top},{left:a+'%',top:b+'%'}],720);
        btn.style.left=a+'%';btn.style.top=b+'%';};
      if(step==='warm'){
        await move(el(k),72,18);
        if(!c.active())return;
        if(y===27){
          hero.innerHTML=Earth.img('drop');
          await go([[23,49],...Cycle.river],3400);
        }else{
          hero.classList.add('in-air');
          await go([[x,47]],1200);
          hero.hidden=true;hero.style.visibility='hidden';
          setStep('rise','It is cold up high. Make a cloud.',button('rise','dot',x,y,13,19)+box('',56,16,18,24,'sky-hole'));
        }
      }else if(step==='rise'){
        await move(el(k),56,16);
        if(!c.active())return;
        hero.hidden=false;hero.style.visibility='';
        hero.classList.remove('in-air');
        hero.style.left='56%';hero.style.top='16%';x=56;y=16;
        group.replaceChildren();
        const cloud=add(piece('cloud',56,16,34,28),group);
        await tween(cloud,[{scale:.1},{scale:1}],900);
        count=0;
        setStep('fill','Fill the cloud.',piece('cloud',56,16,34,28)+repeat(5,i=>button('drop'+i,'drop',14+i*18,48+i%2*20,14,19)));
      }else if(step==='fill'){
        const b=el(k);b.disabled=true;
        await move(b,56,16);if(!c.active())return;b.remove();
        group.firstChild.style.filter='brightness('+(1-++count*.09)+')';
        group.firstChild.style.top=16+count+'%';
        if(count<5){item.busy=false;begin(item,c);return;}
        const order=Object.keys(sites).sort((a,b)=>used.includes(a)-used.includes(b));
        setStep('rain','Where will it rain?',button('cloud','storm',56,21,34,28)+order.map(s=>spot(s,sites[s],'hit ring'+(used.includes(s)?' visited':''))).join(''));
      }else{
        if(!sites[k]){item.busy=false;return;}
        used.push(k);round++;
        const [a,b]=sites[k],snow=k==='summit';
        const cloud=el('cloud');
        group.replaceChildren(cloud);
        await Promise.all([move(cloud,a,Math.max(10,b-30)),move(hero,a,Math.max(10,b-30))]);
        if(!c.active())return;
        hero.style.left=a+'%';hero.style.top=cloud.style.top;x=a;y=parseFloat(cloud.style.top);
        if(snow)hero.innerHTML=Earth.img('flake');
        for(let i=0;i<7;i++){
          const bit=add(piece(snow?'flake':'drop',a+i*2-6,y,4,6),group);
          tween(bit,[{top:y+'%'},{top:b+'%',opacity:0}],730+i*78);
        }
        await go([[a,b]],1100);
        if(!c.active())return;
        group.replaceChildren();
        if(k==='mountain')await go(Cycle.river,3100);
        else warm(snow?'The snow waits. Warm it.':'Warm it.');
      }
      if(!c.active())return;
      if(y===90||step==='rise'&&round===2){
        if(round===2)return c.end('The drop goes round again. Well done.');
        warm('The drop is in the sea. Warm it.');
      }
      ask(q);item.busy=false;c.say(q.line);begin(item,c);
    }
    return q;
  }
  Field.games.push({stage:39,id:'adventure',icon:'drop',name:"The drop's adventure",start});
})();
