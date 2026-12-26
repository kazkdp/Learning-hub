// Animals move in picture coordinates. A wing beat, a landing and the plant's response share one clock.
const Actors = (() => {
  const {motion,wait} = Garden;
  const bee = {
    async arrive(b,at=[620,178,128],flower='flower'){
      const el=b.add('bee',at);
      el.style.visibility='hidden';
      await el.decode().catch(()=>{});
      el.style.visibility='';
      await motion(el,[
        {translate:'118% -34%',rotate:'14deg',scale:'.7'},
        {translate:'80% -62%',rotate:'-8deg',scale:'.9'},
        {translate:'32% -42%',rotate:'5deg',scale:'1.06'},
        {translate:'15% -6%',rotate:'-9deg'},
        {translate:'6% -15%',rotate:'0deg'},
        {translate:'0 0',rotate:'-4deg'}
      ],1800);
      Feel.snap();
      el.src=Garden.url('drink');
      const head=b.world.get(flower);
      if(head) head.style.transformOrigin='bottom';
      await Promise.all([motion(head,[{rotate:'0deg'},{rotate:'4deg'},{rotate:'-1deg'},{rotate:'0deg'}],920),
        motion(el,[{translate:'0 0'},{translate:'10% 6%'},{translate:'-3% 0'},{translate:'0 0'}],920)]);
      await bee.rest(el);
    },
    rest:el=>motion(el,[{rotate:'0deg'},{rotate:'-13deg',translate:'-3% 5%'},{rotate:'-7deg'},{rotate:'-12deg',translate:'-2% 4%'},{rotate:'0deg'}],1350),
    async do(b){
      const el=b.world.get('bee');
      el.src=Garden.url('bee');
      await motion(el,[{translate:'0 0'},{translate:'-45% -40%',rotate:'18deg'},{translate:'-165% -24%'},{translate:'-560% -160%',scale:'.65'}],2100);
      el.remove();
    }
  };
  return {bee};
})();

