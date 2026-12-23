// All measurements refer to the same 1536 × 1024 paper landscape.
const Earth = (() => {
  const $ = id => document.getElementById(id);
  const views = { world: [0, 0, 1536], hill: [0, 170, 960], sea: [576, 190, 960], coast: [696, 464, 840] };
  const outlines = {
    house: 'M546 759L605 707 664 759H649V830L559 817V759Z',
    mountain: 'M86 610L112 554 141 516 180 412 206 391 249 296 280 271 301 285 330 345 352 363 373 406 400 394 421 373 434 370 457 390 496 472 526 496 595 635Q542 641 465 632L352 630Q192 588 86 610Z',
    cliff: 'M873 746L944 711 940 706 979 689 1023 688 1066 676 1054 662 1116 647 1118 692 1142 745 950 783Z'
  };
  const svg = body => '<svg viewBox="0 0 1536 1024" class="trace">' + body + '</svg>';
  const art = name => 'living-earth/art/' + name + '.webp';
  const img = name => `<img draggable="false" class="pp-piece ${name}" alt="" src="${art(name)}">`;
  // Dress the tree, the scenery and the cards share the same six branches.
  const branches = [[50,12],[26,25],[74,25],[14,46],[50,40],[86,46]];
  const foliage = {summer:'green',autumn:'orange',spring:'blossom',winter:'heap'};
  function tree(season='summer',defer=false) {
    const tile=art(foliage[season]);
    const source=defer ? `data-stage="8" data-src="${tile}"` : `href="${tile}"`;
    return `<svg class="pp-piece canopy tree-${season}" aria-hidden="true" viewBox="0 0 780 940">
      <image href="${art('tree-winter-big')}" width="780" height="940"/>
      ${branches.map(([x,y])=>`<image ${source} x="${7.8*x-172.5}" y="${9.4*y-172.5}" width="345" height="345"/>`).join('')}
    </svg>`;
  }
  const disc = img('rays') + img('sun');
  const percent = (n, total) => n * 100 / total + '%';
  const position = ([x,y,w,h]) => ({
    left: percent(x,1536), top: percent(y,1024), width: percent(w,1536), height: percent(h,1024)
  });
  // Only the Start card uses the flat painting.
  function cover() {
    for (const [key,...box] of [['tree',330,667,150,190],['washing',475,758,120,84],
      ['boat',1370,738,150,160],['sun',1330,150,190,190]]) {
      const el=document.createElement('div');
      el.className='piece';
      el.dataset.part=key;
      Object.assign(el.style,position(box));
      el.innerHTML=key==='sun'?disc:key==='tree'?tree():img(key);
      $('world').append(el);
    }
  }

  const destinations = { sun:'sun', snow:'cloud-a', rain:'cloud', wind:'wind' };
  function tray(key) {
    const drops = ['snow','rain'].includes(key) ? img(key === 'rain' ? 'drop' : 'flake').repeat(3) : '';
    return `<span class="token ${key}">${key === 'sun' ? disc : img(destinations[key])}${drops}</span>`;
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
  return { tree,branches,foliage,paperMark, paperTargets, svg, art, img, disc, outlines, views, position, cover, tray };
})();
