// What nature does in the garden, for every lesson: days and nights, water, soil and growing.
// It is slow and real enough to watch, and it always shows the cause: water comes out of the can, falls,
// goes into the soil and reaches the seed. If the device asks for reduced motion, only the result is shown.
//   Nature.days(w, speed)            the picture moves back, the Sun crosses the sky, a night passes, and it moves in again
//   Nature.water(w, { x, top, to, soak })   the can tips over x; drops land on the soil at top and sink down to `to`
//   Nature.grow(w, el, from)         a part grows out of the plant, from 'bottom' or 'top'
//   Nature.crumbs(w, x, y)           a few crumbs of soil jump where something goes in or comes out
const Nature = (() => {
  const { motion, wait, box, url, views } = Garden;
  const still = () => Paper.still();

  function put(host, name, at, cls = '') {
    const el = new Image();
    el.src = url(name);
    el.alt = '';
    el.className = cls;
    box(el, at);
    host.append(el);
    return el;
  }
  function layer(w, cls, before) {
    const el = document.createElement('div');
    el.className = cls;
    if (before) w.frame.insertBefore(el, before);
    else w.frame.append(el);
    return el;
  }

  /* ---------- the picture moves back or in, and what lies in it moves with it ---------- */
  async function camera(w, to, ms = 1200) {
    const [ax, ay, aw, ah] = views[w.home || w.view], [x, y, width, height] = views[to];
    const there = `translate(${100 * (ax - x) / width}%,${100 * (ay - y) / height}%) scale(${aw / width},${ah / height})`;
    const old = w.pieces.style.transform || 'none';
    w.home ||= w.view;
    w.pieces.style.transformOrigin = '0 0';
    w.pieces.style.transform = there;
    await Promise.all([w.look(to, null, ms), still() ? null : motion(w.pieces, [{ transform: old }, { transform: there }], ms)]);
    if (to === w.home) {
      w.pieces.style.transform = '';
      w.home = '';
    }
  }

  /* ---------- a day, a night and the next morning ---------- */
  const arc = (a, b) => Array.from({ length: 13 }, (_, i) => {
    const p = a + (b - a) * i / 12, x = 255 + 640 * p, y = 250 - 760 * p * (1 - p);
    return [x, y, 118];
  });
  async function cross(sun, a, b, ms) {
    const way = arc(a, b);
    box(sun, way.at(-1));
    const frames = way.map(at => {
      const { left, top } = box(document.createElement('i'), at).style;
      return { left, top };
    });
    await Promise.all([motion(sun, frames, ms), still() ? null : motion(sun.firstChild, [{ rotate: '0deg' }, { rotate: '40deg' }], ms)]);
  }
  async function days(w, speed = 1, { from } = {}) {
    const t = ms => ms / speed;
    w.tick();
    const day = layer(w, 'skyline', w.pieces), glow = layer(w, 'glow'), dark = layer(w, 'nightfall'), night = layer(w, 'skyline is-night');
    // The bench and the cut-open pots have an uninterrupted skyline.
    if(w.painting==='@pots'||w.painting==='@veg'){
      day.style.clipPath=night.style.clipPath='inset(0 0 58%)';
    }
    const sun = document.createElement('div');
    sun.className = 'sunDisc';
    for (const name of ['rays', 'sun']) {
      const im = new Image();
      im.src = url(name);
      im.alt = '';
      sun.append(im);
    }
    box(sun, arc(0, 1)[0]);
    day.append(sun);
    day.style.opacity = 0;
    const moon = put(night, 'moon', [640, 92, 84]);
    [[300, 60], [345, 150], [430, 38], [470, 118], [545, 52], [560, 165], [735, 48], [745, 150], [800, 100], [862, 60], [858, 160], [230, 42]]
      .forEach(([x, y], i) => put(night, 'star', [x, y, i % 3 ? 17 : 24]));
    const fade = (el, on, ms) => {
      const old = getComputedStyle(el).opacity;
      el.style.opacity = on;
      return still() ? null : motion(el, [{ opacity: old }, { opacity: on }], ms);
    };
    await Promise.all([sun, moon].flatMap(el => el.decode ? el.decode() : [...el.children].map(i => i.decode())).map(p => p.catch(() => {})));
    if (!day.isConnected) return;
    if (from) {
      box(sun, from);
      day.style.opacity = 1;
      day.style.clipPath = 'none';
      const [a,b,c,d] = views[w.view];
      const [x,y,r] = from;
      const start = w.project([a+x*c/900,b+y*d/600,r*c/900], 'garden');
      const style = rect => {
        const {left,top,width,height} = box(sun,rect).style;
        return {left,top,width,height};
      };
      const frames = [style(from),style(start)];
      await Promise.all([camera(w,'garden',t(1200)),motion(sun,frames,t(1200)),motion(sun.firstChild,[{rotate:'-35deg'},{rotate:'0deg'}],t(1200))]);
      day.style.clipPath = '';
      const path = [start,...arc(.62,1)];
      await Promise.all([motion(sun,path.map(style),t(2400)),motion(sun.firstChild,[{rotate:'0deg'},{rotate:'45deg'}],t(2400))]);
    } else await camera(w, 'garden', t(1200));
    if (!day.isConnected) return;
    day.style.opacity = 1;
    glow.style.opacity = .85;
    await Promise.all([
      from ? null : cross(sun, 0, 1, t(2700)),
      from || still() ? null : motion(glow, [{ opacity: .1 }, { opacity: .75, offset: .1 }, { opacity: 0, offset: .35 }, { opacity: 0, offset: .7 }, { opacity: .85 }], t(2700))
    ]);
    if (!day.isConnected) return;
    await Promise.all([fade(glow, 0, t(700)), fade(dark, 1, t(700)), fade(night, 1, t(700)),
      motion(moon, [{ translate: '0 60%' }, { translate: '0 0' }], t(1100))]);
    await wait(t(700));
    box(sun, arc(0, 1)[0]);
    await Promise.all([fade(dark, 0, t(800)), fade(night, 0, t(600)), cross(sun, 0, .5, t(1700)),
      still() ? null : motion(glow, [{ opacity: .75 }, { opacity: 0 }], t(1300))]);
    if (!day.isConnected) return;
    await fade(day, 0, t(350));
    if (!day.isConnected) return;
    if (w.home) await camera(w, w.home, t(1200));
    [day, glow, dark, night].forEach(el => el.remove());
  }

  /* ---------- water ---------- */
  const between = (a, b) => a + Math.random() * (b - a);
  async function fall(w, x0, y0, x1, y1, ms, size = 19) {
    const el = put(w.pieces, 'drop', [x0, y0, size, size * 1.5], 'bit');
    const go = (x, y) => `${(x - x0) / size * 100}% ${(y - y0) / (size * 1.5) * 100}%`;
    await el.animate([{ translate: '0 0', opacity: 0, easing: 'ease-in' }, { opacity: 1, offset: .12, easing: 'ease-in' }, { translate: go(x1, y1), opacity: 1 }],
      { duration: ms, easing: 'ease-in' }).finished.catch(() => {});
    el.remove();
  }
  async function splash(w, x, y) {
    await Promise.all([-1, 1].map(async side => {
      const el = put(w.pieces, 'drop', [x, y, 9, 12], 'bit'), far = side * between(120, 260);
      await el.animate([{ translate: '0 0' }, { translate: `${far / 2}% -190%`, easing: 'ease-in' }, { translate: `${far}% 20%`, opacity: .2 }],
        { duration: 330, easing: 'ease-out' }).finished.catch(() => {});
      el.remove();
    }));
  }
  // It goes down between the grains, slower and slower, to the seed.
  async function sink(w, x, top, to) {
    const el = put(w.pieces, 'drop', [x, top, 13, 19], 'bit');
    await el.animate([{ translate: '0 0', opacity: .95 }, { translate: `${between(-60, 60)}% ${(to - top) / 19 * 100}%`, opacity: .1 }],
      { duration: between(1100, 1700), easing: 'cubic-bezier(.3,.2,.6,1)' }).finished.catch(() => {});
    el.remove();
  }
  async function water(w, { x, top, to, soak }) {
    const at = [x + 88, top - 95, 190], can = w.piece('can', at);
    can.style.rotate = '-26deg';
    can.style.zIndex = 2;
    if (still()) {
      await motion(can, []);
      await soak();
      can.remove();
      return;
    }
    const s = box(document.createElement('i'), [x, to, 150]).style;
    await motion(can, [{ left: s.left, top: s.top, width: s.width, height: s.height, rotate: '0deg' },
      { left: can.style.left, top: can.style.top, width: can.style.width, height: can.style.height, rotate: '0deg', offset: .65 },
      { left: can.style.left, top: can.style.top, width: can.style.width, height: can.style.height, rotate: '-26deg' }], 1000);
    const pouring = can.animate([{ rotate: '-26deg' }, { rotate: '-30deg' }, { rotate: '-26deg' }], { duration: 700, iterations: Infinity, easing: 'ease-in-out' });
    const all = [];
    for (let i = 0; i < 26; i++) {
      const from = x + 4 + between(-15, 15), land = from + between(-24, 14);
      all.push(fall(w, from, top - 84, land, top - 2, 430).then(() => Promise.all([i % 2 ? splash(w, land, top) : null, i % 2 ? null : sink(w, land, top, to - 22)])));
      if (i === 9) all.push(soak());
      await wait(70);
    }
    pouring.cancel();
    can.style.rotate = '0deg';
    await motion(can, [{ rotate: '-26deg', opacity: 1 }, { rotate: '0deg', opacity: 1, offset: .5 }, { rotate: '0deg', opacity: 0, translate: '0 -40%' }], 700);
    can.remove();
    await Promise.all(all);
  }

  /* ---------- soil and growing ---------- */
  function crumbs(w, x, y) {
    if (still()) return;
    for (let i = 0; i < 9; i++) {
      const el = document.createElement('i'), size = between(6, 12), far = between(-46, 46);
      el.className = 'bit crumb';
      box(el, [x + far * .3, y, size]);
      el.style.background = ['#6b3d24', '#7d4a2c', '#54301c'][i % 3];
      w.pieces.append(el);
      el.animate([{ translate: '0 0', easing: 'ease-out' }, { translate: `${far / size * 60}% ${-between(150, 380)}%`, rotate: '90deg', easing: 'ease-in' },
        { translate: `${far / size * 100}% 40%`, rotate: '200deg' }], { duration: between(480, 720) }).finished.catch(() => {}).then(() => el.remove());
    }
  }
  async function grow(w, el, from = 'bottom', ms = 1800) {
    el.style.transformOrigin = from;
    await motion(el, [{ scale: '.06', rotate: '0deg' }, { scale: '.45', rotate: from === 'top' ? '0deg' : '-7deg', offset: .35 },
      { scale: '.85', rotate: from === 'top' ? '0deg' : '4deg', offset: .75 }, { scale: '1', rotate: '0deg' }], ms);
  }
  // A new screen: whatever was going on in the sky is taken away.
  function stop(w) {
    w.frame.querySelectorAll('.skyline,.glow,.nightfall').forEach(el => el.remove());
    w.pieces.style.transform = '';
    w.home = '';
  }
  return { days, water, grow, crumbs, camera, stop };
})();
