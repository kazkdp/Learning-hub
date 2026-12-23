const Climate=(()=>{
  const {ask,other}=Deep;
  const {variant,cycle}=YearFive;
  const zones=Zones.names,places=['rainforest','desert','tundra','grassland'];
  const habitats=[['land-rainforest','rainforest-top'],['land-desert','desert-rock'],['tundra','tundra-hills'],['grassland','prairie']];
  const tips=['It is near the Equator.','It has deserts.','The UK is in it.','It is near the Poles.'];
  const weather=[
    ['It is raining today.','world','rain'],
    ['It hardly ever rains here.','land-desert'],
    ['There is a storm this afternoon.','world','storm'],
    ['It is hot here all year, every year.','land-rainforest'],
    ['It was windy yesterday.','world','wind'],
    ['The winters here are usually cold.','land-ice'],
    ['The fog has gone now.','world'],
    ['It rains here in most months.','land-rainforest'],
    ['Look, it is snowing!','land-ice','snow'],
    ['The summers here are usually warm.','world'],
    ['It is very hot this morning.','desert-rock','sun'],
    ['Snow lies here all year, every year.','land-ice']
  ];
  ask(61,'sort',1,'sort','');
  ask(61,'today',2,'word','');
  ask(61,'strip',2,'pick','Which year belongs to this place?');
  ask(61,'long',3,'word','How long do we watch the weather to know the climate?','many years',['one day','one week'],'Climate is what it is usually like.','Many years.');
  ask(62,'find',1,'find','');
  ask(62,'carry',1,'make','');
  ask(62,'uk',1,'word','Which climate zone is the UK in?','temperate','polar tropical','It is not too hot and not too cold.','The UK is temperate.');
  ask(62,'place',2,'word','What is the climate here?');
  ask(62,'snow',3,'word','Why is there snow on this mountain?','It is very high.',['It is near a Pole.','It is a volcano.'],'Look where it is on the map.','High places are cold.');
  ask(62,'label',3,'label','Put the names on.');
  ask(63,'make',1,'make','');
  ask(63,'tap',1,'pick','');
  ask(63,'plant',2,'pick','Which plant grows in this climate?');
  ask(63,'why',3,'word','');
  ask(63,'where',3,'back','');
  function choose(pool,h,c,shuffle){
    const {stage:n,step}=pool[0];
    if(pool.length>1&&n>61&&h.length>=2&&h.slice(-2).every(t=>t.id.startsWith('s'+n+'-')&&t.kind==='make')){
      const k='break'+n;
      const j=step?(c[k]||0)%2:0;
      if(step)c[k]=(c[k]||0)+1;
      return pool.find(t=>t.id==='s'+n+'-'+(n===62?['uk','place']:['tap','plant'])[j]);
    }
    return YearFive.choose(pool,h,c,shuffle);
  }
  function vary(q,shuffle,count,c){
    const {stage:n,id,step,example,fixed}=q;
    q.place='climate';
    const odd=!!(count%2);
    const dry=()=>cycle(q,c,'dry-land',2)?'desert-rock':'land-desert';
    if(n===61){
      if(id==='s61-sort'){
        const i=example?0:fixed?1:(count+1)%(4+4*step);
        const climate=i%2;
        [q.line,q.land,q.effect]=weather[i];
        if(i===1)q.land=dry();
        variant(q,climate?'climate':'weather',[climate?'weather':'climate'],climate?'This is about many years.':'This is only a short time.',
          climate?'That is climate.':'That is weather.');
      }else if(id==='s61-today'){
        q.land=odd?'land-rainforest':dry();q.effect=odd?'sun':'rain';q.year=odd?'rainforest':'desert';
        variant(q,odd?'hot and wet':'very dry',[odd?'very dry':'hot and wet','icy cold'],'Look at the whole year.',
          odd?'The rainforest is hot and wet.':'The desert is very dry.',
          (odd?'The Sun is shining in the rainforest today.':'It is raining in the desert today.')+' What is the climate here?');
      }else if(id==='s61-strip'){
        const i=count%3,k=['desert','rainforest','ice'][i];
        q.land=i===0?dry():i===1?'land-rainforest':'land-ice';
        variant(q,k,other(['desert','rainforest','ice'],k),['It hardly ever rains there.','It rains there all year.','It is icy all year.'][i],
          ['Dry nearly all year.','Rain all year.','Icy all year.'][i]);
      }else q.land='world';
    }
    if(n===62){
      q.view=id==='s62-snow'||example?0:cycle(q,c,'zones-view',2);
      if(id==='s62-find'){
        const pool=step?zones:['tropical','polar','temperate'];
        const k=example?'polar':fixed?'tropical':pool[count%pool.length];
        variant(q,k,other(pool,k),tips[zones.indexOf(k)],'The '+k+' zone.','Tap the '+k+' zone.');
        if(example){q.choices=['polar','tropical'];q.yes='Yes! It is very cold there.';}
      }
      if(id==='s62-carry'){
        variant(q,odd?'polar':'tropical',[odd?'tropical':'polar','temperate'],odd?'Go near a Pole.':'Go near the Equator.',
          odd?'It is very cold here.':'It is hot all year here.',odd?'Find a place that is very cold.':'Find a place that is hot all year.');
        q.temperate=q.view?'UK':cycle(q,c,'mild',2)?'mild':'UK';
      }
      if(id==='s62-place'){
        const i=count%4,k=zones[i];
        q.land=i===1?dry():i===2?(cycle(q,c,'home-climate',2)?'flood-land':'world'):i===3?'land-ice':'land-rainforest';
        variant(q,k,other(zones,k),['Hot, with lots of rain.','Hardly any rain.','Not too hot, not too cold.','Ice all year.'][i],Field.capital(k)+'.');
      }
      if(id==='s62-label')Deep.label(q,zones,tips,shuffle);
    }
    if(n===63){
      const available=places.slice(0,step?4:3);
      if(id==='s63-make'||id==='s63-tap'){
        const make=q.kind==='make';
        const i=example?0:fixed?1:(count+(make?1:0))%available.length,k=places[i];
        let rest=other(available,k);
        if(make&&step<2)rest=rest.filter(v=>![k,v].includes('grassland')||![k,v].includes('rainforest'));
        if(make&&step===1&&rest.length===3)rest=other(rest,Math.floor(count/4)%2?'rainforest':'grassland');
        const hint=make?['It needs lots of rain and heat.','It hardly ever rains there.','It is very cold there.','It needs some rain, not a lot.']:
          ['It is full of tall trees.','It is dry and has few plants.','The plants are low, and it is cold.','It is covered in long grass.'];
        const name=(make?i<2?'a ':'':'the ')+k;
        variant(q,k,rest,hint[i],Field.capital(name)+'.',(make?'Make ':'Tap ')+name+'.');
        if(example){q.choices=['rainforest','tundra'];q.line='Make a rainforest grow.';q.yes='Yes! Hot, with lots of rain.';}
      }else if(id==='s63-why'){
        q.habitat=odd?'desert':'tundra';
        variant(q,odd?'It hardly ever rains.':'It is too cold.',odd?['It rains every day.','It is always cold.']:['It is too hot.','It rains too much.'],
          odd?'Think of the desert.':'Look at the snow.',odd?'It has to save water.':'It is too cold for most trees.',
          odd?'Why does the cactus keep water in its stem?':'Why do so few trees grow in the tundra?');
      }else{
        const i=count%3,k=places[i],plant=id==='s63-plant';
        variant(q,k,other(places.slice(0,3),k),plant?['It is hot, and it rains all year.','It hardly ever rains.','It is very cold nearly all year.'][i]:
          ['It is hot and wet near the Equator.','Look for the dry zone.','It is very cold near the Pole.'][i],
          plant?['The tall tree.','The cactus.','The low tundra plant.'][i]:['Near the Equator.','In the dry zone.','In the far north.'][i],
          plant?q.line:'Where does the '+k+' go?');
      }
    }
  }
  // Advance only the picture lists used in this turn, after choosing the alternatives.
  function paint(q,counts){
    q.paint={};
    const visible=q.id==='s63-make'||q.id==='s63-tap'?q.choices:[q.habitat||q.answer];
    for(const k of visible){
      const key='plants-'+k;
      let j=(counts[key]||0)%4;
      if(q.habitat==='desert'&&j%2===0)j++;
      q.paint[k]=[habitats[places.indexOf(k)][j%2],j>=2];
      if(!q.example)counts[key]=j+1;
    }
  }
  const base='world land-rainforest land-ice land-desert desert-rock sun rays drop flake';
  YearFive.assets[61]=base+' cloud storm wind';
  YearFive.assets[62]=base+' house-pin earth-flat earth-flat-climate earth-west earth-west-climate globe snow-peak flood-land';
  YearFive.assets[63]=base+' bare-land rainforest-top tundra tundra-hills grassland prairie rain-tree cactus tundra-plant earth-flat earth-flat-climate house-pin';
  for(let n=61;n<=63;n++)Field.lessons[n]={choose,vary,draw:q=>n===62?Zones.draw(q):Growing.draw(q)};
  Field.lessons[63].deal=paint;
  return {places,habitats};
})();
