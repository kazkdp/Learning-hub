(()=>{
  const {put,pic,bg,tag,set,add,one,tween,glow,run,desk,sheet}=YearFive;
  const {world,globe,points,at,callout,light,study,bar,material,pointer}=Interior;
  const {block,grips,move}=Blocks;
  const {map}=Atlas;
  const {cone}=Volcano;
  // Keep the annotations on their own outgoing picture during a dissolve.
  function melt(html){
    const sheet=desk.firstElementChild;
    while(sheet?.nextSibling)sheet.append(sheet.nextSibling);
    return YearFive.melt(html);
  }
  const show=(s,q)=>Hands.demo(s,'lesson'+q.stage,q);
  const pop=node=>tween(node,[{scale:1},{scale:1.65,translate:'0 -18%'},{scale:1}],1750);
  function setup(q){
    let first=bg('world');
    if(q.stage===54){
      const old=document.querySelector('.last-desk[data-place="deep"] .model');
      first=old?.outerHTML||globe();
    }
    if(q.stage===55)first=globe();
    if(q.stage===56)first=map(0,['lines']);
    if(q.stage===57)first=block(0,false,1);
    if(q.stage===58)first=cone(0);
    if(q.stage===59)first=block(0,true);
    if(q.stage===60)first=map();
    set(first);
  }
  async function trays(s,token,words,where=0){
    await melt(token+tag(words[0],39,81)+tag(words[1],111,81));
    const node=one('.wa');
    await Banks.demo(s,node,[where?111:39,58]);
  }
  async function inside(q,i,s){
    if(i===1){
      const root=set(globe()),home=add(put(bg('world'),75,50,150,100),root);
      await tween(home,[{scale:1},{scale:.06,translate:'-51% -82%'}],1650);home.remove();
    }
    if(i===2)await show(s,q);
    if(i>=3&&i<=6){
      add(callout(Deep.layers[i-3],points[0][i-3],at[i-3]));
      await glow(desk.lastElementChild);
    }
    if(i===7){
      await melt(world(0));
      const hot=add(light(points[0][0]));
      await run(hot,2300,t=>{
        Orbit.move(hot,Cycle.location(points[0],t));
        hot.style.opacity=.3+.7*t;hot.style.scale=1+t;
      },4);
    }
    if(i===8){await melt(world(0));await s.tap(add(light(points[0][0])));}
  }
  async function made(q,i,s){
    if(i===1){
      await melt(study(0,0,false));
      const chip=add(material(0,79,24,16));
      await tween(chip,[{transform:'none'},{transform:'translate(260%,170%) scale(2.9)'}],1500);
      await melt(study(0));
    }
    if(i===2)await melt(study(1));
    if(i===3){add(bar());await tween(one('.material'),[{transform:'skew(0)'},{transform:'skew(-7deg) translateX(5%)'}],2400);}
    if(i===4){await melt(study(2));await tween(one('.material'),[{rotate:'0deg'},{rotate:'100deg'}],2750);}
    if(i===5)await melt(study(3));
    if(i===6){
      for(const [x,y] of [[0,1],[0,-1],[1,0],[-1,0]])
        add(pointer([121+x*29,51+y*33],[121+x*18,51+y*18],true));
    }
    if(i===7){
      await melt(world(0));
      const ball=add(material(3,85,52,18));
      await tween(ball,[{transform:'none'},{transform:'translate(-295%,-167%)'}],800);
      await show(s,q);
    }
    if(i===8)await trays(s,material(0,75,25,35),['rock','metal']);
  }
  async function ink(layer,ms=1750){
    const node=one('.layer-'+layer);
    await tween(node,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],ms);
  }
  async function plates(q,i,s){
    if(i===1){await melt(map(1,['lines']));await ink('lines');}
    if(i===2)await melt(map(0,['lines'])+callout('plate',[52,57],[23,82]));
    if(i===3){
      await melt(Atlas.lifted());
      await tween(one('.south-lift'),[{transform:'none'},{transform:'translateY(-6%)'},{transform:'none'}],2200);
    }
    if(i===4)await melt(map(0,['lines'])+callout('plate edge',AtlasPoints[0].Andes,[21,82]));
    if(i===5){
      await melt(Atlas.compare());
      await Promise.all([tween(one('.nail'),[{scale:'1 .48'},{scale:'1 1'}],2100),
        tween(one('.slow-plate'),[{transform:'translateX(2%)'},{transform:'none'}],2100)]);
    }
    if(i===6)await melt(Atlas.compare(true));
    if(i===7){
      await melt(Atlas.drift(0)+bar());
      const land=one('.moving-land');
      await run(land,2450,t=>Orbit.move(land,[67-29*t,36+12*t]),3);
    }
    if(i===8)await show(s,q);
  }
  async function push(s,t,slip,from=0){
    const grip=one('.rock-grip:last-child')||desk.querySelectorAll('.rock-grip')[1];
    await s.go(grip);s.hold(true);
    const node=add(put('',slip?127:127-20*t,slip?56+25*t:68,1,1));
    await Promise.all([move(t,slip,from),s.go(node,{ms:1450})]);s.hold(false);node.remove();
  }
  async function mountains(q,i,s){
    if(i===1){
      add(light(AtlasPoints[0].Andes));
      await tween(one('.geo-map'),[{scale:1},{scale:2,transformOrigin:'31% 65%'}],1200);
      await melt(block()+grips(false));
    }
    if(i===2)await push(s,.29,false);
    if(i===3){one('.deep-time')?.remove();await move(1,false,.29);}
    if(i===4)await melt(bg('fold-range'));
    if(i===5)await tween(one('.land'),[{scale:1},{scale:1.7},{scale:1}],2500);
    if(i===6)await pop(add(Blocks.fossil()));
    if(i===7){await melt(block()+grips(false));await push(s,-1,false);}
    if(i===8){await melt(block()+grips(false));await push(s,1,false);}
  }
  async function opening(q,i,s){
    if(i===1)await melt(bg('volcano-a'));
    if(i===2)await show(s,q);
    if(i>=3&&i<=6){
      const part=Deep.parts[i-3];
      if(i===6){
        await melt(cone(0,'quiet'));await Volcano.play(0,'lava');
        for(let j=0;j<3;j++)add(callout(Deep.parts[j],Volcano.points(0)[Deep.parts[j]],Volcano.at[j]));
      }
      add(callout(part,Volcano.points(0)[part],Volcano.at[i-3]));
      await glow(desk.lastElementChild);
    }
    if(i===7)await melt(put(world(0)+light([103,29],7),75,50,115,77));
    if(i===8){await melt(cone(0));await s.tap(add(light(Volcano.points(0).magma)));}
  }
  async function eruption(q,i,s){
    if(i>=2&&i<=5){
      const node=add(put('',75,i===2?78:22,13,13,'press-hot'));
      await s.tap(node,{quick:true});node.remove();
      if(i===4)await tween(one(".ash-cloud"),[{opacity:1},{opacity:0}],1900);
      else await Volcano.play(0,['','','rise','flow','','cool'][i]);
    }
    if(i===6)await melt(cone(0,'layer',true)+light([102,55]));
    if(i===7)await melt(map());
    if(i===8){
      await melt(['flow','rise','cool'].map((k,j)=>put(sheet(cone(0,k)),26+j*49,70,46,32,'example-card')).join(''));
      await Banks.demo(s,desk.querySelectorAll('.example-card')[1],[26,23]);
    }
  }
  async function quake(q,i,s){
    if(i===2){add(grips(true));await push(s,.4,true);}
    if(i===3)await push(s,.88,true,.4);
    if(i===4){desk.querySelectorAll('.rock-grip').forEach(n=>n.remove());await move(1,true,.88,false,520);}
    if(i===5)add(tag('earthquake',75,10));
    if(i===6)await Blocks.waves();
    if(i===8){await melt(Banks.compare(block(0,true,.85),block(0,true,1)));await s.tap(add(put('',112,50,55,48)));}
  }
  async function where(q,i,s){
    if(i===1){await melt(map(0,['dots']));await ink('dots');}
    if(i===3){await melt(map(0,['dots','lines']));await ink('lines');}
    if(i===4){await melt(map(0,['lines','dots','marks']));await ink('marks');}
    if(i===5)await glow(add(light(AtlasPoints[0].Hawaii,8)));
    if(i===6){
      await melt(map(0,['lines','dots']));
      const root=one('.y-sheet');root.style.transformOrigin='49.5% 22%';
      await tween(root,[{scale:1},{scale:5}],1750);root.style.scale=5;
    }
    if(i===7)for(const [x,y] of [[74,27],[74.6,26.4],[73.8,25.8]])add(put('',x,y,.42,.42,'tiny-dot'),one('.y-sheet'));
    if(i===8){
      await melt(map()+Interior.hit('Canada',AtlasPoints[0].Canada)+Interior.hit('Andes',AtlasPoints[0].Andes));
      await s.tap(Field.el('Andes'));
    }
  }
  [inside,made,plates,mountains,opening,eruption,quake,where].forEach((act,j)=>Field.scenes[53+j]={setup,lines:DeepLines,act});
})();
