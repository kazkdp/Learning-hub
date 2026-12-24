(() => {
  const lines = [
    ["f-tag-tomato", 1, "tag", "Hang up the word *tomato*.", "It is round and red.", "Yes! That is a tomato."],
    ["f-open", 1, "open", "Are there *seeds* inside? Look.", "Pull the tab.", "Yes! Lots of little seeds."],
    ["f-tag-fruit", 1, "tag", "Hang up the word *fruit*.", "A fruit has seeds inside.", "Yes! A tomato is a fruit."],
    ["f-gap", 1, "put", "Where does this *seed* go?", "Look for more seeds like it.", "Yes! Seeds are inside the fruit."],
    ["f-plant", 1, "care", "Grow a new *tomato* plant.", "A seed grows into a new plant.", "Yes! A new plant is growing."],
    ["f-tag-peas", 2, "tag", "Hang up the word *peas*.", "They are round, in a row.", "Yes! Those are the peas."],
    ["f-look", 2, "open", "Find the *peas*. Open one.", "Pull a tab and look.", "Yes! The peas are in the pod."],
    ["f-seeds", 2, "sort", "Put each *seed* back in its fruit.", {"pea": "It is round and green.", "pip": "It is brown.", "tomato seed": "It is small and flat."}, "Yes! Every fruit has its seeds."],
    ["f-pea-next", 2, "next", "A pea is in the soil. What comes *next*?", {"pod": "The pod comes much later.", "flower": "The flower comes later."}, "Yes! A pea is a seed."],
    ["f-find-seeds", 2, "tap", "Tap the *seeds*.", "The seeds are inside. They are round.", "Yes! Peas are seeds."],
    ["f-tag-carrot", 3, "tag", "Hang up the word *carrot*.", "It is long and orange.", "Yes! That is a carrot."],
    ["f-pull", 3, "open", "We eat this *root*. Pull it up.", "Pull and look. Is there a big root?", "Yes! A carrot is a root."],
    ["f-part", 3, "sort", "Which *part* do we eat?", {"carrot": "It grew in the soil.", "lettuce": "It is flat and green.", "tomato": "It has seeds inside."}, "Yes! Root, leaves and fruit."],
    ["f-sort", 3, "sort", "Are there *seeds* inside?", {"tomato": "Remember what was inside.", "pod": "Remember the peas.", "carrot": "It is a root.", "lettuce": "It is leaves."}, "Yes! Fruits have seeds inside."],
    ["f-lunch", 3, "put", "Which one is a *fruit*? Put it on the plate.", {"carrot": "It has no seeds. It is a root.", "lettuce": "It has no seeds. We eat its leaves."}, "Yes! It has seeds inside."]
  ];
  const {piece:p,tag,put,names,tap,open,handle,free,show,name,give,register}=Book;
  const {plant:a,light,sort}=Field;
  const {motion}=Garden;
  const veg='@veg',sunny=[531,298,115,64];
  const tomato=tag(481,316,705,135),fruit=tag(359,349,185,144),leaf=tag(701,316,721,102);
  const split=Cut.halves(449,335,344,'@tomato','@tomatoInside');
  const cut=open([...split.scene,p('seam',[449,338,2,253],'@soil',{objectFit:'fill',opacity:'.68'})],{tomato:{...split.tab,
    paint(b,n){split.tab.paint(b,n);b.world.get('seam').style.opacity=.68*(1-n);},
    after:b=>light(b.world.get('inside'))
  }});
  const whole=[a('plant',[510,179,243,280],'tomatoPlant'),a('red',[470,197,107],'tomato',{transformOrigin:'top'})];
  const fresh=[a('tomato',[345,319,307]),p('leaf',[682,302,227])],inside=[a('cut',[345,319,307],'tomatoInside'),fresh[1]];
  async function grow(b){
    b.clearSpots();
    const seed=b.add('seed',[531,305,55],'@tomatoSeed');
    await motion(seed,[{translate:'0 -69%',rotate:'-60deg'},{translate:'0 0',rotate:'20deg'}],630);
    b.crumbs(531,305);await b.days(2.06);
    seed.remove();
    await b.grow('plant',[531,194,206,234],{art:'@tomatoPlant',ms:2550});
    await b.grow('red',[491,213,76],{art:'@tomato',from:'top',ms:1420});
    await swing(b);
  }
  function swing(b){
    const el=b.world.get('red');el.style.transformOrigin='top';
    return motion(el,[-14,12,-7,4,-1,0].map(r=>({rotate:r+'deg'})),1940);
  }
  const sow=put([],{'@tomatoSeed':'soil'},{soil:sunny},[],{land:grow});
  const pods=[a('row',[339,312,229,428],'peas'),a('pod',[654,318,197,406],'peaPod')];
  const peas=open([pods[0],a('shell',pods[0].at,'peaPod')],{shell:handle('swing',[306,415],[559,300],{
    angle:-74,paint(b,n){b.world.get('shell').style.transformOrigin='77% 10%';b.world.get('row').style.opacity=Math.min(1,n*5);}
  })});
  const carrot=[a('carrot',[355,408,187,354],'carrot',{clipPath:'inset(0 0 65%)'}),a('lettuce',[647,285,209])];
  const pull=open(carrot,{
    carrot:handle('tab',[306,282],[306,83],{travel:-59,paint(b,n){b.world.get('carrot').style.clipPath='inset(0 0 '+(65*(1-n))+'%)';},after:b=>b.crumbs(355,317)}),
    lettuce:handle('tab',[680,266],[680,110],{travel:-62,required:false})
  });
  const foods=[a('peas',[191,305,188,330]),a('apple',[444,305,230],'appleInside'),a('tomato',[714,305,228],'tomatoInside')];
  const find=open([foods[0],a('pod',foods[0].at,'peaPod'),...foods.slice(1),p('cover',foods[1].at,'apple'),a('red',foods[2].at,'tomato')],{
    pod:handle('swing',[214,385],[86,135],{angle:115,paint(b,n){b.world.get('pod').style.transformOrigin='70% 10%';}}),
    red:handle('flap',[735,359],[735,509],{required:false}),
    cover:handle('flap',[442,350],[442,509],{required:false})
  });
  const openArt={'@tomato':'tomatoInside','@peaPod':'peas','@carrot':'carrotCut','@lettuce':'lettuceCut'};
  async function see(b,id,s){
    const at=b.seat(s);
    const center=b.add(id,at,'@'+openArt[id]);
    const halves=[0,1].map(i=>{
      const el=b.add(id+i,at,id);
      el.style.clipPath=i?'inset(0 0 0 50%)':'inset(0 50% 0 0)';
      return el;
    });
    await Promise.all(halves.map((el,i)=>motion(el,[{translate:'0 0'},{translate:(i?40:-40)+'% 0',rotate:(i?12:-12)+'deg'},{translate:(i?55:-55)+'% 0',opacity:0}],1290).then(()=>el.remove())));
    await light(center);
  }
  register('food-parts',lines,{
    painting:veg,words:['tomato','fruit'],later:{2:['peas'],3:['carrot']},known:['seed','pod','roots','leaf'],
    days:true,art:['@tomatoPlant',...Object.values(openArt).map(s=>'@'+s)],demoDrop:{'@tomatoSeed':grow},
    show:show(4,'garden',whole,async(o,b)=>{
      await Promise.all([o.say('People grow *food* here.'),swing(b)]);
      await name(o,b,'tomato',tag(467,209,214,137),'A *tomato*.');o.bead();
      await b.scene('garden',veg,cut.scene);b.handles(cut.open);
      await o.say('A grown-up cut this one.');await o.open('tomato');
      await Promise.all([light(b.world.get('inside')),o.say('There are *seeds* inside.')]);o.bead();
      await name(o,b,'fruit',tag(457,310,676,94),'It has seeds, so it is a *fruit*.');o.bead();
      await b.scene('garden',veg,[]);await give(o,b,'@tomatoSeed',sunny);
      await o.say('A new *tomato* plant!');o.bead();
    },veg),
    arrive:{
      2:show(1,'garden',peas.scene,async(o,b)=>{
        b.handles(peas.open);await o.open('shell');await o.say('These are *peas*. They are the seeds.');o.bead();
      },veg),
      3:show(1,'garden',carrot,async(o,b)=>{
        b.handles({carrot:pull.open.carrot});await o.open('carrot');b.crumbs(355,318);await o.say('This is a *carrot*. It is a root.');o.bead();
      },veg)
    },
    yours:[free('*Open* the tomato.',cut),free('Hang up its name: *fruit*.',names([split.scene[0]],{fruit})),free('*Plant* a tomato seed.',sow)]
  },{
    'f-tag-tomato':names(fresh,{tomato:tag(350,310,198,102),leaf},['tomato']),
    'f-open':cut,
    'f-tag-fruit':names(inside,{fruit,leaf},['fruit']),
    'f-gap':put(inside,{'@tomatoSeed':'inside'},{inside:[385,369,95],leaf:[680,307,117]}),
    'f-plant':{...sow,tray:['@tomatoSeed','leaf']},
    'f-tag-peas':names(pods,{peas:tag(346,315,164,102),pod:tag(652,313,736,104)},['peas']),
    'f-look':find,
    'f-seeds':put(foods,{'@pea':'pod',pip:'apple','@tomatoSeed':'tomato'},{pod:[189,316,74],apple:[457,349,71],tomato:[728,335,68]}),
    'f-pea-next':put([a('pea',sunny)],{shoot:'next'},{next:[521,197,154,201]},['@peaPod','flower'],{land:Field.grow}),
    'f-find-seeds':tap([...pods,p('leaf',[110,294,142])],'peas',{peas:pods[0].at,pod:pods[1].at,leaf:[110,294,142]}),
    'f-tag-carrot':names([a('carrot',[314,291,177,373]),a('lettuce',[657,317,283])],{carrot:tag(317,312,131,123),lettuce:tag(639,334,729,125)},['carrot']),
    'f-pull':pull,
    'f-part':sort({'@carrot':'root','@lettuce':'leaves','@tomato':'fruit'},{root:'root',leaves:'leaves',fruit:'fruit'},['@dandyRoots','leaf','apple'],see),
    'f-sort':sort({'@tomato':'seeds','@peaPod':'seeds','@carrot':'none','@lettuce':'none'},{seeds:'seeds',none:'no seeds'},['@tomatoSeed','@carrotCut'],see),
    'f-lunch':put([a('plate',[455,357,446])],{'@tomato':'plate'},{plate:[455,346,211]},['@carrot','@lettuce'])
  });
})();
