(() => {
  const lines = [
    ["cl-pull",1,"open","How many *legs* does the ant have?","Pull the legs out and count.","Yes! Two, four, six."],
    ["cl-tag-insect",1,"tag","Hang up the word *insect*.","It has six legs.","Yes! Six legs, so an insect."],
    ["cl-tag-ant",1,"tag","Hang up the word *antennae*.","They are thin, and on its head.","Yes! It feels with them."],
    ["cl-tag-spider",1,"tag","Hang up the word *spider*.","It has eight legs.","Yes! Eight legs, so a spider."],
    ["cl-legs",1,"build","Give the ladybird its *legs*.",{"@frontLegs":"They go near its head.","@middleLegs":"They go between the other two pairs.","@backLegs":"They go near its tail end."},"Yes! Three pairs. Six legs."],
    ["cl-parts",2,"build","Build an *insect*.",{"@antHead":"The antennae are on it.","@antMiddle":"All the legs are on it.","@antTail":"It is the biggest part."},"Yes! Three parts."],
    ["cl-sort",2,"sort","*Insect* or spider?",{"beetle":"Count its legs. There are six.","@paperAnt":"It has antennae on its head.","@gardenSpider":"Count its legs. There are eight.","@blackSpider":"It has no antennae and no wings."},"Yes! Six legs, or eight."],
    ["cl-fix",2,"put","This beetle needs two more *legs*. Where?",{"back part":"The legs are all on the middle part."},"Yes! Now it has six."],
    ["cl-wings",2,"open","What is *under* the ladybird's red back?","Open the two red cases.","Yes! Thin wings. Now it can fly."],
    ["cl-not",2,"tap","Which one is not an *insect*?",{"beetle":"It has six legs. It is an insect.","@paperAnt":"It has antennae. It is an insect."},"Yes! A spider has eight legs."],
    ["cl-wood",3,"open","Is a *woodlouse* an insect?","Pull the legs out and count.","Yes! You counted fourteen. Not an insect."],
    ["cl-how-many",3,"sort","How many *legs*?",{"@slug":"It slides along.","ladybird":"Three on each side.","spider":"Four on each side."},"Yes! None, six and eight."],
    ["cl-web",3,"put","Who made this *web*?","An ant can't make a web.","Yes! A spider makes a web."],
    ["cl-fly",3,"put","Which hoop is for the *butterfly*?",{"spider hoop":"It has wings. A spider has none."},"Yes! A butterfly is an insect."],
    ["cl-tag-all",3,"tag","Hang up all three *words*.",{"insect":"The one with six legs.","antennae":"They are on its head.","spider":"The one with eight legs."},"Yes! You can count and tell."],
  ];
  const {piece:p,tag,put,names,tap,open,handle,show,free,register,name}=Book;
  const {motion,wait}=Garden;
  const demo=(n,s,f)=>show(n,'garden',s,f,'@wallTop');
  const legArt=['@frontLegs','@middleLegs','@backLegs'];
  function parts(x,y,size){
    return [[55,158,201],[211,56,241],[266,178,277]].map(([a,h,j],i)=>({
      art:legArt[i],at:[x,y+(a+h/2-250)*size/500,size,h*size/500],joint:[11,(j-a)*100/h]}));
  }
  function lady(x,y,size,legs=true){
    const at=[x,y,size,size];
    return [...(legs?parts(x,y,size).map(({at,art},i)=>p('leg'+i,at,art)):[]),
      p('body',at,'@ladyBody'),p('wings',at,'@silkWings',{clipPath:'inset(0 0 14% 0)'}),p('left',at,'@caseLeft'),p('right',at,'@caseRight')];
  }
  function pull(id,x,y,size,art,joints){
    const pairs=joints?joints.map((height,i)=>({art:'@'+id+'Pair'+i,at:[x,y,size,size],joint:[id==='louse'?15:7,height/5]})):parts(x,y,size);
    const legs=Board.legs(id,pairs);
    const body=art?[p(id,[x,y,size,size],art)]:lady(x,y,size,false);
    const scene=[...legs.scene,...body];
    return {...legs,scene,question:open(scene,{legs:legs.tab})};
  }
  const first=pull('lady',377,300,433);
  const spider=pull('spider',365,299,419,'@spiderBody',[163,198,237,264]);
  const ant=pull('ant',380,300,464,'@antBody');
  const wood=pull('louse',384,301,460,'@louseBody',[122,166,210,254,298,342,386]);
  const web=p('web',[460,314,776,527],'@dewWeb');
  const leaf=p('leaf',[247,86,105,131],'leaf',{rotate:'-61deg'});
  const two=[...lady(222,313,348),p('spider',[674,304,334,334],'@gardenSpider')];
  const labels={insect:tag(216,336,208,528),spider:tag(665,323,690,528),antennae:tag(165,160,172,67)};
  const insect=tag(375,331,718,501);
  const close=lady(377,300,433);
  const single={insect,antennae:tag(298,111,689,105)};
  const buildLegs=Book.build(lady(450,301,493,false),Object.fromEntries(parts(450,301,493).map(a=>[a.art,a.at])));
  buildLegs.land=(b,id)=>{
    const pair=b.add(id,buildLegs.spots[id].at,id);
    b.world.get('body').before(pair);
  };
  const antParts={'@antHead':[450,128,500,156],'@antMiddle':[450,300,500,500],'@antTail':[450,455,500,190]};
  const assemble=Book.build([],antParts);
  // The legs extend above and below the thorax. Only its centre is a target.
  assemble.spots['@antMiddle'].at=[450,283,453,146];
  assemble.scene=[p('outline',antParts['@antMiddle'],'@antMiddle',{opacity:.23})];
  assemble.spots['@antMiddle'].shape='ring';
  assemble.land=(b,id)=>b.add(id,antParts[id],id);
  const mid=parts(450,313,488)[1];
  const fix=put([p('bug',[450,313,488,488],'@fourLegBeetle'),p('ghost',mid.at,mid.art,{opacity:.35})],
    {'@middleLegs':'middle'},{middle:[450,287,422,99],'back part':[450,439,218,161]},[],{byPlace:true,land:b=>{
      const leg=b.add('pair',mid.at,mid.art);b.world.get('bug').before(leg);b.world.remove('ghost');
    }});
  function spread(b,t){
    for(const [id,d] of [['left',-1],['right',1]]){
      const el=b.world.get(id);delete el.dataset.sign;
      el.style.transformOrigin='50% 41%';el.style.rotate=-d*t*68+'deg';
    }
    for(const side of [-1,1]){
      const el=b.world.get('wing'+side);if(!el)continue;
      el.style.transformOrigin='50% 43%';el.style.rotate=-side*Math.max(0,t-.45)*54+'deg';
    }
  }
  const wingScene=lady(451,302,410).flatMap(el=>el.id==='wings'?[-1,1].map(side=>p('wing'+side,el.at,el.art,
    {clipPath:side<0?'inset(0 50% 0 0)':'inset(0 0 0 50%)'})):el);
  const doors=handle('doors',[453,497],[700,374],{layers:['left','right'],travel:0,paint:spread});
  async function fly(b,away=false){
    b.clearSpots();await b.draw(wingScene);await Moves.returnHome(b,t=>spread(b,1-t),800);
    const group=document.createElement('div');group.style.cssText='position:absolute;inset:0;pointer-events:none';
    b.world.pieces.append(group);
    for(const el of wingScene)group.append(b.world.get(el.id));
    const frames=[{scale:'1'},{translate:'-28% -14%',scale:'.46',rotate:'-24deg'},
      {translate:'12% -28%',scale:'.4',rotate:'90deg'},{translate:'29% 17%',scale:'.39',rotate:'174deg'},
      {translate:'-14% 21%',scale:'.49',rotate:'276deg'},away?{translate:'-62% -28%',scale:'.35',rotate:'324deg'}:{scale:'1',rotate:'360deg'}];
    if(!Paper.still())for(const side of [-1,1])b.world.get('wing'+side).animate([{rotate:-side*23+'deg'},{rotate:-side*49+'deg'}],{duration:108,iterations:27,direction:'alternate'});
    await motion(group,frames,3010);
    if(!away)while(group.firstChild)group.before(group.firstChild);
    group.remove();
  }
  async function pullTab(o,b,a){
    b.clearSpots();b.setTray([]);b.handles({legs:a.tab});await o.open('legs');b.clearSpots();
  }
  async function walkThread(b){
    await b.draw([web,p('walker',[454,318,155,155],'@gardenSpider')]);
    await Promise.all([motion(b.world.get('web'),[{scale:'1'},{scale:'1 1.045'},{scale:'1'}],1480),
      motion(b.world.get('walker'),[{translate:'0 -105%'},{translate:'0 -65%',rotate:'4deg'},{translate:'0 -32%',rotate:'-5deg'},{translate:'0 0'}],1480)]);
  }
  const flyHoop=Board.groupSigns({insect:['@peacock'],spider:[]},true);
  register('count-legs',lines,{
    painting:'@wallTop',words:['insect','antennae','spider'],
    art:['@ladyBody','@silkWings','@caseLeft','@caseRight','@dewWeb','@gardenSpider','@spiderBody',...legArt],
    show:demo(4,first.scene,async(o,b)=>{
      await Promise.all([pullTab(o,b,first),o.say('Two, four, *six* legs.')]);
      await name(o,b,'insect',insect,'It is an *insect*.');o.bead();
      b.clearSpots();await b.draw([leaf,...close]);
      const feelers=Actors.joint(b.world.get('body'),'22% 0,78% 0,78% 16%,22% 16%','50% 16%');
      await motion(feelers,[{rotate:'0deg'},{rotate:'-12deg'},{rotate:'0deg'}],870);
      await name(o,b,'antennae',single.antennae,'It feels with its *antennae*.');o.bead();
      b.clearSpots();await b.draw(spider.scene);await Promise.all([pullTab(o,b,spider),o.say('Two, four, six, *eight* legs.')]);
      await name(o,b,'spider',tag(367,247,699,495),'It is a *spider*.');o.bead();
      await fly(b,true);await Promise.all([walkThread(b),o.say('A spider has no *wings*.')]);o.bead();
    }),
    yours:[free("Pull out the ladybird's *legs*.",first.question),
      free('Hang up the word *insect*.',names(close,{insect})),
      free("Pull out the spider's *legs*.",{...spider.question,win:b=>fly(b)})],
    arrive:{
      2:demo(2,Object.entries(antParts).map(([id,at])=>p(id,at,id)),async(o,b)=>{
        await Promise.all([o.say('An insect has *three* parts.'),...['@antHead','@antTail'].map((id,i)=>
          motion(b.world.get(id),[{translate:'0 0'},{translate:'0 '+(i?22:-22)+'%'},{translate:'0 0'}],2150))]);o.bead();
        await Promise.all([o.say('The legs are on the *middle* one.'),motion(b.world.get('@antMiddle'),[{filter:'none'},{filter:'brightness(1.45)'},{filter:'none'}],1600)]);o.bead();
      }),
      3:demo(2,[p('louse',[450,312,283,283],'@louseBody'),p('stone',[450,312,485,361])],async(o,b)=>{
        const stone=b.world.get('stone');await Promise.all([motion(stone,[{rotate:'0deg'},{rotate:'145deg',translate:'155% 0'}],1450),o.say('Is this an *insect*?')]);stone.remove();o.bead();
        await o.say('Count the *legs*.');o.bead();
      })
    },
    cover(w){w.piece('dewThreads',[617,235,86,65],'@dewWeb')}
  },{
    'cl-pull':ant.question,
    'cl-tag-insect':names(two,{insect:labels.insect,spider:labels.spider},['insect']),
    'cl-tag-ant':names(close,single,['antennae']),
    'cl-tag-spider':names(two,{insect:labels.insect,spider:labels.spider},['spider']),
    'cl-legs':buildLegs,
    'cl-parts':assemble,
    'cl-sort':Board.groupSigns({insect:['beetle','@paperAnt'],spider:['@gardenSpider','@blackSpider']}),
    'cl-fix':fix,
    'cl-wings':open(wingScene,{wings:doors}),
    'cl-not':tap([p('beetle',[150,309,250,264]),p('spider',[450,309,289,289],'@gardenSpider'),p('ant',[750,309,278,278],'@paperAnt')],
      'spider',{spider:[450,309,289],beetle:[150,309,252],ant:[750,309,267]}),
    'cl-wood':wood.question,
    'cl-how-many':Board.groupSigns({none:['@slug'],six:['ladybird'],eight:['@gardenSpider']}),
    'cl-web':put([web],{'@gardenSpider':'web'},{web:[450,297,232,232]},['@paperAnt']),
    'cl-fly':{...flyHoop,byPlace:true},
    'cl-tag-all':names(two,labels)
  });
})();
