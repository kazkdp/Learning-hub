// The garden remembers progress, never a second score. The route owns this record.
const Keepsakes = (() => {
  let timer;
  function stop(){clearTimeout(timer);}
  function draw(w,n,data={},final=false){
    queueMicrotask(()=>animalKeepsakes(originalWorld));
    stop();
    w.pieces.replaceChildren();
    const originalWorld=w;
    if(!n)return [];
    if(n===1){Lessons.board['new-leaf'].cover(w);return [];}
    // At cover scale a 50-pixel plant should not fetch its whole close-up.
    // Keep the original artwork and camera of the very first lesson.
    if(n>=3){
      const original=w;
      w=Object.create(original);
      w.piece=(id,at,key=id)=>original.piece(id,at,
        ['@tinyOak','@tinyHolly','@path','@poppy'].includes(key)?key:'~'+key.replace('@',''));
    }
    if(n===2)Bean.cover(w);
    else Lessons.board['apple-branch'].cover(w);
    const cast=[];
    const add=(name,at,art=name)=>{
      const el=w.piece(name,at,art);
      el.style.transformOrigin='bottom';
      cast.push(el);
    };
    const plots = data.plots || [];
    const has = i => plots.includes(Plants.STAGES[i-1].id);
    if(has(1)) [59,98,155,201].forEach((x,i)=>add('wild'+i,[x,391+(i%2)*9,39],i%2?'@daisy':'@dandelion'));
    if(has(2) && data.flower){
      const {id,x}=data.flower;
      add('choice',[477+x*.466,272,113,145],'@'+id+'Root');
      w.get('choice').style.clipPath='inset(0 0 29%)';
    }
    if(has(3)){
      add('sapling',[267,346,91],'@tinyOak');
      w.piece('pot',[267,396,61],'@pot');
    }
    if(has(4)) [536,564,592].forEach((x,i)=>{
      add('poppy'+i,[x,277-(i%2)*4,36,101],'@poppy');
      w.get('poppy'+i).style.clipPath='inset(0 0 29%)';
    });
    if(has(6)){
      add('tomato',[479,309,79,103],'@tomatoPlant');
      for(let i=0;i<4;i++){
        add('row'+i,[469+i*22,357,27,58],'@carrot');
        w.get('row'+i).style.clipPath='inset(0 0 43%)';
      }
    }
    if(has(7))add('holly',[821,266,75,112],'@tinyHolly');
    if(has(8)){
      w.piece('path',[733,402,234,46],'@path').style.objectFit='fill';
      w.piece('can',[683,375,76]);
      w.piece('car',[772,384,70],'@car');
      w.piece('stone',[858,392,42]);
    }
    const visitors = [
      ['snail',has(5)?[129,309,46]:[374,401,65]],['ladybird',[430,329,34]],['worm',[521,489,92,54]],
      ['robin',[540,344,103,100]],['frog',[599,400,72,56]]
    ];
    if(data.wildlife && !final){
      const earned=wildlife(data.wildlife);
      const animals=earned.filter(g=>!g[3]?.scenery);
      earned.filter(g=>g[3]?.scenery).forEach(g=>visitor(originalWorld,g));
      // Keep this lesson's discoveries and rotate older visitors from day to day.
      const current=animals.splice(data.wildlife<=2?-2:-1);
      if(!animals.length)animals.push(visitors[3]);
      if(data.wildlife===2)current.push(['littleTadpole',[741,501,48],'tadpole']);
      const day=Math.floor(Date.now()/86400000);
      for(let i=0;current.length<3;i++)current.push(animals[(day+i)%animals.length]);
      current.forEach(g=>visitor(originalWorld,g));
      return cast;
    }
    const available=visitors.slice(0,n>=6?5:n>=5?4:n>=4?3:0);
    const day=Math.floor(Date.now()/86400000);
    const guests=final && !has(8) ? available : plots.length
      ? available.filter((_,i)=>(day+i)%available.length<3)
      : available.filter(v=>v[0]!=='worm');
    guests.forEach(v=>add(...v));
    if(!final && !Paper.calm()){
      let i=0;
      function schedule(){
        timer=setTimeout(async()=>{
          const el=cast.length?cast[i++%cast.length]:w.get(n===2?'bee':'little');
          if(el?.isConnected){await stir(el);schedule();}
        },8000+Math.random()*4000);
      }
      schedule();
    }
    return cast;
  }
  function wildlife(n){
    return Animals.STAGES.slice(0,n).flatMap(stage=>Lessons.board[stage.id]?.visitors || []);
  }
  function visitor(w,[id,at,art,options]){
    const el=w.piece(id,at,art);
    Object.assign(el.style,options?.style);
    return el;
  }
  function stir(el){
    const id=el.dataset.piece;
    if(id==='worm'||id==='frog'||id==='ladybird'||id==='snail')return Actors[id].rest(el);
    if(id==='robin')return Garden.motion(el,[{translate:'0 0'},{translate:'-13% -30%',rotate:'6deg'},{translate:'-22% 0'},{translate:'-10% -17%'},{translate:'0 0'}],1260);
    return Garden.motion(el,[{rotate:'0deg'},{rotate:'-7deg'},{rotate:'3deg'},{rotate:'0deg'}],1260);
  }
  async function finish(b,data,n){
    b.stop();
    const w=b.world;
    w.clear();
    await w.look('garden','garden');
    const cast=draw(w,n,data,true);
    await b.say(n===8?'All of these are *living*.':'This is *your* garden.');
    for(const el of [w.get('hanging'),w.get('little'),...cast]){
      if(!el?.isConnected)return;
      await stir(el);
    }
  }
  async function finale(b,data){
    const w=b.world;
    await w.look('garden','garden',0);
    draw(w,6,data,true);
    const sky=document.createElement('div'),glow=document.createElement('div');
    sky.className='skyline';glow.className='glow';
    glow.style.opacity='1';
    const sun=Garden.box(new Image(),[495,183,86]);
    sun.src=Garden.url('sun');sun.alt='';
    sky.append(sun);
    w.frame.insertBefore(sky,w.pieces);
    w.frame.append(glow);
    // Leave the pond edge clear. Keep his plants and the creatures' homes.
    ['car','can','stone'].forEach(w.remove);
    const all=wildlife(Animals.STAGES.length);
    all.filter(g=>g[3]?.scenery).forEach(g=>visitor(w,g));
    const duck=[706,404,91,60];
    const fish=[744,487,80,41];
    const cast=[['goldfish',fish],['duck',duck],['frog',[626,383,67,53]],['lizard',[621,220,100]],['rabbit'],
      ['cat'],['heron'],['robin'],['badger',[201,321,119,60]]];
    const guests=cast.map(([id,at])=>visitor(w,at?[id,at]:all.find(g=>g[0]===id)));
    await Promise.all(guests.map(el=>el.decode().catch(()=>{})));
    const rock=(el,origin,angles)=>{
      el.style.transformOrigin=origin;
      return Garden.motion(el,angles.map(r=>({rotate:r+'deg'})),950);
    };
    for(const el of guests){
      if(!el.isConnected)return;
      switch(el.dataset.piece){
        case 'goldfish':
          await Actors.swim(b,[[0,0],[32,-9,-7],[74,-6,7],[89,4,0,.05],[50,13,8,-1],[6,2,-6,-1],[0,0,0,.06],[0,0]],2500,false,fish);
          break;
        case 'duck': await Actors.duck.do(b,false,duck,[699,422,92]);break;
        case 'frog': await Actors.frog.rest(el);break;
        case 'lizard':
          el.src=Garden.url('running');
          await Garden.motion(el,[0,2,2,17,37,43,43].map((x,i)=>({translate:x+'% 0',rotate:(i%2?1:-1)+'deg'})),950);
          el.src=Garden.url('lizard');el.style.translate='43% 0';
          break;
        case 'rabbit': await Actors.nibble(el);break;
        case 'cat': await Actors.wash(el);break;
        case 'heron': await rock(el,'58% 94%',[0,-4,-4,0]);break;
        case 'robin': await stir(el);break;
        case 'badger': await rock(el,'64% 95%',[0,-5,-3,-6,0]);break;
      }
    }
    Lessons.board['babies-grow'].flock(window.LivingThingsGame.board.world);
    if(guests[0].isConnected)await b.say('Every animal needs *food* and a *home*.');
  }
  return {draw,finish,finale,stop};
})();

