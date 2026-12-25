(() => {
  const lines = [
    ["ky-legs",1,"put","Does the newt have *legs*?",{"no":"Look under its body. There are four."},"Yes! It has legs."],
    ["ky-tag-key",1,"tag","Hang up the word *key*.","It asks questions. Yes or no?","Yes! It helps us find names."],
    ["ky-tag-slow",1,"tag","Hang up the words *slow worm*.","It is long and smooth, in the grass.","Yes! That is a slow worm."],
    ["ky-bone",1,"open","Does the slow worm have a *backbone*?","Slide the frame over it.","Yes! So it isn't a real worm."],
    ["ky-order",1,"order","How do you use a *key*?","First you look closely.","Yes! Look, ask, find the name."],
    ["ky-tag-slug",2,"tag","Hang up the word *slug*.","It is short and soft, with feelers.","Yes! That is a slug."],
    ["ky-slug",2,"put","Does the slug have a *backbone*?",{"yes":"Look in the frame. There are no bones."},"Yes! It is soft all through."],
    ["ky-end",2,"put","It has legs, and no backbone. Where does the *beetle* go?",{"YY":"The path to here says yes to a backbone.","NY":"The path to here says no legs.","NN":"It has legs. Start at the top again."},"Yes! You followed the key."],
    ["ky-follow",2,"open","Follow the key. *Who* is it?","Pull the card along the path.","Yes! Legs and a backbone. A frog."],
    ["ky-who",2,"tap","No legs, but a backbone. *Who* is it?",{"slug":"It has no backbone.","frog":"It has four legs."},"Yes! The slow worm."],
    ["ky-split",3,"put","Which *question* makes two groups?","They are all alive. That makes one group.","Yes! Two have wings, two have none."],
    ["ky-wings",3,"sort","Does it have *wings*?",{"robin":"It flies with them.","bee":"Look on its back.","cat":"It walks and jumps.","lizard":"It runs along the wall."},"Yes! Two and two."],
    ["ky-next",3,"put","Now only the cat and the lizard. Which *question*?","They both have four legs.","Yes! Only the cat has fur."],
    ["ky-wrong",3,"tap","Wings: yes. Who is in the *wrong* place?",{"robin":"It has wings. It fits.","bee":"It has wings too. It fits."},"Yes! A snail has no wings."],
    ["ky-tag-all",3,"tag","Hang up all three *words*.",{"key":"It asks yes or no.","slow worm":"It has a backbone.","slug":"It has no backbone."},"Yes! You can find a name."],
  ];
  const {piece:p,tag,put,names,tap,open,handle,row,show,free,register,name}=Book;
  const {motion,box}=Garden;
  const demo=(n,s,f)=>show(n,'garden',s,f,'@lawn');
  const key=Board.key({question:'legs',yes:{question:'back',yes:'frog',no:'beetle'},
    no:{question:'back',yes:'@slowWorm',no:'@slug'}});
  const grass=p('grass',[450,-184,904,600],'@lawn',{objectFit:'fill'});
  const slow=p('slow',[458,64,335,91],'@slowWorm');
  const slug=p('slug',[451,64,228,97],'@slug');
  const view=[grass,...key.scene,slow];
  const keyTag=tag(268,133,133,88),slowTag=tag(498,64,758,81);
  const labels={key:keyTag,'slow worm':slowTag};
  const frame=Board.seeInside('slow','@slowWorm','@slowInside',[450,321,714,194],[450,321,765,242]);
  const inside=[grass,...key.scene,p('bones',slow.at,'@slowInside'),p('frame',[458,63,373,117],'@viewFrame',{objectFit:'fill'})];
  const slugFrame=[grass,slug,p('frame',[451,63,274,119],'@viewFrame',{objectFit:'fill'})];
  const first=key.choice('@slowWorm','N',[grass,slow]);
  const second=key.choice('@slowWorm','NY',inside.filter(x=>!key.scene.includes(x)));
  const done=[...view.filter(a=>a.id!=='endNY'),p('face',[562.5,516,196,110],'@keyFace'),p('answer',[562,516,157,63],'@slowWorm')];
  const four=[p('robin',[132,374,211,184],'@wingRobin'),p('bee',[364,345,166,165]),
    p('cat',[570,377,194,191]),p('lizard',[739,468,273,74])];
  const empty=p('blank',[450,120,252,173],'@keyFace',{objectFit:'fill'});
  const all=[...four,empty],last=[p('cat',[234,381,234,213]),p('lizard',[621,449,408,113]),empty];
  const questions={'@askWing':'Does it have wings?','@askLife':'Is it alive?','@askFur':'Does it have fur?','@askFeet':'Does it have four legs?'};
  if(typeof document!=='undefined'){
    const hear=e=>{
      const id=e.target.closest('[data-thing]')?.dataset.thing;
      if(questions[id])Kit.speak(questions[id]);
    };
    document.addEventListener('pointerdown',hear);document.addEventListener('focusin',hear);
  }
  const choose=(scene,a,b)=>put(scene,{[a]:'question'},{question:empty.at},[b]);
  async function leave(b){
    const el=b.world.get('slow');delete el.dataset.sign;
    const leaves=b.add('leaves',[106,77,238,119],'@leafPile');
    await motion(el,[{translate:'0 0'},{translate:'-19% 11%',rotate:'-3deg'},{translate:'-55% -7%',rotate:'3deg'},
      {translate:'-94% 6%',rotate:'-2deg'},{translate:'-104% 6%',scale:'.49 .69'}],2160);
    el.style.visibility='hidden';leaves.style.rotate='-2deg';
  }
  async function emerge(b,route,id,art,at){
    const card=b.world.get('find'+route);
    const el=b.world.get(id)||b.add(id,at,art);
    delete el.dataset.sign;
    await motion(el,[{left:card.style.left,top:card.style.top,width:card.style.width,height:card.style.height},
      {left:el.style.left,top:el.style.top,width:el.style.width,height:el.style.height}],1050);
  }
  async function move(o,b,q,word){
    b.clearSpots();b.setSpots(q.spots);b.setTray(['@slowWorm']);
    await Promise.all([o.say(word),o.put('@slowWorm',q.put['@slowWorm'])]);b.clearSpots();
  }
  const route=[key.point(''),key.point('Y'),[225,330],key.point('YY'),[112.5,516]];
  const trail=handle('tab',[457,83],[112,514],{layers:['runner'],travel:0,ms:2840,paint:(b,t)=>{
    const el=b.world.get('runner');delete el.dataset.sign;
    const i=Math.min(3,Math.floor(t*4)),f=t*4-i;
    const [x,y]=route[i].map((v,j)=>v+f*(route[i+1][j]-v));
    box(el,[x,y,115,65]);
  }});
  const follow=open([grass,...key.scene,p('runner',[450,161,115,65],'@keyBack')],{trail},{
    win:async b=>{b.world.remove('runner');await key.flip(b,'YY');await emerge(b,'YY','frog','frog',[271,61,135,110])}
  });
  const pair=[p('slug',[212,319,308,142],'@slug'),p('slow',[645,316,423,119],'@slowWorm')];
  const census=[p('frog',[198,293,267,205]),p('slug',[658,304,316,154],'@slug'),p('slow',[464,474,576,159],'@slowWorm')];
  const wrong=[p('ring',[455,358,834,395],'@goldHoop',{objectFit:'fill'}),p('wing',[385,100,159,102]),
    p('tick',[551,111,109,103],'@tickYes'),p('snail',[240,364,213,131]),p('bird',[459,330,205,186],'@wingRobin'),p('bee',[677,325,189,182])];
  const together=[grass,...key.scene.filter(a=>a.id!=='endNY'&&a.id!=='endNN'),
    p('faceSlow',[562.5,516,196,110],'@keyFace'),p('slow',[562,516,157,63],'@slowWorm'),
    p('faceSlug',[787.5,516,196,110],'@keyFace'),p('slug',[787,516,135,66],'@slug')];
  register('yes-no-key',lines,{
    painting:'@lawn',words:['key','slow worm'],known:['slug'],later:{2:['slug']},
    art:['@slowWorm','@slowInside','@viewFrame','@keyBack','@keyFace','@leafPile','@slug'],
    drop:{'@slowWorm':async b=>{
      if(b.world.get('bones'))await key.follow(b,'@slowWorm','NY',1,false);
      else await key.follow(b,'@slowWorm','N');
    }},
    show:demo(5,view,async(o,b)=>{
      await Promise.all([key.unfold(b),o.say('What is *this*?')]);
      await name(o,b,'key',keyTag,'A *key* helps us find its name.');o.bead();
      await move(o,b,first,'Does it have legs? *No*.');o.bead();
      await b.draw(inside);await move(o,b,second,'Does it have a backbone? *Yes*.');o.bead();
      await b.draw(view);await key.flip(b,'NY');await emerge(b,'NY','slow');
      await name(o,b,'slow worm',slowTag,'It is a *slow worm*.');o.bead();
      b.clearSpots();await Promise.all([leave(b),o.say('It is a lizard with no *legs*.')]);o.bead();
    }),
    yours:[free('No legs. Take it to *no*.',first),free('It has a backbone. Take it to *yes*.',second),
      free('Hang up the word *key*.',names(done,{key:keyTag},undefined,[],{win:leave}))],
    arrive:{
      2:demo(2,[grass,...key.scene,p('leaf',[445,63,310,116],'leaf',{rotate:'82deg'}),slug],async(o,b)=>{
        await Promise.all([key.follow(b,'@slug','NN'),o.say('No legs, no *backbone*.')]);o.bead();
        const el=b.world.get('slug');el.src=Garden.url('@longSlug');
        await Promise.all([motion(el,[{scale:'.85 1'},{scale:'1.1 1'}],1120),o.say('It is a *slug*.')]);o.bead();
      }),
      3:demo(2,all,async(o,b)=>{
        await o.say('A good question makes *two* groups.');o.bead();
        await o.say('Yes for some, *no* for the others.');o.bead();
      })
    },
    cover(w){w.piece('foldedKey',[688,316,79,49],'@forklegs',{objectFit:'fill'}).style.rotate='-8deg'}
  },{
    'ky-legs':key.choice('newt','Y',[grass,p('newt',[450,60,366,101])]),
    'ky-tag-key':names(view,labels,['key']),
    'ky-tag-slow':names(view,labels,['slow worm']),
    'ky-bone':open(frame.closed,{frame:frame.tab}),
    'ky-order':row('@lookCard','@askName','@findName'),
    'ky-tag-slug':names(pair,{slug:tag(209,315,201,493),'slow worm':tag(656,306,683,493)},['slug']),
    'ky-slug':{...key.choice('@slug','NN',slugFrame),win:b=>emerge(b,'NN','slug')},
    'ky-end':{...key.choice('beetle','YN',[grass,p('beetle',[450,61,105,111])],true),tip:{...lines[7][4],all:lines[7][4].YY},byPlace:lines[7][4],win:b=>emerge(b,'YN','beetle')},
    'ky-follow':follow,
    'ky-who':tap(census,'slow worm',{'slow worm':census[2].at,slug:census[1].at,frog:census[0].at}),
    'ky-split':choose(all,'@askWing','@askLife'),
    'ky-wings':Board.groupSigns({yes:['robin','bee'],no:['cat','lizard']}),
    'ky-next':choose(last,'@askFur','@askFeet'),
    'ky-wrong':tap(wrong,'snail',{snail:wrong[3].at,robin:wrong[4].at,bee:wrong[5].at}),
    'ky-tag-all':names(together,{key:tag(450,128,450,54),'slow worm':tag(500,505,175,474),slug:tag(735,535,175,556)})
  });
})();
