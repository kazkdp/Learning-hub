// The season ring, the two evenings and the picture with a mistake.
const Year = (() => {
  const $ = id => document.getElementById(id);
  const part=k=>Motion.part(k);
  const S = Seasons;
  const names = Lessons.year;
  const windowFor = name => $('desk').querySelector('[data-season="'+name+'"]');
  const points = [[50,17],[77,47],[50,77],[23,47]];
  function ring(q, full = false) {
    const gaps = full ? [] : q.sequence;
    Boards.lay(q.garden?'season-ring gardens':'season-ring',`<svg class="trace" viewBox="0 0 1536 1024">
      <ellipse class="path" cx="768" cy="481" rx="415" ry="307"/>
      <path class="arrow" d="M1060 236l21 44-51 4 M1097 671l-54 40-2-57
        M485 733l-26-49 57-2 M441 292l49-37-2 54"/></svg>
        ${names.map((name,i) => `<div data-season="${name}" class="window pp-hole ${gaps[0] === name ? 'next' : ''}"
          style="left:${points[i][0]}%;top:${points[i][1]}%">
          ${gaps.includes(name) ? '' : q.garden?Garden.card(name):S.big(name)}
          ${q.step < 2 ? '<span class="pp-card">'+name+'</span>' : ''}</div>`).join('')}`);
  }
  async function light(i,duration=1350) {
    const old = $('desk').querySelector('.lit');
    if (old) {
      old.classList.remove('lit');
      const a = i*Math.PI/2-Math.PI/2;
      const dot = document.createElement('i');
      dot.className = 'glint';
      $('desk').append(dot);
      dot.style.left='50%'; dot.style.top='47%';
      await S.animate(dot,Array.from({length:15},(_,j) => {
        const angle = a+(j/14-1)*Math.PI/2;
        return {transform:'translate('+540*Math.cos(angle)+'%,'+400*Math.sin(angle)+'%)'};
      }),duration);
      dot.remove();
    }
    windowFor(names[i%4])?.classList.add('lit');
  }
  async function gap(q,lift) {
    const win = windowFor('summer'), tree = win.querySelector('.pp-piece');
    windowFor('spring').classList.remove('lit');
    Boards.tray(q.choices);
    const dest = Boards.button('summer').firstChild;
    dest.style.visibility = 'hidden';
    const copy = lift(tree);
    tree.remove();
    win.classList.add('next');
    await Paper.glide(copy,dest,{scale:dest.offsetHeight/copy.getBoundingClientRect().height});
    dest.style.visibility = '';
    copy.remove();
  }
  async function insert(q,key,copy,lift,hand) {
    const target = windowFor(key), btn = Boards.button(key);
    await Boards.carry(btn.firstChild,target,copy,hand,lift);
    target.classList.remove('next');
    target.classList.add('is-right');
    target.insertAdjacentHTML('afterbegin',q.garden?Garden.card(key):S.big(key));
    btn.style.visibility = 'hidden';
    btn.disabled = true;
    if (q.sequence.length > 1 && key === q.sequence[0]) windowFor(q.sequence[1]).classList.add('next');
  }

  const clock = `<svg class="clock" viewBox="-100 -100 200 200" aria-hidden="true">
    <circle r="95" fill="var(--paper-card)" stroke="#b98444" stroke-width="6"/>
    ${Array.from({length:12},(_,i) => {
      const a=(i+1)*Math.PI/6;
      return `<text x="${72*Math.sin(a)}" y="${-72*Math.cos(a)+8}">${i+1}</text>`;
    }).join('')}
    <path d="M0 -54V0L-21 36" fill="none" stroke="var(--paper-ink)" stroke-width="8" stroke-linecap="round"/>
    <circle r="8" fill="#d2a050" stroke="#815928" stroke-width="2"/></svg>`;
  function showClock() {
    if (!$('desk').querySelector('.clock')) $('desk').insertAdjacentHTML('beforeend',clock);
  }
  function evening(name) {
    showClock();
    S.season(name);
    S.nightfall(name==='winter');
    return S.wait(2000);
  }
  function pin(name) {
    $('desk').innerHTML = `<span class="season-tag pp-card">${name}<i class="pp-pin"></i></span>`;
  }
  function plan(q,scene=false) {
    q.noLine=true;
    q.variant=q.answer==='tree'&&!scene?q.wrong:q.season;
    if (['summer','winter'].includes(q.season))
      q.hat=q.answer==='hat'?q.wrong:q.season==='summer'?'sunhat':'woolly';
  }
  async function take(key) {
    const el=part(key);
    if (!Paper.still()) {
      Motion.fit();
      const copy=el.cloneNode(true);
      copy.querySelectorAll('button').forEach(n=>n.remove());
      copy.className='piece temporary raised';
      copy.removeAttribute('data-key');
      const a=el.getBoundingClientRect(),f=Motion.frame.getBoundingClientRect();
      Object.assign(copy.style,{left:a.left+a.width/2-f.left+'px',top:a.top+a.height/2-f.top+'px',
        width:a.width+'px',height:a.height+'px',transform:'none'});
      Motion.out.append(copy);
      el.style.visibility='hidden';
      await S.animate(copy,[{transform:'none',opacity:1},{transform:'translateY(-20%) scale(1.22)',opacity:1},
        {transform:'translateY(-65%) scale(1.4)',opacity:0}],1200);
      copy.remove();
    } else {
      await el.animate({opacity:[1,0]},450).finished;
      el.style.visibility='hidden';
    }
    Motion.reset();
  }
  async function replace(q,key,copy,lift,hand) {
    const name=q.missing||q.answer,el=part(name);
    await Boards.carry(Boards.button(key).firstChild,el,copy,hand,lift);
    if (name==='tree') S.season(q.season,key,300);
    else S.hat(key);
    el.style.visibility='';
  }
  function noon(q) {
    const summer=q.season==='summer';
    pin(q.season);
    $('desk').firstChild.classList.add('noon-tag');
    showClock();
    const x=summer?1430:1120, y=summer?348:630, h=summer?110:286;
    $('desk').insertAdjacentHTML('beforeend',Earth.svg('<path class="path" d="M'+(1536-x)+' '+y+' Q768 '+(2*h-y)+' '+x+' '+y+'"/>')+
      '<div class="token sun noon-sun">'+Earth.disc+'</div>');
    setTime(q,0);
  }
  function cards(q) {
    const tray=$('answers');
    tray.className='evenings';
    tray.innerHTML=q.choices.map(key=>'<button class="pp-card" data-key="'+key+'">'+
      Boards.miniature({place:'world',stage:5,step:2},key==='dark'?'night':'day')+key+'</button>').join('');
  }
  function setTime(q,t) {
    const summer=q.season==='summer', hours=t*7;
    const sun=$('desk').querySelector('.noon-sun');
    const v=summer?t:Math.min(1,hours/4);
    sun.style.left=(768+v*(summer?662:352))/15.36+'%';
    sun.style.top=((summer?110:286)+(summer?238:344)*v*v)/10.24+'%';
    sun.style.opacity=summer?1:Math.max(0,Math.min(1,4.1-hours)*1.1);
    const dial=$('desk').querySelector('.clock path');
    dial.setAttribute('d','M0 0V-52');
    dial.setAttribute('transform','rotate('+hours*360+')');
    let short=$('desk').querySelector('.clock .hour');
    if(!short){
      short=dial.cloneNode(); short.setAttribute('class','hour');
      short.setAttribute('d','M0 0V-34'); dial.after(short);
    }
    short.setAttribute('transform','rotate('+hours*30+')');
    S.dark(summer?0:Math.max(0,Math.min(1,(hours-3.5)/1.65)));
    Motion.invalidate();
  }
  async function runDay(q) {
    const epoch=Motion.epoch, start=performance.now();
    for(;;){
      if(Motion.epoch!==epoch||!$('desk').querySelector('.noon-sun'))return;
      const t=Paper.still()?1:Math.min(1,(performance.now()-start)/4000);
      setTime(q,t);
      if(t===1)break;
      await S.wait(16);
    }
    await S.wait(700);
  }
  function draw(q) {
    if (q.stage===9) ring(q);
    if (q.stage===12) pin(q.season);
  }
  function tab(reverse) {
    const el=S.large();
    el.insertAdjacentHTML('beforeend',S.big(reverse?'summer':'winter'));
    const [first,last]=el.children;
    const bar=S.add('time','<i></i><span class="token sun">'+Earth.disc+'</span>',[768,938,750,72],$('paper'));
    const pull=bar.lastChild;
    pull.classList.add('pull-tab');
    const point=t=>[393+750*t,938];
    function paint(t) {
      S.winter(reverse?1-t:t);
      first.style.opacity=1-t;last.style.opacity=t;
      bar.firstChild.style.transform='scaleX('+t+')';
      pull.style.transform='translateX('+((t-1)*588)+'%)';
    }
    return {node:pull,point,paint};
  }
  function marker(say) {
    const desk=$('desk');
    const dot=S.add('marker','<i></i>',[0,0,98,98],desk);
    const point=t=>[768+415*Math.sin(t*2*Math.PI),481-307*Math.cos(t*2*Math.PI)];
    let last=-1;
    function paint(t) {
      const [x,y]=point(t);
      dot.style.transform='translate('+x/98*100+'%,'+y/98*100+'%)';
      const index=Math.floor(4*t+.05);
      if (index<=last) return;
      const name=names[index%4];
      desk.querySelector('.lit')?.classList.remove('lit');
      windowFor(name)?.classList.add('lit');
      S.season(name,name,65);
      if (last>=0 && say) say(name[0].toUpperCase()+name.slice(1)+'.');
      last=index;
    }
    return {node:dot,point,paint,steps:4};
  }
  return { tab, marker, draw, clock, evening, showClock, pin, ring, gap, insert, light, take, replace, noon, cards, runDay, plan, windowFor };
})();
