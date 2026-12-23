// Guided turns belong to the lesson. Grown-ups can also replay three full trees.
const Dress = (() => {
  const $ = id => document.getElementById(id);
  const choices = ['green','orange','blossom','heap'];
  const {foliage:pieces,branches:spots}=Earth;
  const names={green:'green leaves',orange:'orange leaves',blossom:'blossom',heap:'snow'};
  function lesson(stage) {
    const season={6:'summer',8:'spring',9:'autumn',10:'winter'}[stage];
    if (!season) return;
    const pair=stage===6||stage===10?['green','heap']:['orange','blossom'];
    return {game:true,dressing:true,guided:true,seasons:[season],choices:pair};
  }
  const offer = '<button class="pp-key dress">'+Seasons.big('summer')+'Dress the tree</button>';
  function start() {
    const other = ['summer','spring','winter'];
    const seasons = ['autumn'];
    while (seasons.length < 3) seasons.push(...other.splice(Math.floor(Math.random()*other.length),1));
    return { game:true, dressing:true, seasons, choices };
  }
  async function tree(q) {
    q.season = q.seasons.shift();
    q.answer = pieces[q.season];
    q.line = q.season === 'winter' ? 'Make it a snowy winter.' : 'Make it '+q.season+'.';
    if (q.guided) q.line='Tap the '+names[q.answer]+' to make '+(q.season==='winter'?'a snowy winter':q.season)+'.';
    q.tip = q.season === 'winter' ? 'We need snow.' : 'We need '+names[q.answer]+' for '+q.season+'.';
    q.filled = q.misses = 0;
    $('line').textContent = q.line;
    $('feedback').textContent = '';
    $('ask').hidden = false;
    Motion.reset(); Seasons.reset(); q.epoch=Motion.epoch;
    await Seasons.visit({place:'hill',noLine:true,season:'winter',muted:true});
    if (q.epoch!==Motion.epoch) return;
    Motion.part('tree').style.visibility='hidden';
    Boards.lay('dressing',`<div id="bare">${Seasons.big('winter')}${spots.map(([x,y]) =>
      `<div class="branch" style="left:${x}%;top:${y}%"></div>`).join('')}</div>`);
    Boards.tray(q.choices);
    for (const key of q.choices) Boards.button(key).setAttribute('aria-label',names[key]);
  }
  async function play(item,key,copy,ctx) {
    const q = item.q;
    const rings = $('bare').querySelectorAll('.branch');
    const ring = rings[q.filled];
    const source = Boards.button(key).firstChild;
    item.busy = true;
    Kit.stopSpeaking();
    $('feedback').textContent = '';
    copy ||= ctx.lift(source);
    copy.style.pointerEvents='none';
    await Paper.glide(copy,ring,{scale:ring.offsetWidth/copy.offsetWidth});
    if (!ctx.active()) return;
    if (key !== q.answer) {
      await Boards.back(copy,source);
      if (!ctx.active()) return;
      if (++q.misses >= 2) Boards.button(q.answer).classList.add('is-hint');
      await ctx.feedback(q.tip,1300);
      item.busy = false;
      return;
    }
    copy.remove();
    Skies.paperSound();
    // Three placements in a lesson. Keep all six individual turns for free play.
    for (let i=0;i<(q.guided?2:1);i++) {
      const branch=rings[q.filled++];
      branch.innerHTML=Earth.img(key);
      branch.classList.add('dressed');
    }
    if (q.filled < spots.length) {
      if (q.guided) {
        q.line='Tap the '+names[key]+' again.';
        $('line').textContent=q.line;
        ctx.say(q.line);
      }
      item.busy = false;
      return;
    }
    $('paper').classList.remove('muted');
    if (q.season === 'winter') {
      await Seasons.visit({weather:'snowy',noLine:true,season:'winter'});
      await ctx.wait(1400);
    } else Seasons.season(q.season);
    if (!ctx.active()) return;
    const el = $('bare');
    if (q.season === 'autumn') Seasons.leaves(3,true);
    await Promise.all([Seasons.animate(el,[{rotate:'0deg'},{rotate:'-5deg'},{rotate:'4deg'},{rotate:'0deg'}],1900),
      ctx.feedback('It is '+q.season+'!',2800)]);
    if (!ctx.active()) return;
    if (q.seasons.length) {
      await tree(q);
      if (!ctx.active()) return;
      item.busy = false;
      await ctx.say(q.line);
    } else ctx.end();
  }
  return { lesson, start, tree, offer, play };
})();
