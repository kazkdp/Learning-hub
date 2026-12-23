(()=>{
  const {bg,put,pic,set,melt,one,desk,tag,add,tween,glow,sheet,run}=YearFive;
  const {tile,strip,sky}=Growing;
  const {map}=Zones;
  const insert=html=>add(html,desk.firstElementChild);
  const day=(k,x,y)=>put(sheet(k==='rain'?WaterArt.falls('rain'):pic(k==='sun'?'Sun':k,75,50,120,85)),x,y,34,25,'days-card');
  const pile=(x=75)=>[0,1,2,3].map(i=>strip('desert',x+i*1.6,66+i*4,x===75?112:81)).join('');
  async function weather(q,i,s){
    if(i===1)insert(sky('rain'));
    if(i===2){
      for(const [j,k] of ['rain','sun','wind'].entries()){
        const node=insert(day(k,32+43*j,73));
        await tween(node,[{transform:'translateY(-320%)'},{transform:'none'}],620);
      }
    }
    if(i===3){
      await melt(bg('land-desert')+sky('rain'));
      await tween(one('.day-cloud'),[{transform:'translateX(140%)'},{transform:'none'}],820);
    }
    if(i===4){
      await melt(bg('land-desert')+sky('sun')+strip('desert'));
      await tween(one('.months'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],2050);
    }
    if(i===5)await melt(bg('land-desert')+sky('sun')+pile());
    if(i===6)insert(tag('climate',75,49));
    if(i===7)await melt(bg('land-desert')+day('rain',25,70)+pile(95));
    if(i===8){
      await melt(put('weather',38,69,60,43,'demo-tray')+put('climate',112,69,60,43,'demo-tray')+
        put('It is raining today.',75,19,54,16,'climate-line'));
      await Banks.demo(s,one('.climate-line'),[38,62]);
    }
  }
  async function zones(q,i,s){
    const order=['tropical','polar','temperate','dry'],pos=[[23,78],[121,92],[32,9],[120,12]];
    if(i===1){
      await melt(await map(0,[],false,false));
      await melt(await map(0,[],true,false));
    }
    if(i>=2&&i<=5){
      const names=order.slice(0,i-1);
      const tags=names.map((k,j)=>Interior.callout(k,Zones.points()[k],pos[j])).join('');
      await melt(await map(0,names,true,false)+tags);
      await glow(one('.y-sheet').lastElementChild);
    }
    if(i===6){
      await melt(await map()+Interior.light(AtlasPoints[0].peak,9));
      one('.lit-part')?.remove();const peak=insert(put(bg('snow-peak'),75,50,150,100));
      await tween(peak,[{transform:'translate(10%,1%) scale(.02)'},{transform:'none'}],1350);
    }
    if(i===7)await Hands.demo(s,'lesson62',q);
    if(i===8){one('.trip-therm')?.remove();await melt(await map());await s.tap(insert(Interior.light(Zones.points().polar)));}
  }
  const lands=['land-rainforest','desert-rock','grassland','tundra'];
  async function plants(q,i,s){
    if(i===1){
      await melt(await map());
      const land=insert(put(bg('bare-land'),75,50,150,100));
      await tween(land,[{transform:'translate(-14%,4%) scale(.05)'},{transform:'none'}],1550);
    }
    if(i>=2&&i<=5){
      const k=['rainforest','desert','grassland','tundra'][i-2];
      await melt(bg('bare-land')+tile(k,26,24,43));
      await Banks.demo(s,one('.climate-tile'),[75,60],920);
      await Growing.grow(bg(lands[i-2]));
    }
    if(i===6){
      await melt(bg('desert-rock'));
      const plant=insert(pic('cactus',31,58,28,44));
      await tween(plant,[{scale:1},{scale:1.42,transform:'translateY(-14%)'},{scale:1}],1800);
    }
    if(i===7){
      await melt(await map());
      for(const [j,k] of ['Amazon','Sahara','grass','north'].entries()){
        const card=insert(put(bg(lands[j]),...AtlasPoints[0][k],20,14,'example-card'));
        await tween(card,[{scale:2,opacity:0,transform:'translateY(-80%)'},{scale:1,opacity:1}],640);
      }
    }
    if(i===8)await Hands.demo(s,'lesson63',q);
  }
  [weather,zones,plants].forEach((act,j)=>{
    Field.scenes[61+j]={lines:ClimateLines,act,setup(){set(j===0?bg('world'):j===1?Interior.globe():Atlas.map());}};
  });
})();
