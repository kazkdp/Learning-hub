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
    w.rustle(800,.28); await w.wait(.5);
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
    look(-94,460,322);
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
  async function plant(api,result) {
    const {w,c} = api;
    Object.assign(w.S,w.fresh(),{age:null,reveal:0,base:null,x:0});
    w.look(-26,330,400);
    const seed = c.seedThing({});
    const help = shown=>shown?result?.assist():result?.noteHelp();
    await c.carry(seed,c.target('Soil',()=>w.toPic(0,-36)),grow,help);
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
  return {title:'Round and round',guided:true,cover:w=>({...w.adult(),age:.71,reveal:1,y:-343,span:335}),show,turn,questions:[]};
})();
