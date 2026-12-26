// Both options at each join fit. Lift or lower the painted tiles by their
// traced inlet height, then run a single current and a leaf over the joins.
(()=>{
  const {desk,answers,put,pic,tag,bg,add,set,one,el,svg,run,cards,glow,tween}=YearFive;
  const pairs=[[0,1],[2,3],[4,5],[6,7],[8,9]];
  const tried=new Set();
  // Midpoints on the ten cut pieces, in hundredths of a tile.
  const traces=[
    [[39,58],[55,59],[76,56],[100,58]],
    [[32,28],[43,34],[45,47],[53,56],[75,56],[100,58]],
    [[0,55],[18,54],[26,57],[27,88],[39,91],[55,83],[72,79],[90,60],[100,58]],
    [[0,53],[16,49],[27,50],[31,65],[37,65],[49,58],[61,60],[64,73],[74,72],[88,62],[100,59]],
    [[0,57],[12,54],[23,40],[31,30],[43,26],[54,26],[67,31],[79,46],[90,54],[100,57]],
    [[0,49],[11,46],[24,41],[39,46],[50,54],[59,54],[73,45],[88,42],[100,49]],
    [[0,49],[40,48],[100,49]],[[0,49],[45,49],[100,49]],
    [[0,49],[30,49],[55,49],[100,49]],[[0,49],[35,49],[57,48],[100,49]]
  ];
  function tile(i){
    return '<span class="build-tile">'+bg('build-'+i)+'</span>';
  }
  const x=i=>15+i*30;
  // The paper strip descends on a slope for two squares and is level
  // across the floodplain. Both alternatives meet at each seam.
  const drop=[6,10,5,0,0],level=[36,42,52,57,57];
  function position(i,key,[u,v]){
    const path=traces[key],a=path[0][1],b=path.at(-1)[1];
    const y=pairs[i]===pairs[0]?b:a+(b-a)*u/100;
    return [i*30+.30*u,level[i]+drop[i]*u/100+.30*(v-y)];
  }
  function start(){
    const root=set(bg('slope')+put(bg('meadow-above'),75,50,150,100,'builder-land')+
      svg('<path d="M131 55 Q145 73 119 100H152V55Z" fill="#289fcf"/>'),'builder');
    const river=[];
    let timer,index=0;
    const q={game:true,stage:52,place:'slope',line:'Build a river. Start at the top.',begin,play,dispose:()=>clearTimeout(timer)};
    function deal(){
      let y=index<5?level[index]+drop[index]/2:index===5?35:16;
      let cx=index<5?x(index):index===5?13:106;
      add(put('',cx,y,index<5?29:22,index<5?29:22,'build-gap next'),root);
      if(index<5){
        q.choices=pairs[index].slice().sort((a,b)=>Number(tried.has(a))-Number(tried.has(b))).map(String);
        cards(q,k=>put(tile(k),75,50,96,96),true,true);
      }else{
        q.line=index===5?'Let the water go.':'Bring the rain cloud.';
        q.choices=[index===5?'drop':'rain'];
        cards(q,k=>k==='drop'?pic('drop',75,50,72,82):Flood.token('rain',75,50,135),true,true);
      }
      Field.ask(q);
    }
    function begin(item,c){
      clearTimeout(timer);
      timer=setTimeout(()=>{
        if(!c.active()||item.busy)return;
        if(!document.hidden&&!Field.$('panel').open){glow(one('.next'));c.say(q.line);}
        begin(item,c);
      },12000);
    }
    function place(i,key){
      const path=traces[key];
      const start=position(i,key,[0,50])[1],end=position(i,key,[100,50])[1];
      const cell=add(put(tile(key),x(i),(start+end)/2,30.3,30,'built'),root);
      cell.style.transform='skewY('+Math.atan((end-start)/30)+'rad)';
      river.push(...path.map(p=>position(i,key,p)));
      tried.add(key);
    }
    async function flow(){
      const stroke=add(svg('<polyline points="'+river.map(p=>p.join(',')).join(' ')+'" stroke="#afe9fc" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4" fill="none"/>'),root).firstChild;
      const length=stroke.getTotalLength();
      stroke.style.strokeDasharray=length;
      const leaf=add(pic('leaf',...river[0],6),root);
      await run(root,7600,t=>{
        const p=stroke.getPointAtLength(t*length);
        stroke.style.strokeDashoffset=length*(1-t);
        Orbit.move(leaf,[p.x,p.y]);
        const zoom=1+1.1*Math.min(1,t*9,(1-t)*9);
        if(!Paper.still())Banks.zoom(root,p.x,p.y,zoom);
      },5);
      leaf.remove();
    }
    async function flood(){
      const cloud=add(Flood.token('rain',105,16,36)+Banks.drops(105,25),root);
      const patch=add(svg('<path fill="#5d8290bc" d="M87 57Q92 43 111 46T126 57Q121 72 103 69T87 57Z"/>'),root);
      patch.style.transformOrigin='70% 57%';
      await run(root,4300,t=>{
        patch.style.transform='scaleY('+Math.sin(t*Math.PI)+')';
        if(t>.5)for(const n of root.querySelectorAll('.cloud-piece,.bank-drop'))n.remove();
      },4);
      patch.remove();cloud.remove();
    }
    async function play(item,k,copy,c){
      if(!q.choices.includes(k)){copy?.remove();return;}
      item.busy=true;clearTimeout(timer);
      const src=el(k).firstChild,gap=one('.next');
      copy||=c.lift(src);src.style.visibility='hidden';
      await Paper.glide(copy,gap,{scale:gap.offsetHeight/copy.offsetHeight});
      copy.remove();if(!c.active())return;
      gap.remove();answers.replaceChildren();
      if(index<5)place(index,+k);
      if(index===5)await flow();
      if(index===6){
        await flood();
        if(!c.active())return;
        c.end('That is your river. Well done.');
        const another=document.createElement('button');
        another.className='pp-key';another.textContent='Build another';
        another.onclick=q.again;
        Field.$('home').before(another);
        return;
      }
      if(!c.active())return;
      index++;deal();item.busy=false;
      if(index>=5)c.say(q.line);
      begin(item,c);
    }
    deal();return q;
  }
  Field.games.push({id:'build-river',stage:52,icon:'leaf',name:'Build a river',start});
})();
