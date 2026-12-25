(() => {
  const lines = [
    ["pt-bee",1,"care","Help the bee find *nectar*.",{"leaf":"There is no nectar on a leaf."},"Yes! It drinks from the flower."],
    ["pt-tag-nectar",1,"tag","Hang up the word *nectar*.","It is sweet. The bee drinks it.","Yes! That is nectar."],
    ["pt-tag-pollen",1,"tag","Hang up the word *pollen*.","It is yellow dust.","Yes! It sticks to the bee."],
    ["pt-carry",1,"put","The bee has apple *pollen*. Where does it go?",{"daisy":"A daisy can't use apple pollen."},"Yes! Some pollen rubs off."],
    ["pt-order",1,"order","Put them in *order*.","First the flower. Last the big apple.","Yes! Flower, tiny apple, big apple."],
    ["pt-tag-pollination",2,"tag","Hang up the word *pollination*.","Pollen goes from flower to flower.","Yes! That is pollination."],
    ["pt-net",2,"open","No bee can get in. *Help* this branch.","Pull the net off.","Yes! Now the bees can come."],
    ["pt-which",2,"tap","Which flower can make an *apple*?","No pollen came here.","Yes! It has pollen."],
    ["pt-next",2,"next","The petals fall. What comes *next*?",{"@ripeApple":"It must grow more first.","@appleFlower":"That came first."},"Yes! A tiny apple."],
    ["pt-inside",2,"open","What did the flower *make*? Look inside.","Pull the apple open.","Yes! New seeds."],
    ["pt-wind",3,"care","Hazel pollen must travel. What *helps*?","Water doesn't carry hazel pollen.","Yes! The wind blows it away."],
    ["pt-how",3,"sort","Bee or *wind*?",{"@appleFlower":"It has bright petals. Bees come.","@rose":"It has bright petals. Bees come.","@hazel":"It has no bright petals.","@grassFlower":"It has no bright petals."},"Yes! Two for bees, two for the wind."],
    ["pt-same",3,"put","This bee has *poppy* pollen. Which flower can use it?",{"rose":"A rose can't use poppy pollen."},"Yes! From poppy to poppy."],
    ["pt-story",3,"order","Tell the apple's *story*.","The petals fall first.","Yes! Now there are new seeds."],
    ["pt-tag-all",3,"tag","Hang up all three *words*.",{"nectar":"The bee drinks it.","pollen":"It is yellow dust.","pollination":"Pollen comes to a new flower."},"Yes! You know how pollen travels."],
  ];
  const {piece:p,tag,put,names,tap,open,handle,show,free,register,row}=Book;
  const {motion,wait}=Garden;
  const demo=(n,s,act)=>show(n,'garden',s,act,'@lawn');
  const branches=[p('left',[195,175,392,285],'@appleLeft'),p('right',[705,175,392,285],'@appleRight')];
  const first=p('first',[266,317,226],'@appleFlower'),other=p('other',[634,317,226],'@appleFlower');
  const flowers=[...branches,first,other];
  const net=p('net',[262,270,344,463],'@fineNet');
  const nectar=tag(265,317,181,492),pollination=tag(634,317,756,492);
  const loaded=p('loaded',[399,246,202,190],'@pollenBee');
  const received=p('received',[627,301,80,74],'@pollen');
  const story=[...flowers,loaded,received];
  const close=[p('blossom',[431,283,464],'@appleFlower'),p('dust',[516,216,103,94],'@pollen')];
  const labels={nectar:tag(432,286,153,455),pollen:tag(514,215,735,106)};
  const flies=new WeakMap();
  function visitor(b,at,carrying=false){
    const w=b.world,bee=b.add('bee',at,'bee'),body=document.createElement('div');
    body.style.cssText='position:absolute;pointer-events:none';Garden.box(body,at);
    bee.before(body);body.append(bee);
    bee.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain';
    const dust=Moves.dust(w,body);
    if(carrying)dust.stick();
    const actor={bee,body,dust};flies.set(b,actor);return actor;
  }
  async function fly(b,body,a,c,via,ms){
    const path=Moves.mount(b.world,'path',{layers:[body],rail:[a,c],path:[a,c,via],ms});
    path.button.hidden=true;await path.demo(1);path.button.remove();
  }
  async function land(b){
    const {bee,body,dust}=visitor(b,[523,122,197,190]);
    dust.scatter([296,291]);await fly(b,body,[523,122],[329,242],[476,241],1270);
    bee.src=Garden.url('drink');
    const flower=b.world.get('first');
    await Promise.all([motion(flower,[{translate:'0 0'},{translate:'0 5%'},{translate:'0 0'}],730),
      motion(bee,[{rotate:'5deg'},{rotate:'-9deg'},{rotate:'0deg'}],730)]);
  }
  async function collect(b){
    const {bee,body,dust}=flies.get(b);await dust.collect();bee.src=Garden.url('bee');
    await fly(b,body,[329,242],[397,208],[354,187],700);
  }
  async function carry(b){
    const {body,dust}=flies.get(b);body.style.scale='-1 1';
    await fly(b,body,[397,208],[586,241],[475,70],1670);
    await Promise.all([dust.leave([626,301]),motion(b.world.get('other'),[{translate:'0 0'},{translate:'0 5%'},{translate:'0 0'}],800)]);
  }
  async function deliver(b){
    b.clearSpots();visitor(b,[397,208,197,190],true);await carry(b);
  }
  async function fruit(b,big=false){
    b.clearSpots();
    const actor=flies.get(b);
    if(actor){await fly(b,actor.body,[586,241],[935,103],[715,77],820);actor.body.remove();flies.delete(b)}
    b.world.pieces.querySelectorAll(':scope > i').forEach(el=>el.remove());
    b.world.remove('other');b.world.remove('received');
    const small=b.add('small',[634,341,109,112],'@fruitlet');
    small.style.transformOrigin='50% 3%';
    const petals=Array.from({length:5},(_,i)=>{
      const a=i*72*Math.PI/180;
      const el=b.add('petal'+i,[634+51*Math.sin(a),317-51*Math.cos(a),96,111],'@silkPetal');
      el.style.rotate=i*72+'deg';return el;
    });
    await Promise.all([motion(small,[{scale:'.13'},{scale:'1'}],2110),...petals.map(async(el,i)=>{
      await wait(i*180);const dx=i%2?1:-1;
      await motion(el,[{translate:'0 0'},{translate:70*dx+'% 95%',rotate:i*72+34+'deg'},
        {translate:36*dx+'% 179%'},{translate:140*dx+'% 363%',rotate:i*72+106+'deg'}],1460);el.remove();
    })]);
    if(big){
      const apple=b.add('large',[634,420,282,293],'@ripeApple');
      apple.style.transformOrigin='50% 3%';small.remove();
      await motion(apple,[{scale:'.39',filter:'hue-rotate(72deg)'},{scale:'.78',filter:'hue-rotate(36deg)'},{scale:'1',filter:'none'}],1580);
    }
  }
  function halves(x,y,size){
    return ['a','b'].map((id,i)=>p(id,[x,y,size,size],'@appleInside',{
      clipPath:i?'inset(0 0 0 50%)':'inset(0 50% 0 0)',opacity:0
    }));
  }
  function split(x,y,size){
    return handle('halves',[x+size*.29,y],[x+size*.62,y],{layers:['a','b'],travel:14,paint:(b,t)=>{
      const apple=b.world.get('large');delete apple.dataset.sign;
      for(const id of ['a','b']){
        const el=b.world.get(id);delete el.dataset.sign;
        el.style.opacity=Math.min(1,6*t);
      }
      apple.style.opacity=Math.max(0,1-t*6);
    }});
  }
  const take=put(flowers,{bee:'first'},{first:first.at},[],{land:async b=>{await land(b);await collect(b)}});
  const transfer=put(flowers,{'@pollenBee':'other'},{other:other.at},[],{land:deliver});
  const hazel=[p('hazel',[273,259,551,467],'@hazel')];
  async function wind(b){
    const branch=b.world.get('hazel');branch.style.transformOrigin='left';delete branch.dataset.sign;
    await Promise.all([Field.wind(branch),...Array.from({length:10},async(_,i)=>{
      await wait(i*90);
      const el=b.add('floating'+i,[263+i%4*51,204+i%5*37,26,23],'@pollen');
      await motion(el,[{translate:'0 0'},{translate:'640% -180%'},{translate:'1330% 215%'},{translate:'2500% -220%'}],2050);el.remove();
    })]);
  }
  const help=open([...flowers,net],{net:handle('tab',[262,447],[262,94],{layers:['net'],travel:0,paint:(b,t)=>{
    const el=b.world.get('net');delete el.dataset.sign;el.style.translate='0 '+(-119*t)+'%';
  }})},{win:land});
  const next=[branches[1],p('petals',[647,458,224,224],'@petalsFall')];
  const meadow=[p('earth',[450,516,944,183],'@soil',{objectFit:'fill'}),p('poppy',[223,310,306,508],'@poppy'),p('rose',[665,300,326,313],'@rose')];
  async function poppy(b){
    b.clearSpots();const {body,dust}=visitor(b,[501,183,188,171],true);
    await fly(b,body,[501,183],[289,86],[426,66],1300);await dust.leave([221,119]);
  }

  register('pollen-travels',lines,{
    painting:'@lawn',words:['nectar','pollen'],known:['pollination'],
    art:['bee','drink','@pollenBee','@appleInside','@fruitlet','@ripeApple','@silkPetal','@pollen'],
    drop:{bee:land,'@pollenBee':async b=>flies.has(b)?carry(b):deliver(b)},
    show:demo(4,flowers,async(o,b)=>{
      b.setSpots(take.spots);b.setTray(['bee']);await o.put('bee','first');b.clearSpots();
      await Book.name(o,b,'nectar',nectar,'The bee drinks sweet *nectar*.');o.bead();
      b.clearSpots();await collect(b);
      await Book.name(o,b,'pollen',tag(379,244,432,487),'Yellow *pollen* sticks to its fur.');o.bead();
      b.clearSpots();await Promise.all([carry(b),o.say('Some rubs off on *this* flower.')]);o.bead();
      await Promise.all([fruit(b,true),o.say('Now it can make an *apple*.')]);
      for(const part of halves(634,420,282))Object.assign(b.add(part.id,part.at,part.art).style,part.style);
      b.handles({large:split(634,420,282)});await o.open('large');b.clearSpots();
      await o.say('There are *seeds* inside.');o.bead();
    }),
    yours:[free('Take the *bee* to a flower.',take),free('Take the pollen to the *other* tree.',transfer),
      free('Hang up the word *pollen*.',names([...flowers,received],{pollen:tag(628,299,660,494)},undefined,[],{win:b=>fruit(b)}))],
    arrive:{
      2:demo(2,[...flowers,net],async(o,b)=>{
        await Promise.all([o.say('The *net* keeps the bees out.'),deliver(b)]);o.bead();
        await Promise.all([o.say('This branch had *pollination*. It has apples.'),fruit(b,true),
          motion(b.world.frame,[{filter:'none'},{filter:'brightness(.58)'},{filter:'none'}],3680)]);o.bead();
      }),
      3:demo(2,hazel,async(o,b)=>{
        await o.say('Hazel has no bright *petals*.');o.bead();
        await Promise.all([wind(b),o.say('The *wind* carries its pollen.')]);o.bead();
      })
    },
    cover(w){
      [[88,138],[194,178],[76,225],[185,239]].forEach(([x,y],i)=>w.piece('ripe'+i,[x,y,35,37],'@ripeApple'));
    }
  },{
    'pt-bee':{...take,spots:{...take.spots,leaf:{shape:'ring',at:[138,100,116,95]}},byPlace:true},
    'pt-tag-nectar':names(close,labels,['nectar']),
    'pt-tag-pollen':names(close,labels,['pollen']),
    'pt-carry':put([branches[1],other,p('daisy',[208,353,295,377],'@daisy')],{'@pollenBee':'other'},{other:other.at,daisy:[210,267,187]},[],{byPlace:true,land:deliver}),
    'pt-order':row('@beeVisit','@fruitlet','@ripeApple'),
    'pt-tag-pollination':names(story,{pollination,nectar},['pollination']),
    'pt-net':help,
    'pt-which':tap([...flowers,received],'other',{first:first.at,other:other.at}),
    'pt-next':put(next,{'@fruitlet':'ring'},{ring:[634,347,153,138]},['@ripeApple','@appleFlower'],{land:b=>b.grow('fruitlet',[634,347,126,131],{art:'@fruitlet',from:'top'})}),
    'pt-inside':open([p('large',[450,295,395,413],'@ripeApple'),...halves(450,295,395)],{large:split(450,295,395)}),
    'pt-wind':put(hazel,{grass:'catkins'},{catkins:[353,249,233,214]},['can'],{land:wind}),
    'pt-how':Board.plantSigns({'@appleFlower':'0','@rose':'0','@hazel':'1','@grassFlower':'1'},'pollen'),
    'pt-same':put(meadow,{'@pollenBee':'poppy'},{poppy:[223,127,150,139],rose:[669,201,170,139]},[],{byPlace:true,land:poppy}),
    'pt-story':row('@petalsFall','@fruitlet','@appleInside'),
    'pt-tag-all':names(story,{nectar,pollen:tag(377,282,452,88),pollination})
  });
})();
