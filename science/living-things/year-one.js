// Year 1. Each row introduces a new example before asking for it.
// Prompts, model, assistance, retry and result share the same frozen pieces.
const YearOne = (() => {
  'use strict';
  const {pic,mat,piece,button,face,lens,twig,calendar,plant,fruit,skin,milk,fin}=Workshop;
  const info={
    daisy:['daisy','White petals surround its yellow centre.'],
    dandelion:['dandelion','Its leaves have jagged edges.'],
    buttercup:['buttercup','It has five shiny petals.'],
    tulip:['tulip','The flower is shaped like a cup.'],
    sunflower:['sunflower','It has a wide centre.'],
    rose:['rose','The petals curl around each other.'],
    oak:['English oak','Its leaf has rounded lobes.','acorn'],
    chestnut:['horse chestnut','Its leaflets spread like fingers.','conker'],
    holly:['holly','This leaf has prickly points.','berries'],
    birch:['birch','This tree loses its leaves in autumn.'],
    pine:['Scots pine','It keeps needles in winter.'],
    trout:['brown trout','It has fins.','fish'],fish:['goldfish','It has fins.','fish'],carp:['carp','It has fins.','fish'],
    robin:['robin','It has feathers.','bird'],mallard:['duck','It has feathers.','bird'],pigeon:['pigeon','It has feathers.','bird'],
    rabbit:['rabbit','It has long ears and fur.','mammal'],cat:['cat','It has fur.','mammal'],dog:['dog','It has fur.','mammal'],
    frog:['common frog','This adult has no tail.','amphibian'],newt:['smooth newt','This adult has a long tail.','amphibian'],
    snake:['grass snake','It has scales and no legs.','reptile'],lizard:['common lizard','It has dry scales and four legs.','reptile'],
    budgie:['budgie','It has wings.','bird'],owl:['barn owl'],horse:['horse'],heron:['heron'],lion:['lion'],cow:['cow'],
    blackbird:['blackbird'],badger:['badger'],pig:['pig'],bean:['bean plant'],poppy:['poppy'],apple:['apple tree'],
    strawberry:['strawberry plant'],cherry:['cherry tree'],tomato:['tomato'],pea:['pea pod'],carrot:['carrot'],lettuce:['lettuce']
  };
  const name=id=>info[id]?.[0]||id;
  const group=id=>info[id][2];
  const article=id=>(/^[aeiou]/i.test(id)?'an ':'a ')+id;
  const diet={
    rabbit:['herbivore','grass','lettuce','grass and leaves'],cow:['herbivore','grass','grain','grass and grain'],
    horse:['herbivore','grass','grain','grass and grain'],owl:['carnivore','mouse','robin','mice and small birds'],
    lion:['carnivore','meat','bone','meat from large animals'],heron:['carnivore','minnow','frog','fish and frogs'],
    blackbird:['omnivore','fruit','earthworm','berries and worms'],badger:['omnivore','fruit','earthworm','berries and worms'],
    pig:['omnivore','grain','earthworm','grain and worms']
  };
  const groupLine={herbivore:'A herbivore eats plants.',carnivore:'A carnivore eats other animals.',omnivore:'An omnivore eats plants and animals.'};
  const foods=id=>diet[id].slice(1,3).map(food).join('');
  function food(id) {
    if(id==='meat'||id==='bone') return `<svg viewBox="0 0 150 100" aria-hidden="true"><path fill="#bd674e" stroke="#ffdfb4" stroke-width="7" d="M17 52Q31 2 77 17T134 76Q123 99 85 80T27 80Q10 74 17 52Z"/><ellipse cx="${id==='bone'?85:58}" cy="45" rx="17" ry="12" fill="#fae4c6"/></svg>`;
    return pic(id);
  }
  const paired=(a,b)=>`<span class="duo">${a}${b}</span>`;
  const withRecord=(body,record)=>piece(body,[50,32,91,58])+piece(record,[50,81,91,34],'evidence');
  const withName=(body,id)=>face(name(id),body);
  const groupFact=id=>`The ${name(id)} is ${article(group(id))}.`;
  const bloom=(id,variant)=>variant && ['tulip','sunflower','rose'].includes(id)?id+'2':id;
  const animalDetail=id=>group(id)==='bird'?pic('feather'):fin();
  const young=id=>pic(id==='frog'?'tadpole':'larva');
  const winter=id=>['holly','pine'].includes(id);
  const dates=id=>paired(calendar(id,false),calendar(id,true));
  const gentle=()=>typeof Kit!=='undefined' && Kit.setting('living-things:gentle')===true;
  function models(ref,step) {
    switch(ref) {
      case '7': return ['daisy','dandelion',...(step===2?['buttercup']:[])];
      case '8': return ['tulip','sunflower',...(step===2?['rose']:[])];
      case '9': return ['oak','chestnut',...(step===2?['holly']:[])];
      case '10': return ['bean','sunflower','poppy'].slice(0,step+1);
      case '11': return ['strawberry','apple','cherry'].slice(0,step+1);
      case '11b': return ['tomato','pea','carrot','lettuce'].slice(0,[1,2,4][step]);
      case '12': return ['oak','holly','birch','pine'].slice(0,[1,2,4][step]);
      case '13': return ['robin','trout','mallard','fish','carp','pigeon'].slice(0,2+2*step);
      case '14': return ['rabbit','cat','dog'].slice(0,step+1);
      case '15': return step?['frog','newt']:['frog'];
      case '15b': return [...(gentle()?[]:['snake']),'lizard','newt'].slice(0,step===2?3:step+1);
      case '16': return ['fish','budgie','cat','lizard','frog','robin'].slice(0,2+2*step);
      case '17': return ['rabbit','owl','cow','lion','horse','heron'].slice(0,2+2*step);
      case '18': return ['blackbird','rabbit','badger','pig','owl'].slice(0,[2,3,5][step]);
    }
  }

  function encounter(ref,id) {
    let body=pic(id), detail, result, action, kind='flap', whole=false;
    const subject=name(id);
    switch(ref) {
      case '7': case '8':
        action=id==='dandelion'?'Open the leaf window.':'Open the flower window.';
        detail=lens(id,id==='dandelion'?[28,68,220]:undefined);
        result=info[id][1];
        break;
      case '9':
        action='Slide the leaf onto the branch.';
        body=twig(id,group(id)); detail=pic(id);
        result=({oak:'Acorns grow on oaks.',chestnut:'Conkers grow on horse chestnut trees.',holly:'This holly has berries.'})[id]+' '+info[id][1]; kind='join';
        break;
      case '10':
        action='Lift the soil cover.'; body=plant(id);
        result='The roots branch out in the soil.';
        kind='soil'; whole=true;
        break;
      case '11':
        action=id==='strawberry'?'Trace the stem.':'Trace the trunk.';
        body=plant(id,id==='strawberry'?'stem':'trunk'); whole=true; kind='path';
        result=id==='strawberry'?'The stem holds up the flower.':'The trunk is a woody stem. The flowers are blossom.';
        break;
      case '11b':
        if(['tomato','pea'].includes(id)) {
          action=id==='pea'?'Open the pod.':'Open the tomato.';
          body=fruit(id); kind=id; whole=true;
          result=id==='pea'?'The peas are seeds.':'A tomato is a fruit. The seeds are inside.';
        } else {
          action='Open the food window.'; detail=lens(id,id==='carrot'?[31,69,174]:[50,50,160]);
          result=id==='carrot'?'We eat the carrot root.':'We eat lettuce leaves.';
        }
        break;
      case '12':
        action='Turn the wheel to winter.'; body=calendar(id,false); detail=calendar(id,true);
        kind='wheel';
        result=winter(id)?'Evergreen trees keep leaves in winter.': 'This tree loses its leaves. It is deciduous.';
        break;
      case '13':
        action='Open the close-up.'; detail=animalDetail(id);
        result=info[id][1]+' '+groupFact(id); break;
      case '14':
        action='Open the family picture.'; detail=withRecord(pic(id+'Family'),milk());
        result=groupFact(id)+' Mammal mothers make milk for their young.'; break;
      case '15':
        action='Open the pond window.'; detail=young(id);
        result=groupFact(id)+(id==='frog'?' Its young are tadpoles.':' Its young have feathery gills.'); break;
      case '15b':
        action='Open the skin window.'; detail=skin(id);
        result=(id==='newt'?'It has smooth skin.': 'It has dry scales.')+' '+groupFact(id); break;
      case '16':
        action='Slide the animal onto its outline.'; kind='join';
        detail=pic(id);
        result=({fish:'The goldfish has fins.',budgie:'A budgie has wings.',cat:'A cat has four legs and a tail.',lizard:'This lizard has four legs and a tail too.',frog:'This frog has bare skin.',robin:'The robin has feathers.'})[id];break;
      case '17': case '18':
        action='Open the food strip.'; detail=paired(...diet[id].slice(1,3).map(food));
        result=`The ${subject} eats ${diet[id][3]}. ${groupLine[diet[id][0]]}`;break;
    }
    const target=({wheel:'January',soil:'Lift',path:'↑'})[kind]||'Open';
    let art;
    if(whole) {
      const bounds={soil:[50,80,100,40],path:[50,74,25,43],pea:[50,48,91,45],tomato:[50,50,68,96]};
      art=body+button(`<b>${target}</b>`,bounds[kind],'slide shutter '+kind,'',action);
    } else {
      if(kind==='join') {
        art=piece(withName(body,id),[26,50,45,87],'mounted join-base')+
          button(detail,[74,45,40,64],'slide shutter join','',action);
      } else {
        art=piece(kind==='wheel'?body:withName(body,id),[26,50,45,87],'mounted')+
          piece(detail,[74,50,45,87],'mounted')+
          button(`<b>${target}</b>`,[74,50,45,87],'slide shutter '+kind,'',action);
      }
    }
    const title=id==='lettuce'?'This is a lettuce leaf.':`This is ${article(subject)}.`;
    return {id,html:mat(art,'mechanism '+kind+'-board ref-'+ref),effect:'opened',line:title+' '+action,result,
      model:[title,'I select the '+({wheel:'wheel',soil:'cover',path:'arrow',join:'piece',tomato:'tomato',pea:'pod',flap:'window'}[kind])+'.',result],actAt:1};
  }
  function cover(ref) {
    const id=models(ref,0)[0];
    const art=ref==='12'?calendar(id,false):['10','11'].includes(ref)?plant(id):ref==='11b'?fruit(id):pic(id);
    return mat(['10','11','11b'].includes(ref)?art:piece(art,[50,50,84,86]),'front');
  }

  // In these turns the child puts the missing part back in a fixed scene.
  // Each loose piece can travel to the gap, or be selected in place.
  function buildTask(ref,step,turn,ids,positions) {
    const pair=ids.slice(-2), other=turn%2;
    let stand, socket, line, hint, yes, visual, target, complete, options;
    if(ref==='7' && turn%3===1) {
      target=ids[step===2?Math.floor(turn/3)%3:1-step];
      options=ids;
      visual=k=>lens(k);
      stand=piece(pic(target),[30,29,50,52],'mounted');
      socket=[30,78,37,36];
      complete=stand+piece(visual(target),socket,'mounted grown');
      line='Add the matching close-up.';
      hint=info[target][1];yes='This is the '+name(target)+'.';
    } else if(ref==='8' && turn%3===(step===1?1:0)) {
      const id=ids[(turn+step)%ids.length], variant=step===1;
      const head=k=>lens(bloom(k,variant));
      target=id;options=ids;
      visual=head;
      const stem=piece(pic(bloom(id,variant)),[30,56,53,80],'cut-stem '+id+(variant?' alt':''));
      stand=stem;
      socket=[30,32,35,49];
      line=`Finish the ${name(id)}. Select its flower.`;
      hint=info[id][1];yes=`This is the ${name(id)}.`;
      complete=piece(pic(bloom(id,variant)),[30,56,53,80],'grown');
    } else if(ref==='10' && (step===1 && turn===0 || step===2 && turn%4===2)) {
      const id=ids.at(-1);
      target='roots';options=['roots','leaf'];
      visual=k=>k==='leaf'?pic('oak'):Workshop.roots();
      stand=piece(plant(id),[31,50,61,91],'no-roots');
      socket=[31,77,44,34];
      complete=piece(plant(id),[31,50,61,91],'grown');
      line='Put the missing part in the soil.';
      hint='The roots spread through the soil.';yes='The roots join the stem.';
    } else if(ref==='11' && step===2 && turn%4===2) {
      target='trunk';options=['leaf','trunk'];
      visual=k=>plant('apple',k);
      stand=piece(plant('strawberry','stem'),[30,29,50,52],'mounted');
      socket=[30,78,37,36];
      complete=stand+piece(visual(target),socket,'mounted grown');
      line='Which part is the tree’s stem?';
      hint='Find the thick woody part.';yes='The trunk is the tree’s stem.';
    } else if(ref==='11b' && step<2 && other) {
      const tomato=step===0, id=tomato?'tomato':'pea';
      target=tomato?'tomato seeds':'peas';
      options=['tomato seeds','peas'];
      visual=k=>k==='peas'?`<svg viewBox="0 0 160 100"><circle cx="50" cy="50" r="28" fill="#a2c33c"/><circle cx="110" cy="50" r="28" fill="#a2c33c"/></svg>`:
        `<svg viewBox="0 0 160 100"><g fill="#fadd8c" stroke="#a86832" stroke-width="2"><ellipse cx="55" cy="47" rx="13" ry="23"/><ellipse cx="95" cy="54" rx="13" ry="23"/></g></svg>`;
      socket=[30,50,26,31];
      stand=piece(fruit(id,'',[],true),[30,50,60,90]);
      complete=piece(fruit(id),[30,50,60,90],'grown');
      line=tomato?'Put the seeds back in the tomato.':'Put the peas back in the pod.';
      hint=tomato?'Find the small flat seeds.':'Find the round seeds.';
      yes=tomato?'The seeds fit inside the tomato.':'The peas fit inside the pod.';
    } else if(ref==='12' && step && turn%3===1) {
      const id=pair[Math.floor(turn/3)%2];
      target=id;options=pair;
      visual=k=>calendar(k,true);
      stand=piece(calendar(id,false),[29,24,46,43],'mounted');
      socket=[29,73,46,43];
      complete=piece(dates(id),[29,50,46,98],'mounted grown');
      line=`Add the winter picture of the ${name(id)}.`;
      hint=winter(id)?'It keeps leaves in winter.':'Its branches are bare in winter.';
      yes=`The ${name(id)} is ${winter(id)?'evergreen':'deciduous'}.`;
    } else if(['13','14','15','15b','16'].includes(ref) && turn%3===1 && step!==1) {
      const id=ids[Math.max(0,ids.length-1-Math.floor(turn/3)%2)];
      const detail=ref==='14'?'milk':ref==='15'?(id==='frog'?'tadpole':'newt larva'):
        ref==='15b'||id==='frog'?(group(id)==='reptile'?'scales':'smooth skin'):
        group(id)==='bird'?'feather':'fin';
      options=ref==='14'?['milk','grain']:ref==='15'?['tadpole','newt larva']:ref==='15b'?['scales','smooth skin']:
        ref==='16'&&step===2?['feather','smooth skin']:['fin','feather'];
      target=detail;
      visual=k=>({milk,fin,scales:()=>skin('lizard'),'smooth skin':()=>skin('newt'),'newt larva':()=>pic('larva')})[k]?.()||pic(k);
      stand=piece(withName(pic(id),id),[30,29,49,52],'mounted');
      socket=[30,78,37,36];
      complete=stand+piece(visual(target),socket,'mounted grown');
      line=ref==='14'?'What do the young drink?':ref==='15'?'Add the young to this family.':
        ref==='15b'?'Add its skin sample.':'Add the matching body part.';
      hint=ref==='14'?'The mother makes milk.':ref==='15'?(id==='frog'?'A young frog starts as a tadpole.':'Find the feathery gills.'):
        ref==='15b'?(detail==='scales'?'Look for scales.':'Find smooth skin.'):info[id][1];
      yes=ref==='14'?'Newborn mammals drink milk.':ref==='15'?groupFact(id):
        detail==='feather'?'The bird has feathers.':detail==='fin'?'The fish has fins.':groupFact(id);
    } else if(['17','18'].includes(ref)&&turn%3===1) {
      const id=ref==='18'?['blackbird','badger','pig'][step]:pair[(1+Math.floor(turn/3)+step)%2];
      const [type,first,second,usual]=diet[id];
      target=second;
      options=[second,type==='herbivore'?'mouse':'grass'];
      visual=food;
      stand=piece(withName(pic(id),id),[30,31,52,55],'mounted')+piece(food(first),[15,79,24,33],'mounted');
      socket=[44,79,25,33];
      complete=stand+piece(food(second),socket,'mounted grown');
      line=type==='omnivore'?'Add an animal food.':'Add another usual food.';
      hint=groupLine[type];yes=`The ${name(id)} eats ${usual}.`;
    } else return null;
    const row=94/options.length;
    const shuffled=arrange(options,target,positions);
    const rack=shuffled.map((id,i)=>button(visual(id),[80,3+row*(i+.5),34,row-4],'landing loose',id,name(id))).join('');
    const labels=Object.fromEntries(options.map(k=>[k,articleLabel(k)]));
    const html=mat(stand+piece('',socket,'dock')+rack,'construction');
    return {id:ref+'-build-'+step,kind:'field',html,done:mat(complete,'construction finished'),
      target,line,hint,yes,shown:yes,labels,model:'I select the missing piece.'};
  }
  // Put one loose object beside a whole specimen, or place a mark on it.
  // All landing places are buttons too. No reading or dragging is required.
  function task(ref,plan,state) {
    const step=plan.step, turn=state.steps[step], odd=turn%2, cycle=turn%3;
    const ids=models(ref,step);
    const build=buildTask(ref,step,turn,ids,state.positions);
    if(build) return {...build,plan};
    let target, idsShown, line, hint, yes, visual=pic, token, result, custom, theme='', model;
    const labels={};
    const choose=(pair,offset=0)=>{
      idsShown=pair;
      target=pair[(turn+offset)%pair.length];
    };
    switch(ref) {
      case '7': case '8': case '9': {
        const tree=ref==='9', pot=ref==='8';
        choose(ids,step===2?2:step);
        const variant=step===1||!!(Math.floor(turn/ids.length)%2);
        visual=id=>tree?twig(id,step===2?'':group(id)):pic(bloom(id,variant));
        const subject=name(target);
        theme=tree?'woods':pot?'pot-bed':step?'meadow':'';
        line=`Find the ${subject}.`;
        if(tree && turn%3===0) {token=pic(target);line='Match the leaf to its branch.';}
        if((ref==='7' && !step && turn%3===0)||(ref==='7' && step===2 && turn%3===2)||(pot && step===1 && turn%3===0)) {token=lens(bloom(target,variant));line=pot?'Fit the flower to its plant.':'Match the flower to its plant.';}
        if(tree && step===1 && odd) {token=pic(group(target));line='Where does this grow?';}
        hint=info[target][1]; yes=`Yes, the ${subject}.`;
        result=tree?twig(target,step===2?'':group(target)):visual(target);
        break;
      }
      case '10': case '11': {
        const roots=ref==='10',id=ids.at(-1);
        const trunk=id==='strawberry'||roots?'stem':'trunk';
        choose(roots?['roots','stem']:['flower','leaf']);
        if(!roots && step===2 && !odd) {
          idsShown=['trunk','leaf'];
          target='trunk';
        }
        const label=target==='flower'&&trunk==='trunk'?'blossom':target;
        line=target==='trunk'?'Trace the trunk.':target==='stem'?'Trace the stem.':`Where ${target==='roots'?'are':'is'} the ${label}?`;
        hint={roots:'Find the branches under the soil.',stem:'Follow the plant up from the soil.',trunk:'Find the thick woody stem.',leaf:'Find the veins.',flower:'Find the petals.'}[target];
        yes=`Yes, the ${label}.`;
        labels.roots='These are the roots.';
        custom=mat(plant(id,'',idsShown),'tracing');
        result=mat(plant(id,target),'tracing');
        break;
      }
      case '11b': {
        if(step<2 || cycle===2) {
          const id=step===0?'tomato':step===1?'pea':odd?'tomato':'pea';
          idsShown=['seeds',id==='tomato'?'skin':'pod'];target='seeds';
          line=id==='tomato'?'Where are the tomato seeds?':'Find the seeds inside the pod.';
          hint=id==='tomato'?'Find the small shapes in the middle.':'Find the peas.';
          yes=id==='tomato'?'These are tomato seeds.':'The peas are seeds.';
          custom=mat(fruit(id,'',idsShown));result=mat(fruit(id,target));
        } else {
          choose(['carrot','lettuce']); token=target==='carrot'?plant('bean','roots'):plant('strawberry','leaf');
          line=target==='carrot'?'Which food is a root?':'Which food is a leaf?';
          hint=target==='carrot'?'The carrot grows in soil.':'Find a leaf with veins.';
          yes=target==='carrot'?'We eat the carrot root.':'We eat lettuce leaves.';
        }
        break;
      }
      case '12': {
        if(step===0) {
          choose(['July','January']);
          visual=date=>calendar('oak',date==='January');
          line=target==='January'?'When was the oak bare?':'When did the oak have leaves?';
          hint=target==='January'?'Find the bare branches.':'Find the leafy branches.';
          yes=target==='January'?'The oak was bare in January.':'The oak had leaves in July.';
        } else {
          choose(step===1?['holly','oak']:['pine','birch']);
          const green=winter(target);
          visual=dates;
          line=step===1?(green?'Which tree kept leaves in winter?':'Which tree lost its leaves?'):
            (green?'Find the evergreen.':'Find the deciduous tree.');
          hint=green?'Find leaves in January.':'Find bare branches in January.';
          yes=`The ${name(target)} is ${green?'evergreen':'deciduous'}.`;

          theme='winter';
        }
        break;
      }
      case '13': {
        choose(ids.slice(-2)); theme=step===1?'pond':'';
        if(turn%4===0 || turn%4===3) {
          token=animalDetail(target);
          line=group(target)==='fish'?'Who has fins?':'Who has feathers?';
        } else line=`Find the ${step?group(target):name(target)}.`;
        yes=groupFact(target); hint=info[target][1]; break;
      }
      case '14': {
        const mammal=step===2?['dog','cat','rabbit'][turn%3]:ids.at(-1);
        choose([mammal,step?'mallard':'robin',...(step===2?['trout']:[])]);
        target=mammal;
        if(turn%3===0) {token=milk();line='Whose young drink milk?';}
        else line=step?'Which one is a mammal?':'Find the rabbit.';
        result=pic(mammal+'Family');yes=groupFact(mammal);
        hint='Find the one with fur.'; break;
      }
      case '15': {
        choose(step===1?['newt','frog']:[step&&odd?'newt':'frog','robin']);
        if(step!==1) target=idsShown[0];
        if((!odd && step!==1)|| (step===1 && turn%4>=2)) {token=young(target);line=target==='frog'?'Whose young are tadpoles?':'Whose young have feathery gills?';}
        else if(step===1) line='Find the '+name(target)+'.';
        else line=step?'Which one is an amphibian?':'Find the common frog.';
        hint=target==='frog'?'Find the long back legs.':'Find the adult with a long tail.';
        yes=groupFact(target);theme='pond';break;
      }
      case '15b': {
        choose(step===2?['lizard','newt']:[step?'lizard':ids[0],'frog']);
        if(step<2) target=idsShown[0];
        visual=id=>withRecord(pic(id),skin(id));
        if(turn%4===0 || turn%4===3) {token=skin(target);line='Match the skin to its owner.';}
        else line=step?`Find the ${group(target)}.`:`Find the ${name(target)}.`;
        hint=target==='newt'?'The newt has smooth skin.':'Find the dry scales.';
        yes=groupFact(target);break;
      }
      case '16': {
        if(step===1) {
          choose(['legs','wings','tail'].filter(k=>k!==(odd?'legs':'tail')));
          target=odd?'tail':'legs';
          visual=k=>feature(k);
          token=paired(pic('cat'),pic('lizard'));
          line='Which part do both animals have?';
          hint=odd?'Check behind both bodies.':'Check under both bodies.';
          yes=odd?'Both have a tail.':'Both have four legs.';
          result=paired(pic('cat'),pic('lizard'));break;
        }
        choose(step===0?['fish','budgie']:['robin','frog']);
        token=target==='fish'?fin():target==='frog'?skin('frog'):pic('feather');
        line=({fish:'Who has fins?',frog:'Who has bare skin?',budgie:'Who has wings?',robin:'Who has feathers?'})[target];
        hint=target==='frog'?'Find the smooth skin.':info[target][1];yes=target==='frog'?'The frog has bare skin.':`The ${name(target)}. ${hint}`;break;
      }
      case '17': case '18': {
        const mixed=ref==='18';
        choose(mixed?[ids[step===1?2:step===2?3:0],'rabbit',...(step===2?['owl']:[])]:ids.slice(-2));
        if(!mixed && step===1) target=odd?'cow':'lion';
        if(mixed && step<2) target=idsShown[0];
        if(mixed && step===2 && cycle===2 && turn%2===0) target='pig';
        const [type,a,b,usual]=diet[target];
        if(cycle===0 && step!==1) {
          token=mixed?paired(food(a),food(b)):food(a);
          line=mixed?'Who eats both these foods?':`Who eats ${a==='mouse'?'mice':a==='minnow'?'fish':a}?`;
        } else {
          line=`Find the ${type}.`;
        }
        visual=id=>withRecord(pic(id),`<span class="duo">${foods(id)}</span>`);
        if(token) visual=pic;
        hint=groupLine[type]; yes=`The ${name(target)} eats ${usual}.`;
        result=withRecord(pic(target),`<span class="duo">${foods(target)}</span>`);
        break;
      }
    }
    for(const id of idsShown) labels[id] ||= articleLabel(id);
    if(custom) return {plan,id:ref+'-'+step,kind:'field',html:custom,done:result,target,line,hint,yes,shown:yes.replace('Yes, the ','Here is the '),labels};
    const slots=arrange(idsShown,target,state.positions);
    const width=94/slots.length;
    const carry=token?piece(token,[50,19,ref==='16'||ref==='18'?44:28,32],'carry'):'';
    const targets=slots.map((id,i)=>button(visual(id),[3+width*(i+.5),token?67:50,width-3,token?56:80],'landing',id,name(id))).join('');
    if(token) {
      model='I select its place.';
      if(!state.count && !step) line=({13:'Match the feather to the bird.',14:'Who gives milk to their young?',15:'Match the tadpole to its adult.',16:'Match the fin to its owner.',17:'Who eats grass?',18:'Match both foods to one animal.'})[ref]||line;
    }
    const html=mat(carry+targets,theme+(token?' match':''));
    const done=mat(piece(result||visual(target),[50,50,72,85],'complete'),theme);
    return {plan,kind:'field',id:ref+'-'+step+'-'+(token?'match':'find'),target,html,done,line,model,hint,yes,shown:yes.replace('Yes, the ','Here is the '),labels};
  }
  function arrange(idsShown,target,positions) {
    const slots=[...idsShown];
    // Balance the correct landing place without moving it during a retry.
    const last=positions.slice(-2);
    const choices=slots.map((_,i)=>i).filter(i=>last.length<2||last.some(p=>p!==i));
    const index=choices[Math.floor(Math.random()*choices.length)];
    slots.splice(slots.indexOf(target),1);slots.splice(index,0,target);
    return slots;
  }
  function articleLabel(id) {
    if(['legs','wings','seeds','peas','tomato seeds','scales'].includes(id)) return 'These are '+id+'.';
    if(['July','January'].includes(id)) return 'This is '+id+'.';
    return 'This is the '+name(id)+'.';
  }
  function feature(k) {
    return `<svg viewBox="0 0 240 160" aria-hidden="true"><path fill="#b77946" stroke="#674422" stroke-width="4" d="${{
      legs:'M48 20H89L84 110Q121 114 119 138H53ZM141 20H181L175 110Q211 114 210 138H143Z',
      wings:'M117 120Q8 142 16 30L95 64ZM123 120Q232 142 224 30L145 64Z',
      tail:'M18 115Q144 152 182 50Q210 1 224 41Q204 149 18 148Z'
    }[k]}"/></svg>`;
  }
  function demo(ref) {return encounter(ref,models(ref,0)[0]);}
  function lesson(ref,plan,state) {
    const scenes=models(ref,plan.step).filter(id=>!state.met.includes(id)).map(id=>encounter(ref,id));
    if(ref==='12' && plan.step>=1&&!state.met.includes('replace')) scenes.push({
      id:'replace',html:mat(piece(dates('holly'),[50,50,96,84])),line:'Evergreens replace old leaves too.'
    });
    if(plan.step===2 && state.steps[2]>=2 && !state.met.includes('finish') && (ref==='12'||ref==='18')) {
      const tree=ref==='12';
      const line=tree?'Slide the oak leaf to the tree.':'Slide the food strip to the blackbird.';
      const result=tree?'The same oak is bare in winter.':'Berries and worms. The blackbird is an omnivore.';
      const start=tree?calendar('oak',false):withName(pic('blackbird'),'blackbird');
      const detail=tree?pic('oak'):paired(pic('fruit'),pic('earthworm'));
      const end=tree?calendar('oak',true):detail;
      const html=mat(piece(start,[26,50,45,87],'mounted')+piece(end,[74,50,45,87],'mounted hidden-detail')+
        button(detail,[74,50,42,58],'slide shutter join','',line),'finish');
      scenes.push({id:'finish',line,html,result,effect:'opened',model:[tree?'I add the leaf.':'I add the foods.',result],actAt:0});
    }
    return {scenes,question:task(ref,plan,state)};
  }
  return {lesson,demo,cover};
})();
