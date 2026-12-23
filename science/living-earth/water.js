// Choose pictures only for the turn actually dealt. A shared cursor per
// list prevents repeating e.g. the cup as both answer and next distractor.
const Water=(()=>{
  const {add,lessons,capital,desk,answers}=Field;
  add(33, "vapour", 1, "pick", "water vapour", "Tap the water vapour.", "The dots show it in the air.", "Yes! Water vapour.", ["ice","water"]);
  add(33, "ice", 1, "pick", "ice", "Tap the ice.", "It is hard and cold.", "Yes! Ice.", ["water","water vapour"]);
  add(33, "water", 1, "pick", "water", "Tap the water.", "It is wet.", "Yes! Water.", ["water vapour","ice"]);
  add(33, "word", 2, "word", "ice", "What is this?", "", "Yes! It is ice.", ["water","water vapour"]);
  add(33, "melt", 2, "word", "water", "The ice melts. What is it now?", "It is wet.", "Yes! It is water.", ["ice","water vapour"]);
  add(33, "dry", 3, "word", "water vapour", "The puddle dries. What is it now?", "It went into the air.", "Yes! It is water vapour.", ["ice","water"]);
  add(33, "see", 3, "word", "water vapour", "Which one can't I see?", "It is in the air.", "Yes! I can't see water vapour.", ["ice","water"]);
  add(34, "shape", 1, "pick", "solid", "Which one keeps its shape?", "It is hard.", "Yes! A solid keeps its shape.", ["liquid","gas"]);
  add(34, "pours", 1, "pick", "liquid", "Which one pours?", "It can fill a cup.", "Yes! A liquid pours.", ["solid","gas"]);
  add(34, "spreads", 1, "pick", "gas", "Which one spreads out?", "Look for the dots.", "Yes! A gas spreads out.", ["solid","liquid"]);
  add(34, "sort", 2, "sort", "solid", "What is it?", "It keeps its shape.", "Yes! It is a solid.", ["liquid","gas"]);
  add(34, "ice", 3, "word", "a solid", "What is ice?", "", "Yes! Ice is a solid.", ["a liquid","a gas"]);
  add(35, "melt", 1, "make", "sunny sill", "Make the ice melt.", "It needs to be warm.", "Yes! It melts into water.", ["freezer"]);
  add(35, "freeze", 1, "make", "freezer", "Make the water freeze.", "It needs to be very cold.", "Yes! It freezes into ice.", ["sunny sill"]);
  add(35, "word", 2, "word", "melting", "Is it melting or freezing?", "It is getting warmer.", "Yes! It is melting.", ["freezing"]);
  add(35, "zero", 3, "pick", "0", "Which cup will freeze?", "Water freezes at 0 degrees.", "Yes! Water freezes at 0 degrees.", ["20","30"]);
  add(35, "next", 3, "word", "it freezes", "Water gets colder and colder. What does it do?", "Think of the freezer.", "Yes! It freezes into ice.", ["it melts","it dries up"]);
  add(36, "first", 1, "pick", "warm", "Which dries first?", "Warm water dries faster.", "Yes! The warm one.", ["cool"]);
  add(36, "faster", 1, "make", "Sun", "Make the puddle dry faster.", "It needs to be warmer.", "Yes! The Sun dries it.", ["cloud"]);
  add(36, "where", 2, "word", "in the air", "Where is the water now?", "Think of the dots.", "Yes! It is in the air.", ["gone for ever","in the Sun"]);
  add(36, "word", 2, "word", "evaporation", "What is this called?", "Water is going into the air.", "Yes! Evaporation.", ["melting","freezing"]);
  add(36, "salt", 3, "word", "the salt", "What stays in the sea?", "The sea is salty.", "Yes! The salt stays behind.", ["the vapour","the cloud"]);
  add(37, "cold", 1, "pick", "cold", "Which one is cold?", "Drops form on cold things.", "Yes! It has drops on it.", ["dry"]);
  add(37, "from", 1, "word", "the air", "Where did the drops come from?", "The juice is orange. The drops are clear.", "Yes! From the air.", ["inside the glass","the rain"]);
  add(37, "word", 2, "word", "condensation", "What is this called?", "Vapour is turning into drops.", "Yes! Condensation.", ["melting","freezing"]);
  add(37, "cloud", 2, "word", "tiny drops", "What is a cloud made of?", "Rain falls from it.", "Yes! Tiny drops of water.", ["cotton wool","smoke"]);
  add(37, "sort", 3, "sort", "evaporation", "Which is it?", "The water goes into the air.", "Yes! Evaporation.", ["condensation"]);
  add(38, "river", 1, "pick", "sea", "What happens next?", "The river runs downhill.", "Yes! It is back in the sea.", ["cloud","ice"]);
  add(38, "sea", 1, "pick", "air", "What happens next?", "The Sun warms it.", "Yes! It goes up into the air.", ["rain","river"]);
  add(38, "air", 1, "pick", "cloud", "What happens next?", "It is cold high up.", "Yes! It is in a cloud.", ["sea","river"]);
  add(38, "cloud", 1, "pick", "rain", "What happens next?", "The drops are heavy.", "Yes! It rains.", ["sea","air"]);
  add(38, "gap", 2, "order", "sea", "Which picture goes here?", "", "", []);
  add(38, "again", 2, "word", "yes", "Can this drop rain again?", "It goes round and round.", "Yes! It is the same water.", ["no"]);
  add(38, "stop", 2, "word", "no", "Does the water cycle stop?", "It goes round and round.", "That's right. It goes on and on.", ["yes"]);
  add(38, "all", 3, "order", "sea", "Put the journey in order.", "", "Yes! That is the water cycle.", []);
  add(39, "evaporation", 1, "label", "evaporation", "What is this called?", "Water goes up into the air.", "Yes! Evaporation.", ["condensation","precipitation"]);
  add(39, "condensation", 1, "label", "condensation", "What is this called?", "Vapour turns into drops.", "Yes! Condensation.", ["precipitation","evaporation"]);
  add(39, "precipitation", 1, "label", "precipitation", "What is this called?", "Water falls from the clouds.", "Yes! Precipitation.", ["evaporation","condensation"]);
  add(39, "falls", 2, "pick", "rain", "Which one is precipitation?", "It falls from the clouds.", "Yes! Rain is precipitation.", ["puddle","river","washing"]);
  add(39, "means", 3, "word", "evaporation", "Water goes up into the air.", "Think of a puddle drying.", "Yes! Evaporation.", ["condensation","precipitation"]);

  const materials=['solid','liquid','gas'], states=['ice','water','water vapour'];
  const terms=['evaporation','condensation','precipitation'];
  const meanings=['Water goes up into the air.','Vapour turns into drops.','Water falls from the clouds.'];
  const tips=['It keeps its shape.','It pours.','It spreads out.'];
  const lists={
    ice:['ice','icicles','frozen-puddle'], water:['puddle','river','cup','rain'],
    'water vapour':['drying','sea-air','washing-air'],
    solid:['stone','brick','spoon','ice'], liquid:['jug','milk','cup'], gas:['balloon','ball','drying'],
    melting:['lolly','snowball','icicles'],freezing:['puddle','tray-water','cup'],
    warm:['puddle','washing','prints'],cold:['juice','window','bottle'],
    evaporation:['puddle','washing','sea'],condensation:['juice','window','cloud'],
    rivers:['world','waters','world-above','forest-river'],branches:['waters','forest-river'],
    falls:['rain','snow','sleet','hail'],lands:['world','lakes','palms']
  };
  let cursors={},labelled={};
  function load(data){
    cursors={}; labelled={};
    for(const [key,bag] of [['cursors',cursors],['labelled',labelled]])
      for(const [name,n] of Object.entries(data?.[key]||{}))
        if(Number.isSafeInteger(n)&&n>=0)bag[name]=n;
  }
  const save=()=>({cursors,labelled});
  function take(key,force){
    const list=lists[key],i=force?list.indexOf(force):(cursors[key]||0)%list.length;
    cursors[key]=i+1;
    return list[i];
  }
  const loaded=new Set();
  function preload(n){
    const assets={
      33:'ice icicles frozen-puddle cup',34:'table jug bowl juice-bowl milk spoon brick balloon flat-balloon ball',
      35:'table table-freezer cup frozen-cup dripping tray-water tray-ice frozen-puddle',
      36:'washing salt',37:'table table-fridge juice wet-juice window wet-window bottle wet-bottle',
      38:'drop cloud',39:'lakes palms hail',40:'world-above waters forest-river lips',41:'waters forest-river bank-building boat'
    };
    for(const k of (assets[n]||'').split(' '))if(k&&!loaded.has(k)){
      loaded.add(k);new Image().src=Earth.art(k);
    }
  }
  function vary(q,shuffle,count,counts,history){
    const n=q.stage,i=count%3;
    q.place=({33:'path',34:'table',35:'table',36:'path',37:'table',38:'world',39:'world'})[n];
    const rotate=(list,index=i)=>{
      q.answer=list[index];q.others=list.filter(k=>k!==q.answer);
    };
    switch(q.id){
      case 's33-word':
        rotate(states); q.tip=['It is hard and cold.','It is wet.','The dots show it in the air.'][i];
        q.yes='Yes! It is '+q.answer+'.';break;
      case 's33-see':q.place='world';break;
      case 's34-sort':
        rotate(materials);q.tip=tips[i];q.yes='Yes! It is a '+q.answer+'.';
        if(i===2)q.line='What is the air?';break;
      case 's34-ice':
        rotate(materials.map(k=>'a '+k));q.tip=tips[i];q.picture=['ice','cup','drying'][i];
        q.line='What is '+states[i]+'?';q.yes='Yes! '+capital(states[i])+' is '+q.answer+'.';break;
      case 's35-word':
        rotate(['melting','freezing'],q.step?count%2:Math.floor(Math.random()*2));
        if(q.answer==='freezing')q.tip='It is getting colder.';
        q.yes='Yes! It is '+q.answer+'.';break;
      case 's36-first':if(q.example)q.line='Which puddle dries first?';break;
      case 's37-cold':if(q.example)q.line='Which glass is cold?';break;
      case 's37-sort':
        rotate(terms.slice(0,2),count%2);
        q.tip=count%2?meanings[1]:'The water goes into the air.';
        q.yes='Yes! '+capital(q.answer)+'.';break;
      case 's39-means':
        rotate(terms);q.line=meanings[i];
        q.tip=['Think of a puddle drying.','Think of the cold glass.','Think of rain.'][i];
        q.yes='Yes! '+capital(q.answer)+'.';break;
    }
    if(n===38)Cycle.vary(q,count,shuffle);
    if(q.example&&[33,34].includes(n))q.choices=n===33?states:materials;
    if(q.example&&n===38)q.choices=['rain','sea'];
  }
  function deal(q){
    if(q.example){
      if(q.stage===34)Object.assign(q,{line:'Tap the one that pours.',yes:'Yes! Juice pours.'});
      if(q.stage===39)q.choices=terms.slice();
    }
    if([33,34].includes(q.stage)&&q.kind==='pick'){
      q.pictures={};
      for(const k of q.choices)q.pictures[k]=take(k,q.example?lists[k][0]:null);
      // The sea is water too, and a ball keeps its shape: never a wrong
      // answer that could be right.
      if(q.id==='s33-water'&&q.pictures['water vapour']==='sea-air')q.pictures['water vapour']='washing-air';
      if(q.id==='s34-shape'&&q.pictures.gas)q.pictures.gas='drying';
    }
    if(q.id==='s35-word'&&!q.step)q.picture=q.answer==='melting'?'frozen-cup':'cup';
    else if(q.id==='s33-word'||q.kind==='sort'||q.id==='s35-word')q.picture=take(q.answer);
    if(q.id==='s36-first'||q.id==='s37-cold')q.picture=take(q.answer,q.example?lists[q.answer][0]:q.fixed?(q.stage===36?'washing':'window'):null);
    if(q.id==='s36-word')q.picture=take('evaporation');
    if(q.id==='s37-word')q.picture=take('condensation');
    if(q.id==='s39-falls'){
      q.answer=take('falls');q.right=[q.answer];q.choices[q.choices.indexOf('rain')]=q.answer;
      q.yes='Yes! '+capital(q.answer)+' is precipitation.';
    }
    if(q.stage===39&&q.kind==='label')q.place=take('lands',q.example?'world':null);
    if(q.stage===39&&q.kind!=='pick')q.readAll=true;
    if(q.id==='s36-salt'||q.picture==='sea')q.place='coast';
    if(q.id==='s35-word'&&['icicles','puddle'].includes(q.picture))q.place='path';
    if(q.picture==='cloud'||q.id==='s37-cloud')q.place='world';
    q.shown=q.yes.replace(/^Yes! /,'');
  }
  function help(item,active,guard){
    if(item.q.id==="s47-word"){
      const hint=()=>{if(active()&&!item.busy&&!item.scored){Field.mark("weathering","is-hint");guard.noteHint();item.prompted=true;}};
      if(item.q.firstWord)hint();else setTimeout(hint,5000);
      return;
    }
    const {q}=item;
    if(q.stage!==39||q.kind!=='label'||q.example)return;
    const name=q.answer,n=labelled[name]||0;
    const glow=()=>{
      if(!active()||item.busy||item.scored)return;
      Field.mark(name,'is-hint');guard.noteHint();item.prompted=true;
    };
    if(!n)glow();
    else if(n<4)setTimeout(glow,5000);
  }
  function remember(item,right){
    const {q}=item;
    if(q.stage!==39||q.kind!=='label'||q.example)return;
    const k=q.answer;
    labelled[k]=Math.max(1,labelled[k]||0)+Number(right&&!item.prompted);
  }
  async function draw(q){
    if(q.stage<38)await Experiments.draw(q);
    else await Cycle.draw(q);
  }
  for(let n=33;n<=39;n++)lessons[n]={vary,deal,draw};
  return {take,preload,load,save,help,remember,terms,lists};
})();
