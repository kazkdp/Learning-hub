// Reception only. Each entry describes a whole encounter. Store keys and a layout
// seed, never HTML or the solution, in the First look save.
function gardenPractice(api) {
  'use strict';
  const {scene,piece,img,pos,view,art,plant,row,fillLeaf,waterAgain,targets,bank,
    growth,times,facts,labels,hit,stem,tree,bee,flowersOnSill,potClose,beanLeaf,appleLeaf,
    parts,cane,perch,flight,places,foam}=api;
  const responses={core:'This is the open apple.',split:'This is the open pod.',pigeon:'Here is a pigeon.',...facts,...labels,flower:'This is a flower.',buds:'These are buds.',
    bloom:'Here is the flower.',shoot:'This is the shoot.',pair:'Two leaves are open.',
    pot:'Here is the pot.',rock:'Here is a rock.',pad:'Here is a lily pad.',twig:'This is a twig.',
    tree:'This is a tree.',
    feet:'These are feet.',budgie:'A budgie has a short beak.',
    lilypetal:'This is a water lily.',stone:'This is a stone.'};
  const sceneWith=(s,more)=>({...s,body:s.body+more});
  function make(task,line,hint,target,picture,yes,done,order) {
    return {task,line,hint,target,picture,yes:yes||responses[target],done,order};
  }
  const button=(part,label,contents,cls,style='')=>
    `<button class="${cls}" data-part="${part}" aria-label="${label}" style="${style}">${contents}</button>`;
  const flip=s=>({...s,effect:(s.effect+' mirrored').trim()});
  const card=(id,x,y,w,h,cls='')=>piece(id,x,y,w,h,cls,id);
  // A paper silhouette is cut out of the one standing pose. Draw the loose
  // part from the identical pixels and contour, at the same scale.
  function drawing(id,third) {
    const wing=id==='wing';
    const path=wing?
      'M118 95 Q131 67 163 62 Q188 58 213 81 Q248 104 281 166 L310 199 Q261 191 195 164 Q127 139 118 95Z':
      'M3 52 Q8 45 35 42 L57 56 L36 63 Q21 59 3 56Z';
    const box=wing?'118 61 192 138':'2 41 56 24';
    const place=wing?pos(1,67,28.8,31):pos(5,60,15,14);
    const bird=`<image href="${art('robin')}" width="380" height="307"/>`;
    const svg=`<svg class="paper-bird" style="${pos(24,7,57,69.08)}" viewBox="0 0 380 307" aria-hidden="true">
      <defs><clipPath id="body-${id}"><path clip-rule="evenodd" d="M0 0H380V307H0Z ${path}"/></clipPath>
        <clipPath id="part-${id}"><path d="${path}"/></clipPath></defs>
      <g clip-path="url(#body-${id})" style="filter:grayscale(.84) sepia(.24)">${bird}</g>
      <path d="${path}" fill="none" stroke="#76502f" stroke-width="2" stroke-dasharray="5 4"/>
      </svg><span class="cut gift replacement" style="${place}">
      <svg class="spare" viewBox="${box}"><g clip-path="url(#part-${id})">${bird}</g></svg></span>`;
    return scene('lawn',perch+svg+parts('beak','wing',...(third?['feet']:[])),undefined,'sketch missing-'+id);
  }
  // Make a real gap. Morphology gives the transparent heart cut-out a fine
  // border following its alpha edge, including the narrow leaf stalk.
  function leafGap(filled,third) {
    const shape=`<svg class="leaf-rim" preserveAspectRatio="none" viewBox="0 0 291 352" aria-hidden="true">
      <defs><filter id="leaf-edge" x="-10%" y="-10%" width="120%" height="120%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="outer"/>
        <feComposite in="outer" in2="SourceAlpha" operator="out" result="line"/>
        <feFlood flood-color="#526537" flood-opacity=".8"/>
        <feComposite in2="line" operator="in"/></filter></defs>
      <image href="${art('heart')}" width="291" height="352" filter="url(#leaf-edge)"/></svg>`;
    const branch=`<svg class="sprig" preserveAspectRatio="none" viewBox="0 0 900 600" aria-hidden="true">
      <path d="M450 543 Q407 281 473 130 Q390 26 193 128 M472 134 Q544 54 671 135" fill="none" stroke="#73892b" stroke-width="14"/>
      <path d="M449 542 Q406 281 472 130 Q390 26 193 128 M472 134 Q544 54 671 135" fill="none" stroke="#b3c04a" stroke-width="6"/></svg>`;
    const loc=[10.5,21,22,39.92];
    return scene('lawn',branch+piece('bloom',62,21,24,35,'hanging',filled?'':'flower')+
      (filled?piece('heart',...loc,'fitted-heart'):button('leaf','Missing leaf',shape,'cut gap',pos(...loc))+
        piece('heart',71,58,22,39.92,'gift replacement'))+
      (third&&!filled?hit('twig',44,13,12,32):''));
  }

  // Every visit has its own registered sheet. This keeps a real stalk above
  // every flower and fruit, even after moving the visits into order.
  const apples=['buds','blossom','young','apple','core'];
  function visits(ids,reference='',extra='') {
    const body=ids.map((id,i)=>{
      const apple=apples.includes(id);
      const s=apple?tree(id):stem(id);
      const inside=`<span class="visit-frame ${apple?'apple-tree':'bean-cane'}">${img(s.bg)}${s.body}</span>`;
      const style=pos(100*i/ids.length,0,100/ids.length,100);
      return id===reference?`<span class="window reference" style="${style}">${inside}</span>`:
        button(id,id,inside,'window',style);
    }).join('');
    return scene(ids.some(id=>apples.includes(id))?'tree':'stem',body+extra);
  }
  function pick(ids,layout) {
    const a=ids.slice();
    let k=layout;
    for(let i=a.length-1;i>0;i--) {
      const j=k%(i+1);
      k=Math.floor(k/(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function mix(ids,layout) {
    const a=pick(ids,layout);
    if(a[0]===ids[0]) a.push(a.shift());
    return a;
  }
  function ordered(ids,layout,render,names) {
    const nextLine=ids[1]==='root'?'What appeared next?':ids[0]==='seed'?'What grew next?':ids[0]==='buds'?'What opened next?':'What came next?';
    const lastLine=ids[1]==='root'?'Finish the row.':ids[0]==='seed'?'What grew last?':ids[0]==='buds'?'Find the last visit.':'What came last?';
    const instructions=ids.map((id,i)=>[id,
      i===0?'Start with '+names[id]+'.':i===ids.length-1?lastLine:nextLine,
      'Choose '+names[id]+'.']);
    const [target,line,hint]=instructions.shift();
    return make('order',line,hint,target,render(mix(ids,layout)),
      ids.map(id=>names[id]).join(', ').replace(/^./,c=>c.toUpperCase())+'.',null,instructions);
  }
  // Move the chosen observation into the next slot. Keep actual nodes (and
  // their focus, hit regions and attached paper) through every movement.
  function arrange(host,picked,animate=true) {
    const items=[...host.querySelectorAll('.vista:last-child .window[data-part],.vista:last-child .moment[data-part]')];
    if(!items.length) return;
    const rank=e=>picked.indexOf(e.dataset.part);
    items.sort((a,b)=>(rank(a)<0?99:rank(a))-(rank(b)<0?99:rank(b)));
    items.forEach((el,i)=>{
      if(animate&&!Feel.calm()) el.style.transition='left .48s ease';
      const offset=el.classList.contains('moment') ? .5 : 0;
      el.style.left=100*(i+offset)/items.length+'%';
      el.classList.toggle('placed',rank(el)>=0);
    });
  }
  // The parts stay registered to the specimen, including when its facing
  // changes. Use separate windows on a whole plant rather than floating cards.
  const blooms={
    rose:[[25,5,52,89],[41,6,35,43],[25,49,51,26],[29,77,19,18]],
    rose2:[[24,5,52,89],[29,6,40,41],[25,48,51,27],[38,76,16,19]],
    tulip:[[28,6,44,90],[35,5,30,35],[28,42,44,52]],
    tulip2:[[28,6,44,90],[35,5,30,35],[28,42,44,52]],
    sunflower:[[23,3,54,93],[30,3,40,47],[23,52,54,25],[41,77,16,19]],
    sunflower2:[[23,3,54,93],[29,3,42,52],[22,56,56,26],[42,83,16,14]],
    buttercup:[[23,3,54,93],[33,3,30,38],[25,48,51,48],[63,24,14,22]],
    daisy:[[24,3,52,93],[32,3,32,39],[24,46,52,50],[64,23,13,24]]
  };
  function leaves(level,k) {
    const out=[];
    const add=(task,line,hint,target,s,yes,done)=>out.push(make(task,line,hint,target,s,yes,done));
    const side=level>0;
    function flower(id,bg,goal,line,kind='find',gift='') {
      const [box,head,leaf,extra]=blooms[id];
      let body=piece(id,...box,'botany')+hit('flower',...head)+hit('leaf',...leaf);
      if(id==='rose') body+='<button class="cut region" data-also="leaf" aria-label="Leaf" style="'+pos(23,29,18,20)+'"></button>';
      if(side&&extra) body+=hit(['daisy','buttercup'].includes(id)?'bud':'stem',...extra);
      else if(side) body+=card('stone',5,66,19,20);
      if(gift) body+=bee(5,26,18);
      const detail=goal==='leaf'?leaf:head;
      add(kind,line,goal==='leaf'?'Follow the veins.':'Find the petals.',goal,
        scene(bg,body),gift?'The bee found the flower.':goal==='leaf'?'Here is a leaf.':'Here are the petals.',
        kind==='closer'?scene(bg,piece(id,...box),[detail[0]+detail[2]/2,detail[1]+detail[3]/2,1.5]):null);
    }
    const bean=()=>stem('bloom',beanLeaf()+(side?hit('stem',26,0,34,14):''),undefined,'','flower');
    const gap=()=>add('match','Put the leaf back on the plant.','Choose the leaf outline.','leaf',leafGap(false,side),'The leaf is back.',leafGap(true));
    const guide=(id,bg,line)=>flower(id,bg,'flower',line,'guide',true);
    const pot=()=>flowersOnSill(true,side?hit('stem',46,63,15,17):'');
    const mallow=()=>scene('mallow',hit('leaf',1,10,42,78)+hit('flower',46,4,53,70)+(side?hit('stem',68,76,17,23):''));
    const blossom=()=>tree('blossom','blossom',appleLeaf()+(side?hit('branch',26,10,36,18):''));
    const bud=()=>stem('bud',beanLeaf()+(side?hit('stem',28,0,32,16):''),undefined,'','bud');
    if(!level) {
      add('guide','Take the bee to the flower.','Choose the petals.','flower',sceneWith(bean(),bee(29,69)),'The bee visits the flower.');
      add('closer','Which one is the leaf?','Find the veins.','leaf',pot(),'This leaf is round.',potClose([24,36,1.55]));
      flower('tulip','pond','flower','Find the tulip petals.');
      add('change','Find the bud that will open.','Its petals are closed.','bud',bud(),'The bud opens.',stem('bloom','',undefined,'blooming'));
      guide('rose','lawn','Guide the bee to the rose.');
      add('closer','Where are the leaf veins?','Choose the leaf.','leaf',mallow(),'Here are the veins.',scene('mallow','',[22,46,1.6],'sunlit'));
      gap();
      add('find','Find the apple flower.','Look for petals.','blossom',blossom(),'Apple blossom.');
      flower('tulip2','lawn','leaf','Show the long leaves.','closer');
      add('guide','Help the bee find petals.','Choose the flower.','flower',flowersOnSill(false,bee(7,68,18)+hit('flower',49,2,48,63)+hit('pot',23,75,54,23)),'The bee lands on the flower.');
      flower('rose2','pond','leaf','Select a leaf on this rose.','closer');
      add('find','Find the bean leaf.','Look for veins.','leaf',bean(),'A leaf.',scene('close'));
    } else if(level===1) {
      flower('tulip','lawn','leaf','Where are the long leaves?','closer');
      add('find','Show the bean flower.','Look for petals.','flower',bean());
      guide('rose2','lawn','Take the bee to the petals.');
      add('closer','Which part has veins?','Look for the lines.','leaf',pot(),'Leaf veins.',potClose([26,35,1.6]));
      add('change','Where are the petals still closed?','Look for a bud.','bud',bud(),'The petals open.',stem('bloom'));
      gap();
      add('guide','Where can this bee visit a flower?','Find the open petals.','flower',sceneWith(mallow(),bee(30,68,18)),'On the flower.');
      add('find','Which part is apple blossom?','Look for petals.','blossom',blossom());
      flower('rose','pond','leaf','Find a leaf below the flower.','closer');
      guide('tulip2','lawn','Send the bee to the tulip.');
      add('match','Match this leaf to the leaf on the plant.','Find the veins.','leaf',sceneWith(bean(),piece('heart',28,52,21,38,'gift')));
      add('closer','Show the petals on this plant.','Find the flower.','flower',mallow(),'Flower petals.',scene('mallow','',[70,38,1.4]));
    } else {
      flower('sunflower','lawn','flower','Find the flower on this tall plant.','closer');
      flower('daisy','pond','leaf','Where are the leaves near the ground?');
      guide('buttercup','lawn','Guide the bee to the open flower.');
      flower('sunflower2','pond','leaf','Which part has leaf veins?','closer');
      add('change','Find the flower before it opens.','Look for the bud.','bud',tree('buds','bud',appleLeaf()+hit('branch',25,9,32,16)),'Now it is blossom.',tree('blossom'));
      flower('rose2','lawn','flower','Where do the petals curl round?','closer');
      guide('daisy','lawn','Where can the bee land on petals?');
      add('match','Put the loose leaf by another leaf.','Look for veins.','leaf',sceneWith(blossom(),piece('blade',5,64,23,26,'gift')));
      flower('buttercup','pond','leaf','Show the leaves below this flower.');
      guide('sunflower2','lawn','Take the bee to the sunflower.');
      flower('sunflower','pond','leaf','Find a broad leaf.','closer');
      flower('daisy','lawn','flower','Show the ring of petals.');
    }

    // The same plants also ask for a different observation on a later visit.
    if(!level) {
      flower('rose','pond','leaf','Find a leaf on the rose.','closer');
      guide('tulip','lawn','Where can the bee find tulip petals?');
      flower('rose2','lawn','flower','Which part is the flower?');
      add('change','Find the open flower beside the bud.','Look for open petals.','flower',
        scene('pond',piece('daisy',24,3,52,93,'botany')+hit('bud',64,23,13,24)+hit('flower',32,3,32,39)),
        'These petals are open.',scene('pond',piece('daisy',24,3,52,93,'botany'),[48,26,1.5]));
      add('find','Which part of the bean has petals?','Find the flower.','flower',bean());
      add('closer','Show the round leaf in the pot.','Find the veins.','leaf',flowersOnSill(false,hit('leaf',2,4,44,61)+hit('pot',23,75,54,23)),null,potClose([22,38,1.6]));
      add('guide','Take the bee to the apple blossom.','Find petals on the branch.','blossom',sceneWith(blossom(),bee(9,58,18)),'The bee visits the blossom.');
      add('match','Match the leaf to one on the bean plant.','Choose the leaf with veins.','leaf',sceneWith(bean(),piece('heart',33,55,17,31,'gift')));
      add('change','Which part will open into a flower?','Find a closed bud.','bud',tree('buds','bud',appleLeaf()),'A flower opens.',tree('blossom'));
      add('guide','Help the bee land on this flower.','Choose petals.','flower',sceneWith(mallow(),bee(35,69,17)));
    } else if(level===1) {
      guide('rose','pond','Lead the bee to the rose.');
      flower('tulip2','pond','leaf','Find a leaf on this tulip.','closer');
      flower('rose2','pond','flower','Which part opened from a bud?','change');
      flower('rose','lawn','flower','Find petals above the leaves.','closer');
      add('find','Show the leaf on this branch.','Find the veins.','leaf',blossom());
      add('match','Find a leaf like this one.','Follow the veins.','leaf',sceneWith(mallow(),piece('blade',7,72,21,25,'gift')));
      add('guide','Where will the bee find blossom?','Find the apple flower.','blossom',sceneWith(blossom(),bee(8,58,18)));
      add('change','Find the buds on the branch.','Choose closed petals.','bud',tree('buds','bud',appleLeaf()+hit('branch',29,11,30,16)),'The flowers open.',tree('blossom'));
      add('guide','Fly to the flower in this pot.','Find the petals.','flower',flowersOnSill(true,bee(7,68,18)+hit('stem',46,63,15,17)));
      add('find','Where is the leaf beside the bud?','Look for veins.','leaf',bud());
    } else {
      flower('daisy','lawn','leaf','Find the leaves under this daisy.','closer');
      flower('buttercup','lawn','flower','Find the open petals beside the bud.');
      guide('sunflower','pond','Fly the bee to this tall flower.');
      flower('sunflower2','lawn','leaf','Where do the veins spread out?','closer');
      add('find','Find a leaf beside the apple buds.','Look for veins.','leaf',tree('buds','bud',appleLeaf()+hit('branch',29,11,30,16)));
      guide('buttercup','pond','Help the bee visit the buttercup.');
      flower('daisy','pond','flower','Where did the petals open?','closer');
      flower('sunflower','lawn','leaf','Find the leaves on the thick stem.');
      guide('daisy','pond','Show the bee where to find petals.');
      add('match','Match a leaf on this tall plant.','Look under the petals.','leaf',
        scene('lawn',piece('sunflower',23,3,54,93,'botany')+hit('flower',30,3,40,47)+hit('leaf',23,52,54,25)+
          hit('stem',41,77,16,19)+piece('blade',3,63,18,25,'gift')));
    }
    if(!level) {
      add('closer','Find the leaf by the closed bud.','Look for veins.','leaf',bud(),'Here is the leaf.',scene('close'));
      add('find','Show a leaf on the apple tree.','Find veins beside the flower.','leaf',blossom());
      add('match','Match this leaf to a leaf on the branch.','Choose the leaf.','leaf',
        sceneWith(tree('buds','bud',appleLeaf()),piece('blade',38,66,20,28,'gift')));
      add('closer','Where are the petals in this pot?','Find the flower.','flower',
        flowersOnSill(false,hit('flower',49,2,48,63)+hit('pot',23,75,54,23)),'A flower.',potClose([73,32,1.6]));
    }
    if(level===2) {
      add('change','Find a bud beside the open daisy.','Look for closed petals.','bud',
          scene('lawn',piece('daisy',24,3,52,93,'botany')+hit('bud',64,23,13,24)+hit('flower',32,3,32,39)+hit('leaf',25,49,50,43)));
      add('match','Put this leaf beside the tulip leaves.','Find the long leaves.','leaf',
          scene('pond',piece('tulip',28,6,44,90,'botany')+piece('blade',4,61,20,25,'gift')+
          hit('flower',35,5,30,35)+hit('leaf',28,42,44,52)+hit('stem',47,36,8,13)));
    }
    return out;
  }
  function animals(level,k,all) {
    const out=[];
    function add(task,line,hint,target,ids,gift='',bg='lawn') {
      const group=pick(ids.split(' '),k);
      const ground=group.includes('fish')?'pond':bg;
      const picture=targets(group,{food:gift,hide:task==='hide',ground,close:level===2});
      const yes=gift?({grass:'The rabbit eats grass.',grain:'The robin takes a seed.',blade:'The snail nibbles a leaf.'})[gift]:responses[target];
      out.push(make(task,line,hint,target,picture,yes));
    }
    if(!level) {
      add('find','Find the animal.','Look for ears.','rabbit','rabbit grass');
      add('feed','Give the seeds to the robin.','Find a beak.','robin','robin rabbit','grain');
      add('hide','Find the hidden rabbit.','Look for long ears.','rabbit','rabbit robin');
      add('clue','Who has fins?','Look in the water.','fish','fish rabbit');
      add('feed','Give the rabbit its grass.','Find the long ears.','rabbit','rabbit robin','grass','pond');
      add('find','Where is the robin?','Look for feathers.','robin','robin daisy');
      add('compare','Find a plant part.','Look for a leaf.','blade','blade rabbit');
      out.push(make('home','Where could the fish swim?','Find the water.','water',bank('fish'),'The fish swims here.',scene('pond',piece('fish',55,39,21,15))));
      if(all) {
        add('clue','Who has a shell?','Look for a spiral.','snail','snail rabbit');
        add('find','Show me the ladybird.','Look for spots.','walk','walk grass');
        add('hide','Where is the butterfly?','Look for patterned wings.','butterfly','butterfly snail');
        add('clue','Which animal has no legs?','Look for the long body.','earthworm','earthworm robin');
      } else {
        add('clue','Who has a beak?','Look for the bird.','robin','robin fish');
        add('find','Select the fish.','Look for fins.','fish','fish grass');
        add('hide','Find the bird behind a leaf.','Look for feathers.','robin','robin stone');
        add('compare','Show a plant near the pond.','Look for petals.','daisy','daisy rabbit','','pond');
      }
    } else if(level===1) {
      add('feed','Who takes seeds in a beak?','Find the robin.','robin','rabbit grass robin','grain');
      add('hide','Find two long ears.','Look behind the leaves.','rabbit','rabbit robin stone');
      add('compare','Which one is a plant?','Look for petals.','daisy','fish daisy rabbit');
      add('clue','Who swims with fins?','Find the fish.','fish','robin rabbit fish');
      add('find','Show the animal with feathers.','Look for a wing.','robin','robin blade rabbit','','pond');
      add('feed','Who eats grass here?','Look for long ears.','rabbit','stone rabbit robin','grass');
      if(all) {
        add('clue','Whose back has spots?','Look for a ladybird.','walk','walk earthworm snail');
        add('hide','Find the shell behind a leaf.','Look for the spiral.','snail','snail rabbit butterfly');
        add('feed','Give this leaf to the snail.','Find a shell.','snail','robin snail stone','blade');
        add('compare','Who has no legs?','Find the long worm.','earthworm','walk butterfly earthworm');
        add('find','Find the butterfly.','Look for big patterned wings.','butterfly','rabbit grass butterfly');
        add('clue','Who nibbled this leaf?','Find the shell.','snail','walk snail robin','bite');
      } else {
        add('find','Select the animal.','Look for feathers.','robin','blade daisy robin');
        add('clue','Where are the long ears?','Find the rabbit.','rabbit','grass fish rabbit');
        add('hide','Find the hidden bird.','Look for feathers.','robin','robin rabbit grass','','pond');
        add('compare','Find the flower.','Look for petals.','daisy','robin daisy stone');
        add('clue','Who can swim here?','Look for fins.','fish','fish stone blade');
        add('feed','Take the grass to the rabbit.','Look for ears.','rabbit','daisy robin rabbit','grass','pond');
      }
    } else {
      add('find','Where is the rabbit by the reeds?','Look for ears.','rabbit','rabbit grass stone','','pond');
      add('feed','Take the seed to a beak.','Find the robin.','robin','robin rabbit daisy','grain','pond');
      add('compare','Which animal has fins instead of feet?','Look in the pond.','fish','fish grass robin');
      add('hide','Find the feathers behind a leaf.','Find the robin.','robin','blade robin rabbit');
      add('clue','Who grazes here?','Find the rabbit.','rabbit','robin rabbit grass','','lawn');
      add('feed','Give the grass to the long-eared animal.','Find the rabbit.','rabbit','rabbit blade stone','grass','pond');
      if(all) {
        add('hide','Find the spots under a leaf.','Look for the ladybird.','walk','walk snail grass');
        add('compare','Who has a shell but no wings?','Find the spiral.','snail','snail butterfly walk','','pond');
        add('clue','Find the long worm.','Look for the worm.','earthworm','earthworm rabbit butterfly');
        add('find','Find wings with patterns.','Look for the butterfly.','butterfly','snail butterfly grass','','pond');
        add('feed','Who nibbles this leaf?','Find the snail.','snail','butterfly snail robin','blade','pond');
        add('compare','Which animal has feathers?','Find the bird.','robin','butterfly robin walk');
      } else {
        add('clue','Find a beak by the water.','Look for the robin.','robin','fish stone robin');
        add('hide','Who is hiding with long ears?','Look for the rabbit.','rabbit','stone rabbit daisy','','pond');
        add('compare','Find an animal in the water.','Look for fins.','fish','fish blade daisy');
        add('feed','Feed the bird.','Choose the robin.','robin','robin stone grass','grain','pond');
        add('find','Where is the flower beside the animals?','Look for petals.','daisy','robin daisy rabbit');
        add('clue','Who takes food with a beak?','Look for feathers.','robin','fish daisy robin');
      }
    }

    if(!level) {
      add('find','Which one has ears?','Find the rabbit.','rabbit','rabbit daisy','','pond');
      add('compare','Where is the animal with a beak?','Look for feathers.','robin','robin grass','','pond');
      add('hide','Who is hiding with long ears?','Look for ears above it.','rabbit','rabbit stone');
      add('feed','Give the bird a seed.','Look for a beak.','robin','robin grass','grain');
      add('clue','Who uses fins to swim?','Look in the water.','fish','fish blade');
      add('find','Where is the grass?','Find the thin blades.','grass','grass rabbit','','pond');
      add('feed','Who will eat the grass?','Look for long ears.','rabbit','rabbit daisy','grass');
      add('hide','Find feathers behind a leaf.','Look for a bird.','robin','robin grass','','pond');
      if(all) {
        add('clue','Who nibbles a leaf?','Look for the shell.','snail','snail robin','bite');
        add('compare','Who has spots on its back?','Find the ladybird.','walk','walk butterfly');
      } else {
        add('compare','Where is the animal beside the stone?','Look for fins.','fish','fish stone');
        add('clue','Who has two legs?','Find the bird.','robin','robin rabbit','','pond');
      }
    } else if(level===1) {
      add('find','Show the rabbit by the pond.','Look for long ears.','rabbit','fish blade rabbit');
      add('feed','Who will take the seeds?','Look for a beak.','robin','robin stone daisy','grain','pond');
      add('hide','Where is the hidden beak?','Look for the robin.','robin','robin daisy grass');
      add('clue','Who has four legs here?','Find the rabbit.','rabbit','rabbit fish stone');
      add('compare','Find the animal in the pond.','Look for fins.','fish','robin grass fish');
      add('compare','What did the rabbit eat?','Choose the grass.','grass','stone grass rabbit','','pond');
      if(all) {
        add('hide','Find a hidden wing with patterns.','Look for the butterfly.','butterfly','butterfly rabbit grass','','pond');
        add('compare','Who has legs and feathers?','Look for a beak.','robin','robin earthworm walk');
        add('clue','Where is a spiral shell?','Find the snail.','snail','snail blade rabbit','','pond');
        add('feed','Carry the leaf to the snail.','Look for a shell.','snail','snail walk grass','blade');
      } else {
        add('hide','Show the ears above the leaf.','Find the rabbit.','rabbit','rabbit blade robin');
        add('compare','Which one has petals?','Find the flower.','daisy','daisy robin grass','','pond');
        add('clue','Find the beak near the water.','Look for a robin.','robin','fish robin blade');
        add('feed','Feed the animal with long ears.','Look for a rabbit.','rabbit','stone grass rabbit','grass','pond');
      }
    } else {
      add('hide','Find ears poking up.','Choose the rabbit.','rabbit','rabbit robin grass');
      add('feed','Give this bird its breakfast.','Find the beak.','robin','robin blade rabbit','grain');
      add('compare','Which animal has legs?','Find long ears.','rabbit','fish rabbit blade');
      add('find','Find fins near the reeds.','Look in the pond.','fish','fish daisy stone');
      add('clue','Which animal takes seeds?','Look for a beak.','robin','robin rabbit stone','','pond');
      add('feed','Offer grass to the rabbit.','Find the long ears.','rabbit','rabbit robin grass','grass');
      if(all) {
        add('compare','Find wings without feathers.','Look for the butterfly.','butterfly','butterfly robin earthworm');
        add('clue','Who has no legs or shell?','Look for the long worm.','earthworm','snail robin earthworm');
        add('hide','Find a shell under the leaves.','Look for a snail.','snail','walk snail grass','','pond');
        add('find','Where is the spotted back?','Find the ladybird.','walk','walk butterfly rabbit');
      } else {
        add('hide','Find a wing behind a leaf.','Choose the robin.','robin','robin daisy grass','','pond');
        add('compare','Which animal has no legs?','Find the fish.','fish','fish rabbit robin');
        add('find','Find the plant with petals.','Choose the flower.','daisy','fish daisy grass');
        add('clue','Who could nibble the grass?','Find the rabbit.','rabbit','rabbit daisy blade');
      }
    }
    return out;
  }
  // Normalised landmarks on each complete bird, from bill to toes.
  const birdBoxes={
    robin:[[23,10,60,73],[0,6,26,23],[32,24,47,37],[16,72,40,28],[80,56,20,31]],
    duck:[[17,5,64,86],[0,12,26,21],[38,31,46,34],[24,74,39,26],[84,46,16,25]],
    heron:[[27,3,48,92],[0,0,39,18],[43,20,46,35],[28,75,51,25],[79,55,20,17]],
    budgie:[[18,12,68,74],[0,13,17,24],[25,19,45,45],[11,73,38,27],[71,64,29,32]],
    pigeon:[[18,7,66,84],[0,6,18,22],[26,26,48,42],[17,73,36,27],[76,64,24,29]]
  };
  const birdId=id=>id==='duck'?'mallard':id;
  function birdView(id,bg,keys,gift='') {
    const [[x,y,w,h],...boxes]=birdBoxes[id];
    // Group each bird and its touch areas on one fixed-ratio sheet.
    let body=piece(birdId(id),0,0,100,100,'specimen');
    for(const key of keys) {
      const [a,b,c,d]=boxes[['beak','wing','feet','tail'].indexOf(key)];
      body+=hit(key,a,b,c,d);
    }
    const stand=bg==='lilies'||bg==='pool'?piece('stone',x+w*.1,y+h-4,w*.58,16,'footing'):'';
    return scene(bg,stand+`<div class="bird-body" style="left:${x}%;top:${y+h}%;width:${w}%;--shape:${w*1.5/h}">${body}</div>`+gift);
  }
  function birds(level,k) {
    const out=[];
    const find=(id,bg,task,key,line,hint,gift='')=>{
      const opts=key==='tail'?['tail','wing','feet']:['beak','wing','feet'];
      const keys=level?opts:pick([key,opts.filter(v=>v!==key)[k%2]],Math.floor(k/2));
      const loose=gift?piece(gift,2,66,17,22,'gift'):'';
      const s=birdView(id,bg,keys,loose);
      const zoom=birdBoxes[id][['beak','wing','feet','tail'].indexOf(key)+1];
      const [x,y,w,h]=birdBoxes[id][0];
      const close={...birdView(id,bg,[]),camera:
        [x+w*(zoom[0]+zoom[2]/2)/100,y+h*(zoom[1]+zoom[3]/2)/100,1.65]};
      out.push(make(task,line,hint,key,s,gift==='grain'?'The beak takes the seed.':responses[key],
        task==='closer'?close:task==='flight'?scene(bg,flight,undefined,'leaving'):null));
    };
    const compare=(ids,target,line,hint,bg)=>{
      const list=pick(ids.split(' '),k), width=100/list.length;
      const group=list.map((id,i)=>{
        const x=i*width+2;
        const rock=bg==='pool'?piece('stone',x,78,width-6,15,'footing'):'';
        return rock+piece(birdId(id),x,9,width-4,72,'',id);
      });
      out.push(make('compare',line,hint,target,scene(bg,group.join('')),labels[target]));
    };
    const fit=id=>out.push(make('fit','Finish the drawing with a '+id+'.','Find the gap in the bird.',id,
      drawing(id,level),id==='wing'?'The wing fits.':'Here is the beak.',cane()));
    if(!level) {
      find('robin','pond','feed','beak','Give the robin a seed.','Choose the beak.','grain');
      out.push(make('closer','What holds the robin on the cane?','Look for toes.','feet',cane(parts('feet','wing')),'Its feet hold on.',cane('',[44,69,1.85])));
      find('robin','lawn','flight','wing','Help the robin fly.','Find a wing.');
      compare('heron duck','duck','Whose beak is wide?','Look for the duck.','pond');
      fit('wing');
      find('heron','pool','closer','beak','Find the long beak.','Look near the eye.');
      find('robin','pond','place','wing','Put the feather on the wing.','Find the folded wing.','feather');
      find('duck','lawn','find','feet','Where are the duck’s feet?','Look for toes.');
      compare('robin heron','robin','Who has the smaller beak?','Look for the robin.','lawn');
      fit('beak');
      find('duck','pond','closer','beak','Show the wide beak.','Look near the eye.');
      find('heron','pond','find','wing','Find a folded wing.','Look for feathers on the side.');
    } else if(level===1) {
      find('robin','lawn','feed','beak','What takes the seed?','Look for the beak.','grain');
      find('duck','pond','place','wing','Match this feather to a wing.','Find the wing.','feather');
      find('heron','pool','closer','feet','Which part stands on the ground?','Follow the long legs.');
      fit('beak');
      compare('robin duck heron','heron','Find the long pointed beak.','Look for the heron.','pond');
      find('duck','pool','find','beak','Which part picks up food?','Look near the eye.');
      find('robin','pond','flight','wing','What helps this bird fly?','Choose the wing.');
      find('heron','lawn','place','wing','Put the feather with the folded feathers.','Find the wing.','feather');
      fit('wing');
      find('duck','lawn','closer','feet','Find the wide feet.','Look under the body.');
      find('robin','lilies','find','beak','Select the robin’s beak.','Look near the eye.');
      compare('heron duck robin','duck','Who has a wide flat beak?','Look for the duck.','lawn');
    } else {
      find('pigeon','lawn','closer','beak','Where is this bird’s beak?','Look near the eye.');
      find('budgie','lawn','place','wing','Put a feather on this wing.','Look along the back.','feather');
      find('duck','lilies','find','feet','What can this duck stand on?','Find the toes.');
      find('pigeon','pond','feed','beak','Help this bird take a seed.','Choose the beak.','grain');
      compare('pigeon duck heron','heron','Who has a beak like a long point?','Find the heron.','pool');
      find('budgie','pond','closer','feet','Show the feet that grip.','Look for claws.');
      find('pigeon','pool','place','wing','Where does this wing feather go?','Find the wing.','feather');
      find('robin','pool','flight','wing','Send the robin into the air.','Choose the wing.');
      compare('duck pigeon robin','duck','Choose the widest beak.','Look for the duck.','pond');
      find('budgie','lawn','feed','beak','Take a seed to the beak.','Find the small curved beak.','grain');
      find('pigeon','lilies','find','feet','What would grip a branch?','Look under the bird.');
      find('heron','lilies','closer','wing','Show the wing on this tall bird.','Look for folded feathers.');
    }

    const guest=level===2?'pigeon':'robin';
    const other=level===2?'budgie':'duck';
    find(guest,'lilies','place','wing','Match this feather to the folded wing.','Find the wing.','feather');
    find(other,'pond','feed','beak','Give this bird a seed.','Choose its beak.','grain');
    find('heron','lawn','closer','beak','Show the tip of the long beak.','Find the point.');
    find(guest,'lawn','closer','feet','What holds this bird up?','Look for toes.');
    find('heron','lilies','find','feet','Find the feet on the stone.','Follow the long legs.');
    find(other,'pool','place','wing','Where do these feathers belong?','Choose the folded wing.','feather');
    find(guest,'pool','feed','beak','Which part can take the seed?','Find the beak.','grain');
    find(other,'lilies','closer','beak','Where does this bird pick up food?','Look near the eye.');
    compare(level?'duck heron '+guest:'heron robin','heron','Who has the longest beak?','Find the heron.','pond');
    compare(level?'duck '+guest+' heron':'duck robin','duck','Find the beak like a wide spoon.','Look for the duck.','lawn');
    return out;
  }
  // Sunflower cotyledons rise above the soil. At the next visit the first
  // opposite pair of true leaves has grown between them. No buried bean.
  function sunflower(step) {
    const seed='<path fill="#473927" stroke="#d5be93" stroke-width="2" d="M150 211Q113 228 150 247Q187 228 150 211Z"/>'+
      '<path stroke="#c6b189" fill="none" stroke-width="3" d="M149 215Q135 229 149 244M153 216Q163 230 151 244"/>';
    const root='<path class="sun-root" d="M150 235Q140 258 154 280T148 330M148 263Q129 273 109 301M155 283L187 310"/>';
    const cotyledon='<path fill="#98b84b" stroke="#648239" d="M150 158C125 110 53 109 59 141Q66 172 150 158Z"/>'+
      '<path d="M149 158L76 135" stroke="#dfdf8b" fill="none" stroke-width="2"/>';
    const leaf='<path d="M150 101Q137 93 121 91Q115 112 82 98L72 97L70 93L57 92L56 88Q38 75 20 44L43 43L46 39L57 40L62 35Q117 28 122 85L150 95Z" fill="#52802e" stroke="#819941"/>'+
      '<path d="M150 99L36 50M78 68L75 49M101 79L101 56M94 75L77 83" stroke="#cccf6a" stroke-width="2" fill="none"/>';
    const pair=x=>x+'<g transform="translate(300) scale(-1 1)">'+x+'</g>';
    return `<svg data-growth="s${step}" class="sun-seedling" preserveAspectRatio="none" viewBox="0 0 300 350" aria-hidden="true">
      ${step?root:''}${step<2?seed:''}
      ${step===2?'<path d="M150 234C149 203 122 163 141 150Q166 137 173 175" stroke="#91af3f" stroke-width="10" fill="none"/><g transform="translate(25 -35)">'+seed+'</g>':''}
      ${step>2?`<path d="M150 236 Q147 185 150 ${step===3?154:95}" fill="none" stroke="#89a837" stroke-width="10"/>${pair(cotyledon)}`:''}
      ${step===4?pair(leaf):''}</svg>`;
  }
  function sunRow(series) {
    const width=100/series.length;
    return scene('bed',series.map((s,i)=>button(growth[s],['Seed','Root','Shoot','Seed leaves','First true leaves'][s],
      sunflower(s),'moment solar',`left:${(i+.5)*width}%;width:${width}%`)).join(''));
  }
  const sunStory=()=>[
    {...scene('lawn',piece('sunflower',24,3,52,91)),line:'Here is a sunflower.',ms:2500},
    ...['It starts as a seed.','A root grows down.','A shoot comes up.',
      'Two seed leaves open above the soil.','New leaves grow between them.'].map((line,i)=>({
        ...scene('bed','<span class="moment solar" style="left:50%">'+sunflower(i)+'</span>'),line,ms:2600}))
  ];
  function growing(level,k) {
    const out=[];
    const names=['the seed','the root','the shoot','the two leaves','the new leaf'];
    const useSun=level===2;
    const render=ids=>useSun?sunRow(ids):row(ids,ids);
    const order=ids=>out.push(ordered(ids.map(i=>growth[i]),k,v=>render(v.map(id=>growth.indexOf(id))),
      {seed:useSun?'the sunflower seed':'the seed',root:'the root',shoot:'the shoot',pair:useSun?'the seed leaves':'the two leaves',new:useSun?'the new leaves':'the new leaf'}));
    const choose=(task,line,n,...ids)=>{
      const label=useSun?['the seed','the first root','the shoot','two seed leaves','the new leaves'][n]:names[n];
      out.push(make(task,line,'Find '+label+'.',growth[n],render(pick(ids,k)),label[0].toUpperCase()+label.slice(1)+'.'));
    };
    const close=(phase,ids,goal,line,hint,task='find')=>{
      let body=plant(phase,50,1,ids);
      if(phase===2) body+=hit('shoot',43,31,19,27);
      if(goal==='a') body+='<button class="cut region" data-also="a" aria-label="Leaf" style="'+pos(50,25,22,23)+'"></button>';
      out.push(make(task,line,hint,goal,scene('bed',body),responses[goal]));
    };
    if(level===0) {
      choose('before','Which came first?',0,2,0);
      choose('change','Where have two leaves opened?',3,2,3);
      close(1,['seed','root'],'root','Show what grew down.','Find the root.','trace');
      choose('after','What grew from this seed first?',1,0,1);
      choose('find','Find the shoot above the soil.',2,1,2);
      choose('before','Where are just two leaves open?',3,3,4);
      out.push(make('water','Where should we pour the water?','Choose the soil.','soil',waterAgain(),'Water soaks into the soil.'));
      choose('change','Find a leaf in three parts.',4,2,4);
      close(2,['seed'],'seed','Where is the seed under this shoot?','Look below the soil.');
      choose('after','Which picture came later?',3,0,3);
      choose('find','Find a root without a shoot.',1,1,3);
      choose('before','Show the start of our bean story.',0,0,4);
    } else if(level===1) {
      order([0,2,3]);
      close(4,['a','b','new'],'new','Find the new leaf.','Look above the first two.','change');
      choose('before','Where did growth start?',0,0,1,4);
      close(2,['seed','root'],'shoot','What grew up from the soil?','Look above the bean.','trace');
      choose('change','Find the plant with just two leaves.',3,1,3,4);
      order([1,2,4]);
      choose('after','Find the shoot before its leaves open.',2,0,2,4);
      close(3,['a','root','seed'],'root','Show the branching root.','Follow the lines under the bean.','trace');
      choose('find','Where has the root just appeared?',1,0,1,3);
      order([2,3,4]);
      choose('change','Which seed has no root yet?',0,0,1,2);
      out.push(make('match','Put the loose leaf back.','Find its outline.','a',fillLeaf(),'Two single leaves together.'));
    } else {
      order([0,2,3]);
      choose('change','Find the sunflower with new leaves.',4,1,3,4);
      choose('before','Which came before the shoot?',1,1,2,3);
      order([0,1,2]);
      choose('find','Find the sunflower seed on its own.',0,0,1,4);
      choose('after','Which grew after the first two leaves?',4,2,3,4);
      choose('trace','Where has a root just grown down?',1,0,1,3);
      order([0,2,4]);
      choose('find','Show the shoot before the leaves open.',2,1,2,4);
      choose('before','What came before the leaves opened?',0,0,3,4);
      out.push(make('compare','Which plant lifts its seed leaves above the soil?','Find the small round leaves.','sunflower',
        scene('bed',button('bean','Bean',plant(3,50,.9,[],2),'moment','left:25%;width:50%')+
          button('sunflower','Sunflower',sunflower(3),'moment solar','left:75%;width:50%')),'The sunflower.'));
      out.push(make('match','Find the plant with a leaf in three parts.','Look above the first leaves.','bean',
        scene('bed',button('bean','Bean',plant(4,50,.9,[],2),'moment','left:25%;width:50%')+
          button('sunflower','Sunflower',sunflower(4),'moment solar','left:75%;width:50%')),'The bean leaf has three parts.'));
    }

    if(!level) {
      choose('after','Find the seed with a new root.',1,1,4);
      choose('find','Where is the seed still on its own?',0,0,3);
      choose('change','Where did the new leaf grow?',4,3,4);
      choose('before','What came before the shoot?',1,1,2);
      choose('find','Which seed has started to grow?',1,0,1);
      choose('after','What grew after the shoot?',3,2,3);
      close(3,['a','root'],'a','Find a leaf above the ground.','Look above the soil.','trace');
      close(4,['new','seed'],'new','Show the leaf at the top.','Find the three parts.','trace');
      choose('before','Which came before the leaves?',2,2,4);
      choose('change','Find the bean with no shoot yet.',0,0,4);
    } else {
      choose('change',useSun?'Where have the seed leaves just opened?':'Where have the first two leaves just opened?',3,0,1,3);
      choose('find','Find the root before the shoot appeared.',1,1,2,4);
      choose('after','What came just after the shoot?',3,1,2,3);
      choose('before','Which came before the root?',0,0,1,2);
      choose('trace','Show the shoot coming through the soil.',2,2,3,4);
      choose('find','Which plant has the most leaves?',4,0,1,4);
      choose('after','Which of these came last?',4,0,3,4);
      choose('change','Find the first leaves opening.',3,0,2,3);
      choose('before','What grew before the first leaves?',2,2,3,4);
      choose('trace','Show where the first root appeared.',1,0,1,4);
    }
    if(level===2) {
      const detail=(step,line,target,hint,areas,yes)=>{
        const inside='<span class="moment solar" style="left:50%">'+sunflower(step)+'</span>';
        out.push(make('trace',line,hint,target,scene('bed',inside+areas),yes));
      };
      detail(4,'Show the two seed leaves.','pair','Look below the new leaves.',
        hit('pair',33,32,34,17)+hit('new',25,7,50,23)+hit('root',38,65,24,31),'The seed leaves.');
      detail(3,'Follow the stem down to the root.','root','Find the root in the soil.',
        hit('root',39,65,23,32)+hit('stem',43,49,14,16)+hit('pair',32,30,36,19),'The root grows down.');
      detail(2,'Show the part coming up.','shoot','Find the loop above the soil.',
        hit('shoot',41,35,13,22)+hit('root',38,65,24,32)+hit('seed',54,48,10,14),'A shoot.');
    } else if(level===1) {
      close(4,['a','new','seed'],'seed','Where is the bean now?','Look under the soil.');
      close(3,['a','b','seed'],'seed','Find the seed below the two leaves.','Look under the soil.');
      choose('trace','Find the shoot among these visits.',2,1,2,3);
    } else {
      close(4,['seed','root'],'root','Where are the roots now?','Look under the bean.','trace');
      close(3,['seed','root'],'seed','Find the bean below the first leaves.','Look under the soil.');
    }
    return out;
  }
  function harvest(level,k) {
    const out=[];
    const nouns={bloom:'the flower',tiny:'the tiny pod',pod:'the long pod',ripe:'the dry pod',split:'the open pod',
      buds:'the apple buds',blossom:'the blossom',young:'the little apple',apple:'the big apple',core:'the open apple'};
    const ask=(task,line,target,ids,done,extra='')=>{
      out.push(make(task,line,'Find '+nouns[target]+'.',target,visits(pick(ids.split(' '),k),'',extra),
        done?(target==='apple'?'There are pips inside.':'The dry pod opens.'):responses[target],done));
    };
    function order(ids) {out.push(ordered(ids.split(' '),k,ids=>visits(ids),nouns));}
    function inside(apple,returnSeed) {
      const seed=apple?'pip':'bean';
      const target=returnSeed?(apple?'core':'split'):(apple?'pip':'seeds');
      const loose=returnSeed?piece(seed,19,65,17,21,'gift'):'';
      let s;
      if(apple) s=tree('core',returnSeed?'core':'',appleLeaf()+loose+
        (returnSeed?'':hit('pip',38,46,16,23))+
        (level?(returnSeed?hit('branch',25,10,34,16):hit('skin',54,44,7,25)):''));
      else s=stem('split',beanLeaf()+loose+(returnSeed?'':hit('seeds',66,30,17,60))+
        (level?(returnSeed?hit('stem',31,0,30,14):hit('pod',54,38,12,49)):''),undefined,'',returnSeed?'split':'');
      out.push(make(returnSeed?'fit':'inside',returnSeed?(apple?'Put the pip back.':'Put the bean back.'):
        (apple?'Find the apple pips.':'Find a seed inside the pod.'),
        apple?'Look inside the apple.':'Look inside the open pod.',target,s,apple?'Pips are seeds.':'Beans are seeds.'));
    }
    const visit=ids=>ask('guide','Where can the bee bring pollen?','bloom',ids,null,bee(3,75,16));
    const split=stem('split','',undefined,'unzip'),core=tree('core','','',[50,58,1.28]);
    if(!level) {
      visit('tiny bloom');
      // Reference remains visible throughout. Only the two alternatives accept input.
      out.push(make('before','What came before the tiny pod?','Find the flower.','bloom',
        visits(k%2?['pod','tiny','bloom']:['bloom','tiny','pod'],'tiny'),'The flower came first.'));
      ask('change','Find the pod that has grown longer.','pod','tiny pod');
      ask('open','Which pod is ready to split?','ripe','ripe pod',split);
      inside(false,false);
      inside(false,true);
      ask('before','What grew first on this branch?','buds','buds blossom');
      ask('change','Which apple is still small?','young','apple young');
      ask('open','Open the big apple.','apple','apple blossom',core);
      inside(true,false);
      ask('after','What grew after the flower?','tiny','bloom tiny');
      ask('find','Show the open pod.','split','split ripe');
    } else if(level===1) {
      order('bloom tiny pod');
      ask('open','Open the dry bean pod.','ripe','tiny pod ripe',split);
      inside(false,false);
      order('buds blossom apple');
      visit('bloom ripe pod');
      inside(false,true);
      ask('change','Which pod is just starting to grow?','tiny','tiny ripe split');
      ask('after','Which came just after the blossom?','young','buds blossom young');
      ask('before','What came just before the pod split?','ripe','pod ripe split');
      ask('find','Show the closed buds.','buds','apple buds young');
      order('tiny pod split');
      ask('open','Open the biggest apple.','apple','apple young blossom',core);
    } else {
      inside(true,true);
      ask('before','What came just before the little apple?','blossom','blossom young apple');
      order('buds blossom young');
      ask('change','Find the big whole apple.','apple','core apple young');
      ask('inside','Where can you see pips?','core','core blossom apple');
      order('blossom young core');
      ask('open','Which pod can open now?','ripe','ripe tiny bloom',split);
      inside(true,false);
      ask('after','Which came after the dry pod opened?','split','bloom ripe split');
      ask('find','Where can you see the apple flower?','blossom','buds blossom core');
      order('bloom pod split');
      ask('change','Find the small fruit.','young','buds young core');
    }

    if(!level) {
      ask('after','What came after the tiny pod?','pod','tiny pod');
      ask('change','Where have the apple flowers opened?','blossom','buds blossom');
      ask('find','Find the flower before the apple.','blossom','apple blossom');
      ask('before','Which grew before the big apple?','young','young apple');
      ask('open','Open the dry pod to find seeds.','ripe','ripe tiny',split);
      ask('inside','Where can you see the apple seeds?','core','apple core');
      ask('change','Where did the petals fall away?','tiny','bloom tiny');
      ask('after','Which grew after the blossom?','young','blossom young');
      ask('before','What was on the plant before the long pod?','bloom','bloom pod');
      ask('find','Find the beans in their open pod.','split','tiny split');
    } else if(level===1) {
      ask('after','What followed the apple buds?','blossom','buds blossom young');
      ask('change','Where has the bean pod dried?','ripe','ripe bloom tiny');
      ask('find','Find the long pod before it dries.','pod','pod ripe split');
      ask('inside','Where can you see the beans?','split','pod tiny split');
      ask('before','What came just before the big apple?','young','blossom young apple');
      ask('find','Show the petals on the bean plant.','bloom','bloom tiny ripe');
      ask('open','Open the pod that has dried.','ripe','ripe bloom pod',split);
      ask('after','What came just after the flower?','tiny','tiny bloom pod');
      ask('inside','Show the apple cut in half.','core','core buds apple');
      ask('change','Where are the petals still shut?','buds','blossom buds apple');
    } else {
      const takeBack=(seed,target,line,choices)=>{
        const apple=seed==='pip';
        const gift=piece(seed,42,77,15,18,'gift carrier');
        out.push(make('fit',line,apple?'Find the cut apple.':'Find the split pod.',target,
          visits(pick(choices,k),'',gift),apple?'Pips are apple seeds.':'Beans grow inside pods.',
          apple?core:split));
      };
      takeBack('pip','core','Where does this pip belong?',['split','core','bloom']);
      takeBack('bean','split','Return this seed to its pod.',['split','core','blossom']);
      ask('inside','Where can you see bean seeds?','split','split apple core');
      ask('after','What grows from apple blossom?','young','young tiny blossom');
      ask('find','Find the tiny pod among the apples.','tiny','tiny young apple');
      ask('before','Which flower came before the apple?','blossom','blossom bloom apple');
      ask('open','Open the dry pod to see the beans.','ripe','ripe apple buds',split);
      ask('change','What did the bean flower become?','pod','bloom apple pod');
      ask('inside','Which fruit has pips showing?','core','core split tiny');
      ask('open','Open the fruit that holds pips.','apple','apple pod bloom',core);
    }
    return out;
  }
  function waters(level,k) {
    const out=[];
    const zones={
      pond:{water:[48,36,23,15],pad:[71,38,23,12],grass:[2,65,91,34],reeds:[84,1,16,31],rock:[41,21,29,14]},
      shore:{waves:[2,28,96,26],shell:[2,64,21,29],sand:[26,68,66,32],water:[2,28,96,26]},
      pool:{reeds:[0,0,26,78],water:[39,53,40,28],pad:[23,59,18,14],grass:[33,31,35,15]},
      beach:{water:[3,39,93,26],shell:[2,73,20,22],sand:[20,84,42,16]},
      coast:{waves:[18,36,82,29],rock:[0,66,31,30],sand:[62,85,37,15]},
      lilies:{water:[27,46,41,28],pad:[52,74,21,20],lilypetal:[72,54,22,25],tree:[0,1,19,53]}
    };
    function find(bg,task,line,key,others,hint) {
      const keys=pick([key,...others.split(' ')],k);
      let body=keys.map(id=>hit(id,...zones[bg][id])).join('');
      // A floating leaf is a valid choice whichever one the child notices.
      if(keys.includes('pad')) {
        const pads=bg==='pool'?[[18,78,28,18],[76,63,20,16]]:bg==='lilies'?[[86,56,13,10]]:[];
        for(const box of pads) body+='<button class="cut region" aria-label="Leaf" data-also="pad" style="'+pos(...box)+'"></button>';
      }
      const [x,y,w,h]=zones[bg][key];
      out.push(make(task,line,hint,key,scene(bg,body),responses[key],task==='closer'?scene(bg,'',[x+w/2,y+h/2,1.72]):
        key==='waves'&&bg==='shore'?scene(bg,foam,undefined,'wash'):null));
    }
    const where=(a,b,task,line,key,gift='',living=false)=>{
      const [x,y]=pick([a,b],k);
      const wet=key==='pond';
      const s=places(x,y,gift,living);
      const result=gift?scene(wet?a:b,wet?piece('frog',28,56,31,33):piece('crab',39,68,28,24)):null;
      out.push(make(task,line,wet?'Look for the still pond.':'Find the sea.',key,s,wet?'The pond.':'The shore.',result));
    };
    const frog=(a,b)=>where(a,b,'home',a==='lilies'?'Where can this frog find still water?':a==='pool'?'Help the frog find the pond.':'Take the frog home.','pond','frog');
    const crab=(a,b)=>where(a,b,'home',b==='coast'?'Help the crab find the waves.':b==='beach'?'Where can this crab find sand?':'Take the crab home.','shore','crab');
    function both(a,b,first) {
      const pondFirst=k%2===0;
      const s=places(pondFirst?a:b,pondFirst?b:a,'',false,false);
      const side=pondFirst?0:50;
      const p=a==='pond'?35:a==='pool'?53:46;
      const body=hit('pond',side+2,p,46,18)+hit('shore',52-side,34,46,24)+
        hit('sand',55-side,75,42,23)+hit(a==='pond'?'grass':'reeds',side+2,a==='pond'?66:2,44,30);
      const next=first==='pond'?'shore':'pond';
      out.push(make('both',first==='pond'?'Find the pond water.':'Find the sea water.',
        first==='pond'?'Look for still water.':'Look for waves.',first,sceneWith(s,body),'Both places have water.',null,
        [[next,next==='pond'?'Now find water in the pond.':'Now find water at the shore.',next==='pond'?'Look beside the reeds.':'Find the sea.']]));
    }
    if(!level) {
      find('pond','find','Find water in the pond.','water','grass','Look near the reeds.');
      crab('pond','shore');
      find('pool','closer','Where are the tall reeds?','reeds','water','Look for tall plants.');
      find('shore','find','Find the waves.','waves','shell','Look for water rolling in.');
      frog('pool','beach');
      where('lilies','coast','compare','Where is the water still?','pond');
      find('beach','closer','Find the shell on the sand.','shell','water','Look for the fan shape.');
      where('pool','shore','clue','Who lives by our pond?','pond','',true);
      where('pond','coast','compare','Where are the waves?','shore');
      where('lilies','shore','clue','Find the crab’s home.','shore','',true);
      frog('pond','beach');
      find('coast','find','Show the waves rolling in.','waves','sand','Look for white foam.');
    } else {
      const transfer=level===2;
      const p=transfer?'lilies':'pool',c=transfer?'coast':'beach';
      const pond=transfer?'pool':'pond',shore=transfer?'beach':'shore';
      const home=(animal,bg,other)=>{
        const frogHere=animal==='frog';
        const body=piece(animal,38,2,24,27,'gift carrier')+
          hit(frogHere?'water':'sand',...zones[bg][frogHere?'water':'sand'])+
          other.map(id=>hit(id,...zones[bg][id])).join('');
        out.push(make('home',frogHere?'Help the frog jump into water.':'Take the crab to the sand.',
          frogHere?'Find pond water.':'Find sand below the waves.',frogHere?'water':'sand',
          scene(bg,body),frogHere?'Into the pond.':'On the sand.',
          scene(bg,frogHere?piece('frog',43,45,21,21):piece('crab',44,72,22,20))));
      };
      home('frog',p,transfer?['tree','lilypetal']:['grass','reeds']);
      home('crab',shore,[transfer?'water':'waves','shell']);
      both(pond,shore,transfer?'shore':'pond');
      find(p,'closer',transfer?'Find the water lily flower.':'Find the tall pond plants.',transfer?'lilypetal':'reeds',transfer?'tree water':'water pad',transfer?'Find the petals.':'Find the reeds.');
      find(c,'find',transfer?'Where are the rocks?':'Where is the sea water?',transfer?'rock':'water',transfer?'waves sand':'shell sand',transfer?'Look for stones.':'Look beyond the sand.');
      find(pond,'closer','Show a leaf floating on the pond.','pad','water reeds','Look on the water.');
      where(p,shore,'compare',transfer?'Where is the water rolling in?':'Which place has a sandy shore?','shore');
      where(pond,c,'clue',transfer?'Who lives near the reeds?':'Find the pond visitor.','pond','',true);
      both(pond,c,transfer?'pond':'shore');
      const visitors=pick(['frog','crab','stone'],k);
      out.push(make('match',transfer?'Who walked on the sand?':'Who jumped into the pond?',transfer?'Find the crab.':'Find the frog.',
        transfer?'crab':'frog',scene(transfer?'coast':'lawn',visitors.map((id,i)=>
          card(id,4+32*i,55,28,33)).join(''))));
      crab(p,c);
      frog(pond,shore);
    }

    if(!level) {
      where('pond','shore','compare','Which place has waves?','shore');
      frog('lilies','beach');
      find('pool','find','Show the still water.','water','reeds','Look beside the reeds.');
      where('pond','beach','clue','Find the animal that jumps.','pond','',true);
      where('lilies','shore','compare','Show the pond.','pond');
      crab('pool','coast');
      find('lilies','closer','Find a flower on the water.','lilypetal','tree','Look for petals.');
      find('shore','closer','Show the shell near the waves.','shell','waves','Find the fan shape.');
      where('pool','coast','clue','Who walks on the shore?','shore','',true);
      find('beach','find','Find the water beside the sand.','water','shell','Look for waves.');
    } else {
      const pond=level===2?'lilies':'pool',sea=level===2?'coast':'beach';
      where(pond,sea,'clue',level===2?'Who lives beside the waves?':'Show the visitor at the shore.','shore','',true);
      where('pond',sea,'compare',level===2?'Find the place with a floating leaf.':'Which place has tall reeds?','pond');
      where(pond,'shore','clue',level===2?'Who jumps into still water?':'Find the jumping animal.','pond','',true);
      crab('pond',sea);
      frog(pond,sea);
      find('shore','closer',level===2?'Show the shell below the waves.':'Find the shell on this shore.','shell','sand waves','Find the fan shape.');
      find('pool','find',level===2?'Where could a frog swim?':'Show the water by the reeds.','water','pad reeds','Look beside the leaves.');
      find('lilies','closer',level===2?'Find a leaf beside the water lily.':'Find a floating leaf.','pad','tree lilypetal','Look near the flower.');
      find('coast','find',level===2?'Show the water by the rocks.':'Where do the waves roll in?','waves','rock sand','Find the sea.');
      where('pool','shore','compare','Which place has still water?','pond');
    }
    return out;
  }
  const banks=[null,leaves,animals,birds,growing,harvest,waters];
  function pack(plan,all,layout) {
    const {stage,step}=plan;
    return banks[stage](step,layout,all).map((data,index)=>{
      const {picture,done,task,line,hint,target,yes,order}=data;
      // Mirror complete views only. Reading order in a time strip is fixed.
      const reverse=layout>=6 && task!=='order';
      const html=view(reverse?flip(picture):picture);
      const perItem={...responses,sunflower:'This is the sunflower.',twig:'This is a stalk.'};
      if(stage===4 && html.includes('moment')) {
        growth.forEach((id,j)=>perItem[id]=step===2?['A sunflower seed.','A root.','A shoot.',
          'Two seed leaves.','New leaves.'][j]:times[j]+'.');
      }
      if(stage===6 && task==='both') {
        perItem.pond='This is pond water.';perItem.shore='Here is the sea.';
      }
      const id=[stage,step,stage===2&&!all?'quiet':'full',index].join('-');
      return {plan,kind:'field',task,garden:true,order,done:done?view(reverse?flip(done):done):null,
        id,layout,line,hint,labels:perItem,target,yes,shown:yes,model:hint,html};
    });
  }
  function pictures(html) {
    // Count the visible subjects independent of position, crop or mirroring.
    const files=Array.from(html.matchAll(/(?:src|href)="[^"]*\/([\w-]+)\.webp"/g),m=>m[1]);
    const plants=Array.from(html.matchAll(/class="vine (g\d+)"|data-growth="(s\d+)"/g),m=>m[1]||m[2]);
    const fit=html.match(/missing-(wing|beak)/)?.[0]||'';
    return files.concat(plants,fit).sort().join('/');
  }
  const distractors=q=>Array.from(q.html.matchAll(/data-part="([^"]+)"/g),m=>m[1]).filter(id=>id!==q.target);
  const prompts=q=>[q.line,...(q.order||[]).map(item=>item[1])];
  function question(plan,state,all) {
    const pending=state.unfinished;
    if(pending && pending.step===plan.step && pending.all===all) {
      const q=pack(plan,all,pending.layout).find(item=>item.id===pending.id);
      if(q) {
        for(const id of pending.picked||[]) {
          if(id!==q.target || !q.order?.length) break;
          (q.picked||=[]).push(id);
          [q.target,q.line,q.hint]=q.order.shift();
          q.model=q.hint;
        }
        return Object.assign(q,{missed:pending.missed,used:pending.used,support:pending.support});
      }
    }
    // Keep the last nine encounters across changes of difficulty. Give each
    // subject a rest even if the order, viewpoint or question has changed.
    const recent=state.recent||[];
    const last=recent.slice(-9);
    const types=new Set(last.map(r=>r.task));
    const lines=last.flatMap(r=>r.lines);
    const others=new Set(last.flatMap(r=>r.others));
    const usedPictures=new Set(last.map(r=>r.set));
    const layout=Math.floor(Math.random()*12);
    // Prefer a picture with two unused questions early, leaving room for
    // its other question when this illustration is eligible again.
    const bank=pack(plan,all,layout);
    const available=new Map();
    for(const q of bank) {
      const key=pictures(q.html);
      if(!recent.some(r=>r.id===q.id)) available.set(key,(available.get(key)||0)+1);
    }
    const candidates=bank.map(q=>{
      const age=recent.findLastIndex(r=>r.id===q.id);
      const key=pictures(q.html);
      const pictureUsed=usedPictures.has(key);
      const invalid=
        (last.length===9 && others.size<3 && distractors(q).every(id=>others.has(id))) ||
        prompts(q).some(line=>lines.filter(l=>l===line).length>=2) ||
        (last.length===9 && types.size<4 && types.has(q.task));
      const repeat=recent.some(r=>r.lines[0]===q.line);
      const frequency=last.filter(r=>r.task===q.task).length;
      // Hard priorities stay separate from the shuffle. Only re-use a
      // recent question if every unused one would break a variety rule.
      const score=frequency*15+Math.random()*60+(last.at(-1)?.task===q.task?60:0)
        -(available.get(key)>1?45:0)
        -(last.length>=6 && others.size<3 && distractors(q).some(id=>!others.has(id))?45:0);
      return {q,pictureUsed,invalid,age,repeat,score};
    });
    candidates.sort((a,b)=>a.pictureUsed-b.pictureUsed || a.invalid-b.invalid ||
      a.age-b.age || a.repeat-b.repeat || a.score-b.score);
    let q=candidates[0].q;
    const old=recent.findLast(r=>r.id===q.id);
    if(old && old.layout===layout) q=pack(plan,all,(layout+7)%12).find(item=>item.id===q.id);
    return q;
  }
  function remember(state,q,all,finished=false) {
    if(finished) {
      const lines=state.unfinished?.lines||prompts(q);
      const record={id:q.id,layout:q.layout,task:q.task,lines,others:state.unfinished?.others||distractors(q),set:pictures(q.html)};
      // Nineteen previous turns cover the previous full sitting and every
      // earlier turn in this one, including after a reload.
      state.recent=[...(state.recent||[]),record].slice(-19);
      delete state.unfinished;
      return;
    }
    const lines=q.picked?.length?state.unfinished?.lines:prompts(q);
    const others=q.picked?.length?state.unfinished?.others:distractors(q);
    state.unfinished={lines,others,step:q.plan.step,all,id:q.id,layout:q.layout,picked:q.picked,
      missed:q.missed,used:q.used,support:q.support};
  }
  return {question,remember,pack,arrange,sunStory};
}
