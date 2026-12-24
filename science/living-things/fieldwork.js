// One teaching sequence per activity. No stars, timers, DOM or saved data here.
// A scene is copied at the child's pace. Only the final, stationary question is scored.
const Fieldwork = (() => {
  'use strict';
  const {picture,tile,sheet,visitor,bird,pieces,part,seedling,branch,dates,caption,site,drop,sample,place}=FieldArt;
  const animals=['ladybird','snail','butterfly','robin','earthworm','fish','rabbit'];
  const gentle=['robin','fish','rabbit'];
  const visitors=small=>small?animals:gentle;
  const names={fish:'goldfish',pondSnail:'pond snail',crab:'shore crab'};
  const name=id=>names[id]||id;
  const article=id=>id==='earthworm'?'An':'A';
  const animalLine=id=>`${article(id)} ${name(id)} is an animal.`;
  const traits={
    ladybird:'spotted back',snail:'spiral shell',earthworm:'long, ringed body',
    butterfly:'wide, patterned wings',robin:'feathers and a beak',fish:'fins and tail',rabbit:'two long ears'
  };
  const partLabels={beak:'pointed bill',wing:'folded feathers',feet:'toes'};
  const actions={beak:'picked up the seed',wing:'opened out',feet:'held the branch'};
  const partHints={beak:'Find the beak on the head.',wing:'Find the wing on the side.',feet:'Which part has toes?'};
  const partsLine={beak:'The beak picked up the seed.',wing:'The wing opened out.',feet:'The toes held the branch.'};
  const space=(label,inner,cls='')=>`<button class="pp-key field-choice ${cls}" data-part="${label}">${inner}</button>`;
  const button=(name,el,cls='')=>`<button class="activity-tap ${cls}" aria-label="${name}" data-do>${el}</button>`;
  const pair=(arr,cls='')=>sheet(arr.join(''),'pair '+cls);
  const action=(id,html,key,line,result,model,after='',extra={})=>({id,html,key,line,result,model,after,actAt:0,...extra});
  const note=(id,html,line,extra={})=>({id,html,line,...extra});
  const join=(a,b)=>[...a,...b.filter(x=>!a.includes(x))];
  const slots=(count,state)=>{
    // Draw from a balanced bag and never keep one position for three turns.
    const history=state.positions||[];
    const recent=history.slice(-(history.length%(count*3)||count*3));
    const choices=Array.from({length:count},(_,i)=>i);
    const scores=choices.map(i=>recent.filter(x=>x===i).length+
      (history.at(-1)===i && history.at(-2)===i?20:0)+Math.random());
    return scores.indexOf(Math.min(...scores));
  };
  function choices(state,target,others,art,cls='') {
    const ids=others.slice();
    ids.splice(slots(ids.length+1,state),0,target);
    return pair(ids.map(id=>space(id,art(id))),cls);
  }
  const q=(id,target,html,line,hint,yes,shown,labels={},extra={})=>({id,target,html,line,hint,yes,shown,labels,...extra});
  function album(ids) { return pair(ids.map(id=>`<div class="portrait">${picture(id)}</div>`),'album'); }
  function discover(id) {
    const cover=id==='ladybird'?'lift the leaf':'open the window';
    return action(id,visitor(id),'Open',`A${id==='earthworm'?'n':''} ${name(id)} is here. Select Open.`,
      animalLine(id),[`I choose Open to ${cover}.`,`I can see ${article(id).toLowerCase()} ${name(id)}.`,'I found an animal.'],
      '',{effect:'opened',portrait:id,preview:picture(id)});
  }
  function garden(state,step,k,small) {
    const pool=visitors(small);
    const met=state.met.filter(id=>pool.includes(id));
    const scenes=[];
    const pending=pool.includes(state.pending)?state.pending:null;
    const fresh=!pending && pool.find(id=>!met.includes(id));
    let target=pending||fresh||pool[state.count%pool.length];
    if(!pending && !fresh && target===state.last) target=pool[(state.count+1)%pool.length];
    if(fresh) scenes.push(discover(target));
    const known=join(met,[target]);
    if(known.length===3 && !state.met.includes('strip')) scenes.push(note('strip',album(known),'You found three different animals.',{finish:true}));
    if(!state.met.includes('leaf')) scenes.push(note('leaf',tile(picture('leaf'),'single'),'This is a leaf.'));
    if((step>0||state.count>0)&&!state.met.includes('stone')) scenes.push(note('stone',tile(picture('stone'),'single'),'This is a stone.'));
    const named=step===1 && known.length>1;
    if(!pending && !fresh && step===2 && k%2===0) {
      const noLegs=pool.filter(id=>['earthworm','snail','fish'].includes(id)&&id!==state.last);
      target=noLegs[Math.floor(k/2)%noLegs.length]||target;
    }
    const other=known.filter(id=>id!==target);
    const foils=named?[other[k%other.length],k%2?'leaf':'stone']:step===2?['stone','leaf']:[state.count%2?'stone':'leaf'];
    const html=choices(state,target,foils,id=>picture(id),`portraits ${state.count%2?'reverse':''}`);
    const labels=Object.fromEntries([...pool,'leaf','stone'].map(id=>[id,`That’s ${article(id).toLowerCase()} ${name(id)}.`]));
    return {scenes,question:q(target,target,html,named?`Where is the ${target}?`:k%2?'Which one is an animal?':'Select the animal.',
      `Which one has ${traits[target]}?`,named?`Yes! The ${target}.`:'Yes! '+animalLine(target),animalLine(target),labels,
      {skill:named?'Naming garden animals':small?'Recognising animals':'Recognising birds, fish and rabbits'})};
  }

  function tryPart(id) {
    const key='Try the '+id;
    return action('try-'+id,bird(id),key,`What can the ${id} do?`,partsLine[id],
      [`I choose “${key}”.`,`I see how the ${id} ${actions[id]}.`],'',{effect:'moving'});
  }
  function fit(id,done) {
    const filled=join(done,[id]);
    return action('fit-'+id,sheet(bird('',done)+button('Add the '+id,part(id),'loose-part'),'fitting'),
      '',`Add the ${id} to the drawing.`,filled.length===3?'The drawing is complete.':`I can see the ${id}.`,
      [`I add the ${id} to my drawing.`,`I added the ${id}.`],bird('',filled),
      {fit:id,finish:filled.length===3?true:null});
  }
  // Target centres on the actual portraits (x,y,w,h in percentages).
  const birdMaps={
    robin:[380,307,[8,16,20,24],[56,39,41,29],[34,92,44,19]],
    pigeon:[437,370,[6,16,19,23],[51,53,50,40],[33,92,38,19]],
    mallard:[462,415,[9,22,21,18],[61,51,49,26],[43,91,38,20]],
    hen:[409,420,[7,17,19,17],[52,48,42,34],[43,93,54,17]],
    heron:[383,486,[14,9,31,14],[72,51,44,37],[39,94,52,14]]
  };
  const animalNames={robin:'robin',hen:'hen',heron:'grey heron',mallard:'mallard duck',pigeon:'woodpigeon'};
  function onBird(id,partName,flip,training=false) {
    const [w,h,...coords]=birdMaps[id];
    const zones=pieces.map((p,i)=>{
      const [x,y,width,height]=coords[i];
      const attr=training?'aria-hidden="true"':`data-part="${p}" aria-label="${partLabels[p]}"`;
      const tag=training?'span':'button';
      if(training&&p!==partName) return '';
      return `<${tag} class="spot ${training?'ring':''}" ${attr} style="left:${x}%;top:${y}%;width:${width}%;height:${height}%"></${tag}>`;
    }).join('');
    return tile(`<div class="whole-bird ${flip?'reverse':''}" style="--ratio:${w/h}">${picture(id)}${zones}</div>`,'bird-view');
  }
  function birds(state,step,k) {
    const scenes=[];
    const filled=pieces.filter(id=>state.met.includes('fit-'+id));
    const next=pieces.find(id=>!filled.includes(id));
    let target=next||pieces[(state.count+1)%3];
    if(!next && state.last===target) target=pieces[(state.count+2)%3];
    if(next) {
      if(!state.met.includes('try-'+next)) scenes.push(tryPart(next));
      if(next==='wing'&&!state.met.includes('fly')) scenes.push(note('fly',bird('wing').replace('motion-wing','motion-wing moving'),'A robin uses its wings to fly.'));
      scenes.push(fit(next,filled));
    }
    if(step===1&&!next) scenes.push(tryPart(target));
    const fitting=step===2 && k%5===0;
    const id=step<2?'robin':['robin','pigeon','mallard','hen','heron'][k%5];
    const flip=state.count%2===1;
    const rest=pieces.filter(p=>p!==target);
    const labels={beak:'That’s the beak.',wing:'That’s the wing.',feet:'Those are the feet.'};
    if(fitting) {
      const html=sheet(bird('',rest)+choices(state,target,rest,part,'parts'),'assembly');
      return {scenes,question:q('drawing',target,html,'Which part is missing?',
        partHints[target],`Yes! The ${target}.`,`The ${target} ${target==='feet'?'fit':'fits'} here.`,labels,{done:bird('',pieces)})};
    }
    if(id!=='robin'&&!state.met.includes(id+'-'+target))
      scenes.push(note(id+'-'+target,onBird(id,target,flip,true),`This ${animalNames[id]} has ${target==='feet'?'feet':'a '+target}.`));
    const functional=step===1;
    return {scenes,question:q(id,target,onBird(id,target,flip),functional?
      `Which part ${actions[target]}?`:`Select the ${target}.`,partHints[target],
      functional?'Yes! '+partsLine[target]:`Yes! The ${target}.`,functional?partsLine[target]:`Here ${target==='feet'?'are':'is'} the ${target}.`,labels,
      {skill:functional?'What bird parts do':'Finding bird parts'})};
  }

  const weekdays=[['Monday','Friday'],['Tuesday','Saturday'],['Thursday','Sunday']];
  function plantPair(index,grew,marks='') {
    const labels=weekdays[index%3];
    return pair([caption(labels[0],seedling(2,index)),caption(labels[1],seedling(grew?3:2,index)+marks)],'plants');
  }
  function visitPlant(i=0) {
    const [a,b]=weekdays[i%3];
    return action('visit-'+i,tile(caption(a,seedling(2,i)),'one-record'),b,
      `Two seed leaves on ${a}. Choose ${b}.`,'One new leaf has opened.',
      [`I see two leaves on ${a}.`,`I choose ${b}.`,'I see one new leaf.'],
      tile(caption(b,seedling(3,i)),'one-record unfolding'),{actAt:1});
  }
  const leafSpot=(id,tag,attrs='')=>`<${tag} class="spot leaf-${id}" ${attrs}></${tag}>`;
  function markLeaf(i,id) {
    const which=id==='new'?'new leaf':id==='left'?'left seed leaf':'right seed leaf';
    const marks=leafSpot(id,'button',`data-do aria-label="${which}"`);
    return action('mark-'+i+id,plantPair(i,true,marks),'',`Select the ${which} on ${weekdays[i][1]}.`,
      id==='new'?'This leaf opened later.':'This leaf was here before.',
      [`I select the ${which}.`,id==='new'?'It opened later.':'It was here before.'],'',{effect:'marked',finish:id==='new'?true:null});
  }
  function growth(state,step,k) {
    const scenes=[];
    const i=state.count%3;
    if(!state.met.includes('visit-0')) scenes.push(visitPlant());
    if(!state.met.includes('mark-0new')) scenes.push(markLeaf(0,'new'));
    if(step>0 && !state.met.includes('mark-1right')) {
      if(!state.met.includes('mark-1left')) scenes.push(markLeaf(1,'left'));
      scenes.push(markLeaf(1,'right'));
    }
    if(step===2) {
      const grew=k%4===1||k%4===2;
      if(!state.met.includes('same')) scenes.push(note('same',plantPair(2,false),'Here the same two leaves stayed open.'));
      const target=grew?'three':'two';
      const html=sheet(plantPair(i,grew)+choices(state,target,[grew?'two':'three'],
        x=>seedling(x==='two'?2:3,i),'counts'),'match-count');
      const date=weekdays[i][1];
      const result=grew?'One new leaf opened.':'No new leaf opened.';
      return {scenes,question:q('compare-'+i,target,html,`Which plant below matches ${date}?`,
        `How many leaves did you see on ${date}?`,'Yes! '+result,result,
        {two:'That plant has two leaves.',three:'That plant has three leaves.'})};
    }
    const target=k%3===1?'right':step===1&&k%3===0?'left':'new';
    const nodes=['left','right','new'].map(id=>leafSpot(id,'button',`data-part="${id}" aria-label="${id==='new'?'Upper':id} leaf"`)).join('');
    const date=weekdays[i][1];
    const line=target==='new'?`Which leaf is new on ${date}?`:`Select the ${target} seed leaf on ${date}.`;
    return {scenes,question:q('leaves-'+i,target,plantPair(i,true,nodes),line,
      target==='new'?'Which leaf has a jagged edge?':`Find the smooth leaf on the ${target}.`,
      target==='new'?'Yes! A new leaf.':'Yes! A seed leaf.',target==='new'?'This leaf opened later.':'This leaf was here before.',
      {new:'That’s the new leaf.',left:'That’s a seed leaf.',right:'That’s a seed leaf.'})};
  }

  const fruitView=(d,v)=>caption(dates[d],branch(d,v));
  const appleFacts=['The flower buds are closed.','The apple blossom is open.','A small apple has grown.','The apple is bigger.'];
  function dateTurn(d) {
    return action('date-'+d,tile(fruitView(d,0),'one-record'),dates[d+1],
      `${appleFacts[d]} Choose ${dates[d+1]}.`,appleFacts[d+1],
      [`I see buds in ${dates[d]}.`,`I choose ${dates[d+1]}.`,'I see blossom in spring.'],
      tile(fruitView(d+1,0),'one-record page-turn'),{actAt:1,finish:d===2});
  }
  function orchard(state,step,k) {
    const scenes=[];
    if(!state.met.includes('date-0')) scenes.push(dateTurn(0));
    if(step>=1) {
      if(!state.met.includes('date-1')) scenes.push(dateTurn(1));
      if(!state.met.includes('date-2')) scenes.push(dateTurn(2));
      if(!state.met.includes('fruit')) scenes.push(note('fruit',pair([fruitView(1,0),fruitView(3,0)]),'Only some flowers grow into apples.'));
    }
    if(step===2&&!state.met.includes('seasons')) scenes.push(note('seasons',pair([fruitView(1,1),fruitView(3,1)]),'Here, April is spring. August is summer.'));
    const sets=[
      [[1,0,'Which picture shows blossom?'],[0,1,'Select the closed buds.']],
      [[2,3,'Which apple did we see first?'],[3,2,'Which apple did we see later?']],
      [[1,3,'Which picture shows spring?'],[3,1,'Select the late summer picture.'],[1,2,'Where is the blossom?'],
       [3,0,'Which branch has the big apple?'],[0,3,'Which picture came before the flowers opened?'],[2,1,'Which picture came just after blossom?']]
    ];
    const [day,other,line]=sets[step][k%sets[step].length];
    const ids=['bud','blossom','young','large'];
    const target=ids[day],v=step===2?1+(Math.floor(k/2)%2):0;
    const art=id=>fruitView(ids.indexOf(id),v);
    const hints=['Find the tightly closed buds.','Find the open flowers.','Find the small apple.','Find the big apple.'];
    const facts=['Buds in March.','Blossom in April.','A small apple in June.','A bigger apple in August.'];
    return {scenes,question:q('branch-'+v,target,choices(state,target,[ids[other]],art,'apple-pair'),line,
      hints[day],'Yes! '+facts[day],facts[day],{[ids[other]]:facts[other]})};
  }

  const shore=i=>i===1||i===2;
  const siteName=i=>shore(i)?'shore':'pond';
  const saltName=i=>shore(i)?'salty':'fresh';
  const waterPic=(i,extra='')=>tile(site(i)+extra,'water-scene');
  function markWater(i) {
    return action('water-'+i,waterPic(i,button('Water',drop(),'water-marker')),'',
      `Select the water at the ${siteName(i)}.`,`There is water at the ${siteName(i)}.`,
      [`I see the ${siteName(i)}.`,'I select the water.','I marked the water.'],'',{effect:'marked',actAt:1});
  }
  function matchWater(i) {
    const specimen=shore(i)?'crab':'pondSnail';
    return action('sample-'+i,sheet(waterPic(i)+button(saltName(i)+' water',sample(shore(i)),'loose-sample'),'sampling'),'',
      `This ${siteName(i)} has ${saltName(i)} water. Choose the drop.`,
      `A ${name(specimen)} lives here.`,
      ['I choose the drop.','I can see the sample.'],
      waterPic(i,sample(shore(i))+`<div class="site-portrait">${picture(specimen)}</div>`));
  }
  const sites=(a,b)=>pair([place(a),place(b)],'sites');
  function water(state,step,k) {
    const scenes=[];
    const add=item=>{if(!state.met.includes(item.id)) scenes.push(item);};
    add(markWater(0));
    if(state.count||step) add(markWater(1));
    if(step>0) {
      add(matchWater(0));add(matchWater(1));
      add(note('both',sites(0,1),'Both have water. Only this shore has salty water.',{finish:true}));
    }
    if(step===0) {
      const i=k%4;
      // Equal rings, a different side on each view. Never use water colour as evidence of salt.
      const areas=[[[62,78],[14,43]],[[32,53],[79,27]],[[68,55],[14,83]],[[42,71],[78,30]]];
      const html=waterPic(i,areas[i].map(([x,y],j)=>
        `<button class="spot patch" aria-label="${x<50?'Left':'Right'} ring" data-part="${j?'land':'water'}" style="left:${x}%;top:${y}%"></button>`).join(''));
      return {scenes,question:q('water-'+i,'water',html,`Which ring is on the water?`,
        'Find the ring over the ripples.','Yes! Water.','Here is the water.',{land:['Those are reeds.','That’s a cliff.','Those are stones.','Those are trees.'][i]})};
    }
    const i=(step===1?[0,1]:[2,3,2,3,1,0])[k%(step===1?2:6)];
    const other=step===1?1-i:([2,3,0,1][i]);
    const target=siteName(i);
    if(step===2 && i>1) add(note('place-'+i,waterPic(i,sample(shore(i))),`This ${target} has ${saltName(i)} water too.`));
    const animal=step===2&&[2,3].includes(k%6);
    const specimen=shore(i)?'crab':'pondSnail';
    if(animal) scenes.push(note('animal-'+i,waterPic(i,sample(shore(i))+`<div class="site-portrait">${picture(specimen)}</div>`),
      `A ${name(specimen)} lives at this ${target}.`));
    const model=animal?picture(specimen):sample(shore(i));
    const html=sheet(`<div class="evidence">${model}</div>`+choices(state,target,[siteName(other)],id=>place(id===target?i:other),'sites'),'compare-sites');
    return {scenes,question:q('samples-'+i,target,html,animal?`Where does this ${name(specimen)} live?`:
      `Which place has ${saltName(i)} water?`,animal?`Select the ${target}.`:'Find the matching drop.',
      `Yes! The ${target}.`,`The ${target} has ${saltName(i)} water.`,{pond:'That’s the pond.',shore:'That’s the shore.'})};
  }

  const lessons=[null,null,garden,birds,growth,orchard,water];
  function lesson(plan,state,small) {
    const {scenes,question}=lessons[plan.stage](state,plan.step,state.steps[plan.step],small);
    return {scenes,question:{...question,plan,kind:'field'}};
  }
  function demo(stage,small) {
    return [null,null,()=>discover(visitors(small)[0]),()=>tryPart('beak'),visitPlant,()=>dateTurn(0),()=>markWater(0)][stage]();
  }
  return {lesson,demo,sites,fit,visitors};
})();
