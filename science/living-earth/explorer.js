const Explorer=(()=>{
  const {set,one,put,bg,pic,add,tag,run,tween,glow,desk,answers,el}=YearFive;
  const names=Deep.layers;
  let again=false,audio;
  function note(){
    if(!Kit.soundsOn()||!window.AudioContext)return;
    audio||=new AudioContext();
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
    osc.frequency.value=784;gain.gain.setValueAtTime(.001,t);
    gain.gain.linearRampToValueAtTime(.09,t+.03);gain.gain.exponentialRampToValueAtTime(.001,t+1);
    osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+1);
  }
  function start(){
    const intro='This is pretend. Nobody can really go there.';
    let level=-1,up=false,timer,tries=0,doing=false;
    const q={game:true,line:intro,begin,play,dispose:()=>clearTimeout(timer)};
    const face=pic('capsule',38,50,32,32,'pod');
    const column=put(bg('world'),75,50,150,100)+put(bg('ground'),75,176,150,155)+
      [1,2,3].map(i=>put(Interior.material(i,75,50,225),75,150+100*i,150,101,'deep-rock')).join('');
    set('<div class="y-fill shaft">'+column+'</div>'+face+
      put('<b></b>',13,50,5,60,'deep-therm'));
    const shaft=one('.shaft'),pod=one('.pod'),red=one('.deep-therm b');
    function travel(from,to){
      return run(shaft.parentElement,1250+Math.abs(to-from)*380,t=>{
        const depth=from+(to-from)*t;
        shaft.style.transform='translateY('+(-depth*100)+'%)';
        red.style.height=8+depth*22+'%';
        pod.style.top=50+Math.max(0,1-depth)*27+'%';
      },4);
    }
    pod.style.top='77%';
    async function begin(item,c){
      item.busy=true;
      await Worlds.loadArt(desk.querySelectorAll('img'));
      await new Promise(r=>setTimeout(r,3500));
      if(c.active())await next(item,c);
    }
    function idle(item,c){
      clearTimeout(timer);
      timer=setTimeout(()=>{
        if(!c.active())return;
        if(!document.hidden&&!Field.$('panel').open){
          c.say(q.line);glow(one('.hatch')||one('.activity'));
        }
        idle(item,c);
      },12000);
    }
    function clear(){
      answers.replaceChildren();Field.$('feedback').textContent='';
      desk.querySelectorAll('.stop').forEach(n=>n.remove());
    }
    async function next(item,c){
      clear();tries=0;doing=false;
      const last=Math.min(3,level);level+=up?-1:1;
      await travel(last+1,level+1);
      if(!c.active())return;
      if(level<0){again=true;livingEarthGame.ladder.save();return c.end('Well done.');}
      if(up&&!again){
        add(tag(names[level],102,48).replace('wa wt','wa wt stop'));
        await c.say(names[level]);await new Promise(r=>setTimeout(r,850));
        if(c.active())return next(item,c);
        return;
      }
      add(pic('hatch',103,48,55,55,'hatch stop'));
      q.answer=names[level];q.line='Where are we?';
      const omit=(level+1+Math.floor(Math.random()*3))%4;
      q.choices=names.filter((_,i)=>i!==omit);
      for(let j=2;j;j--){
        const k=Math.floor(Math.random()*(j+1));
        [q.choices[j],q.choices[k]]=[q.choices[k],q.choices[j]];
      }
      Field.words({...q,kind:'label'});Field.ask(q);c.say(q.line);
      item.busy=false;idle(item,c);
    }
    function activity(item,c){
      clear();doing=true;q.answer='act';q.line=names[level];Field.ask(q);
      const target=[pic('fossil',75,50,100,90),Interior.bar(),Interior.material(2,75,50,94),Interior.material(3,75,50,94)][level];
      add(put('<span class="y-fill">'+target+'</span>',98,level===1?35:50,78,65,'activity stop loose'));
      const targetBox=one('.activity');
      targetBox.dataset.key='act';targetBox.tabIndex=0;
      targetBox.setAttribute('role','button');targetBox.setAttribute('aria-label',q.line);
      if(level===1)targetBox.querySelector('b').style.animationPlayState='paused';
      if(level===0)pod.classList.add('loose');
      item.busy=false;idle(item,c);
    }
    q.drop=(button,copy,e,choose)=>choose(doing?'act':button.dataset.key,copy);
    async function play(item,k,copy,c){
      clearTimeout(timer);item.busy=true;copy?.remove();pod.classList.remove('loose');
      if(!doing){
        if(k!==q.answer){
          await tween(el(k),[0,-3,3,0].map(v=>({rotate:v+'deg'})),450);
          if(!c.active())return;
          if(++tries>=2)el(q.answer).classList.add('is-hint');
          item.busy=false;idle(item,c);return;
        }
        await tween(one('.hatch'),[{transform:'perspective(400px) rotateY(0)'},{transform:'perspective(400px) rotateY(85deg)',opacity:.15}],850);
        if(!c.active())return;
        if(up)return next(item,c);
        return activity(item,c);
      }
      if(level===0){
        add(put('',65,45,58,50,'lamp-light stop'));
        await glow(one('.activity'));
      }else if(level===1){
        one('.activity b').style.animationPlayState='running';
        await tween(desk.querySelector('.deep-rock img'),[{translate:'0 0'},{translate:'3% 0'}],2200);
      }else if(level===2)await tween(one('.activity .material'),[{rotate:'0deg'},{rotate:'165deg'}],2000);
      else{
        note();await c.feedback('It is solid.',1600);
        if(!c.active())return;
        up=true;
        const line='You went to the middle of the Earth. Now back up.';
        await c.feedback(line,3000);
        if(!c.active())return;
        if(again){level=4;await next(item,c);return;}
        add(tag(names[3],97,10).replace('wa wt','wa wt stop'));
        await c.wait(1100);
      }
      if(!c.active())return;
      await next(item,c);
    }
    return q;
  }
  Field.games.push({stage:60,id:'explorer',name:'Earth explorer',icon:'capsule',start});
  return {get again(){return again;},set again(v){again=!!v;}};
})();