// Year 2 adds to the same garden. What he has finished comes from the saved
// record, so his plants and animals stay and every page shows the same garden.
(() => {
  const draw = Keepsakes.draw;
  const year2 = {
    plants: ['seeds-bulbs', 'plant-needs', 'grow-big'],
    habitats: ['alive-dead', 'home-fits', 'tiny-homes','food-chains','hot-cold','wet-places']
  };
  Keepsakes.draw = (w, count, data) => {
    const cast = draw(w, count, data);
    const {route, program} = window.LivingThingsGame;
    const settings = program.settings();
    for (const [ch, STAGES] of [['plants', Plants.STAGES], ['habitats', Habitats.STAGES]]) {
      const done = STAGES.slice(0, route.doneCount(STAGES, route.savedOf(settings, ch))).map(s => s.id);
      // The hedge stands where the toy car and the can were.
      if (done.includes('home-fits')) ['car', 'can', 'stone'].forEach(id => w.remove(id));
      for (const id of year2[ch]) if (done.includes(id)) Lessons.board[id].cover(w);
    }
    return cast;
  };
})();
// Year 2 Animals follows the earlier animal visitors. A completed lesson
// uses its own cover, just as the other Year 2 chapters do.
function animalKeepsakes(world){
  const game=window.LivingThingsGame;
  if(!game||!world)return;
  const stages=Animals.STAGES;
  const count=game.route.doneCount(stages,game.route.savedOf(game.program.settings(),'animals'));
  for(const id of ['animal-needs','babies-grow']){
    if(stages.slice(0,count).some(stage=>stage.id===id))Lessons.board[id].cover(world);
  }
}
