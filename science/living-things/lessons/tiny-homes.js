(() => {
  const lines = [
    ["th-roll",1,"open","Who lives under the *stone*?","Roll it over.","Yes! A centipede."],
    ["th-tag-centipede",1,"tag","Hang up the word *centipede*.","It is long, with lots of legs.","Yes! That is a centipede."],
    ["th-leaves",1,"open","Who lives in the *leaf pile*?","Lift the leaves.","Yes! A beetle."],
    ["th-tag-beetle",1,"tag","Hang up the word *beetle*.","It is black and shiny.","Yes! That is a beetle."],
    ["th-back",1,"care","Put their homes *back*.","Gently, on top.","Yes! Now they are safe."],
    ["th-tag-leafpile",2,"tag","Hang up the words *leaf pile*.","Lots of dead leaves.","Yes! A leaf pile."],
    ["th-home",2,"sort","Take them *home*.",{"@centipede":"It was under the stone.","@groundBeetle":"It was in the leaves.","@woodlouse":"It was under the log."},"Yes! Each one in its tiny home."],
    ["th-same",2,"tap","What is the *same* about all three homes?","Lift them and feel the ground.","Yes! They are all dark and damp."],
    ["th-legs",2,"tap","Which one has the *most* legs?","Look at its long body.","Yes! The centipede."],
    ["th-find",2,"open","Find the *woodlice*.","Look under each one.","Yes! Under the log."],
    ["th-tag-crack",3,"tag","Hang up the word *crack*.","It is a thin gap in the wall.","Yes! A crack is a tiny home."],
    ["th-spider",3,"put","Where does the *spider* live?","It is not a water animal.","Yes! In the crack, by its web."],
    ["th-sort",3,"sort","Where does it *live*?","Remember where you found each one.","Yes! Four tiny homes."],
    ["th-dry",3,"put","It is hot and *sunny*. Where do they go?","It would dry out.","Yes! Into the dark and damp."],
    ["th-tag-all",3,"tag","Hang up all three *words*.",{"centipede":"Lots of legs.","beetle":"Black and shiny.","leaf pile":"Dead leaves."},"Yes! You found the tiny homes."]
  ];
  const {piece:p,tag,put,names,tap,open,handle,show,free,register}=Book;
  const {wait,motion}=Garden;
  const lawn='@lawn',hedge=p('hedge',[450,207,954,290]);
  const rock=p('rock',[232,380,350,227],'stone');
  const flip=p('rockBack',rock.at,'stone',{scale:'-1 1',visibility:'hidden'});
  const leaves=p('pile',[661,351,381,205],'@leafPile');
  const fast=p('centipede',[263,404,219,57],'@centipede');
  const shiny=p('beetle',[688,386,116,78],'@groundBeetle');
  const base=[hedge,p('damp',[235,415,272,106],'wet'),p('dark',[667,398,278,95],'wet'),fast,shiny];
  const garden=[...base,flip,rock,leaves];
  const up={...flip,style:{translate:'-3% -101%',scale:'-1 1',filter:'brightness(.72)'}};
  const rolled=[...base,up,{...rock,style:{visibility:'hidden'}},leaves];
  const lifted={...leaves,style:{transformOrigin:'top',transform:'perspective(900px) rotateX(-144deg)'}};
  const found=[...rolled.slice(0,-1),lifted];
  const places={centipede:tag(228,397,182,531),beetle:tag(668,384,705,526),'leaf pile':tag(683,202,478,91)};
  const wood=p('woodlouse',[669,372,175,87],'@woodlouse');
  const cent=tag(245,389,221,206),beetle=tag(689,381,680,207);
  const wall=p('wall',[344,250,612,338],'@crack');
  const spider=p('spider',[440,231,252,225],'@web');
  const stone=p('stone',[716,438,211,161]);
  const masonry=[wall,spider,stone];
  const log=p('log',[729,411,279,144],'@oldLog');
  const logBack=p('logBack',log.at,'@logBack',{visibility:'hidden'});
  const trio=[hedge,p('wet1',[142,425,200,98],'wet'),p('wet2',[450,427,206,95],'wet'),p('wet3',[727,427,218,97],'wet'),
    {...fast,at:[142,419,179,46]},{...shiny,at:[452,418,97,63]},{...wood,at:[733,419,107,53]},
    {...flip,at:[146,404,237,166]},{...rock,at:[146,404,237,166]},
    {...leaves,at:[449,413,279,141]},logBack,log];
  const around=(b,t,id='rock')=>{
    Moves.roll(b,id,t,id==='rock'?-3:0,id==='rock'?-101:-119);
    if(id==='rock'){const back=b.world.get('rockBack');if(back){back.style.filter='brightness(.72)';back.style.scale='-1 '+Math.abs(Math.cos(t*Math.PI));}}
  };
  function lift(b,t){
    const el=b.world.get('pile');if(!el)return;
    el.style.transformOrigin='top';el.style.transform='perspective(900px) rotateX('+(-144*t)+'deg)';
  }
  function cover(id,x,y,high,back=false,required=true){
    const a=[x,y],z=[x,high],flap=id==='pile';
    return handle(flap?'flap':'tab',back?z:a,back?a:z,{
      layers:[id],travel:0,required,ms:back?1430:1210,
      paint(b,t){
        const progress=back?1-t:t;
        b.world.get(id).dataset.lift=progress;
        if(flap)lift(b,progress);else around(b,progress,id);
      }
    });
  }
  const stoneTab=back=>cover('rock',234,397,164,back);
  const leafTab=back=>cover('pile',656,393,158,back);
  const underRock=open(garden,{rock:stoneTab(false)});
  const underLeaves=open(rolled,{pile:leafTab(false)});
  const run=b=>Field.crawl(b,'centipede',-41,-9,805,15,67);
  const walk=b=>Field.crawl(b,'beetle',-88,17,1760,3,67);
  async function close(b,ids){
    b.clearSpots();await wait(520);
    for(const id of ids){
      const el=b.world.get(id);
      if(!el)continue;
      const from=Number(el.dataset.lift??1);
      if(!from)continue;
      await Moves.returnHome(b,t=>id==='pile'?lift(b,t*from):around(b,t*from,id),1390);
      el.dataset.lift=0;
    }
  }
  const demo=(parts,scene,act)=>show(parts,'garden',scene,act,lawn);
  async function pull(o,b,id,move){
    b.handles({[id]:move});await o.open(id);b.clearSpots();
  }
  const allHomes=Field.sort({'@web':'0','@centipede':'1','@groundBeetle':'2','@woodlouse':'3'},
    ['wall','stone','leaf pile','log'],['@crack','stone','@leafPile','@oldLog'],Field.grow);
  allHomes.scene.forEach((tray,i)=>{
    tray.at=[119+221*i,395,213,186];allHomes.spots[i].at=[119+221*i,359,192,181];
  });
  const find=open(trio,{
    rock:cover('rock',145,411,243,false,false),pile:cover('pile',449,413,265,false,false),
    log:cover('log',728,416,246)
  });
  register('tiny-homes',lines,{
    painting:lawn,words:['centipede','beetle'],later:{2:['leaf pile'],3:['crack']},
    art:['@centipede','@groundBeetle','@leafPile','@woodlouse','stone','hedge','wet'],
    show:demo(3,garden,async(o,b)=>{
      await Promise.all([o.say('Under the *stone*.'),pull(o,b,'rock',stoneTab(false))]);
      await run(b);await Book.name(o,b,'centipede',places.centipede,'A *centipede*. It runs fast.');o.bead();
      b.clearSpots();await Promise.all([o.say('In the *leaf pile*.'),pull(o,b,'pile',leafTab(false))]);
      await walk(b);await Book.name(o,b,'beetle',tag(593,397,682,521),'A shiny black *beetle*.');o.bead();
      b.clearSpots();b.setTray([]);await o.say('Tiny *homes*.');
      await Promise.all([o.say('I put them back.'),pull(o,b,'rock',stoneTab(true))]);
      await pull(o,b,'pile',leafTab(true));o.bead();await o.wait(850);
    }),
    yours:[
      free('Roll the *stone*.',{...underRock,win:run}),
      free('Lift the *leaves*.',{...underLeaves,win:walk}),
      free('Hang up its name: *beetle*.',names(found,{beetle:places.beetle},['beetle'],[],{async win(b){
        await close(b,['rock','pile']);
        b.add('visitor',[722,461,111,75],'@groundBeetle');
        await Field.crawl(b,'visitor',-154,6,1950,3,67);
      }}))
    ],
    arrive:{
      2:demo(1,trio,async(o,b)=>{
        await pull(o,b,'log',cover('log',728,416,246));await o.say('Three tiny homes. A different animal in each.');
        await close(b,['log']);await o.say('In the *leaf pile*.');o.bead();
      }),
      3:demo(1,masonry,async(o,b)=>{await Promise.all([o.say('A *crack* in the wall is a tiny home too.'),Field.light(b.world.get('wall'))]);o.bead();})
    },
    cover(w){
      w.piece('centipedeStone',[335,391,101,78],'stone');w.piece('centipede',[323,424,111,29],'@centipede');
      w.piece('beetle',[689,361,64,41],'@groundBeetle');
    }
  },{
    'th-roll':{...underRock,async win(b){await run(b);await close(b,['rock']);}},
    'th-tag-centipede':names([hedge,fast,wood],{centipede:cent,woodlouse:beetle},['centipede']),
    'th-leaves':{...open(garden,{pile:leafTab(false)}),async win(b){await walk(b);await close(b,['pile']);}},
    'th-tag-beetle':names([hedge,fast,shiny],{beetle,centipede:cent},['beetle']),
    'th-back':put(base,{stone:'rock','@leafPile':'pile'},{rock:rock.at,pile:leaves.at},[],{async land(b,key,s){
      const el=b.add(s.id,s.at,key);
      await motion(el,[{translate:'0 -92%',rotate:'-8deg'},{translate:'0 0',rotate:'0deg'}],1310);
    }}),
    'th-home':Field.sort({'@centipede':'0','@groundBeetle':'1','@woodlouse':'2'},['stone','leaf pile','log'],['stone','@leafPile','@oldLog'],Field.grow),
    'th-same':tap([p('drop',[216,294,118]),p('moon',[328,252,111]),p('sun',[672,281,150])],
      'damp',{damp:[264,275,253,186],sun:[672,281,176]}),
    'th-legs':tap([p('centipede',[448,147,444,124],'@centipede'),p('beetle',[211,399,178,123],'@groundBeetle'),wood],
      'centipede',{centipede:[448,147,445,151],beetle:[211,399,198,157],woodlouse:wood.at}),
    'th-tag-leafpile':names(garden,{'leaf pile':tag(665,350,662,104),stone:tag(220,371,208,95)},['leaf pile']),
    'th-find':{...find,win:b=>close(b,['rock','pile','log'])},
    'th-tag-crack':names(masonry,{crack:tag(346,179,692,96),stone:tag(717,439,451,520)},['crack']),
    'th-spider':put([wall,p('pond',[694,464,317,202])],{'@web':'wall'},{wall:spider.at,pond:[700,484,196,144]}),
    'th-sort':allHomes,
    'th-dry':put([hedge,p('path',[243,394,314,137],'@path'),p('sun',[187,103,135]),log],{'@woodlouse':'log'},
      {log:[709,456,208,107],path:[243,394,288,133]},[],{land:async b=>{
        const bug=b.add('bug',[833,479,114,54],'@woodlouse');b.world.get('log').before(bug);
        await Field.crawl(b,'bug',-98,-103);
      }}),
    'th-tag-all':names(found,places,undefined,[],{win:b=>close(b,['rock','pile'])})
  });
})();