(() => {
  const {motion,wait,url,box}=Garden;
  function trail(b,at) {
    const line=box(document.createElement('i'),at);
    line.className='slime';
    b.world.pieces.append(line);
    return line;
  }
  const snail={
    async arrive(b,at=[177,260,181]){
      const [x,y,w]=at;
      const shell=b.world.get('shell') || b.add('shell',[x+w*.18,y,w*.64],'tucked');
      const body=b.add('snail',at);
      body.style.transformOrigin='80% 80%';
      body.style.clipPath='inset(100%)';
      body.before(shell);
      await wait(460);
      body.style.clipPath='';
      // The painted feelers sit above the head. Uncover them from the base.
      await motion(body,[
        {clipPath:'inset(52% 0 0 42%)',scale:'.65 .6'},
        {clipPath:'inset(47% 0 0 7%)',scale:'.94 .81',offset:.45},
        {clipPath:'inset(38% 0 0 0)',scale:'1 .92',offset:.65},
        {clipPath:'inset(0 0 0 0)',scale:'1'}
      ],2090);
      shell.remove();
      const line=trail(b,[x+w*.5,y+w*.29,w*.76,20]);
      await Promise.all([motion(line,[{scale:'0 1'},{scale:'1'}],1520),
        motion(body,[{translate:'27% 0',scale:'.91 1'},{translate:'11% 0',scale:'1.14 .94'},{translate:'0 0',scale:'1'}],1520)]);
    },
    rest:el=>motion(el,[{scale:'1'},{scale:'1.04 .95'},{scale:'1'}],1210),
    async do(b,at=[177,260,181]){
      const el=b.world.get('snail');
      if(!el)return;
      await motion(el,[{clipPath:'inset(0)'},{clipPath:'inset(27% 0 0 0)'},{clipPath:'inset(29% 0 0 38%)',scale:'.74'}],960);
      b.add('snail',[at[0],at[1],at[2]*.74],'tucked');
    }
  };
  const worm={
    async arrive(b){
      const el=b.world.get('worm');
      await motion(el,Array.from({length:7},(_,i)=>({translate:(6-i)*13+'% '+(i%2?-8:0)+'%',scale:i%2?'1.19 .82':'.89 1.14',rotate:(i%2?-8:6)+'deg'})),2400);
      await worm.do(b);
    },
    rest:el=>motion(el,[{scale:'1'},{scale:'1.1 .8'},{scale:'1'}],1600),
    async do(b){
      const leaf=b.add('old',[265,460,92],'loose');
      leaf.style.filter='sepia(1)';
      await Promise.all([motion(leaf,[{translate:'-75% -54%',rotate:'-35deg'},{rotate:'15deg'},{translate:'85% 34%',rotate:'48deg',scale:'.18'}],1460),
        motion(b.world.get('worm'),[{scale:'1'},{scale:'1.28 .85'},{scale:'1'}],1460)]);
      leaf.remove();
    }
  };
  const ladybird={
    async arrive(b){
      const el=b.world.get('ladybird');
      // Slice the six legs from the painted ladybird. Alternate two groups of three.
      const walk=document.createElement('div');
      walk.style.cssText=el.style.cssText;
      el.before(walk);
      el.style.visibility='hidden';
      const part=clip=>{
        const img=el.cloneNode();
        img.removeAttribute('data-piece');
        img.style.cssText='inset:0;width:100%;height:100%;filter:none';
        img.style.clipPath=clip;
        walk.append(img);
        return img;
      };
      const legs=[];
      for(const side of [0,1]){
        const x=side?76:24;
        [36,51,75].forEach((y,i)=>{
          const clip=['polygon(0 20%, 29% 20%, 29% 39%, 0 39%)',
            'polygon(0 42%, 21% 42%, 21% 67%, 0 67%)',
            'polygon(0 69%, 24% 69%, 24% 100%, 0 100%)'][i];
          const leg=part(side?clip.replace(/(\d+)%? /g,(_,n)=>(100-n)+'% '):clip);
          leg.style.transformOrigin=x+'% '+y+'%';
          legs.push(motion(leg,Array.from({length:12},(_,k)=>({rotate:((k+i+side)%2?13:-13)+'deg'})),1810));
        });
      }
      part('polygon(27% 0,73% 0,73% 36%,80% 46%,82% 64%,75% 82%,65% 100%,35% 100%,25% 82%,18% 64%,20% 46%,27% 36%)');
      await Promise.all([...legs,motion(walk,Array.from({length:12},(_,i)=>({rotate:(i%2?29:22)+'deg',translate:(i-11)*5+'% '+(11-i)*3+'%'})),1810)]);
      walk.remove();el.style.visibility='';
      await ladybird.rest(el);
      el.src=url('flying');
      await motion(el,[{scale:'.65 1'},{scale:'1.1 .96'},{scale:'1'}],480);
      await motion(el,[{scale:'.85'},{translate:'33% -74%',rotate:'26deg'},{translate:'104% -91%',rotate:'76deg'},{translate:'44% -56%',rotate:'-62deg'},{translate:'0 0'}],1600);
      el.src=url('ladybird');
    },
    rest:el=>motion(el,[{rotate:'30deg'},{rotate:'-2deg'},{rotate:'0deg'}],700),
    do:b=>eat(b,'ladybird','greenfly')
  };
  async function eat(b,id,food){
    const el=b.world.get(food);
    for(let i=0;i<3;i++){
      await motion(b.world.get(id),[{scale:'1'},{translate:id==='snail'?'-9% 3%':'6% -8%',rotate:'-6deg'},{scale:'1'}],460);
      el.style.clipPath='inset(0 0 '+(i+1)*33.4+'% 0)';
      Feel.snap();
    }
    el.remove();
  }
  Object.assign(Actors,{snail,worm,ladybird,eat,trail});
})();

