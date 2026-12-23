// The original world stays underneath. Only the grass and forest change.
const Seasons = (() => {
  const { part, add, art, img, svg, disc, outlines, tag, paint } = Earth;
  const $ = id => document.getElementById(id);
  const land = outlines.snow.split('M559')[0].split('Q906')[0] +
    'Q814 848 936 887C775 867 690 905 490 869Q350 838 230 858L0 872Z ' +
    outlines.snow.slice(outlines.snow.indexOf('M57'),outlines.snow.indexOf('M559')) +
    outlines.house + outlines.mountain + outlines.snow.slice(outlines.snow.indexOf('M1271'),outlines.snow.indexOf('M950'));
  $('winter').parentNode.insertAdjacentHTML('beforebegin',svg(`<defs>
    <clipPath id="grass"><path clip-rule="evenodd" d="${land}"/></clipPath>
    <clipPath id="brightHouse" clipPathUnits="objectBoundingBox"><path transform="scale(.00065104167 .0009765625)" clip-rule="evenodd" d="M0 0H1536V1024H0Z ${outlines.house}"/></clipPath>
    </defs><g id="seasons" clip-path="url(#grass)"></g>`));
  const tree = name => name === 'summer' ? 'tree' : 'tree-'+name;
  const big = name => img('tree-'+name+'-big');
  function animate(el, frames, duration, delay = 0) {
    if (!el || Paper.calm()) return Promise.resolve();
    return el.animate(frames,{ duration, delay, easing:'ease-in-out', fill:'backwards' }).finished.catch(() => {});
  }
  function reset() {
    $('seasons').replaceChildren();
    $('desk').replaceChildren();
    $('desk').className = '';
    $('world').classList.remove('muted');
    $('layers').querySelectorAll('.night').forEach(el => el.remove());
  }
  function season(name, instant = false, variant = name) {
    const sheets = $('seasons'), trunk = part('tree');
    const old = sheets.lastElementChild;
    if (name !== 'summer') {
      sheets.insertAdjacentHTML('beforeend',`<image width="1536" height="1024" href="${art('world-'+name)}"/>`);
    }
    const next = sheets.lastElementChild;
    if (trunk) {
      const before = trunk.lastElementChild;
      trunk.insertAdjacentHTML('beforeend',img(tree(variant)));
      if (before) {
        if (!instant) animate(before,[{opacity:1},{opacity:0}],1500).then(() => before.remove());
        else before.remove();
      }
      if (!instant) animate(trunk.lastElementChild,[{opacity:0},{opacity:1}],1500);
    }
    if (instant || Paper.calm()) { old?.remove(); return Promise.resolve(); }
    const fade = name === 'summer' ? [1,0] : [0,1];
    return animate(next,fade.map(opacity => ({opacity})),1500).then(() => old?.remove());
  }
  function object(name, height = 130) {
    const el = add('object',img(name),[475,805-height/2,130,height]);
    el.firstChild.style.objectPosition = 'center bottom';
    return el;
  }
  function ice(snow = false, instant = true) {
    paint(snow ? 'snowy' : 'still',{instant,hideLine:true});
    object('ice');
  }
  async function melt(name) {
    const old = part('object');
    const el = object(name);
    await Promise.all([animate(old,[{opacity:1},{opacity:0}],900),animate(el,[{opacity:0},{opacity:1}],900)]);
    old?.remove();
  }
  function night(dark = true, instant = false) {
    const sheet = document.createElement('div');
    sheet.className = 'night';
    const shade = $('layers').querySelector('.night') || $('layers').appendChild(sheet);
    shade.style.opacity = +dark;
    return instant ? Promise.resolve() : animate(shade,[{opacity:+!dark},{opacity:+dark}],2000);
  }

  // Keep the setting Sun behind the sea, even part-way through its journey.
  function daylight() {
    paint('still',{instant:true});
    Earth.boxes.sun = [1100,155,190,190];
    const el = add('sun',disc);

    return el;
  }
  async function sunset(up = false) {
    const el = part('sun');
    const cover = document.createElement('div');
    cover.className = 'sea-edge';
    el.before(cover);
    cover.append(el);
    const frames = [{top:'15.14%'},{top:'65.63%'}];
    await animate(el,up ? frames.reverse() : frames,3000);
    if (up) cover.replaceWith(el);
    else cover.remove();
  }
  function moon(place, extra = {}) {
    const box = extra.moon = Earth.boxes.sun;
    return add('moon',img('moon'),box);
  }
  function stars(place, extra = {}, slow = false, dim = false) {
    const points = starPoints(place);
    return Promise.all(points.map(([x,y],i) => {
      const w = [39,28,44,32,38,26,41,34,40][i], key = 'star-'+i;
      const box = extra[key] = [x,y,w,w];
      const el = add(key,img('star'),box);
      el.classList.toggle('faint',dim);
      if (slow) return animate(el,[{opacity:0},{opacity:1}],550,i*310);
    }));
  }
  function starPoints(place) {
    if (place === 'sea') return [[613,445],[820,458],[905,254],[1010,360],[1120,234],[1220,462],[1314,301],[1430,420],[1480,244]];
    return place === 'hill' ?
      [[72,232],[108,359],[178,274],[383,214],[468,331],[584,248],[647,397],[828,456],[931,223]] :
      [[86,158],[218,83],[414,222],[710,84],[763,313],[893,160],[1040,359],[936,73],[1435,380]];
  }
  function sky(q) {
    if (q.example) return daylight();
    const dark = q.kind === 'find' || q.answer === 'night';
    const bright = q.kind === 'find' && q.step < 2 ? q.choices : null;
    paint(!dark && q.step < 2 ? 'sunny' : 'still',{bright,dark,instant:true,alternate:q.place === 'world' && dark});
    if (!dark) return;
    night(true,true);
    if (bright?.includes('house')) $('layers').querySelector('.night').style.clipPath = 'url(#brightHouse)';
    if (q.kind === 'find' || q.step < 2) {
      q.extra = {};
      moon(q.place,q.extra);
      stars(q.place,q.extra,false,!!bright && !bright.includes('stars'));
    }
  }

  function large(name) {
    const el = add('large',big(name),[480,490,515,620]);
    el.classList.remove('faint');
    return el;
  }
  async function grow(name) {
    const t = part('tree');
    const outline = add('outline',`<svg viewBox="0 0 150 190"><path d="M61 188L67 126 46 107
      C27 115 -4 94 3 66Q3 53 15 48Q13 15 48 17Q75 -15 109 18Q140 17 135 53
      C164 82 130 125 102 109L81 130 86 188Z"/></svg>`,Earth.boxes.tree);
    const veil = add('veil','',[768,512,1536,1024]);
    veil.before(outline);
    animate(veil,[{opacity:0},{opacity:1}],1200);
    const bigTree = large(name);
    bigTree.hidden = false;
    bigTree.style.visibility = 'hidden';
    $('layers').append(t);
    await Paper.glide(t,bigTree,{scale:620/190,ms:1400});
    t.style.transform = '';
    t.hidden = true;
    bigTree.style.visibility = '';
  }
  async function shrink() {
    const el = part('large'), t = part('tree');
    t.hidden = false;
    t.style.visibility = 'hidden';
    const veil = part('veil');
    animate(veil,[{opacity:1},{opacity:0}],1200);
    await Paper.glide(el,t,{scale:190/620,ms:1200});
    t.style.visibility = '';
    el.remove();
    veil.remove();
    part('outline').remove();
  }
  function leaves(n, orange = false) {
    if (Paper.calm()) return;
    for (let i=0;i<n;i++) {
      const x = 302+(i*141)%358;
      const leaf = add('falling',img('leaf'),[x,350+i%3*65,48,54]);
      if (orange) leaf.style.filter = 'hue-rotate(-65deg) saturate(2)';
      animate(leaf,[{}, {top:'68%',left:(x-45)/15.36+'%',rotate:'110deg'},
        {top:'80%',left:(orange ? x+80 : 1020)/15.36+'%',rotate:'240deg',opacity:0}],2300,i*125).then(() => leaf.remove());
    }
  }
  // Reveal different branches in turn, keeping the trunk still.
  async function unfold(next) {
    if (Paper.calm()) return;
    next.style.visibility = 'hidden';
    const pieces = [];
    for (const [i,clipPath] of ['inset(50% 0 0 0)','inset(0 66% 50% 0)','inset(0 34% 50% 34%)','inset(0 0 50% 66%)'].entries()) {
      const piece = next.cloneNode();
      piece.style.visibility = '';
      piece.style.clipPath = clipPath;
      piece.style.transformOrigin = ['50% 75%','22% 35%','50% 16%','78% 35%'][i];
      next.before(piece);
      pieces.push(piece);
    }
    await Promise.all(pieces.map((el,i) => animate(el,[{opacity:0,scale:i ? .72 : 1},{opacity:1,scale:1}],950,500*i)));
    next.style.visibility = '';
    pieces.forEach(el => el.remove());
  }
  async function change(name) {
    const el = part('large'), before = el.lastChild;
    el.insertAdjacentHTML('beforeend',big(name));
    const next = el.lastChild;
    const grow = name === 'spring' || name === 'autumn';
    const motion = grow ? unfold(next) : animate(next,[{opacity:0},{opacity:1}],1500);
    await Promise.all([season(name),animate(before,[{opacity:1},{opacity:0}],grow ? 2450 : 1500),motion]);
    before.remove();
  }
  async function timeBar() {
    const strip = add('time',`<i></i><span class="token sun">${disc}</span>`,[480,746,610,52]);
    if ($('desk').classList.contains('ring')) {
      $('desk').append(strip);
      Object.assign(strip.style,{left:'50%',top:'47%',width:'27%',height:'4%'});
    }
    await Promise.all([animate(strip.lastChild,[{left:'0%'},{left:'100%'}],3000),
      animate(strip.firstChild,[{width:'0%'},{width:'100%'}],3000)]);
    strip.remove();
  }
  return { reset, season, tree, big, object, ice, melt, animate, daylight, sunset, sky, night,
    moon, stars, starPoints, grow, shrink, leaves, change, timeBar };
})();
