const Bird = (() => {
  const { $,desk } = Field;
  function set(value) {
    const top = desk.querySelector('.map');
    top.style.opacity = value;
    $('world').style.opacity = 1-value;
    if (!Paper.calm()) $('world').style.transform = 'perspective(950px) rotateX('+70*value+'deg)';
    const slider = document.querySelector('.track input');
    if (slider) slider.value = value*100;
  }
  function track(initial=0) {
    desk.innerHTML = '<img class="land map" alt="" src="'+Earth.art('world-above')+'">';
    $('frame').classList.add('bird');
    $('page').insertAdjacentHTML('beforeend',`<div class="track pp-strip">
      <span>side</span><input type="range" min="0" max="100" aria-label="side to above"><span>above</span></div>`);
    set(initial);
  }
  function draw(q) {
    const start = q.example || q.slide;
    track(start || q.answer==='from the side' ? 0 : 1);
    const input = document.querySelector('.track input');
    if (!start) {
      input.disabled = true;
      if (q.kind==='find') Land.find(q);
      return;
    }
    const line = q.line;
    q.line = Land.slide;
    Field.ask(q);
    input.oninput = () => set(input.value/100);
    input.onchange = () => {
      if (input.value<50) return set(0);
      set(1);
      input.dataset.key='above';
      input.click();
      delete input.dataset.key;
      if (!input.disabled) set(0);
    };
    input.nextElementSibling.onclick = () => { if (!input.disabled) { set(1); input.onchange(); } };
    const finish = () => { input.disabled=true; set(1); };
    if (q.slide) q.before = () => {
      finish();
      q.line = line;
      delete q.before;
      Land.find(q);
    };
    else q.accept = () => { finish(); };
  }
  async function move(s,end) {
    const track = document.querySelector('.track');
    const stop = n=>n?track.lastChild:track.firstElementChild;
    await s.go(stop(!end));
    s.hold(true);
    const r = track.querySelector('input').getBoundingClientRect();
    await s.go(stop(end),{ms:1800,move(x) { set(Math.min(1,Math.max(0,(x-r.left)/r.width))); }});
    set(end);
    s.hold(false);
  }
  return {set,track,draw,move};
})();

