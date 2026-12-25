(() => {
  const lines = [
    ["st-wind",1,"open","Make the seeds *fly*.","Pull the wind along.","Yes! The wind carries them."],
    ["st-tag-para",1,"tag","Hang up the word *parachute*.","It is soft and white, and it floats.","Yes! That is a parachute."],
    ["st-tag-syc",1,"tag","Hang up the word *sycamore*.","Its seed has a wing.","Yes! That is a sycamore seed."],
    ["st-far",1,"put","Which one flies *far* in the wind?","It is heavy. It falls straight down.","Yes! Its wing carries it."],
    ["st-room",1,"tap","Which little tree has *room* to grow?","The big tree takes its light.","Yes! It has room and light."],
    ["st-tag-hook",2,"tag","Hang up the word *hook*.","It is small and bent, and it holds on.","Yes! That is a hook."],
    ["st-burr",2,"put","What can the burr *hold on* to?",{"smooth stone":"A hook can't hold on to a stone."},"Yes! It rides on the fur."],
    ["st-look",2,"open","How does it *hold on*? Look closely.","Move the lens over the burr.","Yes! With tiny hooks."],
    ["st-acorn",2,"care","The squirrel hides an *acorn*. Where?",{"pond":"It can't dig there."},"Yes! It forgets some, and they grow."],
    ["st-ride",2,"sort","Wind or *fur*?",{"@flyingSeed":"It has a parachute.","@sycamoreSeed":"It has a wing.","@burr":"It has tiny hooks.","@goosegrass":"It has tiny hooks."},"Yes! Two fly, two ride."],
    ["st-berry",3,"care","Feed the *robin*.","It turns away. The burr is dry and hooked.","Yes! It eats the seeds too."],
    ["st-next",3,"next","A seed fell here. What comes *next*?","It must grow more first.","Yes! A new plant, far away."],
    ["st-coconut",3,"put","How can the *coconut* travel?",{"dry sand":"It stays where it is."},"Yes! It floats far away."],
    ["st-how",3,"sort","How does each one *travel*?",{"@flyingSeed":"It has a parachute.","@burr":"It has hooks.","blackberry":"A robin eats it.","@coconut":"It floats."},"Yes! Four ways to travel."],
    ["st-tag-all",3,"tag","Hang up all three *words*.",{"parachute":"It floats.","sycamore":"Its seed spins.","hook":"It holds on to fur."},"Yes! You know how seeds travel."],
  ];
  const {piece:p,tag,put,names,tap,open,handle,row,show,free,register,name}=Book;
  const {motion,wait,box}=Garden;
  const demo=(n,s,f)=>show(n,'garden',s,f,'@hill');
  const hill=[p('tree',[197,298,388,340],'@sycamore'),p('ball',[416,402,177,264],'@seedBall'),
    p('grass',[324,481,141,112]),p('tuft',[496,493,121,97],'@tuft1')];
  const floats=[['first','float',349,-40],['second','float',142,-96,.29],['third','float',242,50,.42]];
  const spins=[['wing','spin',489,208],['other','spin',345,211,.37]];
  const heads=[p('first',[459,313,114,124],'@parachute'),p('second',[411,299,92,91],'@flyingSeed'),
    p('third',[436,332,81,81],'@parachute')];
  const wings=[p('wing',[288,258,116,99],'@sycamoreSeed'),p('other',[213,285,84,71],'@sycamoreSeed')];
  const wind=seeds=>Board.gust(['grass','tuft'],seeds);
  const windy=open([...hill,...heads,...wings],{wind:wind([...floats,...spins])});
  const para=p('parachute',[231,251,293,303],'@parachute'),syc=p('sycamore',[662,253,304,266],'@sycamoreSeed');
  const pair=[para,syc],tags={parachute:tag(229,179,221,491),sycamore:tag(612,323,674,491)};
  const hooks=p('hook',[654,254,304,274],'@burr');
  const three=[p('parachute',[149,267,228,260],'@parachute'),p('wing',[447,268,253,258],'@sycamoreSeed'),
    p('hook',[749,266,240,231],'@burr')];
  const all={parachute:tag(154,202,151,488),sycamore:tag(427,300,450,488),hook:tag(786,189,751,488)};
  async function fly(o,b,tab){
    b.clearSpots();b.setTray([]);b.handles({wind:tab});await o.open('wind');b.clearSpots();
  }
  function release(b,seeds){
    const tab=Board.gust([],seeds);
    return Moves.returnHome(b,t=>tab.paint(b,1-t),1550);
  }
  async function land(b){
    b.clearSpots();
    const seed=b.world.get('parachute');delete seed.dataset.sign;
    seed.style.transformOrigin='bottom';
    const frames=[{translate:'0 0'},{translate:'43% -9%',rotate:'-18deg'},{translate:'57% 21%',rotate:'11deg'},{translate:'92% 51%',rotate:'-6deg',scale:'1.14'}];
    await motion(seed,frames,2580);Object.assign(seed.style,frames.at(-1));
  }
  const burr=p('burr',[473,303,171,160],'@burr');
  const badger=p('badger',[536,379,561,291]);
  const hitch=[badger,p('stone',[119,446,209,141])];
  const stick=async b=>{
    const fur=b.world.get('badger'),seed=b.add('rider',[572,324,81,79],'@burr');
    delete fur.dataset.sign;
    const steps=Array.from({length:11},(_,i)=>({translate:-13*i+'px '+(-5*(i%2))+'px'}));
    await Promise.all([fur,seed].map(async el=>{await motion(el,steps,1670);Object.assign(el.style,steps.at(-1))}));
  };

  const perch=p('post',[699,442,237,131],'@logBack',{rotate:'90deg'});
  const robin=p('robin',[342,398,237,200]);
  async function eat(b){
    const bird=b.world.get('robin');delete bird.dataset.sign;
    const fruit=b.add('fruit',[234,377,76,70],'blackberry');
    bird.style.transformOrigin='50% 96%';
    await Promise.all([motion(bird,[{rotate:'0deg'},{rotate:'-28deg'},{rotate:'5deg'},{rotate:'0deg'}],1170),
      motion(fruit,[{scale:'1'},{scale:'.85'},{scale:'0',translate:'18% -75%'}],806)]);
    fruit.remove();
  }
  register('seeds-travel',lines,{
    painting:'@hill',words:['parachute','sycamore'],known:['hook'],later:{2:['hook']},
    art:['@sycamore','@sycamoreSeed','@parachute','@flyingSeed','@seedBall','grass','@tuft1','@acorn','@oak'],
    show:demo(4,windy.scene,async(o,b)=>{
      await Promise.all([fly(o,b,wind(floats)),o.say('The *wind* blows.')]);
      await name(o,b,'parachute',tag(801,254,693,120),'Each seed has a *parachute*.');o.bead();
      await fly(o,b,wind(spins));
      await name(o,b,'sycamore',tag(754,485,650,551),'A *sycamore* seed has a wing.');o.bead();
      b.clearSpots();
      const oak=p('oak',[147,331,288,267],'@oak');
      await b.draw([oak,p('tree',[382,333,260,256],'@sycamore'),p('acorn',[109,296,99,132],'@acorn',{clipPath:'inset(54% 0 0)'}),p('wing',[427,298,116,99],'@sycamoreSeed')]);
      await Promise.all([o.say('This one falls straight *down*.'),fly(o,b,Board.gust([],[['acorn','drop',0,193]]))]);
      await Promise.all([o.say('This one goes *far*.'),fly(o,b,Board.gust([],[spins[0]]))]);o.bead();
      await Moves.days(b);await Promise.all([o.say('Here it has *room* to grow.'),
        b.grow('sapling',[724,409,201,177],{art:'@sycamore',ms:1720})]);o.bead();
    }),
    yours:[free('Pull the *wind*.',open([...hill,...heads],{wind:wind(floats)})),
      free('Let the *sycamore* seed go.',open([...hill,...wings],{wind:wind(spins)})),
      free('Hang up the word *parachute*.',names([para],{parachute:tags.parachute},undefined,[],{win:land}))],
    arrive:{
      2:demo(2,[p('plant',[277,333,357,335],'@burdock'),p('badger',[683,428,397,205]),p('hook',[382,279,116,108],'@burr')],async(o,b)=>{
        await Promise.all([Field.light(b.world.get('hook')),o.say('This seed has a tiny *hook*.')]);o.bead();
        b.clearSpots();
        const a=b.world.get('badger'),seed=b.world.get('hook');
        const walk=Array.from({length:21},(_,i)=>({translate:(-5*i)+'% '+(-2*(i%2))+'%'}));
        await Promise.all([o.say("It rides on the badger's *fur*."),motion(a,walk,2810),
          motion(seed,walk.map((_,i)=>({translate:Math.min(0,13-i)*17+'% '+Math.min(i*3.3,44)+'%'})),2810)]);
        a.style.translate=walk.at(-1).translate;seed.style.translate='-119% 44%';o.bead();
      }),
      3:demo(2,[p('bush',[120,379,243,243],'@bramble'),robin,perch],async(o,b)=>{
        await Promise.all([eat(b),o.say('The robin eats the seeds *too*.')]);o.bead();
        b.world.remove('robin');
        const flying=b.add('air',[342,398,218,182],'flight');flying.style.scale='-1 1';
        await motion(flying,[{translate:'0 0'},{translate:'72% -130%'},{translate:'164% -90%'}],1470);
        flying.remove();b.add('bird',[717,244,219,192],'robin');
        const d=b.add('dropping',[808,512,43,29],'@dropping');
        await Promise.all([motion(d,[{translate:'0 -900%'},{translate:'0 0'}],830),o.say('They come out in its *droppings*.')]);o.bead();
      })
    },
    cover(w){
      w.remove('wild2');w.piece('puff',[155,388,38,51],'@seedBall');
      const seed=w.piece('drift',[195,339,22,26],'@parachute');
      if(!Paper.calm())seed.animate([{translate:'-22% 8%'},{translate:'72% -29%'}],{duration:6300,iterations:Infinity,direction:'alternate',easing:'ease-in-out'});
    }
  },{
    'st-wind':windy,
    'st-tag-para':names(pair,tags,['parachute']),
    'st-tag-syc':names(pair,tags,['sycamore']),
    'st-far':put([hill[3]],{'@sycamoreSeed':'wind'},{wind:[332,208,186]},['@acorn'],{land:async b=>{
      const el=b.add('far',[332,208,148,127],'@sycamoreSeed');el.style.transformOrigin='17% 76%';
      await motion(el,[{rotate:'0deg'},{rotate:'1080deg',translate:'265% 187%'}],1860);
      box(el,[724,446,148,127]);
    }}),
    'st-room':tap([hill[0],p('dark',[302,438,136,119],'@sycamore'),p('light',[693,438,136,119],'@sycamore')],'light',
      {light:[693,438,157,140],dark:[302,438,157,140]}),
    'st-tag-hook':names([para,hooks],{hook:tag(755,175,666,486),parachute:tags.parachute},['hook']),
    'st-burr':put(hitch,{'@burr':'fur'},{fur:[572,324,146],'smooth stone':[119,446,156,114]},[],{byPlace:true,land:stick}),
    'st-look':open([burr],{burr:handle('lens',[151,153],[473,303],{start:[151,153],radius:117,patches:[{at:[473,303,158],art:'@hooks'}]})}),
    'st-acorn':put([p('squirrel',[477,371,273,276],'@squirrel'),p('pool',[717,464,331,174],'pond',{clipPath:'ellipse(49% 46%)',objectFit:'cover'}),
      p('soil',[263,530,514,174],'@soil',{objectFit:'fill'})],{'@acorn':'soil'},{soil:[308,488,173,101],pond:[776,503,167,90]},[],{byPlace:true,land:async b=>{
        b.world.remove('squirrel');const a=b.add('dig',[439,391,287,248],'@squirrelDigs');
        a.style.transformOrigin='76% 90%';
        const paws=Array.from({length:9},(_,i)=>({rotate:i%2?'-9deg':'0deg'}));
        await motion(a,paws,1030);b.add('hole',[311,499,119,47],'@hole');
        const el=b.add('nut',[311,475,79,88],'@acorn');el.style.clipPath='inset(58% 0 0)';
        await motion(el,[{translate:'0 -121%'},{translate:'0 0'}],411);
        await motion(a,paws,898);el.remove();b.world.remove('hole');
        await b.grow('oak',[279,432,108,133],{art:'@tinyOak'});
      }}),
    'st-ride':Board.pictureSigns({'@flyingSeed':'0','@sycamoreSeed':'0','@burr':'1','@goosegrass':'1'},['wind','fur']),
    'st-berry':put([robin],{blackberry:'beak'},{beak:[223,355,124]},['@burr'],{land:eat,reaction:Board.turnAway('robin')}),
    'st-next':put([perch,p('seed',[465,501,65,42],'@dropping')],{'@smallBramble':'ring'},{ring:[466,418,207,175]},['@bramble'],
      {land:b=>b.grow('shoot',[465,418,173,173],{art:'@smallBramble'})}),
    'st-coconut':put([],{'@coconut':'sea'},{sea:[578,325,166],'dry sand':[177,442,166]},[],{painting:'@beach',byPlace:true,land:async b=>{
      const c=b.add('floating',[578,325,118,115],'@coconut');c.style.clipPath='inset(0 0 21%)';
      await motion(c,[{translate:'0 0'},{translate:'83% -16%',rotate:'11deg'},{translate:'175% 4%',rotate:'-6deg'}],1990);
      box(c,[784,330,118,115]);
    }}),
    'st-how':Board.pictureSigns({'@flyingSeed':'0','@burr':'1',blackberry:'2','@coconut':'3'},['wind','fur','bird','water']),
    'st-tag-all':names(three,all)
  });
})();
