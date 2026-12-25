LivingScene.lessons['apple-branch'] = (() => {
  const petals = 'The *petals* drop.';
  const seeds = 'A flower makes new *seeds*.';
  const bird = 'The *bird* eats some seeds.';
  const grow = 'This *seed* can grow too.';
  function start({w}) {
    Object.assign(w.S,w.adult(),{age:0});
    w.look(-208,580,735); w.moveCam(0,true);
  }
  function tip(w) { return w.plant.geometry(w.S,w.clock).line.at(-1); }
  async function openHead(api,line,demo,result) {
    const {w} = api, {S,look,toPic} = w;
    const p = tip(w);
    look(p.y+32,400,308); await w.wait(1.25);
    S.tab = 1; S.reveal = 0;
    const point = k => toPic(p.x,p.y+LivingScene.species[S.species].disc+20+78*k);
    const set = k => { S.reveal = k; };
    if (demo) {
      const ui = LivingScene.gestures(api);
      const start = ui.mark('pull',()=>point(0),'flip-tag paper-cue');
      start.innerHTML = '<b>pull</b><i style="rotate:90deg"></i>';
      const end = ui.mark('seed head',()=>point(1));
      await demo.go(start,{low:.5}); demo.hold(true);
      await Promise.all([demo.go(end,{low:.5,ms:1500}),w.tween(1.5,k=>{
        set(k); start.style.translate = '-50% calc(-50% + '+(78*k*w.cam.s)+'px)';
      })]);
      demo.hold(false); ui.clear();
    } else {
      await LivingScene.stroke(api,{name:'tab',point,set,line,axis:'y',offset:[0,0],result});
    }
    w.rustle(800,.28); await w.tween(.5,k=>S.tab=1-k);
  }
  async function days(api,demo) {
    const {w,c} = api, {S,sunAt,tween} = w;
    for (let day=1;day<=2;day++) {
      if (day===2) await c.nightfall();
      S.day = day; S.sunTo = S.sun = -.22;
      await tween(.86,k=>{ S.night = Math.min(1-k,S.night); S.sunTo = w.mix(-.22,.02,k); });
      S.trail = 1;
      const point = p => sunAt(.02+.98*p);
      const set = p => {
        S.sun = S.sunTo = .02+.98*p;
        S.age = Math.max(S.age,(day-1+p)/2);
      };
      if (demo) {
        const ui = LivingScene.gestures(api);
        const sun = ui.mark('Sun',()=>sunAt(S.sun));
        await demo.go(sun,{low:.5}); demo.hold(true);
        await Promise.all([demo.go(sun,{ms:2700,low:.5}),tween(2.7,set)]);
        demo.hold(false); ui.clear();
      } else {
        await LivingScene.stroke(api,{name:'Sun',point,set,line:petals,offset:[0,64],
          preview:p=>S.sun=S.sunTo=.02+.98*p});
      }
      S.trail = 0; await w.wait(.34);
    }
    await tween(.7,k=>S.sunTo=1+k*.32); S.day = 0;
  }
  const show = {
    set:start,parts:2,
    async act(api,s) {
      api.c.write('I pull the *Sun*.');
      await Promise.all([s.tell('I pull the Sun.'),days(api,s)]);
      s.bead(); await openHead(api,seeds,s);
      api.c.write('My flower has made new *seeds*.');
      await s.tell('My flower has made new seeds.'); s.bead();
    }
  };
  async function feed(api) {
    const {w,c} = api, {S,tween,look,toPic,mix} = w;
    const b = S.bird = {x:570,y:-165,bite:0,split:0,drop:0,swallow:0,flap:0,nod:0};
    look(-94,532,340);
    await tween(1.65,k=>{
      S.x = -180*k; b.x = mix(570,5,k); b.y = -165*(1-k); b.flap = (1-k)*(.72+.65*Math.sin(k*30));
    });
    c.write(bird);
    const seed = c.seedThing({});
    await tween(.46,k=>b.bite=k);
    await c.carry(seed,c.target('bird',()=>toPic(b.x-11,-140)),bird);
    b.height = seed.h/w.cam.s; b.seed = true; c.clearTray();
    const h = b.height;
    await tween(.53,k=>{ b.height = mix(h,28,k); b.bite = 1-.92*k; });
    w.rustle(3200,.1,.12); w.note(274,0,.08,.045,'triangle');
    await tween(.44,k=>{ b.split = k; b.bite = .08+k*.55; });
    await tween(.82,(k,t)=>{ b.drop = t; b.swallow = w.part(k,.24,.95); b.bite = .63*(1-k); });
    await c.say(bird);
    await tween(1.35,k=>{
      b.flap = k*(1+Math.sin(k*33)*.84);
      b.x = 5+k*480; b.y = -270*k;
      S.x = -180-490*k;
    });
    delete S.bird;
  }
  async function plant(api,result,line=grow) {
    const {w,c} = api;
    Object.assign(w.S,w.fresh(),{age:null,reveal:0,base:null,x:0});
    w.look(-26,330,400);
    const seed = c.seedThing({});
    const help = shown=>shown?result?.assist():result?.noteHelp();
    await c.carry(seed,c.target('Soil',()=>w.toPic(0,-36)),line,help);
    await c.plant(seed);
  }
  async function turn(api) {
    const {w,c} = api;
    start(api);
    c.write(petals); await days(api); await c.say(petals);
    c.write(seeds); await openHead(api,seeds); await c.say(seeds);
    await feed(api);
    c.write(grow); await plant(api);
    w.look(20,330,400); await c.water(grow); await c.wake();
    await w.tween(1.5,k=>w.S.root=k*.42);
    await LivingScene.growth.shoot(api);
    await c.say(grow);
    const cycle = 'Seed. Little plant. Flower. New seeds.', again = 'Round and round!';
    const wheel = await LivingScene.wheel(api);
    c.write(cycle); c.say(cycle);
    await LivingScene.spin(api,wheel,cycle,null,null,n=>{
      if (n===1) { c.write(again); c.say(again); }
    });
    await api.next(again);
  }
  async function spin(api,q,result) {
    const wheel = await LivingScene.wheel(api);
    await LivingScene.spin(api,wheel,q.ask,q.choices[0],result);
  }
  function plantButtons(api,marks) {
    const ui = LivingScene.gestures(api);
    const items = marks.map(({name,point,size})=>{
      const el = ui.mark(name,()=>api.w.toPic(...point()));
      el.dataset.item = name;
      el.style.width = el.style.height = Math.max(42,size*api.w.cam.s)+'px';
      const item = {name,el}; el.onclick = ()=>item.tap();
      return item;
    });
    return {items,ui};
  }
  async function find(api,q,result) {
    const {w,choose} = api;
    LivingScene.garden(api).display(q.species,false);
    const {items,ui} = plantButtons(api,[
      {name:'flower',point:()=>{const p = tip(w);return [p.x,p.y];},size:185},
      ...w.plant.geometry(w.S,w.clock).leaves.map((leaf,i)=>({
        name:'leaf',point:()=>{
          const p = w.plant.geometry(w.S,w.clock).leaves[i].path.at(-2);
          return [p.x,p.y];
        },size:leaf.size*.85
      }))
    ]);
    await choose(items,q,result); ui.clear();
    await w.tween(2.5,k=>w.S.age=k);
    await openHead(api,q.ask,null,result);
  }
  async function gaps(api,q,result) {
    const {w,c,match,photoThing} = api;
    const wheel = await LivingScene.wheel(api,q.missing);
    const names = LivingScene.cycle, size = LivingScene.garden(api).sizes(q.order.length);
    const pieces = q.order.map(name=>{
      const t = photoThing(name,wheel.pictures[names.indexOf(name)],size);
      t.el.classList.add('wheel-tile');
      return t;
    });
    await match(pieces,wheel.stops,(t,el)=>names[el.dataset.index]===t.name,q.ask,{
      ...result,get misses(){return result.misses;},single:q.missing.length===1,
      land(t,el){ el.append(t.el.querySelector('canvas')); el.setAttribute('aria-label',t.name); }
    });
    await w.tween(1.6,k=>wheel.draw(-w.TAU*k));
    if (q.day) {
      await w.tween(.72,k=>wheel.desk.style.translate = '0 '+k*105+'%');
      wheel.desk.remove();
      q.ask = 'Where are the new *seeds*? Open it.'; q.tip = 'Seeds grow in the flower.';
      c.write(q.ask); c.say(q.ask);
      await find(api,{...q,choices:['flower','leaf']},result);
    }
  }
  async function nextSeed(api,q,result) {
    const {w,choose,photoThing,c} = api;
    const wheel = await LivingScene.wheel(api);
    await w.tween(1.52,k=>wheel.draw(-k*1.5*Math.PI));
    const items = q.order.map(n=>photoThing(n,wheel.pictures[LivingScene.cycle.indexOf(n)],LivingScene.garden(api).sizes(2)));
    await choose(items,q,result); c.clearTray();
    await w.tween(.85,k=>wheel.draw(-1.5*Math.PI-k*Math.PI/2));
  }
  function seedsInTray(api,names) {
    const {w,c} = api, size = LivingScene.garden(api).sizes(names.length);
    return names.map(n=>{
      const src = n==='stones' ? 'living-things/art/reception/stone.webp':w.ART[(n==='seeds'?'sunflower':n)+'-seed'];
      const count = ['stones','seeds'].includes(n)?3:1;
      return c.thing(n,size,size,'<span class="seed-choice">'+('<img alt="" src="'+src+'">').repeat(count)+'</span>',{});
    });
  }
  async function chooseSeed(api,q,result) {
    const {w,c,choose} = api;
    LivingScene.garden(api).display(q.species,false);
    await choose(seedsInTray(api,q.order),q,result); c.clearTray();
    await w.tween(2.3,k=>w.S.age=k);
    const p = tip(w); w.look(p.y,348,252);
    await w.tween(1.42,k=>w.S.reveal=k);
  }
  async function plantAgain(api,q,result) {
    const {w,c,choose,photoThing} = api;
    await plant(api,result,q.ask);
    const size = LivingScene.garden(api).sizes(2);
    const {shot,grow} = LivingScene.growth;
    const items = q.order.map(n=> n==='tree'
      ? c.thing(n,size,size,'<img alt="" src="living-things/art/plants/oak.webp">',{})
      : photoThing(n,shot(w,'flower'),size));
    await choose(items,q,result); c.clearTray();
    await grow(w,shot(w,'seed'),shot(w,'leaves'));
    await grow(w,shot(w,'leaves'),shot(w,'flower'));
  }
  async function give(api,q,result) {
    const {w,match} = api, garden = LivingScene.garden(api);
    garden.display('sunflower'); const plants = [w.S,garden.pair('marigold',true)];
    const {items,ui} = plantButtons(api,plants.map(plant=>({
      name:plant.species,point:()=>[plant.x,-plant.len],size:204
    })));
    for (const {el} of items) {el.dataset.part = el.dataset.item; delete el.dataset.item;}
    await match(seedsInTray(api,q.order),items.map(t=>t.el),(t,el)=>t.name===el.dataset.part,q.ask,{
      ...result,get misses(){return result.misses;},
      async land(t) {
        const plant = plants.find(p=>p.species===t.name);
        t.el.hidden = true;
        await w.tween(1,k=>plant.reveal=k);
      }
    });
    ui.clear();
  }
  async function photos(api,q,result) {
    const shots = LivingScene.exposures(api.w,q.species);
    await api.order(shots.slice(0,3),q.sequence,q.order,q.ask,result);
  }
  const questions = [], before = 'Look at the one before it.', first = 'Start with the seed.';
  const three = LivingScene.cycle.slice(0,3);
  function go(step,id,play,ask,tip,choices,extra={}) {
    questions.push({id:'round-'+id,step,play,kind:play.name,ask,tip,choices,yes:'Yes!',guided:true,
      species:step===3?'marigold':'sunflower',...extra});
  }
  go(1,'flower',spin,'Turn the wheel to the *flower*.','Look for the petals.',['flower','leaves','seed','seeds']);
  go(1,'open',find,'Where are the new *seeds*? Open it.','Seeds grow in the flower.',['flower','leaf']);
  go(1,'make',chooseSeed,'What does the *flower* make?','A stone doesn’t grow on a plant.',['seeds','stones']);
  go(1,'plant',plantAgain,'Plant the new *seed*. What will grow?','This seed came from a sunflower.',['sunflower','tree']);
  go(1,'order',photos,'Put three pictures in *order*.',first,three,{sequence:three});
  go(2,'piece',gaps,'One piece of the wheel is *missing*.',before,['flower','seed'],{missing:[2]});
  go(2,'three',gaps,'One piece is *missing*.',before,['leaves','seeds','flower'],{missing:[1]});
  go(2,'two',gaps,'Two pieces are *missing*.','What comes after the seed?',['leaves','flower'],{missing:[1,2]});
  go(2,'next',nextSeed,'The wheel stops on new seeds. What comes *next*?','The new seeds go in the soil.',['seed','flower']);
  go(2,'stripes',chooseSeed,'Which *seed* came from this flower?','Look for the stripes.',['sunflower','bean']);
  go(3,'find',find,'Find the new *seeds* on the marigold.','Look in the flower.',['flower','leaf']);
  go(3,'little',spin,'Turn the marigold’s wheel to the *little plant*.','Look for the first leaves.',['leaves','flower','seed','seeds']);
  go(3,'missing',gaps,'One piece of its wheel is *missing*.',before,['seeds','leaves'],{missing:[3]});
  go(3,'whole',gaps,'Make the whole *marigold* wheel.',first,LivingScene.cycle,{missing:[0,1,2,3]});
  go(3,'give',give,'Two flowers, two seeds. Give each flower its own *seed*.','Look at the shape of the seed.',['sunflower','marigold']);
  go(1,'poppy',gaps,'One piece of the wheel is *missing*.',before,['flower','leaves'],{day:true,species:'poppy',missing:[2]});
  return {title:'Round and round',guided:true,cover:w=>({...w.adult(),age:.71,reveal:1,y:-343,span:335}),show,turn,questions};
})();
