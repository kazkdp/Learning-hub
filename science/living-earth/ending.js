// A modal replay leaves the current lesson, score and question history intact.
const Ending=(()=>{
  const {bg,pic,put,run,sheet,tween}=YearFive;
  const lines=[
    'You started here, with the Sun, the clouds and the rain.',
    'You saw the seasons go by.',
    'You went with the water, all the way round.',
    'You turned the Earth, and made day and night.',
    'You looked right inside it.',
    'This is our living Earth. You know it so well now. Well done.'
  ];
  function button(parent,action){
    const btn=document.createElement('button');
    btn.className='pp-key';btn.textContent='Watch the ending again';
    btn.onclick=action;parent.append(btn);
  }
  function play(say){
    const dialog=document.createElement('dialog');
    dialog.className='whole-ending';
    dialog.innerHTML='<div class="film y-work"></div><div class="last-line pp-ask"></div><button class="pp-key">Skip</button>';
    document.body.append(dialog);dialog.showModal();
    const film=dialog.firstChild;
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    const closed=new Promise(resolve=>{
      dialog.lastChild.onclick=()=>dialog.close();
      dialog.onclose=()=>{Kit.stopSpeaking();dialog.remove();resolve();};
    });
    async function dissolve(html,duration=570,cls=''){
      if(!dialog.open)return;
      const old=film.firstChild;
      film.insertAdjacentHTML('beforeend',sheet(html,cls));
      const node=film.lastChild;node.style.visibility='hidden';
      await Worlds.loadArt(node.querySelectorAll('img'));
      if(!dialog.open)return;
      node.style.visibility='';
      await node.animate({opacity:[0,1]},duration).finished.catch(()=>{});
      old?.remove();return node;
    }
    async function beat(i,ms,action){
      if(!dialog.open)return;
      dialog.children[1].textContent=lines[i];
      await Promise.all([say(lines[i],ms),action()]);
    }
    async function filmstrip(){
      await beat(0,4700,async()=>{
        await dissolve(bg('world')+Growing.sky('sun'));await wait(620);
        await dissolve(bg('world')+Growing.sky('rain'));await wait(1000);
        await dissolve(bg('world')+pic('rainbow',75,23,92,42)+Growing.sky('sun'));
      });
      await beat(1,4200,async()=>{
        for(const k of ['spring','summer','autumn','winter']){
          if(!dialog.open)return;
          await dissolve(Garden.card(k),430);await wait(590);
        }
      });
      await beat(2,5400,async()=>{
        const root=await dissolve(bg('long-river')+pic('cloud',28,11,38,18)+pic('drop',140,87,8,11,'travelling-drop'));
        if(!root?.isConnected)return;
        const drop=root.querySelector('.travelling-drop');
        const path=[[140,87],[131,18],[28,11],[19,19]];
        await run(root,4450,t=>Orbit.move(drop,t<.45?Cycle.location(path,t/.45):Cycle.location(Story.route,(t-.45)/.55)),6);
      });
      await beat(3,4600,async()=>{
        const root=await dissolve(Orbit.stars+Orbit.sun([16,50],28)+Orbit.ball('Earth',[82,50],40)+Orbit.ball('Moon',[122,50],11),560,'night-paper');
        if(!root?.isConnected)return;
        const earth=root.querySelector('.Earth'),moon=root.querySelector('.Moon');
        await run(root,3800,t=>{
          Orbit.pose(earth,180,360*t);Orbit.pose(moon,180);Orbit.move(moon,Orbit.polar([82,50],40,360*t));
        },5);
      });
      await beat(4,4200,async()=>{
        await dissolve(Interior.world(0));await wait(1400);
        await dissolve(bg('volcano-a'));
      });
      await beat(5,6150,async()=>{
        await dissolve(bg('world')+Growing.sky('sun'));await wait(900);
        await dissolve(bg('world')+put('',75,50,150,100,'dusk'),1250);
        await dissolve(bg('world')+put('',75,50,150,100,'dusk dark')+put(Orbit.stars,75,14,150,28),1550);
      });
      if(dialog.open)dialog.close();
    }
    filmstrip();
    return closed;
  }
  return {button,play};
})();