(() => {
  const { desk,answers,el,spot,words } = Field;
  const { pins,paths,homes,pieces,tags,places } = Land;
  const lines = {
    13: [
      'This is a hill. It is high land.',
      'This is a mountain. It is much higher than a hill.',
      'This is a valley. It is low land between hills.',
      'This is a forest. It has lots of trees.',
      'I tap the mountain.'
    ],
    14: [
      'This is a river. The water runs downhill.',
      'The river runs into the sea.',
      'The sea is very big. Its water is salty.',
      'This is a lake. It has land all round it.',
      'I tap the lake.'
    ],
    15: [
      'This is the coast. The land meets the sea here.',
      'This is a beach. It has sand.',
      'This is a cliff. It is high and steep.',
      'This is an island. It has water all round it.',
      'I tap the cliff.'
    ],
    16: [
      'A name goes on each place.',
      'This one has no name.',
      'It is long, and the water runs downhill.',
      'I put river here.'
    ],
    17: [
      'The mountain is out.',
      'Where does it belong?',
      'It belongs on the land, behind the lake.',
      'Now it is back.'
    ],
    18: [
      'I see the land from the side.',
      'Now I go up, like a bird.',
      'I see the same land from above.',
      'This is the roof of the house.',
      'This is the mountain from above.',
      'The side. And above.'
    ],
    19: [
      'One name is wrong.',
      'This is not the sea. It is a hill.',
      'I put hill here.'
    ]
  };

  const animate = Seasons.animate;
  function glow(path) {
    desk.insertAdjacentHTML('beforeend',Earth.svg(`<path d="${path}" fill="none" stroke="#fff7af" stroke-width="13"/>`));
    const p = desk.lastElementChild.firstChild, len = p.getTotalLength();
    return animate(p,[{strokeDasharray:'0 '+len},{strokeDasharray:len+' 0'}],1600);
  }
  function ripple(end=false) {
    const path = end ? 'M670 722Q688 749 787 759T958 816' : 'M431 635Q480 637 499 667T600 688Q650 690 670 722';
    desk.insertAdjacentHTML('beforeend',Earth.svg(`<path d="${path}" fill="none" stroke="#cbf1fa" stroke-width="10" stroke-linecap="round" stroke-dasharray="18 52"/>`));
    return animate(desk.lastChild.firstChild,[{strokeDashoffset:140},{strokeDashoffset:0}],2600);
  }
  function wave(near) {
    const d = near?'M904 808q147 13 212 68':'M1155 698q50 -20 100 0t100 0';
    desk.insertAdjacentHTML('beforeend',Earth.svg(`<path d="${d}" stroke="#f3faf6" fill="none" stroke-width="11"/>`));
    if (near) desk.lastChild.setAttribute('viewBox','696 464 840 560');
    return animate(desk.lastChild,[{translate:'3% -4%',opacity:0},{opacity:1},{translate:'-1% 1%',opacity:0}],1300);
  }
  async function show(k) {
    const path = k==='hill'?Land.front:paths[k];
    tags([k]);
    if (['valley','lake'].includes(k)) return glow(path);
    const coast = ['cliff','island'].includes(k);
    desk.insertAdjacentHTML('afterbegin',`<svg class="trace" viewBox="${coast?'696 464 840 560':'0 0 1536 1024'}">
      <clipPath id="lift"><path d="${path}"/></clipPath><image clip-path="url(#lift)" width="1536" height="1024" href="${Earth.art('world')}"/></svg>`);
    await animate(desk.firstChild,[{translate:'0 0'},{translate:'0 -3%',filter:'drop-shadow(3px 9px 6px #39240f66)'},{translate:'0 0'}],2400);
  }
  function setup(q) {
    if (q.stage===17) Land.landscape([]);
    if (q.stage===18) Bird.track();
  }
  async function act(q,i,s,lift) {
    const n = q.stage;
    if (n<=15 && i===5) {
      desk.replaceChildren();
      return s.tap(Earth.add('point','',[...pins[q.answer],10,10]));
    }
    if (n===13) return show(['hill','mountain','valley','forest'][i-1]);
    if (n===14) {
      if (i<3) { tags(['river']); return ripple(i===2); }
      if (i===3) { tags(['sea']); await wave(false); await s.wait(200); return wave(false); }
      return show('lake');
    }
    if (n===15) {
      if (i===1) {
        await Earth.view('coast');
        return glow('M774 0L768 332Q839 485 642 494L455 581 318 629Q444 697 612 702T940 870');
      }
      if (i===2) { tags(['beach']); return wave(true); }
      return show(i===3?'cliff':'island');
    }
    if (n===16) {
      const list = ['mountain','lake','sea'];
      if (i===1) {
        for (let a=1;a<=3;a++) { tags(list.slice(0,a)); await s.wait(540); }
      } else if (i===2) tags([...list,'river'],'river');
      else if (i===3) words(q);
      else {
        await Boards.carry(el('river').firstChild,desk.querySelector('.is-empty .pp-tag'),null,s,lift);
        tags([...list,'river']);
      }
    }
    if (n===17) {
      if (i===1) {
        Field.tray(['mountain'],k=>Earth.img('land-'+k));
        const target = answers.querySelector('.token');
        target.style.visibility='hidden';
        await Boards.carry(Earth.part('mountain').firstChild,target,null,null,lift);
        target.style.visibility='';
      }
      if (i===2) Land.back(q);
      if (i===3) {
        await Boards.carry(answers.querySelector('.token'),Earth.part('mountain'),null,s,lift);
        desk.replaceChildren();
        Earth.part('mountain').style.visibility='';
      }
    }
    if (n===18) {
      if (i===2) return Bird.move(s,1);
      if (i===4 || i===5) {
        const k = i===4?'house':'mountain';
        desk.querySelector('svg')?.remove();
        desk.insertAdjacentHTML('beforeend',Earth.svg(Paper.label({word:k,pin:Land.mapPins[k],at:i===4?[297,896]:[746,120],size:Math.max(48,24576/desk.clientWidth)})));
      }
      if (i===6) { desk.querySelector('svg').remove(); await Bird.move(s,0); await s.wait(430); await Bird.move(s,1); }
    }
    if (n===19) {
      if (i===1) tags(q.choices,null,q,true);
      if (i===2) await s.tap(el('hill'));
      if (i===3) {
        tags(q.choices,'hill');
        words({kind:'label',choices:q.cards});
        await Boards.carry(el('hill').firstChild,desk.querySelector('.is-empty .pp-tag'),null,s,lift);
        tags(q.choices);
      }
    }
  }
  for (let n=13;n<=19;n++) Field.scenes[n]={setup,lines,act};

  function start() {
    Land.landscape(pieces);
    Earth.part('boat').hidden=true;
    const silly = {lake:[47,16,22],house:[88,82,12],island:[11,33,19],forest:[64,91,21],mountain:[74,65,12]};
    desk.innerHTML = pieces.map(k=>spot(k,places[k],'hit ring')).join('')+pieces.map(k=>{
      const [x,y,w]=silly[k];
      return `<button class="loose silly" data-key="pick-${k}" aria-label="${k}" style="left:${x}%;top:${y}%;width:${w}%">${Earth.img('land-'+k)}</button>`;
    }).join('');
    const q = {game:true,line:'Everything is mixed up. Put it all back.',misses:{},play};
    q.drop = (btn,copy,e,choose) => {
      const ring = document.elementFromPoint(e.clientX,e.clientY)?.closest('.ring');
      if (!ring) return Boards.back(copy,btn.firstChild);
      q.selected = btn.dataset.key.slice(5);
      choose(ring.dataset.key,copy);
    };
    return q;
  }
  async function play(item,key,copy,c) {
    const {q} = item;
    if (key.startsWith('pick-')) {
      desk.querySelector('.is-picked')?.classList.remove('is-picked');
      el(key).classList.add('is-picked');
      q.selected = key.slice(5);
      return;
    }
    const k = q.selected;
    if (!k) return;
    item.busy = true;
    const source = el('pick-'+k);
    copy ||= c.lift(source.firstChild);
    source.hidden=true;
    await Paper.glide(copy,el(key),{scale:Earth.part(k).offsetWidth/copy.offsetWidth});
    if (!c.active()) return;
    if (key!==k) {
      source.hidden=false;
      source.firstChild.style.visibility='hidden';
      await Boards.back(copy,source.firstChild);
      source.firstChild.style.visibility='';
      q.misses[k]=(q.misses[k]||0)+1;
      if (q.misses[k]>=2) el(k).classList.add('is-hint');
      await c.feedback("The "+k+" doesn't go there.",1500);
    } else {
      copy.remove();
      Earth.part(k).style.visibility='';
      el(k).remove();
      source.remove();
      Field.$('feedback').textContent='';
      if (!desk.querySelector('.ring')) {
        const boat = Earth.part('boat');
        boat.hidden=false;
        await ripple();
        await animate(boat,[{left:'99%'},{left:'89%'}],2400);
        if (c.active()) c.end('The world is back. Well done.');
        return;
      }
    }
    q.selected=null;
    source.classList.remove('is-picked');
    item.busy=false;
  }
  Field.games.push({id:'mixed',name:'Mixed-up world',stage:17,icon:'land-house',start});
})();
