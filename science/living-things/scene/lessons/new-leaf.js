LivingScene.lessons['new-leaf'] = (() => {
  const plantLine = 'A *seed* can grow into a plant.';
  const waterLine = 'The *seed* drinks the water. It opens!';
  const rootLine = 'The *root* holds the plant in the ground.';
  const sunLine = 'The *Sun* helps the plant grow.';
  const cameraLine = 'Take a *photo*.';
  const flowerLine = 'The *flower* opens!';
  const show = {
    set({c}) { return c.seedThing({}); },
    async act({w,c}, s) {
      const seed = c.things[0];
      const carry = t => (x,y) => Object.assign(t, { held:true, x,y, tx:x, ty:y });
      const tell = text => { c.write(text); return s.tell(text.replaceAll('*','')); };
      const hole = c.target('Soil', () => w.toPic(0,-36));
      await s.go(seed.el,{low:.5}); s.hold(true);
      tell('I drop my *seed* in the soil.');
      await s.go(hole, { ms:1300, move:carry(seed) });
      s.hold(false); seed.held = false; hole.remove(); w.frame.layout = null;
      await c.plant(seed); s.bead();
      w.look(20,330,400);
      const can = c.canThing({}), aim = c.target('Water', c.canAim);
      await s.wait(700); await s.go(can.el,{low:.5}); s.hold(true);
      tell('I pour some *water*.');
      await s.go(aim,{ms:1200, move:carry(can)});
      // Hold it exactly over the seed: on a phone the hand alone can rest too low to pour.
      can.held = false; can.away = () => c.inPage(c.canAim());
      can.pouring = true;
      await w.until(() => w.S.wet >= 1);
      s.hold(false); can.pouring = false; can.away = null;
      s.bead(); aim.remove(); w.frame.layout = null; await s.wait(600);
      c.clearTray();
      await Promise.all([tell('My seed opens, and a *root* grows down.'), (async () => {
        await c.wake(); await w.tween(2.2,k => { w.S.root = k*.3; });
      })()]);
      s.bead(); await s.wait(400);
    }
  };

  async function shoot({w}) {
    const { S, look, mix, tween, rustle, crumb, COLLAR } = w;
    look(30,270,320);
    await tween(1.5, k => { S.len = 52*k; S.hook = k; });
    rustle(700,.5,.06); look(-32,300,340);
    let out = false;
    await tween(2.3, k => {
      S.len = mix(52,COLLAR+64,k); S.root = mix(.42,.5,k);
      if (!out && S.len > COLLAR+6) {
        out = true; rustle(500,.3,.09);
        for (let i=0;i<14;i++) crumb((Math.random()-.5)*26,-14,(Math.random()-.5)*150,-130-Math.random()*90,-4);
      }
    });
  }

  // Slide continuously through the pictures. Between root and first leaves the
  // growing tip still has to bend, break through and shed its case.
  function between(w, shots, f) {
    const { mix, part, COLLAR, plant } = w;
    const i = Math.min(shots.length-2, Math.floor(f*(shots.length-1)));
    const a = shots[i], b = shots[i+1], k = f*(shots.length-1)-i;
    const shot = { ...a };
    for (const key in a) if (typeof a[key] === 'number' && typeof b[key] === 'number') shot[key] = mix(a[key],b[key],k);
    if (!a.root && b.len) {
      const root = rootPhoto(w,a.species);
      return between(w,[a,root,b],f);
    } else if (!a.root && b.root) {
      shot.wet = Math.max(a.wet,part(k,0,.34)); shot.swell = Math.max(a.swell,part(k,.18,.45));
      shot.split = Math.max(a.split,b.split*part(k,.35,.55)); shot.root = b.root*part(k,.5,1);
    } else if (!a.len && b.len) {
      const g = part(k,.57,1);
      shot.G = b.G*g;
      shot.hook = part(k,0,.24)*(1-part(g,0,.36));
      shot.len = part(k,0,.57)*(COLLAR+plant.height(shot.G,shot.species));
      shot.fall = part(g,.38,.68); shot.open = part(g,.36,.92);
      shot.split = mix(.6,1.5,part(g,.2,.4));
      shot.top = b.top;
      // Only the child's photographs include the Sun. Practice has no Sun to pull.
      shot.day = b.day && g > 0 ? 1 : 0;
      shot.sun = shot.sunTo = b.day ? (g > 0 ? g : -.2) : .5;
      shot.y = mix(a.y,b.y,part(k,0,.76));
    } else if (a.len && b.len) {
      shot.len = COLLAR + plant.height(shot.G,shot.species);
      shot.span = Math.max(shot.span, shot.len + 140);
    }
    return shot;
  }

  async function turn(api) {
    const { w,c,camera,order,book } = api, { S,tween,look,wait } = w;
    const photos = [], snap = () => camera(photos,cameraLine);
    const say = line => { c.write(line); return c.say(line); };
    const seed = c.seedThing({});
    say(plantLine);
    await c.carry(seed,c.target('Soil',() => w.toPic(0,-36)),plantLine);
    await c.plant(seed); await snap();
    look(20,330,400); c.write(waterLine);
    await c.water(waterLine);
    await Promise.all([say(waterLine),c.wake()]);
    look(150,260,300); w.rustle(500,1.6,.035);
    await Promise.all([say(rootLine),tween(3,k => { S.root = k*.42; })]);
    await wait(.3); await snap();
    c.write(sunLine); await shoot(api);
    await c.sunrise(1); await c.pull(1,sunLine);
    await snap();
    for (const day of [2,3]) {
      await c.nightfall(); await c.sunrise(day); c.write(sunLine);
      await c.pull(day,sunLine,day === 3 ? {at:.5,html:flowerLine,text:flowerLine} : null);
    }
    S.Gto = 1; await w.until(() => S.G > .995); await wait(.8); await snap();
    const line = 'What came *first*?';
    say(line);
    const names = ['seed','root','leaves','flower'];
    const desk = await order(photos,names,['leaves','seed','flower','root'],line,{
      wrong() { say(line); }
    });
    await book(desk,f => between(w,photos,f),{
      ask:'*Drag* the seed to the flower.', line:'You grew a *sunflower*!',
      goal:{...shot(w,'flower'),span:205,y:-w.plant.height(1,w.S.species)}
    });
  }
  // These are camera settings and growth values, never pictures of a finished plant.
  function shot(w, name, species = w.S.species) {
    const frame = { ...w.fresh(), species, planted:1, fill:1, time:0, y:65, span:208 };
    if (name === 'seed') return frame;
    Object.assign(frame,{ wet:1,swell:1,split:.6,root:.42,y:140,span:258 });
    if (name === 'root') return frame;
    const G = { leaves:.16, bud:.77, flower:1, marigold:1, sunflower:1, bloom:.96 }[name];
    const h = w.plant.height(G,species);
    const top = h + (G < .4 ? 95 : 152);
    return { ...frame, G, Gto:G, len:w.COLLAR+h, open:1, root:1, fall:1, split:1.5,
      sun:.5, sunTo:.5, y:(95-top)/2, span:top+95 };
  }
  const rootPhoto = (w,species) => shot(w,'root',species);
  function set(w, picture) {
    Object.assign(w.S,picture); w.look(picture.y,320,picture.span); w.moveCam(0,true);
  }
  async function grow(w, a, b) {
    await w.tween(2.4, k => {
      const frame = between(w,[a,b],k);
      Object.assign(w.S,frame); w.look(frame.y,320,frame.span);
    });
    await w.wait(.45);
  }

  async function labels({w,c,pic,add,match},q,result) {
    const { S,frame,toPic } = w;
    set(w,{...shot(w,'root'),y:127,span:280});
    w.look(127,485,280); w.moveCam(0,true);
    const tags = { root:{x:-146,y:192,px:-12,py:160}, seed:{x:146,y:59,px:0,py:74} };
    const z = c.tagSize(), places = [];
    const words = q.order.map(name => c.thing(name,z.w,z.h,name,{tag:true}));
    const threads = {};
    for (const [id,t] of Object.entries(tags)) {
      const label = q.order.includes(id);
      const el = add(pic,label ? 'label-slot' : 'seed-spot','button');
      el.dataset.part = id; el.setAttribute('aria-label',label?'Empty tag':'Seed');
      if (label) {
        threads[id] = t;
        el.style.width = z.w+'px'; el.style.height = z.h+'px';
      }
      places.push(el);
    }
    c.threads(threads);
    frame.layout = () => {
      for (const el of places) {
        const s = tags[el.dataset.part];
        const p = threads[el.dataset.part] ? toPic(c.slotX(s),s.y) : toPic(s.px,s.py);
        el.style.left = p.x+'px'; el.style.top = p.y+'px';
      }
    };
    await w.tween(.65,k => { S.threads = k; });
    await match(words,places,(t,el) => t.name === el.dataset.part,q.ask,{
      ...result, get misses() { return result.misses; },
      land(t,el) { el.textContent = t.name; S.react[t.name] = 1; }
    });
  }

  async function planting({w,c,match},q,result) {
    const { S,ART } = w, mary = q.species === 'marigold';
    const hole = c.target('Soil',() => w.toPic(0,28));
    hole.classList.add('bed');
    const size = Math.min(108,(document.getElementById('actions').clientWidth-64)/q.order.length);
    const items = q.order.map(name => {
      if (name === 'seed') return c.seedThing({});
      const src = name === 'acorn' ? ART.acorn : name === 'water' ? ART.can :
        'living-things/art/'+(name === 'stone' ? 'reception' : 'garden')+'/stone.webp';
      return c.thing(name,size,size,name === 'button' ? '<i class="sewing-button"></i>' :
        '<img alt="" class="'+name+'" src="'+src+'">',{});
    });
    await match(items,[hole], t => t.name === q.choices[0],q.ask,{
      ...result,single:true,get misses() { return result.misses; },
      async land(t) {
        S.acorn = t.name === 'acorn'; hole.remove(); w.frame.layout = null; await c.plant(t);
      }
    });
    if (mary) {
      w.look(20,330,400);
      await c.water(q.ask,shown => shown ? result.assist() : result.noteHelp());
      await c.wake(); w.look(150,260,300);
      await w.tween(2,k => { S.root = k*.42; });
    }
  }

  async function photos({w,order},q,result) {
    const frames = q.sequence.map(n => shot(w,n));
    if (q.gap != null) {
      // The spare choice has no place in the album.
      frames.push(shot(w,'bud'));
    }
    await order(frames,q.gap == null ? q.sequence : [...q.sequence,'bud'],q.order,q.ask,result,q.gap);
  }

  async function pick({w,c,tray,choose,photoThing},q,result) {
    const start = shot(w,q.from), end = shot(w,q.choices[0]);
    set(w,start);
    if (q.water) {
      w.look(20,330,400);
      await c.water(q.ask,shown => shown ? result.assist() : result.noteHelp());
      await c.wake(); Object.assign(start,{wet:1,swell:1,split:.6});
    }
    const size = Math.min(164,(tray.clientWidth-52)/2,tray.clientHeight-36);
    const items = q.order.map(name => {
      if (name === 'leaf') return c.thing(name,size,size,'<img alt="" src="'+w.ART[w.S.species+'-leafA']+'">',{});
      const picture = shot(w,name);
      if (q.parts && name === 'root') Object.assign(picture,{span:162,y:157});
      if (q.parts && name === 'flower') Object.assign(picture,{span:255,y:-w.plant.height(1,w.S.species)});
      return photoThing(name,picture,size);
    });
    await choose(items,q,result); c.clearTray();
    if (q.from === 'flower' || q.from === 'leaves' && q.choices[0] === 'seed') {
      await w.tween(2,k => {
        const picture = between(w,[end,start],1-k);
        Object.assign(w.S,picture); w.look(picture.y,320,picture.span);
      });
    } else await grow(w,start,end);
  }

  async function odd({w,c,pic,add,photo,choose},q,result) {
    const desk = add(pic,'sorting-paper'), row = add(desk,'odd-row');
    const items = q.order.map(name => {
      const el = add(row,'odd-choice','button');
      el.dataset.item = name;
      photo(el,shot(w,name,name === 'sunflower' ? 'sunflower':'marigold'),name);
      const t = { name,el };
      el.onclick = () => t.tap();
      return t;
    });
    const out = await choose(items,q,result);
    await w.tween(.68,k => { out.el.style.translate = '0 '+k*250+'%'; out.el.style.rotate = 9*k+'deg'; });
    out.el.remove();
  }

  const rootTip = 'The root is under the ground.';
  const first = 'What comes out *first*?';
  const plant = 'Plant the one that can *grow*.';
  const last = 'The flower comes last.';
  const stone = 'A stone can’t grow.';
  const start = 'Start with the seed.';
  const questions = [];
  function go(step,id,play,ask,tip,choices,extra={}) {
    questions.push({ id:'grow-'+id,step,kind:play.name,play,ask,tip,choices,yes:'Yes!',
      species:step === 3 ? 'marigold':'sunflower', ...extra });
  }
  go(1,'words',labels,'Hang up the *words*.',{root:rootTip,seed:'The seed is what we planted.'},['seed','root']);
  go(1,'plant',planting,plant,stone,['seed','stone']);
  go(1,'first',pick,first,last,['root','flower'],{from:'seed',parts:true});
  go(1,'earlier',pick,'Which came *first*?','Look for the seed.',['seed','leaves'],{from:'leaves'});
  go(1,'down',pick,'Water the seed. What grows *down*?','Leaves grow up in the light.',['root','leaf'],{from:'seed',water:true,parts:true});

  go(2,'next',pick,'What comes *next*?','It needs leaves before a flower.',['leaves','flower'],{from:'root'});
  const three = ['seed','root','leaves'];
  go(2,'order',photos,'Put three photos in *order*.',start,three,{sequence:three});
  go(2,'missing',photos,'One photo is *missing*. Which one goes here?','Look at the one before it.',['root','bud'],{sequence:three,gap:1});
  go(2,'acorn',planting,plant,'That can’t grow.',['acorn','pebble','button']);
  go(2,'before',pick,'What was it *before*?','The seed came much earlier.',['bud','seed'],{from:'flower'});

  go(3,'marigold',planting,'Plant a *marigold* seed and water it.','The seed goes in the soil first.',['seed','water']);
  go(3,'root',labels,'Hang up the word *root* on the little marigold.',rootTip,['root']);
  go(3,'marigold-next',pick,'What comes next for the *marigold*?','Look at the leaves.',['leaves','flower'],{from:'root'});
  const marigold = ['seed','leaves','flower'];
  go(3,'marigold-order',photos,'Put three marigold pictures in *order*.',start,marigold,{sequence:marigold});
  go(3,'different',odd,'One picture isn’t a *marigold*. Take it out.','Look at the colour of the flower.',['sunflower','marigold','bloom']);

  go(1,'day-plant',planting,plant,stone,['seed','stone'],{day:true});
  go(1,'day-first',pick,first,last,['root','flower'],{from:'seed',parts:true,day:true});
  const bean = ['seed','root','leaves','bud'];
  go(1,'day-bean',photos,'Put four pictures in *order*.',start,bean,{day:true,species:'bean',sequence:bean});
  return { title:'Grow a sunflower', cover:w => shot(w,'flower'), show, turn, questions };
})();
