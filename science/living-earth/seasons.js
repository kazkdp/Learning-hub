// The same pieces stay on their sheets through the year. Only the colour
// sheets and the leaves on the tree change with the season.
const Seasons = (() => {
  const { art, img, disc, position } = Earth;
  const $ = id => document.getElementById(id);
  const big = name => name==='winter'?img('tree-winter-big'):Earth.tree(name);
  const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
  const colours={}, variants={}, stars=[];
  let noLine=false, names=[], tagKey, night, holder;
  function animate(el,frames,duration,delay=0) {
    if (!el || Paper.still()) return Promise.resolve();
    return el.animate(frames,{duration,delay,easing:'ease-in-out',fill:'backwards'}).finished.catch(()=>{});
  }
  function mount(layer,piece) {
    // Keep the sheet order, but fetch each picture only when its lesson needs it.
    const later=(name,stage)=>img(name).replace(' src=', ' data-stage="'+stage+'" data-src=');
    const {layers,part}=Motion;
    for (const name of ['spring','autumn','winter']) {
      const images=[];
      for (const key of ['far','middle','front']) {
        for (const white of layers[key].whites) {
          const im=new Image();
          im.alt=''; im.dataset.stage=name==='winter'?6:8; im.dataset.src=art('layers/'+key+'-'+name); im.style.opacity=0;
          white.before(im); images.push(im);
        }
      }
      colours[name]={images,opacity:0};
      part('tree').insertAdjacentHTML('beforeend',name==='winter'?later('tree-winter',6):Earth.tree(name,true));
      variants[name]={node:part('tree').lastChild,opacity:0};
    }
    piece('object','front',475,740,130,130,later('ice',4)+later('melting',4)+later('water',4));
    piece('hat','front',475,740,130,130,later('woolly',6)+later('sunhat',6));
    piece('glow','front',475,696,346,300,'');
    piece('fog','air',-850,510,1536,360,later('fog-a',7)+later('fog-b',7)+later('fog-a',7));
    piece('rainbow','light',940,410.5,620,333,later('rainbow',7));
    piece('storm','air',-300,190,360,228,later('storm',7));
    night=layers.night={node:document.createElement('div'),opacity:0};
    night.node.className='night';
    $('paper').append(night.node);
    layer('stars',.55,false);
    piece('moon','stars',1100,155,190,190,later('moon',5));
    [39,28,44,32,38,26,41,34,40].forEach((w,i)=>{
      stars.push(piece('star-'+i,'stars',0,0,w,w,later('star',5)));
    });
    holder=layers.front.sheet;
  }
  function opening() {
    night.opacity=0;
    for (const key in colours) colours[key].opacity=variants[key].opacity=0;
  }
  function season(name,variant=name,speed=26) {
    for (const key in colours) {
      Motion.aim(colours[key],'opacity',+(name===key),speed);
      Motion.aim(variants[key],'opacity',+(variant===key),speed);
    }
  }
  function winter(t) { colours.winter.opacity=variants.winter.opacity=t; }
  function draw() {
    let leaves=0;
    for (const key in colours) {
      const {images,opacity}=colours[key];
      if (colours[key].painted!==opacity) {
        for (const im of images) im.style.opacity=opacity;
        colours[key].painted=opacity;
      }
      const v=variants[key],tree=Motion.pieces.tree;
      v.node.style.opacity=v.opacity*(1-Math.max(tree.bend,tree.snow));
      leaves+=v.opacity;
    }
    const oak=Motion.pieces.tree;
    oak.node.firstChild.style.opacity=Math.max(0,1-leaves)*(1-Math.max(oak.bend,oak.snow));
    if (names.length) drawTags();
  }
  function reset() {
    $('desk').replaceChildren();
    $('desk').className='';
    $('paper').classList.remove('muted');
    $('paper').querySelectorAll('.temporary').forEach(n=>n.remove());
    if (!holder) return;
    for (const key of ['tree','hat','fog','sun','object']) {
      const node=Motion.part(key);
      node.hidden=false; node.classList.remove('faint');
      node.style.visibility=node.style.mask=node.style.clipPath='';
    }
    Motion.out.querySelectorAll('.temporary').forEach(n=>n.remove());
  }
  function starPoints(place) {
    if (place==='sea') return [[613,445],[820,458],[905,254],[1010,360],[1120,234],[1220,462],[1314,301],[1430,420],[1480,244]];
    return place==='hill' ?
      [[72,232],[108,359],[178,274],[383,214],[468,331],[584,248],[647,397],[828,456],[931,223]] :
      [[86,158],[218,83],[414,222],[710,84],[763,313],[893,160],[1040,359],[936,73],[1435,380]];
  }
  function show(key,on,speed=70) { Motion.aim(Motion.pieces[key],'opacity',+!!on,speed); }
  function dark(t) { night.opacity=t; }
  function nightfall(on,speed=18) { Motion.aim(night,'opacity',+on,speed); }
  function object(name) {
    for (const im of Motion.part('object').children) im.style.opacity=+im.classList.contains(name);
  }
  async function melt(name) {
    const node=Motion.part('object');
    for (const im of node.children) {
      const opacity=+im.classList.contains(name);
      if (+im.style.opacity!==opacity) im.animate([{opacity:im.style.opacity},{opacity}],900);
    }
    object(name);
    await wait(900);
  }
  function hat(name) {
    for (const im of Motion.part('hat').querySelectorAll('img')) im.style.opacity=+im.classList.contains(name);
  }
  function arrive(q,pos) {
    const {aim,move,pieces:p}=Motion;
    Object.assign(pos,q.sky);
    if (q.white) pos['cloud-a']=pos.sun;
    noLine=!!(q.ice || q.noLine || q.hat);
    season(q.season||'summer',q.variant);
    show('washing',!noLine&&!q.weather.includes('snow'));
    show('object',q.ice);
    if (q.ice) object(q.ice);
    show('glow',false);
    show('hat',q.hat);
    if (q.hat) hat(q.hat);
    show('rainbow',q.rainbow);
    show('fog',q.fog,55);
    if (q.fog || p.fog.opacity) move(p.fog,q.fog?768:-850,510,55);
    show('storm',q.storm);
    if (q.storm) move(p.storm,...pos.cloud,100);
    else if (p.storm.opacity) move(p.storm,1940,p.storm.y);
    nightfall(!!q.dark,32);
    show('moon',q.moon);
    if (q.moon) move(p.moon,...(q.moonAt||pos.sun),100);
    const points=starPoints(q.place);
    stars.forEach((o,i)=>{
      if (q.stars) move(o,...points[i],120);
      aim(o,'opacity',+!!q.stars,55);
    });
    $('paper').classList.toggle('muted',!!q.muted);
  }
  function plan(q) {
    const {stage,answer,kind,example,step,place}=q;
    q.weather='still';
    q.muted=kind==='pick'||kind==='sort'||kind==='order';
    if (stage===4 && kind==='make') {
      q.ice='ice';
      if (example) q.weather='snowy';
    }
    if (stage===5 && kind!=='pick') {
      q.dark=!example && (kind==='find'||answer==='night');
      if (example) {q.sky={sun:[1100,155]}; q.weather='sunny';}
      else if (q.dark) {
        q.stars=q.moon=kind==='find'||step<2;
        if (place==='world') q.sky={sun:[560,160]};
      } else if (step<2) q.weather='sunny';
    }
    if (stage===6 || stage===8) {
      if (kind==='word') {
        q.season=answer;
        if (answer==='winter') {
          q.noLine=true;
          if (stage===6) q.weather='snowy';
        }
      }
      if (q.piece) q.noLine=true;
    }
    if (stage===7) Skies.plan(q);
    if (stage===9) q.season=Lessons.year[(Lessons.year.indexOf(q.sequence[0])+3)%4];
    if(q.predict) { q.hat=q.season==='winter'?'woolly':'sunhat'; q.muted=false; }
    if(q.garden) { q.weather='still'; q.muted=false; }
    if (stage===12 && !q.garden) Year.plan(q);
    return q;
  }
  const visit=(options={},fast=true)=>Motion.travel({place:Motion.place,weather:'still',...options},fast);
  function add(key,content,box,parent=holder) {
    const node=document.createElement('div');
    node.className='piece temporary'; node.dataset.part=key;
    node.innerHTML=content;
    Object.assign(node.style,position(box));
    parent.append(node);
    return node;
  }
  function tag(...keys) {
    names=keys; tagKey=null;
    if (!keys.length) return clearTags();
    drawTags();
    animate($('paper-tags').lastElementChild,[{opacity:0},{opacity:1}],550);
  }
  function drawTags() {
    const {project,pieces}=Motion, unit=Motion.frame.clientWidth/1536;
    const labels=names.map(k=>{
      if (k.word) {
        const pin=k.key?pieces[k.key]:null;
        return {...k,pin:pin?project(pin.x,pin.y+(k.offset||0),pin.home.depth).slice(0,2):
          project(...k.pin,k.depth||1.14).slice(0,2)};
      }
      const o=pieces[k],pin=project(o.x+(k==='tree'?51*o.bend:0),o.y,o.home.depth).slice(0,2);
      const at={sun:[986,165],cloud:[335,145],rain:[290,375],snow:[290,374],
        tree:[225,390],washing:[535,920],boat:[1304,490]}[k];
      return {word:k==='sun'?'Sun':k,pin,at,id:k};
    });
    const key=[unit,...labels.flatMap(l=>l.pin.map(Math.round))].join();
    if (key===tagKey) return;
    tagKey=key;
    const size=Math.max(38,17/unit);
    $('paper-tags').innerHTML=labels.map(l=>{
      // A moving object can end up underneath its tag. Allow for the
      // whole card and brass pin, including when the type grows on phones.
      const half=Paper.widthOf(l.word,size)/2, gap=half+size*.65;
      const clamp=x=>Math.max(half+10,Math.min(1536-half-10,x));
      const [px,py]=l.pin;
      let [x,y]=l.at;
      x=clamp(x);
      y=Math.max(size,Math.min(1024-size,y));
      if (Math.abs(x-px)<gap && Math.abs(y-py)<size*1.5) {
        x=clamp(px+(px<768?gap:-gap));
        if (Math.abs(x-px)<gap-1) y=py+(py<512?1:-1)*size*1.6;
      }
      return Paper.label({...l,at:[x,y],size});
    }).join('');
  }
  function clearTags() { tagKey=null; names=[]; $('paper-tags')?.replaceChildren(); }
  async function unfold(next) {
    if (Paper.still()) return;
    next.style.visibility = 'hidden';
    const pieces = [];
    // Let the blossom extend beyond the tips of the bare branches.
    const cuts=['50% -10% -10%', '-10% 66% 50% -10%', '-10% 34% 50%', '-10% -10% 50% 66%'];
    for (const [i,cut] of cuts.entries()) {
      const piece = next.cloneNode(true);
      piece.style.visibility = '';
      piece.style.clipPath = 'inset('+cut+')';
      piece.style.transformOrigin = ['50% 75%','22% 35%','50% 16%','78% 35%'][i];
      next.before(piece);
      pieces.push(piece);
    }
    await Promise.all(pieces.map((el,i) => animate(el,[{opacity:0,scale:i ? .72 : 1},{opacity:1,scale:1}],950,500*i)));
    next.style.visibility = '';
    pieces.forEach(el => el.remove());
  }
  const large=()=> $('paper').querySelector('[data-part="large"]');
  async function grow(name) {
    const t=Motion.part('tree');
    add('outline','<svg viewBox="0 0 150 190"><path d="M61 188L67 126 46 107 C27 115 -4 94 3 66Q3 53 15 48Q13 15 48 17Q75 -15 109 18Q140 17 135 53 C164 82 130 125 102 109L81 130 86 188Z"/></svg>',[330,667,150,190]);
    const veil=add('veil','',[768,512,1536,1024],$('paper'));
    animate(veil,[{opacity:0},{opacity:1}],1200);
    const el=add('large',big(name),[768,512,717,864],$('paper'));
    const a=t.getBoundingClientRect(),b=el.getBoundingClientRect();
    const from='translate('+(a.x+a.width/2-b.x-b.width/2)+'px,'+(a.y+a.height/2-b.y-b.height/2)+'px) scale('+a.height/b.height+')';
    el.dataset.from=from;
    t.style.visibility='hidden';
    await animate(el,[{transform:from},{transform:'none'}],1400);
  }
  async function shrink() {
    const el=large();
    const veil=$('paper').querySelector('[data-part="veil"]');
    animate(veil,[{opacity:1},{opacity:0}],1200);
    await animate(el,[{transform:'none'},{transform:el.dataset.from}],1200);
    Motion.part('tree').style.visibility='';
    el.remove(); veil.remove();
    holder.querySelector('[data-part="outline"]')?.remove();
  }
  async function change(name) {
    const el=large(), before=el.lastChild;
    el.insertAdjacentHTML('beforeend',big(name));
    const next=el.lastChild;
    season(name);
    const grow=name==='spring'||name==='autumn';
    await Promise.all([animate(before,[{opacity:1},{opacity:0}],grow?2450:1500),
      grow?unfold(next):animate(next,[{opacity:0},{opacity:1}],1500)]);
    before.remove();
  }
  function leaves(n,orange=false,petals=false,fly=false) {
    if (Paper.still()) return;
    const parent=fly&&!petals?Motion.out:$('desk').classList.contains('dressing')?$('desk'):$('paper');
    Motion.fit();
    for (let i=0;i<n;i++) {
      const x=510+(i*141)%530;
      const leaf=add('falling',img(petals?'blossom':'leaf'),[x,250+i%3*65,64,68],parent);
      if (petals) leaf.classList.add('petal');
      if (orange) leaf.style.filter='hue-rotate(-65deg) saturate(2)';
      const blow=fly&&!petals&&i%2===0;
      animate(leaf,[{transform:'none'}, {transform:'translate(100%,310%) rotate(110deg)'},
        {transform:'translate('+(blow?1800:220)+'%,850%) rotate(240deg)',opacity:blow?1:0}],2300,i*125).then(()=>leaf.remove());
    }
  }
  async function timeBar() {
    const ring=$('desk').classList.contains('season-ring');
    const parent=ring?$('desk'):$('paper');
    const bar='<i></i><span class="token sun">'+disc+'</span>';
    const el=add('time',bar,ring?[768,481,400,42]:[768,925,720,56],parent);
    await Promise.all([animate(el.lastChild,[{transform:'translateX(-588%)'},{transform:'none'}],3000),
      animate(el.firstChild,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],3000)]);
    el.remove();
  }
  return {wait,opening,mount,draw,reset,season,big,animate,plan,arrive,visit,add,show,tag,clearTags,
    object,hat,melt,winter,dark,nightfall,stars,starPoints,grow,large,shrink,leaves,change,timeBar,
    get noLine(){return noLine;}};
})();