(() => {
  const {motion,wait,url}=Garden;
  async function rings(b,x,y,r=165){
    if(Paper.still())return;
    await Promise.all([0,1,2].map(async i=>{
      await wait(i*270);
      const ring=Garden.box(document.createElement('i'),[x,y,r,r*.27]);
      ring.className='ripple';b.world.pieces.append(ring);
      await motion(ring,[{scale:'.14',opacity:'.9'},{scale:'1.35',opacity:0}],1260);
      ring.remove();
    }));
  }
  const robin={
    async arrive(b){
      const el=b.add('flight',[441,311,518,425]);
      await motion(el,[{translate:'86% -85%',scale:'.46',rotate:'-18deg'},{translate:'28% -36%',rotate:'-4deg'},{translate:'0 0',rotate:'9deg'}],1460);
      el.remove();
      await b.draw(robin.parts);
      await Promise.all([motion(b.world.land,[{translate:'0 0'},{translate:'0 1.2%'},{translate:'0 0'}],620),motion(b.world.pieces,[{translate:'0 0'},{translate:'0 2%'},{translate:'0 0'}],620)]);
      await robin.rest(b);
    },
    parts:[['feet',[396,468,203]],['breast',[515,298,522,317]],['head',[316,198,256]],['wing',[517,276,306,225]]].map(([id,at])=>({id,at,style:{transformOrigin:id==='wing'?'12% 24%':'55% 68%'}})),
    async rest(b){
      const head=b.world.get('head');
      await motion(head,[{rotate:'0deg'},{rotate:'-9deg',offset:.16},{rotate:'-9deg',offset:.61},{rotate:'5deg',offset:.74},{rotate:'0deg'}],1150);
      if(!head || Paper.still())return;
      // A small fold of feathers from below the painted eye closes over it.
      const lid=head.cloneNode();
      lid.removeAttribute('data-piece');
      Object.assign(lid.style,{translate:'0 -14%',transformOrigin:'46% 47%',clipPath:'ellipse(6.5% 6.3% at 46% 48%)',filter:'none'});
      head.after(lid);
      await motion(lid,[{scale:'1 0'},{scale:'1 1'},{scale:'1 0'}],230);
      lid.remove();
    },
    async do(b){
      b.world.pieces.replaceChildren();
      const el=b.add('flight',[446,304,485,425]);
      await Promise.all([motion(el,[{translate:'0 0'},{translate:'-34% -24%',rotate:'21deg',scale:'.74'},{translate:'-39% -39%',scale:'.43'},{translate:'0 -47%',scale:'.3'},{translate:'57% -28%',scale:'.52',rotate:'15deg'},{translate:'34% -20%',scale:'.78'},{translate:'0 0',scale:'1'}],3520),
        (async()=>{for(let i=0;i<10;i++){el.src=url(i%2?'flight':'wings');await wait(Paper.still()?15:335);}})()]);
      el.remove();
      await b.draw(robin.parts);
      await motion(b.world.pieces,[{translate:'0 -6%'},{translate:'0 1%'},{translate:'0 0'}],620);
    },
    async bend(b,project=at=>at){
      b.clearSpots();
      const berry=b.add('berry',project([187,487,70]));
      await motion(berry,[{translate:'0 -115%'},{translate:'0 0'},{translate:'-12% -5%'},{translate:'0 0'}],640);
      const head=b.world.get('head');
      const parts=['breast','wing','head'].map(id=>b.world.get(id));
      const origin=parts.map(el=>el.style.transformOrigin);
      parts.forEach((el,i)=>el.style.transformOrigin=['29% 90%','26% 113%','87% 146%'][i]);
      await Promise.all([...parts.map(el=>motion(el,[{rotate:'0deg'},{rotate:'-29deg',offset:.41},{rotate:'-29deg',offset:.57},{rotate:'0deg'}],1650)),
        (async()=>{await wait(Paper.still()?50:620);berry.remove();const bend=b.add('bend',project([440,318,529,448]));parts.forEach(el=>el.hidden=true);b.world.get('feet').hidden=true;
          await motion(bend,[{rotate:'0deg'},{rotate:'-4deg'},{rotate:'0deg'}],350);bend.remove();parts.forEach(el=>el.hidden=false);b.world.get('feet').hidden=false;})()]);
      parts.forEach((el,i)=>el.style.transformOrigin=origin[i]);
      await robin.rest(b);
    }
  };
  const duck={
    arrive:b=>duck.do(b,true),
    rest:el=>motion(el,[{rotate:'0deg'},{rotate:'2deg'},{rotate:'0deg'}],1200),
    async do(b,swim=false,at=[536,351,421,274],wake=[542,418,303]){
      const el=b.world.get('duck');
      const glide=swim?['54% 0','34% -3%','17% 0','6% -2%','0 0']:['0 0','0 -2%','0 0','0 -2%','0 0'];
      const legs=[0,1].map(i=>{
        const foot=b.add('paddle'+i,at,'duck');
        Object.assign(foot.style,{
          clipPath:i?'inset(79% 0 0 61%)':'inset(79% 40% 0 0)',
          transformOrigin:(i?72:45)+'% 80%',opacity:.79
        });
        el.before(foot);
        return foot;
      });
      el.style.clipPath='inset(0 0 19%)';
      await Promise.all([rings(b,...wake),motion(el,glide.map(translate=>({translate})),2040),
        ...legs.map((foot,i)=>motion(foot,glide.map((translate,j)=>({
          translate,rotate:(j===4?0:((i+j)%2?24:-25))+'deg'
        })),2040))]);
      legs.forEach(foot=>foot.remove());
      el.style.clipPath='';
    }
  };
  const heron={
    arrive:b=>heron.do(b),rest:()=>wait(700),
    async do(b){
      const el=b.world.get('heron');
      el.style.transformOrigin='bottom';
      await motion(el,[{rotate:'0deg'},{rotate:'-14deg',scale:'1 .87'}],350);
      el.src=url('dip');
      await Promise.all([motion(el,[{scale:'1 .88'},{scale:'1 .8'},{scale:'1'}],1140),rings(b,328,476)]);
      el.src=url('heron');
      await motion(el,[{rotate:'-10deg',scale:'1 .82'},{rotate:'0deg',scale:'1'}],1380);
    }
  };
  Object.assign(Actors,{robin,duck,heron,rings});
})();

