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
      can.pouring = true;
      await w.until(() => w.S.wet >= 1);
      s.hold(false); can.held = can.pouring = false;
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
    if (!a.root && b.root) {
      shot.wet = part(k,0,.34); shot.swell = part(k,.18,.45);
      shot.split = b.split*part(k,.35,.55); shot.root = b.root*part(k,.5,1);
    } else if (!a.len && b.len) {
      const g = part(k,.57,1);
      shot.G = b.G*g;
      shot.hook = part(k,0,.24)*(1-part(g,0,.36));
      shot.len = part(k,0,.57)*(COLLAR+plant.height(shot.G,shot.species));
      shot.fall = part(g,.38,.68); shot.open = part(g,.36,.92);
      shot.split = mix(.6,1.5,part(g,.2,.4));
      shot.top = b.top; shot.day = g > 0 ? 1 : 0; shot.sun = g > 0 ? g : -.2;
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
    await book(desk,f => between(w,photos,f),'You grew a *sunflower*!');
  }
  return { title:'Grow a sunflower', show, turn };
})();
