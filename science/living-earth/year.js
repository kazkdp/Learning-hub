// The season ring, the two evenings and the picture with a mistake.
const Year = (() => {
  const $ = id => document.getElementById(id);
  const { part, add, img, paint } = Earth;
  const S = Seasons;
  const names = Lessons.year;
  const windowFor = name => $('desk').querySelector('[data-season="'+name+'"]');
  const points = [[50,17],[77,47],[50,77],[23,47]];
  function ring(q, full = false) {
    const gaps = full ? [] : q.sequence;
    Boards.lay('ring',`<svg class="trace" viewBox="0 0 1536 1024">
      <ellipse class="path" cx="768" cy="481" rx="415" ry="307"/>
      <path class="arrow" d="M1060 236l21 44-51 4 M1097 671l-54 40-2-57
        M485 733l-26-49 57-2 M441 292l49-37-2 54"/></svg>
        ${names.map((name,i) => `<div data-season="${name}" class="window pp-hole ${gaps[0] === name ? 'next' : ''}"
          style="left:${points[i][0]}%;top:${points[i][1]}%">
          ${gaps.includes(name) ? '' : S.big(name)}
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
      await S.animate(dot,Array.from({length:15},(_,j) => {
        const angle = a+(j/14-1)*Math.PI/2;
        return { left:50+27*Math.cos(angle)+'%', top:47+30*Math.sin(angle)+'%' };
      }),duration);
      dot.remove();
    }
    windowFor(names[i%4])?.classList.add('lit');
  }
  async function gap(q,lift) {
    const win = windowFor('summer'), tree = win.querySelector('img');
    windowFor('spring').classList.remove('lit');
    Boards.tray(q.choices);
    const dest = Boards.button('summer').firstChild;
    dest.style.visibility = 'hidden';
    const copy = lift(tree);
    tree.remove();
    win.classList.add('next');
    await Paper.glide(copy,dest,{scale:dest.offsetHeight/copy.offsetHeight});
    dest.style.visibility = '';
    copy.remove();
  }
  async function insert(q,key,copy,lift,hand) {
    const target = windowFor(key), btn = Boards.button(key);
    await Boards.carry(btn.firstChild,target,copy,hand,lift);
    target.classList.remove('next');
    target.classList.add('is-right');
    target.insertAdjacentHTML('afterbegin',S.big(key));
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
  function evening(name,instant=false) {
    if (!$('desk').querySelector('.clock')) $('desk').insertAdjacentHTML('beforeend',clock);
    return Promise.all([S.season(name,instant), S.night(name === 'winter',instant)]);
  }
  function pin(name) {
    $('desk').innerHTML = `<span class="season-tag pp-card">${name}<i class="pp-pin"></i></span>`;
  }
  function fix(q, scene = false) {
    const bright = !scene && q.step < 2 ? q.choices : null;
    paint('still',{bright,hideLine:true,instant:true});
    S.season(q.season,true,q.answer === 'tree' && !scene ? q.wrong : q.season);
    pin(q.season);
    q.extra = {};
    if (['winter','summer'].includes(q.season)) {
      const hat = q.answer === 'hat' ? q.wrong : q.season === 'summer' ? 'sunhat' : 'woolly';
      q.extra.hat = [475,740,130,130];
      const el = add('hat',img(hat),q.extra.hat);
      el.firstChild.style.objectPosition = 'bottom';
    }
    if (!scene) Earth.targets({...q,only:['tree','hat','house','mountain']});
  }
  async function take(key) {
    const el = part(key);
    await S.animate(el,[{},{scale:1.15,top:'57%'},{top:'24%',scale:1.3,opacity:0}],950);
    el.style.visibility = 'hidden';
    $("layers").querySelector(".trace")?.remove();
    $('layers').querySelectorAll('[data-key]').forEach(e => {
      if (e.matches('button')) e.remove();
      else e.removeAttribute('data-key');
    });
  }
  async function replace(q,key,copy,lift,hand) {
    const el = part(q.missing || q.answer);
    await Boards.carry(Boards.button(key).firstChild,el,copy,hand,lift);
    el.innerHTML = img(el.dataset.part === 'tree' ? S.tree(key) : key);
    el.style.visibility = '';
    el.classList.remove('faint');
    $('layers').querySelectorAll('.faint,.missed').forEach(e => e.classList.remove('faint','missed'));
    $('layers').querySelectorAll('.trace').forEach(e => e.remove());
  }
  async function putEvening(key,copy,lift,hand) {
    await Boards.carry(Boards.button(key).firstChild,part('tree'),copy,hand,lift);
    if (!hand) await evening(key);
  }
  function draw(q) {
    if (q.stage === 7) Skies.draw(q);
    if (q.stage === 8) S.season(q.answer,true);
    if (q.stage === 9) ring(q);
    if (q.stage === 10) S.season(q.season,true);
    if (q.stage === 11 && q.kind === 'make') evening(q.answer === 'summer' ? 'winter' : 'summer',true);
    if (q.stage === 12) fix(q);
  }
  return { draw, clock, evening, pin, ring, gap, insert, light, take, replace, putEvening, fix };
})();