(() => {
  const {motion,wait,url}=Garden;
  const frog={
    rest:el=>motion(el,[{scale:'1'},{scale:'1.04 1.09'},{scale:'1'}],1010),
    async arrive(b){
      const el=b.world.get('frog');
      await frog.rest(el);
      el.src=url('jump');
      await motion(el,[{translate:'0 0',rotate:'0deg'},{translate:'78% -58%',rotate:'9deg'},{translate:'161% -34%',rotate:'31deg'},{translate:'201% 72%',rotate:'56deg'}],1170);
      el.remove();
      await frog.do(b);
    },
    async do(b){
      const eyes=b.add('eyes',[478,427,140],'frog');
      eyes.style.clipPath='inset(0 0 73%)';
      await Promise.all([Actors.rings(b,504,392,302),motion(eyes,[{translate:'0 22%',opacity:0},{opacity:0},{translate:'0 0',opacity:1}],1650),
        ...[-2,-1,1,2].map(async i=>{
          const drop=b.add('spray'+i,[499,369,21,29],'drop');
          await motion(drop,[{translate:'0 0'},{translate:i*135+'% -260%'},{translate:i*216+'% 55%',opacity:0}],790);
          drop.remove();
        })]);
    }
  };
  const crab={
    async arrive(b,at){
      const el=b.add('crab',at);
      await motion(el,Array.from({length:16},(_,i)=>({translate:((i<6?i:i<10?6:i-4)-11)*6+'% '+(i%2?0:-3)+'%',rotate:(i%2?2:-2)+'deg'})),1610);
      await crab.rest(el);
    },
    rest:el=>motion(el,[{scale:'1'},{scale:'.94 1.04'},{scale:'1'}],730),
    async do(b,at){
      const el=b.world.get('crab');
      const weed=b.add('shelter',at,'seaweed');
      el.before(weed);
      await motion(el,[{translate:'0 0'},{translate:'-23% 2%'},{translate:'-12% -3%'},{translate:'1% -12%',scale:'.74'}],960);
      weed.before(el);
    }
  };
  async function wave(b,at=[450,280,936,152]){
    const wet=b.add('wash',at,'sea');
    wet.style.objectFit='fill';
    wet.style.maskImage='linear-gradient(transparent,black 70%)';
    const el=b.add('wave',at,'sea');Object.assign(el.style,{objectFit:'fill',maskImage:wet.style.maskImage});
    await Promise.all([
      motion(wet,[{opacity:0},{filter:'brightness(.64)',translate:'0 43%',opacity:'.66'},{opacity:0,translate:'0 43%'}],2970),
      motion(el,[{translate:'0 -26%',opacity:0},{translate:'0 10%',opacity:1},{translate:'0 57%',scale:'1 .75'},{translate:'0 43%',scale:'1 .6'},{translate:'0 -19%',opacity:0}],2800)]);
    el.remove();wet.remove();
  }
  Object.assign(Actors,{frog,crab,wave});
})();

// Walk on alternating diagonal pairs. Each leg pivots at its attachment to the body.
// Joints are fractions of the painting's width and the height of the belly.
Actors.walk = async function(el,at,joints,belly,steps,frames,ms){
  const group=Garden.box(document.createElement('div'),at);
  el.before(group);
  const parts=[el.cloneNode(),...joints.map(()=>el.cloneNode())];
  el.hidden=true;
  for(const [i,part] of parts.entries()){
    part.removeAttribute('data-piece');
    Object.assign(part.style,{inset:'0',width:'100%',height:'100%'});
    if(i===0)part.style.clipPath='inset(0 0 '+(100-belly)+'% 0)';
    else {
      const [x,left,right]=joints[i-1];
      part.style.clipPath='inset('+(belly-6)+'% '+(100-right)+'% 0 '+left+'%)';
      part.style.transformOrigin=x+'% '+(belly-4)+'%';
    }
    group.append(part);
  }
  await Promise.all([Garden.motion(group,frames,ms),...parts.slice(1).map((leg,i)=>
    Garden.motion(leg,Array.from({length:steps*4+1},(_,j)=>{
      const turn=Math.sin(j*Math.PI/2)*[1,-1,-1,1][i];
      return {rotate:turn*24+'deg'};
    }),ms))]);
  el.hidden=false;
  group.remove();
};
