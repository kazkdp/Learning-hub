LivingScene.growth = (() => {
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

  return { shoot, between, shot, set, grow };
})();
