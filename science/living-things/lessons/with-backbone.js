(() => {
  const lines = [
    ["wb-frame",1,"open","Is there a *backbone* inside the snake?","Slide the frame over the snake.","Yes! A very long backbone."],
    ["wb-tag-vert",1,"tag","Hang up the word *vertebrate*.","Look for the backbone inside.","Yes! It has a backbone."],
    ["wb-tag-invert",1,"tag","Hang up the word *invertebrate*.","Look for the one with no bones.","Yes! It has no backbone."],
    ["wb-beetle",1,"open","Is there a *backbone* inside the beetle?","Slide the frame over the beetle.","Yes! You looked. No backbone in there."],
    ["wb-sort",1,"sort","With a *backbone*, or without?",{"cat":"It has bones all along its back.","robin":"It has bones inside, like the cat.","snail":"Its shell is hard, but it has no bones.","worm":"It is soft all over."},"Yes! Two with, two without."],
    ["wb-alike",2,"open","They look alike. Which one has a *backbone*?","Slide the frame over both of them.","Yes! The snake has one."],
    ["wb-five",2,"sort","Which *group* is it in?",{"tortoise":"It has dry scales.","newt":"It has smooth, wet skin.","badger":"It has fur."},"Yes! All three have a backbone."],
    ["wb-fish",2,"put","Which hoop is for the *fish*?",{"invertebrate hoop":"A fish has a backbone, all along its back."},"Yes! A fish is a vertebrate."],
    ["wb-none",2,"tap","Which one has no *backbone*?",{"frog":"It has bones in its long legs.","@hedgehog":"It has bones under its spines."},"Yes! A centipede is an invertebrate."],
    ["wb-you",2,"put","What do you have *inside* you?","You have no shell. Feel down your back.","Yes! You are a vertebrate too."],
    ["wb-legs",3,"sort","The same animals. How many *legs*?",{"cat":"Two at the front, two at the back.","robin":"Look under its body.","snail":"It slides on its soft foot.","worm":"It wriggles along the ground."},"Yes! Now they are in new groups."],
    ["wb-home",3,"sort","Another *question*. Where does it live?",{"stickleback":"It breathes under water.","tadpole":"It grows up in the pond.","worm":"It lives in damp soil.","baby":"Its nest is in a burrow."},"Yes! Pond, or under the ground."],
    ["wb-rule",3,"put","Who else fits in this *group*?","They all have wings. A lizard has none.","Yes! They all have wings."],
    ["wb-wrong",3,"tap","Which one is in the *wrong* group?",{"cat":"It has a backbone. It fits here.","robin":"It has bones inside. It fits here."},"Yes! A beetle has no backbone."],
    ["wb-tag-all",3,"tag","Hang up all three *words*.",{"vertebrate":"The animal with a backbone.","invertebrate":"The animal without one.","backbone":"The long row of bones."},"Yes! You know the two big groups."],
  ];
  const {piece:p,tag,put,names,tap,open,show,free,register,name}=Book;
  const {motion,wait}=Garden;
  const demo=(n,s,f)=>show(n,'garden',s,f,'@lawn');
  function scan(id,art,inside,x,y,w,h){
    const s=Board.seeInside(id,art,inside,[x,y,w,h],[x,y,w+34,h+34]);
    if(art===inside)for(const scene of [s.scene,s.closed])
      scene[1].style.filter='saturate(.25) brightness(1.35) contrast(.67)';
    return s;
  }
  const cat=scan('cat','@tabby','@tabbyInside',225,308,349,192);
  const snail=scan('snail','snail','snail',675,308,315,175);
  const snake=scan('snake','@grassSnake','@grassSnakeInside',450,339,746,120);
  const bug=scan('bug','beetle','beetle',450,302,314,333);
  const top=scan('top','@grassSnake','@grassSnakeInside',450,146,679,108);
  const bottom=scan('bottom','worm','worm',450,400,388,138);
  const pair=[...cat.scene,...snail.scene];
  const labels={vertebrate:tag(212,316,208,504),invertebrate:tag(688,310,692,504)};
  const both=Board.groupSigns({backbone:['cat','robin'],'no backbone':['snail','worm']},true);
  const count=Board.groupSigns({four:['cat'],two:['robin'],none:['snail','worm']},true);
  const hoops=both.scene;
  const family=[...hoops,p('cat',[183,328,235,131],'@tabby'),p('snail',[632,314,183,119])];
  const small=scan('small','@grassSnake','@grassSnakeInside',450,124,443,72);
  const curled=p('snake',[221,418,312,55],'@grassSnake');
  const finish=put([...family,curled],{worm:'soft'},{bones:[232,416,282,103],soft:[706,424,222,111]},[],{
    byPlace:true,land:async b=>{
      const worm=b.add('worm',[706,424,197,81],'worm');
      await Promise.all([worm,b.world.get('snake')].map(w=>motion(w,
        [{scale:'1'},{scale:'1.03 .91'},{scale:'.79 1.28'}],950)));
    }
  });
  async function slide(o,b,s){
    b.clearSpots();b.setTray([]);b.handles({frame:s.tab});await o.open('frame');b.clearSpots();
  }
  function shine(b,id){
    const el=b.world.get(id);
    const copy=el.cloneNode();delete copy.dataset.piece;
    el.after(copy);copy.style.filter='brightness(1.7) drop-shadow(0 0 5px #ffe682)';
    return motion(copy,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'},{opacity:0}],1280).then(()=>copy.remove());
  }
  // Trace the back from the head towards the tail on each illustrated card.
  const backs=['M56 294 Q102 286 158 292','M324 263 Q299 258 248 303',
    'M504 283 Q455 296 386 294','M579 253 Q633 284 686 305','M760 285 Q818 245 858 314'];
  function light(b,i){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 900 600');
    svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    svg.innerHTML='<path d="'+backs[i]+'" fill="none" stroke="#fff9c9" stroke-width="8" stroke-dasharray="5 2" style="filter:drop-shadow(0 1px 2px #49331e)"/>';
    b.world.get('animal'+i).after(svg);
    return motion(svg,[{opacity:0,clipPath:Paper.still()?'none':'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0)'}],820);
  }
  const cards=['@riverFish','frog','lizard','robin','rabbit'].flatMap((art,i)=>{
    const x=98+i*176;
    return [p('paper'+i,[x,293,174,203],'@keyFace',{objectFit:'fill'}),p('animal'+i,[x,293,142,148],art)];
  });
  const fish=Board.groupSigns({vertebrate:['@fishCard'],invertebrate:[]},true);
  const childAt=[450,290,187,530];
  // From behind: the bones start at the neck, under the hair.
  const neck={clipPath:'inset(26% 0 0 0)'};
  const child=put([p('child',childAt,'@childFromBehind'),p('ghost',childAt,'@childBackLayer',{opacity:.4,...neck})],
    {'@childBack':'back'},{back:[450,229,90,159]},['shell'],{land:b=>{Object.assign(b.add('spine',childAt,'@childBackLayer').style,neck)}});
  const winged=[p('ring',[450,347,849,436],'@goldHoop',{objectFit:'fill'}),
    p('robin',[224,311,211,186],'@wingRobin'),p('bee',[453,271,188,165]),p('open',[675,318,232,178],'@ladyFlight')];
  const wrong=[...hoops,p('sign',[220,111,132,103],'@childBack'),p('none',[676,111,132,103],'@jellyCard'),
    p('cat',[145,324,187,157]),p('robin',[311,301,139,124]),p('beetle',[236,427,103,110])];
  register('with-backbone',lines,{
    painting:'@lawn',words:['vertebrate','invertebrate'],known:['backbone'],
    art:['@tabby','@tabbyInside','snail','@grassSnake','@grassSnakeInside','@viewFrame','worm'],
    show:demo(4,[...cat.closed],async(o,b)=>{
      await slide(o,b,cat);await Promise.all([shine(b,'catInside'),o.say('The cat has a *backbone*.')]);
      await name(o,b,'vertebrate',labels.vertebrate,'It is a *vertebrate*.');o.bead();
      b.clearSpots();await b.draw([...snail.closed]);await slide(o,b,snail);
      await o.say('The snail has *no* backbone.');
      await name(o,b,'invertebrate',labels.invertebrate,'It is an *invertebrate*.');o.bead();
      b.clearSpots();await b.draw([...family,...small.closed]);await slide(o,b,small);
      await Promise.all([shine(b,'smallInside'),o.say('The snake has a backbone *too*.')]);
      b.world.remove('smallFrame');b.world.remove('smallInside');
      const snake=b.world.get('small');delete snake.dataset.sign;
      await motion(snake,[{left:'25%',top:'14%'},{left:'12%',top:'35%',rotate:'-8deg'},{left:'7%',top:'65%',scale:'.7'}],1320);
      await b.draw([...family,curled]);o.bead();
      const worm=b.add('worm',[707,424,197,81],'worm');
      await Promise.all([o.say('The worm has *none*.'),motion(worm,[{left:'100%'},{left:'86%',scale:'.75 1.24'},{left:'77%'},{left:'68%',scale:'.8 1.22'},{left:'67.6%'}],1620)]);o.bead();
    }),
    yours:[free('Slide the *frame* over the cat.',open(cat.closed,{frame:cat.tab},{win:b=>shine(b,'catInside')})),
      free('Hang up the word *vertebrate*.',names(cat.scene,{vertebrate:labels.vertebrate})),
      free('Put the *worm* in its group.',finish)],
    arrive:{
      2:demo(2,cards,async(o,b)=>{
        const string=b.world.get('paper0');
        const thread=document.createElement('i');
        thread.style.cssText='position:absolute;top:34%;width:100%;border-top:3px solid #997042';
        string.before(thread);
        await Promise.all([o.say('These five *groups* have a backbone.'),...Array.from({length:5},async(_,i)=>{
          await wait(i*215);await light(b,i);
        })]);o.bead();await o.say('Do you know their *names*?');o.bead();
        thread.remove();b.world.pieces.querySelectorAll('svg').forEach(el=>el.remove());
      }),
      3:demo(2,hoops,async(o,b)=>{
        await Promise.all([Board.regroup(b,both,count),(async()=>{await o.say('The *same* animals.');o.bead();await o.say('Now a new *question*.')})()]);o.bead();
      })
    },
    cover(w){w.piece('catPicture',[281,375,61,48],'@fishCard').style.rotate='-9deg'}
  },{
    'wb-frame':open(snake.closed,{frame:snake.tab},{win:b=>shine(b,'snakeInside')}),
    'wb-tag-vert':names(pair,labels,['vertebrate']),
    'wb-tag-invert':names(pair,labels,['invertebrate']),
    'wb-beetle':open(bug.closed,{frame:bug.tab}),
    'wb-sort':both,
    'wb-alike':open([...top.closed,...bottom.closed],{snake:top.tab,worm:bottom.tab}),
    'wb-five':Board.groupSigns({reptile:['tortoise'],amphibian:['newt'],mammal:['badger']}),
    'wb-fish':{...fish,byPlace:true},
    'wb-none':tap([p('many',[445,469,461,120],'@centipede'),p('frog',[219,273,258,212]),p('spines',[663,273,319,205],'@hedgehog')],
      'centipede',{centipede:[445,469,470,135],frog:[219,273,258,212],hedgehog:[663,273,319,205]}),
    'wb-you':child,
    'wb-legs':count,
    'wb-home':Board.groupSigns({'in the pond':['stickleback','tadpole'],'under the ground':['worm','baby']}),
    'wb-rule':put(winged,{'@peacock':'hoop'},{hoop:[457,457,187,146]},['lizard']),
    'wb-wrong':tap(wrong,'beetle',{beetle:wrong[6].at,cat:wrong[4].at,robin:wrong[5].at},{win:async b=>{
      const el=b.world.get('beetle');delete el.dataset.sign;
      await motion(el,[{left:'20%'},{left:'43%',rotate:'7deg'},{left:'69%',rotate:'-6deg'}],1450);
      Garden.box(el,[676,427,103,110]);
    }}),
    'wb-tag-all':names(pair,{...labels,backbone:tag(202,277,267,100)})
  });
})();
