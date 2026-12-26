(()=>{
  const {put,pic,bg,tag,one,add,desk,glow,tween,run,repeat,set,melt,teach}=YearFive;
  const {local,table,polar,follow,ground,sky,clock,tick,ball,sun,pose,paper,stars,move}=Orbit;
  const start=q=>q.stage===42||q.arrive;
  function setup(q){
    q.light=180;
    q.arrive=!document.querySelector('.last-desk[data-place="space"]');
    if(start(q))set(bg('world'));
    else if(q.stage===43)globe();
    else if(q.stage===44)Space.boat(true);
    else q.table=table(q.stage===45?'year':'month',180,{bars:true});
  }
  function globe(){
    return paper(pic('globe',75,50,74,74,'old-earth')+pic('house-pin',73,17,10,11,'uk'));
  }
  async function enter(q){
    const root=globe();
    const tile=add(put(bg('world'),75,50,150,100,'home-world'),root);
    await tween(tile,[{scale:1},{scale:.06,translate:'-51% -82%'}],1650);
    tile.remove();
    if(q.stage!==42)await tip();
  }
  async function tip(){
    const old=one('.old-earth');
    if(!old)return;
    const earth=add(ball('Earth',[75,50],74));
    pose(earth,180,90);
    await Promise.all([tween(earth,[{opacity:0},{opacity:1}],1300),tween(one('.uk'),[{opacity:1},{opacity:0}],1150)]);
    old.remove();one('.uk')?.remove();
  }
  async function meet(q,i,s){
    if(i===1)return enter(q);
    if(i===2){
      await tween(one('.old-earth'),[{rotate:'0deg'},{rotate:'-12deg'},{rotate:'0deg'}],1500);
      await tip();
    }
    if(i===3){
      const m=add(ball('Moon',[119,37],16));
      pose(m,190);
      add(tag('Moon',120,18));
      await tween(m,[{translate:'260% -50%'},{translate:'-50% -50%'}],1250);
    }
    if(i===4){
      one('.wt')?.remove();
      await tween(one('.Earth'),[{scale:1},{scale:.49,translate:'-21% -50%'}],850);
      Space.trio(180);
      add(tag('Sun',34,12));
      await tween(one('.sun-disc'),[{translate:'-120% -50%'},{translate:'-50% -50%'}],1650);
    }
    if(i===5){
      const row=add(put(repeat(100,()=>Earth.img('earth-top')),34,50,56,1,'earth-row'));
      await tween(row,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],1300);
    }
    if(i===6){
      one('.earth-row').remove();one('.wt')?.remove();
      await Promise.all(['.sun-disc','.Earth','.Moon'].map((c,j)=>{
        const node=one(c);node.style.transform='translateX('+[-7,9,44][j]+'%)';
        return tween(node,[{transform:'none'},{transform:node.style.transform}],1500);
      }));
    }
    if(i===7){await melt(ground());sky(one('.y-ground'),0);}
    if(i===8){Space.trio(180);await s.tap(one('.Earth'));}
  }
  function turnPath(t,from,to){
    const route=v=>polar(t.p,t.d*.30,t.a+from+v*(to-from));
    const stop=add(put('',...route(1),t.d*.27,t.d*.27,'turn-stop spin-pad'),t.root);
    const path=follow(t.earth,route,v=>{if(!Paper.still())t.paint(from+v*(to-from));},()=>{
      stop.remove();
      if(Paper.still())return t.turn(to,700);
    });
    path.tap=node=>node===stop;
    return path;
  }
  function roundPath(t,moon){
    const key=moon?'month':'year';
    const path=follow(moon?t.moon:t.earth,v=>t.route(key,v),v=>{
      if(!Paper.still())t.paint(0,moon?0:v,moon?v:0);
    },()=>Paper.still()?t.action(key,3200):undefined);
    path.duration=moon?5100:8900;
    if(Paper.still())path.segments=1;
    return path;
  }
  teach(43,['night','day','which'],'Turn the Earth.','Now it is night at our house.',(q,demo)=>
    turnPath(demo?q.table:local(q,{window:true}),0,180));
  teach(44,['up','high','down','when'],'Turn the Earth.','The Sun comes up.',(q,demo)=>
    turnPath(demo?q.table:local(q,{split:true,phase:180}),180,272));
  teach(45,['year','long','months','days'],'Move the Earth round the Sun.','One year has gone by.',(q,demo)=>
    roundPath(demo?q.table:table('year',q.light,{bars:true}),false));
  teach(46,['round','long'],'Move the Moon round the Earth.','About four weeks have gone by.',(q,demo)=>
    roundPath(demo?q.table:table('month',q.light,{bars:true}),true));
  async function turn(q,i,s){
    if(i===1&&!q.arrive)await tip();
    if(i===2){
      q.table=local(q);
      await tween(one('.sun-disc'),[{translate:'-170% -50%'},{translate:'-50% -50%'}],1500);
    }
    if(i===3){
      q.table=local(q,{window:true});
      await tween(one('.sky-hole-view'),[{scale:.05},{scale:1}],720);
    }
    if(i===8)one('.blue-pin')?.remove();
    if(i===4||i===8)await Hands.demo(s,'lesson43',q);
    if(i===5){await q.table.turn(0);await glow(one('.turn-sign'));}
    if(i===6){
      add(clock(23,80,31));one('.sky-hole-view').remove();
      await run(q.table.root,3450,t=>{q.table.paint(t*360);tick(desk,t);});
    }
    if(i===7)q.table=local(q,{tent:true});
  }
  async function seems(q,i,s){
    if(i===1)await Space.sailing(Space.boat(true));
    if(i===2)await Space.sailing(desk.firstChild,true);
    if(i===3)q.table=local(q,{phase:180,split:true});
    if(i===4||i===8)await Hands.demo(s,'lesson44',q);
    if(i===5)await q.table.turn(0);
    if(i===6)await q.table.turn(111);
    if(i===7){await glow(one('.turn-sign'));await q.table.turn(180);}
  }
  function timeTag(label,x,y,point){
    const [u,v]=point;
    add('<span class="time-tag">'+YearFive.svg('<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="#fff5ce" stroke-width=".55"/>')+tag(label,x,y)+'</span>');
  }
  async function year(q,i,s){
    if(i===1){
      q.table=table('year',180,{bars:true});
      await tween(one('.orbit-ring'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],1300);
    }
    if(i===2)await Hands.demo(s,'lesson45',q);
    if(i===3){timeTag('one year',26,20,polar(q.table.c,31,130));await glow(one('.y-strip'));}
    if(i===4){
      one('.time-tag').remove();
      timeTag('one day',131,30,polar(q.table.ep,15,-20));
      await q.table.action('day',3000);
    }
    if(i===5){
      const root=paper(put(ground(),38,50,66,56,'hill-view')+clock(111,50,54));
      sky(one('.y-ground'),0);
      await run(root,4000,t=>tick(root,t),4);
    }
    if(i===6){q.table=table('year',180,{bars:true});await q.table.action('all',4750);}
    if(i===7)await s.tap(add(put('',...q.table.spots.year,7,7)));
  }
  async function moon(q,i,s){
    if(i===1)q.table=table('month',180,{bars:true});
    if(i===2)await Hands.demo(s,'lesson46',q);
    if(i===3)timeTag('about four weeks',118,9,polar(q.table.ep,34,54));
    if(i===4){
      one('.time-tag').remove();
      const rays=add(YearFive.svg('<path d="M22 39L69 14 M75 18L75 26 M25 46L56 46" fill="none" stroke="#ffe9a3" stroke-width="2" stroke-dasharray="4 1"/>'));
      await tween(rays,[{opacity:0},{opacity:1}],1250);
    }
    if(i===5||i===6){
      set(ground(false,true));sky(one('.y-ground'),i===5?180:0);
      if(i===6)move(one('.ground-sun'),[122,25]);
    }
    if(i===7){q.table=table('both');await q.table.action('all',4800);}
    if(i===8)await s.tap(q.table.moon);
  }
  async function act(q,i,s){
    if(i===1&&q.arrive&&q.stage>42)await enter(q);
    await [meet,turn,seems,year,moon][q.stage-42](q,i,s);
  }
  for(let n=42;n<=46;n++)Field.scenes[n]={lines:SpaceLines,act,setup};
})();
