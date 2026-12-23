// All measurements refer to the same 1536 × 1024 paper landscape.
const Earth = (() => {
  const $ = id => document.getElementById(id);
  const world = $('world'), layers = $('layers'), labels = $('labels');
  const views = { world: [0, 0, 1536], hill: [0, 170, 960], sea: [576, 190, 960], coast: [696, 464, 840] };
  const sky = {
    world: [[1330, 150], [700, 190]], alternate: [[560, 160], [1130, 190]],
    hill: [[806.4, 298], [537.6, 310.8]], sea: [[710.4, 318], [1152, 330.8]]
  };
  // Traces on the painted sheets. Leave the water, sky and exposed soil
  // uncovered during a thaw, and use the same shapes for taps and fading.
  const outlines = {
    house: 'M546 759L605 707 664 759H649V830L559 817V759Z',
    mountain: 'M86 610L112 554 141 516 180 412 206 391 249 296 280 271 301 285 330 345 352 363 373 406 400 394 421 373 434 370 457 390 496 472 526 496 595 635Q542 641 465 632L352 630Q192 588 86 610Z',
    cliff: 'M873 746L944 711 940 706 979 689 1023 688 1066 676 1054 662 1116 647 1118 692 1142 745 950 783Z',
    snow: `M0 513Q70 500 90 483L152 487 180 412 206 391 249 296 280 271 301 285 330 345 352 363 373 406 400 394 421 373 434 370 457 390 496 472 518 490
      Q620 472 665 494L750 528Q820 528 892 511T1020 532Q1060 546 1130 545Q1150 545 1205 578H905L990 616Q1110 614 1120 647L1054 662 1066 675 1015 689 979 689 940 706 944 711 875 748
      Q722 741 701 718C674 668 622 689 524 667Q502 659 501 650Q491 628 363 630Q474 639 482 669C492 708 626 688 656 730C690 795 818 754 870 808Q906 834 980 842Q1066 848 1114 890Q1148 920 1210 940Q1410 968 1536 957V976Q1190 998 1034 914C947 871 756 883 670 885C510 895 440 833 240 855Q100 872 0 871Z
      M57 708C50 670 282 666 283 705C286 737 170 748 125 733C97 725 61 735 57 708Z
      M559 759H649V830L559 817Z
      M1271 595Q1300 561 1316 556Q1360 531 1383 549Q1430 559 1453 596Q1380 604 1271 595Z
      M950 783L1142 745 1136 729Q1226 754 1080 781Q1059 799 950 783Z`
  };
  const svg = body => '<svg viewBox="0 0 1536 1024" class="trace">' + body + '</svg>';
  const art = name => 'living-earth/art/' + name + '.webp';
  const img = name => `<img draggable="false" class="pp-piece ${name}" alt="" src="${art(name)}">`;
  const disc = img('rays') + img('sun');
  // Warm the loose pieces while the first card is up so a swap never
  // has to wait for a new image on a slow connection.
  for (const key of ['drop','flake','leaf','wind','cloud','cloud-a','cloud-b',
    'tree-wind','tree-snow','washing-wind','boat-wind']) new Image().src = art(key);
  const percent = (n, total) => n * 100 / total + '%';
  const position = ([x,y,w,h]) => ({
    left: percent(x,1536), top: percent(y,1024), width: percent(w,1536), height: percent(h,1024)
  });
  let place = 'world', coords = sky.world, boxes, tags = [], fall, snow, focus;
  // Keep one base sheet mounted throughout. Snow is a clipped layer above it.
  $('winter').outerHTML = svg(`<defs><clipPath id="snowCut"><path clip-rule="evenodd" d="${outlines.snow}"/></clipPath></defs>
    <image id="winter" width="1536" height="1024" href="${art('world-snow')}" clip-path="url(#snowCut)"/>`);
  function locate(alternate) {
    coords = sky[alternate && place === 'world' ? 'alternate' : place] || sky.world;
    boxes = {
      sun: [...coords[0], 190, 190], cloud: [...coords[1], 300, 168],
      'cloud-a': [...coords[1], 280, 163], wind: [...coords[1], 300, 166],
      tree: [330, 667, 150, 190], washing: [475, 758, 120, 84],
      boat: [1370, 738, 150, 160], house: [605, 768, 118, 122],
      mountain: [338, 454, 500, 362], cliff: [1008, 715, 265, 135]
    };
  }
  function add(key, content, box = boxes[key]) {
    const el = document.createElement('div');
    el.className = 'piece';
    el.dataset.part = key;
    Object.assign(el.style, position(box));
    el.innerHTML = content;
    if (focus && !focus.includes(key)) el.classList.add('faint');
    layers.append(el);
    return el;
  }
  const part = key => layers.querySelector('[data-part="' + key + '"]');
  function land(windy) {
    for (const key of ['tree', 'washing', 'boat']) {
      if (snow && key === 'washing') continue;
      const blown = windy.includes(key);
      const name = blown ? key + '-wind' : snow && key === 'tree' ? 'tree-snow' : key;
      const el = add(key, img(name));
      if (blown) {
        if (key === 'tree') boxes.tree[0] += 51;
        if (!Paper.calm()) el.firstChild.classList.add('sway');
      }
    }
    if (windy.length && !Paper.calm()) {
      for (let i = 0; i < 5; i++) {
        const leaf = add('leaf', img('leaf'), [0, 466 + [60,155,20,130,90][i], 43, 40]);
        leaf.style.animationDelay = -i * 1.22 + 's';
      }
    }
  }

  function shower(type) {
    const [x, y] = coords[1];
    const top = y + 70, bottom = x > 1000 ? 630 : 660;
    const h = bottom - top;
    boxes[type] = [x, top + h/2, 260, h];
    const band = add(type, '', boxes[type]);
    band.classList.add('fall');
    const count = snow ? 15 : 20;
    for (let i = 0; i < count; i++) {
      const drop = document.createElement('img');
      drop.src = art(snow ? 'flake' : 'drop');
      drop.alt = '';
      drop.className = 'pp-piece';
      const phase = (i * 7 % count + .5) / count;
      const duration = (snow ? 5 : 2.6) + (i % 3) * .25;
      drop.style.left = (i % 5 * 19 + 10 + Math.sin(i * 3) * 4) + '%';
      drop.style.width = (snow ? 13 : 8) + i % 3 + '%';
      if (Paper.calm()) drop.style.top = phase * 90 + '%';
      else drop.style.animation = (snow ? 'drift' : 'fall') + ' ' + duration + 's linear -' + phase * duration + 's infinite';
      band.append(drop);
    }
  }

  function paint(weather = 'still', { alternate, bright, wind, instant, dark, hideLine } = {}) {
    locate(alternate);
    focus = bright;
    layers.replaceChildren();
    fall = weather.includes('rain');
    snow = weather.includes('snow');
    const winter = $('winter');
    winter.style.transition = Paper.calm() || instant || fall ? 'none' : 'opacity 1.4s ease';
    winter.style.opacity = snow ? 1 : 0;
    if (focus) {
      const visible = focus.filter(key => outlines[key]);
      layers.insertAdjacentHTML('beforeend', svg(`
        <defs><mask id="wash"><rect width="1536" height="1024" fill="white"/>
          ${visible.map(key => `<path fill-rule="evenodd" d="${outlines[key]}"/>`).join('')}
        </mask></defs>
        <rect width="1536" height="1024" fill="${dark ? '#131939' : 'var(--paper-page)'}" opacity="${dark ? .32 : .68}" mask="url(#wash)"/>`));
    }
    land(wind || (weather === 'windy' ? Weather.moving.world : []));
    if (hideLine) part('washing')?.remove();
    if (weather.includes('sun')) add('sun', disc);
    if (fall || snow) shower(snow ? 'snow' : 'rain');
    if (fall || weather.includes('cloud')) add('cloud', img('cloud'));
    if (snow || weather === 'overcast') add('cloud-a', img('cloud-a'));
    if (weather === 'cloudy') {
      const [ox, oy, width] = views[place];
      add('cloud-a', img('cloud-a'), [ox + width * .18, oy + 105, 280, 163]);
      add('cloud-b', img('cloud-b'), [ox + width * .82, oy + (place === 'world' ? 266 : 313), 340, 134]);
    }
  }

  async function view(next, instant = false) {
    if (next === place) return;
    const [x, y, w] = views[next];
    const from = { width: world.style.width || '100%', left: world.style.left || '0%', top: world.style.top || '0%' };
    const to = { width: percent(1536,w), left: percent(-x,w), top: percent(-y,w*2/3) };
    place = next;
    Object.assign(world.style, to);
    if (!instant && !Paper.calm())
      await world.animate([from, to], {duration: 980, easing:'ease-in-out'}).finished.catch(() => {});
  }

  // The target and the painting are separate, so small paper pieces still
  // have a minimum finger width on a phone. The scenery uses its real outline.
  function targets(q) {
    const stationary = place === 'world' ? ['house','mountain','cliff'] : place === 'hill' ? ['house','mountain'] : ['cliff'];
    const keys = [...stationary, ...Weather.moving[place], 'sun', 'cloud', 'rain', 'cloud-a', 'snow', ...Object.keys(q.extra || {})]
      .filter(k => (!q.only || q.only.includes(k)) && (stationary.includes(k) || part(k)) && !(snow && k === 'mountain'));
    if (snow) keys.push('ground');
    Object.assign(boxes, q.extra);
    const paths = [];
    for (const key of keys) {
      if ((outlines[key] && key !== 'snow') || key === 'ground') {
        const id = key === 'ground' ? 'snow' : key;
        paths.push(`<path data-key="${id}" fill-rule="evenodd" d="${outlines[id]}"/>`);
        if (key === 'ground') continue;
      }
      const button = document.createElement('button');
      button.className = 'hit';
      const name = key.startsWith('star-') ? 'stars' : key;
      button.dataset.key = name;
      button.setAttribute('aria-label', key === 'sun' ? 'Sun' : key === 'cloud-a' ? 'white cloud' : name);
      if (['cliff', 'mountain'].includes(key)) button.classList.add('scenery');
      if (q.choices.includes(name)) button.classList.add('bright');
      Object.assign(button.style, position(boxes[key]));
      layers.append(button);
    }
    layers.insertAdjacentHTML('afterbegin', svg(paths.join('')));
    // On tiny screens the padded tap areas overlap. The visible object wins.
    for (const key of keys) {
      if (part(key)) part(key).dataset.key = key.startsWith('star-') ? 'stars' : key;
    }
  }

  function mark(key, state) {
    if (key === 'stars') {
      layers.querySelectorAll('button[data-key="stars"]').forEach(btn => {
        btn.classList.remove('is-hint');
        btn.classList.add(state);
        if (state === 'is-off') btn.disabled = true;
      });
      if (state === 'is-off') layers.querySelectorAll('.piece[data-key="stars"]').forEach(el => el.classList.add('missed'));
      return;
    }
    const btn = layers.querySelector('button[data-key="' + key + '"]');
    if (!btn) return;
    btn.classList.remove('is-hint');
    btn.classList.add(state);
    if (state === 'is-off') {
      btn.disabled = true;
      part(key)?.classList.add('missed');
      layers.querySelector('path[data-key="' + key + '"]')?.classList.add('missed');
    }
  }

  function drawTags() {
    const size = Math.max(38, 17 * 1536 / world.clientWidth);
    labels.innerHTML = tags.map(key => {
      if (key.word) return Paper.label({ ...key, size });
      const [x, y] = boxes[key];
      const word = key === 'sun' ? 'Sun' : key;
      const at = { sun:[986,165], cloud:[335,145], rain:[290,375], snow:[290,374],
        tree:[225,390], washing:[535,920], boat:[1304,490] }[key];
      return Paper.label({ word, pin: [x, y], at, size, id: key });
    }).join('');
  }
  new ResizeObserver(drawTags).observe(world);
  function tag(...names) {
    tags = names;
    drawTags();
    if (names.length && !Paper.calm()) {
      labels.lastElementChild.animate([{opacity:0},{opacity:1}], {duration:550});
      labels.lastElementChild.querySelector('.pp-thread').animate([{strokeDasharray:'0 1800'}, {strokeDasharray:'1800 0'}], 850);
    }
  }

  async function slide(key, out = false) {
    let el = part(key);
    if (!el && key === 'wind') el = add(key, img(key));
    if (!el) return;
    if (!Paper.calm()) {
      const x = el.style.left;
      const side = key === 'sun' || key === 'cloud-b' ? '116%' : '-16%';
      const target = el.cloneNode(false);
      target.style.left = out ? side : x;
      el.after(target);
      if (!out) el.style.left = side;
      await Paper.glide(el, target, { ms: 970 });
      target.remove();
      el.style.left = x;
      el.style.transform = '';
    }
    if (out) el.remove();
  }

  function reward(key) {
    if (key === 'cloud') {
      if (fall) part('rain').remove();
      shower('rain');
    }
    if (Paper.calm()) return;
    if (key === 'sun') part('sun').firstChild.animate([{rotate:'0deg'}, {rotate:'25deg'}],
      { duration: 900, easing:'ease-in-out', fill:'forwards' });
    if (key === 'rain') {
      for (const dx of [-90, 0, 90]) {
        const [x,y,,h] = boxes.rain;
        const ripple = add('splash', '', [x+dx,y+h/2,68,16]);
        ripple.animate([{scale:.2,opacity:1},{scale:1,opacity:0}], {duration:850,delay:dx+100,fill:'both'});
      }
    }
  }
  const destinations = { sun:'sun', snow:'cloud-a', rain:'cloud', wind:'wind' };
  function destination(key) {
    return add('anchor', '', boxes[destinations[key]]);
  }
  function tray(key) {
    const drops = ['snow','rain'].includes(key) ? img(key === 'rain' ? 'drop' : 'flake').repeat(3) : '';
    return `<span class="token ${key}">${key === 'sun' ? disc : img(destinations[key])}${drops}</span>`;
  }
  function fadeWind() {
    const ribbon = part('wind');
    if (!ribbon) return;
    if (Paper.calm()) ribbon.remove();
    else ribbon.animate([{opacity:1},{opacity:0}], 600).onfinish = () => ribbon.remove();
  }
  // Scenery is traced in the original coordinates. Each sheet carries its
  // own hit areas, so a near and a far outline never share a transform.
  function paperTargets(q,layers,pieces,precip,project) {
    const {place}=q;
    const trace=(layer,key,path)=>{
      const sheet=layers[layer].sheet;
      sheet.insertAdjacentHTML('afterbegin',svg(`<path data-key="${key}" d="${path}" fill-rule="evenodd"/>`));
      sheet.firstChild.classList.add('paper-target');
    };
    const fixed={mountain:'mountain',house:'front',cliff:'middle'};
    const stationary=place==='world'?Object.keys(fixed):place==='hill'?['mountain','house']:['cliff'];
    const loose=Object.keys(pieces).filter(k=>pieces[k].opacity>.5 &&
      (!Weather.moving.world.includes(k) || Weather.moving[place].includes(k)));
    const keys=q.press||q.solo?['storm']:q.stage===12?['tree','house','mountain',...(q.hat?['hat']:[])]:
      [...stationary.filter(k=>k!=='mountain'||precip!=='snow'),...loose];
    const wash=layers.wash.node.lastChild;
    wash.setAttribute('fill',q.dark?'#131939':'var(--paper-page)');
    if (q.dark && q.choices.includes('house')) {
      const [x,y,z]=project(0,0,layers.front.depth);
      layers.wash.node.firstChild.insertAdjacentHTML('beforeend',`<clipPath id="brightHouse" class="paper-target" clipPathUnits="objectBoundingBox">
        <path clip-rule="evenodd" transform="scale(${1/1536} ${1/1024}) translate(${x} ${y}) scale(${z})"
          d="M-2000 -2000H3500V3000H-2000Z ${outlines.house}"/></clipPath>`);
      layers.night.node.style.clipPath='url(#brightHouse)';
    }
    const holes=[];
    function windowAt(layer,cut) {
      const [x,y,z]=project(0,0,layer.depth);
      holes.push(`<g transform="translate(${x} ${y}) scale(${z})">${cut}</g>`);
    }
    for (const k of keys) {
      const o=pieces[k], l=o?.home||layers[fixed[k]];
      const key=k.startsWith('star-')?'stars':k;
      const lean=k==='tree' && q.weather==='windy'?51:0;
      const button=document.createElement('button');
      button.className='hit'+(o||k==='house'?'':' scenery')+(q.choices.includes(key)?' bright':'');
      button.dataset.key=key; button.setAttribute('aria-label',k==='sun'?'Sun':k==='cloud-a'?'white cloud':key);
      if (o) {
        if (k==='rain'||k==='snow') o.node.style.height=percent(o.h,1024);
        o.node.dataset.key=key;
        o.node.append(button);
        Object.assign(button.style,{left:percent(o.w/2+lean,o.w),top:'50%',width:'100%',height:'100%'});
        // The rainbow's Sun is half outside the window.
        if (k==='sun' && q.rainbow) button.style.left='max(100%,calc(50% + 28px))';
      } else {
        Object.assign(button.style,position({house:[605,768,118,122],mountain:[338,454,500,362],cliff:[1008,715,265,135]}[k]));
        l.sheet.append(button);
        trace(fixed[k],k,outlines[k]);
      }
      if (!q.choices.includes(key)) continue;
      const cut=o?`<rect x="${o.x+lean-o.w/2}" y="${o.y-o.h/2}" width="${o.w}" height="${o.h}" rx="${o.w*.25}"/>`:`<path d="${outlines[k]}"/>`;
      windowAt(l,cut);
    }
    if (precip==='snow') {
      const {hill,forest,island,lake}=Land.paths;
      const ground={
        far:hill.slice(Land.front.length,hill.indexOf('M701')),
        mountain:outlines.mountain,front:Land.front,
        middle:'M0 612Q200 590 360 630Q474 639 482 669C492 708 626 688 656 730C690 795 818 754 870 808L840 860 490 823 0 810Z'+
          lake+hill.slice(hill.indexOf('M701'))+forest+island+
          'M360 630L870 635 701 718C674 668 622 689 524 667Q502 659 501 650Q491 628 360 630Z'
      };
      for (const [key,path] of Object.entries(ground)) {
        trace(key,'snow',path);
        windowAt(layers[key],`<path d="${path}" fill-rule="evenodd"/>`);
      }
    }
    $('windows').innerHTML=holes.join('');
    q.targets=keys.map(k=>k.startsWith('star-')?'stars':k);
  }
  function paperMark(k,state) {
    const root=$('paper');
    for (const btn of root.querySelectorAll('button[data-key="'+k+'"]')) {
      btn.classList.remove('is-hint');btn.classList.add(state);
      if (state==='is-off') {
        btn.disabled=true;
        btn.closest('.piece')?.classList.add('missed');
        root.querySelectorAll('path[data-key="'+k+'"]').forEach(p=>p.classList.add('missed'));
      }
    }
  }
  return { paperMark, paperTargets, add, svg, art, img, disc, outlines, views, position, get boxes() { return boxes; }, view, paint, targets, mark, tag, part, slide, fadeWind, tray, destination, reward };
})();
