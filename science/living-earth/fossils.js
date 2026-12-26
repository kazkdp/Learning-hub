const Fossils = (() => {
  const { add,desk,answers,el } = Field;
  const { img,art } = Earth;
  const scenes=['seashell','covered','layers','split'];
  const tips=['The shell was in the sea.','The shell is on the sea bed. Mud falls down.',
    'It takes millions of years.','The rock is open.'];
  const story=['First, the shell sinks.','Then mud covers it.','Then the mud turns to rock.','Last, the fossil is found.'];
  add(29,'cover',0,'make','mud','Cover the shell with mud.','Mud covers the shell.','Yes! Mud covers the shell.');
  add(29,'next1',1,'pick','covered','What happens next?','It is on the sea bed. Mud falls down.',
    'Yes! Mud covers the shell.','split',{shownPicture:'seashell'});
  add(29,'next2',1,'pick','layers','What happens next?',tips[2],'Yes! The mud turns to rock.','seashell',{shownPicture:'covered'});
  add(29,'find',1,'find','fossil','Tap the fossil.','It has the shape of a shell.','Yes! The fossil.','rock');
  add(29,'time',2,'word','millions of years','How long does it take?','It is a very, very long time.',
    'Yes! Millions of years.',['one day','one week']);
  add(29,'turns',2,'word','rock','What does the mud turn into?','It gets very hard.','Yes! Rock.','grass water');
  add(30,'first',0,'pick','seashell','What came first?',tips[0],'Yes! First, the shell sinks.','split');
  scenes.forEach((k,i)=>add(30,'gap'+(i+1),1,'order',k,'Which picture goes here?',tips[i],
    'Yes! '+story[i],[],{sequence:[k]}));
  add(30,'two',2,'order',null,'Fill the gaps in order.',null,"Yes! That is the fossil's story.");
  add(30,'all',3,'order','seashell','Put the story in order.',tips[0],"Yes! That is the fossil's story.",[],
    {sequence:scenes,choices:scenes});

  function vary(q,shuffle,count) {
    if (q.id==='s30-two') {
      const pair=[[0,2],[1,3],[0,1],[2,3],[0,3],[1,2]][count%6];
      q.sequence=pair.map(i=>scenes[i]);
      q.tip=tips[pair[0]];
      q.answer=q.sequence[0];
    }
    if (q.kind==='order' && !q.choices) {
      q.choices=q.sequence.concat(shuffle(scenes.filter(k=>!q.sequence.includes(k)))[0]);
    }
    if (q.shownPicture && q.step===2) q.others=q.others.concat(scenes.filter(k=>![q.shownPicture,q.answer,...q.others].includes(k)));
  }
  function picture(k) {
    return `<span class="story-shot ${k==='seashell'?'sinking':''}"><img class="bed" src="${art('sea-bed')}" alt="">${img(k)}${k==='split'?img('brush'):''}</span>`;
  }
  function path(keys,missing,render) {
    const tall=keys.length===3;
    const arrow=tall?'M768 160V860M735 323l33 32 33-32M735 668l33 32 33-32':
      'M180 512H1356M365 481l32 31-32 31M749 481l32 31-32 31M1133 481l32 31-32 31';
    Boards.lay('sequence '+(tall?'down':'across'),Earth.svg(`<path d="${arrow}" class="path"/>`)+
      keys.map(k=>`<div class="hole pp-hole ${missing[0]===k?'next':''}" data-hole="${k}">${missing.includes(k)?'':render(k)}</div>`).join(''));
  }
  function order(q,keys,render,hints) {
    path(keys,q.sequence,render);
    Field.tray(q.choices,render);
    q.accept=async(k,copy,c,item)=>{
      const hole = desk.querySelector('.next');
      await Boards.carry(el(k).firstChild,hole,copy,null,c.lift);
      if (!c.active()) return;
      hole.innerHTML=render(k);
      hole.classList.remove('next');
      hole.classList.add('is-right');
      el(k).disabled=true;
      el(k).style.visibility='hidden';
      const next=q.sequence[q.sequence.indexOf(k)+1];
      if (!next) return;
      q.choices=q.choices.filter(x=>x!==k);
      q.answer=next;
      q.right=[next];
      q.tip=hints[keys.indexOf(next)];
      for (const key of q.choices) {
        el(key).disabled=false;
        el(key).classList.remove('is-off','is-hint');
      }
      desk.querySelector('[data-hole="'+next+'"]').classList.add('next');
      return true;
    };
  }
  function bed(k='seashell',tool=false) {
    desk.className='bottom';
    desk.innerHTML=`<img class="land" src="${art('sea-bed')}" alt=""><span class="buried">${img(k)}</span>`+
      (tool?'<button class="test-tool" data-key="mud" aria-label="mud">'+img('mound')+'</button>':'');
  }
  async function cover() {
    const shell=desk.querySelector('.buried');
    desk.querySelector('.test-tool')?.remove();
    shell.insertAdjacentHTML('beforeend',img('mound'));
    await Seasons.animate(shell.lastChild,[{translate:'0 -240%'},{translate:'0 0'}],1700);
    shell.innerHTML=img('covered');
  }
  function mud(q) {
    if (!desk.querySelector('.buried')) bed('seashell',true);
    const shell=desk.querySelector('.buried'),node=desk.querySelector('.test-tool');
    Field.$('paper').classList.remove('muted');
    return {node,control:true,point:v=>[768,154+548*v],
      paint(v) {
        if (!Paper.still()) node.style.transform='translateY('+v*245+'%) scale('+(1+.32*Math.sin(v*Math.PI))+')';
      },
      async end(){
        node.remove();
        shell.innerHTML=img('covered');
        if (q.example || !q.stage) return;
        for (let i=1;i<=2 && shell.isConnected;i++) {
          shell.insertAdjacentHTML('beforeend',img('mound'));
          const layer=shell.lastChild;
          layer.style.transform='translateY('+(-i*7)+'%)';
          await Seasons.animate(layer,[{transform:'translateY(-145%) scale(1.25)'},{transform:layer.style.transform}],790);
        }
      }};
  }
  function split() {
    Boards.lay('opened',`<div class="slab">${img('split')}
      <button class="hit rock" data-key="rock" aria-label="rock"></button>
      <button class="hit fossil-hit" data-key="fossil" aria-label="fossil"></button></div>`);
  }
  function draw(q) {
    if (q.kind==='order') return order(q,scenes,picture,tips);
    if (q.kind==='make') {
      bed('seashell',true);
    } else if (q.kind==='find') split();
    else if (q.shownPicture) {
      Boards.lay('story-card',picture(q.shownPicture));
      Field.tray(q.choices,picture);
    } else if (q.kind==='pick') {
      Boards.lay('pictures landscapes',q.choices.map(k=>
        `<button class="pp-card" data-key="${k}" aria-label="${k}">${picture(k)}</button>`).join(''));
    } else bed('covered');
  }
  Field.lessons[29]=Field.lessons[30]={vary,draw};
  return { picture,bed,mud,cover,path,scenes,order };
})();
